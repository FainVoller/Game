const keys = {};

addEventListener('keydown', e => {
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  keys[e.code] = true;

  // защита: player может быть null до старта игры
  if(player){
    if(e.code === 'Digit1') player.element = 0;
    if(e.code === 'Digit2') player.element = 1;
    if(e.code === 'Digit3') player.element = 2;
    if(e.code === 'Digit4') player.element = 3;
  }

  if(e.code === 'Escape' && state === 'play') togglePause();
});
addEventListener('keyup', e => keys[e.code] = false);

let lastTime = 0;
function loop(t){
  requestAnimationFrame(loop);
  update();
  draw();
}
requestAnimationFrame(loop);