/* Offline orchestration tests; do not pretend to test hosted RLS or real Auth. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root,'docs/auth.js'),'utf8');
const payload = {version:1,topics:['e','k'].flatMap(s=>Array.from({length:10},(_,i)=>({id:s+(i+1),sections:[],quiz:[]}))),official:{e:Array(10).fill(''),k:Array(10).fill('')}};
async function setup({valid=true,approved=true,session=null,materialError=false}={}) {
  const elements=new Map(), calls=[], state={session,approved,materialError};
  const item=id=>{
    if(!elements.has(id))elements.set(id,{id,hidden:true,disabled:false,value:'',textContent:'',open:false,
      classList:{toggle(){},add(){},remove(){}},replaceChildren(){},close(){this.open=false}});
    return elements.get(id);
  };
  const chain=(table)=>{
    const c={select:()=>c,eq:()=>c,maybeSingle:async()=>({data:state.approved?{user_id:'uid',username:'anna'}:null,error:null}),
      then(resolve){resolve({data:[],error:null})},
      upsert:async(row)=>{calls.push(['upsert',row]);return {error:null}}};
    return c;
  };
  const client={auth:{
    getSession:async()=>({data:{session:state.session}}),
    getUser:async()=>({data:{user:{id:'uid'}}}),
    onAuthStateChange(){},
    signInWithPassword:async()=>({data:{session:{user:{id:'uid'}}}}),
    setSession:async()=>({data:{session:{user:{id:'uid'}}}}),
    signOut:async()=>{calls.push(['signOut']); return {error:null}},
    resetPasswordForEmail:async(email,options)=>{calls.push(['reset',email,options.redirectTo]);return {error:null}}
  },from:chain,storage:{from:()=>({download:async(p)=>{
    calls.push(['download',p]);
    return state.materialError?{error:'error'}:{data:new Blob([p==='study-data.json'?JSON.stringify(payload):'test'])}
  }})}};
  const location=new URL('https://demo.github.io/bionika/');
  location.replace=url=>calls.push(['replace',url]);location.reload=()=>{};
  const win={BIONIKA_CONFIG:{supabaseUrl:'https://abc.supabase.co',publishableKey:valid?'sb_publishable_fake':'sb_secret_bad',bucket:'study-materials',loginFunction:'username-login'},
    supabase:{createClient(){calls.push(['create']);return client}},addEventListener(){},sessionStorage:{removeItem(){}},
    confirm:()=>true,startStudyApp:options=>{state.options=options;calls.push(['start']);return {stop(){calls.push(['stop'])}}}};
  vm.runInNewContext(source,{window:win, document:{getElementById:item},location,history:{replaceState(){}},URL,URLSearchParams,Blob,
      sessionStorage:win.sessionStorage,setInterval:()=>1,clearInterval(){},setTimeout,fetch:async(url,opts)=>{
        calls.push(['fetch',url,JSON.parse(opts.body).username]);
        return {ok:true,status:200,json:async()=>({access_token:'token',refresh_token:'refresh'})}
      }});
  await new Promise(resolve=>setImmediate(resolve));
  return {item,calls,state};
}
const ev={preventDefault(){}};
{
  const {item,calls}=await setup({valid:false});
  assert.equal(item('authError').hidden,false);assert.equal(calls.length,0);
}
{
  const {item,calls}=await setup();
  assert.equal(item('studyApp').hidden,true);assert.equal(item('authLogin').hidden,false);
  assert(!calls.some(c=>c[0]==='download'));
}
{
  const {item,calls}=await setup({session:{},approved:false});
  assert.equal(item('studyApp').hidden,true);assert.equal(item('authLogin').hidden,false);
  assert(!calls.some(c=>c[0]==='download'));
}
{
  const {item,calls}=await setup({session:{},materialError:true});
  assert.equal(item('authError').hidden,false);assert.equal(item('studyApp').hidden,true);
  assert(!calls.some(c=>c[0]==='start'));
}
{
  const {item,calls,state}=await setup();
  item('loginIdentifier').value='Anna';item('loginPassword').value='test-only-password';
  await item('loginForm').onsubmit(ev);
  assert.equal(item('studyApp').hidden,false);assert.equal(item('loginPassword').value,'');
  assert(calls.some(c=>c[0]==='fetch'&&c[2]==='anna'));
  assert(calls.some(c=>c[0]==='download'&&c[1]==='study-data.json'));
  state.options.saveTopicProgress('e1',{status:2,best:5,attempts:1,review:[]});
  await new Promise(resolve=>setImmediate(resolve));
  assert(calls.some(c=>c[0]==='upsert'&&c[1].user_id==='uid'&&c[1].topic_id==='e1'));
  await item('logoutButton').onclick();
  assert.equal(item('studyApp').hidden,true);
  assert(calls.some(c=>c[0]==='signOut'));assert(calls.some(c=>c[0]==='stop'));
}
{
  const {item,calls}=await setup();
  item('recoveryEmail').value='test@example.com';
  await item('forgotForm').onsubmit(ev);
  assert(calls.some(c=>c[0]==='reset'&&c[2]==='https://demo.github.io/bionika/?mode=recovery'));
}
console.log('PASS: offline configuration, unauthenticated/unauthorized denial, missing data, alias login, progress, logout, recovery redirect.');
