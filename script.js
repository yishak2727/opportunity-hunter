(() => {
  const playarea = document.getElementById('playarea');
  const btnStart = document.getElementById('btnStart');
  const btnHelp = document.getElementById('btnHelp');
  const btnCloseHelp = document.getElementById('btnCloseHelp');
  const btnRestart = document.getElementById('btnRestart');
  const btnShare = document.getElementById('btnShare');
  const overlay = document.getElementById('overlay');
  const gameover = document.getElementById('gameover');
  const toast = document.getElementById('toast');
  const scoreEl = document.getElementById('score');
  const timerEl = document.getElementById('timer');
  const finalScoreEl = document.getElementById('finalScore');
  const finalMsgEl = document.getElementById('finalMsg');

  // Show help on first load
  overlay.classList.remove('hidden');

  const DURATION_MS = 40000; // 40 seconds
  const GOOD = ['💡','💰','👥']; // opportunities
  const BAD  = ['❌','💤','📱']; // distractions
  const GOOD_SCORE = 10;
  const BAD_SCORE  = -5;

  let running = false;
  let startTime = 0;
  let score = 0;
  let spawnTimer = 0;
  let spawnEvery = 900; // ms, will accelerate
  let ttlMin = 800; // lifetime of icons
  let ttlMax = 1400;

  function rand(min,max){ return Math.random()*(max-min)+min; }

  function showToast(txt, ms=1100) {
    toast.textContent = txt;
    toast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.add('hidden'), ms);
  }

  function spawnOne() {
    const isGood = Math.random() < 0.65; // more opportunities than distractions
    const emoji = (isGood ? GOOD : BAD)[(Math.random()*3)|0];
    const el = document.createElement('div');
    el.className = 'icon';
    el.textContent = emoji;
    const rect = playarea.getBoundingClientRect();
    const x = rand(8, rect.width - 40);
    const y = rand(8, rect.height - 40);
    el.style.left = x + 'px';
    el.style.top  = y + 'px';
    el.dataset.type = isGood ? 'good' : 'bad';
    const lifetime = rand(ttlMin, ttlMax);
    const destroy = () => el.remove();
    const timer = setTimeout(destroy, lifetime);

    el.addEventListener('click', () => {
      clearTimeout(timer);
      if (!running) return;
      if (el.dataset.type === 'good') {
        score += GOOD_SCORE;
        showToast('+10');
      } else {
        score += BAD_SCORE;
        showToast('-5');
      }
      scoreEl.textContent = 'Score: ' + score;
      el.remove();
      // tiny pop
      el.style.transform = 'scale(0.9)';
    }, { once:true });

    playarea.appendChild(el);
  }

  function loop(ts) {
    if (!running) return;
    const elapsed = ts - startTime;
    const remaining = Math.max(0, DURATION_MS - elapsed);
    timerEl.textContent = 'Time: ' + Math.ceil(remaining/1000) + 's';

    // Accelerate spawns as time passes
    const progress = elapsed / DURATION_MS; // 0..1
    spawnEvery = 900 - progress * 500; // 900ms -> 400ms
    ttlMin = 800 - progress * 300;     // shorter lifetime
    ttlMax = 1400 - progress * 400;

    if (ts - spawnTimer > spawnEvery) {
      spawnTimer = ts;
      // Spawn 1 or 2 icons later in the game
      const count = Math.random() < (0.5*progress) ? 2 : 1;
      for (let i=0;i<count;i++) spawnOne();
    }

    if (remaining <= 0) {
      endGame();
      return;
    }
    requestAnimationFrame(loop);
  }

  function startGame() {
    // clear area
    playarea.querySelectorAll('.icon').forEach(n => n.remove());
    score = 0;
    scoreEl.textContent = 'Score: 0';
    running = true;
    startTime = performance.now();
    spawnTimer = 0;
    overlay.classList.add('hidden');
    gameover.classList.add('hidden');
    btnStart.disabled = true;
    requestAnimationFrame(loop);
  }

  function endGame() {
    running = false;
    btnStart.disabled = false;
    // Clean remaining
    playarea.querySelectorAll('.icon').forEach(n => n.remove());
    finalScoreEl.textContent = 'Your score: ' + score;
    let msg = '';
    if (score >= 120) msg = '🚀 Founder material! Excellent instincts.';
    else if (score >= 70) msg = '👏 Nice! Solid opportunity spotting.';
    else msg = '🌱 Keep practicing. Opportunities favor the prepared.';
    finalMsgEl.textContent = msg;
    gameover.classList.remove('hidden');
  }

  // Buttons
  btnStart.addEventListener('click', startGame);
  btnHelp.addEventListener('click', () => overlay.classList.remove('hidden'));
  btnCloseHelp?.addEventListener('click', () => overlay.classList.add('hidden'));
  btnRestart?.addEventListener('click', startGame);
  btnShare?.addEventListener('click', () => {
    const text = `I scored ${score} in Opportunity Hunter by Yishak Gugsa!`;
    navigator.clipboard?.writeText(text);
    showToast('Score copied!');
  });

  // Make play area focusable for accessibility
  playarea.tabIndex = 0;
})();