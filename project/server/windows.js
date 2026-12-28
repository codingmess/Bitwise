import {execFile} from 'node:child_process';
import server from './preview.js';
function openBrowser(){
  execFile('rundll32.exe',['url.dll,FileProtocolHandler','http://127.0.0.1:'+server.address().port+'/']);
}
if(server.listening)openBrowser();
else server.once('listening',openBrowser);
