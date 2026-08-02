(function(){
  "use strict";

  /* ---------- Chip Catch game ---------- */
  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;

  var startOverlay = document.getElementById('game-start-overlay');
  var endOverlay = document.getElementById('game-end-overlay');
  var btnStart = document.getElementById('btn-start-game');
  var btnSkip = document.getElementById('btn-skip-game');
  var btnRetry = document.getElementById('btn-retry-game');
  var hudTime = document.getElementById('hud-time');
  var hudScore = document.getElementById('hud-score');
  var hudGoal = document.getElementById('hud-goal');
  var endTitle = document.getElementById('end-title');
  var endText = document.getElementById('end-text');
  var codeBox = document.getElementById('code-box');
  var promoCode = document.getElementById('promo-code');
  var btnCopy = document.getElementById('btn-copy-code');

  var GOAL = 12;
  var DURATION = 20;
  hudGoal.textContent = GOAL;

  var state = {
    running: false,
    score: 0,
    timeLeft: DURATION,
    bowlX: W/2,
    chips: [],
    lastSpawn: 0,
    rafId: null,
    timerId: null
  };

  var bowlW = 110, bowlH = 46;

  function resetState(){
    state.running = false;
    state.score = 0;
    state.timeLeft = DURATION;
    state.bowlX = W/2;
    state.chips = [];
    state.lastSpawn = 0;
    hudScore.textContent = 0;
    hudTime.textContent = DURATION;
  }

  function spawnChip(){
    var x = 30 + Math.random()*(W-60);
    var speed = 2.2 + Math.random()*2.2;
    var size = 22 + Math.random()*10;
    state.chips.push({x:x, y:-20, speed:speed, size:size, rot: Math.random()*40-20});
  }

  function drawBowl(){
    var x = state.bowlX;
    var y = H - 40;
    ctx.save();
    ctx.translate(x, y);
    // bowl body (arc)
    var grad = ctx.createLinearGradient(-bowlW/2, 0, bowlW/2, bowlH);
    grad.addColorStop(0, '#cfe9f2');
    grad.addColorStop(0.5, '#8fb9c9');
    grad.addColorStop(1, '#5f8494');
    ctx.beginPath();
    ctx.moveTo(-bowlW/2, 0);
    ctx.quadraticCurveTo(0, bowlH*1.5, bowlW/2, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#6FE3FF';
    ctx.stroke();
    ctx.restore();
  }

  function drawChip(c){
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot * Math.PI/180);
    ctx.beginPath();
    ctx.moveTo(0, -c.size/1.6);
    ctx.lineTo(c.size/1.7, c.size/1.8);
    ctx.lineTo(-c.size/1.7, c.size/1.8);
    ctx.closePath();
    ctx.fillStyle = '#FFC93C';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FF8A1E';
    ctx.stroke();
    ctx.restore();
  }

  function drawBackground(){
    ctx.clearRect(0,0,W,H);
    var g = ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0, '#0c1c2e');
    g.addColorStop(1, '#071019');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,W,H);
  }

  function loop(ts){
    if(!state.running) return;
    if(!state.lastSpawn) state.lastSpawn = ts;
    if(ts - state.lastSpawn > 650){
      spawnChip();
      state.lastSpawn = ts;
    }

    drawBackground();

    for(var i = state.chips.length - 1; i >= 0; i--){
      var c = state.chips[i];
      c.y += c.speed;
      drawChip(c);

      var caught = Math.abs(c.x - state.bowlX) < bowlW/2 - 8 && c.y > H - 62 && c.y < H - 20;
      if(caught){
        state.score++;
        hudScore.textContent = state.score;
        state.chips.splice(i,1);
        continue;
      }
      if(c.y > H + 30){
        state.chips.splice(i,1);
      }
    }

    drawBowl();

    state.rafId = requestAnimationFrame(loop);
  }

  function pointerToX(evt){
    var rect = canvas.getBoundingClientRect();
    var clientX = (evt.touches && evt.touches[0]) ? evt.touches[0].clientX : evt.clientX;
    var scale = W / rect.width;
    var x = (clientX - rect.left) * scale;
    return Math.max(bowlW/2, Math.min(W - bowlW/2, x));
  }

  canvas.addEventListener('mousemove', function(e){
    if(!state.running) return;
    state.bowlX = pointerToX(e);
  });
  canvas.addEventListener('touchmove', function(e){
    if(!state.running) return;
    state.bowlX = pointerToX(e);
    e.preventDefault();
  }, {passive:false});

  function startGame(){
    resetState();
    state.running = true;
    startOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    state.rafId = requestAnimationFrame(loop);
    state.timerId = setInterval(function(){
      state.timeLeft--;
      hudTime.textContent = state.timeLeft;
      if(state.timeLeft <= 0){
        endGame();
      }
    }, 1000);
  }

  function endGame(){
    state.running = false;
    cancelAnimationFrame(state.rafId);
    clearInterval(state.timerId);

    var success = state.score >= GOAL;
    endOverlay.classList.remove('hidden');

    if(success){
      endTitle.textContent = 'Nachytáno! 🧊';
      endText.textContent = 'Chytil/a jsi ' + state.score + ' chipsů z ' + GOAL + '. Odemkl/a jsi 15% slevu.';
      promoCode.textContent = 'DIPY15';
      codeBox.classList.remove('hidden');
    } else {
      endTitle.textContent = 'Skoro!';
      endText.textContent = 'Chytil/a jsi ' + state.score + ' z ' + GOAL + '. I tak ti dáme malou slevu navrch.';
      promoCode.textContent = 'DIPY5';
      codeBox.classList.remove('hidden');
    }
  }

  btnStart.addEventListener('click', startGame);
  btnRetry.addEventListener('click', startGame);
  btnSkip.addEventListener('click', function(){
    document.getElementById('objednat').scrollIntoView({behavior:'smooth'});
  });

  btnCopy.addEventListener('click', function(){
    var code = promoCode.textContent;
    if(navigator.clipboard){
      navigator.clipboard.writeText(code).then(function(){
        btnCopy.textContent = 'Zkopírováno!';
        setTimeout(function(){ btnCopy.textContent = 'Kopírovat'; }, 1800);
      });
    }
  });

  drawBackground();
  drawBowl();

})();
