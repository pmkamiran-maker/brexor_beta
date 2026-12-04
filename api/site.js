'use strict';
const store=require('../lib/store');
const app=require('../lib/site');
const {waitUntil}=require('@vercel/functions');
module.exports=async function handler(req,res){
  try{
    const url=new URL(req.url,'https://localhost');
    const route=url.searchParams.get('__brexor');
    url.searchParams.delete('__brexor');
    if(route!==null)url.pathname='/'+route.replace(/^\/+/, '');
    req.url=url.pathname+url.search;
    await store.initialize(app.ensureAdmin);
    if(url.pathname.startsWith('/uploads/')&&['GET','HEAD'].includes(req.method))return await store.file(url.pathname,req,res);
    const write=!['GET','HEAD'].includes(req.method)||url.pathname.startsWith('/auth/')||url.pathname==='/logout';
    // Do not acknowledge a write before Postgres commits it.
    const headers={};
    const reply={
      status:200,body:'',
      setHeader(k,v){headers[k.toLowerCase()]=v;},
      getHeader(k){return headers[k.toLowerCase()];},
      writeHead(status,h={}){this.status=status;for(const [k,v] of Object.entries(h))this.setHeader(k,v);},
      end(body){this.body=body||'';}
    };
    const after=await store.run(write,async()=>{
      await app.requestHandler(req,reply);
      if(reply.status>=500)throw new Error('Site request failed');
    });
    if(after.length){
      const work=Promise.allSettled(after.map(fn=>fn()));
      if(process.env.VERCEL)waitUntil(work);else await work;
    }
    res.writeHead(reply.status,headers);
    res.end(req.method==='HEAD'?undefined:reply.body);
  }catch(e){
    console.error('BREXOR request failed',e.code||e.name);
    if(res.headersSent)return res.destroy();
    res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});
    if(e.code==='BREXOR_SETUP')return res.end('BREXOR — завершите настройку проекта в Vercel. Подключите PostgreSQL (DATABASE_URL), задайте ADMIN_EMAIL и ADMIN_PASSWORD в Environment Variables, затем выполните Redeploy.');
    res.end('BREXOR temporarily unavailable. Check the PostgreSQL connection, initial administrator settings and deployment logs.');
  }
};
