function rectOverlap(a,b){
  return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}

function findNearestEnemy(x, y, maxDist, exclude){
  let best = null, bestD = maxDist;
  for(const e of enemies){
    if(e.dead || e === exclude) continue;
    const dx = (e.x+e.w/2) - x;
    const dy = (e.y+e.h/2) - y;
    const d = Math.hypot(dx, dy);
    if(d < bestD){ bestD = d; best = e; }
  }
  return best;
}

function spawnParticles(x, y, color, count, speed){
  for(let i = 0; i < count; i++){
    const a = Math.random()*Math.PI*2;
    const s = Math.random()*speed + 0.5;
    particles.push({
      x, y,
      vx: Math.cos(a)*s, vy: Math.sin(a)*s - 1,
      life: 20 + Math.random()*20,
      maxLife: 40,
      color, size: 2 + Math.random()*3
    });
  }
}

/* ---------- Раздвинуть близкие платформы ---------- */

/* ---------- Раздвинуть близкие платформы ---------- */
function spacePlatforms(platforms, minGap){
  const plats = platforms.map(p => ({...p}));
  plats.sort((a,b) => a.y - b.y || a.x - b.x);

  // Проходим несколько раз, т.к. сдвиг одной платформы может создать
  // новый зазор с следующей.
  for(let pass = 0; pass < 3; pass++){
    for(let i = 0; i < plats.length; i++){
      for(let j = i + 1; j < plats.length; j++){
        const a = plats[i], b = plats[j];
        // «соседи по высоте» — в пределах 40 px
        if(Math.abs(a.y - b.y) > 40) continue;
        if(b.x < a.x) continue; // b правее a
        const gap = b.x - (a.x + a.w);
        if(gap >= 0 && gap < minGap){
          const shift = minGap - gap;
          b.x += shift;
        }
      }
    }
  }
  return plats;
}

/* ---------- Привязка объектов к платформам ---------- */
// Ищем платформу ПОД объектом (её верх >= низа объекта - допуск)
// и чей x-диапазон включает x объекта. Если не нашли — берём ближайшую
// по X платформу, которая находится НИЖЕ объекта (или на его уровне).
function snapToPlatform(obj, platforms, objH = 0){
  const objBottom = obj.y + (obj.h || 0);
  let best = null;

  for(const p of platforms){
    // объект по X над платформой
    const overlapX = obj.x + (obj.w || 0) > p.x && obj.x < p.x + p.w;
    if(!overlapX) continue;
    // платформа ниже низа объекта (или касается)
    if(p.y >= objBottom - 30 && p.y <= objBottom + 140){
      // выбираем самую высокую (минимальный y), но не выше объекта
      if(!best || p.y < best.y) best = p;
    }
  }
  if(best){
    obj.y = best.y - objH;
    return true;
  }
  return false;
}

function snapToNearestPlatform(obj, platforms, objH = 0){
  if(snapToPlatform(obj, platforms, objH)) return true;

  // fallback: ближайшая по X платформа, которая НИЖЕ объекта (или на уровне)
  const objBottom = obj.y + (obj.h || 0);
  let best = null, bestDist = Infinity;
  for(const p of platforms){
    if(p.y < objBottom - 120) continue; // слишком высоко (выше объекта)
    const dist = Math.abs((p.x + p.w/2) - (obj.x + (obj.w || 0)/2));
    if(dist < bestDist){
      bestDist = dist; best = p;
    }
  }
  if(best){
    obj.x = best.x + best.w/2 - (obj.w || 0)/2;
    obj.y = best.y - objH;
    return true;
  }
  return false;
}