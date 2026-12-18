import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
export function mockEnvironment(){
 const db=new DatabaseSync(':memory:');for(const file of fs.readdirSync('drizzle').sort().filter(x=>x.endsWith('.sql')))db.exec(fs.readFileSync('drizzle/'+file,'utf8'));
 const files=new Map();
 return {DB:{prepare(q){let args=[];const st=db.prepare(q);return {bind(...a){args=a;return this},async first(){return st.get(...args)||null},async all(){return {results:st.all(...args)}},async run(){const r=st.run(...args);return {meta:{changes:Number(r.changes)}}}}}},BUCKET:{async put(k,data){files.set(k,data)},async get(k){const body=files.get(k);return body?{body}:null}},ACADEMY_BRIDGE_SECRET:'local-test-only',ACADEMY_SETUP_CODE:'local-setup-only'}
}
