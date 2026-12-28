import express from 'express';
import {resolve} from 'node:path';
import {createAPI} from './api.js';
const app=express(),api=createAPI();
app.disable('x-powered-by');
app.use('/api',express.json({limit:'32kb'}),async(req,res,next)=>{
 try{
 res.set('Cache-Control','no-store');
 if(req.method==='POST'&&!req.is('application/json'))return res.status(415).json({error:'JSON required.'});
 const result=await api.handle(req.method,req.path,req.body||{},req.headers.cookie);
 if(result.cookie)res.set('Set-Cookie',result.cookie);
 res.json(result.data);
 }catch(err){next(err);}
});
app.use((err,req,res,next)=>res.status(err.status||500).json({error:err.status?err.message:'Server error.'}));
app.use(express.static(resolve('dist')));
// Classic Logisim also requests some of its public resources at root-relative URLs.
app.use(express.static(resolve('dist/lab/logisim'),{index:false,redirect:false}));
app.listen(Number(process.env.PORT||4173),process.env.HOST||'127.0.0.1',()=>console.log('Logic Lab: http://127.0.0.1:'+(process.env.PORT||4173)));
