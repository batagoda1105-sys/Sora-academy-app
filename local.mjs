// Optional standalone local development runner for the exported copy.
// The original hosted application code is unmodified. Local data never syncs to the live Site.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import app from './dist/server/index.js';

const root=path.resolve(process.env.SORA_LOCAL_DATA_DIR || '.sora-local-data');
const fileRoot=path.join(root,'resources');
fs.mkdirSync(fileRoot,{recursive:true,mode:0o700});
const db=new DatabaseSync(path.join(root,'academy.sqlite'));
db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
for(const file of fs.readdirSync('drizzle').sort().filter(x=>x.endsWith('.sql'))){
 if(db.prepare('SELECT name FROM local_migrations WHERE name=?').get(file))continue;
 db.exec('BEGIN IMMEDIATE');
 try {db.exec(fs.readFileSync(path.join('drizzle',file),'utf8'));db.prepare('INSERT INTO local_migrations(name) VALUES(?)').run(file);db.exec('COMMIT');}
 catch(e){db.exec('ROLLBACK');throw e;}
}
const codePath=path.join(root,'setup-code.txt');
if(!fs.existsSync(codePath))fs.writeFileSync(codePath,randomBytes(12).toString('hex'),{mode:0o600});
const setupCode=fs.readFileSync(codePath,'utf8').trim();
const localPath=key=>{
 if(typeof key!=='string'||!/^pdf\/[0-9a-f-]+\.pdf$/.test(key))throw new Error('Invalid local resource key');
 return path.join(fileRoot,key.slice(4));
};
const env={
 DB:{prepare(q){let args=[];const st=db.prepare(q);return {bind(...values){args=values;return this;},async first(){return st.get(...args)||null;},async all(){return {results:st.all(...args)};},async run(){const result=st.run(...args);return {meta:{changes:Number(result.changes)}};}};}},
 BUCKET:{async put(k,data){const out=localPath(k);fs.writeFileSync(out,new Uint8Array(data),{mode:0o600});},async get(k){const out=localPath(k);if(!fs.existsSync(out))return null;return {body:fs.readFileSync(out)};}},
 ACADEMY_SETUP_CODE:setupCode
};
const port=Number(process.env.PORT||3000);
if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Invalid PORT.');
const url='http://127.0.0.1:'+port;
const server=http.createServer(async(req,res)=>{
 const host=req.headers.host;
 if(host!=='127.0.0.1:'+port&&host!=='localhost:'+port){res.writeHead(403);res.end('Local access only.');return;}
 try {
   const chunks=[];let size=0;
   for await(const chunk of req){size+=chunk.length;if(size>12*1024*1024){res.writeHead(413);res.end('Request too large.');return;}chunks.push(chunk);}
   const body=chunks.length?Buffer.concat(chunks):undefined;
   const r=await app.fetch(new Request('http://'+host+req.url,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:body}),env);
   res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
 } catch(e){console.error('Local request failed:',e.message);res.writeHead(500);res.end('Local server error.');}
});
server.listen(port,'127.0.0.1',()=>{
 console.log('\nSora Academy — LOCAL development edition');
 console.log('Open: '+url);
 console.log('Data folder: '+root);
 if(!db.prepare("SELECT id FROM academy_accounts WHERE role='admin'").get()){
   console.log('FIRST RUN ONLY — local setup code: '+setupCode);
   console.log('Choose your own username and password (at least 12 characters).');
 }
 console.log('This local app is separate from the live website. Press Ctrl+C to stop.\n');
 if(process.argv.includes('--open')&&process.platform==='win32'){
   const child=spawn('cmd.exe',['/d','/c','start','',url],{stdio:'ignore',windowsHide:true});child.unref();
 }
});
server.on('error',e=>{console.error('Unable to start local server:',e.message);db.close();process.exitCode=1;});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>{db.close();process.exit(0);}));
