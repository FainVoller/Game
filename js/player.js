class Player {
    constructor(x,y){
    this.x = x; this.y = y;
    this.w = 30; this.h = 46;
    this.vx = 0; this.vy = 0;
    this.onGround = false;
    this.crouching = false;
    this.facing = 1;
    this.element = 0;
    this.attackTimer = 0;
    this.attackCD = 0;
    this.magicCD = 0;
    this.invuln = 0;
    this.anim = 0;

    // апгрейды — ДО applyUpgrades()
    this.upgrades = { swordDmg:0, swordSpd:0, magicDmg:0, magicSpd:0, maxMana:0, maxHp:0 };
    this.coinsEarned = 0;

    // базовые значения (перезапишутся в applyUpgrades)
    this.hp = 100; this.maxHp = 100;
    this.mana = 100; this.maxMana = 100;
    this.swordDmg = 2;
    this.magicDmg = 2;
    this.attackCDBase = 26;
    this.magicCDBase = 24;

    this.applyUpgrades();
    this.hp = this.maxHp;
    this.mana = this.maxMana;
  }
  
  get box(){
    const crouchH = this.h * 0.6;
    const h = this.crouching ? crouchH : this.h;
    return { x: this.x, y: this.y + (this.h - h), w: this.w, h: h };
  }

    applyUpgrades(){
    const u = this.upgrades;
    // база
    this.maxHp   = 100 + u.maxHp   * 20;
    this.maxMana = 100 + u.maxMana * 25;
    // урон и КД
    this.swordDmg = 2 + u.swordDmg;         // базовый урон мечом = 2
    this.magicDmg = 2 + u.magicDmg;         // базовый урон магии = 2
    this.attackCDBase = Math.round(26 * Math.pow(0.8, u.swordSpd)); // было 26
    this.magicCDBase  = Math.round(24 * Math.pow(0.8, u.magicSpd)); // было 24
  }

  update(dt){
    let moving = false;
    if(keys['KeyA'] || keys['ArrowLeft']){ this.vx = -MOVE_SPEED; this.facing = -1; moving = true; }
    else if(keys['KeyD'] || keys['ArrowRight']){ this.vx = MOVE_SPEED; this.facing = 1; moving = true; }
    else this.vx = 0;

    this.crouching = (keys['KeyS'] || keys['ArrowDown']) && this.onGround;

    if((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && this.onGround && !this.crouching){
      this.vy = JUMP_FORCE;
      this.onGround = false;
      spawnParticles(this.x+this.w/2, this.y+this.h, '#8fd4ff', 6, 2);
    }

    this.vy += GRAVITY;
    if(this.vy > 18) this.vy = 18;

    this.x += this.vx;
    this.resolveX();

    this.y += this.vy;
    this.onGround = false;
    this.resolveY();

    if(this.attackCD > 0) this.attackCD--;
    if(keys['KeyK'] && this.attackCD <= 0){
      this.attackCD = this.attackCDBase;
      this.attackTimer = 12;
      this.swordAttack();
    }
    if(this.attackTimer > 0) this.attackTimer--;

    if(this.magicCD > 0) this.magicCD--;
    if(keys['KeyL'] && this.magicCD <= 0 && this.mana >= 15){
      this.magicCD = this.magicCDBase;
      this.mana -= 15;
      this.castMagic();
    }

    if(this.mana < this.maxMana) this.mana += 0.12;
    if(this.invuln > 0) this.invuln--;
    if(moving && this.onGround) this.anim += 0.25;

    if(this.x < 0) this.x = 0;
    if(this.x > levelWidth - this.w) this.x = levelWidth - this.w;

    if(this.y > H + 120){
      this.hp = 0;
      this.die();
    }

    for(let i = pickups.length-1; i >= 0; i--){
      const p = pickups[i];
      if(rectOverlap(this.box, {x:p.x,y:p.y,w:24,h:24})){
        if(p.type === 'heal'){ this.hp = Math.min(this.maxHp, this.hp + 35); }
        else { this.mana = Math.min(this.maxMana, this.mana + 50); }
        spawnParticles(p.x+12, p.y+12, p.type==='heal'?'#ff5a8a':'#6ad0ff', 12, 3);
        pickups.splice(i,1);
      }
    }

    if(goal && rectOverlap(this.box, goal)){
      completeLevel();
    }
  }

  resolveX(){
    const b = this.box;
    for(const p of platforms){
      if(rectOverlap(b, p)){
        if(this.vx > 0) this.x = p.x - this.w;
        else if(this.vx < 0) this.x = p.x + p.w;
      }
    }
  }
  resolveY(){
    const b = this.box;
    for(const p of platforms){
      if(rectOverlap(b, p)){
        if(this.vy >= 0){
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
        } else if(this.vy < 0){
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }
    if(!this.onGround && this.vy >= 0){
      const footY = this.y + this.h;
      for(const p of platforms){
        if(this.x + this.w > p.x && this.x < p.x + p.w &&
           footY > p.y && footY < p.y + 12){
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          break;
        }
      }
    }
  }

  swordAttack(){
    const range = 60;
    const hb = {
      x: this.facing > 0 ? this.x + this.w : this.x - range,
      y: this.y + 4,
      w: range,
      h: this.h - 8
    };
    spawnParticles(this.facing>0?hb.x+hb.w:hb.x, this.y+this.h/2, '#ffffff', 5, 2);
    for(let i = enemies.length-1; i >= 0; i--){
      const e = enemies[i];
      if(rectOverlap(hb, {x:e.x,y:e.y,w:e.w,h:e.h})){
        e.takeDamage(this.swordDmg, this.facing);
      }
    }
  }

  castMagic(){
    const el = this.element;
    const cx = this.x + this.w/2;
    const cy = this.y + this.h/2;
    const dir = this.facing;

    if(el === 0){
      projectiles.push({
        type:'fire', x:cx, y:cy, vx:dir*8, vy:0, r:12, life:70,
        color:'#ff6a1a', glow:'#ff3300', damage:2
      });
      spawnParticles(cx, cy, '#ff8a2a', 8, 3);
    }
    else if(el === 1){
      let hitList = [];
      let target = findNearestEnemy(cx, cy, 260);
      if(target){
        let dmg = 2;
        let cur = target;
        let chain = 0;
        while(cur && chain < 4){
          cur.takeDamage(dmg, dir);
          hitList.push(cur);
          dmg = Math.max(1, dmg - 1);
          chain++;
          cur = findNearestEnemy(cur.x + cur.w/2, cur.y + cur.h/2, 200, cur);
        }
      }
      projectiles.push({type:'lightning', x:cx, y:cy, life:12, dir, targets:hitList});
    }
    else if(el === 2){
      projectiles.push({
        type:'ice', x:cx, y:cy, vx:dir*7.5, vy:0, r:11, life:80,
        color:'#9ff0ff', glow:'#39c6ff', damage:1
      });
      spawnParticles(cx, cy, '#c9ffff', 8, 3);
    }
    else if(el === 3){
      projectiles.push({
        type:'earth',
        x: cx + dir*20,
        y: this.y + this.h - 10,
        vx: dir*6.5,
        vy: 0,
        r: 16,
        life: 45,
        color:'#c9a05a', glow:'#8a6a2a', damage:2,
        ignoreGravity: true,
        ignorePlatforms: true
      });
      spawnParticles(cx, this.y + this.h, '#a07a3a', 10, 3);
    }
  }

  takeDamage(dmg, knockDir=0){
    if(this.invuln > 0) return;
    this.hp -= dmg;
    this.invuln = 60;
    if(knockDir) this.vx = knockDir * 6;
    this.vy = -6;
    spawnParticles(this.x+this.w/2, this.y+this.h/2, '#ff3a3a', 10, 3);
    if(this.hp <= 0){ this.hp = 0; this.die(); }
  }

  die(){
    lives--;
    spawnParticles(this.x+this.w/2, this.y+this.h/2, '#ff3a3a', 30, 5);
    if(lives <= 0){
      endGame('lose');
    } else {
      respawn();
    }
  }

  draw(){
    const b = this.box;
    const flash = this.invuln > 0 && Math.floor(this.invuln/4)%2 === 0;

    // --- Спрайты (если загружены) ---
    /*let key = 'player_idle';
    if(!this.onGround) key = 'player_jump';
    else if(this.crouching) key = 'player_crouch';
    else if(Math.abs(this.vx) > 0.5){
      key = (Math.floor(this.anim/4) % 2) ? 'player_run2' : 'player_run1';
    }
        if(spriteReady(key)){
      const size = this.h * SPRITE_SCALE * 1.15;
      let footOffset = 15;
      if(key === 'player_jump')   footOffset = 2;   // в прыжке ноги подобраны
      if(key === 'player_crouch') footOffset = 20;   // сидит — низ кадра чуть выше
      drawSprite(key, this.x + this.w/2, this.y + this.h + footOffset, size, size, {
        anchorX: 0.5, anchorY: 1,
        flip: this.facing < 0,
        alpha: flash ? 0.5 : 1
      });
      if(this.attackTimer > 0) this.drawSword(b);
      return;
    }*/

    // --- Спрайты (если загружены) ---
    let key = null;
    let anim = null;

    if(!this.onGround){ anim = PLAYER_ANIMS.jump; }
    else if(this.crouching){ anim = PLAYER_ANIMS.crouch; }
    else if(Math.abs(this.vx) > 0.5){ anim = PLAYER_ANIMS.run; }
    else { anim = PLAYER_ANIMS.idle; }

    if(anim && anim.length){
      const speed = (anim === PLAYER_ANIMS.run) ? (PLAYER_ANIM_SPEED.run || 4) : 8;
      const idx = Math.floor(this.anim / speed) % anim.length;
      key = anim[idx];
    }

        if(key && spriteReady(key)){
      const size = this.h * SPRITE_SCALE * 1.15;
      const footOffset = 15;
      drawSprite(key, this.x + this.w/2, this.y + this.h + footOffset, size, size, {
        anchorX: 0.5, anchorY: 1,
        flip: this.facing < 0,
        alpha: flash ? 0.5 : 1
      });
      if(this.attackTimer > 0) this.drawSword(b);
      return;
    }

    // --- Процедурный fallback ---
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath();
    ctx.ellipse(this.x+this.w/2, this.y+this.h+3, this.w*0.5, 6, 0, 0, Math.PI*2);
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.shadowColor = ELEMENTS[this.element].glow;
    ctx.shadowBlur = 20;
    ctx.fillStyle = ELEMENTS[this.element].color;
    ctx.beginPath();
    ctx.ellipse(this.x+this.w/2, b.y + b.h/2, this.w*0.7, b.h*0.6, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();

    if(flash) ctx.globalAlpha = 0.4;

    const headR = this.crouching ? 7 : 9;
    const headY = b.y + headR + 1;

    ctx.fillStyle = '#3a2d7a';
    ctx.fillRect(b.x+3, headY + headR - 2, b.w-6, (b.y + b.h) - (headY + headR - 2));

    ctx.fillStyle = '#e8c9a0';
    ctx.beginPath();
    ctx.arc(this.x+this.w/2, headY, headR, 0, Math.PI*2);
    ctx.fill();

    ctx.fillStyle = '#5a3fa8';
    ctx.beginPath();
    ctx.arc(this.x+this.w/2, headY-2, headR+2, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = ELEMENTS[this.element].color;
    ctx.fillRect(this.x+this.w/2 + (this.facing>0?2:-6), headY-2, 4, 3);

    ctx.fillStyle = '#221a4a';
    const legH = this.crouching ? 6 : 10;
    const footY = this.y + this.h;
    if(this.onGround && Math.abs(this.vx) > 0.5){
      const off = Math.sin(this.anim)*(this.crouching?2:4);
      ctx.fillRect(b.x+6, footY-legH, 6, legH+off);
      ctx.fillRect(b.x+b.w-12, footY-legH, 6, legH-off);
    } else {
      ctx.fillRect(b.x+6, footY-legH, 6, legH);
      ctx.fillRect(b.x+b.w-12, footY-legH, 6, legH);
    }

    if(this.attackTimer > 0) this.drawSword(b);

    ctx.globalAlpha = 1;
  }

  drawSword(b){
    const prog = 1 - this.attackTimer/12;
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#aaddff';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    const sx = this.x + this.w/2 + this.facing*10;
    const sy = b.y + b.h/2;
    const ang = this.facing * (-0.9 + prog*1.8);
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang)*45*this.facing, sy + Math.sin(ang)*45);
    ctx.stroke();
    ctx.restore();
  }
}