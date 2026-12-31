import { HaituSpineRenderer } from "./spine/haitu-spine.js";
const title="星海蝶烬",id="haitu_firefly",base=new URL("./firefly-dynamic/",import.meta.url).href;
const textFile=url=>new Promise((resolve,reject)=>{
 const r=new XMLHttpRequest();r.open("GET",url,true);
 r.onload=()=>r.status===200||(!r.status&&r.responseText)?resolve(r.responseText):reject(new Error(url));
 r.onerror=()=>reject(new Error(url));r.send();
});
// 图鉴和对局使用不同的 WebGL 上下文。按播放器缓存资源，避免重复上传贴图。
function loadJson(engine,name){
 if(engine.data.has(name))return engine.data.get(name);
 const job=(async()=>{
  await engine.ready;
  const s=engine.spine,[data,text]=await Promise.all([".json",".atlas"].map(ext=>textFile(base+name+ext)));
  const atlas=new s.TextureAtlas(text);
  await Promise.all(atlas.pages.map(async page=>{
   const im=new Image();im.src=base+page.name;await im.decode();
   if(engine.disposed)throw Error("播放器已释放");
   page.setTexture(new s.GLTexture(engine.context,im));
  }));
  const skeletonData=new s.SkeletonJson(new s.AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(data));
  const asset={atlas,skeletonData,premultipliedAlpha:false};
  engine.loaded.set(name,asset);
  return asset;
 })();
 engine.data.set(name,job);
 job.catch(()=>{if(engine.data.get(name)===job)engine.data.delete(name)});
 return job;
}
export const fireflyPortrait={
 name:title,
 loadEffects:engine=>loadJson(engine,"TeXiao"),
 load:engine=>Promise.all(['BeiJing','XingXiang'].map(name=>loadJson(engine,name))),
 play(engine,surface){
  return ['BeiJing','XingXiang'].map(name=>engine.play(surface,{name,action:'DaiJi',loop:true,x:[0,.5],y:[0,.5]}));
 },
 fit([bg,idle],width,height){
  if(!bg||!idle)return;
  bg.scale=Math.max(width/1020,height/1740);
  idle.scale=Math.max(width/768,height/950);
  idle.y=height*.5-(idle.speed===0?316:440)*idle.scale;
 }
};
class FireflyRenderer extends HaituSpineRenderer {
 renderSurface(surface,dt){
  for(const n of surface.nodes)if(n.motion)n.motion(n,n.skeleton.state.tracks[0].trackTime);
  super.renderSurface(surface,dt);
 }
}
function matchesSkin(value){
 const [name,path]=Array.isArray(value)?value:[value];
 if(String(name||'').replace(/__\d+$/,'')===title)return true;
 // 旧版图鉴写入 ["HD.png", "extension/美元杀/firefly-dynamic/HD.png"]。
 // 仅匹配完整的资源目录，其他皮肤也可能使用相同的文件名。
 return /(?:^|\/)firefly-dynamic\/HD\.png(?:[?#].*)?$/i.test(String(path||name||'').replace(/\\/g,'/'));
}
const xy=el=>{let r=el.getBoundingClientRect();return [r.left+r.width/2,innerHeight-r.top-r.height/2]};
const smooth=n=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,n)));
const mix=(a,b,t)=>a+(b-a)*t;
function related(e,skill){
 for(let k=0;e&&k<10;k++,e=e.parent){
  if(e.skill===skill||e.name===skill||e.sourceSkill===skill)return true;
  if(e.name==='phase')break;
 }
 return false;
}
export function aimFireflyEffect(n,from){
   const action=n.action;
   const sk=n.skeleton,original=sk.updateWorldTransform;
   const list=action==='Ignite'?[sk.findBone('Bug')]:Array.from({length:5},(_,i)=>sk.findBone('Wing'+i));
   sk.updateWorldTransform=function(physics){
    const offsets=list.map(b=>[b.x,b.y]);
    for(const b of list){
     let t=Math.max(0,Math.min(1,-b.x/1000));
     if(t>0){b.x=t*(from[0]-n.x)/n.scale;b.y+=t*(from[1]-n.y)/n.scale}
    }
    original.call(this,physics);list.forEach((b,i)=>{[b.x,b.y]=offsets[i]})
   };
}
export function installFireflySkin(lib,game,ui,get){
 game.haituFireflySkin?.dispose?.();
 let enabled=lib.config?.extension_美元杀_haitu_fireflyDynamic!==false,renderer,flight,loading,disposed=false;
 const live=new Map();
 let releaseTimer;
 function release(){
  clearTimeout(releaseTimer);
  flight?.canvas.remove();
  renderer?.dispose();
  flight=renderer=loading=null;
 }
 function selected(p,deputy){
  if((deputy?p.name2:p.name1||p.name)!==id||p.isUnseen?.(deputy?1:0))return false;
  // Player.init 将武将编号填入 skin.name/name2，只有显式换肤才覆盖图鉴设置。
  const slot=p.skin?.[deputy?'name2':'name'];
  const current=slot&&slot!==id?slot:p.skin?.[id]||lib.config?.skin?.[id];
  if(!matchesSkin(current))return false;
  const real=game.getExtensionConfig?.("美元杀","haitu_hideUnownedCharacter")??lib.config?.extension_美元杀_haitu_hideUnownedCharacter;
  if(real!==true)return true;
  const tools=game.haituGalleryDraw||lib.haituGalleryDraw;
  return !!tools?.isSkinUnlocked?.(id+'::'+title);
 }
 function setup(){
  clearTimeout(releaseTimer);
  if(loading)return loading;
  const r=renderer=new FireflyRenderer(base);
  loading=Promise.all([fireflyPortrait.load(r),fireflyPortrait.loadEffects(r)]).then(()=>{
   if(r!==renderer||disposed)return;
   const c=document.createElement('canvas');
   c.className='haitu-firefly-stage';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:100;pointer-events:none';
   document.body.append(c);flight=r.createSurface(c,()=>({width:innerWidth,height:innerHeight}));
  });
  return loading;
 }
 function leave(s){
  renderer?.stop(s.actor);s.actor=null;if(s.idle)s.idle.visible=true;
 }
 function unmount(s){
  clearTimeout(s.returnIdle);
  leave(s);for(const node of s.effects)renderer?.stop(node);
  renderer?.removeSurface(s.surface);s.canvas.remove();live.delete(s.p);
  if(!live.size&&!disposed)releaseTimer=setTimeout(release,3500);
 }
 async function mount(p,host,deputy){
  const canvas=document.createElement('canvas'),s={canvas,host,p,deputy,marks:new Map(),effects:new Set(),queue:[],ready:false};
  live.set(p,s);
  try{
   await setup();if(live.get(p)!==s||!flight)return;
   canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:inherit;z-index:0';
   canvas.className='haitu-firefly-portrait';host.prepend(canvas);
   s.surface=renderer.createSurface(canvas,()=>({width:host.clientWidth,height:host.clientHeight}));
   const nodes=fireflyPortrait.play(renderer,s.surface);
   [s.bg,s.idle]=nodes;
   s.idle.motion=()=>fireflyPortrait.fit(nodes,host.clientWidth,host.clientHeight);
   s.idle.motion(s.idle);s.ready=true;for(const args of s.queue.splice(0))signal(p,...args);
  }catch(err){
   if(live.get(p)!==s)return;
   unmount(s);console.warn(title,err);enabled=false;
   if(!live.size)release();
  }
 }
 function refresh(){
  if(disposed)return;
  const players=game.players||[];
  for(const s of live.values()){
   if(!enabled||!players.includes(s.p)||!selected(s.p,s.deputy)||!s.host.isConnected||s.host!==(s.deputy?s.p.node.avatar2:s.p.node.avatar))unmount(s);
   else if(s.ready&&s.canvas.parentNode!==s.host)s.host.prepend(s.canvas);
  }
  if(!enabled)return;
  for(const p of players)for(const d of [false,true]){
   const host=d?p.node?.avatar2:p.node?.avatar;
   if(!live.has(p)&&host?.isConnected&&selected(p,d))void mount(p,host,d);
  }
 }
 function spot(s){return s.actor?[s.actor.x,s.actor.y]:xy(s.host)}
 function home(s){const [x,y]=xy(s.host);return [x,y-440*s.idle.scale]}
 function act(s,action,loop=false,done){
  const origin=spot(s),startScale=s.actor?.scale||s.idle.scale;
  leave(s);s.idle.visible=false;
  const n=s.actor=renderer.play(flight,{name:'XingXiang',action,loop,x:origin[0],y:origin[1],scale:startScale});
  n.motion=(node,t)=>{
   if(node.carry){origin[0]=node.carry[0];origin[1]=node.carry[1]} const h=home(s),k=smooth(t/(action==='ShiShang'?1.45:.64));
   let dest=[innerWidth*.49,innerHeight*.53],size=Math.min(innerHeight/2770,innerWidth/2600,.36);
   if(action==='ShiShang'){dest=[h[0],h[1]+124*s.idle.scale];size=s.idle.scale}
   if(action==='GongJi'||action==='Weave'||action==='Rebirth'){
    dest=[innerWidth*.48,innerHeight*.52];size*=1.31
   }
   node.x=mix(origin[0],dest[0],k);node.y=mix(origin[1],dest[1],k);node.scale=mix(node.carry?.[2]??startScale,size,k);
  };
  if(!loop)n.skeleton.state.addListener({complete:()=>{if(s.actor===n){const last=[n.x,n.y,n.scale];leave(s);done?.();if(s.actor){s.actor.x=last[0];s.actor.y=last[1];s.actor.scale=last[2];s.actor.carry=last}}}});
  return n;
 }
 function effect(s,action,target,from,scale=.25){
  const pos=typeof target==='function'?target:()=>target;
  const [x,y]=pos(),n=renderer.play(flight,{name:'TeXiao',action,x,y,scale});
  s.effects.add(n);n.skeleton.state.addListener({complete:()=>s.effects.delete(n)});
  n.motion=(node,time)=>{
   let [tx,ty]=pos();
   if(action==='Dual'){
    const progress=smooth((time-1.02)/.39);
    tx=mix(innerWidth/2,tx,progress);
    ty=mix(innerHeight/2,ty,progress);
   }
   node.x=tx;node.y=ty;
  };
  if(from)aimFireflyEffect(n,from);
  return n;
 }
 function slot(s,id){
  const bar=s.p.node.equips,card=Array.from(bar?.children||[]).find(c=>c.name==='feichu_'+id);
  if(card?.getBoundingClientRect().width)return xy(card);
  const r=bar?.getBoundingClientRect(),i=(Number(id.slice(5))||1)-.5;
  if(r?.width&&r.height)return r.width>r.height?[r.left+r.width*i/5,innerHeight-r.top-r.height/2]:[r.left+r.width/2,innerHeight-r.top-r.height*i/5];
  return xy(s.host);
 }
 function signal(p,kind,e={}){
  if(!live.has(p))refresh();const s=live.get(p);if(!s)return;
  if(!s.ready){s.queue.push([kind,e]);return}
  // 回合内留在头像框，短动作结束后恢复框内待机。
  const resume=()=>{if(s.active&&!s.falling)leave(s)};
  if(kind==='phaseBegin'&&e.skill==='jd_tianhuo'&&s.actor?.action==='ShiShang'){
   s.pendingStart=e;return;
  }
  if(s.pendingStart&&kind!=='dieAfter'){s.queue.push([kind,e]);return}
  if(kind==='phaseBegin'){
   clearTimeout(s.returnIdle);
   s.active=true;s.falling=false;s.origin=null;s.hot=e.skill==='jd_tianhuo';s.idle.speed=1;s.idle.skeleton.state.setAnimation(0,'DaiJi',true);
   resume();
  }else if(kind==='phaseJieshuBegin'){
   s.falling=true;s.origin=spot(s);
   act(s,'ShiShang',false,()=>{
    s.idle.skeleton.state.setAnimation(0,'ShiShang',false).trackTime=1.6;
    s.idle.speed=0;s.idle.y+=124*s.idle.scale;
    if(s.pendingStart){
     const next=s.pendingStart;s.pendingStart=null;signal(p,'phaseBegin',next);
     for(const args of s.queue.splice(0))signal(p,...args)
    }else{
     // 留出天火衔接时间，未追加回合时恢复待机，避免整轮停在失熵尾帧。
     s.returnIdle=setTimeout(()=>{
      s.idle.speed=1;
      s.idle.skeleton.state.setAnimation(0,'DaiJi',true);
     },1200);
    }
   });
  }else if(kind==='phaseAfter'||kind==='phaseCancelled'||kind==='phaseSkipped'){
   s.active=false;s.hot=false;if(!s.falling)leave(s);
  }else if(kind==='useCard2'){
   const targets=[...new Set(e.targets||[])],fire=e.card?.name==='huogong'&&related(e,'jd_tianhuo_use');
   if(!targets.length)return;
   const start=s.actor?spot(s):home(s),castScale=s.actor?.scale||s.idle.scale;
   if(fire&&targets.includes(p)){
    act(s,s.hot?'Rebirth':'Weave',false,resume);
    if(s.hot)effect(s,'Emerge',()=>spot(s),null,.38);
   }else if(fire&&s.hot){
    leave(s);
   }else act(s,'GongJi',false,resume);
   for(const t of targets.filter(t=>t!==p)){
    const dest=()=>xy(t.node?.avatar||t);
    if(fire&&s.hot){
     effect(s,'Dual',dest,null,Math.min(innerWidth/3250,innerHeight/1650,.52));
    }else effect(s,fire?'Ignite':'Strike',dest,[start[0]+castScale*124,start[1]+castScale*508],.21)
   }
  }else if(kind==='disableEquipAfter'||kind==='enableEquipAfter'){
   for(let key of e.slots||[]){
    if(typeof key==='number')key='equip'+key;
    if(kind==='disableEquipAfter'){
     const dest=slot(s,key);s.marks.set(key,dest);effect(s,'Crash',dest,s.origin||spot(s),.113)
    }else{effect(s,'JianWo',s.marks.get(key)||slot(s,key),null,.134);s.marks.delete(key)}
   }
  }else if(kind==='dieAfter')unmount(s);
 }
 const triggers=['phaseBegin','phaseJieshuBegin','phaseAfter','phaseCancelled','phaseSkipped','useCard2','disableEquipAfter','enableEquipAfter','dieAfter'];
 lib.skill._haitu_firefly_motion={
  trigger:{player:triggers},charlotte:true,silent:true,forced:true,firstDo:true,forceDie:true,
  filter(e,p,t){
   if(!enabled||!(p.name1===id||p.name===id||p.name2===id))return false;
   if(t==='useCard2')return e.targets?.length&&(e.card?.name==='sha'||(e.card?.name==='huogong'&&related(e,'jd_tianhuo_use')));
   if(t==='disableEquipAfter')return related(e,'jd_shishang_disable');
   if(t==='enableEquipAfter')return related(e,'jd_jianwo_reset')||related(e,'jd_tianhuo_reset');
   return true;
  },
  content(event,trigger,player){try{game.haituFireflySkin?.signal(player,event.triggername,trigger)}catch(err){console.warn("流萤动皮",err)}}
 };
 game.addGlobalSkill?.('_haitu_firefly_motion');
 const timer=setInterval(()=>{if(!document.hidden)refresh()},650);lib.arenaReady?.push(refresh);
 game.haituFireflySkin={signal,refresh,setEnabled(value){enabled=!!value;refresh()},
 dispose(){disposed=true;clearInterval(timer);for(const s of live.values())unmount(s);release()}};
 refresh();return game.haituFireflySkin;
}
