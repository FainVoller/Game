/* ============================================================
   ФОНЫ ЛОКАЦИЙ
   ============================================================ */
function drawAcademyBG(camX, t){
  drawParallax('castle_floor', camX, 1.0);
  if(spriteReady('castle_sky')){
    ctx.drawImage(SPRITES.castle_sky, 0, 0, W, H);
  }
  drawParallax('castle_wall',  camX, 0.2);
}

function drawTownBG(camX, t){
  if(spriteReady('town_sky')){
    ctx.drawImage(SPRITES.town_sky, 0, 0, W, H);
  }
  drawParallax('town_road',   camX, 0.3);
  drawParallax('town_houses', camX, 0.5);
}

function drawFieldBG(camX, t){
  if(spriteReady('field_sky')){
    ctx.drawImage(SPRITES.field_sky, 0, 0, W, H);
  }
  drawParallax('field_farm', camX, 0.2);
  drawParallax('field_grass', camX, 0.5);
}

/* ============================================================
   ПЛАТФОРМЫ
   ============================================================ */
function drawPlatform(p){
  // Если появится спрайт платформы:
  // if(spriteReady('platform')){
  //   ctx.drawImage(SPRITES.platform, p.x, p.y, p.w, p.h);
  //   return;
  // }
  ctx.fillStyle = COLORS.platformBase;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = COLORS.platformTop;
  ctx.fillRect(p.x, p.y, p.w, 6);
  ctx.fillStyle = COLORS.platformEdge;
  ctx.fillRect(p.x, p.y, p.w, 2);
  ctx.fillStyle = COLORS.platformTex;
  for(let tx = p.x+10; tx < p.x+p.w; tx += 30){
    ctx.fillRect(tx, p.y+12, 12, 3);
  }
}

/* ============================================================
   ОТРИСОВКА ВРАГОВ (процедурный fallback)
   ============================================================ */
