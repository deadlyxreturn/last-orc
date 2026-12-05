// build14: env_v2 stage (Crystal's review/env_v2 via tools_art/env_import.py -> assets/sprites/env_*.{png,json,ktx} + env_layout.json).
// A 2048-unit arena that repeats forever: world (x,y) -> tile coords ((x+1024) mod 2048) - 1024. Spawn (0,0) = arena centre.
// Ground: one TileSprite per visible 2048 tile (256-unit seamless ground_base). Decals -9e6+order, shadows -7e6,
// props at their foot y (actors also use foot y), water sparkles -6e6, fliers foot y + 400, pollen 9.3e5 (below vignette/HUD).
// Props are bucketed per 512-unit chunk of the tile, instanced into the visible world chunks from a pool and culled per object.
// Art draws at texel scale RS/ppu*scale <= 1 (phone _hd2 = 2 px/u at RS<=2, desktop RS3 _hd = 3 px/u).
// Collision: solid prop footprints + water block Rage only (Env.moveRage sub-steps and pushes out); enemies ignore the stage.
// Everything animated is driven from Game.update, so pause / level-up / game over freeze it.
window.ENV_CFG={enabled:true,chunk:512,cullPad:24,rageRx:13,rageRy:8,streamPad:10,step:6,canopyAlpha:.45,canopyRate:6,
 caps:{phone:{fireflies:12,butterflies:5,pollen:8,sway:60,sparks:14},desktop:{fireflies:24,butterflies:8,pollen:16,sway:140,sparks:14}}};
