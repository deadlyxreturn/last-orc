// build10: elemental status system (Chill, Frozen, Burn, Thermal Shock), the v2 element/pressure upgrades,
// projectiles (Ice Shards, archer arrows, troll ice chunks) and ground patches (Burning Ground, magma trail).
// Numbers from review/upgrades_v2/upgrade_plan.json. Game time only (st.elapsed): freezes with pause and level-up.
window.ELEM={
 chill:{max:5,ms:2500,cap:.5,eliteCap:.3,tint:0x9fd8ff},frozen:{immuneMs:2000,bonus:.15,eliteMul:.5},burn:{ms:3000,tick:500},
 frost_axe:{slow:[.08,.09,.1,.11,.12],freeze:[0,0,1000,1200,1400],bonus:[.05,.1,.15,.2,.25]},
 flame_axe:{dps:[2,2.5,3,3.5,4],max:[3,3,4,4,5]},
 ice_shards:{cd:[2400,2200,2000,1800,1600],count:[2,2,3,3,4],dmg:[10,12,13,15,17],pierce:[1,1,2,2,3],speed:520,range:320,maxAlive:24},
 ice_nova:{cd:[9000,8250,7500,6750,6000],r:[140,150,160,170,180],dmg:[18,22,26,30,34],chill:3,crowd:8,crowdR:140},
 shatter:{pct:[.4,.6,.8],cap:60,r:[70,80,90],depth:2},
 wildfire:{n:[2,3,4],r:90},
 scorched_earth:{chance:[.2,.25,.3,.35,.4],r:[50,55,60,65,70],ms:4000,max:6,tick:500},
 blazing_heart:{stacks:[1,2,3],dmg:[.2,.4,.6],critFrom:2},
 frost_cleave:{chill:[2,3,4],dmg:[.1,.2,.3]},flame_cleave:{burn:[2,2,3],dmg:[.1,.2,.3]},
 frost_whirlwind:{r:[.1,.2,.3],dur:[0,0,500]},fire_whirlwind:{every:[2,2,1],dmg:[.15,.3,.45]},
 frost_stomp:{extra:[0,200,400],chillAfter:3},fire_stomp:{burn:[2,3,4],dmg:[.2,.35,.5]},
 frost_roar:{chill:[3,4,5]},inferno_roar:{burn:[2,3,4],buff:[.25,.4,.6]},
 outnumbered:{per:[.02,.03,.04],cap:[.3,.4,.5],r:160},scarred_hide:{per:[.015,.02,.025],cap:[.15,.2,.25],r:120},
 blood_siphon:{pct:[.01,.015,.02,.025],cap:[2,3,4,5]},headtaker:{big:[.2,.35,.5],exec:[.06,.08,.1]}};
