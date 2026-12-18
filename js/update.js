/* ============================================================
   ОБНОВЛЕНИЕ КАДРА
   ============================================================ */
function update(){
  if(state !== 'play' || paused) return;
  gameTime++;

  player.update();

  // враги
  for(let i = enemies.length-1; i >= 0; i--){
    enemies[i].update();
    if(enemies[i].dead) enemies.splice(i,1);
  }

  // ловушки (шипы)
  for(const hz of hazards){
    if(rectOverlap(player.box, hz) && player.invuln <= 0){
      player.takeDamage(20, 0);
    }
  }

  // снаряды
  for(let i = projectiles.length-1; i >= 0; i--){
    const p = projectiles[i];
        if(p.type === 'lightning'){
      p.life--;
      if(p.life <= 0) projectiles.splice(i,1);
      continue;
    }
    p.x += p.vx;
    p.y += (p.vy || 0);
    // гравитация только для «летящих» снарядов
    if(p.type !== 'enemy' && p.type !== 'lightning' && !p.ignoreGravity){
      p.vy += 0.05;
    }
    p.life--;

    let remove = p.life <= 0 || p.x < camX - 100 || p.x > camX + W + 100;

   // столкновение с платформами (волна земли игнорирует пол)
        if(p.type !== 'lightning' && !p.ignorePlatforms){
      for(const pl of platforms){
        if(rectOverlap({x:p.x-p.r,y:p.y-p.r,w:p.r*2,h:p.r*2}, pl)){
          remove = true; break;
        }
      }
    }

    // столкновение с врагами (игрок)
    if(!remove && p.type !== 'enemy'){
      for(const e of enemies){
        if(e.dead) continue;
        if(rectOverlap({x:p.x-p.r,y:p.y-p.r,w:p.r*2,h:p.r*2}, e.box)){
          e.takeDamage(p.damage, p.vx > 0 ? 1 : -1);
          if(p.type === 'fire'){ e.burning = 120; }
          if(p.type === 'ice'){ e.frozen = 100; }
          if(p.type === 'earth'){
            e.x += (p.vx > 0 ? 1 : -1) * 80;
            e.vy = -6;          // подбрасывает
            e.frozen = 0;       // сбивает заморозку
          }
          // огонь воспламеняет и соседей при попадании?
          spawnParticles(p.x, p.y, p.color, 6, 3);
          remove = true;
          break;
        }
      }
    }

        // столкновение с игроком (вражеский снаряд)
    if(!remove && p.type === 'enemy'){
      if(rectOverlap({x:p.x-p.r,y:p.y-p.r,w:p.r*2,h:p.r*2}, player.box)){
        player.takeDamage(p.damage, p.vx > 0 ? 1 : -1);
        remove = true;
      }
    }

    if(remove) projectiles.splice(i,1);
  }

  // частицы
  for(let i = particles.length-1; i >= 0; i--){
    const pt = particles[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.vy += 0.15;
    pt.vx *= 0.98;
    pt.life--;
    if(pt.life <= 0) particles.splice(i,1);
  }

  // камера следует за игроком
  const targetCam = player.x + player.w/2 - W/2;
  camX += (targetCam - camX) * 0.1;
  camX = Math.max(0, Math.min(levelWidth - W, camX));
}