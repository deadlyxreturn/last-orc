// Combat FX (build10): painted HD sprite sheets only (review/fx_art + fx_art_elemental_v2, packed by tools_art/pack_build10.py).
// No Graphics / vector shapes. World code only emits events on scene.events; this module listens and draws pooled sprites.
// Every sheet is chosen through FX_CFG: map[event][element] or abilities[id].sheet; sizes are game px of one cell.
//
// Events (scene.events.emit(name, payload)); element is 'none' | 'ice' | 'fire' (missing = 'none'):
//   'fx:attack'  {x,y,tx,ty,angle,element}         Rage auto-attack swing, emitted on the swing's impact frame
//   'fx:hit'     {e,x,y,dmg,crit,src,element}      any damage on an enemy (src: attack|axe_cleave|whirlwind|war_stomp|ice_shard|burn|nova|shatter|...)
//   'fx:kill'    {e,x,y,element,execute,shatter}   enemy died
//   'fx:ability' {id,k,x,y,r,element}              ability impact; also re-emitted as 'fx:ability:<id>'
//                id: axe_cleave|frost_cleave|flame_cleave (Q), whirlwind|frost_whirlwind|fire_whirlwind (W start, ends after p.ms),
//                    <W id>_tick, war_stomp|frost_stomp|fire_stomp (E), rage_roar|frost_roar|inferno_roar (R), ice_nova, shatter,
//                    enemy: imp_burst, boss_ring
//   'fx:status'  {e,status,stacks,on,from}         status: chill|frozen|thaw|burn|thermal_shock|shield ; on:false removes the overlay
//   'fx:proj'    {id,p,x,y,angle}                  projectile spawned; p is the live object (p.x,p.y,p.angle,p.dead) the sprite follows
//                id: ice_shard | arrow | ice_chunk
//   'fx:ground'  {id,x,y,r,ms,g}                   ground patch (burning_ground, lava); g = live object (g.dead removes it)
//   'fx:shake'   {preset}                          request a shake ('light'|'stomp'|'dash'|'boss')
//   'fx:swing'   {x,y,angle,flip}                  kept for compatibility (the swing itself is now Rage's attack animation)
window.FX_CFG={
 enabled:true,
 maxSprites:64,                   // hard cap on one-shot fx sprites alive (mobile safe); ability fx always get a slot
 maxHitFxPerFrame:5,              // throttle sparks/blood when one swing hits a crowd
 caps:{burn:40,frozen:40,chill:60,shield:24,ground:10,proj:40},   // status overlays beyond the cap: tint only
 depth:8.9e5,groundDepth:-5e6,    // above actors / below actors (ground tiles are -1e7)
 // sheet -> display size of one cell (game px). Sizes of ability sheets scale with the ability radius (see abilities).
 sheets:{axe_slash:{size:104},frost_slash:{size:104},flame_slash:{size:104},
  hit_sparks:{size:56},frost_sparks:{size:56},flame_sparks:{size:60},blood_burst:{size:68},
  axe_cleave:{size:250},frost_cleave:{size:250},flame_cleave:{size:250},
  whirlwind:{size:210},frost_whirlwind:{size:210},fire_whirlwind:{size:210},
  war_stomp:{size:300},frost_stomp:{size:300},fire_stomp:{size:300},
  rage_roar:{size:330},frost_roar:{size:330},inferno_roar:{size:330},
  burn:{size:52},frozen:{size:64},chill_aura:{size:64},burning_ground:{size:150},ice_nova:{size:300},ice_shard:{size:64},
  imp_burst:{size:300},boss_ring:{size:330},shatter:{size:300}},   // build11d: small dedicated cuts of fire_stomp / inferno_roar / ice_nova art
 map:{attack:{none:'axe_slash',ice:'frost_slash',fire:'flame_slash'},
  hit:{none:'hit_sparks',ice:'frost_sparks',fire:'flame_sparks'},
  kill:{none:'blood_burst',ice:'blood_burst',fire:'blood_burst'},
  status:{chill:'chill_aura',frozen:'frozen',burn:'burn',thermal_shock:'flame_sparks'},
  ground:{burning_ground:'burning_ground',lava:'burning_ground'},
  proj:{ice_shard:'ice_shard',ice_chunk:'ice_shard',arrow:'skeleton_archer_arrow'}},
 // ability impact fx. sheet per id (id already carries the element: frost_* / flame_* / fire_* / inferno_*).
 //  r: cell size = ability radius * r * 2 (clamped to the sheet's size * 0.6 .. 1.6); layer: top|ground|follow; mirror: also draw a flipped copy
 abilities:{
  axe_cleave:{sheet:'axe_cleave',r:.95,layer:'top',mirror:true,dy:-30,shake:'light'},
  frost_cleave:{sheet:'frost_cleave',r:.95,layer:'top',mirror:true,dy:-30,shake:'light'},
  flame_cleave:{sheet:'flame_cleave',r:.95,layer:'top',mirror:true,dy:-30,shake:'light'},
  whirlwind:{sheet:'whirlwind',r:1.15,layer:'follow',dy:-30,alpha:.9},
  frost_whirlwind:{sheet:'frost_whirlwind',r:1.15,layer:'follow',dy:-30,alpha:.9},
  fire_whirlwind:{sheet:'fire_whirlwind',r:1.15,layer:'follow',dy:-30,alpha:.9},
  war_stomp:{sheet:'war_stomp',r:1.1,layer:'ground',dy:0,shake:'stomp'},
  frost_stomp:{sheet:'frost_stomp',r:1.1,layer:'ground',dy:0,shake:'stomp'},
  fire_stomp:{sheet:'fire_stomp',r:1.1,layer:'ground',dy:0,shake:'stomp'},
  rage_roar:{sheet:'rage_roar',r:.8,layer:'top',dy:-36,shake:'light'},
  frost_roar:{sheet:'frost_roar',r:.8,layer:'top',dy:-36,shake:'light'},
  inferno_roar:{sheet:'inferno_roar',r:.8,layer:'top',dy:-36,shake:'light'},
  ice_nova:{sheet:'ice_nova',r:1.1,layer:'top',dy:-20,shake:'light'},
  shatter:{sheet:'shatter',r:1.2,layer:'top',dy:-16},
  imp_burst:{sheet:'imp_burst',r:1.1,layer:'ground',dy:0},
  boss_ring:{sheet:'boss_ring',r:1.0,layer:'top',dy:-60,shake:'boss'}},
 hitFlash:{ms:70},                 // enemy drawn solid white (tint FILL) for ms
 shake:{light:{ms:70,px:1.2},stomp:{ms:140,px:2.6},dash:{ms:80,px:1.6},boss:{ms:200,px:3},maxPx:3},  // layout px; world only (HUD never moves)
 sfx:null                          // no fx sounds yet; if added, gate them on AUDIO.vol.sfx (Options/Pause SFX slider)
};
window.FX_IDS={Q:'axe_cleave',W:'whirlwind',E:'war_stomp',R:'rage_roar'};
// ability x element -> fx id (and so sheet). Used by world.js to name the fx:ability event.
window.FX_ABILITY={Q:{none:'axe_cleave',ice:'frost_cleave',fire:'flame_cleave'},W:{none:'whirlwind',ice:'frost_whirlwind',fire:'fire_whirlwind'},
 E:{none:'war_stomp',ice:'frost_stomp',fire:'fire_stomp'},R:{none:'rage_roar',ice:'frost_roar',fire:'inferno_roar'}};
