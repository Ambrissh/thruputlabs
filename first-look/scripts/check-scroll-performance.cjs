// Navigation must not scrub text, move content or remeasure geometry on scroll.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||require('node:path').resolve(__dirname,'..');
const events={},observers=[],targets=Array.from({length:8},()=>({classes:new Set(),classList:{add(name){this.owner.classes.add(name)}}}));
for(const target of targets)target.classList.owner=target;
const document={querySelectorAll:()=>targets};
const context={document,window:null,matchMedia:()=>({matches:false}),addEventListener:(name,fn)=>(events[name]??=[]).push(fn),IntersectionObserver:class{constructor(callback){this.callback=callback;this.observed=new Set();observers.push(this)}observe(target){this.observed.add(target)}unobserve(target){this.observed.delete(target)}},console};context.window=context;
vm.createContext(context);
const app=fs.readFileSync(root+'/dist/app.js','utf8').split('const nav=')[0]+'})();';
const sections=fs.readFileSync(root+'/dist/sections.js','utf8').split('// All art is drawn')[0]+'})();';
vm.runInContext(app,context);vm.runInContext(sections,context);
assert.equal((events.scroll||[]).length,0,'Reading content must not require a scroll-frame callback');
const observer=observers[0];assert.equal(observer.observed.size,8);
observer.callback(targets.map(target=>({target,isIntersecting:true})));
assert.equal(observer.observed.size,0,'Reveals happen once and then stop observing');
for(const target of targets)assert.ok(target.classes.has('is-visible'),'Revealed content stays readable when scrolling back');
console.log('PASS: no scroll-scrubbed text or scroll geometry reads; section reveals finish once.');
const relaySource=fs.readFileSync(root+'/dist/sections.js','utf8');
let relayReads=0;
const cards=Array.from({length:4},()=>({style:{},get offsetHeight(){relayReads++;return 190}}));
const clamp=v=>Math.max(0,Math.min(1,v)),relayContext={relay:{width:1350,height:420,paint:draw=>draw({})},cards,cardHeights:[180,190,200,210],reviewTime:0,count:3,reduced:false,cardWidth:396,PASS_START:1.55,PASS_END:2.2,smooth:(a,b,t)=>{let v=clamp((t-a)/(b-a));return v*v*(3-2*v)},lerp:(a,b,t)=>a+(b-a)*t,line(){},drawRobot(){}};
vm.createContext(relayContext);vm.runInContext(relaySource.slice(relaySource.indexOf('function drawRelay()'),relaySource.indexOf('function resizeRelay()')),relayContext);
for(const time of [0,1.55,1.85,2.2]){relayContext.reviewTime=time;vm.runInContext('drawRelay()',relayContext);}
assert.equal(relayReads,0,'Robot handoffs must not measure cards during animation');
console.log('PASS: robot handoffs use cached geometry without synchronous card measurements.');

// Updating project text during a handoff must not force synchronous layout.
const handoffSource=fs.readFileSync(root+'/dist/sections.js','utf8');let handoffReads=0;
const handoffCards=Array.from({length:3},()=>({querySelector:()=>({textContent:''}),get offsetHeight(){handoffReads++;return 190}}));
const handoffContext={cards:handoffCards,reviews:[{brand:'Client',quote:'Project detail',place:'Location'}],reviewIndex:0,cardHeights:[190,190,190]};
vm.createContext(handoffContext);vm.runInContext(handoffSource.slice(handoffSource.indexOf('function showReviews('),handoffSource.indexOf('function sync(){',handoffSource.indexOf('function showReviews('))),handoffContext);
vm.runInContext('showReviews()',handoffContext);assert.equal(handoffReads,0,'Project-text handoffs must use asynchronously cached card heights');
console.log('PASS: changing robot project cards does not synchronously remeasure their layout.');
