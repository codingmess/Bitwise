import {mkdir,readFile,writeFile,cp} from 'node:fs/promises';
import {Script} from 'node:vm';
const files=['settings.js','format.js','resource-notes.js','units.js','refs.js','course.js','truth-table.js','truth-tool.js','kmap.js','kmap-tool.js','flip-flop.js','ff-design.js','ff-diagrams.js','flip-flop-tool.js','ff-learning.js','counter.js','counter-tool.js','fsm.js','fsm-tool.js','base-converter.js','base-tool.js','notes-lib.js','classroom.js','lab.js','circuits-data.js','sim.js','exam-data-a.js','exam-data-b.js','exam-solve.js','exam-papers.js','videos.js','plain.js','stepper.js','exam.js','notes.js','decoder.js','lesson-art.js','course-traces.js','bitwise.js'];
const scripts=await Promise.all(files.map(async path=>{
 const source=(await readFile(path,'utf8')).replace(/^import .*;\r?$/gm,'').replace(/^export \{.*?\};\r?$/gm,'').replace(/^export /gm,'');
 return source;
}));
const script=scripts.join('\n');new Script(script);
const css=(await Promise.all(['fonts.css','tools.css','app.css','premium.css'].map(p=>readFile(p,'utf8')))).join('\n');
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BITWISE · Digital electronics</title><style>'+css+'</style></head><body><bitwise-app></bitwise-app><script>'+script+'</script></body></html>';
await mkdir('dist',{recursive:true});await writeFile('dist/index.html',html);

for(const folder of ['notes','vendor','circuits','papers']){
 try{await cp('public/'+folder,'dist/'+folder,{recursive:true});}
 catch(e){if(e.code!=='ENOENT'||!['notes','papers'].includes(folder))throw e;}
}
try{await cp('public/lab','dist/lab',{recursive:true});}catch(e){if(e.code!=='ENOENT')throw e;}
// Launch page: site/ is what goes on Vercel. The local /launch copy inlines its files.
const fontsCss=await readFile('fonts.css','utf8');
let launch=(await readFile('site/index.html','utf8')).replace('<link rel="stylesheet" href="fonts.css">',()=>'<style>'+fontsCss+'</style>').replace('href="http://127.0.0.1:4173/"','href="/"');
for(const name of ['circuit','steps','plain','exam'])launch=launch.replace('src="img/'+name+'.jpg"','src="data:image/jpeg;base64,'+(await readFile('site/img/'+name+'.jpg')).toString('base64')+'"');
await writeFile('dist/launch.html',launch);