function drawGuard(b, dir, flash, frozen){
  const cx = b.x + b.w/2;
  const legOff = frozen ? 0 : Math.sin(gameTime*0.15 + b.x*0.05)*2;
  ctx.fillStyle = frozen ? '#bfeaff' : '#39405e';
  ctx.fillRect(b.x + 8, b.y + b.h - 10, 6, 10 + legOff);
  ctx.fillRect(b.x + b.w - 14, b.y + b.h - 10, 6, 10 - legOff);
  ctx.fillStyle = flash ? '#ffffff' : (frozen ? '#9ff0ff' : '#68738f');
  ctx.fillRect(b.x + 5, b.y + 14, b.w - 10, b.h - 24);
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(b.x + 5, b.y + b.h - 14, b.w - 10, 3);
  ctx.fillStyle = frozen ? '#c9f4ff' : (flash ? '#ffffff' : '#8a94b4');
  ctx.beginPath(); ctx.arc(b.x + 8, b.y + 17, 6, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x + b.w - 8, b.y + 17, 6, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = flash ? '#ffffff' : (frozen ? '#d9f8ff' : '#98a2c2');
  ctx.beginPath();
  ctx.arc(cx, b.y + 12, 11, Math.PI, 0);
  ctx.lineTo(cx + 11, b.y + 17);
  ctx.lineTo(cx - 11, b.y + 17);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = frozen ? '#d9f8ff' : '#c03a4a';
  ctx.beginPath();
  ctx.moveTo(cx - 2, b.y + 3);
  ctx.quadraticCurveTo(cx - 14, b.y - 6, cx - 17, b.y + 4);
  ctx.quadraticCurveTo(cx - 9, b.y + 5, cx - 2, b.y + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#141422';
  ctx.fillRect(cx - 8 + dir*2, b.y + 11, 16, 3);
  const shX = dir > 0 ? b.x + b.w - 3 : b.x - 7;
  ctx.fillStyle = frozen ? '#c9f4ff' : (flash ? '#ffffff' : '#5a6484');
  ctx.fillRect(shX, b.y + 15, 10, 17);
  ctx.fillStyle = '#c03a4a';
  ctx.fillRect(shX + 2, b.y + 20, 6, 6);
  const swX = dir > 0 ? b.x + b.w + 3 : b.x - 15;
  ctx.strokeStyle = frozen ? '#d9f8ff' : '#d8dce8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(swX + 6, b.y + 30);
  ctx.lineTo(swX + 6, b.y + 4);
  ctx.stroke();
  ctx.fillStyle = '#c9a05a';
  ctx.fillRect(swX + 2, b.y + 28, 8, 3);
}

function drawArcher(b, dir, flash, frozen, attackCD){
  const cx = b.x + b.w/2;
  const legOff = frozen ? 0 : Math.sin(gameTime*0.15 + b.x*0.05)*2;
  ctx.fillStyle = frozen ? '#bfeaff' : '#4a3a2a';
  ctx.fillRect(b.x + 8, b.y + b.h - 10, 6, 10 + legOff);
  ctx.fillRect(b.x + b.w - 14, b.y + b.h - 10, 6, 10 - legOff);
  ctx.fillStyle = flash ? '#ffffff' : (frozen ? '#9ff0ff' : '#6a5a3a');
  ctx.fillRect(b.x + 5, b.y + 14, b.w - 10, b.h - 24);
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath();
  ctx.moveTo(b.x + 5, b.y + 16);
  ctx.lineTo(b.x + b.w - 5, b.y + b.h - 16);
  ctx.lineTo(b.x + b.w - 5, b.y + b.h - 10);
  ctx.lineTo(b.x + 5, b.y + 22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e0b890';
  ctx.beginPath(); ctx.arc(cx, b.y + 11, 9, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = frozen ? '#d9f8ff' : '#4a3020';
  ctx.beginPath(); ctx.arc(cx, b.y + 8, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#141422';
  ctx.fillRect(cx + dir*2 - 1, b.y + 10, 3, 2);
  ctx.save();
  ctx.translate(cx + dir*13, b.y + 20);
  ctx.scale(dir, 1);
  ctx.strokeStyle = frozen ? '#d9f8ff' : '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 16, -Math.PI*0.42, Math.PI*0.42);
  ctx.stroke();
  ctx.strokeStyle = '#e8e4d8'; ctx.lineWidth = 1;
  const a = Math.PI*0.42;
  ctx.beginPath();
  ctx.moveTo(Math.cos(-a)*16, Math.sin(-a)*16);
  ctx.lineTo(Math.cos(a)*16, Math.sin(a)*16);
  ctx.stroke();
  if(attackCD > 0 && attackCD < 28){
    ctx.strokeStyle = '#c9a05a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.fillStyle = '#e8ecf4';
    ctx.beginPath();
    ctx.moveTo(26, -4); ctx.lineTo(33, 0); ctx.lineTo(26, 4);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawSwordsman(b, dir, flash, frozen, swing){
  const cx = b.x + b.w/2;
  const legOff = frozen ? 0 : Math.sin(gameTime*0.15 + b.x*0.05)*3;
  ctx.fillStyle = frozen ? '#bfeaff' : '#2e2638';
  ctx.fillRect(b.x + 14, b.y + b.h - 20, 11, 20 + legOff);
  ctx.fillRect(b.x + b.w - 25, b.y + b.h - 20, 11, 20 - legOff);
  ctx.fillStyle = frozen ? '#d9f8ff' : '#5a1a2a';
  ctx.beginPath();
  ctx.moveTo(b.x + 10, b.y + 22);
  ctx.lineTo(b.x - 8, b.y + b.h - 8);
  ctx.lineTo(b.x + 20, b.y + b.h - 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = flash ? '#ffffff' : (frozen ? '#9ff0ff' : '#4a3a5a');
  ctx.fillRect(b.x + 10, b.y + 22, b.w - 20, b.h - 40);
  ctx.fillStyle = frozen ? '#c9f4ff' : (flash ? '#ffffff' : '#6a5a7a');
  ctx.beginPath(); ctx.arc(b.x + 12, b.y + 26, 10, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x + b.w - 12, b.y + 26, 10, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#e0b890';
  ctx.beginPath(); ctx.arc(cx, b.y + 14, 12, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = frozen ? '#d9f8ff' : '#3a2a20';
  ctx.beginPath(); ctx.arc(cx, b.y + 11, 12, Math.PI, 0); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 9, b.y + 19);
  ctx.quadraticCurveTo(cx, b.y + 36, cx + 9, b.y + 19);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#141422';
  ctx.fillRect(cx - 7 + dir*2, b.y + 12, 4, 3);
  ctx.fillRect(cx + 3 + dir*2, b.y + 12, 4, 3);

  ctx.save();
  ctx.translate(cx + dir*18, b.y + 40);
  ctx.scale(dir, 1);
  let ang;
  if(swing > 0){
    const p = 1 - swing/14;
    ang = -0.7 + p*2.4;
  } else {
    ang = 0.5;
  }
  ctx.rotate(ang);
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(-3, 0, 6, 14);
  ctx.fillStyle = '#c9a05a';
  ctx.fillRect(-9, -3, 18, 4);
  const g = ctx.createLinearGradient(-6, 0, 6, 0);
  g.addColorStop(0, '#a8b0c4');
  g.addColorStop(0.5, '#ffffff');
  g.addColorStop(1, '#8890a4');
  ctx.fillStyle = frozen ? '#d9f8ff' : g;
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.lineTo(-6, -50);
  ctx.lineTo(0, -60);
  ctx.lineTo(6, -50);
  ctx.lineTo(6, -4);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-2, -8); ctx.lineTo(-2, -48); ctx.stroke();
  ctx.restore();
}

/* ============================================================
   ОТРИСОВКА СНАРЯДОВ
   ============================================================ */
function drawProjectile(p){
  if(p.type === 'lightning'){
    ctx.save();
    ctx.strokeStyle = '#c9f0ff';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#2a9dff'; ctx.shadowBlur = 20;
    const cx = player.x + player.w/2, cy = player.y + player.h/2;
    let prevX = cx, prevY = cy;
    for(const t of p.targets){
      const tx = t.x + t.w/2, ty = t.y + t.h/2;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      const segs = 5;
      for(let s = 1; s <= segs; s++){
        const f = s/segs;
        ctx.lineTo(
          prevX + (tx-prevX)*f + (Math.random()-0.5)*14,
          prevY + (ty-prevY)*f + (Math.random()-0.5)*14
        );
      }
      ctx.stroke();
      prevX = tx; prevY = ty;
    }
    if(p.targets.length === 0){
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + p.dir*120, cy + (Math.random()-0.5)*30);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if(p.type === 'enemy'){
    // Если появится спрайт стрелы:
    // if(drawSprite('proj_arrow', p.x, p.y, 40, 14,
    //     {anchorX:0.5, anchorY:0.5, flip: p.vx < 0})) return;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(p.vy || 0, p.vx));
    ctx.shadowColor = '#ff6a8a';
    ctx.shadowBlur = 6;
    ctx.strokeStyle = '#c9a05a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(10, 0);
    ctx.stroke();
    ctx.fillStyle = '#e8ecf4';
    ctx.beginPath();
    ctx.moveTo(10, -4.5);
    ctx.lineTo(19, 0);
    ctx.lineTo(10, 4.5);
    ctx.lineTo(6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c03a4a';
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-21, -4.5);
    ctx.lineTo(-10, -4.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-21, 4.5);
    ctx.lineTo(-10, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  // Огонь / лёд / земля
  // Если появятся спрайты:
  // const keyByType = { fire:'proj_fire', ice:'proj_ice', earth:'proj_earth' };
  // if(drawSprite(keyByType[p.type], p.x, p.y, p.r*2.5, p.r*2.5)) return;

  const alpha = Math.min(1, p.life/20);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = p.glow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = p.color;
  if(p.type === 'earth'){
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r*1.4, p.r*0.8, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = '#5a4a2a'; ctx.lineWidth = 3; ctx.stroke();
  } else if(p.type === 'ice'){
    ctx.beginPath();
    for(let i = 0; i < 6; i++){
      const a = i*Math.PI/3;
      ctx.lineTo(p.x + Math.cos(a)*p.r, p.y + Math.sin(a)*p.r);
    }
    ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}

/* ============================================================
   ГЛАВНАЯ ОТРИСОВКА КАДРА
   ============================================================ */
function draw(){
  if(!player) return;

  const L = LEVELS[level] || LEVELS[0];

  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0, L.bg[0]);
  g.addColorStop(0.5, L.bg[1]);
  g.addColorStop(1, L.bg[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);

  const loc = Math.floor(level / 3); // 0 — замок, 1 — город, 2 — поле
  if(loc === 0) drawAcademyBG(camX, gameTime);
  else if(loc === 1) drawTownBG(camX, gameTime);
  else drawFieldBG(camX, gameTime);

  ctx.save();
  ctx.translate(-Math.floor(camX), 0);

  for(const p of platforms) drawPlatform(p);

  for(const hz of hazards){
    ctx.fillStyle = COLORS.spike;
    ctx.shadowColor = COLORS.spikeGlow; ctx.shadowBlur = 12;
    for(let sx = hz.x; sx < hz.x + hz.w; sx += 16){
      ctx.beginPath();
      ctx.moveTo(sx, hz.y + hz.h);
      ctx.lineTo(sx+8, hz.y);
      ctx.lineTo(sx+16, hz.y + hz.h);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  for(const p of pickups){
    const bob = Math.sin(gameTime*0.08 + p.x)*4;
    ctx.save();
    ctx.translate(p.x+12, p.y+12+bob);
    ctx.shadowColor = p.type==='heal'?'#ff5a8a':'#6ad0ff';
    ctx.shadowBlur = 16;
    ctx.fillStyle = p.type==='heal'?'#ff5a8a':'#6ad0ff';
    ctx.beginPath();
    ctx.arc(0,0,10,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.type==='heal'?'+':'✦', 0, 1);
    ctx.restore();
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  for(const e of enemies) e.draw();
  player.draw();
  for(const p of projectiles) drawProjectile(p);

  for(const pt of particles){
    ctx.globalAlpha = pt.life / pt.maxLife;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size/2, pt.y - pt.size/2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  if(goal){
    const glow = 0.6 + 0.4*Math.sin(gameTime*0.1);
    ctx.save();
    ctx.shadowColor = COLORS.portalStroke;
    ctx.shadowBlur = 30 * glow;
    ctx.fillStyle = COLORS.portal + (0.4*glow) + ')';
    ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
    ctx.strokeStyle = COLORS.portalStroke;
    ctx.lineWidth = 3;
    ctx.strokeRect(goal.x, goal.y, goal.w, goal.h);
    for(let i = 0; i < 3; i++){
      const a = gameTime*0.05 + i*Math.PI*2/3;
      ctx.beginPath();
      ctx.arc(goal.x+goal.w/2, goal.y+goal.h/2, 14+i*5, a, a+Math.PI*1.4);
      ctx.strokeStyle = COLORS.portalRune;
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();

  drawHUD();
}

/* ============================================================
   HUD
   ============================================================ */
function drawHUD(){
  for(let i = 0; i < 3; i++){
    const x = 20 + i*34, y = 20;
    ctx.save();
    ctx.translate(x+12, y+12);
    ctx.fillStyle = i < lives ? '#ff3a6a' : '#3a2a4a';
    ctx.shadowColor = i < lives ? '#ff0050' : 'transparent';
    ctx.shadowBlur = i < lives ? 12 : 0;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-12,-4,-6,-14,0,-6);
    ctx.bezierCurveTo(6,-14,12,-4,0,6);
    ctx.fill();
    ctx.restore();
    
  }

  const barX = 130, barY = 16, barW = 200, barH = 18;
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(barX-2, barY-2, barW+4, barH+4);
  ctx.fillStyle = '#2a1a2a';
  ctx.fillRect(barX, barY, barW, barH);
  const hpPct = player.hp / player.maxHp;
  const hpGrad = ctx.createLinearGradient(barX,0,barX+barW,0);
  hpGrad.addColorStop(0,'#ff2a5a'); hpGrad.addColorStop(1,'#ff8a4a');
  ctx.fillStyle = hpGrad;
  ctx.fillRect(barX, barY, barW*hpPct, barH);
  ctx.strokeStyle = '#6a5aa8'; ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barW, barH);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(`HP ${Math.ceil(player.hp)}`, barX+8, barY+13);

  const mbarY = barY + 26;
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(barX-2, mbarY-2, barW+4, 14+4);
  ctx.fillStyle = '#1a2030';
  ctx.fillRect(barX, mbarY, barW, 14);
  ctx.fillStyle = '#4ac0ff';
  ctx.fillRect(barX, mbarY, barW*(player.mana/player.maxMana), 14);
  ctx.strokeStyle = '#2a5a8a'; ctx.lineWidth = 2;
  ctx.strokeRect(barX, mbarY, barW, 14);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText(`Мана ${Math.floor(player.mana)}`, barX+8, mbarY+11);

  const ex = 360, ey = 16;
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.fillRect(ex, ey, 220, 40);
  ctx.strokeStyle = ELEMENTS[player.element].color;
  ctx.lineWidth = 2;
  ctx.strokeRect(ex, ey, 220, 40);
  ctx.fillStyle = ELEMENTS[player.element].color;
  ctx.shadowColor = ELEMENTS[player.element].glow;
  ctx.shadowBlur = 14;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`✦ ${ELEMENTS[player.element].name}`, ex+12, ey+27);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#c8c4ee';
  ctx.font = '11px sans-serif';
  ctx.fillText('1-4', ex+186, ey+27);

  ctx.fillStyle = '#ffd88f';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Уровень ${level+1}/${LEVELS.length}   Очки: ${score}`, W-20, 30);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(200,196,238,.7)';
  ctx.font = '11px sans-serif';
  ctx.fillText('A/D — ход  ·  S — присед  ·  SPACE — прыжок  ·  K — меч  ·  L — магия', 20, H-14);
  

  ctx.fillStyle = '#ffd88f';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Уровень ${level+1}/${LEVELS.length}   Очки: ${score}`, W-20, 30);
  ctx.fillStyle = '#ffcc33';
  ctx.fillText(`🪙 ${coins}`, W-20, 54);
  ctx.textAlign = 'left';
}