// ===== Last Orc - open world scaffold (placeholders). Everything on screen is a sprite (Image/TileSprite/Container of Images). =====
// Graphics/canvas are used ONLY at boot to generate placeholder textures; no Graphics/Text objects live in the scenes.
const ORIENT_FORCE=new URLSearchParams(location.search).get('orient');
const wantPortrait=()=>ORIENT_FORCE?ORIENT_FORCE==='portrait':innerHeight>innerWidth;
const isPortrait=s=>s.scale.gh>s.scale.gw;
const FONT_X=4;const FONT_CHARS=' 0123456789:/-+.!ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz%,\'()';
function applyLayout(s){if(!isPortrait(s)||!window.LJ_P){window.LJ=LJ_L;return}
 // Portrait menu: fit to the real screen with safe margins. Logo scaled to fit the width and pinned to the top,
 // panel (+ its buttons/sliders, unscaled so slider math stays exact) pinned to the bottom, orc fitted in the gap
 // so his rock only tucks a little behind the panel top (no more cut-off legs/axe).
 const B=PORTRAIT.base,gw=s.scale.gw,gh=s.scale.gh,si=safeInsets(s),M=PORTRAIT.margin||28,ox=Math.round((gw-B.w)/2),m=Object.assign({},LJ_L);
 const lg=LJ_P.logo,lt=s.textures.exists(lg.tex)?s.textures.get(lg.tex).getSourceImage():{width:676,height:228};
 const ls=Math.min(lg.s||1,(gw-2*M-si.l-si.r)/lt.width),lw=lt.width*ls,lx=Math.round(si.l+(gw-si.l-si.r-lw)/2);let ly=Math.round(si.t+M+Math.max(0,(gh-B.h)*0.25));
 const pBottom=gh-si.b-M,pdy=Math.round(pBottom-1016),pTop=690+pdy;
 const orc=LJ_P.orc_on_rock,os0=s.textures.exists(orc.tex)?s.textures.get(orc.tex).getSourceImage():{width:540,height:448},od=UI_DISP[orc.tex],ot=od?{width:od[0],height:od[1]}:os0,oTex=od?od[0]/os0.width:1,tuck=PORTRAIT.orcTuck||44;
 // Rock removed (build6): orc+axe visible bbox (art 42..489 x 6..385 of 540x448) is centred horizontally on the panel skull
 // and vertically between the logo and the skull top with equal gaps (lg.gap, 16); the logo follows him down.
 const V=orc.vis||[42,6,489,385],sw=ot.width/540,vt=V[1]*sw,vh=(V[3]-V[1])*sw,vw=(V[2]-V[0])*sw,vcx=(V[0]+V[2])/2*sw;
 const skT=pTop+(PORTRAIT.skullTop||7),skX=ox+147+(PORTRAIT.skullCx||141),g=lg.gap||16,lb=lt.height*ls*(lg.botFrac||0.9686);
 // Belt-buckle skull (art x 158.1/540) sits exactly over the panel skull; scale down only as far as needed to keep the axe (art x 489.75) >=6px inside the right edge.
// build9: Ryan asked for the orc "a bit left" -> shift 20 game px (~14 css px @412, ~12.5 @360), scale unchanged, logo untouched.
 const bx=(orc.beltX||158.1)*sw,em=PORTRAIT.edgeMin||6;
 const os=Math.min((orc.s||1)*1.2,(skT-2*g-(ly+lb))/vh,(gw-em-skX)/(V[2]*sw-bx),(skX-em)/(bx-V[0]*sw));
 const oyy=Math.round(skT-g-(vt+vh)*os),oxx=Math.round(skX-bx*os)-(PORTRAIT.orcShiftL??20);
 const lyB=Math.round(oyy+vt*os-g-lb);if(lyB>ly)ly=lyB;
 for(const[k,v]of Object.entries(LJ_P)){if(k[0]==='_')continue;if(typeof v!=='object'){m[k]=v+ox;continue}m[k]=Object.assign({},v);if(v.cover)continue;
  if(k.startsWith('logo')){m[k].x=lx;m[k].y=ly;m[k].s=ls}else if(k.startsWith('orc')){m[k].x=oxx;m[k].y=oyy;m[k].s=os*oTex}
  else{if('x'in v)m[k].x=v.x+ox;if('y'in v)m[k].y=v.y+pdy}}
 window.LJ=m}
// safe-area insets in game px
function safeInsets(s){let d=document.getElementById('safeprobe');if(!d){d=document.createElement('div');d.id='safeprobe';
  d.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(d)}
 const cs=getComputedStyle(d),k=(s.scale.displayScale.x||1)/RS,f=p=>Math.ceil((parseFloat(cs[p])||0)*k);
 return {t:f('paddingTop'),r:f('paddingRight'),b:f('paddingBottom'),l:f('paddingLeft')}}
// build10: owned element passives shown as a small strip above the ability hotbar (level badge on each)
const HOTBAR_STRIP=['frost_axe','flame_axe','ice_shards','ice_nova','shatter','wildfire','scorched_earth','blazing_heart'];
const UI_MAP={ability_slot:'slot',pause_button:'pause_btn',joy_base:'joy_base',joy_knob:'joy_knob',hud_frame:'hud_frame',hud_portrait_rage:'hud_portrait_rage',hp_bar_frame:'hp_bar_frame',hp_fill:'bar_hp',xp_bar_frame:'xp_bar_frame',xp_fill:'bar_xp',
 icon_axe_cleave:'icon_axe_cleave',icon_whirlwind:'icon_whirlwind',icon_war_stomp:'icon_war_stomp',icon_rage_roar:'icon_rage_roar',icon_frost_cleave:'icon_frost_cleave',icon_flame_cleave:'icon_flame_cleave',icon_frost_whirlwind:'icon_frost_whirlwind',icon_fire_whirlwind:'icon_fire_whirlwind',icon_frost_stomp:'icon_frost_stomp',icon_fire_stomp:'icon_fire_stomp',icon_frost_roar:'icon_frost_roar',icon_inferno_roar:'icon_inferno_roar',icon_s_frost_axe:'icon_s_frost_axe',icon_s_flame_axe:'icon_s_flame_axe',icon_s_ice_shards:'icon_s_ice_shards',icon_s_ice_nova:'icon_s_ice_nova',icon_s_shatter:'icon_s_shatter',icon_s_wildfire:'icon_s_wildfire',icon_s_scorched_earth:'icon_s_scorched_earth',icon_s_blazing_heart:'icon_s_blazing_heart',panel_pause:'ui_panel_pause',button_home:'ui_button_home',button_home_hover:'ui_button_home_hover',bracket_corner:'ui_bracket_corner',bracket_side:'ui_bracket_side',bracket_bottom:'ui_bracket_bottom',label_music:'ui_label_music',label_sfx:'ui_label_sfx',label_back:'ui_label_back',label_back_hover:'ui_label_back_hover',label_home:'ui_label_home',label_home_hover:'ui_label_home_hover',
 menu_bg_portrait:'ui_menu_bg_portrait',orc_on_rock_portrait:'ui_orc_on_rock_portrait',fx_vignette_portrait:'fx_vignette_portrait',fx_ember:'fx_ember_single',chip_wave:'chip_wave',chip_timer:'chip_timer'};
function loadWorldAssets(s){if(window.SPR)SPR.boot(s.game);if(window.loadLevelUpAssets)loadLevelUpAssets(s);const U='../assets/ui/';for(const[f,k]of Object.entries(UI_MAP)){if(UI_HD[f]){s.load.image(k,U+f+HD_TIER+'.png?v='+ASSET_V);UI_DISP[k]=UI_HD[f]}else s.load.image(k,U+f+'.png?v='+ASSET_V)}
for(const[k,f]of Object.entries(RAGE.files))if(f)s.load.spritesheet(RAGE.keys[k],f,{frameWidth:RAGE.frameW,frameHeight:RAGE.frameH});
 for(const m of Object.values(MOOD))if(m.file){if(m.frame)s.load.spritesheet(m.key,m.file,{frameWidth:m.frame,frameHeight:m.frame});else s.load.image(m.key,m.file)}}
