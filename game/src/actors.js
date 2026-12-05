// build11: Rage and enemy animation control (art from sprites.js). Damage is applied by callbacks on each animation's
// impact frame (index.json impact_index); an animation interrupted before its impact fires the callback at once so no hit is lost.
// Rage is never mirrored (no flipX): every facing uses its own sheet so the axe/pauldron side is whatever the art draws.
window.RAGE_SPR={
 // facing_fix_v1 is packed in place under these names (walk right/up, attack left/right/up, whirlwind).
 // One-line swap if a later drop uses new suffixes, e.g. {down:'down',left:'left',right:'right_v2',up:'up_v2'}.
 // sheet() looks up rage_<kind>_<suffix>; missing keys fall back to the facing name. Rage is never flipX'd.
 dirSheet:{down:'down',left:'left',right:'right',up:'up'},
 walkTs:1.0,            // walk anim speed at base move speed (scaled by actual speed)
 atkTs:1.0,             // authored speed — never compress the swing (build10's ~2.1x atkFit looked robotic)
 abilityTs:1.2,         // cleave / stomp / roar anim speed
 hitTs:1.2,chopEvery:2, // every 2nd downward swing is the heavy chop (rage_chop_down)
 // Shorten only the long windup hold (frame 1) so time-to-impact fits the 420ms cooldown at ts=1.
 // Recovery frames stay authored; the next swing may cut them once impact has already fired.
 atkMs:{
  rage_attack_down:[130,110,110,60,90,100,110,120],   // impact at 410ms (was 460)
  rage_attack_left:[120,110,110,60,90,100,110,120],   // impact at 400ms (was 450)
  rage_attack_right:[120,110,110,60,90,100,110,120],
  rage_attack_up:[120,110,110,60,90,100,110,120]
  // rage_chop_down is already 420ms to impact — leave authored
 }
};
class RageCtl{
 constructor(s){this.s=s;this.dir='down';this.busy=null;this.ready=false;this.downN=0;
  this.v=s.add.sprite(0,0,RAGE.keys.idle).setOrigin(.5,RAGE.anchorY);
  this.v.on('animationupdate',(a,f)=>this.onFrame(a,f));this.v.on('animationcomplete',a=>this.onDone(a));
  SPR.request(['rage'],()=>{if(!this.v.scene)return;this.applyAtkMs();this.ready=true;if(!this.busy)this.idle()})}
 applyAtkMs(){const A=this.s.anims,M=RAGE_SPR.atkMs||{};for(const[key,ms]of Object.entries(M)){const meta=SPR.anim(key);if(meta)meta.ms=ms.slice();
  if(!A||!A.exists(key))continue;A.remove(key);A.create({key,frames:ms.map((d,i)=>({key:'spr_rage',frame:key+'_'+i,duration:d})),frameRate:1000/(ms[0]||100),repeat:0})}}
 dirOf(dx,dy){const ax=Math.abs(dx),ay=Math.abs(dy);if(ax<1e-6&&ay<1e-6)return this.dir;
  // hysteresis: keep the current axis unless the other is clearly dominant
  const horiz=this.dir==='left'||this.dir==='right',bias=1.15;
  if(horiz?ax*bias>=ay:ax>ay*bias)return dx<0?'left':'right';return dy<0?'up':'down'}
 sheet(kind,dir){const suf=RAGE_SPR.dirSheet[dir]||dir,key='rage_'+kind+'_'+suf;return(SPR.anim(key)?key:'rage_'+kind+'_'+dir)}
 idle(){if(!this.ready)return;const k=this.sheet('walk',this.dir),a=SPR.anim(k);this.v.anims.stop();this.v.setTexture('spr_rage',k+'_0');this.v.setOrigin(a.origin[0],a.origin[1]).setScale(SPR.k('rage'));this.v.sprKey=k+':idle'}
 // per frame: follow the physics body; walk / idle when not busy
 update(moving,vx,vy,speedMul){const r=this.s.rage;this.v.setPosition(r.x,r.y).setDepth(r.y);if(!this.ready)return;
  if(this.busy)return;if(moving){this.dir=this.dirOf(vx,vy);SPR.play(this.v,this.sheet('walk',this.dir),RAGE_SPR.walkTs*speedMul)}else if(this.v.sprKey!==this.sheet('walk',this.dir)+':idle')this.idle()}
 start(kind,key,ts,onImpact){const b=this.busy;if(b&&!b.fired&&b.onImpact){b.fired=true;b.onImpact()}
  this.busy={kind,key,onImpact,fired:false};if(!SPR.play(this.v,key,ts,false)){this.busy=null;onImpact&&onImpact();return false}
  const a=SPR.anim(key);if(onImpact&&(a.impact===0))this.fire();return true}
 fire(){const b=this.busy;if(!b||b.fired)return;b.fired=true;b.onImpact&&b.onImpact()}
 onFrame(anim,frame){const b=this.busy;if(!b||b.fired||anim.key!==b.key)return;const a=SPR.anim(b.key);if(a&&a.impact!=null&&frame.index-1>=a.impact)this.fire()}
 onDone(anim){const b=this.busy;if(!b||anim.key!==b.key)return;this.fire();if(b.kind==='death'||b.kind==='spin')return;this.busy=null;this.update(this.s.st.moving,this.s.face.x,this.s.face.y,1)}
 // A new auto-attack may start only when nothing's in the way, or during hit/attack recovery (impact already fired).
 // Windup, abilities, spin and death cannot be stacked or skipped — that would stutter or fire damage early/late.
 canAttack(){const b=this.busy;return!b||b.kind==='hit'||(b.kind==='attack'&&b.fired)}
 // auto-attack toward angle; onImpact runs on the impact frame (never delayed past it)
 attack(angle,cdMs,onImpact){if(!this.ready){onImpact();return true}if(!this.canAttack())return false;
  this.dir=this.dirOf(Math.cos(angle),Math.sin(angle));let key=this.sheet('attack',this.dir);
  if(this.dir==='down'&&RAGE_SPR.chopEvery&&(++this.downN%RAGE_SPR.chopEvery===0))key='rage_chop_down';
  this.start('attack',key,RAGE_SPR.atkTs,onImpact);return true}
 ability(key,onImpact){if(!this.ready){onImpact();return}if(this.busy&&this.busy.kind==='death')return;this.dir='down';this.start('ability',key,RAGE_SPR.abilityTs,onImpact)}
 spin(on){if(!this.ready)return;if(on){this.start('spin','rage_whirlwind',1,null)}else if(this.busy&&this.busy.kind==='spin'){this.busy=null;this.v.anims.stop();this.idle()}}
 hit(){if(!this.ready||this.busy)return;this.start('hit','rage_hit_down',RAGE_SPR.hitTs,null)}
 death(){if(!this.ready)return;this.start('death','rage_death_down',1,null)}
 impactMsAt(key,ts){return SPR.impactMs(key)/(ts||1)}
 tint(c){if(c==null)this.v.clearTint();else this.v.setTint(c)}}
