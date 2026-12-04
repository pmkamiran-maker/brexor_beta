'use strict';
const {AsyncLocalStorage}=require('node:async_hooks');
const {Pool}=require('pg');
const context=new AsyncLocalStorage();
let pool,ready;
function database(){
  if(pool)return pool;
  const connectionString=process.env.DATABASE_URL||process.env.POSTGRES_URL;
  if(!connectionString)throw Object.assign(new Error('Configure DATABASE_URL'),{code:'BREXOR_SETUP'});
  pool=new Pool({connectionString,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:10000,allowExitOnIdle:true});
  pool.on('error',e=>console.error('Postgres connection:',e.code));
  return pool;
}
async function transaction(fn){
  const c=await database().connect();
  try{await c.query('BEGIN');const result=await fn(c);await c.query('COMMIT');return result;}
  catch(e){await c.query('ROLLBACK').catch(()=>{});throw e;}
  finally{c.release();}
}
async function initialize(createAdmin){
  if(!ready)ready=transaction(async c=>{
    await c.query('SELECT pg_advisory_xact_lock(74821635)');
    await c.query('CREATE TABLE IF NOT EXISTS brexor_state (id integer PRIMARY KEY, body jsonb NOT NULL)');
    await c.query('CREATE TABLE IF NOT EXISTS brexor_files (url text PRIMARY KEY, mime text NOT NULL, bytes bytea NOT NULL)');
    await c.query('CREATE TABLE IF NOT EXISTS brexor_parts (owner_id text, batch text, part integer, bytes bytea NOT NULL, created timestamptz DEFAULT now(), PRIMARY KEY(owner_id,batch,part))');
    if(!(await c.query('SELECT id FROM brexor_state WHERE id=1')).rows.length){
      if(!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD)throw Object.assign(new Error('Configure administrator'),{code:'BREXOR_SETUP'});
      const ctx={db:structuredClone(require('./catalog.json'))};
      context.run(ctx,createAdmin);
      await c.query('INSERT INTO brexor_state(id,body) VALUES (1,$1)',[JSON.stringify(ctx.db)]);
    }
  }).catch(e=>{ready=null;throw e});
  return ready;
}
function state(){return context.getStore();}
async function run(write,fn){
  return transaction(async c=>{
    const row=(await c.query('SELECT body FROM brexor_state WHERE id=1'+(write?' FOR UPDATE':''))).rows[0];
    const ctx={db:row.body,c,dirty:false,after:[]};
    await context.run(ctx,fn);
    if(ctx.dirty){
      if(!write)throw new Error('Unexpected read-only update');
      await c.query('UPDATE brexor_state SET body=$1 WHERE id=1',[JSON.stringify(ctx.db)]);
    }
    return ctx.after;
  });
}
async function part(owner,body){
  const {batch,index,chunk}=body;
  if(!/^[a-f0-9-]{36}$/i.test(batch)||!Number.isInteger(index)||index<0||index>=32||typeof chunk!=='string'||chunk.length>2900000)throw new Error('Invalid upload part');
  const c=state().c;
  if(!index)await c.query("DELETE FROM brexor_parts WHERE created<now()-interval '1 day'");
  await c.query('INSERT INTO brexor_parts(owner_id,batch,part,bytes) VALUES($1,$2,$3,$4) ON CONFLICT(owner_id,batch,part) DO UPDATE SET bytes=excluded.bytes',[owner,batch,index,Buffer.from(chunk,'base64')]);
}
async function assemble(owner,body){
  const c=state().c;
  const {rows}=await c.query('SELECT part,bytes FROM brexor_parts WHERE owner_id=$1 AND batch=$2 ORDER BY part',[owner,body.batch]);
  if(!rows.length||rows.length!==body.count||rows.some((r,i)=>r.part!==i))throw new Error('Incomplete upload');
  await c.query('DELETE FROM brexor_parts WHERE owner_id=$1 AND batch=$2',[owner,body.batch]);
  return {mime:body.mime||'application/octet-stream',buffer:Buffer.concat(rows.map(r=>r.bytes))};
}
async function file(path,req,res){
  const row=(await database().query('SELECT mime,bytes FROM brexor_files WHERE url=$1',[path])).rows[0];
  if(!row){res.statusCode=404;return res.end('Not found');}
  res.setHeader('Content-Type',row.mime);
  res.setHeader('Cache-Control','public, max-age=3600');
  if(req.method==='HEAD')return res.end();
  const {Readable}=require('node:stream');
  const {pipeline}=require('node:stream/promises');
  function* blocks(){for(let i=0;i<row.bytes.length;i+=65536)yield row.bytes.subarray(i,i+65536);}
  await pipeline(Readable.from(blocks()),res);
}
module.exports={initialize,run,state,part,assemble,file};