const LV=(a,n)=>a[Math.max(0,Math.min(a.length,n)-1)];
class Elements{
 constructor(s){this.s=s;this.proj=[];this.ground=[];this.lava=[];this.shardCd=0;this.novaCd=0;this.pressT=0;this.near={o:0,s:0};this.siphonT=0;this.siphonHp=0;this.chainDepth=0;this.swing=0;
  this.stats={chill:0,frozen:0,burn:0,shock:0,shards:0,novas:0,shatters:0,wild:0,patches:0,execs:0,arrows:0,chunks:0};window.ELSTATS=this.stats}
 lv(id){return this.s.ups[id]||0}
 // element of an ability slot = its infusion (none until an ice/fire infusion is picked)
 abEl(k){const I={Q:['frost_cleave','flame_cleave'],W:['frost_whirlwind','fire_whirlwind'],E:['frost_stomp','fire_stomp'],R:['frost_roar','inferno_roar']}[k];
  return this.lv(I[0])?'ice':this.lv(I[1])?'fire':'none'}
 infId(k){const el=this.abEl(k);return FX_ABILITY[k][el]}
 // auto-attack element: frost or flame axe; with both, swings alternate (each hit still adds both statuses)
 atkEl(){const f=this.lv('frost_axe'),b=this.lv('flame_axe');if(f&&b)return(this.swing++&1)?'fire':'ice';return f?'ice':b?'fire':'none'}
 res(e,k){const R=(ENEMIES[e.type]||{}).res;return R&&R[k]!=null?R[k]:1}
 big(e){return e.elite||!!(ENEMIES[e.type]||{}).big}
 now(){return this.s.st.elapsed}
 // ---------- statuses ----------
 addChill(e,n,forceFreeze){if(e.dead||n<=0)return;const C=ELEM.chill,t=this.now(),mul=this.res(e,'chill');if(mul<=0)return;
  e.chillN=Math.min(C.max,(e.chillUntil>t?e.chillN:0)+n);e.chillUntil=t+C.ms;this.stats.chill++;
  const fa=this.lv('frost_axe');e.chillSlow=Math.min(this.big(e)||(ENEMIES[e.type]||{}).chillCap?Math.min(C.eliteCap,(ENEMIES[e.type]||{}).chillCap||1):C.cap,e.chillN*LV(ELEM.frost_axe.slow,Math.max(1,fa))*mul);
  this.s.events.emit('fx:status',{e,status:'chill',stacks:e.chillN});
  if(e.chillN>=C.max){const ms=forceFreeze||(fa>=3?LV(ELEM.frost_axe.freeze,fa):0);if(ms)this.freeze(e,ms)}}
 freeze(e,ms){const t=this.now(),mul=this.res(e,'freeze');if(e.dead||mul<=0||e.frozenUntil>t||e.freezeImm>t)return false;
  ms*=mul*(this.big(e)?ELEM.frozen.eliteMul:1);e.frozenUntil=t+ms;e.stun=0;e.fear=0;e.kx=e.ky=0;e.chillN=0;this.stats.frozen++;
  if(e.atk)e.atk=null;e.anims&&e.anims.pause();this.s.events.emit('fx:status',{e,status:'frozen'});return true}
 thaw(e,shock){if(!(e.frozenUntil>0))return;e.frozenUntil=0;e.freezeImm=this.now()+ELEM.frozen.immuneMs;e.anims&&e.anims.resume();
  this.s.events.emit('fx:status',{e,status:shock?'thermal_shock':'thaw'});if(e.chillAfter){const n=e.chillAfter;e.chillAfter=0;this.addChill(e,n)}}
 frozen(e){return e.frozenUntil>this.now()}
 addBurn(e,n,from){if(e.dead||n<=0)return;const mul=this.res(e,'burn');if(mul<=0)return;const fl=Math.max(1,this.lv('flame_axe')),bh=this.lv('blazing_heart'),t=this.now();
  const max=LV(ELEM.flame_axe.max,fl)+(bh?LV(ELEM.blazing_heart.stacks,bh):0);e.burnN=Math.min(max,(e.burnUntil>t?e.burnN:0)+n);e.burnUntil=t+ELEM.burn.ms;
  if(!(e.burnNext>t))e.burnNext=t+ELEM.burn.tick;e.burnMul=mul;this.stats.burn++;this.s.events.emit('fx:status',{e,status:'burn',stacks:e.burnN,from})}
 burnTick(e){const s=this.s,fl=Math.max(1,this.lv('flame_axe')),bh=this.lv('blazing_heart');let d=LV(ELEM.flame_axe.dps,fl)*e.burnN*ELEM.burn.tick/1000*(e.burnMul||1)*(1+(bh?LV(ELEM.blazing_heart.dmg,bh):0));
  const ir=this.lv('inferno_roar');if(ir&&s.st.elapsed<s.roarUntil)d*=1+LV(ELEM.inferno_roar.buff,ir);
  s.hitEnemy(e,d,'burn',{element:'fire',tick:true,noCrit:!(bh>=ELEM.blazing_heart.critFrom)})}
 // per-enemy update: returns movement multiplier (0 = rooted)
 updateEnemy(e,dt){const t=this.now();
  if(e.frozenUntil>0&&t>=e.frozenUntil)this.thaw(e);
  if(e.chillUntil&&t>=e.chillUntil){e.chillN=0;e.chillUntil=0;e.chillSlow=0;this.s.events.emit('fx:status',{e,status:'chill',on:false})}
  if(e.burnUntil){if(t>=e.burnUntil){e.burnN=0;e.burnUntil=0;this.s.events.emit('fx:status',{e,status:'burn',on:false})}else if(t>=e.burnNext){e.burnNext+=ELEM.burn.tick;this.burnTick(e);if(e.dead)return 0}}
  if(e.frozenUntil>t)return 0;return 1-(e.chillUntil>t?e.chillSlow||0:0)}
 // direct hit hook (called by Game.hitEnemy before damage): returns damage multiplier; o:{element,tick,chill,burn,forceFreeze,src}
 preHit(e,dmg,o){let m=1;const el=o.element||'none';
  if(this.frozen(e)){if(el==='fire'&&!o.tick){m*=2*(this.res(e,'shock')>1?this.res(e,'shock'):1);this.stats.shock++;this.thaw(e,true)}else if(el!=='fire')m*=1+ELEM.frozen.bonus}
  if(el==='fire')m*=this.res(e,'fire');
  const fa=this.lv('frost_axe');if(fa&&e.chillUntil>this.now())m*=1+LV(ELEM.frost_axe.bonus,fa);
  const ht=this.lv('headtaker');if(ht&&(this.big(e)||e.type==='demon'||e.type==='demon_lord'))m*=1+LV(ELEM.headtaker.big,ht);
  if(this.near.o)m*=1+this.near.o;return m}
 postHit(e,dmg,o){if(o.tick){this.siphon(dmg*.5);return}this.siphon(dmg);if(e.dead)return;
  if(o.src==='attack'){if(this.lv('frost_axe'))this.addChill(e,1);if(this.lv('flame_axe'))this.addBurn(e,1)}
  if(o.chill)this.addChill(e,o.chill,o.forceFreeze);if(o.burn)this.addBurn(e,o.burn);
  const ht=this.lv('headtaker');if(ht&&!this.big(e)&&!(ENEMIES[e.type]||{}).boss&&e.hp>0&&e.hp<e.maxHp*LV(ELEM.headtaker.exec,ht)){e.hp=0;e.execute=true;this.stats.execs++}}
 siphon(d){const L=this.lv('blood_siphon');if(!L||d<=0)return;const t=this.now();if(t-this.siphonT>=1000){this.siphonT=t;this.siphonHp=0}
  const cap=LV(ELEM.blood_siphon.cap,L),h=Math.min(cap-this.siphonHp,d*LV(ELEM.blood_siphon.pct,L));if(h>0){this.siphonHp+=h;this.s.heal(h)}}
 // ---------- kills ----------
 onKill(e){const s=this.s,t=this.now(),wasFrozen=e.frozenUntil>t,burning=e.burnUntil>t&&e.burnN>0;
  if(wasFrozen&&this.lv('shatter')&&this.chainDepth<ELEM.shatter.depth){const L=this.lv('shatter'),r=LV(ELEM.shatter.r,L),d=Math.min(ELEM.shatter.cap,e.maxHp*LV(ELEM.shatter.pct,L));this.stats.shatters++;
   s.events.emit('fx:ability',{id:'shatter',x:e.x,y:e.y,r,element:'ice'});this.chainDepth++;for(const o of s.enemies)if(!o.dead&&o!==e&&(o.x-e.x)**2+(o.y-e.y)**2<r*r)s.hitEnemy(o,d,'shatter',{element:'ice',chill:1});this.chainDepth--}
  if(burning&&this.lv('wildfire')){const L=this.lv('wildfire'),r=ELEM.wildfire.r,n=LV(ELEM.wildfire.n,L),st=Math.max(1,Math.floor(e.burnN/2));
   const tg=s.enemies.filter(o=>!o.dead&&o!==e&&(o.x-e.x)**2+(o.y-e.y)**2<r*r).slice(0,n);for(const o of tg){this.addBurn(o,st,{x:e.x,y:e.y});this.stats.wild++}}
  if(burning&&this.lv('scorched_earth')){const L=this.lv('scorched_earth');if(Math.random()<LV(ELEM.scorched_earth.chance,L))this.addGround('burning_ground',e.x,e.y,LV(ELEM.scorched_earth.r,L),ELEM.scorched_earth.ms,false)}
  if(e.frozenUntil>0)s.events.emit('fx:status',{e,status:'thaw'});e.frozenUntil=0;e.chillUntil=0;e.burnUntil=0}
 // ---------- ground ----------
 addGround(id,x,y,r,ms,hostile){const L=hostile?this.lava:this.ground,max=hostile?6:ELEM.scorched_earth.max;if(L.length>=max){const o=L.shift();o.dead=true}
  const g={id,x,y,r,until:this.now()+ms,next:0,hostile,dead:false};L.push(g);if(!hostile)this.stats.patches++;this.s.events.emit('fx:ground',{id,x,y,r,ms,g});return g}
 // ---------- projectiles ----------
 shoot(p){if(p.id==='ice_shard'&&this.proj.filter(q=>q.id==='ice_shard').length>=ELEM.ice_shards.maxAlive)return null;if(this.proj.length>=(FX_CFG.caps.proj||40))return null;
  p.dead=false;p.hit=new Set();p.dist=0;this.proj.push(p);this.s.events.emit('fx:proj',{id:p.id,p,x:p.x,y:p.y,angle:p.angle});return p}
 fireShards(){const s=this.s,L=this.lv('ice_shards'),E=ELEM.ice_shards,n=LV(E.count,L),r=s.rage,R2=E.range*E.range;
  const tg=s.enemies.filter(e=>!e.dead&&(e.x-r.x)**2+(e.y-r.y)**2<R2).sort((a,b)=>((a.x-r.x)**2+(a.y-r.y)**2)-((b.x-r.x)**2+(b.y-r.y)**2)).slice(0,n);if(!tg.length)return false;
  for(let i=0;i<n;i++){const e=tg[i%tg.length],a=Math.atan2(e.y-(e.bh||40)*.45-(r.y-30),e.x-r.x)+(i>=tg.length?(i-tg.length+1)*.18:0);
   if(this.shoot({id:'ice_shard',x:r.x,y:r.y-30,angle:a,v:E.speed,range:E.range,dmg:LV(E.dmg,L),pierce:LV(E.pierce,L),friendly:true}))this.stats.shards++}return true}
 nova(){const s=this.s,L=this.lv('ice_nova'),E=ELEM.ice_nova,r=LV(E.r,L)*s.mods.area;this.novaCd=LV(E.cd,L);this.stats.novas++;
  s.events.emit('fx:ability',{id:'ice_nova',x:s.rage.x,y:s.rage.y,r,element:'ice'});s.events.emit('fx:shake',{preset:'light'});
  for(const e of s.inR(r))s.hitEnemy(e,LV(E.dmg,L),'nova',{element:'ice',chill:E.chill,forceFreeze:1000})}
 onRageHit(){if(this.lv('ice_nova')&&this.novaCd<=0)this.nova()}
 update(dt){const s=this.s,r=s.rage,t=this.now();
  // pressure (every 250ms): Outnumbered damage bonus and Scarred Hide damage reduction
  this.pressT-=dt;if(this.pressT<=0){this.pressT=250;const on=this.lv('outnumbered'),sc=this.lv('scarred_hide');let no=0,ns=0,nc=0;
   for(const e of s.enemies){if(e.dead)continue;const d=(e.x-r.x)**2+(e.y-r.y)**2;if(d<160*160)no++;if(d<120*120)ns++;if(d<ELEM.ice_nova.crowdR**2)nc++}
   this.near.o=on?Math.min(LV(ELEM.outnumbered.cap,on),no*LV(ELEM.outnumbered.per,on)):0;this.near.s=sc?Math.min(LV(ELEM.scarred_hide.cap,sc),ns*LV(ELEM.scarred_hide.per,sc)):0;this.near.crowd=nc;
   s.st.outn=+this.near.o.toFixed(3);s.st.scar=+this.near.s.toFixed(3)}
  if(this.lv('ice_nova')){this.novaCd-=dt;if(this.novaCd<=0&&this.near.crowd>=ELEM.ice_nova.crowd)this.nova()}
  if(this.lv('ice_shards')){this.shardCd-=dt;if(this.shardCd<=0){if(this.fireShards())this.shardCd=LV(ELEM.ice_shards.cd,this.lv('ice_shards'))*s.mods.cd;else this.shardCd=200}}
  const sec=dt/1000;
  for(let i=this.proj.length-1;i>=0;i--){const p=this.proj[i];if(p.dead){this.proj.splice(i,1);continue}const st=p.v*sec;p.x+=Math.cos(p.angle)*st;p.y+=Math.sin(p.angle)*st;p.dist+=st;
   if(p.dist>=p.range){p.dead=true;continue}
   if(p.friendly){for(const e of s.enemies){if(e.dead||p.hit.has(e))continue;const hy=e.y-(e.bh||40)*.45,rr=Math.max(14,(e.bw||24)*.5);if((e.x-p.x)**2+(hy-p.y)**2<rr*rr){p.hit.add(e);s.hitEnemy(e,p.dmg,'ice_shard',{element:'ice',chill:1});if(p.hit.size>=p.pierce){p.dead=true;break}}}}
   else if((r.x-p.x)**2+((r.y-30)-p.y)**2<20*20){p.dead=true;s.hurtRage(p.dmg,p.src||null,p.id)}}
  for(const L of[this.ground,this.lava])for(let i=L.length-1;i>=0;i--){const g=L[i];if(g.dead||t>=g.until){g.dead=true;L.splice(i,1);continue}if(t<g.next)continue;g.next=t+500;
   if(g.hostile){if((r.x-g.x)**2+((r.y-g.y)/.6)**2<g.r*g.r)s.hurtRage(g.dmg||4,null,'lava')}
   else for(const e of s.enemies)if(!e.dead&&(e.x-g.x)**2+((e.y-g.y)/.6)**2<g.r*g.r)this.addBurn(e,1)}
  s.st.proj=this.proj.length;s.st.ground=this.ground.length+this.lava.length}
}
window.Elements=Elements;
