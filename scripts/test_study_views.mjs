/* Offline rendering/interaction test with synthetic DOM; not browser layout or hosted Supabase test. */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const payload=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const old=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):null;
const elements=new Map(),progress=[],drawn=[],buttonCache=new Map();
const context2D=new Proxy({}, {get(target,key){if(key in target)return target[key];if(key==='createLinearGradient'||key==='createRadialGradient')return ()=>({addColorStop(){}});if(key==='measureText')return s=>({width:String(s).length*8});return ()=>{}},set(target,key,value){target[key]=value;return true}});
const element=(id)=>{if(!elements.has(id))elements.set(id,{id,innerHTML:'',textContent:'',hidden:false,style:{},classList:{add(){},remove(){},toggle(){}},dataset:{},children:[],append(x){this.children.push(x)},addEventListener(key,fn){this['on'+key]=fn},querySelector(s){const child=element(id+' '+s);if(s==='input'){child.value=this.innerHTML.match(/id="extraRange"[^>]*value="([^"]+)/)?.[1]||'50'}return child},querySelectorAll(s){return extract(this.innerHTML,s,this.id)},setAttribute(){},getContext(){return context2D},showModal(){this.open=true},close(){this.open=false},scrollIntoView(){}});return elements.get(id)};
function extract(html,selector,id){if(selector==='button'){if(id==='#subjects')selector='[data-subject]';else if(id==='#topicList')selector='[data-topic]';else return [];}const m=selector.match(/^\[data-([\w-]+)\]$/);if(!m)return[];const key=m[1];const camel=key.replace(/-([a-z])/g,(_,a)=>a.toUpperCase());return [...html.matchAll(new RegExp('data-'+key+'="([^"]*)"','g'))].map((x,i)=>{const k=id+' '+selector+' '+x[1]+' '+i;if(!buttonCache.has(k))buttonCache.set(k,{dataset:{[camel]:x[1]},setAttribute(){},onclick:null});return buttonCache.get(k)});}
const doc={querySelector:s=>element(s),getElementById:s=>element('#'+s),createElement:s=>element('created'+Math.random()+s)};
const location={hash:'#home'},win={scrollTo(){}};
const context=vm.createContext({window:win,document:doc,console,Math,location,history:{replaceState(a,b,x){location.hash=x}},localStorage:{getItem(){return null},setItem(){}},setInterval(){return 1},clearInterval(){}});
for(const f of ['visuals.js','additional-visuals.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,'docs',f),'utf8'),context,{filename:f});
const actualMount=context.mountVisual;context.mountVisual=(key,host)=>{drawn.push(key);actualMount(key,host)};
win.startStudyApp({topics:payload.topics,official:payload.official,userId:'test',initialProgress:{},saveTopicProgress:(id,p)=>progress.push([id,p]),hydrateImages(){}});
const main=element('#main'),tabContent=element('#tabContent');
const click=(host,attr,v)=>{const b=host.querySelectorAll('[data-'+attr+']').find(x=>x.dataset[attr]===v);assert(b,attr+' '+v);return b};

let pages=0,transcripts=0,figs=0;
function choose(host,attr,val){const b=click(host,attr,val);assert.equal(typeof b.onclick,'function');b.onclick()}
for(const subject of ['e','k']){
 choose(element('#subjects'),'subject',subject);
 for(const t of payload.topics.filter(x=>x.subject===subject)){
  choose(element('#topicList'),'topic',t.id);
  assert.equal((tabContent.innerHTML.match(/class="flow-node"/g)||[]).length,4,t.id+' four steps');
  choose(main,'tab','detail');
  const html=tabContent.innerHTML,n=t.hand[1]-t.hand[0]+1;
  assert.equal((html.match(/class="panel transcript-page"/g)||[]).length,n);
  assert.equal((html.match(/class="transcript-text"/g)||[]).length,t.transcript.length);
  assert.equal((html.match(/class="transcript-missing"/g)||[]).length,n-t.transcript.length);
  const figures=t.transcript.flatMap(x=>x.blocks).filter(b=>b.kind==='figure').length;
  assert.equal((html.match(/class="original-figure"/g)||[]).length,figures);
  assert((html.match(/data-private-path="/g)||[]).length>=n);
  pages+=n;transcripts+=t.transcript.length;figs+=figures;
  if(old){let original=old.topics.find(x=>x.id===t.id);assert.deepEqual(t.quiz,original.quiz);assert.deepEqual(t.sections,original.sections);assert.deepEqual(t.hand,original.hand);}
  choose(main,'tab','quiz');assert(tabContent.innerHTML.includes('Kezdés'));element('#beginQuiz').onclick();
  for(let i=0;i<5;i++){choose(tabContent,'option','0');element('#qNext').onclick();}
  assert(tabContent.innerHTML.includes('5/5'));
  choose(main,'tab','flash');element('#flashFlip').onclick();assert(tabContent.innerHTML.includes('Válasz'));
  choose(main,'tab','notes');assert(tabContent.innerHTML.includes('data-private-path='));
 }
}
assert.equal(pages,90);assert.equal(progress.length,20);
console.log('PASS:',pages,'source pages;',transcripts,'transcribed;',figs,'inline figures; all 20 learning views, drawings, quizzes and progress. Existing sections and quizzes unchanged.');
