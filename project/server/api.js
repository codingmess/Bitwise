import {syllabus} from '../units.js';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {randomBytes,scrypt,createHash,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt);
const digest=s=>createHash('sha256').update(s).digest('hex');
const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
export function createAPI(file=process.env.DB_PATH || resolve('data/logiclab.sqlite')){
 if(file!==':memory:')mkdirSync(dirname(file),{recursive:true});
 const db=new DatabaseSync(file);db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
 const seed=db.prepare('INSERT INTO lessons(id,title,body) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,body=excluded.body WHERE title<>excluded.title OR body<>excluded.body');
 syllabus.forEach(l=>seed.run(l.id,l.part+' · '+l.title,[l.goal,l.head,l.concept,l.explain,l.method,...(l.table?[l.table.title,...l.table.rows.map(row=>row.join(' | '))]:[]),l.example,l.problem,l.solution,l.question,l.answer].join('\n\n')));
 const one=(sql,...args)=>db.prepare(sql).get(...args);
 const all=(sql,...args)=>db.prepare(sql).all(...args);
 const run=(sql,...args)=>db.prepare(sql).run(...args);
 const secure=process.env.NODE_ENV==='production'?'; Secure':'';
 const cookie=(token,age)=>'sid='+token+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+age+secure;
 return {db,async handle(method,path,body={},cookies=''){
 const token=cookies.match(/(?:^|;\s*)sid=([a-f0-9]{64})(?:;|$)/)?.[1]||'';
 const user=one('SELECT u.id,u.email,u.admin FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token=? AND s.expires>?',digest(token),Date.now());
 if(method==='POST' && ['/register','/login'].includes(path)){
 const email=String(body.email||'').trim().toLowerCase(),pwd=body.password;
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof pwd!=='string'||pwd.length>256||!pwd.length)fail(400,'Enter a valid email and password.');
 let account=one('SELECT * FROM users WHERE email=?',email);
 if(path==='/register'){
 if(pwd.length<10)fail(400,'Use at least 10 characters for your password.');
 const salt=randomBytes(16).toString('hex'),hash=(await derive(pwd,salt,64)).toString('hex');
 if(!run('INSERT OR IGNORE INTO users(email,hash,salt) VALUES(?,?,?)',email,hash,salt).changes)fail(409,'This email is already registered.');
 account=one('SELECT * FROM users WHERE email=?',email);
 }else{const hash=await derive(pwd,account?.salt||'missing-user-salt',64);if(!account||!timingSafeEqual(hash,Buffer.from(account.hash,'hex')))fail(401,'Email or password is incorrect.');}
 const sid=randomBytes(32).toString('hex');run('DELETE FROM sessions WHERE expires<=? OR token=?',Date.now(),digest(token));run('INSERT INTO sessions VALUES(?,?,?)',digest(sid),account.id,Date.now()+7*86400000);
 return {cookie:cookie(sid,604800),data:{email:account.email,admin:!!account.admin}};
 }
 if(path==='/logout'&&method==='POST'){run('DELETE FROM sessions WHERE token=?',digest(token));return {cookie:cookie('',0),data:{ok:true}};}
 if(path==='/dashboard'&&method==='GET')return {data:{user:user||null,lessons:all('SELECT l.*,EXISTS(SELECT 1 FROM progress p WHERE p.lesson_id=l.id AND p.user_id=?) AS completed FROM lessons l ORDER BY CASE WHEN l.id<0 THEN 0 ELSE 1 END,ABS(l.id)',user?.id||0),questions:all('SELECT id,lesson_id,prompt,options FROM questions').map(q=>({...q,options:JSON.parse(q.options)})),score:one('SELECT COUNT(*) AS answered,COALESCE(SUM(correct),0) AS correct FROM attempts WHERE user_id=?',user?.id||0)}};
 if(!user)fail(401,'Sign in to save your work.');
 if(path==='/progress'&&method==='POST'){if(!Number.isSafeInteger(body.lessonId)||!one('SELECT id FROM lessons WHERE id=?',body.lessonId))fail(404,'Lesson does not exist.');run('INSERT OR IGNORE INTO progress VALUES(?,?)',user.id,body.lessonId);return {data:{ok:true}};}
 if(path==='/quiz'&&method==='POST'){const q=Number.isSafeInteger(body.questionId)&&one('SELECT * FROM questions WHERE id=?',body.questionId);
 if(!q||!Number.isInteger(body.choice)||body.choice<0||body.choice>=JSON.parse(q.options).length)fail(400,'Choose a valid answer.');
 const correct=body.choice===q.answer;run('INSERT INTO attempts(user_id,question_id,choice,correct) VALUES(?,?,?,?)',user.id,q.id,body.choice,Number(correct));return {data:{correct,explanation:q.explanation}};}
 if(path==='/lessons'&&method==='POST'){if(!user.admin)fail(403,'Admin access required.');const title=String(body.title||'').trim(),content=String(body.body||'').trim();if(!title||title.length>120||!content||content.length>8000)fail(400,'Enter a title and lesson text within the length limits.');run('INSERT INTO lessons(title,body) VALUES(?,?)',title,content);return {data:{ok:true}};}
 fail(404,'Unknown endpoint.');
 }};
}
