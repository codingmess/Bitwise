// Downloads a file shared as "anyone with the link" from Google Drive, Docs or Slides.
const fail=(status,message)=>{throw Object.assign(Error(message),{status});};
const allowed=host=>host==='drive.google.com'||host==='docs.google.com'||host.endsWith('.googleusercontent.com')||host==='drive.usercontent.google.com';
export function driveTarget(link){
  let url;
  try{url=new URL(link);}catch{fail(400,'Paste a full Google Drive, Docs or Slides link.');}
  if(url.protocol!=='https:'||!['drive.google.com','docs.google.com'].includes(url.hostname))fail(400,'Only Google Drive, Docs and Slides links work here.');
  if(url.pathname.includes('/folders/'))fail(400,'Folder links cannot be read without signing in. Use Google Classroom sign-in, or download the files and upload them.');
  const id=url.pathname.match(/\/d\/([\w-]{20,})/)?.[1]||url.searchParams.get('id');
  if(!id||!/^[\w-]{20,}$/.test(id))fail(400,'No file was found in that link.');
  if(url.pathname.startsWith('/document/'))return 'https://docs.google.com/document/d/'+id+'/export?format=docx';
  if(url.pathname.startsWith('/presentation/'))return 'https://docs.google.com/presentation/d/'+id+'/export/pptx';
  return 'https://drive.google.com/uc?export=download&id='+id;
}
export async function fetchDrive(link){
  let target=driveTarget(link),res;
  for(let hop=0;;hop++){
    res=await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(45000)});
    if(res.status<300||res.status>399)break;
    const next=new URL(res.headers.get('location'),target);
    if(next.hostname==='accounts.google.com')fail(403,'That file is private. Set sharing to “Anyone with the link”, or use Google sign-in.');
    if(hop>4||next.protocol!=='https:'||!allowed(next.hostname))fail(502,'Google redirected somewhere unexpected.');
    target=next.href;
  }
  if(!res.ok)fail(502,'Google would not send that file (error '+res.status+'). Check that it is shared with anyone who has the link.');
  const type=res.headers.get('content-type')||'';
  if(type.includes('text/html'))fail(403,'Google showed a web page instead of the file. It may be private or too large; download it and upload it here.');
  const parts=[];let size=0;
  for await(const chunk of res.body){size+=chunk.length;if(size>30e6)fail(413,'That file is larger than 30 MB.');parts.push(chunk);}
  const disposition=res.headers.get('content-disposition')||'';
  const encoded=disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  const name=encoded?decodeURIComponent(encoded):disposition.match(/filename="([^"]+)"/)?.[1]||'drive-file';
  return {name,type,base64:Buffer.concat(parts).toString('base64')};
}