// Largest on-screen size of a sheet in game px (max upgrades, including ability 1.6 clamp, crit, elite-safe overlays).
// Used to pick an FX tier so rendered px / source px <= 1 at the current RS.
// build13: a re-cut sheet whose cell grew (art kept at the same pixel scale) carries artScale = cell / design cell in
// sprites.json; the whole cell then draws artScale larger so the art stays the same on-screen size.
window.fxArtScale=function(id){const a=window.SPR&&SPR.man&&SPR.man.anims&&SPR.man.anims['fx_'+id];return(a&&a.artScale)||1};
window.fxMaxSize=function(id){return fxMaxSize0(id)*fxArtScale(id)};
window.fxMaxSize0=function(id){const S=(window.FX_CFG&&FX_CFG.sheets[id])||{size:80};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ab=(pr,Ar,sz)=>clamp((pr||60)*Ar*2,sz*.6,sz*1.6),AREA=1.32;
 const Qr=(130+12*4)*AREA,Wr=(90+10*4)*AREA*1.3,Er=(140+10*4)*AREA,Rr=220*AREA,Nr=180*AREA;
 const ov=()=>{let bh=144.8,bw=155.5;if(window.SPR&&SPR.man&&SPR.man.anims){
  for(const typ of['skeleton','ghoul','wolf','ember_imp','demon','skeleton_archer','frost_wraith','bone_shaman','magma_brute','frost_troll','demon_lord']){
   const a=SPR.man.anims[typ+'_walk_down'];if(a&&a.ext){bh=Math.max(bh,a.ext[1]);bw=Math.max(bw,a.ext[0]+a.ext[2])}}}
  return{burn:Math.max(40,bh*.9)*(0.8+.1*8),frozen:Math.max(56,bh*1.35),chill:Math.max(48,bw*2.2)}};
 if(/slash$/.test(id))return 104;
 if(id==='hit_sparks'||id==='frost_sparks')return 56*1.35;
 if(id==='flame_sparks')return Math.max(60*1.35,80);
 if(id==='blood_burst')return 68*1.8;
 if(/cleave$/.test(id))return ab(Qr,.95,250);
 if(/whirlwind$/.test(id))return ab(Wr,1.15,210);
 if(/stomp$/.test(id))return ab(Er,1.1,300);
 if(/roar$/.test(id))return ab(Rr,.8,330);
 if(id==='ice_nova')return ab(Nr,1.1,300);
 if(id==='shatter')return ab(90,1.2,300);if(id==='imp_burst')return ab(44,1.1,300);if(id==='boss_ring')return ab(150,1,330);
 const o=ov();if(id==='burn')return o.burn;if(id==='frozen')return o.frozen;if(id==='chill_aura')return o.chill;
 if(id==='burning_ground')return 70*2*1.25;if(id==='ice_shard')return 84;return S.size||80};


