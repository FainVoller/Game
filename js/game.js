/* ---------- ЗАПУСК / ПЕРЕЗАПУСК ---------- */
function startGame(){
  paused = false;
  document.getElementById('pauseScreen').classList.add('hidden');
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('winScreen').classList.add('hidden');
  document.getElementById('loseScreen').classList.add('hidden');
  document.getElementById('shopScreen').classList.add('hidden');

  state = 'play';
  level = 0;
  lives = 3;
  score = 0;
  coins = 0;
  shopPending = false;

  // сброс апгрейдов
  if(player) player.upgrades = { swordDmg:0, swordSpd:0, magicDmg:0, magicSpd:0, maxMana:0, maxHp:0 };
  loadLevel(0);
}

function togglePause(){
  if(state !== 'play') return;
  paused = !paused;
  document.getElementById('pauseScreen').classList.toggle('hidden', !paused);
}

function loadLevel(idx){
  const L = LEVELS[idx];
  levelWidth = L.width;

  platforms = spacePlatforms(L.platforms, 110);
  hazards = L.hazards.map(h => ({...h}));

  enemies = L.enemies.map(e => new Enemy(e.x, e.y, e.type, e.hp));
  enemies.forEach(e => snapToNearestPlatform(e, platforms, e.h));

  pickups = L.pickups.map(p => ({...p}));
  pickups.forEach(p => snapToNearestPlatform(p, platforms, 24));

  goal = {...L.goal};
  snapToNearestPlatform(goal, platforms, goal.h);

  projectiles = [];
  particles = [];
  camX = 0;
  gameTime = 0;

  if(!player) {
    player = new Player(60, 400);
    player.upgrades = { swordDmg:0, swordSpd:0, magicDmg:0, magicSpd:0, maxMana:0, maxHp:0 };
  } else {
    player.x = 60; player.y = 400;
    player.vx = 0; player.vy = 0;
  }
  player.applyUpgrades();   // пересчёт maxHp/maxMana и т.д.
  player.hp = player.maxHp;
  player.mana = player.maxMana;
  player.invuln = 60;
}

function respawn(){
  player.x = 60;
  player.y = 400;
  player.vx = 0; player.vy = 0;
  player.hp = player.maxHp;
  player.mana = player.maxMana;
  player.invuln = 90;
  camX = 0;
}

/* ---------- МАГАЗИН ---------- */
function completeLevel(){
  score += 100;
  level++;
  if(level >= LEVELS.length){
    endGame('win');
    return;
  }
  // открываем лавку перед следующим уровнем
  shopPending = true;
  state = 'shop';
  renderShop();
  document.getElementById('shopScreen').classList.remove('hidden');
}

function renderShop(){
  document.getElementById('shopCoins').textContent = `Монеты: ${coins}`;
  const wrap = document.getElementById('shopItems');
  wrap.innerHTML = '';
  UPGRADES.forEach(u => {
    const cur = player.upgrades[u.id] || 0;
    const maxed = cur >= u.max;
    const cost = maxed ? 0 : u.cost[cur];
    const can = !maxed && coins >= cost;

    const div = document.createElement('div');
    div.style.cssText = 'background:#1a1630;border:1px solid #3a2f7a;border-radius:8px;padding:10px;width:220px;text-align:left;';
    div.innerHTML = `
      <div style="font-weight:bold;color:#ffd88f;">${u.name}</div>
      <div style="font-size:12px;color:#c8c4ee;margin:4px 0;">${u.desc}</div>
      <div style="font-size:12px;color:#8fd4ff;">Уровень: ${cur}/${u.max}</div>
      <button ${maxed || !can ? 'disabled' : ''}
        style="margin-top:8px;width:100%;padding:6px;font-size:13px;
               ${maxed ? 'background:#333;' : (can ? '' : 'background:#444;opacity:.6;')}"
        onclick="buyUpgrade('${u.id}')">
        ${maxed ? 'МАКС' : `Купить (${cost} 🪙)`}
      </button>
    `;
    wrap.appendChild(div);
  });
}

function buyUpgrade(id){
  const u = UPGRADES.find(x => x.id === id);
  if(!u) return;
  const cur = player.upgrades[id] || 0;
  if(cur >= u.max) return;
  const cost = u.cost[cur];
  if(coins < cost) return;
  coins -= cost;
  player.upgrades[id] = cur + 1;
  player.applyUpgrades();
  // если увеличили maxHP — подлечить на разницу
  if(id === 'maxHp'){ player.hp = player.maxHp; }
  if(id === 'maxMana'){ player.mana = player.maxMana; }
  renderShop();
}

function leaveShop(){
  if(!shopPending) return;
  shopPending = false;
  document.getElementById('shopScreen').classList.add('hidden');
  state = 'play';
  loadLevel(level);
}

function endGame(result){
  state = result;
  const win = document.getElementById('winScreen');
  const lose = document.getElementById('loseScreen');
  if(result === 'win'){
    document.getElementById('winText').textContent =
      `Ты победил захватчиков! Итоговый счёт: ${score}`;
    win.classList.remove('hidden');
  } else {
    document.getElementById('loseText').textContent =
      `Жизни закончились. Счёт: ${score}`;
    lose.classList.remove('hidden');
  }
}