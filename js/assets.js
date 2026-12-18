/* ============================================================
   РЕЕСТР СПРАЙТОВ
   Все картинки игры. Замена ассета = положить PNG в assets/
   и прописать путь в loadSprite(...).
   ============================================================ */

const SPRITES = {};

function loadSprite(key, src){
  const img = new Image();
  img.src = src;
  SPRITES[key] = img;
  return img;
}

/* ---------- Фоны локаций ---------- */
loadSprite('castle_sky',   'assets/castle_sky.png');
loadSprite('castle_wall',  'assets/castle_wall.png');
loadSprite('castle_floor', 'assets/castle_floor.png');

loadSprite('town_sky',     'assets/town_sky.png');
loadSprite('town_road',    'assets/town_road.png');
loadSprite('town_houses',  'assets/town_houses.png');

loadSprite('field_sky',  'assets/field_sky.png');
loadSprite('field_farm', 'assets/field_farm.png');
loadSprite('field_grass', 'assets/field_grass.png');

/* ---------- Игрок (раскомментируйте, когда появятся PNG) ---------- */
loadSprite('player_idle',   'assets/player_idle.png');
loadSprite('player_run1',   'assets/player_run1.png');
loadSprite('player_run2',   'assets/player_run2.png');
loadSprite('player_run3', 'assets/player_run3.png');
//loadSprite('player_run4', 'assets/player_run4.png');
loadSprite('player_jump',   'assets/player_jump.png');
loadSprite('player_crouch', 'assets/player_crouch.png');

/* ---------- Враги ---------- */
loadSprite('guard',     'assets/guard.png');
loadSprite('archer',    'assets/archer.png');
loadSprite('swordsman', 'assets/swordsman.png');
loadSprite('guard_walk',       'assets/guard_walk.png');
loadSprite('guard_walk2',       'assets/guard_walk2.png');
//loadSprite('archer_shoot2',     'assets/archer_shoot2.png');
//loadSprite('swordsman_attack2', 'assets/swordsman_attack2.png');

/* ---------- Магия ---------- */
// loadSprite('proj_fire',  'assets/proj_fire.png');
// loadSprite('proj_ice',   'assets/proj_ice.png');
// loadSprite('proj_earth', 'assets/proj_earth.png');
// loadSprite('proj_arrow', 'assets/proj_arrow.png');

/* ---------- Платформы ---------- */
// loadSprite('platform', 'assets/platform.png');

/* ---------- Хелперы ---------- */

function spriteReady(key){
  const img = SPRITES[key];
  return img && img.complete && img.naturalWidth > 0;
}

// Нарисовать спрайт с якорем и отражением.
// anchorX/anchorY: 0..1 (0.5/0.5 — центр, 0.5/1 — низ по центру)
function drawSprite(key, x, y, w, h, opts){
  if(!spriteReady(key)) return false;
  opts = opts || {};
  const ax = opts.anchorX ?? 0.5;
  const ay = opts.anchorY ?? 0.5;
  const flip = !!opts.flip;
  const alpha = opts.alpha ?? 1;
  const img = SPRITES[key];

  ctx.save();
  ctx.globalAlpha *= alpha;
  if(flip){
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, -w * ax, -h * ay, w, h);
  } else {
    ctx.drawImage(img, x - w * ax, y - h * ay, w, h);
  }
  ctx.restore();
  return true;
}

// Тайлящийся слой фона с параллаксом
function drawParallax(key, camX, factor){
  if(!spriteReady(key)) return;
  const img = SPRITES[key];
  const period = img.naturalWidth;
  const off = -((camX * factor) % period);
  for(let bx = off - period; bx < W + period; bx += period){
    ctx.drawImage(img, bx, 0, period, H);
  }
}