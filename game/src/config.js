// Base res 1024x576 (FIT + CENTER_BOTH, pixelArt, roundPixels). Paths relative to game/index.html.
window.BASE = { w:1024, h:576 };
window.MENU_DIR = '../assets/menu/';
// Menu pieces from the art director (assets/menu/). Missing files => fallback to full mockups below.
window.MENU_PIECES = { background:'background.png', logo:'logo.png', orc_rock:'orc_on_rock.png', panel:'panel.png', panel_options:'panel_options.png', background_options:'background_options.png', logo_options:'logo_options.png', orc_options:'orc_options.png',
  cursor:'cursor_skull.png', cursor_options:'cursor_skull_options.png', slider_track:'slider_track.png', slider_fill:'slider_fill.png', slider_handle:'slider_handle.png',
  buttons:{ png:'buttons.png', json:'buttons.json' }, layout:'layout.json', palette:'palette.json' };
// Atlas frame suffixes + layout.json key names (map here if the art director renames anything)
window.FRAME = { normal:'_normal', hover:'_hover' };
window.LAYOUT_KEYS = { background:'background', logo:'logo', orc_rock:'orc_on_rock', panel:'panel', panel_options:'panel_options', background_options:'background_options', logo_options:'logo_options', orc_options:'orc_options', cursor:'cursor_skull', cursor_options:'cursor_skull_options',
  button:id=>'button_'+id, track:{music:'slider_track',sfx:'slider_track_sfx'}, handle:{music:'slider_handle',sfx:'slider_handle_sfx'}, fillInner:'slider_fill_inner' };
window.SLIDER = { trackW:240, fillH:39, handleW:39, handleMin:13, handleMax:199.5, redEnd:31, capEnd:219 };  // handleMax 199.5: skull centre (219) sits at the end of the red channel; right edge 238.5 stays inside the cap's outer edge (240)
// All relative to the track's x. slider_fill.png red runs cols 21..218 (frame is opaque, no transparent pad).
// Handle left edge moves handleMin..handleMax. Skull body is opaque at handle cols 8..31 on the bar rows,
// so fill crop = handle.x - track.x + redEnd: red ends under the skull's right body edge (col 30), full (219) at 100.
// At value 0 the fill is hidden (any red there would sit under the skull anyway).
window.MENU_CURSOR_X = 60;  // main-menu skull x override (Options BACK skull stays at layout.json x)  // innerX/innerW overridden by layout.json slider_fill_inner if present
window.ORC_BOB_OPTIONS = 0;  // bob px on Options
window.ORC_BOB = { px:0, ms:1400 };  // idle bob for orc_on_rock (set px:0 to disable)
window.MENU_FALLBACK = { main:'../main_menu.jpg', options:'../options_menu.png' };
// Fallback layout (1024x576 space) matching the buttons/sliders baked into the mockups. layout.json overrides keys.
window.DEFAULT_LAYOUT = {
  buttons:{ new_game:{x:56,y:250,w:224,h:40}, continue:{x:56,y:296,w:224,h:40}, options:{x:56,y:342,w:224,h:40}, quit:{x:56,y:388,w:224,h:40} },
  sliders:{ music:{x:177,y:255,w:208,h:24}, sfx:{x:177,y:315,w:208,h:24} },
  back:{x:66,y:374,w:136,h:36} };

// ===================== OPEN WORLD (placeholders; all tuning here) =====================
// Orientation: desktop/landscape = 1024x576 FIT. Phones in portrait = 576x1024 base, EXPAND (fills 9:19.5) + safe-area insets.
// Force with ?orient=portrait|landscape. Portrait menu positions: assets/menu/layout_portrait.json (fallback: landscape layout.json).
window.PORTRAIT = { base:{w:576,h:1024}, layout:'layout_portrait.json', margin:28, orcTuck:44 };  // menu safe margin + how far the orc's faded rock tucks behind the panel
// Rage: sprite NOT approved yet -> neutral placeholder. Drop real art in by setting files (spritesheets) - keys stay the same.
window.RAGE = { keys:{ idle:'rage_idle', walk:'rage_walk', attack:'rage_attack', hit:'rage_hit', death:'rage_death', portrait:'rage_portrait' },
  files:{ idle:null, walk:null, attack:null, hit:null, death:null, portrait:null }, frameW:48, frameH:64, anchorY:0.9,
  hp:220, speed:190, dashSpeed:760, dashMs:160, dashCooldownMs:1200, invulnMs:450, pickupRadius:100, magnetSpeed:520, collectRadius:22 };
