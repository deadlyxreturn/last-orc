// Sprite art loader (build11d). Rage, enemies and FX come from trimmed multiatlases.
//   assets/sprites/<group><tier>.json (+ pages) and assets/sprites/sprites.json.
// _hd = 4x art, _hd2 = 2x pre-shrunk, _p = phone FX cut (≤1.0 at 360/412 DPR3), _full = desktop FX cut (≤1.0 at 1024 DPR3).
// Drawn LINEAR. Loading runs in a background scene so the menu is never held up.
// Crystal's later redraws land in review/fx_art_hd_v3/ (read-only). tools_art/pack_fx_full.py picks them up
// and writes larger _p/_full cells; this loader already selects by cell vs need, so no API change is required.
window.SPR_DIR='../assets/sprites/';
window.FX_PLAIN=['axe_slash','hit_sparks','blood_burst','axe_cleave','whirlwind','war_stomp','rage_roar'];
window.FX_ELEM={ice:['frost_slash','frost_sparks','frost_cleave','frost_whirlwind','frost_stomp','frost_roar','chill_aura','frozen','ice_nova','ice_shard'],
 fire:['flame_slash','flame_sparks','flame_cleave','fire_whirlwind','fire_stomp','inferno_roar','burn','burning_ground']};
window.FX_FALLBACK={frost_slash:'axe_slash',flame_slash:'axe_slash',frost_sparks:'hit_sparks',flame_sparks:'hit_sparks',
 frost_cleave:'axe_cleave',flame_cleave:'axe_cleave',frost_whirlwind:'whirlwind',fire_whirlwind:'whirlwind',
 frost_stomp:'war_stomp',fire_stomp:'war_stomp',frost_roar:'rage_roar',inferno_roar:'rage_roar',
 ice_nova:'war_stomp',shatter:['ice_nova','war_stomp'],imp_burst:['fire_stomp','war_stomp'],boss_ring:['inferno_roar','rage_roar']};