function genWorldTextures(s){const T=s.textures,g=s.make.graphics({},false),mk=(k,w,h,fn)=>{if(T.exists(k))return;g.clear();fn(g);g.generateTexture(k,w,h)};
 const cv=(k,w,h,fn)=>{if(T.exists(k))return T.get(k);const t=T.createCanvas(k,w,h);fn(t.getContext());t.refresh();return t};
 // Rage neutral placeholder (grey capsule + facing notch), same art for every key until real sheets arrive
 const rageArt=gg=>{gg.fillStyle(0x000000,.35).fillEllipse(24,58,34,10);gg.fillStyle(0x7d8078).fillRoundedRect(10,10,28,48,12);gg.fillStyle(0xa9aca3).fillRoundedRect(14,14,20,16,8);gg.fillStyle(0x34362f).fillRect(30,30,8,6)};
 for(const k of Object.values(RAGE.keys).filter(k=>k!==RAGE.keys.portrait))mk(k,RAGE.frameW,RAGE.frameH,rageArt);
 mk(RAGE.keys.portrait,56,56,gg=>{gg.fillStyle(0x7d8078).fillCircle(28,28,26);gg.fillStyle(0xa9aca3).fillCircle(28,22,12)});
 for(const[id,e]of Object.entries(ENEMIES)){const[w,h]=e.size,art=(gg,c)=>{gg.fillStyle(0x000000,.35).fillEllipse(w/2,h-4,w*.9,8);gg.fillStyle(c).fillRoundedRect(2,2,w-4,h-8,6);gg.fillStyle(0x111111).fillRect(w*.3,h*.2,3,3).fillRect(w*.6,h*.2,3,3);
   if(id==='demon'){gg.fillStyle(c).fillTriangle(0,10,8,2,8,22).fillTriangle(w,10,w-8,2,w-8,22)}};mk('en_'+id,w,h,gg=>art(gg,e.color));mk('en_'+id+'_w',w,h,gg=>art(gg,0xffffff))}
 mk('prop_rock',40,26,gg=>{gg.fillStyle(0x4a4740).fillEllipse(20,15,38,22);gg.fillStyle(0x5e5a51).fillEllipse(16,11,18,10)});
 mk('prop_tree',44,80,gg=>{gg.fillStyle(0x000000,.3).fillEllipse(22,76,30,8);gg.fillStyle(0x3a2617).fillRect(19,50,6,28);gg.fillStyle(0x1f2b1a).fillTriangle(22,0,2,56,42,56)});
 mk('prop_bones',26,12,gg=>{gg.fillStyle(0xbdb59d).fillRect(2,5,22,3).fillCircle(4,6,3).fillCircle(22,6,3)});
 mk('prop_torch',12,40,gg=>{gg.fillStyle(0x3a2617).fillRect(5,10,3,30);gg.fillStyle(0xff7a1a).fillCircle(6,7,5);gg.fillStyle(0xffd060).fillCircle(6,8,2)});
 mk('prop_canopy',220,140,gg=>{gg.fillStyle(0x0b0d08,1).fillEllipse(110,70,220,140)});
 mk('xp_gem',12,16,gg=>{gg.fillStyle(0x2fd35a).fillTriangle(6,0,0,8,12,8).fillTriangle(0,8,12,8,6,16);gg.fillStyle(0xb8ffcb).fillRect(5,4,2,3)});
 // build10: the old vector 'slash'/'ring' placeholder textures are gone; all combat fx are painted sprite sheets (fx.js)

 // HUD
 mk('hud_frame',68,68,gg=>{gg.fillStyle(0x1a1210).fillRect(0,0,68,68);gg.lineStyle(3,0x8a8070).strokeRect(2,2,64,64)});
 mk('hud_badge',30,30,gg=>{gg.fillStyle(0x1a1210).fillCircle(15,15,14);gg.lineStyle(2,0xc9a24a).strokeCircle(15,15,13)});
 mk('bar_bg',224,24,gg=>{gg.fillStyle(0x120c0a).fillRect(0,0,224,24);gg.lineStyle(2,0x8a8070).strokeRect(1,1,222,22)});
 mk('bar_hp',220,20,gg=>{gg.fillStyle(0xa01818).fillRect(0,0,220,20);gg.fillStyle(0xd83a2a).fillRect(0,2,220,4)});
 mk('bar_xp',220,8,gg=>{gg.fillStyle(0xd59a1e).fillRect(0,0,220,8);gg.fillStyle(0xffd060).fillRect(0,1,220,2)});
 mk('hud_chip',64,30,gg=>{gg.fillStyle(0x1a1210,.9).fillRect(0,0,64,30);gg.lineStyle(2,0x6a6050).strokeRect(1,1,62,28)});
 mk('slot',72,72,gg=>{gg.fillStyle(0x1a1210).fillRect(0,0,72,72);gg.lineStyle(3,0x8a8070).strokeRect(2,2,68,68)});
 if(!T.exists('slot_cd')){const N=CD_SWEEP.frames,c=T.createCanvas('slot_cd',72*N,72),x=c.getContext();x.fillStyle='rgba(0,0,0,'+CD_SWEEP.alpha+')';
  for(let i=0;i<N;i++){const f=1-i/N;x.save();x.beginPath();x.rect(i*72+4,4,64,64);x.clip();x.beginPath();x.moveTo(i*72+36,36);x.arc(i*72+36,36,60,-Math.PI/2,-Math.PI/2+f*Math.PI*2*(CD_SWEEP.clockwise?1:-1),!CD_SWEEP.clockwise);x.closePath();x.fill();x.restore();c.add(i,0,i*72,0,72,72)}c.refresh()}
 mk('ab_cleave',56,56,gg=>{gg.lineStyle(7,0xd82a1a).beginPath().arc(28,28,20,-2.4,0.8).strokePath()});
 mk('ab_locked',56,56,gg=>{gg.fillStyle(0x3a3430).fillRect(18,26,20,18);gg.lineStyle(4,0x3a3430).strokeCircle(28,24,8)});
 mk('pause_btn',66,66,gg=>{gg.fillStyle(0x1a1210,.9).fillRoundedRect(0,0,66,66,10);gg.lineStyle(3,0x8a8070).strokeRoundedRect(2,2,62,62,9);gg.fillStyle(0xe8d8b0).fillRect(22,18,8,30).fillRect(37,18,8,30)});
 mk('joy_base',128,128,gg=>{gg.fillStyle(0x000000,.35).fillCircle(64,64,62);gg.lineStyle(3,0xe8d8b0,.6).strokeCircle(64,64,60)});
 mk('joy_knob',60,60,gg=>{gg.fillStyle(0xe8d8b0,.75).fillCircle(30,30,28);gg.lineStyle(3,0x1a1210,.8).strokeCircle(30,30,26)});
 mk('px',4,4,gg=>{gg.fillStyle(0xffffff).fillRect(0,0,4,4)});
 mk(MOOD.embers.key,4,4,gg=>{gg.fillStyle(0xff8a2a).fillRect(0,0,4,4)});
 cv(MOOD.vignette.key,256,144,c=>{const r=c.createRadialGradient(128,72,40,128,72,150);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=r;c.fillRect(0,0,256,144)});
 // placeholder pause-panel HOME button (menu-ish serif lettering) normal/hover
 for(const[k,col]of[['ph_home_normal','#cdbb98'],['ph_home_hover','#fff2cc']])cv(k,84,32,c=>{c.font='bold 22px Georgia,serif';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#1a1210';c.strokeText('HOME',4,17);c.fillStyle=col;c.fillText('HOME',4,17)});
 // sprite font sheet: baked at 4x (FONT_X) with an outline, drawn at 1/FONT_X with LINEAR so it stays crisp at device DPR
 const X=FONT_X,fw=12*X,fh=16*X,ff=window.HUD_FONT?`700 ${13*X}px ${HUD_FONT}`:`bold ${13*X}px monospace`;window.FONT_ADV={};
 const ft=cv('font',fw*FONT_CHARS.length,fh,c=>{c.font=ff;c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';c.lineWidth=3*X;c.strokeStyle='#000';c.fillStyle='#fff';
  [...FONT_CHARS].forEach((ch,i)=>{const cx=i*fw+fw/2,cy=fh/2+X*0.5;c.strokeText(ch,cx,cy);c.fillText(ch,cx,cy);FONT_ADV[ch]=Math.ceil(c.measureText(ch).width/X)+1})});
 FONT_ADV[' ']=5;{const m=Math.max(...[...'0123456789'].map(d=>FONT_ADV[d]));for(const d of '0123456789')FONT_ADV[d]=m}[...FONT_CHARS].forEach((ch,i)=>{if(!ft.has('c'+i))ft.add('c'+i,0,i*fw,0,fw,fh)});ft.setFilter(Phaser.Textures.FilterMode.LINEAR);g.destroy()}
// sprite text: container of glyph images
function spriteText(s,x,y,str,scale=1,tint=0xffffff,o={}){const c=s.add.container(x,y);c.sc=scale;c.tint=tint;c.setText=t=>{t=o.raw?String(t):String(t).toUpperCase();if(t===c.txt)return c;c.txt=t;
  while(c.list.length<t.length)c.add(s.add.image(0,0,'font','c0').setOrigin(0));
  let ax=0;c.list.forEach((im,i)=>{if(i<t.length){const j=Math.max(0,FONT_CHARS.indexOf(t[i])),adv=FONT_ADV[t[i]]||9;im.setFrame('c'+j).setVisible(true).setPosition((ax+adv/2-6)*c.sc,0).setScale(c.sc/FONT_X).setTint(c.tint);ax+=adv}else im.setVisible(false)});c.tw=ax*c.sc;c.th=14*c.sc;return c};return c.setText(str)}
const fmtT=ms=>{const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function hash(a,b){let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}

class Game extends Phaser.Scene{constructor(){super('Game')}
 create(){AUDIO.start();const R_=RAGE;this.st={hp:R_.hp,xp:0,level:1,need:XP.base,wave:1,waveT:0,elapsed:0,kills:0,spawned:0,gemsDropped:0,gemsCollected:0,hits:0,dmg:0,queue:0,spawnAcc:0,waveLog:[]};
  this.ups={};this.ab={Q:1,W:0,E:0,R:0};this.mods=computeMods({});this.maxHp=R_.hp;this.lvQ=[];this.lvUI=null;this.diff={hp:1,sp:1,spawn:1,forced:[],elite:0};this.roarUntil=0;this.spin=null;this.btKills=0;this.lastUsed=false;this.st.picks=[];
  this.physics.world.setBounds(-1e7,-1e7,2e7,2e7);
  this.rage=this.physics.add.sprite(0,0,R_.keys.idle).setOrigin(.5,R_.anchorY).setVisible(false);this.rageC=new RageCtl(this);this.rageV=this.rageC.v;  // physics body only; Rage is drawn by RageCtl (actors.js)
 this.rage.body.setSize(28,16).setOffset(10,R_.frameH*R_.anchorY-14);
  const cam=this.cameras.main;cam.startFollow(this.rage,true,WORLD.camLerp,WORLD.camLerp);cam.setFollowOffset(this.scale.gw/2,this.scale.gh/2);cam.setRoundPixels(true);
  this.chunks=new Map();this.chunkPool=[];this.propPool=[];
  this.enemies=[];this.enemyPool=[];this.gems=[];this.gemPool=[];this.fxPool=[];this.numPool=[];
  // parallax foreground canopy (scrollFactor>1), recycled around the camera
  // build14: the env_v2 stage (env.js) replaces the placeholder chunk ground, props and the parallax canopy
  this.env=(window.ENV_CFG&&ENV_CFG.enabled&&SPR.env)?new Env(this):null;
  this.canopy=[];if(!this.env)for(let i=0;i<5;i++)this.canopy.push(this.add.image(0,0,'prop_canopy').setScrollFactor(1.25).setAlpha(.22).setDepth(9e5));
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,ESC,P');
  this.dashUntil=0;this.dashReady=0;this.face=new Phaser.Math.Vector2(1,0);this.atkCd=0;this.abCd={Q:ABILITIES.Q.cooldownMs*0.5};this.invuln=0;
  this.buildHUD();this.buildJoystick();this.buildMood();this.cfx=new CombatFX(this);this.elem=new Elements(this);this.bossN=0;this.rageSlowUntil=0;this.dying=0;this.lastAtkA=Math.PI/2;this.reqEnemyArt();
  this.keys.ESC.on('down',()=>this.openPause());this.keys.P.on('down',()=>this.openPause());
  this.scale.on('resize',this.onResize,this);this.events.once('shutdown',()=>this.scale.off('resize',this.onResize,this));
  this.events.on('resume',()=>{this.joyEnd()});
  this.fpsS=[];window.WSTATS=this.st;window.WORLD_SCENE=this;
  if(this.env)this.env.update(0);else this.updateChunks(true);this.st.queue=this.waveCount(1);this.st.waveLog.push({wave:1,count:this.st.queue,hpMul:1,speedMul:1})}
 onResize(){this.cameras.main.setFollowOffset(this.scale.gw/2,this.scale.gh/2);this.layoutHUD();if(this.lvUI)this.lvUI.layout()}
 openPause(){if(this.over||this.lvUI||this.scene.isPaused())return;this.joyEnd();this.scene.pause();this.scene.launch('Pause');AUDIO.blip()}
 waveCount(w){return WAVES.baseCount+WAVES.countPerWave*(w-1)}
 mul(w){return{hp:1+WAVES.hpMulPerWave*(w-1),sp:Math.min(WAVES.maxSpeedMul,1+WAVES.speedMulPerWave*(w-1))}}
 // ---------- HUD (all sprites, scrollFactor 0) ----------
 buildHUD(){const D=1e6,a=(x,y,k)=>uiFit(this.add.image(x,y,k)).setOrigin(0).setScrollFactor(0).setDepth(D);
  const h=this.hud={};h.frame=a(0,0,'hud_frame');h.face=a(0,0,this.textures.exists('hud_portrait_rage')?'hud_portrait_rage':RAGE.keys.portrait);h.frame.setDepth(D+0.5);h.badge=a(0,0,'hud_badge');h.lvl=spriteText(this,0,0,'1',1,0xffd060).setScrollFactor(0).setDepth(D+1);
  h.hpBg=a(0,0,'hp_bar_frame');h.hp=a(0,0,'bar_hp');h.hpTxt=spriteText(this,0,0,'',1,0xffffff).setScrollFactor(0).setDepth(D+1);h.xpBg=a(0,0,'xp_bar_frame');h.xp=a(0,0,'bar_xp');h.hp.setDepth(D+0.2);h.xp.setDepth(D+0.2);
  h.waveBg=a(0,0,this.textures.exists('chip_wave')?'chip_wave':'hud_chip');h.wave=spriteText(this,0,0,'WAVE 1',1,0xe8d8b0).setScrollFactor(0).setDepth(D+1);
  h.timeBg=a(0,0,this.textures.exists('chip_timer')?'chip_timer':'hud_chip');h.time=spriteText(this,0,0,'00:00',1,0xe8d8b0).setScrollFactor(0).setDepth(D+1);
  h.pause=a(0,0,'pause_btn');h.pause.setInteractive({useHandCursor:true,hitArea:padHitS(h.pause,66,66),hitAreaCallback:Phaser.Geom.Rectangle.Contains}).on('pointerdown',(p,x,y,ev)=>{ev&&ev.stopPropagation&&ev.stopPropagation();this.openPause()});
  h.slots=['Q','W','E','R'].map(k=>{const A=ABILITIES[k],s={k,bg:a(0,0,'slot'),icon:a(0,0,A.icon).setAlpha(this.ab[k]>0?1:0.45),cd:a(0,0,'slot_cd').setVisible(false)};return s});h.strip=[];
  this.layoutHUD()}
 layoutHUD(){const W=this.scale.gw,H=this.scale.gh,P=isPortrait(this),L=HUD[P?'portrait':'landscape'],si=P?safeInsets(this):{t:0,r:0,b:0,l:0},h=this.hud;
  const X=o=>o.right!=null?W-si.r-o.right:si.l+o.x,Y=(o,hh)=>o.bottom!=null?H-si.b-o.bottom-hh:si.t+o.y;
  const px=si.l+L.portrait.x,py=si.t+L.portrait.y;h.frame.setPosition(px,py);h.face.setPosition(px+11,py+7).setDisplaySize(50,52);h.badge.setPosition(px-6,py+46).setVisible(!this.textures.exists('hud_portrait_rage'));h.lvlC=[px+72.5,py+60];h.lvl.setPosition(Math.round(px+72.5-h.lvl.tw/2),Math.round(py+60-8));
  h.hpBg.setPosition(si.l+L.hp.x,si.t+L.hp.y);h.hp.setPosition(si.l+L.hp.x,si.t+L.hp.y);h.hpTxt.setPosition(si.l+L.hp.x+70,si.t+L.hp.y+3);
  h.xpBg.setPosition(si.l+L.xp.x,si.t+L.xp.y);h.xp.setPosition(si.l+L.xp.x,si.t+L.xp.y);
  const cW=h.waveBg.displayWidth,cT=h.timeBg.displayWidth,cH=h.waveBg.displayHeight;
  if(P){const bx=Math.round(h.hpBg.x),by=Math.round(Math.max(h.xpBg.y+h.xpBg.displayHeight+8,h.frame.getBounds().bottom+6));h.waveBg.setPosition(bx,by);h.timeBg.setPosition(bx,by+cH+6)}
  const pb=L.pause;if(P){const pw=h.pause.displayWidth||66;h.pause.setPosition(Math.round(W-si.r-12-pw),Math.round(si.t+12))}else h.pause.setPosition(W-si.r-pb.right-66,pb.bottom!=null?H-si.b-pb.bottom-66:si.t+pb.y);
  if(!P){const cy=Math.round(h.pause.y+33-cH/2);h.timeBg.setPosition(h.pause.x-8-cT,cy);h.waveBg.setPosition(h.timeBg.x-8-cW,cy)}
  this.centerChips();
  const S=L.slots,sz=S.size,sc=sz/72,n=4,tw=n*sz+(n-1)*S.gap,x0=S.cx!=null?Math.round(W*S.cx-tw/2):si.l+S.left,y0=H-si.b-S.bottom-sz-14;
  h.slots.forEach((s,i)=>{const x=x0+i*(sz+S.gap);s.bg.setPosition(x,y0).setScale(sc*uiS(s.bg));s.icon.setPosition(x+8*sc,y0+8*sc).setScale(sc*uiS(s.icon));s.cd.setPosition(x,y0).setScale(sc)});
  const vis=(h.strip||[]).filter(q=>q.im.visible),z=30,zg=4,sx=S.cx!=null?Math.round(W*S.cx-(vis.length*(z+zg)-zg)/2):x0,sy=y0-8-z;
  vis.forEach((q,i)=>{const x=sx+i*(z+zg);q.im.setPosition(x,sy);uiFit(q.im);q.t.setPosition(Math.round(x+z-q.t.tw),Math.round(sy+z-12))});
  this.hudRect={slotsTop:y0,stripTop:(h.strip&&h.strip.some(q=>q.im.visible))?y0-38:y0};if(this.vig&&this.vig.scene){const vk=P&&this.textures.exists('fx_vignette_portrait')?'fx_vignette_portrait':MOOD.vignette.key;this.vig.setTexture(vk).setDisplaySize(W,H).setPosition(W/2,H/2)}}
 centerChips(){const h=this.hud;for(const[bg,t]of[[h.waveBg,h.wave],[h.timeBg,h.time]])t.setPosition(Math.round(bg.x+(bg.displayWidth-t.tw)/2),Math.round(bg.y+(bg.displayHeight-16)/2))}
 updateHUD(){const st=this.st,h=this.hud;h.hp.setCrop(0,0,Math.round(h.hp.frame.width*Math.max(0,Math.min(1,st.hp/this.maxHp))),h.hp.frame.height);h.hpTxt.setText(Math.ceil(Math.max(0,st.hp))+'/'+Math.round(this.maxHp));h.hpTxt.setPosition(Math.round(h.hpBg.x+(h.hpBg.displayWidth-h.hpTxt.tw)/2),Math.round(h.hpBg.y+(h.hpBg.displayHeight-16)/2));
  h.xp.setCrop(0,0,Math.round(h.xp.frame.width*Math.min(1,st.xp/st.need)),h.xp.frame.height);h.lvl.setText(st.level);if(h.lvlC)h.lvl.setPosition(Math.round(h.lvlC[0]-h.lvl.tw/2),Math.round(h.lvlC[1]-8));h.wave.setText('WAVE '+st.wave);h.time.setText(fmtT(st.elapsed));this.centerChips();
  for(const s of h.slots){if(!this.ab[s.k]){s.cd.setVisible(false);continue}const f=Math.max(0,this.abCd[s.k]||0)/this.cdMax(s.k),N=CD_SWEEP.frames,i=Math.min(N-1,Math.floor((1-f)*N));s.cd.setVisible(f>0).setFrame(i);s.sweepFrame=f>0?i:-1}}
 // ---------- touch joystick ----------
 buildJoystick(){const D=1e6+5;this.joy={base:uiFit(this.add.image(0,0,'joy_base')).setScrollFactor(0).setDepth(D).setVisible(false),knob:uiFit(this.add.image(0,0,'joy_knob')).setScrollFactor(0).setDepth(D+1).setVisible(false),v:new Phaser.Math.Vector2(),ptr:null};
  this.input.on('pointerdown',(p,over)=>{if(over.length||this.joy.ptr)return;if(isPortrait(this)&&PY(p)<this.scale.gh*TOUCH.portraitZoneFrom)return;
   const j=this.joy;j.ptr=p;j.ox=PX(p);j.oy=PY(p);j.base.setPosition(j.ox,j.oy).setVisible(true);j.knob.setPosition(j.ox,j.oy).setVisible(true);j.v.set(0,0)});
  this.input.on('pointermove',p=>{const j=this.joy;if(j.ptr!==p)return;let dx=PX(p)-j.ox,dy=PY(p)-j.oy;const d=Math.hypot(dx,dy),R=TOUCH.joyRadius;if(d>R){dx*=R/d;dy*=R/d}
   j.knob.setPosition(j.ox+dx,j.oy+dy);const m=Math.min(1,d/R);j.v.set(m<TOUCH.deadzone?0:dx/R,m<TOUCH.deadzone?0:dy/R)});
  const end=p=>{if(this.joy.ptr===p)this.joyEnd()};this.input.on('pointerup',end);this.input.on('pointerupoutside',end)}
 joyEnd(){const j=this.joy;if(!j)return;j.ptr=null;j.v.set(0,0);j.base.setVisible(false);j.knob.setVisible(false)}
 // ---------- mood hooks (sprite vignette + sprite embers) ----------
 buildMood(){const V=MOOD.vignette;this.vig=null;if(V.enabled){this.vig=this.add.image(0,0,V.key).setScrollFactor(0).setDepth(9.5e5).setAlpha(V.alpha);if(V.tint!=null)this.vig.setTint(V.tint)}
  this.embers=[];this.emberAcc=0;if(this.hud)this.layoutHUD()}
 updateEmbers(dt){const E=MOOD.embers;if(!E.enabled)return;const cam=this.cameras.main;this.emberAcc+=dt*E.perSec/1000;
  while(this.emberAcc>=1){this.emberAcc--;let e=this.embers.find(x=>!x.visible);if(!e){e=this.add.image(0,0,E.key).setDepth(9.4e5);this.embers.push(e)}e.setFrame(Math.floor(Math.random()*4)%(this.textures.get(E.key).frameTotal-1||1));
   e.setPosition(cam.worldView.x+Math.random()*(cam.width/cam.zoom),cam.worldView.bottom).setVisible(true).setAlpha(E.alpha);e.life=Phaser.Math.Between(...E.lifeMs);e.t=0;e.vy=-Phaser.Math.Between(...E.rise);e.vx=Phaser.Math.Between(-12,12)}
  for(const e of this.embers)if(e.visible){e.t+=dt;e.x+=e.vx*dt/1000;e.y+=e.vy*dt/1000;e.setAlpha(E.alpha*(1-e.t/e.life));if(e.t>=e.life)e.setVisible(false)}}
 // ---------- endless chunked ground ----------
 updateChunks(){const C=WORLD.chunk,cam=this.cameras.main,v=cam.worldView,pad=WORLD.chunkPad,
   x0=Math.floor((this.rage.x-(cam.width/cam.zoom)/2)/C)-pad,x1=Math.floor((this.rage.x+(cam.width/cam.zoom)/2)/C)+pad,y0=Math.floor((this.rage.y-(cam.height/cam.zoom)/2)/C)-pad,y1=Math.floor((this.rage.y+(cam.height/cam.zoom)/2)/C)+pad,need=new Set();
  for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const k=cx+','+cy;need.add(k);if(this.chunks.has(k))continue;
   const rnd=hash(cx,cy),ts=this.chunkPool.pop()||this.add.tileSprite(0,0,C,C,'ground').setOrigin(0).setDepth(-1e7);ts.setPosition(cx*C,cy*C).setVisible(true);
   const shade=0xd0+Math.floor(rnd()*0x30);ts.setTint(Phaser.Display.Color.GetColor(shade,shade,shade));const props=[];
   const n=Math.floor(rnd()*WORLD.propsPerChunk);for(let i=0;i<n;i++){const kind=['prop_rock','prop_tree','prop_bones','prop_torch','prop_rock','prop_tree'][Math.floor(rnd()*6)],
     pr=(this.propPool.pop()||this.add.image(0,0,'px')).setTexture(kind).setOrigin(.5,1).setVisible(true),px=cx*C+rnd()*C,py=cy*C+rnd()*C;pr.setPosition(Math.round(px),Math.round(py)).setDepth(py);props.push(pr)}
   this.chunks.set(k,{ts,props})}
  for(const[k,c]of this.chunks)if(!need.has(k)){c.ts.setVisible(false);this.chunkPool.push(c.ts);for(const p of c.props){p.setVisible(false);this.propPool.push(p)}this.chunks.delete(k)}
  this.st.chunks=this.chunks.size;this.st.chunkPool=this.chunkPool.length;
  // canopy wrap
  const cw=(cam.width/cam.zoom),ch=(cam.height/cam.zoom);this.canopy.forEach((c,i)=>{const sx=cam.scrollX*1.25,sy=cam.scrollY*1.25,span=cw+400;let x=((i*397-sx)%span+span)%span-200,y=((i*233-sy)%(ch+300)+(ch+300))%(ch+300)-150;
   c.setPosition(Math.round(x+sx),Math.round(y+sy))})}
 // ---------- enemies ----------
 pickType(){const w=this.st.wave,all=Object.entries(ENEMIES).filter(([id,e])=>!e.boss&&e.weight>0&&(w>=e.unlockWave||this.diff.forced.includes(id)));
  // prefer types whose painted sheets are loaded (they stream in by wave); placeholders only if nothing is ready yet
  const art=all.filter(([id])=>SPR.has('en_'+id)),list=art.length?art:all,tot=list.reduce((a,[,e])=>a+e.weight,0);let r=Math.random()*tot;for(const[id,e]of list){r-=e.weight;if(r<=0)return id}return list[0][0]}
 // stream enemy art: everything unlocked by next wave (+ forced types), the boss from 3 waves before its wave
 reqEnemyArt(){const w=this.st.wave,B=BOSS.everyWaves,need=Object.entries(ENEMIES).filter(([id,e])=>e.boss?(B-(w%B))%B<=3||w%B===0||(this.enemies||[]).some(x=>x&&x.active&&x.type===id):(e.unlockWave<=w+1||this.diff.forced.includes(id))).map(([id])=>id);
  // build11d: art for types that can spawn now or next wave, the boss from 3 waves before its wave, plus anything still on screen (incl. dying)
  const live=new Set((this.enemies||[]).filter(e=>e&&e.active).map(e=>e.type));this.enemyNeed=new Set([...need,...live]);
  if(window.SPR)SPR.syncNeeds(this)}
 enemyHooks(e){e.on('animationupdate',(a,f)=>{const k=e.atk;if(!k||k.fired||a.key.indexOf('_attack_')<0)return;const A=SPR.anim(a.key);if(A&&f.index-1>=A.impact){k.fired=true;k.fn()}});
  e.on('animationcomplete',a=>{if(a.key.indexOf('_attack_')>=0&&e.atk){const k=e.atk;e.atk=null;if(!k.fired&&!e.dead)k.fn()}})}
 baseTint(e){e.setTintMode(Phaser.TintModes.MULTIPLY);e.setTint(e.elite?0xffb070:(e.chillUntil>this.st.elapsed&&!(e.ov&&e.ov.chill))?ELEM.chill.tint:0xffffff)}
 spawn(type){if(this.enemies.length>=WAVES.maxAlive)return false;const id=type||this.pickType(),E=ENEMIES[id],m=this.mul(this.st.wave),cam=this.cameras.main,
   rad=Math.hypot((cam.width/cam.zoom),(cam.height/cam.zoom))/2+WORLD.spawnMargin,a=Math.random()*Math.PI*2;
  let e=this.enemyPool.pop();if(!e){e=this.add.sprite(0,0,'en_'+id).setOrigin(.5,.9);this.enemyHooks(e)}e.anims.stop();e.setTexture('en_'+id).setOrigin(.5,.9).setVisible(true).setAlpha(1).setActive(true).setFlipX(false);
  e.setPosition(this.rage.x+Math.cos(a)*rad,this.rage.y+Math.sin(a)*rad);const el=!E.boss&&Math.random()<Math.min(.6,.15*this.diff.elite),hm=m.hp*this.diff.hp*(el?1.6:1)*(E.boss?Math.pow(BOSS.hpMulPerBoss,Math.max(0,this.bossN-1)):1);
  if(e.ov)this.cfx.clearEnemy(e);
  Object.assign(e,{elite:el,sm:el?1.15:1,stun:0,fear:0,type:id,boss:!!E.boss,hp:E.hp*hm,maxHp:E.hp*hm,spd:E.speed*(E.boss?1:m.sp*this.diff.sp),dmgv:E.dmg,xpv:E.xp,flash:0,dead:false,ccd:400+Math.random()*900,kx:0,ky:0,jit:(Math.random()-.5)*(E.boss?.1:.6),
   ov:{},atk:null,hitUntil:0,barrier:0,barrierUntil:0,chillN:0,chillUntil:0,chillSlow:0,frozenUntil:0,freezeImm:0,burnN:0,burnUntil:0,burnNext:0,burnMul:1,chillAfter:0,execute:false,face:'down',trailT:0,dmgN:null});
  this.baseTint(e);if(EN_ANIM.ready(e))EN_ANIM.walk(e,0,1,e.spd);else e.setScale(e.sm);e.artOk=EN_ANIM.ready(e)?1:0;const dm=e.artOk?EN_ANIM.dims(e):[e.height*e.sm,e.width*e.sm];e.bh=dm[0];e.bw=dm[1];
  this.enemies.push(e);this.st.spawned++;return e}
 hitEnemy(e,dmg,src,o={}){if(e.dead)return;const M=this.mods,EL=this.elem,crit=!o.noCrit&&M.crit>0&&Math.random()<M.crit;dmg*=this.outMul()*(crit?M.critDmg:1)*EL.preHit(e,dmg,o);if(crit)this.st.crits=(this.st.crits||0)+1;
  if(e.barrier>0){const a=Math.min(e.barrier,dmg);e.barrier-=a;dmg-=a;if(e.barrier<=0)this.events.emit('fx:status',{e,status:'shield',on:false})}
  e.hp-=dmg;this.st.hits++;this.st.dmg+=dmg;this.events.emit('fx:hit',{e,x:e.x,y:e.y-e.bh*.45,dmg,crit,src:src||'ability',element:o.element||'none'});
  if(!o.tick&&!EL.frozen(e)&&!e.boss){const dx=e.x-this.rage.x,dy=e.y-this.rage.y,d=Math.hypot(dx,dy)||1;e.kx+=dx/d*ATTACK.knockback;e.ky+=dy/d*ATTACK.knockback}
  if(!o.tick&&!e.atk&&!EL.frozen(e)&&e.hp>0&&EN_ANIM.ready(e)&&!(e.hitUntil>this.st.elapsed)){EN_ANIM.play(e,'hit',1.3,this.rage);e.hitUntil=this.st.elapsed+240}
  this.dmgNum(e,Math.round(dmg));EL.postHit(e,dmg,Object.assign({src},o));

  if(e.hp<=0)this.kill(e)}
 kill(e){if(e.dead)return;e.dead=true;this.st.kills++;const E=ENEMIES[e.type]||{};this.st.killsBy=this.st.killsBy||{};this.st.killsBy[e.type||'?']=(this.st.killsBy[e.type||'?']||0)+1;
  this.events.emit('fx:kill',{e,x:e.x,y:e.y-e.bh*.4,execute:!!e.execute});this.elem.onKill(e);this.cfx.clearEnemy(e);e.atk=null;e.barrier=0;
  if(E.burst){this.events.emit('fx:ability',{id:'imp_burst',x:e.x,y:e.y,r:E.burst.r,element:'fire'});if(Phaser.Math.Distance.Between(e.x,e.y,this.rage.x,this.rage.y)<E.burst.r)this.hurtRage(E.burst.dmg,e,'burst')}
  if(E.split)for(let i=0;i<E.split.n;i++)this.elem.shoot({id:'ice_shard',x:e.x,y:e.y-e.bh*.4,angle:i/E.split.n*Math.PI*2+Math.random()*.4,v:240,range:220,dmg:E.split.dmg,friendly:false,src:e});
  if(e.boss){this.st.bossKills=(this.st.bossKills||0)+1;for(let i=0;i<8;i++)this.dropGem(e.x+Math.cos(i*.785)*30,e.y+Math.sin(i*.785)*18,e.xpv/8)}
  if(this.mods.killHeal&&++this.btKills>=8){this.btKills=0;this.heal(this.mods.killHeal)}if(!e.boss)this.dropGem(e.x,e.y,e.xpv);
  const done=()=>{e.setVisible(false).setActive(false);const i=this.enemies.indexOf(e);if(i>=0)this.enemies.splice(i,1);this.enemyPool.push(e)};
  if(EN_ANIM.ready(e)&&this.dying<40){this.dying++;e.anims.resume();e.setTintMode(Phaser.TintModes.MULTIPLY).setTint(e.elite?0xffb070:0xffffff);EN_ANIM.play(e,'death',1.15,this.rage);
   e.once('animationcomplete',()=>this.tweens.add({targets:e,alpha:0,delay:140,duration:240,onComplete:()=>{this.dying--;done()}}))}
  else this.tweens.add({targets:e,alpha:0,scaleY:e.scaleY*.2,duration:220,onComplete:done})}
 // build13: damage numbers are placed by a small layout pass so no two numbers ever overlap, whatever the source
 // (same-frame multi-hits, rapid repeats on one target, test harness bursts). Each live number keeps its rect and
 // linear rise; a new one tries spots above its own target (small random spread, then rows upward, then fanned
 // sideways) and takes the first that stays clear of every live number for its whole life, inside the viewport and
 // clear of the HUD. With no free spot it waits one stagger step and tries again (time stagger), never stacks.
 // (build11/12 lifted every number to the top of the covering FX sprite and clamped to the HUD line, which
 //  collapsed the per-target stack and the fan rows onto one y once the v3 FX got big -> '3939', '43313'.)
 dmgNum(e,n){const C=DMG_NUM,t=this.st.elapsed,rec=e.dmgN||(e.dmgN={n:0,at:0});if(t-rec.at>C.windowMs)rec.n=0;const slot=rec.n++;rec.at=t;
  const delay=16+Math.min(slot,6)*C.staggerMs;this.time.delayedCall(delay,()=>this.placeNum(e,n,0))}
 numLive(){return(this._nums||(this._nums=[])).filter(r=>r.c._tw===r.tw&&r.c.visible)}   // live = still on its own tween
 placeNum(e,n,tries){if(!this.sys||!this.sys.isActive())return;const C=DMG_NUM;let c=this.numPool.pop();if(!c)c=spriteText(this,0,0,'',C.scale,0xffe0a0);if(c._tw){c._tw.stop();c._tw=null}
  c.setText(String(n));const cam=this.cameras.main.worldView,tw=c.tw,th=c.th||14*C.scale,m=C.margin;
  const P=isPortrait(this),si=P?safeInsets(this):{t:0,b:0,l:0,r:0},top=cam.y+si.t+(P?100:84),bot=cam.bottom-si.b-(P?100:86)-th,left=cam.x+C.pad+(si.l||0),right=cam.right-C.pad-(si.r||0)-tw;
  const live=this._nums=this.numLive();
  const ex=e&&e.x!=null?e.x:(this.rage?this.rage.x:0),ey=e&&e.y!=null?e.y:(this.rage?this.rage.y:0);
  const bx=ex-tw/2+(Math.random()-.5)*C.spreadX,by=ey-(e&&e.bh||30)-C.above-th+(Math.random()-.5)*C.spreadY;
  // positions come from the real objects (tween progress), so pauses/level-ups/harness pauses can't desync the model
  const st=live.map(r=>{const p=r.tw.progress||0;return{x:r.x,w:r.w,h:r.h,cy:r.c.y,y1:r.y1,rem:Math.max(1,(1-p)*C.ms)}});
  const clear=(x,y,y1)=>{for(const r of st){if(x+tw+m<=r.x||r.x+r.w+m<=x)continue;const T=Math.min(C.ms,r.rem);
    for(let k=0;k<=6;k++){const tt=T*k/6,ya=y+(y1-y)*tt/C.ms,yb=r.cy+(r.y1-r.cy)*Math.min(1,tt/r.rem);if(ya<yb+r.h+m&&yb<ya+th+m)return false}}return true};
  // lift: prefer sitting just above a big FX sprite that covers the target (readability), unless that would leave the safe area
  let base=by;if(this.cfx)for(const sp of[...this.cfx.live,...this.cfx.loops]){try{if(!sp||!sp.visible||sp.isGround||(sp.depth||0)<0)continue;const b=sp.getBounds();
    if(bx+tw<b.left||bx>b.right||b.top>base+th||b.bottom<base)continue;const ly=b.top-C.gap-th;if(ly>=top)base=Math.min(base,ly)}catch(err){}}
  const step=th+C.gap,y0=Phaser.Math.Clamp(base,top,bot),ys=[];for(let k=0;ys.length<C.rows*2;k++){const u=y0-k*step,d=y0+k*step;if(u<top&&d>bot)break;if(u>=top)ys.push(u);if(k&&d<=bot)ys.push(d)}
  const fan=[0,1,-1,2,-2,3,-3];let pos=null;
  for(const y of ys){if(pos)break;for(const f of fan){const x=Phaser.Math.Clamp(bx+f*(tw+C.gap),left,right),y1=Math.max(top,y-C.rise);if(clear(x,y,y1)){pos=[x,y,y1];break}}}
  if(!pos){if(tries<C.retries){this.numPool.push(c);this.time.delayedCall(C.staggerMs,()=>this.placeNum(e,n,tries+1));return}
    this.numStats=(this.numStats||{dropped:0});this.numStats.dropped++;this.numPool.push(c);return}   // never draw over another number
  const [x,y,y1]=pos;c.setVisible(true).setAlpha(1).setDepth(9.2e5).setPosition(Math.round(x),Math.round(y));
  const r={c,x:Math.round(x),w:tw,h:th,y1:Math.round(y1)};
  r.tw=c._tw=this.tweens.add({targets:c,y:r.y1,alpha:0,duration:C.ms,ease:'Linear',onComplete:()=>{c._tw=null;c.setVisible(false);this.numPool.push(c)}});live.push(r)}
 // (build9 image fx() helper removed: no vector placeholder fx left)

 dropGem(x,y,v){const g=(this.gemPool.pop()||this.add.image(0,0,'xp_gem'));g.setPosition(x,y-6).setVisible(true).setDepth(y-30);g.val=v*XP.gemValue;g.mag=false;this.gems.push(g);this.st.gemsDropped++}
 nearest(range){let best=null,bd=range*range;for(const e of this.enemies){if(e.dead)continue;const d=(e.x-this.rage.x)**2+(e.y-this.rage.y)**2;if(d<bd){bd=d;best=e}}return best}
 cdMax(k){return AB_DEF[k](Math.max(1,this.ab[k])).cd*this.mods.cd}
 outMul(){const M=this.mods;let m=M.dmg;if(M.berserk)m*=1+.4*Phaser.Math.Clamp(1-this.st.hp/this.maxHp,0,1);if(this.st.elapsed<this.roarUntil)m*=1+this.roarBuff;return m}
 heal(n){this.st.hp=Math.min(this.maxHp,this.st.hp+n)}
 inR(r){const r2=r*r;return this.enemies.filter(e=>!e.dead&&(e.x-this.rage.x)**2+(e.y-this.rage.y)**2<r2)}
 fireAbility(k,manual){const lv=this.ab[k];if(!lv||(this.abCd[k]||0)>0||this.over)return false;const P=AB_DEF[k](lv),st=this.st,r=this.rage,EL=this.elem,el=EL.abEl(k),id=FX_ABILITY[k][el],R=P.r*this.mods.area;
  // one action at a time: abilities wait for a running ability / whirlwind spin to finish (their cooldown stays ready)
  const b=this.rageC.busy;if(this.spin||(b&&(b.kind==='ability'||b.kind==='spin'||b.kind==='death')))return false;
  if(k==='W'){if(!manual&&!this.inR(R*1.3).length)return false;const fw=EL.lv('frost_whirlwind'),dur=P.dur+(fw?LV(ELEM.frost_whirlwind.dur,fw):0),rr=R*(1+(fw?LV(ELEM.frost_whirlwind.r,fw):0));
   this.spin={until:st.elapsed+dur,next:0,P:Object.assign({},P,{r:rr}),id,el,n:0};this.rageC.spin(true);this.events.emit('fx:ability',{id,k,x:r.x,y:r.y,r:rr,element:el,ms:dur})}
  else{if(!manual&&!this.inR(R).length)return false;this.rageC.ability({Q:'rage_cleave_down',E:'rage_stomp_down',R:'rage_roar_down'}[k],()=>this.abilityImpact(k,P,id,el,R))}
  st.abilityUses=(st.abilityUses||0)+1;st.abUse=st.abUse||{};st.abUse[k]=(st.abUse[k]||0)+1;this.abCd[k]=this.cdMax(k);return true}
 // runs on the ability animation's impact frame (cleave 4, stomp 3, roar 1)
 abilityImpact(k,P,id,el,R){if(this.over)return;const st=this.st,r=this.rage,EL=this.elem,hit=this.inR(R);st.abImpact=st.abImpact||{};st.abImpact[id]=(st.abImpact[id]||0)+1;
  // FX first so damage numbers can lift above the art (hits used to spawn numbers before the sheet existed)
  this.events.emit('fx:ability',{id,k,x:r.x,y:r.y,r:R,element:el});
  if(k==='Q'){const fc=EL.lv('frost_cleave'),flc=EL.lv('flame_cleave'),m=1+(fc?LV(ELEM.frost_cleave.dmg,fc):0)+(flc?LV(ELEM.flame_cleave.dmg,flc):0);
   for(const e of hit)this.hitEnemy(e,P.dmg*m,'axe_cleave',{element:el,chill:fc?LV(ELEM.frost_cleave.chill,fc):0,burn:flc?LV(ELEM.flame_cleave.burn,flc):0})}
  else if(k==='E'){const fs=EL.lv('frost_stomp'),fi=EL.lv('fire_stomp'),m=1+(fi?LV(ELEM.fire_stomp.dmg,fi):0);
   for(const e of hit){this.hitEnemy(e,P.dmg*m,'war_stomp',{element:el,burn:fi?LV(ELEM.fire_stomp.burn,fi):0});if(e.dead)continue;
    if(fs){if(EL.freeze(e,P.stun+LV(ELEM.frost_stomp.extra,fs)))e.chillAfter=ELEM.frost_stomp.chillAfter}else if(!EL.frozen(e))e.stun=Math.max(e.stun,st.elapsed+P.stun)}}
  else if(k==='R'){const fr=EL.lv('frost_roar'),ir=EL.lv('inferno_roar');for(const e of hit){if(!EL.frozen(e))e.fear=Math.max(e.fear,st.elapsed+P.fear);if(fr)EL.addChill(e,LV(ELEM.frost_roar.chill,fr));if(ir)EL.addBurn(e,LV(ELEM.inferno_roar.burn,ir))}
   this.roarUntil=st.elapsed+P.buffMs;this.roarBuff=P.buff;this.rageC.tint(0xffc060);this.time.delayedCall(200,()=>this.rageC.tint(null))}}
 // auto-attack: runs on the swing's impact frame; re-targets if the first target died or left range meanwhile
 attackImpact(e0){if(this.over)return;const r=this.rage,R=ATTACK.range*this.mods.area,e=e0&&!e0.dead&&Phaser.Math.Distance.Between(r.x,r.y,e0.x,e0.y)<R*1.25?e0:this.nearest(R),el=this.elem.atkEl();
  const tx=e?e.x:r.x+Math.cos(this.lastAtkA)*70,ty=e?e.y:r.y+Math.sin(this.lastAtkA)*70,a=Math.atan2(ty-r.y,tx-r.x);this.st.swings=(this.st.swings||0)+1;
  this.events.emit('fx:attack',{x:(r.x+tx)/2,y:(r.y+ty)/2-18,tx,ty:ty-12,angle:a,element:el});if(e)this.hitEnemy(e,ATTACK.damage,'attack',{element:el})}
 // all damage to Rage goes through here (contact, arrows, ice chunks, boss ring, lava)
 hurtRage(d,e,kind){const st=this.st;if(this.invuln>0||this.over)return false;this.invuln=RAGE.invulnMs;
  if(!DEBUG.god){st.hp-=d*Math.max(.4,this.mods.taken*(1-this.elem.near.s));if(st.hp<=0&&this.mods.lastStand&&!this.lastUsed){this.lastUsed=true;st.hp=this.maxHp*.3;this.invuln=1500;st.lastStand=true;this.cameras.main.flash(200,255,60,40)}}
  st.hurt=(st.hurt||0)+1;st.hurtBy=st.hurtBy||{};st.hurtBy[kind||'contact']=(st.hurtBy[kind||'contact']||0)+1;this.rageC.tint(0xff6060);this.time.delayedCall(90,()=>this.rageC.tint(null));this.rageC.hit();this.elem.onRageHit();
  const E=e&&ENEMIES[e.type];if(E&&E.touchChill)this.rageSlowUntil=st.elapsed+E.touchChill.ms;return true}
 // enemy action on its attack animation's impact frame (placeholders without art act at once)
 enemyAct(e,fn){if(EN_ANIM.ready(e)&&EN_ANIM.play(e,'attack',1,this.rage)){e.atk={fn,fired:false};return}fn()}
 enemyAttack(e,E,dd){const r=this.rage,reach=24+e.bw*.35;
  if(E.ranged){if(dd<E.ranged.range){e.ccd=E.ranged.cdMs;this.enemyAct(e,()=>{if(e.dead)return;const a=Math.atan2((r.y-30)-(e.y-e.bh*.6),r.x-e.x);this.elem.shoot({id:'arrow',x:e.x,y:e.y-e.bh*.6,angle:a,v:E.ranged.speed,range:E.ranged.range+80,dmg:e.dmgv,friendly:false,src:e});this.elem.stats.arrows++})}return}
  if(E.support){const S=E.support,al=this.enemies.filter(o=>!o.dead&&o!==e&&['skeleton','ghoul','skeleton_archer','bone_shaman'].includes(o.type)&&!(o.barrier>0)&&(o.x-e.x)**2+(o.y-e.y)**2<S.r*S.r).slice(0,S.max);
   if(al.length){e.ccd=S.cdMs;this.enemyAct(e,()=>{if(e.dead)return;for(const o of al)if(!o.dead){o.barrier=S.barrier;o.barrierUntil=this.st.elapsed+S.ms;this.events.emit('fx:status',{e:o,status:'shield'})}this.st.shields=(this.st.shields||0)+al.length})}
   else if(dd<reach){e.ccd=WAVES.contactCdMs;this.enemyAct(e,()=>{if(!e.dead&&Phaser.Math.Distance.Between(e.x,e.y,r.x,r.y)<reach+14)this.hurtRage(e.dmgv,e)})}return}
  if(E.throw&&dd>E.throw.min&&dd<E.throw.max){e.ccd=E.throw.cdMs;this.enemyAct(e,()=>{if(e.dead)return;const a=Math.atan2((r.y-30)-(e.y-e.bh*.7),r.x-e.x);this.elem.shoot({id:'ice_chunk',x:e.x,y:e.y-e.bh*.7,angle:a,v:E.throw.speed,range:E.throw.max+60,dmg:E.throw.dmg,friendly:false,src:e});this.elem.stats.chunks++});return}
  if(E.ring&&dd<E.ring.r){e.ccd=E.ring.cdMs;this.enemyAct(e,()=>{if(e.dead)return;this.events.emit('fx:ability',{id:'boss_ring',x:e.x,y:e.y,r:E.ring.r,element:'fire'});this.st.bossRings=(this.st.bossRings||0)+1;if(Phaser.Math.Distance.Between(e.x,e.y,r.x,r.y)<E.ring.r)this.hurtRage(E.ring.dmg,e,'boss_ring')});return}
  if(dd<reach){e.ccd=WAVES.contactCdMs;this.enemyAct(e,()=>{if(!e.dead&&Phaser.Math.Distance.Between(e.x,e.y,r.x,r.y)<reach+14)this.hurtRage(e.dmgv,e)})}}
 // hotbar: ability slots show the infusion icon (review/upgrades_v2/icons_v2/hotbar); owned element passives sit in a small strip above
 refreshHotbar(){const h=this.hud;if(!h||!this.elem)return;for(const s of h.slots){const el=this.elem.abEl(s.k),key=el==='none'?ABILITIES[s.k].icon:'icon_'+FX_ABILITY[s.k][el],k2=this.textures.exists(key)?key:ABILITIES[s.k].icon;if(s.icon.texture.key!==k2)s.icon.setTexture(k2);s.el=el}
  const own=HOTBAR_STRIP.filter(id=>this.ups[id]);while(h.strip.length<own.length){const im=uiFit(this.add.image(0,0,'icon_s_frost_axe')).setOrigin(0).setScrollFactor(0).setDepth(1e6+1);const t=spriteText(this,0,0,'',.9,0xffd27a).setScrollFactor(0).setDepth(1e6+2);h.strip.push({im,t})}
  h.strip.forEach((q,i)=>{const id=own[i];q.im.setVisible(!!id);q.t.setVisible(!!id);if(id){const k='icon_s_'+id;if(this.textures.exists(k))q.im.setTexture(k);uiFit(q.im);q.id=id;q.t.setText(String(this.ups[id]))}});this.layoutHUD()}

 // ---------- level-ups ----------
 lvState(){return{ups:this.ups,ab:this.ab}}
 levelDifficulty(L){const d=this.diff;d.hp*=1.08;d.spawn*=1.05;d.sp=Math.min(1.4,1+.03*(L-1));
  if(L%5===0){const next=Object.entries(ENEMIES).filter(([id,e])=>!e.boss).sort((a,b)=>a[1].unlockWave-b[1].unlockWave).find(([id,e])=>this.st.wave<e.unlockWave&&!d.forced.includes(id));if(next){d.forced.push(next[0]);this.reqEnemyArt()}else d.elite++}}
 applyUpgrade(u){if(typeof u==='string')u=UPG_BY[u];const old=this.maxHp;
  if(u.ab){this.ab[u.ab]=Math.min(u.max,this.ab[u.ab]+1);if(this.ab[u.ab]===1){this.abCd[u.ab]=0;const sl=this.hud.slots.find(x=>x.k===u.ab);if(sl)sl.icon.setAlpha(1)}}
  else if(u.id!=='second_wind')this.ups[u.id]=(this.ups[u.id]||0)+1;
  this.mods=computeMods(this.ups);this.maxHp=RAGE.hp*this.mods.maxHp;this.st.maxHp=this.maxHp;this.st.hp+=this.maxHp-old;
  if(u.id==='stone_hide')this.heal(this.maxHp*.2);if(u.id==='stone_hide_plus')this.heal(this.maxHp*.4);if(u.id==='second_wind')this.heal(this.maxHp*.3);this.refreshHotbar();return u}
 openLevelUp(forced){const L=forced?this.st.level:this.lvQ.shift();this.joyEnd();this.physics.pause();this.tweens.pauseAll();this.anims.pauseAll();this.time.paused=true;
  const offer=forced?forced.map(id=>UPG_BY[id]):rollOffer(this.lvState(),L);this.lvOffer=offer.map(x=>x.id);this.lvUI=new LevelUpOverlay(this,offer,u=>this.closeLevelUp(u,L));this.st.lvOpenAt=this.st.elapsed;
  if(window.DEBUG&&DEBUG.autoPick)setTimeout(()=>this.lvUI&&this.lvUI.pick(0),320)}
 closeLevelUp(u,L){this.applyUpgrade(u);this.st.picks.push({level:L,id:u.id,offer:this.lvOffer});this.lvUI=null;this.physics.resume();this.tweens.resumeAll();this.anims.resumeAll();this.time.paused=false;
  this.invuln=1000;this.keys.SPACE.reset();AUDIO.blip();if(window.SPR){SPR.keep=null;this.reqEnemyArt()}}
 gainXp(v){const st=this.st;st.xp+=v*this.mods.xp;while(st.xp>=st.need){st.xp-=st.need;st.level++;this.lvQ.push(st.level);this.levelDifficulty(st.level);st.need=Math.round(XP.base*Math.pow(XP.growth,st.level-1));this.cameras.main.flash(120,255,200,80)}}
 gameOver(){this.over=true;this.rage.setVelocity(0,0);this.cfx.stopFollow();this.spin=null;if(this.rageC.ready)this.rageC.death();else this.rageV.setAlpha(.4);const W=this.scale.gw,H=this.scale.gh,t=spriteText(this,0,0,'RAGE HAS FALLEN',3,0xd83a2a).setScrollFactor(0).setDepth(2e6);t.setPosition(Math.round(W/2-t.tw/2),Math.round(H/2-20));
  this.time.delayedCall(2200,()=>this.scene.start('Menu'))}
 update(t,dtRaw){if(this.over)return;if(this.lvUI)return;const dt=Math.min(50,dtRaw)*DEBUG.timeScale,st=this.st,k=this.keys,r=this.rage;st.elapsed+=dt;
  if((this.syncT=(this.syncT||0)-dtRaw)<=0){this.syncT=1000;this.reqEnemyArt()}   // build11d: keep loaded art = need set
  this.fpsS.push(this.game.loop.actualFps);if(this.fpsS.length>600)this.fpsS.shift();st.fps=Math.round(this.game.loop.actualFps);
  // move (keyboard + joystick), dash (space)
  const v=new Phaser.Math.Vector2((k.D.isDown||k.RIGHT.isDown)-(k.A.isDown||k.LEFT.isDown),(k.S.isDown||k.DOWN.isDown)-(k.W.isDown||k.UP.isDown));
  if(!v.lengthSq()&&this.joy.v.lengthSq())v.copy(this.joy.v);const mag=Math.min(1,v.length());if(mag)this.face=v.clone().normalize();
  if(Phaser.Input.Keyboard.JustDown(k.SPACE)&&st.elapsed>=this.dashReady){this.dashUntil=st.elapsed+RAGE.dashMs;this.dashReady=st.elapsed+RAGE.dashCooldownMs;this.events.emit('fx:shake',{preset:'dash'});AUDIO.blip()}
  const dashing=st.elapsed<this.dashUntil,sp=(dashing?RAGE.dashSpeed:RAGE.speed*this.mods.speed*mag*(st.elapsed<this.rageSlowUntil?.85:1))*DEBUG.timeScale,d=dashing?this.face:(mag?v.clone().normalize():v);
  if(this.env){r.setVelocity(0,0);const h=this.env.moveRage(r,d.x*sp*Math.min(50,dtRaw)/1000,d.y*sp*Math.min(50,dtRaw)/1000);st.envBlock=h?h.id:null;r.setDepth(r.y)}   // build14: Rage moves in sub-steps against stage footprints + water
  else r.setVelocity(d.x*sp,d.y*sp).setDepth(r.y);this.rageV.setAlpha(dashing?.6:(this.invuln>0?.7:1));st.moving=mag>0||dashing;this.rageC.update(st.moving,d.x,d.y,Math.max(.6,sp/RAGE.speed));st.rageAnim=this.rageV.sprKey||'';st.rx=Math.round(r.x);st.ry=Math.round(r.y);
  if(this.env)this.env.update(dt);else this.updateChunks();this.updateEmbers(dt);
  // waves
  st.waveT+=dt;if(st.waveT>=WAVES.durationS*1000){st.waveT=0;st.wave++;st.queue+=this.waveCount(st.wave);const m=this.mul(st.wave);st.waveLog.push({wave:st.wave,count:this.waveCount(st.wave),hpMul:+m.hp.toFixed(2),speedMul:+m.sp.toFixed(2),atS:Math.round(st.elapsed/1000)});this.reqEnemyArt();if(st.wave%BOSS.everyWaves===0){this.bossN++;this.spawn('demon_lord');st.bossSpawns=(st.bossSpawns||0)+1}}
  if(!DEBUG.noSpawn)st.spawnAcc+=dt*this.diff.spawn*this.waveCount(st.wave)/(WAVES.durationS*600);while(st.queue>0&&st.spawnAcc>=1){st.spawnAcc-=1/WAVES.burst;if(!this.spawn())break;st.queue--}
  // enemies
  const s=dt/1000,cam=this.cameras.main;this.invuln-=dt;if(this.mods.regen&&st.hp>0)this.heal(this.mods.regen*s);
  const EL=this.elem;
  if(this.spin){const S=this.spin;if(st.elapsed>S.until){this.spin=null;this.rageC.spin(false);this.cfx.stopFollow()}else if(st.elapsed>=S.next){S.next=st.elapsed+S.P.tick;S.n++;
   const fw=EL.lv('frost_whirlwind'),fi=EL.lv('fire_whirlwind'),burnNow=fi&&S.n%LV(ELEM.fire_whirlwind.every,fi)===0,m=1+(fi?LV(ELEM.fire_whirlwind.dmg,fi):0);
   for(const e of this.inR(S.P.r))this.hitEnemy(e,S.P.dmg*m,'whirlwind',{element:S.el,chill:fw?1:0,burn:burnNow?1:0});this.events.emit('fx:ability',{id:S.id+'_tick',k:'W',x:r.x,y:r.y,r:S.P.r,element:S.el})}}
  for(const e of this.enemies){if(e.dead)continue;if(e.flash>0){e.flash-=dt;if(e.flash<=0)this.baseTint(e)}
   const sm=EL.updateEnemy(e,dt);if(e.dead)continue;if(e.barrier>0&&st.elapsed>e.barrierUntil){e.barrier=0;this.events.emit('fx:status',{e,status:'shield',on:false})}
   let dx=r.x-e.x,dy=r.y-e.y;const dd=Math.hypot(dx,dy)||1;if(dd>WORLD.despawnDist&&!e.boss){const a=Math.random()*Math.PI*2,rad=Math.hypot((cam.width/cam.zoom),(cam.height/cam.zoom))/2+WORLD.spawnMargin;e.setPosition(r.x+Math.cos(a)*rad,r.y+Math.sin(a)*rad);continue}
   const E=ENEMIES[e.type],c=Math.cos(e.jit),sn=Math.sin(e.jit),ux=(dx*c-dy*sn)/dd,uy=(dx*sn+dy*c)/dd,stun=e.stun>st.elapsed,fear=e.fear>st.elapsed;
   let mv=stun?0:fear?-1.1:1;mv*=sm;const K=E.ranged||E.support;if(K&&mv>0){if(dd<K.keep-20)mv=-.8*sm;else if(dd<K.keep+30)mv=0}if(e.atk)mv=0;
   const kb=sm>0?1:0;e.x+=(ux*e.spd*mv+e.kx*kb)*s;e.y+=(uy*e.spd*mv+e.ky*kb)*s;e.kx*=.85;e.ky*=.85;e.setDepth(e.y);
   if(EN_ANIM.ready(e)){if(!e.artOk){e.artOk=1;const dm=EN_ANIM.dims(e);e.bh=dm[0];e.bw=dm[1];if(!(sm>0))EN_ANIM.walk(e,ux,uy,20)}if(sm>0&&!e.atk&&!(e.hitUntil>st.elapsed)){if(stun){if(e.anims.isPlaying)e.anims.pause()}else{if(e.anims.isPaused)e.anims.resume();const d=mv<0?-1:1;EN_ANIM.walk(e,ux*d,uy*d,mv?e.spd*Math.abs(mv):20)}}}
   else if(ux)e.setFlipX(ux<0);
   if(E.trail&&mv!==0){e.trailT-=dt;if(e.trailT<=0){e.trailT=E.trail.everyMs;const g=EL.addGround('lava',e.x,e.y,E.trail.r,E.trail.ms,true);g.dmg=E.trail.dmg}}
   e.ccd-=dt;if(sm>0&&!e.atk&&e.ccd<=0&&!stun&&!fear)this.enemyAttack(e,E,dd)}
  st.alive=this.enemies.filter(e=>!e.dead).length;st.maxAlive=Math.max(st.maxAlive||0,st.alive);
  // auto attack
  this.atkCd-=dt;if(this.atkCd<=0&&!this.spin){const e=this.nearest(ATTACK.range*this.mods.area);if(e){const cd=Math.max(260,ATTACK.cooldownMs*this.mods.atkCd),a=Math.atan2(e.y-r.y,e.x-r.x);
   if(this.rageC.attack(a,cd,()=>this.attackImpact(e))){this.atkCd=cd;this.lastAtkA=a}}}
  // abilities (auto)
  for(const kk of Object.keys(this.abCd)){this.abCd[kk]-=dt;if(this.abCd[kk]<=0&&this.ab[kk]>0)this.fireAbility(kk,false)}
  EL.update(dt);
  // gems
  for(let i=this.gems.length-1;i>=0;i--){const g=this.gems[i],dx=r.x-g.x,dy=(r.y-14)-g.y,d=Math.hypot(dx,dy);if(d<RAGE.pickupRadius*this.mods.pickup)g.mag=true;
   if(g.mag){const m=RAGE.magnetSpeed*s;g.x+=dx/d*Math.min(m,d);g.y+=dy/d*Math.min(m,d)}
   if(d<RAGE.collectRadius){g.setVisible(false);this.gems.splice(i,1);this.gemPool.push(g);st.gemsCollected++;this.gainXp(g.val)}}
  st.gemsOnGround=this.gems.length;this.updateHUD();if(st.hp<=0)return this.gameOver();if(this.lvQ.length&&!this.lvUI)this.openLevelUp()}}

class Pause extends Phaser.Scene{constructor(){super('Pause')}
 create(){const W=this.scale.gw,H=this.scale.gh;window.SLIDERS={};
  this.add.image(W/2,H/2,'px').setDisplaySize(W,H).setTint(0).setAlpha(.6).setInteractive();
  const pw=416,ph=315,px=Math.round((W-pw)/2),py=Math.round((H-ph)/2);this.panel={x:px,y:py};
  if(window.PIECES){uiFit(this.add.image(px,py,this.textures.exists('ui_panel_pause')?'ui_panel_pause':'menu_panel_options')).setOrigin(0);
   skullSlider(this,'music',px+140,py+99,py+98);skullSlider(this,'sfx',px+140,py+158,py+156);
   const cur=this.add.image(px+48,py+216,'menu_cursor_options').setOrigin(0);cur.off=-6;
   // MUSIC / SFX / BACK / HOME: one HD lettering set (same font, size, outline, colour)
   uiFit(this.add.image(px+51,py+97,'ui_label_music')).setOrigin(0);uiFit(this.add.image(px+51,py+156,'ui_label_sfx')).setOrigin(0);
   const lbtn=(x,k,fn,cx)=>{const b=uiFit(this.add.image(x,py+222,'ui_label_'+k)).setOrigin(0);b.setInteractive({useHandCursor:true,hitArea:padHitS(b,84,32),hitAreaCallback:Phaser.Geom.Rectangle.Contains});
    b.on('pointerover',()=>{b.setTexture('ui_label_'+k+'_hover');cur.setPosition(cx,py+216)}).on('pointerout',()=>b.setTexture('ui_label_'+k)).on('pointerdown',fn);return b};
   this.back=lbtn(px+96,'back',()=>this.resume(),px+48);this.home=lbtn(px+262,'home',()=>this.goHome(),px+214)}
  this.input.keyboard.on('keydown-ESC',()=>this.resume());this.input.keyboard.on('keydown-P',()=>this.resume());
  this.scale.on('resize',this.relayout,this);this.events.once('shutdown',()=>this.scale.off('resize',this.relayout,this))}
 relayout(){this.time.delayedCall(0,()=>this.scene.restart())}
 resume(){AUDIO.blip();this.scene.stop();this.scene.resume('Game')}
 goHome(){AUDIO.blip();this.scene.stop('Game');this.scene.start('Menu')}}

// live orientation switching
function initOrientation(game){let last=null;const apply=()=>{const p=wantPortrait(),S=game.scale;
  if(p!==(S.scaleMode===Phaser.Scale.EXPAND)){last=p;S.scaleMode=p?Phaser.Scale.EXPAND:Phaser.Scale.FIT;S.setGameSize((p?PORTRAIT.base.w:BASE.w)*RS,(p?PORTRAIT.base.h:BASE.h)*RS);}
  S.refresh();for(const s of game.scene.getScenes(true))if(['Menu','Options','Quit'].includes(s.scene.key))s.scene.restart()};
 let tm;const on=()=>{clearTimeout(tm);tm=setTimeout(apply,120)};addEventListener('resize',on);addEventListener('orientationchange',on);
 last=game.scale.gh>game.scale.gw}