window.WORLD = { chunk:512, tile:64, chunkPad:1, propsPerChunk:7, camLerp:0.12, spawnMargin:90, despawnDist:1600 };
// Enemies (build10: painted sheets from review/enemies_v2 via sprites.js; size/color = fallback placeholder until a sheet is loaded).
// unlockWave = first wave it can appear, weight = spawn odds. res = element multipliers (0 = immune): burn, freeze, chill, fire (damage), shock (Thermal Shock bonus).
// big = elite-type (30% slow cap, freeze x0.5, Headtaker bonus). ranged/support/throw/ring/trail/burst/split = behaviours in world.js.
window.ENEMIES = {
  skeleton:{ hp:20, speed:68, dmg:6,  xp:1, size:[26,40], color:0xd8d0b8, unlockWave:1, weight:5 },
  ghoul:   { hp:34, speed:54, dmg:9,  xp:2, size:[30,40], color:0x6f8f4a, unlockWave:2, weight:3 },
  wolf:    { hp:16, speed:120,dmg:5,  xp:1, size:[42,26], color:0x5c5c66, unlockWave:3, weight:3 },
  ember_imp:{ hp:14, speed:104,dmg:5, xp:1, size:[24,30], color:0xd8602a, unlockWave:4, weight:3, res:{burn:0,freeze:1.5}, burst:{r:44,dmg:5} },
  demon:   { hp:120,speed:46, dmg:18, xp:6, size:[50,58], color:0x9a1e1e, unlockWave:5, weight:1, big:true },
  skeleton_archer:{ hp:22, speed:60, dmg:7, xp:2, size:[26,40], color:0xc8c0a8, unlockWave:5, weight:2, ranged:{keep:220,cdMs:2400,speed:300,range:420} },
  frost_wraith:{ hp:30, speed:92, dmg:7, xp:2, size:[30,44], color:0x9fd8ff, unlockWave:6, weight:2, res:{freeze:0,chill:.5,fire:1.25}, touchChill:{slow:.15,ms:1500} },
  bone_shaman:{ hp:40, speed:50, dmg:6, xp:3, size:[28,44], color:0xb8a888, unlockWave:7, weight:1, support:{keep:160,cdMs:5000,r:200,barrier:30,max:4,ms:8000} },
  magma_brute:{ hp:170,speed:40, dmg:20, xp:7, size:[56,64], color:0x8a3010, unlockWave:8, weight:1, big:true, res:{burn:0,shock:1.5}, trail:{everyMs:900,r:22,ms:1600,dmg:4} },
  frost_troll:{ hp:280,speed:36, dmg:24, xp:10,size:[60,70], color:0x7fa8c8, unlockWave:10,weight:.6, big:true, chillCap:.3, res:{freeze:0,fire:1.25}, throw:{cdMs:3600,min:120,max:320,speed:260,dmg:12}, split:{n:3,dmg:8} },
  demon_lord:{ hp:2600,speed:42, dmg:30, xp:60,size:[96,140],color:0x6a0a0a, boss:true, unlockWave:999, weight:0, big:true, res:{burn:.5,freeze:.5}, ring:{cdMs:4500,r:150,dmg:26} } };
window.BOSS = { everyWaves:10, hpMulPerBoss:1.6 };   // demon_lord spawns at the start of wave 10, 20, ...
window.WAVES = { durationS:20, baseCount:8, countPerWave:5, burst:3, hpMulPerWave:0.15, speedMulPerWave:0.04, maxSpeedMul:1.8, maxAlive:240, contactCdMs:500 };
window.ATTACK = { range:150, cooldownMs:420, damage:12, flashMs:70, knockback:70, slashMs:140 };
// Abilities fire automatically on cooldown (Brotato-style); tap the slot on mobile / press key on desktop to fire early when ready.
// All abilities are fully automatic on cooldown (Brotato-style). No keys, no tap-to-fire.
window.CD_SWEEP = { frames:36, alpha:0.65, clockwise:true };
window.ABILITIES = { Q:{ id:'cleave', icon:'icon_axe_cleave', auto:true, cooldownMs:5000, radius:130, damage:28 },
  W:{ id:'locked', icon:'icon_whirlwind' }, E:{ id:'locked', icon:'icon_war_stomp' }, R:{ id:'locked', icon:'icon_rage_roar' } };