window.SPR={man:null,ready:{},queued:{},cbs:[],scene:null,comp:{},pinned:new Set(),
 // test/debug: load groups and keep them regardless of the need set
 pin(groups,cb){for(const g of groups)this.pinned.add(g);this.request(groups,cb)},unpin(groups){for(const g of groups||[...this.pinned])this.pinned.delete(g)},
 // ASTC only when the renderer has WEBGL_compressed_texture_astc and the packer made a KTX for this group/tier. SPR_ASTC=false forces PNG.
 // GPU-compressed FX (8 bpp): ASTC 4x4 (phones, Apple GPUs) first, then BC3/S3TC (desktop GPUs); PNG is always the fallback.
 // SPR_ASTC=false / SPR_S3TC=false switch a format off (tests compare against PNG).
 // build13: formats come from the live WebGL context: the extension object must exist AND expose the exact
 // internal-format constant we ship (ASTC 4x4 0x93B0 / DXT5 0x83F3). Phaser's own table is checked too.
 // A group that ever failed (load, header, size, GL upload) is pinned to PNG for the session (noComp).
 glExt(fmt){const r=this.scene&&this.scene.sys.renderer,gl=r&&r.gl;if(!gl||!gl.getExtension)return false;
  const n=fmt==='ASTC'?'compressed_texture_astc':'compressed_texture_s3tc',c=fmt==='ASTC'?0x93B0:0x83F3;
  const e=gl.getExtension('WEBGL_'+n)||gl.getExtension('WEBKIT_WEBGL_'+n);if(!e)return false;
  const has=Object.keys(Object.getPrototypeOf(e)).concat(Object.keys(e)).some(k=>e[k]===c)||(fmt==='ASTC'?e.COMPRESSED_RGBA_ASTC_4x4_KHR===c:e.COMPRESSED_RGBA_S3TC_DXT5_EXT===c);
  return has&&!!(r.supportsCompressedTexture&&r.supportsCompressedTexture(fmt,c))},
 noComp:{},
 compFormats(g,t){const G=this.man&&this.man.groups[g];if(!G||this.noComp[g])return null;const out=[];
  if(window.SPR_ASTC!==false&&G.astc&&G.astc[t]&&this.glExt('ASTC'))out.push('ASTC');
  if(window.SPR_S3TC!==false&&G.bc3&&G.bc3[t]&&this.glExt('S3TC'))out.push('S3TC');
  return out.length?out:null},
 // Rage/enemies/UI follow HD_TIER, and on mobile/tablet always _hd2.
 // FX pick the smallest cut that still draws at scale <= 1 at this RS. Phones never load desktop _full.
 cellOf(group,tier){const a=this.man&&this.man.anims['fx_'+group.replace(/^fx_/,'')],g=this.man&&this.man.groups[group];
  const hd=a&&a.cell?a.cell[0]:320;
  if(tier==='_hd')return hd;if(tier==='_hd2')return hd>>1;
  const key=tier==='_p'?'phoneCell':'fullCell';
  const f=(g&&g[key])||(a&&a[key]);return Array.isArray(f)?f[0]:(f||hd)},
 srcCell(group){return this.cellOf(group,this.tier(group))},
 tier(group){if(group.startsWith('fx_')){const id=group.slice(3),need=(window.fxMaxSize?fxMaxSize(id):80)*RS;
   const g=this.man&&this.man.groups[group],hasP=!!(g&&g.pages&&g.pages._p||(this.man&&this.man.anims['fx_'+id]&&this.man.anims['fx_'+id].phoneCell));
   const hasF=!!(g&&((g.pages&&g.pages._full)||g.fullCell));
   const cands=[];
   const hd2=this.cellOf(group,'_hd2'),hd=this.cellOf(group,'_hd');
   cands.push(['_hd2',hd2],['_hd',hd]);
   // phones: _p (never the desktop _full). desktop: _p or _full, whichever is the smallest cut that still covers need.
   if(hasP)cands.push(['_p',this.cellOf(group,'_p')]);
   if(!window.IS_MOBILE&&hasF)cands.push(['_full',this.cellOf(group,'_full')]);
   // smallest cell that still covers need; if none cover, the largest available (no upscale of the art itself)
   let best=null;
   for(const [t,c] of cands){if(c+1e-6>=need&&(!best||c<best[1]))best=[t,c]}
   if(best)return best[0];
   return cands.reduce((a,b)=>b[1]>a[1]?b:a)[0]}
  if(window.IS_MOBILE)return '_hd2';
  // build11d: desktop RS 3 draws Rage/enemies from the 3x cut (exactly 1:1), not the 4x _hd (0.75 minify, +78% texels)
  const G=this.man&&this.man.groups[group];if(HD_TIER==='_hd'&&RS===3&&window.SPR_HD3!==false&&G&&G.pages&&G.pages._hd3)return '_hd3';
  return HD_TIER},
 k(group){const t=this.tier(group);if(t==='_hd')return .25;if(t==='_hd2')return .5;if(t==='_hd3')return 1/3;
  const id=group.startsWith('fx_')?group.slice(3):'',a=this.man&&this.man.anims['fx_'+id],hd=a&&a.cell?a.cell[0]:320;return (hd*.25)/this.srcCell(group)},
 has(group){return!!this.ready[group]},
 anim(key){return this.man&&this.man.anims[key]},
 core(){return['rage','en_skeleton','en_ghoul','fx_axe_slash','fx_hit_sparks','fx_blood_burst','fx_axe_cleave'].concat(this.envGroups())},
 // build14: env_v2 stage atlases (always needed while the stage is on)
 envGroups(){return(window.ENV_CFG&&ENV_CFG.enabled&&this.man)?(window.ENV_GROUPS||[]).filter(g=>this.man.groups[g]):[]},
 boot(game){if(this.scene)return;const self=this;
  class SprLoad extends Phaser.Scene{constructor(){super({key:'SprLoad',active:false})}
   preload(){this.load.json('spr_manifest',SPR_DIR+'sprites.json');this.load.json('env_layout',SPR_DIR+'env_layout.json')}   // build14: env_v2 stage layout
   create(){self.man=this.cache.json.get('spr_manifest');self.env=this.cache.json.get('env_layout')||null;self.scene=this;window.SPR_STATS={loaded:[],errors:[],released:[],skippedPreload:[],peakMB:0,fallbacks:[]};
    this.load.on('filecomplete',(key)=>{if(key.startsWith('spr_'))self.init(key.slice(4));else if(key.startsWith('ktx_')||key.startsWith('atl_'))self.upKTX(key.slice(4))});
    this.load.on('loaderror',f=>{const k=f.key||'';if(k.startsWith('ktx_')||k.startsWith('atl_')){self.fallback(k.slice(4),'load '+k.slice(0,3));return}SPR_STATS.errors.push(k);console.warn('sprite art missing:',k)});
    this.load.on('complete',()=>{const q=Object.keys(self.queued).filter(g=>!self.ready[g]&&!self.queued[g].added);if(q.length)self.request(q)});
    self.request(self.core())}}
  game.scene.add('SprLoad',SprLoad,true);game.scene.sendToBack&&game.scene.sendToBack('SprLoad')},
 request(groups,cb){const s=this.scene;if(cb)this.cbs.push({groups,cb});if(!s||!this.man){for(const g of groups)this.queued[g]=this.queued[g]||{};return}
  let n=0;for(const g of groups){if(this.ready[g]||(this.queued[g]&&this.queued[g].added))continue;if(!this.man.groups[g]){console.warn('unknown sprite group',g);continue}
   const t=this.tier(g);this.queued[g]={added:!s.load.isLoading()};if(s.load.isLoading())continue;
   // build11d: FX atlases load as ASTC 4x4 KTX where the GPU supports it (1/4 of the RGBA8 memory); otherwise the PNG
   const cf=this.compFormats(g,t);
   // build13: the KTX and its atlas are fetched as plain files and checked here before upload (upKTX); any failure
   // (network, bad header, wrong format/size, GL error on upload) falls back to the PNG multiatlas for that sheet.
   if(cf){const f=cf[0];this.kpend[g]={f,t};s.load.binary('ktx_'+g,SPR_DIR+g+t+(f==='ASTC'?'.astc.ktx':'.bc3.ktx'));s.load.json('atl_'+g,SPR_DIR+g+t+'.json');this.comp['spr_'+g]=f}
   else{s.load.multiatlas('spr_'+g,SPR_DIR+g+t+'.json',SPR_DIR);delete this.comp['spr_'+g]}n++}
  if(n&&!s.load.isLoading())s.load.start();this.fire()},
 kpend:{},
 // validate + upload a compressed sheet; on any problem use the PNG instead
 upKTX(g){const P=this.kpend[g],s=this.scene;if(!P||!s)return;const C=s.cache,bin=C.binary.get('ktx_'+g),atl=C.json.get('atl_'+g);if(!bin||!atl)return;
  delete this.kpend[g];C.binary.remove('ktx_'+g);C.json.remove('atl_'+g);
  if(this.queued[g]===undefined)return;   // released while loading
  const why=this.ktxCheck(bin,atl,P.f);if(why)return this.fallback(g,why);
  const r=s.sys.renderer,gl=r.gl,key='spr_'+g;try{while(gl.getError()!==gl.NO_ERROR);}catch(e){}
  try{const d=Phaser.Textures.Parsers.KTXParser(bin);if(!d||!d.mipmaps||!d.mipmaps.length)return this.fallback(g,'parse');
   if(!r.supportsCompressedTexture(P.f,d.internalFormat))return this.fallback(g,'gpu format');d.format=r.getCompressedTextureName(P.f,d.internalFormat);   // as Phaser's own KTX loader does
   s.textures.addCompressedTexture(key,d,atl);const e=gl.getError();
   const tx=s.textures.exists(key)&&s.textures.get(key),src=tx&&tx.source[0];
   if(e!==gl.NO_ERROR||!src||!src.glTexture){if(s.textures.exists(key))s.textures.remove(key);return this.fallback(g,'gl 0x'+(e>>>0).toString(16))}}
  catch(err){if(s.textures.exists(key))s.textures.remove(key);return this.fallback(g,'upload '+(err&&err.message))}
  this.init(g)},
 // KTX1 header: identifier, little-endian, glInternalFormat = shipped format, size = atlas page (padded to 4), one level, data length
 ktxCheck(buf,atl,f){try{if(!(buf instanceof ArrayBuffer)||buf.byteLength<68)return 'short';const id=[171,75,84,88,32,49,49,187,13,10,26,10],u=new Uint8Array(buf,0,12);
   for(let i=0;i<12;i++)if(u[i]!==id[i])return 'header';const v=new DataView(buf);if(v.getUint32(12,true)!==0x04030201)return 'endian';
   const fmt=v.getUint32(28,true),w=v.getUint32(36,true),h=v.getUint32(40,true),kv=v.getUint32(60,true),T=(atl.textures||[])[0];
   if(fmt!==(f==='ASTC'?0x93B0:0x83F3))return 'format';if(!T||(atl.textures.length!==1))return 'atlas';
   const r4=x=>(x+3)>>2<<2;if(r4(w)!==r4(T.size.w)||r4(h)!==r4(T.size.h))return 'size';
   const need=Math.ceil(w/4)*Math.ceil(h/4)*16,off=64+kv;if(off+4>buf.byteLength)return 'kv';const isz=v.getUint32(off,true);
   if(isz!==need||off+4+isz>buf.byteLength)return 'data';return null}catch(e){return 'check '+e.message}},
 fallback(g,why){if(window.SPR_STATS)SPR_STATS.fallbacks.push({g,why,fmt:this.comp['spr_'+g]});console.warn('compressed '+g+' -> PNG ('+why+')');
  this.noComp[g]=why;delete this.kpend[g];delete this.comp['spr_'+g];const s=this.scene;if(s){for(const k of['ktx_','atl_'])if(s.cache.binary.exists&&s.cache.binary.exists(k+g))s.cache.binary.remove(k+g);if(s.cache.json.exists('atl_'+g))s.cache.json.remove('atl_'+g)}
  const keep=this.queued[g]!==undefined;delete this.queued[g];if(keep)this.request([g])},
 init(group){if(this.ready[group])return;const tex=this.scene.textures.get('spr_'+group),G=this.man.groups[group];if(!tex||!G)return;
  tex.setFilter(Phaser.Textures.FilterMode.LINEAR);const A=this.scene.anims;
  for(const key of G.anims){const a=this.man.anims[key];if(A.exists(key))continue;
   A.create({key,frames:a.ms.map((ms,i)=>({key:'spr_'+group,frame:key+'_'+i,duration:ms})),frameRate:1000/(a.ms[0]||100),repeat:a.loop?-1:0})}
  this.ready[group]=true;SPR_STATS.loaded.push(group);if(group==='fx_frozen'&&window.WORLD_SCENE&&WORLD_SCENE.cfx)WORLD_SCENE.cfx.subAnims();this.notePeak();if(window.WORLD_SCENE&&WORLD_SCENE.sys&&WORLD_SCENE.sys.isActive())this.syncNeeds(WORLD_SCENE);this.fire()},
 notePeak(){if(!window.SPR_STATS)return;const m=this.texBytes();if(m.mb>SPR_STATS.peakMB){SPR_STATS.peakMB=m.mb;SPR_STATS.peakAt=Object.keys(this.ready).sort()}},
 fire(){this.cbs=this.cbs.filter(c=>{if(c.groups.every(g=>this.ready[g])){c.cb();return false}return true})},
 // drop a group from GPU memory when nothing still uses it
 release(groups){const s=this.scene;if(!s)return;const list=Array.isArray(groups)?groups:[groups];
  for(const g of list){if(!this.ready[g]&&!this.queued[g])continue;
   const G=this.man&&this.man.groups[g];
   if(G&&s.anims){for(const key of G.anims){if(s.anims.exists(key))s.anims.remove(key)}
    if(g==='fx_frozen')for(const k of['fx_frozen_in','fx_frozen_hold','fx_frozen_out'])if(s.anims.exists(k))s.anims.remove(k)}
   const tk='spr_'+g;if(s.textures.exists(tk))s.textures.remove(tk);
   delete this.ready[g];delete this.queued[g];if(window.SPR_STATS)SPR_STATS.released.push(g)}},
 // ---- build11d: load only what the current run can show; free the rest ----
 INF:{Q:['frost_cleave','flame_cleave'],W:['frost_whirlwind','fire_whirlwind'],E:['frost_stomp','fire_stomp'],R:['frost_roar','inferno_roar']},
 // FX sheet ids the run can show now. s: {ups, ab, enemyNeed:Set(type)}. Infusions are per ability, so ice and fire can mix.
 fxNeed(s){const ups=(s&&s.ups)||{},ab=(s&&s.ab)||{Q:1},lv=id=>ups[id]||0,en=(s&&s.enemyNeed)||new Set(),out=new Set(['axe_slash','hit_sparks','blood_burst']);
  let ice=lv('frost_axe')>0,fire=lv('flame_axe')>0;
  for(const k of['Q','W','E','R']){if(!(ab[k]>0))continue;const I=this.INF[k],el=lv(I[0])?'ice':lv(I[1])?'fire':'none',id=FX_ABILITY[k][el];out.add(id);
   if(el==='ice')ice=true;if(el==='fire')fire=true;
   if(el!=='none'&&!this.ready['fx_'+id])out.add(FX_ABILITY[k].none)}      // plain stays until the infused sheet is ready
  if(ice)for(const x of['frost_slash','frost_sparks','chill_aura','frozen'])out.add(x);
  if(fire)for(const x of['flame_slash','flame_sparks','burn'])out.add(x);
  if(lv('ice_nova'))out.add('ice_nova');if(lv('shatter'))out.add('shatter');
  if(lv('ice_shards')||en.has('frost_troll'))out.add('ice_shard');
  if(lv('scorched_earth')||en.has('magma_brute'))out.add('burning_ground');
  if(en.has('ember_imp'))out.add('imp_burst');        // imp death burst (small cut of fire_stomp art)
  if(en.has('demon_lord'))out.add('boss_ring');       // boss ring (small cut of inferno_roar art)
  return out},
 needGroups(s){const g=new Set(['rage'].concat(this.envGroups()));for(const t of((s&&s.enemyNeed)||[]))g.add('en_'+t);for(const id of this.fxNeed(s))g.add('fx_'+id);return g},
 // bytes a group will take at its chosen tier (RGBA8 = w*h*4 of every page)
 groupBytes(g){const G=this.man&&this.man.groups[g];if(!G)return 0;const pg=G.pages[this.tier(g)]||[];let n=0;for(const[w,h]of pg)n+=w*h*4;return n},
 loadedBytes(){let n=0;for(const g of Object.keys(this.ready))n+=this.groupBytes(g);for(const g of Object.keys(this.queued))if(!this.ready[g])n+=this.groupBytes(g);return n},
 budgetMB(){return window.IS_MOBILE?150:350},
 // is any live (active or visible) object still drawing this group's texture?
 inUse(g){const tk='spr_'+g,game=this.scene&&this.scene.game;if(!game)return false;
  for(const sc of game.scene.scenes){const L=sc.sys&&sc.sys.displayList&&sc.sys.displayList.list;if(!L)continue;
   for(const o of L){if(o.texture&&o.texture.key===tk){if(o.active||o.visible)return true;o.setTexture&&o.setTexture('__DEFAULT')}}}
  return false},
 // keep exactly the need set: request what is missing, release what nothing needs or draws
 syncNeeds(s){if(!this.man||!this.scene)return;const want=this.needGroups(s);this.lastNeed=want;
  this.request([...want].filter(g=>this.man.groups[g]));
  const drop=[];for(const g of Object.keys(this.ready).concat(Object.keys(this.queued))){if(want.has(g)||(this.keep&&this.keep.has(g))||this.pinned.has(g)||drop.includes(g))continue;
   if(!this.ready[g])continue;if(this.inUse(g))continue;drop.push(g)}
  if(drop.length)this.release(drop)},
 needReady(s){return[...this.needGroups(s)].filter(g=>this.man&&this.man.groups[g]).every(g=>this.ready[g])},
 // level-up overlay: preload the offered cards' new sheets while the game is paused, within the memory budget
 preloadOffer(offer,s){s=s||window.WORLD_SCENE;if(!s||!this.man)return;const st={ups:s.ups,ab:s.ab,enemyNeed:s.enemyNeed},cur=this.needGroups(st);
  let used=this.loadedBytes();const cap=this.budgetMB()*1e6*0.95;this.keep=new Set();
  for(const u of offer||[]){if(!u)continue;const ups=Object.assign({},st.ups),ab=Object.assign({},st.ab);if(u.ab)ab[u.ab]=(ab[u.ab]||0)+1;else ups[u.id]=(ups[u.id]||0)+1;
   const add=[...this.needGroups({ups,ab,enemyNeed:st.enemyNeed})].filter(g=>!cur.has(g)&&!this.ready[g]&&!this.queued[g]&&this.man.groups[g]);
   const b=add.reduce((n,g)=>n+this.groupBytes(g),0);if(!add.length)continue;
   if(used+b>cap){if(window.SPR_STATS)SPR_STATS.skippedPreload.push(u.id);continue}
   used+=b;for(const g of add)this.keep.add(g);this.request(add)}},
 // compatibility with build11c callers
 syncElements(){const s=window.WORLD_SCENE;this.keep=null;if(s)this.syncNeeds(s)},
 elementGroups(els){const out=[];for(const el of els){const ids=FX_ELEM[el]||[];for(const id of ids)out.push('fx_'+id)}return out},
 // RGBA-equivalent GPU bytes of every texture currently loaded (Game texture manager, shared).
 texBytes(){const game=this.scene&&this.scene.game||window.GAME,tm=game&&game.textures;if(!tm)return{bytes:0,mb:0,by:[]};
  let n=0,rgba=0;const by=[];const keys=tm.getTextureKeys?tm.getTextureKeys():Object.keys(tm.list||{});
  for(const k of keys){if(k==='__DEFAULT'||k==='__MISSING'||k==='__WHITE')continue;
   const tex=tm.get(k);if(!tex)continue;const srcs=tex.source? (Array.isArray(tex.source)?tex.source:[tex.source]):[];
   for(const src of srcs){const w=src.width||(src.glTexture&&src.glTexture.width)||(src.image&&src.image.width)||0;
    const h=src.height||(src.glTexture&&src.glTexture.height)||(src.image&&src.image.height)||0;
    const cz=!!(src.compressionAlgorithm||this.isCompressedSrc(src));
    const b=cz?w*h:w*h*4;rgba+=w*h*4;if(b){n+=b;by.push({k,w,h,fmt:cz?String(src.compressionAlgorithm||'compressed'):'rgba8',mb:+(b/1e6).toFixed(3)})}}}
  return{bytes:n,mb:+(n/1e6).toFixed(1),rgba8MB:+(rgba/1e6).toFixed(1),by}},
 isCompressedSrc(src){const im=src.image||src.source;return!!(im&&(im.compressed||(im.mipmaps&&im.internalFormat)))},
 play(spr,key,ts=1,ignoreIfPlaying=true,scaleMul=1){const a=this.anim(key);if(!a||!this.ready[a.group])return false;
  if(ignoreIfPlaying&&spr.anims.isPlaying&&spr.anims.currentAnim&&spr.anims.currentAnim.key===key){spr.anims.timeScale=ts;return true}
  spr.anims.timeScale=ts;spr.play(key);spr.setOrigin(a.origin[0],a.origin[1]);spr.setScale(this.k(a.group)*scaleMul);spr.sprKey=key;return true},
 cellGP(key){const a=this.anim(key);return a?[a.cell[0]*0.25,a.cell[1]*0.25]:[0,0]},
 durMs(key){const a=this.anim(key);return a?a.ms.reduce((x,y)=>x+y,0):0},
 impactMs(key){const a=this.anim(key);if(!a||a.impact==null)return 0;let t=0;for(let i=0;i<a.impact;i++)t+=a.ms[i];return t}};
