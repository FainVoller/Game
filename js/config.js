const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

const GRAVITY = 0.75;
const MOVE_SPEED = 4.2;
const JUMP_FORCE = -14.2;
const ELEMENTS = [
  { name: 'Огонь', color: '#ff6a1a', glow: '#ff3300' },
  { name: 'Молния', color: '#8fd4ff', glow: '#2a9dff' },
  { name: 'Лёд', color: '#9ff0ff', glow: '#39c6ff' },
  { name: 'Земля', color: '#c9a05a', glow: '#8a6a2a' }
];

let state = 'menu';
let level = 0;
let score = 0;
let lives = 3;
let particles = [];
let projectiles = [];
let enemies = [];
let platforms = [];
let hazards = [];
let pickups = [];
let goal = null;
let camX = 0;
let levelWidth = 2000;
let player = null;
let gameTime = 0;
let paused = false;

/* ---------- АНИМАЦИИ ИГРОКА ---------- */
const PLAYER_ANIMS = {
  idle:   ['player_idle'],
  run:    ['player_run1', 'player_run2','player_run3'],          // добавьте 'player_run3' и т.д.
  jump:   ['player_jump'],
  crouch: ['player_crouch'],
  attack: ['player_attack']                        // если появится кадр удара
};

// Скорость анимации (кадров игры на один кадр спрайта)
const PLAYER_ANIM_SPEED = {
  run: 4
};

/* ---------- АНИМАЦИИ ВРАГОВ ---------- */

const ENEMY_ANIMS = {
  slime: {
    idle:  ['guard'],
    walk:  ['guard','guard_walk','guard_walk2'],                      // добавьте 'guard_walk2', 'guard_walk3'
    shoot: ['guard']                       // у guard нет стрельбы, но пусть будет
  },
  shooter: {
    idle:  ['archer'],
    walk:  ['archer'],
    shoot: ['archer']                      // добавьте 'archer_shoot2'
  },
  boss: {
    idle:  ['swordsman'],
    walk:  ['swordsman'],
    attack:['swordsman']                   // добавьте 'swordsman_attack2'
  }
};

const ENEMY_ANIM_SPEED = {
  walk: 8,
  shoot: 6,
  attack: 4
};

/* ---------- ЦВЕТА ДЛЯ ОТРИСОВКИ (менять здесь) ---------- */
const SPRITE_SCALE = 1.6;
const ENEMY_SPRITE_SCALE = 1.9;

const COLORS = {
  platformBase: '#2a2350',
  platformTop: '#7a6ad0',
  platformEdge: 'rgba(255,255,255,.15)',
  platformTex: 'rgba(0,0,0,.2)',
  spike: '#ff2a4a',
  spikeGlow: '#ff0000',
  portal: 'rgba(74,240,255,',
  portalStroke: '#8fffff',
  portalRune: '#c9ffff'
};

/* ============================================================
   УРОВНИ
   ============================================================ */