class CombatFX{
 constructor(scene){this.s=scene;this.C=FX_CFG;this.pool=[];this.live=[];this.loops=[];this.sh={t:0,ms:0,px:0};this.off={x:0,y:0};this.swingHooks=[];this.hitBudget=0;
  this.stats={spawned:0,dropped:0,missing:{},waiting:{},fallback:{},maxLive:0,byKey:{}};this.overlays={burn:0,frozen:0,chill:0,shield:0,ground:0,proj:0};
  const ev=scene.events,on=(n,f)=>ev.on(n,f,this);
  on('fx:attack',this.onAttack);on('fx:hit',this.onHit);on('fx:kill',this.onKill);on('fx:ability',this.onAbility);on('fx:shake',p=>this.shake(p&&p.preset||'light'));
  on('fx:status',this.onStatus);on('fx:proj',this.onProj);on('fx:ground',this.onGround);
  ev.on('update',this.update,this);this.patchCamera(scene.cameras.main);this.subAnims();
  ev.once('shutdown',()=>{for(const n of['fx:attack','fx:hit','fx:kill','fx:ability','fx:shake','fx:status','fx:proj','fx:ground','update'])ev.off(n,undefined,this);this.live.length=this.loops.length=0});
  window.FXS=this.stats}
 // ----- public hooks -----
 onSwingAnim(fn){this.swingHooks.push(fn)}
 emit(name,p){this.s.events.emit(name,p)}
 frozen(){const s=this.s;return !!(s.lvUI||s.sys.isPaused()||s.time.paused||s.over)}
 el(p){return(p&&p.element)||'none'}
 // frozen sheet split into apply / hold (glint) / thaw anims
 subAnims(){const A=this.s.anims,mk=()=>{if(A.exists('fx_frozen_in')||!SPR.has('fx_frozen'))return;const f=i=>({key:'spr_fx_frozen',frame:'fx_frozen_'+i,duration:100});
   A.create({key:'fx_frozen_in',frames:[0,1,2,3,4].map(f),repeat:0});A.create({key:'fx_frozen_hold',frames:[3,4,5,4].map(i=>({...f(i),duration:180})),repeat:-1});A.create({key:'fx_frozen_out',frames:[6,7].map(f),repeat:0})};
  mk()}
 sheetKey(id){return FX_CFG.sheets[id]?'fx_'+id:id}            // sheet id -> anim key ('skeleton_archer_arrow' is an enemy-atlas image)
 groupOf(key){const a=SPR.anim(key);return a&&a.group}
 // spawn a one-shot (or looping) fx sprite. o: {x,y,size,rot,flipX,flipY,depth,alpha,ts,loop,prio,anim,follow}
 spawn(id,o){let sid=id,key=o.anim||this.sheetKey(sid),a=SPR.anim(key)||SPR.anim(this.sheetKey(sid));
  if((!a||!SPR.has(a.group))&&!o.anim){const fb=window.FX_FALLBACK&&FX_FALLBACK[sid];for(const f of[].concat(fb||[])){if(f===sid)continue;const fa=SPR.anim(this.sheetKey(f));if(fa&&SPR.has(fa.group)){this.stats.fallback[id]=(this.stats.fallback[id]||0)+1;sid=f;key=this.sheetKey(sid);a=fa;break}}}
  // build11d: a sheet that exists but is still streaming in (and has no loaded fallback) is skipped, never drawn as a missing texture
  if(a&&!SPR.has(a.group)){this.stats.waiting[key]=(this.stats.waiting[key]||0)+1;return null}
  if(!a){this.stats.missing[key]=(this.stats.missing[key]||0)+1;return null}
  if(!o.loop&&this.live.length>=this.C.maxSprites){if(!o.prio){this.stats.dropped++;return null}const old=this.live.find(x=>!x.prio);if(old)this.release(old);else{this.stats.dropped++;return null}}
  let sp=this.pool.pop();if(!sp){sp=this.s.add.sprite(0,0,'spr_'+a.group);sp.on('animationcomplete',()=>{if(!sp.fxLoop&&!sp.fxHold)this.release(sp)})}
  sp.setVisible(true).setActive(true).setAlpha(o.alpha??1).setRotation(o.rot||0).setFlip(!!o.flipX,!!o.flipY).setTint(0xffffff).setTintMode(Phaser.TintModes.MULTIPLY);
  sp.anims.timeScale=o.ts||1;sp.play(key);sp.setOrigin(a.origin[0],a.origin[1]);
  const sz=(o.size||(FX_CFG.sheets[id]?FX_CFG.sheets[id].size:cell))*(a.artScale||1);sp.setScale(SPR.k(a.group)*sz/(a.cell[0]*0.25));
  sp.setBlendMode(a.blend==='lighter'?Phaser.BlendModes.ADD:Phaser.BlendModes.NORMAL);sp.setPosition(o.x,o.y).setDepth(o.depth??this.C.depth);
  sp.fxLoop=!!o.loop;sp.fxHold=false;sp.prio=!!o.prio;sp.follow=o.follow||null;sp.fdy=o.fdy||0;sp.fxId=id;sp.until=o.ms?this.s.st.elapsed+o.ms:0;
  (o.loop?this.loops:this.live).push(sp);this.stats.spawned++;this.stats.byKey[key]=(this.stats.byKey[key]||0)+1;this.stats.maxLive=Math.max(this.stats.maxLive,this.live.length);return sp}
 release(sp){if(!sp||!sp.active)return;sp.anims.stop();sp.setVisible(false).setActive(false);sp.follow=null;sp.owner&&(sp.owner.fxSpr=null);sp.owner=null;
  let i=this.live.indexOf(sp);if(i>=0)this.live.splice(i,1);i=this.loops.indexOf(sp);if(i>=0)this.loops.splice(i,1);this.pool.push(sp)}
 // ----- handlers -----
 onAttack(p){const sw={x:this.s.rage.x,y:this.s.rage.y-18,angle:p.angle,flip:Math.cos(p.angle)<0};this.s.events.emit('fx:swing',sw);for(const f of this.swingHooks)f(sw);
  if(!this.C.enabled)return;this.flipA=!this.flipA;
  this.spawn(this.C.map.attack[this.el(p)]||'axe_slash',{x:p.x,y:p.y,rot:p.angle,flipY:this.flipA,ts:1.4,depth:this.C.depth,prio:true})}
 onHit(p){if(!p.e||p.e.dead&&p.src!=='kill')return;const e=p.e;e.flash=this.C.hitFlash.ms;e.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
  if(!this.C.enabled||p.src==='burn')return;if(this.hitBudget<=0)return;this.hitBudget--;
  const id=this.C.map.hit[this.el(p)]||'hit_sparks';this.spawn(id,{x:p.x,y:p.y,size:(FX_CFG.sheets[id].size)*(p.crit?1.35:1),rot:Math.random()*6.28,ts:1.3,depth:this.C.depth+1});
  this.shake('light',.5)}
 onKill(p){if(!this.C.enabled)return;const big=p.e&&(p.e.type==='demon_lord'||p.e.type==='magma_brute'||p.e.type==='frost_troll');
  this.spawn('blood_burst',{x:p.x,y:p.y,size:FX_CFG.sheets.blood_burst.size*(p.execute?1.5:big?1.8:1),depth:(p.e?p.e.depth:p.y)+.5,prio:!!p.execute})}
 onAbility(p){this.s.events.emit('fx:ability:'+p.id,p);if(!this.C.enabled)return;const id=p.id.replace(/_tick$/,''),A=this.C.abilities[id];if(!A||p.id.endsWith('_tick'))return;
  const S=FX_CFG.sheets[A.sheet],sz=Phaser.Math.Clamp((p.r||60)*A.r*2,S.size*.6,S.size*1.6),y=p.y+(A.dy||0);
  if(A.layer==='follow'){this.stopFollow();this.spinSpr=this.spawn(A.sheet,{x:p.x,y,size:sz,loop:true,follow:this.s.rageV||this.s.rage,fdy:A.dy,alpha:A.alpha,ms:p.ms||1500,depth:this.C.depth-1,prio:true})}
  else{const d=A.layer==='ground'?this.C.groundDepth+1e3:this.C.depth;this.spawn(A.sheet,{x:p.x,y,size:sz,depth:d,prio:true});
   if(A.mirror)this.spawn(A.sheet,{x:p.x,y,size:sz,flipX:true,depth:d,prio:true})}
  if(A.shake)this.shake(A.shake)}
 stopFollow(){if(this.spinSpr&&this.spinSpr.active)this.release(this.spinSpr);this.spinSpr=null}
 onStatus(p){const e=p.e;if(!e)return;const st=p.status;
  if(st==='thermal_shock'){this.dropOverlay(e,'frozen',true);if(this.C.enabled)this.spawn('flame_sparks',{x:e.x,y:e.y-(e.bh||30)*.5,size:80,prio:true,depth:e.depth+1});return}
  if(st==='thaw'){this.dropOverlay(e,'frozen',true);return}
  if(p.from&&this.C.enabled){const f=this.spawn('flame_sparks',{x:p.from.x,y:p.from.y-20,size:34,depth:this.C.depth});if(f)this.s.tweens.add({targets:f,x:e.x,y:e.y-(e.bh||30)*.5,duration:220,ease:'Quad.easeOut'})}
  if(p.on===false){this.dropOverlay(e,st);return}
  if(!this.C.enabled)return;const O=e.ov||(e.ov={});
  if(O[st]&&O[st].active){if(st==='burn')O[st].setScale(O[st].baseScale*(.8+.1*(p.stacks||1)));return}
  if(this.overlays[st]>=(this.C.caps[st]||40))return;   // over cap: tint only (world keeps the tint)
  let sp=null,bh=e.bh||40,bw=e.bw||30;
  if(st==='chill')sp=this.spawn('chill_aura',{x:e.x,y:e.y,size:Math.max(48,bw*2.2),loop:true,follow:e,fdy:0,depth:e.depth-.2,alpha:.9});
  else if(st==='burn'){sp=this.spawn('burn',{x:e.x,y:e.y,size:Math.max(40,bh*.9),loop:true,follow:e,fdy:2,depth:e.depth+.3});if(sp){sp.baseScale=sp.scaleX;sp.setScale(sp.baseScale*(.8+.1*(p.stacks||1)))}}
  else if(st==='frozen'){sp=this.spawn('frozen',{x:e.x,y:e.y,size:Math.max(56,bh*1.35),loop:true,follow:e,fdy:2,depth:e.depth+.3,anim:'fx_frozen_in'});if(sp){sp.fxLoop=true;sp.once('animationcomplete-fx_frozen_in',()=>{if(sp.active&&sp.owner===e)sp.play('fx_frozen_hold')})}}
  else if(st==='shield')sp=this.spawn('shield',{x:e.x,y:e.y,anim:'bone_shaman_shield',size:Math.max(44,bh*1.25),loop:true,follow:e,fdy:-bh*.5,depth:e.depth+.4,alpha:.8});
  if(sp){sp.owner=e;sp.ovKind=st;O[st]=sp;this.overlays[st]++}}
 dropOverlay(e,st,thaw){const O=e.ov,sp=O&&O[st];if(!sp)return;O[st]=null;if(sp.active&&sp.owner===e){this.overlays[st]--;
   if(thaw&&st==='frozen'&&this.s.anims.exists('fx_frozen_out')){sp.follow=null;sp.fxLoop=false;sp.owner=null;sp.play('fx_frozen_out');sp.once('animationcomplete-fx_frozen_out',()=>this.release(sp));
    const i=this.loops.indexOf(sp);if(i>=0)this.loops.splice(i,1);this.live.push(sp)}else{sp.owner=null;this.release(sp)}}}
 clearEnemy(e){if(!e.ov)return;for(const k of Object.keys(e.ov))this.dropOverlay(e,k,k==='frozen')}
 onProj(p){if(!this.C.enabled&&p.id!=='arrow')return;const id=this.C.map.proj[p.id]||p.id,isArrow=p.id==='arrow';
  const sp=this.spawn(id,{x:p.x,y:p.y,rot:p.angle,loop:true,anim:isArrow?'skeleton_archer_arrow':undefined,size:isArrow?26:p.id==='ice_chunk'?84:FX_CFG.sheets.ice_shard.size,depth:this.C.depth-2,follow:p,fdy:0,prio:true});
  if(sp){sp.owner=p;sp.isProj=true;p.fxSpr=sp;if(p.id==='ice_chunk')sp.setTint(0xd8f0ff)}}
 onGround(p){if(!this.C.enabled)return;if(this.overlays.ground>=this.C.caps.ground){const old=this.loops.find(x=>x.isGround);if(old){old.owner&&(old.owner.dead=true);this.release(old);this.overlays.ground--}}
  const S=FX_CFG.sheets.burning_ground,sp=this.spawn(this.C.map.ground[p.id]||'burning_ground',{x:p.x,y:p.y,size:p.r*2*1.25,loop:true,depth:this.C.groundDepth+2e3,alpha:p.id==='lava'?.85:1,prio:true});
  if(sp){sp.isGround=true;sp.owner=p.g||null;sp.until=this.s.st.elapsed+(p.ms||4000);this.overlays.ground++;if(p.id==='lava')sp.setScale(sp.scaleX,sp.scaleY*.8)}}
 shake(preset,mul=1){const P=this.C.shake[preset]||this.C.shake.light,px=Math.min(this.C.shake.maxPx,P.px*mul);
  if(this.sh.t<this.sh.ms&&this.sh.px>px)return;this.sh={t:0,ms:P.ms,px}}
 playSwing(){}   // build9 hook kept as a no-op (Rage's attack animation is the swing)
 // World-only shake: offset camera scroll and rebuild the view matrix. scrollFactor-0 objects (HUD, joystick,
 // vignette) compensate exactly for scroll, so they never move; Phaser's own cam.shake() would move the HUD.
 patchCamera(cam){const fx=this,orig=cam.preRender;
  cam.preRender=function(){this.scrollX-=fx.off.x;this.scrollY-=fx.off.y;if(fx.frozen())fx.off.x=fx.off.y=0;orig.call(this);if(!fx.off.x&&!fx.off.y)return;
   const f=this._follow;this._follow=null;this.scrollX+=fx.off.x;this.scrollY+=fx.off.y;orig.call(this);this._follow=f};
  this.s.events.once('shutdown',()=>{cam.preRender=orig})}
 update(t,dtRaw){this.hitBudget=this.C.maxHitFxPerFrame;if(this.frozen()){this.off.x=this.off.y=0;return}const dt=Math.min(50,dtRaw)*(window.DEBUG?DEBUG.timeScale:1);
  const sh=this.sh;if(sh.t<sh.ms){sh.t+=dt;const k=1-sh.t/sh.ms,q=1/RS;this.off.x=Math.round((Math.random()*2-1)*sh.px*k/q)*q;this.off.y=Math.round((Math.random()*2-1)*sh.px*k/q)*q}else this.off.x=this.off.y=0;
  const now=this.s.st.elapsed;
  for(let i=this.loops.length-1;i>=0;i--){const sp=this.loops[i],f=sp.follow;
   if(sp.until&&now>=sp.until){if(sp.isGround){this.overlays.ground--;sp.owner&&(sp.owner.dead=true)}if(sp===this.spinSpr)this.spinSpr=null;this.release(sp);continue}
   if(sp.owner&&(sp.owner.dead||sp.owner.active===false)&&!sp.isGround){if(sp.ovKind){this.overlays[sp.ovKind]--;if(sp.owner.ov)sp.owner.ov[sp.ovKind]=null}this.release(sp);continue}
   if(f){sp.setPosition(f.x,f.y+(sp.fdy||0));if(sp.isProj)sp.setRotation(f.angle||0);else if(sp.ovKind)sp.setDepth(f.depth+(sp.ovKind==='chill'?-.2:.3));else sp.setDepth(f.depth+1)}}
  if(this.s.st){this.s.st.fxParts=this.live.length;this.s.st.fxLoops=this.loops.length}}
}
window.CombatFX=CombatFX;