window.XP = { base:5, growth:1.35, gemValue:1 };
window.DMG_NUM = { ms:650, rise:26, scale:2, above:26, spreadX:10, spreadY:4, staggerMs:55, windowMs:450, pad:8, gap:4, margin:6, rows:6, retries:8 };   // build13: layout pass in Game.placeNum (no overlaps)
// HUD layouts (game px). Portrait anchors are inside safe-area insets; abilities + pause sit in thumb reach.
window.HUD = {
  landscape:{ portrait:{x:12,y:10}, hp:{x:84,y:14,w:220,h:20}, xp:{x:84,y:38,w:220,h:8}, wave:{right:150,y:12}, timer:{right:84,y:12}, pause:{right:10,y:8},
              slots:{cx:0.5,bottom:14,size:64,gap:10} },
  portrait: { portrait:{x:12,y:12}, hp:{x:84,y:16,w:220,h:20}, xp:{x:84,y:40,w:220,h:8}, wave:{right:150,y:14}, timer:{right:84,y:14}, pause:{right:14,bottom:20},
              slots:{left:14,bottom:20,size:72,gap:10} } };
// Touch: floating joystick (landscape: anywhere not on UI; portrait: lower third only). minTap = 44 CSS px at phone scale (~0.68).
window.TOUCH = { minTap:66, joyRadius:52, deadzone:0.15, portraitZoneFrom:2/3 };
// Mood hooks (later): sprite vignette/lighting overlay + sprite ember layer. Set file to real art; enabled toggles.
window.MOOD = { vignette:{ enabled:true, key:'fx_vignette', file:'../assets/ui/fx_vignette.png', alpha:0.45, tint:null },
  embers:{ enabled:true, key:'fx_ember', file:'../assets/ui/fx_ember_strip.png', frame:8, perSec:10, lifeMs:[1800,3200], rise:[30,70], alpha:0.55 } };
window.DEBUG = { god:false, timeScale:1 };
window.ASSETS = { ground:{ file:null, tile:64 } };
// HD UI set (assets/ui/ui_hd.json + hud_portrait_rage): display size in layout px. Files: <name>_hd.png (4x) / <name>_hd2.png (2x pre-shrunk).
window.UI_HD={"hud_frame":[83,71],"orc_on_rock_portrait":[540,448],"hp_bar_frame":[220,20],"hp_fill":[220,20],"xp_bar_frame":[220,8],"xp_fill":[220,8],"ability_slot":[72,72],"pause_button":[66,66],"panel_pause":[416,315],"button_home":[84,32],"button_home_hover":[84,32],"joy_base":[128,128],"joy_knob":[60,60],"icon_axe_cleave":[56,56],"icon_whirlwind":[56,56],"icon_war_stomp":[56,56],"icon_rage_roar":[56,56],"icon_frost_cleave":[56,56],"icon_flame_cleave":[56,56],"icon_frost_whirlwind":[56,56],"icon_fire_whirlwind":[56,56],"icon_frost_stomp":[56,56],"icon_fire_stomp":[56,56],"icon_frost_roar":[56,56],"icon_inferno_roar":[56,56],"icon_s_frost_axe":[30,30],"icon_s_flame_axe":[30,30],"icon_s_ice_shards":[30,30],"icon_s_ice_nova":[30,30],"icon_s_shatter":[30,30],"icon_s_wildfire":[30,30],"icon_s_scorched_earth":[30,30],"icon_s_blazing_heart":[30,30],"chip_wave":[120,28],"chip_timer":[62,28],"hud_portrait_rage":[50,52],"bracket_corner":[50,50.5],"bracket_side":[34,46.75],"bracket_bottom":[88,33.75],"label_music":[96,32],"label_sfx":[96,32],"label_back":[84,32],"label_back_hover":[84,32],"label_home":[84,32],"label_home_hover":[84,32]};
// Painted HD iron brackets laid over the menu/options panels (centre x,y in panel px). Covers the old flat pixel plates.
window.BRACKETS={panel:[["corner",25,49.5],["corner",256,49],["corner",25,296],["corner",256,295.5],["side",18.5,159],["side",264.5,155],["bottom",138,304.5]],
 panel_options:[["corner",26,56],["corner",389,56.5],["corner",26,280.5],["corner",388.5,282],["side",20,170.5],["side",396,170.5],["bottom",194,289.5]]};

// bump when art in ../assets/ui changes so browsers/CDNs refetch (appended as ?v=)
window.ASSET_V='20261205-build13';