window.ENV_GROUPS=['env_tile','env_ground','env_props','env_ambient'];
const envHash=(a,b)=>{let h=(Math.round(a)*374761393+Math.round(b)*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
// ---------- collision (pure data; also used by tests) ----------
window.EnvCol=class{
 constructor(L){this.T=L.tile;this.H=L.tile/2;this.cell=64;this.n=Math.round(this.T/this.cell);this.grid=new Map();this.list=[];const C=ENV_CFG;
  const add=(o,minx,miny,maxx,maxy)=>{this.list.push(o);const c=this.cell,n=this.n;
   for(let cx=Math.floor((minx+this.H)/c);cx<=Math.floor((maxx+this.H)/c);cx++)for(let cy=Math.floor((miny+this.H)/c);cy<=Math.floor((maxy+this.H)/c);cy++){
    const k=((cx%n)+n)%n+((cy%n)+n)%n*n;let a=this.grid.get(k);if(!a)this.grid.set(k,a=[]);if(!a.includes(o))a.push(o)}};
  for(const b of (L.blockers||[]).concat(L.waterBlocks&&L.waterBlocks.rage?(L.water||[]):[])){
   if(b[0]==='e'){const o={t:'e',x:b[1],y:b[2],rx:b[3]+C.rageRx,ry:b[4]+C.rageRy,id:b[5],water:(L.water||[]).includes(b)};add(o,o.x-o.rx,o.y-o.ry,o.x+o.rx,o.y+o.ry)}
   else{const r=b[5]+C.streamPad,o={t:'c',x1:b[1],y1:b[2],x2:b[3],y2:b[4],r,id:'stream',water:true};add(o,Math.min(o.x1,o.x2)-r,Math.min(o.y1,o.y2)-r,Math.max(o.x1,o.x2)+r,Math.max(o.y1,o.y2)+r)}}}
 wrap(v){const T=this.T;return((v+this.H)%T+T)%T-this.H}
 wd(d){const T=this.T;return d-Math.round(d/T)*T}
 near(x,y){const c=this.cell,n=this.n,cx=Math.floor((this.wrap(x)+this.H)/c),cy=Math.floor((this.wrap(y)+this.H)/c);return this.grid.get(((cx%n)+n)%n+((cy%n)+n)%n*n)||[]}
 // push (x,y) out of every blocker it is inside; returns [x,y,hit]
 resolve(x,y){let hit=null;for(let it=0;it<4;it++){let moved=false;const tx=this.wrap(x),ty=this.wrap(y);
   for(const o of this.near(x,y)){if(o.t==='e'){const dx=this.wd(tx-o.x),dy=this.wd(ty-o.y),nx=dx/o.rx,ny=dy/o.ry,l=Math.hypot(nx,ny);
     if(l<1){const ux=l>1e-6?nx/l:1,uy=l>1e-6?ny/l:0;x+=ux*o.rx*1.001-dx;y+=uy*o.ry*1.001-dy;moved=true;hit=o;break}}
    else{const ax=o.x1,ay=o.y1,bx=o.x2-ax,by=o.y2-ay,px=this.wd(tx-ax),py=this.wd(ty-ay),L2=bx*bx+by*by,t=Math.max(0,Math.min(1,(px*bx+py*by)/L2)),
      qx=px-t*bx,qy=py-t*by,d=Math.hypot(qx,qy);
     if(d<o.r){let ux,uy;if(d>1e-6){ux=qx/d;uy=qy/d}else{const bl=Math.sqrt(L2);ux=-by/bl;uy=bx/bl}x+=ux*o.r*1.001-qx;y+=uy*o.r*1.001-qy;moved=true;hit=o;break}}}
   if(!moved)break}return[x,y,hit]}
 blocked(x,y){const r=this.resolve(x,y);return Math.abs(r[0]-x)>1e-3||Math.abs(r[1]-y)>1e-3}
 // move with sub-steps so a dash (760 u/s) can never tunnel through a 20u footprint
 move(x,y,dx,dy){const d=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(d/ENV_CFG.step));let h=null;[x,y,h]=this.resolve(x,y);
  for(let i=0;i<n;i++){let r=this.resolve(x+dx/n,y+dy/n);x=r[0];y=r[1];h=r[2]||h}return[x,y,h]}};
// ---------- stage ----------
window.Env=class{
 constructor(s){this.s=s;this.L=SPR.env;this.C=ENV_CFG;this.mob=!!window.IS_MOBILE;this.cap=this.C.caps[this.mob?'phone':'desktop'];
  this.T=this.L.tile;this.H=this.T/2;this.col=new EnvCol(this.L);this.t=0;this.ok=false;
  this.stats={props:0,decals:0,shadows:0,chunks:0,sway:0,faded:0,fireflies:0,butterflies:0,pollen:0,sparks:0,tiles:0,maxTexelScale:0,ready:false};
  this.tiles=[];this.pool=[];this.live=new Map();this.fx={ff:[],bf:[],po:[],sp:[]};this.sparkAcc=0;
  // per-chunk buckets in tile coords (props + their shadows + ground decals)
  const N=this.T/this.C.chunk;this.N=N;this.buckets=[];for(let i=0;i<N*N;i++)this.buckets.push([]);
  const bk=(x,y)=>{const cx=Math.min(N-1,Math.max(0,Math.floor((x+this.H)/this.C.chunk))),cy=Math.min(N-1,Math.max(0,Math.floor((y+this.H)/this.C.chunk)));return this.buckets[cx+cy*N]};
  const F=this.L.frames,A=this.L.alias||{};
  for(const g of this.L.ground){const [id,x,y,rot,sc,fl,al,layer]=g;bk(x,y).push({k:'d',id,x,y,rot,sc,fl,al,depth:-9e6+this.L.ground.indexOf(g)})}
  for(const p of this.L.props){const [id0,x,y,sc0,fl,sw,sh,sa]=p,a=A[id0],id=a?a.to:id0,sc=sc0*(a?a.scale:1);
   if(sw)bk(x,y).push({k:'s',id:'shadow_soft',x,y,sc:1,sw,sh,al:sa,depth:-7e6});
   const f=F[id],o={k:'p',id,x,y,sc,fl,depth:y,canopy:f&&f.canopy,sway:f&&f.sway,ph:envHash(x,y)};bk(x,y).push(o)}
  this.ground0=s.add.tileSprite(0,0,16,16,'ground').setOrigin(0).setDepth(-1e7).setScrollFactor(0);   // placeholder until env_tile streams in
  this.water=(this.L.water||[]).map(w=>w[0]==='e'?{t:'e',x:w[1],y:w[2],rx:w[3],ry:w[4]}:{t:'c',x1:w[1],y1:w[2],x2:w[3],y2:w[4],r:w[5]})}
 has(){return ENV_GROUPS.every(g=>SPR.has(g))}
 ppu(g){const G=SPR.man.groups[g];return(G&&G.ppu&&G.ppu[SPR.tier(g)])||2}
 obj(){const o=this.pool.pop();if(o)return o.setVisible(true).setActive(true);return this.s.add.image(0,0,'__DEFAULT')}
 free(o){o.setVisible(false).setActive(false);o.env=null;this.pool.push(o)}
 // instance one bucket item at world offset (ox,oy)
 inst(it,ox,oy){const F=this.L.frames,f=F[it.id];if(!f)return null;const g=f.g,k=this.ppu(g),o=this.obj();
  o.setTexture('spr_'+g,it.id).setBlendMode(Phaser.BlendModes.NORMAL).setAlpha(it.al!=null?it.al:1).setAngle(it.rot||0).setFlipX(!!it.fl).clearTint();
  if(it.k==='s'){o.setOrigin(.5,.5).setScale(it.sw/f.u[0]/k,it.sh/f.u[1]/k)}else{o.setOrigin(f.pv[0],f.pv[1]).setScale((it.sc||1)/k)}
  o.setPosition(it.x+ox,it.y+oy).setDepth(it.k==='p'?it.y+oy:it.depth);o.env=it;o.baseA=o.alpha;
  // world bounds of the drawn quad (rotation: radius bound)
  const w=o.displayWidth,h=o.displayHeight;if(it.rot){const r=Math.hypot(w,h)/2;o.bb=[o.x-r,o.y-r,o.x+r,o.y+r]}
  else{const lx=o.x-w*o.originX,ty=o.y-h*o.originY;o.bb=[lx,ty,lx+w,ty+h]}
  return o}
 build(){this.ok=true;this.stats.ready=true;this.ground0.setVisible(false);for(const[,c]of this.live)for(const o of c)this.free(o);this.live.clear()}
 // tests/perf: stage off = placeholder ground only (everything else hidden, nothing updated)
 setOff(off){this.off=!!off;if(off){for(const[,l]of this.live)for(const o of l)this.free(o);this.live.clear();for(const t of this.tiles)t.setVisible(false);for(const k in this.fx)for(const o of this.fx[k])o.setVisible(false);this.ground0.setVisible(true)}else if(this.ok)this.ground0.setVisible(false)}
 update(dt){const s=this.s,cam=s.cameras.main,v=cam.worldView,P=this.C.cullPad;
  if(this.off){const W=cam.width/cam.zoom,Hh=cam.height/cam.zoom;this.ground0.setSize(Math.ceil(W)+2,Math.ceil(Hh)+2).setTilePosition(v.x,v.y);return}
  this.t+=dt;
  if(!this.ok){const W=cam.width/cam.zoom,Hh=cam.height/cam.zoom;this.ground0.setSize(Math.ceil(W)+2,Math.ceil(Hh)+2).setTilePosition(v.x,v.y);if(this.has())this.build();else return}
  // ground: one TileSprite per visible 2048 tile
  const T=this.T,tx0=Math.floor((v.x+this.H)/T),tx1=Math.floor((v.right+this.H)/T),ty0=Math.floor((v.y+this.H)/T),ty1=Math.floor((v.bottom+this.H)/T);let ti=0;
  const tk=this.ppu('env_tile');
  for(let a=tx0;a<=tx1;a++)for(let b=ty0;b<=ty1;b++){let ts=this.tiles[ti];if(!ts){ts=this.tiles[ti]=s.add.tileSprite(0,0,T,T,'spr_env_tile','ground_base').setOrigin(0).setDepth(-1e7)}
   ts.setVisible(true).setPosition(a*T-this.H,b*T-this.H).setTileScale(1/tk,1/tk);ti++}
  for(let i=ti;i<this.tiles.length;i++)this.tiles[i].setVisible(false);this.stats.tiles=ti;
  // chunks overlapping the view (+ the tallest prop / widest decal reach)
  const C=this.C.chunk,R=260,need=new Set(),N=this.N;
  for(let cx=Math.floor((v.x-R+this.H)/C);cx<=Math.floor((v.right+R+this.H)/C);cx++)for(let cy=Math.floor((v.y-R+this.H)/C);cy<=Math.floor((v.bottom+R+this.H)/C);cy++){
   const key=cx+','+cy;need.add(key);if(this.live.has(key))continue;const bx=((cx%N)+N)%N,by=((cy%N)+N)%N,ox=Math.floor(cx/N)*T,oy=Math.floor(cy/N)*T,list=[];
   for(const it of this.buckets[bx+by*N]){const o=this.inst(it,ox,oy);if(o)list.push(o)}this.live.set(key,list)}
  for(const[key,list]of this.live)if(!need.has(key)){for(const o of list)this.free(o);this.live.delete(key)}
  // per-object cull + sway + canopy fade
  const st=this.stats;st.props=st.decals=st.shadows=st.sway=st.faded=0;st.chunks=this.live.size;let swayLeft=this.cap.sway,maxTS=0;
  const vx0=v.x-P,vy0=v.y-P,vx1=v.right+P,vy1=v.bottom+P,actors=this.actors(),RS_=window.RS||1;
  for(const[,list]of this.live)for(const o of list){const b=o.bb,vis=b[2]>vx0&&b[0]<vx1&&b[3]>vy0&&b[1]<vy1;o.setVisible(vis);if(!vis)continue;const it=o.env;
   if(it.k==='p'){st.props++;
    if(it.sway&&swayLeft>0){const S=this.L.ambient.sway.targets,sp=S[it.sway==='tuft'?'tuft/flower/fern/grass':it.sway];if(sp){swayLeft--;st.sway++;const per=sp.period_s[0]+(sp.period_s[1]-sp.period_s[0])*it.ph;o.setAngle(sp.amp_deg*Math.sin(this.t/1000/per*6.2832+it.ph*6.2832))}}
    else if(it.sway)o.setAngle(0);
    if(it.canopy){const tgt=this.underCanopy(o,actors)?this.C.canopyAlpha:1;if(o.alpha!==tgt){const k=Math.min(1,dt/1000*this.C.canopyRate);o.setAlpha(Math.abs(tgt-o.alpha)<.01?tgt:o.alpha+(tgt-o.alpha)*k)}if(o.alpha<.99)st.faded++}}
   else if(it.k==='s')st.shadows++;else st.decals++;
   const ts=RS_*Math.max(Math.abs(o.scaleX),Math.abs(o.scaleY));if(ts>maxTS)maxTS=ts}
  st.maxTexelScale=+maxTS.toFixed(4);
  this.ambient(dt,v)}
 actors(){const s=this.s,a=[[s.rage.x,s.rage.y]];for(const e of s.enemies)if(e.active&&!e.dead)a.push([e.x,e.y]);return a}
 // an actor stands behind (foot above the trunk foot) and inside the tree's canopy band
 underCanopy(o,actors){const f=this.L.frames[o.env.id],c=f.canopy,w=o.displayWidth,h=o.displayHeight,top=o.y-h*o.originY,y0=top+c[0]*h,y1=top+c[1]*h,x0=o.x-w*.42,x1=o.x+w*.42;
  for(const[x,y]of actors){if(y>=o.y)continue;const my=y-22;if(x>x0&&x<x1&&my>y0&&my<y1)return true}return false}
 // ---------- ambient (fireflies, pollen, butterflies, water sparkles) ----------
 aobj(list,frame,blend){let o=list.find(x=>!x.visible);if(!o){o=this.s.add.image(0,0,'spr_env_ambient',frame);list.push(o)}o.setTexture('spr_env_ambient',frame).setVisible(true).setBlendMode(blend?Phaser.BlendModes.ADD:Phaser.BlendModes.NORMAL).setScrollFactor(1);return o}
 zonesNear(zones,v,pad){const out=[],T=this.T;for(const z of zones){const kx0=Math.ceil((v.x-pad-z.r-z.x)/T),kx1=Math.floor((v.right+pad+z.r-z.x)/T),ky0=Math.ceil((v.y-pad-z.r-z.y)/T),ky1=Math.floor((v.bottom+pad+z.r-z.y)/T);
   for(let a=kx0;a<=kx1;a++)for(let b=ky0;b<=ky1;b++)out.push({z,x:z.x+a*T,y:z.y+b*T,key:z.x+','+z.y+','+a+','+b})}return out}
 ambient(dt,v){const A=this.L.ambient,k=this.ppu('env_ambient'),t=this.t/1000,F=this.L.frames,st=this.stats;
  // fireflies: only for zones within camera +64u
  const zf=this.zonesNear(A.fireflies.zones,v,64),keys=new Set(zf.map(q=>q.key));
  for(const o of this.fx.ff)if(o.visible&&!keys.has(o.zk))o.setVisible(false);
  let nff=this.fx.ff.filter(o=>o.visible).length;
  for(const q of zf){let have=this.fx.ff.filter(o=>o.visible&&o.zk===q.key).length;while(have<q.z.n&&nff<this.cap.fireflies){const o=this.aobj(this.fx.ff,'mote_glow',true);
    const a=Math.random()*6.283,r=Math.sqrt(Math.random())*q.z.r;o.zk=q.key;o.bx=q.x+Math.cos(a)*r;o.by=q.y+Math.sin(a)*r;o.ph=Math.random()*6.283;o.per=1.6+Math.random()*1.6;o.sc=.5+Math.random()*.4;
    o.setTint(Math.random()<.5?0xd8ff70:0xfff0a0).setScale(o.sc/k);have++;nff++}}
  for(const o of this.fx.ff)if(o.visible){const x=o.bx+7*Math.sin(t*2.026+o.ph)+7*Math.sin(t*.861+o.ph*2),y=o.by+7*Math.cos(t*2.026*.8+o.ph)+7*Math.sin(t*.861*1.3+o.ph);
   o.setPosition(x,y).setDepth(y+400).setAlpha(.15+.75*(.5+.5*Math.sin(t*6.283/o.per+o.ph)))}
  st.fireflies=nff;
  // pollen: camera-relative air (scrollFactor .9), wraps inside the view
  const cam=this.s.cameras.main,W=v.width,Hh=v.height;
  while(this.fx.po.filter(o=>o.visible).length<this.cap.pollen){const o=this.aobj(this.fx.po,'mote_pollen',true).setScrollFactor(.9).setDepth(9.3e5);o.px=Math.random()*W;o.py=Math.random()*Hh;o.vy=3+Math.random()*3;o.ph=Math.random()*6.283;o.setScale(1/k)}
  for(const o of this.fx.po)if(o.visible){o.py-=o.vy*dt/1000;const bx=cam.scrollX*.9,by=cam.scrollY*.9,x=((o.px+6*Math.sin(t*.9+o.ph))%W+W)%W,y=((o.py)%Hh+Hh)%Hh;
   o.setPosition(bx+x,by+y).setAlpha(.25*(.6+.4*Math.sin(t*1.3+o.ph)))}
  st.pollen=this.fx.po.filter(o=>o.visible).length;
  // butterflies
  const zb=this.zonesNear(A.butterflies.zones,v,64),bk=new Set(zb.map(q=>q.key)),seq=A.butterflies.frameSeq,fps=A.butterflies.fps;
  for(const o of this.fx.bf)if(o.visible&&!bk.has(o.zk))o.setVisible(false);
  let nbf=this.fx.bf.filter(o=>o.visible).length;
  for(const q of zb){let have=this.fx.bf.filter(o=>o.visible&&o.zk===q.key).length;while(have<q.z.n&&nbf<this.cap.butterflies){const col=Math.random()<.5?'orange':'blue',o=this.aobj(this.fx.bf,A.butterflies.sprites[col][0],false);
    o.col=col;o.zk=q.key;o.cx=q.x;o.cy=q.y;o.R=40+Math.random()*30;o.w=(18+Math.random()*12)/o.R;o.ph=Math.random()*6.283;o.sc=0;o.setScale(1/k);o.lx=null;have++;nbf++}}
  const act=this.actors();
  for(const o of this.fx.bf)if(o.visible){let sp=1;for(const[x,y]of act)if(Math.abs(x-o.x)<40&&Math.abs(y-o.y)<40&&Math.hypot(x-o.x,y-o.y)<40){o.sc=1200;break}
   if(o.sc>0){o.sc-=dt;sp=2}o.ph+=o.w*sp*dt/1000;const x=o.cx+o.R*Math.sin(o.ph*2),y=o.cy+o.R*.6*Math.sin(o.ph*3)+3*Math.sin(t*5+o.R);
   const hd=o.lx==null?0:Math.atan2(y-o.ly,x-o.lx);o.lx=x;o.ly=y;const fi=seq[Math.floor(t*fps+o.R)%seq.length];
   o.setFrame(A.butterflies.sprites[o.col][fi]).setPosition(x,y).setRotation(hd+Math.PI/2).setDepth(y+400)}
  st.butterflies=nbf;
  // water sparkles: ~1 per 0.18 s per visible water body, frames spark_0..3 at 10 fps, pool 14
  for(const o of this.fx.sp)if(o.visible){o.age+=dt;const f=Math.floor(o.age/100);if(f>3)o.setVisible(false);else o.setFrame('spark_'+f)}
  this.sparkAcc+=dt;if(this.sparkAcc>=180){this.sparkAcc=0;
   for(const w of this.water){const cx=w.t==='e'?w.x:(w.x1+w.x2)/2,cy=w.t==='e'?w.y:(w.y1+w.y2)/2,rr=w.t==='e'?w.rx:Math.hypot(w.x2-w.x1,w.y2-w.y1)/2+w.r;
    for(const q of this.zonesNear([{x:cx,y:cy,r:rr}],v,0)){if(this.fx.sp.filter(o=>o.visible).length>=this.cap.sparks)break;let px,py;
     if(w.t==='e'){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*.85;px=w.x+Math.cos(a)*r*w.rx;py=w.y+Math.sin(a)*r*w.ry}
     else{const u=Math.random(),n=(Math.random()*2-1)*w.r*.6,dx=w.x2-w.x1,dy=w.y2-w.y1,l=Math.hypot(dx,dy);px=w.x1+dx*u-dy/l*n;py=w.y1+dy*u+dx/l*n}
     const o=this.aobj(this.fx.sp,'spark_0',true);o.age=0;o.setPosition(px+q.x-cx,py+q.y-cy).setDepth(-6e6).setAlpha(.55).setScale(1/k)}}}
  st.sparks=this.fx.sp.filter(o=>o.visible).length}
 moveRage(r,dx,dy){const [x,y,h]=this.col.move(r.x,r.y,dx,dy);r.setPosition(x,y);this.lastHit=h;return h}};