window.RageCtl=RageCtl;
// ---------- enemies ----------
// Prefers per-direction sheets when the manifest has them (enemies_v3: walk_up, attack/hit/death left/right/up).
// Missing directions fall back: right -> flipped left -> down; up -> down; left -> down.
const EN_ANIM={
 ready(e){return SPR.has('en_'+e.type)},
 has(type,kind,dir){return!!SPR.anim(type+'_'+kind+'_'+dir)},
 dirOf(e,ux,uy){const ax=Math.abs(ux),ay=Math.abs(uy);if(ax<1e-6&&ay<1e-6)return e.face||'down';
  const horiz=e.face==='left'||e.face==='right'||e.face==='side',bias=1.15;
  if(horiz?ax*bias>=ay:ax>ay*bias)return ux>0?'right':'left';return uy<0?'up':'down'},
 // [animKey, flipX]
 keyFlip(type,kind,dir){const k=d=>type+'_'+kind+'_'+d,has=d=>!!SPR.anim(k(d));
  if(dir==='right'){if(has('right'))return[k('right'),false];if(has('left'))return[k('left'),true];return[k('down'),false]}
  if(dir==='left'){if(has('left'))return[k('left'),false];if(has('right'))return[k('right'),true];return[k('down'),false]}
  if(dir==='up'){if(has('up'))return[k('up'),false];return[k('down'),false]}
  if(has('down'))return[k('down'),false];if(has('left'))return[k('left'),false];return[k('down'),false]},
 walk(e,ux,uy,spd){if(!this.ready(e))return;const dir=this.dirOf(e,ux,uy);e.face=dir;const[key,flip]=this.keyFlip(e.type,'walk',dir);
  e.setFlipX(flip);SPR.play(e,key,Phaser.Math.Clamp(spd/70,.6,1.8),true,e.sm)},
 // attack / hit / death: pass the other character (Rage, or the attacker) so facing comes from that vector,
 // not leftover walk face. Right uses flipX of the left sheet (rights are not packed). Up attack falls back to down.
 play(e,kind,ts=1,toward){if(!this.ready(e))return false;
  const dir=toward?this.dirOf(e,(toward.x||0)-(e.x||0),(toward.y||0)-(e.y||0)):(e.face==='side'?'left':(e.face||'down'));
  e.face=dir;const[key,flip]=this.keyFlip(e.type,kind,dir);e.setFlipX(flip);return SPR.play(e,key,ts,false,e.sm)},
 dims(e){const a=SPR.anim(e.type+'_walk_down')||SPR.anim(e.type+'_walk_up')||SPR.anim(e.type+'_walk_left');if(!a)return[e.height||40,e.width||30];return[a.ext[1]*e.sm,(a.ext[0]+a.ext[2])*e.sm]}};
window.EN_ANIM=EN_ANIM;
