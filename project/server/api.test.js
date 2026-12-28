import test from 'node:test';
import assert from 'node:assert/strict';
import {createAPI} from './api.js';
test('accounts, session isolation, completion, quiz grading and admin roles',async()=>{
 const {db,handle}=createAPI(':memory:');
 try{
 const pass={email:'learner@example.org',password:'test-password-123'};
 const {cookie}=await handle('POST','/register',pass);
 await assert.rejects(handle('POST','/register',pass),{status:409});
 await assert.rejects(handle('POST','/login',{...pass,password:'incorrect'}),{status:401});
 assert.ok((await handle('POST','/login',pass)).cookie);
 const guest=(await handle('GET','/dashboard')).data;
 assert.equal(guest.user,null);assert.equal(guest.lessons.length,54);
 await assert.rejects(handle('POST','/progress',{lessonId:-1101}),{status:401});
 for(let i=0;i<2;i++)await handle('POST','/progress',{lessonId:-1101},cookie);
 await handle('POST','/quiz',{questionId:1,choice:1},cookie);
 const dashboard=(await handle('GET','/dashboard',{},cookie)).data;
 assert.equal(dashboard.lessons.filter(l=>l.completed).length,1);
 assert.equal(dashboard.score.correct,1);
 assert.equal((await handle('GET','/dashboard')).data.score.answered,0);
 await assert.rejects(handle('POST','/lessons',{title:'Test',body:'Lesson'},cookie),{status:403});
 db.exec('UPDATE users SET admin=1');await handle('POST','/lessons',{title:'Test',body:'Lesson'},cookie);
 assert.equal((await handle('GET','/dashboard')).data.lessons.length,55);
 await handle('POST','/logout',{},cookie);assert.equal((await handle('GET','/dashboard',{},cookie)).data.user,null);
 }finally{db.close();}
});
