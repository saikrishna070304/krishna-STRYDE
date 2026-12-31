// Run only on loopback. The production worker never loads this identity simulator.
import {DatabaseSync} from 'node:sqlite';
import http from 'node:http';
import {gzipSync} from 'node:zlib';
import fs from 'node:fs';
import worker from './dist/server/index.js';
export function database(file=':memory:') {
 const db=new DatabaseSync(file);
 return {
  prepare(sql) {
   let args=[];
   return {
    bind(...values){args=values;return this},
    first(){return db.prepare(sql).get(...args)},
    all(){return {results:db.prepare(sql).all(...args)}},
    run(){return {meta:db.prepare(sql).run(...args)}}
   }
  },
  batch(commands){
   db.exec('BEGIN IMMEDIATE');
   try{const results=commands.map(c=>c.run());db.exec('COMMIT');return results}
   catch(error){db.exec('ROLLBACK');throw error}
  }
 };
}
if(import.meta.main){
 const env={DB:database(process.env.EPHEMERAL==='1'?':memory:':'local.sqlite')};
 const port=Number(process.env.PORT)||4173;
 const origin='http://127.0.0.1:'+port;
 await worker.fetch(new Request(origin+"/api/catalog"),env);
 http.createServer(async (req,res)=>{
   const url=new URL(req.url,origin);
   if(req.headers.host!==new URL(origin).host || url.origin!==origin){res.writeHead(403).end();return}
   if(url.pathname.startsWith('/assets/') && /^\/assets\/(?:cards\/)?[\w.-]+$/.test(url.pathname) && fs.existsSync('..'+url.pathname)){
    res.setHeader('Content-Type',url.pathname.endsWith('.woff2')?'font/woff2':url.pathname.endsWith('.png')?'image/png':url.pathname.endsWith('.svg')?'image/svg+xml':url.pathname.endsWith('.ttf')?'font/ttf':'image/webp');
    return fs.createReadStream('..'+url.pathname).pipe(res);
   }
   const login=url.pathname==='/signin-with-chatgpt';
   if(login||url.pathname==='/signout-with-chatgpt'){
     const next=url.searchParams.get('return_to')||'/';
     res.writeHead(302,{'Set-Cookie':'localSession='+(login?'on':'off')+'; HttpOnly; Path=/; SameSite=Lax',
       Location:['/','/?open=account','/?open=checkout','/?open=returns','/?open=payments','/?open=refunds'].includes(next)?next:'/'}).end();return;
   }
   const headers=new Headers(req.headers);
   for(const key of [...headers.keys()]) if(key.startsWith('oai-'))headers.delete(key);
   if(req.headers.cookie?.includes('localSession=on')){
    headers.set('oai-authenticated-user-id','local');
    headers.set('oai-authenticated-user-email','runner@example.test');
    env.DB.prepare("INSERT OR IGNORE INTO settings VALUES ('owner','local')").run();
   }
   const parts=[];
   for await(const part of req)parts.push(part);
   const response=await worker.fetch(new Request(url,{method:req.method,headers,body:req.method==='POST'?Buffer.concat(parts):undefined}),env);
   let body=Buffer.from(await response.arrayBuffer());
   const outgoing=Object.fromEntries(response.headers);
   if(body.length>1024 && !url.pathname.startsWith('/api/')){
     outgoing.vary='Accept-Encoding';
     if(req.headers['accept-encoding']?.split(',').some(v=>v.trim()==='gzip')){
       outgoing['content-encoding']='gzip';
       body=gzipSync(body);
     }
   }
   res.writeHead(response.status,outgoing);
   res.end(body);
 }).listen(port,'127.0.0.1',()=>console.log('Local server: '+origin));
}
