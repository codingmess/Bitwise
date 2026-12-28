// Google Classroom import using Google's own sign-in. Read-only; files stay in this browser.
import {settings} from './settings.js';
import {addNote} from './notes-lib.js';
const classroomScopes=['classroom.courses.readonly','classroom.courseworkmaterials.readonly','classroom.coursework.me.readonly','classroom.announcements.readonly','classroom.topics.readonly','drive.readonly']
  .map(s=>'https://www.googleapis.com/auth/'+s).join(' ');
function classSegment(link){
  const m=/classroom\.google\.com\/(?:u\/\d+\/)?(?:c|w|r)\/([A-Za-z0-9_=-]+)/.exec(link||'');
  return m?m[1]:'';
}
function loadGoogle(){
  if(window.google?.accounts?.oauth2)return Promise.resolve();
  return new Promise((ok,bad)=>{
    const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';
    s.onload=ok;s.onerror=()=>{s.remove();bad(Error('Could not reach Google sign-in. Check your internet connection.'));};
    document.head.append(s);
  });
}
function signIn(){
  return new Promise((ok,bad)=>{
    google.accounts.oauth2.initTokenClient({client_id:settings.googleClientId,scope:classroomScopes,
      callback:r=>r.access_token?ok(r.access_token):bad(Error('Google did not grant access.')),
      error_callback:e=>bad(Error(e?.type==='popup_closed'?'The sign-in window was closed.':'Google sign-in failed. Check the Client ID and authorised origins in Google Cloud.'))
    }).requestAccessToken();
  });
}
async function google_(token,url,asBlob){
  const res=await fetch(url,{headers:{Authorization:'Bearer '+token}});
  if(!res.ok){
    const body=await res.json().catch(()=>({}));
    throw Error(body.error?.message||'Google returned error '+res.status);
  }
  return asBlob?res.blob():res.json();
}
async function listAll(token,path,key){
  const items=[];let page='';
  do{
    const data=await google_(token,'https://classroom.googleapis.com/v1/'+path+(path.includes('?')?'&':'?')+'pageSize=100'+(page?'&pageToken='+encodeURIComponent(page):''));
    items.push(...(data[key]||[]));page=data.nextPageToken||'';
  }while(page);
  return items;
}
async function importClassroom(link,progress){
  const segment=classSegment(link);
  if(!segment)throw Error('Paste the class link from your browser, like https://classroom.google.com/c/…');
  if(!settings.googleClientId)throw Error('Add your Google Client ID first (the steps are below).');
  progress('Opening Google sign-in…');
  await loadGoogle();
  const token=await signIn();
  progress('Finding your class…');
  const courses=await listAll(token,'courses?studentId=me','courses');
  let decoded='';try{decoded=atob(segment.replace(/-/g,'+').replace(/_/g,'/'));}catch{}
  const course=courses.find(c=>c.alternateLink?.includes(segment))||courses.find(c=>c.id===decoded||c.id===segment);
  if(!course)throw Error('This Google account is not enrolled in that class. Sign in with your college account.');
  const base='courses/'+course.id+'/';
  progress('Reading '+course.name+'…');
  const failed=[],optional=(promise,label)=>promise.catch(e=>{failed.push(label+': '+e.message);return [];});
  const [topicList,materials,work,posts]=await Promise.all([
    optional(listAll(token,base+'topics','topic'),'Topics'),
    optional(listAll(token,base+'courseWorkMaterials','courseWorkMaterial'),'Materials'),
    optional(listAll(token,base+'courseWork','courseWork'),'Assignments'),
    optional(listAll(token,base+'announcements','announcements'),'Announcements')
  ]);
  const topicName=Object.fromEntries(topicList.map(t=>[t.topicId,t.name]));
  const files=new Map(),links=[];
  for(const item of [...materials,...work,...posts]){
    const topic=topicName[item.topicId]||item.title||'';
    for(const m of item.materials||[]){
      const f=m.driveFile?.driveFile;
      if(f?.id)files.set(f.id,{id:f.id,title:f.title||'Untitled',topic});
      else if(m.link||m.youtubeVideo)links.push({title:m.link?.title||m.youtubeVideo?.title||'Link',url:m.link?.url||m.youtubeVideo?.alternateLink,topic});
    }
  }
  let done=0,saved=0;
  for(const f of files.values()){
    progress('Importing '+(++done)+' of '+files.size+': '+f.title);
    try{
      const api='https://www.googleapis.com/drive/v3/files/'+f.id;
      const meta=await google_(token,api+'?fields=name,mimeType&supportsAllDrives=true');
      const exports={'application/vnd.google-apps.document':['docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document'],'application/vnd.google-apps.presentation':['pptx','application/vnd.openxmlformats-officedocument.presentationml.presentation']};
      const as=exports[meta.mimeType];
      const blob=await google_(token,as?api+'/export?mimeType='+encodeURIComponent(as[1]):api+'?alt=media&supportsAllDrives=true',true);
      const name=as?meta.name+'.'+as[0]:meta.name;
      await addNote(blob,name,{source:'classroom',topic:f.topic,id:'gc-'+f.id});
      saved++;
    }catch(e){failed.push(f.title+': '+e.message);}
  }
  return {course:course.name,saved,total:files.size,links,failed};
}
export {classSegment,importClassroom};
