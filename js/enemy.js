class Enemy {
  constructor(x,y,type,hp){
    this.x = x; this.y = y;
    this.type = type;
    this.hp = hp; this.maxHp = hp;
    this.w = type==='boss' ? 60 : (type==='shooter'?32:34);
    this.h = type==='boss' ? 70 : 36;
    this.vx = 0; this.vy = 0;
    this.onGround = false;
    this.dir = Math.random() < 0.5 ? -1 : 1;
    this.frozen = 0;
    this.burning = 0;
    this.burnTick = 0;
    this.hitFlash = 0;
    this.attackCD = 60 + Math.floor(Math.random()*40);
    this.swingTimer = 0;
    this.patrol = {min:x-120, max:x+120};
    this.dead = false;
  }
  get box(){ return {x:this.x, y:this.y, w:this.w, h:this.h}; }

  update(){
    if(this.dead) return;
    if(this.hitFlash > 0) this.hitFlash--;

    if(this.burning > 0){
      this.burning--;
      this.burnTick++;
      if(this.burnTick >= 20){ this.burnTick = 0; this.takeDamage(1, 0); }
      if(Math.random() < 0.4)
        spawnParticles(this.x+this.w/2, this.y+this.h/2, '#ff7a1a', 1, 2);
    }

    if(this.frozen > 0){
      this.frozen--;
      this.vy += GRAVITY;
      this.y += this.vy;
      this.onGround = false;
      this.resolveY();
      return;
    }

    if(this.type === 'slime'){
      this.vx = this.dir * 1.2;
      if(this.x < this.patrol.min) this.dir = 1;
      if(this.x + this.w > this.patrol.max) this.dir = -1;
    }
    else if(this.type === 'shooter'){
      this.vx = 0;
      this.attackCD--;
      if(this.attackCD <= 0){
        this.attackCD = 110;
        const fromX = this.x + this.w/2;
        const fromY = this.y + this.h/2;
        const toX = player.x + player.w/2;
        const toY = player.y + player.h/2;
        const dx = toX - fromX;
        const dy = toY - fromY;
        const dist = Math.hypot(dx, dy);
        if(dist < 560){
          this.dir = dx > 0 ? 1 : -1;
          const speed = 6.5;
          const nx = dx / dist, ny = dy / dist;
          projectiles.push({
            type:'enemy',
            x: fromX, y: fromY,
            vx: nx * speed,
            vy: ny * speed,
            r: 6,
            life: 140,
            color:'#ff3a7a', glow:'#ff0050',
            damage: 12,
            angle: Math.atan2(ny, nx)
          });
        }
      }
    }
    else if(this.type === 'boss'){
      const dx = (player.x + player.w/2) - (this.x + this.w/2);
      const dist = Math.abs(dx);
      if(dist < 420){
        this.dir = dx > 0 ? 1 : -1;
        this.vx = this.dir * 1.7;
      } else {
        this.vx = this.dir * 0.9;
        if(this.x < this.patrol.min) this.dir = 1;
        if(this.x + this.w > this.patrol.max) this.dir = -1;
      }
      if(this.swingTimer > 0) this.swingTimer--;
      this.attackCD--;
      if(this.attackCD <= 0 && dist < 110){
        this.attackCD = 90;
        this.swingTimer = 14;
        const hb = {
          x: this.dir > 0 ? this.x + this.w : this.x - 80,
          y: this.y,
          w: 80,
          h: this.h
        };
        if(rectOverlap(hb, player.box)){
          player.takeDamage(18, this.dir);
        }
      }
    }

    this.vy += GRAVITY;
    if(this.vy > 18) this.vy = 18;

    this.x += this.vx;
    this.resolveX();
    this.y += this.vy;
    this.onGround = false;
    this.resolveY();

    if(this.onGround && this.type !== 'shooter'){
      const aheadX = this.dir > 0 ? this.x + this.w + 4 : this.x - 4;
      const aheadY = this.y + this.h + 4;
      let hasFloor = false;
      for(const p of platforms){
        if(aheadX >= p.x && aheadX <= p.x + p.w && aheadY >= p.y && aheadY <= p.y + p.h){
          hasFloor = true; break;
        }
      }
      if(!hasFloor && this.onGround) this.dir *= -1;
    }

    if(rectOverlap(this.box, player.box) && player.invuln <= 0){
      player.takeDamage(this.type==='boss'?22:12, this.dir);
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
        } else {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }
    if(!this.onGround && this.vy >= 0){
      const footY = this.y + this.h;
      for(const p of platforms){
        if(this.x + this.w > p.x && this.x < p.x + p.w &&
           footY >= p.y && footY <= p.y + 14){
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          break;
        }
      }
    }
  }

  takeDamage(dmg, dir){
    this.hp -= dmg;
    this.hitFlash = 8;
    spawnParticles(this.x+this.w/2, this.y+this.h/2, '#ffd24a', 8, 3);
    if(dir) this.x += dir * 12;
    if(this.hp <= 0){
      this.dead = true;
      const reward = this.type==='boss' ? 25 : (this.type==='shooter' ? 8 : 5);
      coins += reward;
      score += this.type==='boss'?200:(this.type==='shooter'?50:30);
      spawnParticles(this.x+this.w/2, this.y+this.h/2, '#ffd24a', 24, 4);
      // всплывающая монета
      spawnParticles(this.x+this.w/2, this.y+this.h/2, '#ffcc33', 6, 2);
    }
  }

  draw(){
    if(this.dead) return;
    const b = this.box;
    const flash = this.hitFlash > 0;
    const frozen = this.frozen > 0;

   
    // --- Спрайты (через систему анимаций) ---
    const anims = ENEMY_ANIMS[this.type];
    let key = null;
    let animSpeed = 8;
    let animArr = null;

    if(anims){
      if(this.type === 'boss' && this.swingTimer > 0){
        animArr = anims.attack; animSpeed = ENEMY_ANIM_SPEED.attack || 4;
      }
      else if(this.type === 'shooter' && this.attackCD > 0 && this.attackCD < 28){
        animArr = anims.shoot; animSpeed = ENEMY_ANIM_SPEED.shoot || 6;
      }
      else if(Math.abs(this.vx) > 0.2){
        animArr = anims.walk; animSpeed = ENEMY_ANIM_SPEED.walk || 8;
      }
      else {
        animArr = anims.idle; animSpeed = 8;
      }
      if(animArr && animArr.length){
        const idx = Math.floor(gameTime / animSpeed) % animArr.length;
        key = animArr[idx];
      }
    }

    if(key && spriteReady(key)){
      const sw = b.w * ENEMY_SPRITE_SCALE;
      const sh = b.h * ENEMY_SPRITE_SCALE;
      const footOffset = 15;   // подберите под ваши спрайты (15)
      drawSprite(key, b.x + b.w/2, b.y + b.h + footOffset, sw, sh, {
        anchorX: 0.5, anchorY: 1,
        flip: this.dir < 0,
        alpha: frozen ? 0.85 : 1
      });
    }

    else {
      // --- Процедурный fallback ---
      ctx.save();
      if(frozen) ctx.globalAlpha = 0.85;
      if(this.type === 'slime') drawGuard(b, this.dir, flash, frozen);
      else if(this.type === 'shooter') drawArcher(b, this.dir, flash, frozen, this.attackCD);
      else if(this.type === 'boss') drawSwordsman(b, this.dir, flash, frozen, this.swingTimer || 0);
      ctx.restore();
    }

        // --- полоска HP и статусы: привязаны к ВЕРХУ визуального спрайта ---
    const visH = (spriteReady(key) ? b.h * SPRITE_SCALE : b.h);
    const topY = b.y + b.h - visH;   // верх визуального спрайта

    if(this.hp < this.maxHp){
      const bw = this.w;
      ctx.fillStyle = 'rgba(0,0,0,.5)';
      ctx.fillRect(b.x, topY - 10, bw, 5);
      ctx.fillStyle = '#ff3a5a';
      ctx.fillRect(b.x, topY - 10, bw * (this.hp/this.maxHp), 5);
    }
    if(this.burning > 0){
      ctx.fillStyle = '#ff6a1a';
      ctx.font = '12px sans-serif';
      ctx.fillText('🔥', b.x + b.w/2 - 6, topY - 16);
    }
    if(this.frozen > 0){
      ctx.fillStyle = '#8fd4ff';
      ctx.font = '12px sans-serif';
      ctx.fillText('❄', b.x + b.w/2 - 6, topY - 16);
    }
  }
}