const LEVELS = [
  /* ================= ЛОКАЦИЯ 1: ЗАМОК ================= */
  // ---- 1-1 ----
  {
    width: 10400,
    bg: ['#160e2c', '#5e2a58', '#e8885a'],
    platforms: [
      { x: 0, y: 480, w: 900, h: 60 },
      { x: 950, y: 450, w: 600, h: 30 },
      { x: 1600, y: 410, w: 600, h: 30 },
      { x: 2250, y: 470, w: 900, h: 60 },
      { x: 3200, y: 430, w: 600, h: 30 },
      { x: 3850, y: 380, w: 600, h: 30 },
      { x: 4500, y: 460, w: 1100, h: 60 },
      { x: 5650, y: 420, w: 600, h: 30 },
      { x: 6300, y: 360, w: 600, h: 30 },
      { x: 6950, y: 450, w: 1050, h: 60 },
      { x: 8050, y: 420, w: 600, h: 30 },
      { x: 8700, y: 460, w: 1100, h: 60 },
      { x: 3000, y: 330, w: 220, h: 24 },
      { x: 5200, y: 320, w: 220, h: 24 },
      { x: 7800, y: 310, w: 220, h: 24 },
    ],
    hazards: [
      { x: 900, y: 510, w: 50, h: 30 },
      { x: 3150, y: 510, w: 50, h: 30 },
      { x: 5600, y: 510, w: 50, h: 30 },
      { x: 8000, y: 510, w: 50, h: 30 },
    ],
    enemies: [
      { x: 700, y: 420, type: 'slime', hp: 3 },
      { x: 1600, y: 390, type: 'slime', hp: 3 },
      { x: 2300, y: 350, type: 'shooter', hp: 4 },
      { x: 3000, y: 410, type: 'slime', hp: 3 },
      { x: 4000, y: 370, type: 'slime', hp: 4 },
      { x: 4600, y: 320, type: 'shooter', hp: 4 },
      { x: 5200, y: 400, type: 'slime', hp: 4 },
      { x: 5700, y: 400, type: 'slime', hp: 4 },
      { x: 6500, y: 360, type: 'shooter', hp: 5 },
      { x: 7100, y: 300, type: 'slime', hp: 4 },
      { x: 7800, y: 390, type: 'slime', hp: 5 },
      { x: 8300, y: 390, type: 'shooter', hp: 5 },
      { x: 9000, y: 360, type: 'slime', hp: 5 },
      { x: 9600, y: 400, type: 'slime', hp: 5 },
    ],
    pickups: [
      { x: 1600, y: 380, type: 'heal' },
      { x: 3200, y: 300, type: 'mana' },
      { x: 5200, y: 290, type: 'mana' },
      { x: 7900, y: 280, type: 'heal' },
      { x: 9700, y: 380, type: 'mana' },
    ],
    goal: { x: 10200, y: 370, w: 50, h: 90 }
  },
  // ---- 1-2 ----
  {
    width: 11200,
    bg: ['#160e2c', '#5e2a58', '#e8885a'],
    platforms: [
      { x: 0, y: 480, w: 950, h: 60 },
      { x: 1000, y: 450, w: 600, h: 30 },
      { x: 1650, y: 410, w: 600, h: 30 },
      { x: 2300, y: 470, w: 900, h: 60 },
      { x: 3250, y: 430, w: 600, h: 30 },
      { x: 3900, y: 380, w: 600, h: 30 },
      { x: 4550, y: 460, w: 1100, h: 60 },
      { x: 5700, y: 420, w: 600, h: 30 },
      { x: 6350, y: 360, w: 600, h: 30 },
      { x: 7000, y: 450, w: 1050, h: 60 },
      { x: 8100, y: 420, w: 600, h: 30 },
      { x: 8750, y: 460, w: 1100, h: 60 },
      { x: 3000, y: 330, w: 220, h: 24 },
      { x: 5300, y: 320, w: 220, h: 24 },
      { x: 7900, y: 310, w: 220, h: 24 },
    ],
    hazards: [
      { x: 950, y: 510, w: 50, h: 30 },
      { x: 3200, y: 510, w: 50, h: 30 },
      { x: 5650, y: 510, w: 50, h: 30 },
      { x: 8050, y: 510, w: 50, h: 30 },
    ],
    enemies: [
      { x: 600, y: 420, type: 'slime', hp: 4 },
      { x: 1500, y: 380, type: 'slime', hp: 4 },
      { x: 2200, y: 340, type: 'shooter', hp: 5 },
      { x: 2900, y: 400, type: 'slime', hp: 4 },
      { x: 4000, y: 360, type: 'slime', hp: 5 },
      { x: 4700, y: 300, type: 'shooter', hp: 5 },
      { x: 5350, y: 380, type: 'slime', hp: 5 },
      { x: 5900, y: 380, type: 'slime', hp: 5 },
      { x: 6500, y: 340, type: 'shooter', hp: 6 },
      { x: 7200, y: 280, type: 'slime', hp: 5 },
      { x: 7900, y: 390, type: 'slime', hp: 6 },
      { x: 8400, y: 390, type: 'shooter', hp: 6 },
      { x: 9100, y: 340, type: 'slime', hp: 6 },
      { x: 9700, y: 390, type: 'shooter', hp: 6 },
      { x: 10300, y: 390, type: 'slime', hp: 6 },
      { x: 10900, y: 340, type: 'slime', hp: 6 },
    ],
    pickups: [
      { x: 1600, y: 370, type: 'heal' },
      { x: 3300, y: 290, type: 'mana' },
      { x: 5500, y: 270, type: 'mana' },
      { x: 8100, y: 280, type: 'heal' },
      { x: 9800, y: 380, type: 'mana' },
    ],
    goal: { x: 11000, y: 350, w: 50, h: 100 }
  },
  // ---- 1-3 (босс замка) ----
  {
    width: 12000,
    bg: ['#160e2c', '#5e2a58', '#e8885a'],
    platforms: [
      { x: 0, y: 480, w: 900, h: 60 },
      { x: 950, y: 450, w: 600, h: 30 },
      { x: 1600, y: 410, w: 600, h: 30 },
      { x: 2250, y: 470, w: 900, h: 60 },
      { x: 3200, y: 430, w: 600, h: 30 },
      { x: 3850, y: 380, w: 600, h: 30 },
      { x: 4500, y: 460, w: 1100, h: 60 },
      { x: 5650, y: 420, w: 600, h: 30 },
      { x: 6300, y: 360, w: 600, h: 30 },
      { x: 6950, y: 450, w: 1050, h: 60 },
      { x: 8050, y: 420, w: 600, h: 30 },
      { x: 8700, y: 450, w: 1600, h: 70 },   // арена босса
      { x: 3000, y: 330, w: 220, h: 24 },
      { x: 5200, y: 320, w: 220, h: 24 },
      { x: 7800, y: 310, w: 220, h: 24 },
    ],
    hazards: [
      { x: 900, y: 510, w: 50, h: 30 },
      { x: 3150, y: 510, w: 50, h: 30 },
      { x: 5600, y: 510, w: 50, h: 30 },
      { x: 8000, y: 510, w: 50, h: 30 },
    ],
    enemies: [
      { x: 600, y: 420, type: 'slime', hp: 5 },
      { x: 1600, y: 380, type: 'slime', hp: 5 },
      { x: 2300, y: 330, type: 'shooter', hp: 6 },
      { x: 3000, y: 400, type: 'slime', hp: 5 },
      { x: 4300, y: 360, type: 'slime', hp: 6 },
      { x: 5000, y: 300, type: 'shooter', hp: 6 },
      { x: 5700, y: 380, type: 'slime', hp: 6 },
      { x: 6300, y: 380, type: 'slime', hp: 6 },
      { x: 7000, y: 340, type: 'shooter', hp: 7 },
      { x: 7700, y: 280, type: 'slime', hp: 6 },
      { x: 8400, y: 390, type: 'slime', hp: 7 },
      { x: 9000, y: 390, type: 'shooter', hp: 7 },
      { x: 9700, y: 340, type: 'slime', hp: 7 },
      { x: 10400, y: 390, type: 'shooter', hp: 7 },
      { x: 11500, y: 380, type: 'boss', hp: 80 },   // БОСС
    ],
    pickups: [
      { x: 1600, y: 370, type: 'heal' },
      { x: 3400, y: 290, type: 'mana' },
      { x: 6000, y: 270, type: 'mana' },
      { x: 8800, y: 280, type: 'heal' },
      { x: 10500, y: 400, type: 'heal' },
    ],
    goal: { x: 11750, y: 350, w: 50, h: 100 }
  },

  /* ================= ЛОКАЦИЯ 2: ГОРОД ================= */
  // ---- 2-1 ----
  {
    width: 11200,
    bg: ['#1a1124', '#6a2f42', '#f09a5e'],
    platforms: [
      { x: 0, y: 480, w: 950, h: 60 },
      { x: 1000, y: 450, w: 600, h: 30 },
      { x: 1650, y: 410, w: 600, h: 30 },
      { x: 2300, y: 470, w: 900, h: 60 },
      { x: 3250, y: 430, w: 600, h: 30 },
      { x: 3900, y: 380, w: 600, h: 30 },
      { x: 4550, y: 460, w: 1100, h: 60 },
      { x: 5700, y: 420, w: 600, h: 30 },
      { x: 6350, y: 360, w: 600, h: 30 },
      { x: 7000, y: 450, w: 1050, h: 60 },
      { x: 8100, y: 420, w: 600, h: 30 },
      { x: 8750, y: 460, w: 1100, h: 60 },
      { x: 3000, y: 330, w: 220, h: 24 },
      { x: 5300, y: 320, w: 220, h: 24 },
      { x: 7900, y: 310, w: 220, h: 24 },
    ],
    hazards: [
      { x: 950, y: 510, w: 50, h: 30 },
      { x: 3200, y: 510, w: 50, h: 30 },
      { x: 5650, y: 510, w: 50, h: 30 },
      { x: 8050, y: 510, w: 50, h: 30 },
    ],
    enemies: [
      { x: 600, y: 420, type: 'slime', hp: 4 },
      { x: 1500, y: 380, type: 'slime', hp: 4 },
      { x: 2200, y: 340, type: 'shooter', hp: 5 },
      { x: 2900, y: 400, type: 'slime', hp: 4 },
      { x: 4000, y: 360, type: 'slime', hp: 5 },
      { x: 4700, y: 300, type: 'shooter', hp: 5 },
      { x: 5350, y: 380, type: 'slime', hp: 5 },
      { x: 5900, y: 380, type: 'slime', hp: 5 },
      { x: 6500, y: 340, type: 'shooter', hp: 6 },
      { x: 7200, y: 280, type: 'slime', hp: 5 },
      { x: 7900, y: 390, type: 'slime', hp: 6 },
      { x: 8400, y: 390, type: 'shooter', hp: 6 },
      { x: 9100, y: 340, type: 'slime', hp: 6 },
      { x: 9700, y: 390, type: 'shooter', hp: 6 },
      { x: 10300, y: 390, type: 'slime', hp: 6 },
      { x: 10900, y: 340, type: 'slime', hp: 6 },
    ],
    pickups: [
      { x: 1600, y: 370, type: 'heal' },
      { x: 3300, y: 290, type: 'mana' },
      { x: 5500, y: 270, type: 'mana' },
      { x: 8100, y: 280, type: 'heal' },
      { x: 9800, y: 380, type: 'mana' },
    ],
    goal: { x: 11000, y: 350, w: 50, h: 100 }
  },
  // ---- 2-2 ----
  {
    width: 12400,
    bg: ['#1a1124', '#6a2f42', '#f09a5e'],
    platforms: [
      { x: 0, y: 480, w: 900, h: 60 },
      { x: 950, y: 450, w: 600, h: 30 },
      { x: 1600, y: 410, w: 600, h: 30 },
      { x: 2250, y: 470, w: 900, h: 60 },
      { x: 3200, y: 430, w: 600, h: 30 },
      { x: 3850, y: 380, w: 600, h: 30 },
      { x: 4500, y: 460, w: 1100, h: 60 },
      { x: 5650, y: 420, w: 600, h: 30 },
      { x: 6300, y: 360, w: 600, h: 30 },
      { x: 6950, y: 450, w: 1050, h: 60 },
      { x: 8050, y: 420, w: 600, h: 30 },
      { x: 8700, y: 450, w: 1100, h: 60 },
      { x: 9850, y: 420, w: 600, h: 30 },
      { x: 3000, y: 330, w: 220, h: 24 },
      { x: 5200, y: 320, w: 220, h: 24 },
      { x: 7800, y: 310, w: 220, h: 24 },
      { x: 9600, y: 310, w: 220, h: 24 },
    ],
    hazards: [
      { x: 900, y: 510, w: 50, h: 30 },
      { x: 3150, y: 510, w: 50, h: 30 },
      { x: 5600, y: 510, w: 50, h: 30 },
      { x: 8000, y: 510, w: 50, h: 30 },
      { x: 9550, y: 510, w: 50, h: 30 },
    ],
    enemies: [
      { x: 600, y: 420, type: 'slime', hp: 5 },
      { x: 1600, y: 380, type: 'slime', hp: 5 },
      { x: 2300, y: 330, type: 'shooter', hp: 6 },
      { x: 3000, y: 400, type: 'slime', hp: 5 },
      { x: 4300, y: 360, type: 'slime', hp: 6 },
      { x: 5000, y: 300, type: 'shooter', hp: 6 },
      { x: 5700, y: 380, type: 'slime', hp: 6 },
      { x: 6300, y: 380, type: 'slime', hp: 6 },
      { x: 7000, y: 340, type: 'shooter', hp: 7 },
      { x: 7700, y: 280, type: 'slime', hp: 6 },
      { x: 8400, y: 390, type: 'slime', hp: 7 },
      { x: 9000, y: 390, type: 'shooter', hp: 7 },
      { x: 9700, y: 340, type: 'slime', hp: 7 },
      { x: 10400, y: 390, type: 'shooter', hp: 7 },
      { x: 11100, y: 390, type: 'slime', hp: 7 },
      { x: 11700, y: 340, type: 'shooter', hp: 8 },
      { x: 12100, y: 390, type: 'slime', hp: 8 },
    ],
    pickups: [
      { x: 1600, y: 370, type: 'heal' },
      { x: 3400, y: 290, type: 'mana' },
      { x: 6000, y: 270, type: 'mana' },
      { x: 8800, y: 280, type: 'heal' },
      { x: 10600, y: 380, type: 'mana' },
    ],
    goal: { x: 12200, y: 350, w: 50, h: 100 }
  },
  // ---- 2-3 (босс города) ----
  {
    width: 13200,
    bg: ['#1a1124', '#6a2f42', '#f09a5e'],
    platforms: [
      { x: 0, y: 480, w: 900, h: 60 },
      { x: 950, y: 450, w: 600, h: 30 },
      { x: 1600, y: 410, w: 600, h: 30 },
      { x: 2250, y: 470, w: 900, h: 60 },
      { x: 3200, y: 430, w: 600, h: 30 },
      { x: 3850, y: 380, w: 600, h: 30 },
      { x: 4500, y: 460, w: 1100, h: 60 },
      { x: 5650, y: 420, w: 600, h: 30 },
      { x: 6300, y: 360, w: 600, h: 30 },
      { x: 6950, y: 450, w: 1050, h: 60 },
      { x: 8050, y: 420, w: 600, h: 30 },
      { x: 8700, y: 450, w: 1900, h: 70 },   // арена босса
      { x: 3000, y: 330, w: 220, h: 24 },
      { x: 5200, y: 320, w: 220, h: 24 },
      { x: 7800, y: 310, w: 220, h: 24 },
    ],
    hazards: [
      { x: 900, y: 510, w: 50, h: 30 },
      { x: 3150, y: 510, w: 50, h: 30 },
      { x: 5600, y: 510, w: 50, h: 30 },
      { x: 8000, y: 510, w: 50, h: 30 },
    ],
    enemies: [
      { x: 600, y: 420, type: 'slime', hp: 6 },
      { x: 1600, y: 380, type: 'slime', hp: 6 },
      { x: 2300, y: 330, type: 'shooter', hp: 7 },
      { x: 3000, y: 400, type: 'slime', hp: 6 },
      { x: 4300, y: 360, type: 'slime', hp: 7 },
      { x: 5000, y: 300, type: 'shooter', hp: 7 },
      { x: 5700, y: 380, type: 'slime', hp: 7 },
      { x: 6300, y: 380, type: 'slime', hp: 7 },
      { x: 7000, y: 340, type: 'shooter', hp: 8 },
      { x: 7700, y: 280, type: 'slime', hp: 7 },
      { x: 8400, y: 390, type: 'slime', hp: 8 },
      { x: 9000, y: 390, type: 'shooter', hp: 8 },
      { x: 9700, y: 340, type: 'slime', hp: 8 },
      { x: 10400, y: 390, type: 'shooter', hp: 8 },
      { x: 11100, y: 390, type: 'slime', hp: 8 },
      { x: 12000, y: 390, type: 'shooter', hp: 9 },
      { x: 12600, y: 380, type: 'boss', hp: 140 },   // БОСС
    ],
    pickups: [
      { x: 1600, y: 370, type: 'heal' },
      { x: 3400, y: 290, type: 'mana' },
      { x: 6000, y: 270, type: 'mana' },
      { x: 8800, y: 280, type: 'heal' },
      { x: 10600, y: 380, type: 'mana' },
      { x: 11700, y: 400, type: 'heal' },
    ],
    goal: { x: 12950, y: 350, w: 50, h: 100 }
  },

  /* ================= ЛОКАЦИЯ 3: ПОЛЕ ================= */
  // ---- 3-1 ----
  {
    width: 12400,
    bg: ['#2a2350', '#a85a48', '#ffc070'],
    platforms: [
      { x: 0, y: 480, w: 900, h: 60 },
      { x: 950, y: 450, w: 600, h: 30 },
      { x: 1600, y: 410, w: 600, h: 30 },
      { x: 2250, y: 470, w: 900, h: 60 },
      { x: 3200, y: 430, w: 600, h: 30 },
      { x: 3850, y: 380, w: 600, h: 30 },
      { x: 4500, y: 460, w: 1100, h: 60 },
      { x: 5650, y: 420, w: 600, h: 30 },
      { x: 6300, y: 360, w: 600, h: 30 },
      { x: 6950, y: 450, w: 1050, h: 60 },
      { x: 8050, y: 420, w: 600, h: 30 },
      { x: 8700, y: 450, w: 1100, h: 60 },
      { x: 9850, y: 420, w: 600, h: 30 },
      { x: 3000, y: 330, w: 220, h: 24 },
      { x: 5200, y: 320, w: 220, h: 24 },
      { x: 7800, y: 310, w: 220, h: 24 },
      { x: 9600, y: 310, w: 220, h: 24 },
    ],
    hazards: [
      { x: 900, y: 510, w: 50, h: 30 },
      { x: 3150, y: 510, w: 50, h: 30 },
      { x: 5600, y: 510, w: 50, h: 30 },
      { x: 8000, y: 510, w: 50, h: 30 },
      { x: 9550, y: 510, w: 50, h: 30 },
    ],
    enemies: [
      { x: 600, y: 420, type: 'slime', hp: 5 },
      { x: 1600, y: 380, type: 'slime', hp: 5 },
      { x: 2300, y: 330, type: 'shooter', hp: 6 },
      { x: 3000, y: 400, type: 'slime', hp: 5 },
      { x: 4300, y: 360, type: 'slime', hp: 6 },
      { x: 5000, y: 300, type: 'shooter', hp: 6 },
      { x: 5700, y: 380, type: 'slime', hp: 6 },
      { x: 6300, y: 380, type: 'slime', hp: 6 },
      { x: 7000, y: 340, type: 'shooter', hp: 7 },
      { x: 7700, y: 280, type: 'slime', hp: 6 },
      { x: 8400, y: 390, type: 'slime', hp: 7 },
      { x: 9000, y: 390, type: 'shooter', hp: 7 },
      { x: 9700, y: 340, type: 'slime', hp: 7 },
      { x: 10400, y: 390, type: 'shooter', hp: 7 },
      { x: 11100, y: 390, type: 'slime', hp: 7 },
      { x: 11700, y: 340, type: 'shooter', hp: 8 },
      { x: 12100, y: 390, type: 'slime', hp: 8 },
    ],
    pickups: [
      { x: 1600, y: 370, type: 'heal' },
      { x: 3400, y: 290, type: 'mana' },
      { x: 6000, y: 270, type: 'mana' },
      { x: 8800, y: 280, type: 'heal' },
      { x: 10600, y: 380, type: 'mana' },
    ],
    goal: { x: 12200, y: 350, w: 50, h: 100 }
  },
  // ---- 3-2 ----
  {
    width: 13200,
    bg: ['#2a2350', '#a85a48', '#ffc070'],
    platforms: [
      { x: 0, y: 480, w: 900, h: 60 },
      { x: 950, y: 450, w: 600, h: 30 },
      { x: 1600, y: 410, w: 600, h: 30 },
      { x: 2250, y: 470, w: 900, h: 60 },
      { x: 3200, y: 430, w: 600, h: 30 },
      { x: 3850, y: 380, w: 600, h: 30 },
      { x: 4500, y: 460, w: 1100, h: 60 },
      { x: 5650, y: 420, w: 600, h: 30 },
      { x: 6300, y: 360, w: 600, h: 30 },
      { x: 6950, y: 450, w: 1050, h: 60 },
      { x: 8050, y: 420, w: 600, h: 30 },
      { x: 8700, y: 450, w: 1100, h: 60 },
      { x: 9850, y: 420, w: 600, h: 30 },
      { x: 10500, y: 460, w: 900, h: 60 },
      { x: 3000, y: 330, w: 220, h: 24 },
      { x: 5200, y: 320, w: 220, h: 24 },
      { x: 7800, y: 310, w: 220, h: 24 },
      { x: 10200, y: 310, w: 220, h: 24 },
    ],
    hazards: [
      { x: 900, y: 510, w: 50, h: 30 },
      { x: 3150, y: 510, w: 50, h: 30 },
      { x: 5600, y: 510, w: 50, h: 30 },
      { x: 8000, y: 510, w: 50, h: 30 },
      { x: 10450, y: 510, w: 50, h: 30 },
    ],
    enemies: [
      { x: 600, y: 420, type: 'slime', hp: 6 },
      { x: 1600, y: 380, type: 'slime', hp: 6 },
      { x: 2300, y: 330, type: 'shooter', hp: 7 },
      { x: 3000, y: 400, type: 'slime', hp: 6 },
      { x: 4300, y: 360, type: 'slime', hp: 7 },
      { x: 5000, y: 300, type: 'shooter', hp: 7 },
      { x: 5700, y: 380, type: 'slime', hp: 7 },
      { x: 6300, y: 380, type: 'slime', hp: 7 },
      { x: 7000, y: 340, type: 'shooter', hp: 8 },
      { x: 7700, y: 280, type: 'slime', hp: 7 },
      { x: 8400, y: 390, type: 'slime', hp: 8 },
      { x: 9000, y: 390, type: 'shooter', hp: 8 },
      { x: 9700, y: 340, type: 'slime', hp: 8 },
      { x: 10400, y: 390, type: 'shooter', hp: 8 },
      { x: 11100, y: 390, type: 'slime', hp: 8 },
      { x: 11700, y: 340, type: 'shooter', hp: 9 },
      { x: 12400, y: 390, type: 'slime', hp: 9 },
      { x: 12900, y: 390, type: 'slime', hp: 9 },
    ],
    pickups: [
      { x: 1600, y: 370, type: 'heal' },
      { x: 3400, y: 290, type: 'mana' },
      { x: 6000, y: 270, type: 'mana' },
      { x: 8800, y: 280, type: 'heal' },
      { x: 10600, y: 380, type: 'mana' },
      { x: 12500, y: 380, type: 'heal' },
    ],
    goal: { x: 12950, y: 350, w: 50, h: 100 }
  },
  // ---- 3-3 (финальный босс) ----
  {
    width: 14000,
    bg: ['#2a2350', '#a85a48', '#ffc070'],
    platforms: [
      { x: 0, y: 480, w: 900, h: 60 },
      { x: 950, y: 450, w: 600, h: 30 },
      { x: 1600, y: 410, w: 600, h: 30 },
      { x: 2250, y: 470, w: 900, h: 60 },
      { x: 3200, y: 430, w: 600, h: 30 },
      { x: 3850, y: 380, w: 600, h: 30 },
      { x: 4500, y: 460, w: 1100, h: 60 },
      { x: 5650, y: 420, w: 600, h: 30 },
      { x: 6300, y: 360, w: 600, h: 30 },
      { x: 6950, y: 450, w: 1050, h: 60 },
      { x: 8050, y: 420, w: 600, h: 30 },
      { x: 8700, y: 450, w: 1100, h: 60 },
      { x: 9850, y: 420, w: 600, h: 30 },
      { x: 10500, y: 450, w: 2100, h: 70 },   // арена финального босса
      { x: 3000, y: 330, w: 220, h: 24 },
      { x: 5200, y: 320, w: 220, h: 24 },
      { x: 7800, y: 310, w: 220, h: 24 },
      { x: 10200, y: 310, w: 220, h: 24 },
    ],
    hazards: [
      { x: 900, y: 510, w: 50, h: 30 },
      { x: 3150, y: 510, w: 50, h: 30 },
      { x: 5600, y: 510, w: 50, h: 30 },
      { x: 8000, y: 510, w: 50, h: 30 },
      { x: 10450, y: 510, w: 50, h: 30 },
    ],
    enemies: [
      { x: 600, y: 420, type: 'slime', hp: 7 },
      { x: 1600, y: 380, type: 'slime', hp: 7 },
      { x: 2300, y: 330, type: 'shooter', hp: 8 },
      { x: 3000, y: 400, type: 'slime', hp: 7 },
      { x: 4300, y: 360, type: 'slime', hp: 8 },
      { x: 5000, y: 300, type: 'shooter', hp: 8 },
      { x: 5700, y: 380, type: 'slime', hp: 8 },
      { x: 6300, y: 380, type: 'slime', hp: 8 },
      { x: 7000, y: 340, type: 'shooter', hp: 9 },
      { x: 7700, y: 280, type: 'slime', hp: 8 },
      { x: 8400, y: 390, type: 'slime', hp: 9 },
      { x: 9000, y: 390, type: 'shooter', hp: 9 },
      { x: 9700, y: 340, type: 'slime', hp: 9 },
      { x: 10400, y: 390, type: 'shooter', hp: 9 },
      { x: 11100, y: 390, type: 'slime', hp: 9 },
      { x: 11700, y: 340, type: 'shooter', hp: 10 },
      { x: 12500, y: 390, type: 'shooter', hp: 10 },
      { x: 13300, y: 380, type: 'boss', hp: 200 },   // ФИНАЛЬНЫЙ БОСС
    ],
    pickups: [
      { x: 1600, y: 370, type: 'heal' },
      { x: 3400, y: 290, type: 'mana' },
      { x: 6000, y: 270, type: 'mana' },
      { x: 8800, y: 280, type: 'heal' },
      { x: 10600, y: 380, type: 'mana' },
      { x: 12400, y: 400, type: 'heal' },
      { x: 12800, y: 400, type: 'mana' },
    ],
    goal: { x: 13750, y: 350, w: 50, h: 100 }
  }
];

/* ---------- УЛУЧШЕНИЯ В ЛАВКЕ ---------- */
let coins = 0;
let shopPending = false;

const UPGRADES = [
  { id:'swordDmg',   name:'Сила меча',        desc:'+1 урон мечом',        max:3, cost:[30,60,100] },
  { id:'swordSpd',   name:'Скорость меча',    desc:'-20% задержка удара',  max:3, cost:[25,50,90]  },
  { id:'magicDmg',   name:'Сила магии',       desc:'+1 урон магией',       max:3, cost:[35,70,110] },
  { id:'magicSpd',   name:'Скорость магии',   desc:'-20% КД магии',        max:3, cost:[30,60,100] },
  { id:'maxMana',    name:'Запас маны',       desc:'+25 макс. маны',       max:3, cost:[20,45,80]  },
  { id:'maxHp',      name:'Здоровье',         desc:'+20 макс. HP',         max:3, cost:[25,55,95]  }
];
