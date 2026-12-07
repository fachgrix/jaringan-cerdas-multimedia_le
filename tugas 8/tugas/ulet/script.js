window.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const scoreDisplay = document.getElementById('scoreDisplay');
  const highScoreDisplay = document.getElementById('highScoreDisplay');
  const finalScore = document.getElementById('finalScore');
  const finalHighScore = document.getElementById('finalHighScore');
  const gameOverReason = document.getElementById('gameOverReason');

  const startOverlay = document.getElementById('startOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');

  const startButton = document.getElementById('startButton');
  const resumeButton = document.getElementById('resumeButton');
  const restartButton = document.getElementById('restartButton');
  const pauseBtn = document.getElementById('pauseBtn');
  const soundToggle = document.getElementById('soundToggle');
  const soundIcon = document.getElementById('soundIcon');
  const soundText = document.getElementById('soundText');
  const difficultySelect = document.getElementById('difficultySelect');
  const levelDisplay = document.getElementById('levelDisplay');

  const btnUp = document.getElementById('btnUp');
  const btnDown = document.getElementById('btnDown');
  const btnLeft = document.getElementById('btnLeft');
  const btnRight = document.getElementById('btnRight');

  // Game Logic Variables
  const GRID_SIZE = 20;
  let TILE_SIZE = canvas.width / GRID_SIZE;

  let snake = [];
  let food = { x: 0, y: 0, type: 'normal' };
  let direction = { x: 1, y: 0 };
  let nextDirection = { x: 1, y: 0 };

  let score = 0;
  let highScore = parseInt(localStorage.getItem('snake_vanilla_highscore')) || 0;

  let gameInterval = null;
  let isRunning = false;
  let isPaused = false;
  let soundEnabled = true;
  let level = 1, shake = 0;
  let dirQueue = [];
  let particles = [];

  const SPEED_SETTINGS = {
    EASY: 130,
    MEDIUM: 100,
    HARD: 70,
    INSANE: 45
  };
  let currentSpeed = SPEED_SETTINGS.MEDIUM;

  // --- Native Web Audio API Audio Synthesizer ---
  let audioCtx = null;

  function initAudioContext() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  function playSoundEffect(type) {
    if (!soundEnabled) return;
    initAudioContext();
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (type === 'eat') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.08);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'eat-special') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'gameover') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.3);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.start(now);
      osc.stop(now + 0.03);
    }
  }

  // --- Game Methods ---
  function updateScoreUI() {
    scoreDisplay.textContent = score.toString().padStart(4, '0');
    highScoreDisplay.textContent = highScore.toString().padStart(4, '0');
    levelDisplay.textContent = level;
    scoreDisplay.classList.remove('pop');
    void scoreDisplay.offsetWidth;
    scoreDisplay.classList.add('pop');
  }

  function resetGame() {
    snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    level = 1;
    dirQueue = [];
    particles = [];
    updateScoreUI();
    spawnFood();
  }

  function startGame() {
    playSoundEffect('click');
    resetGame();

    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');

    isRunning = true;
    isPaused = false;
    currentSpeed = SPEED_SETTINGS[difficultySelect.value] || SPEED_SETTINGS.MEDIUM;

    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, currentSpeed);
  }

  function pauseGame() {
    if (!isRunning) return;

    playSoundEffect('click');
    if (isPaused) {
      isPaused = false;
      pauseOverlay.classList.add('hidden');
      gameInterval = setInterval(gameLoop, currentSpeed);
    } else {
      isPaused = true;
      pauseOverlay.classList.remove('hidden');
      clearInterval(gameInterval);
    }
  }

  function triggerGameOver(reason) {
    isRunning = false;
    clearInterval(gameInterval);
    playSoundEffect('gameover');
    shake = 14;

    if (score > highScore) {
      highScore = score;
      localStorage.setItem('snake_vanilla_highscore', highScore);
      updateScoreUI();
    }

    gameOverReason.textContent = reason || 'Kamu menabrak rintangan!';
    finalScore.textContent = score.toString().padStart(4, '0');
    finalHighScore.textContent = highScore.toString().padStart(4, '0');
    gameOverOverlay.classList.remove('hidden');
  }

  function spawnFood() {
    let valid = false;
    while (!valid) {
      const fx = Math.floor(Math.random() * GRID_SIZE);
      const fy = Math.floor(Math.random() * GRID_SIZE);
      const onSnake = snake.some(segment => segment.x === fx && segment.y === fy);
      if (!onSnake) {
        food.x = fx;
        food.y = fy;
        food.type = Math.random() < 0.2 ? 'special' : 'normal';
        valid = true;
      }
    }
  }

  function gameLoop() {
    if (dirQueue.length) nextDirection = dirQueue.shift();
    direction = { ...nextDirection };

    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      triggerGameOver('Kamu Menabrak Dinding!');
      return;
    }

    for (let i = 0; i < snake.length; i++) {
      if (snake[i].x === head.x && snake[i].y === head.y) {
        triggerGameOver('Kamu Menabrak Ekor Sendiri!');
        return;
      }
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      if (food.type === 'special') {
        score += 30;
        playSoundEffect('eat-special');
      } else {
        score += 10;
        playSoundEffect('eat');
      }

      spawnParticles(food.x, food.y, food.type === 'special' ? '#ff4fd8' : '#b967ff', food.type === 'special' ? 24 : 12);
      if (score > highScore) highScore = score;
      const newLevel = 1 + Math.floor(score / 100);
      if (newLevel !== level) {
        level = newLevel;
        currentSpeed = Math.max(40, (SPEED_SETTINGS[difficultySelect.value] || 100) - (level - 1) * 6);
        clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, currentSpeed);
        playSoundEffect('eat-special');
      }
      updateScoreUI();
      spawnFood();
    } else {
      snake.pop();
    }

    draw();
  }

  // --- Rendering Canvas Graphics ---
  function draw() {
    const pulse = Math.sin(performance.now() / 180);
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    ctx.fillStyle = '#0c031d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#250b46';
    ctx.lineWidth = 1;
    for (let i = 0; i < GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * TILE_SIZE, 0);
      ctx.lineTo(i * TILE_SIZE, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * TILE_SIZE);
      ctx.lineTo(canvas.width, i * TILE_SIZE);
      ctx.stroke();
    }

    if (food.type === 'special') {
      ctx.shadowBlur = 14;
      ctx.shadowColor = '#ff4fd8';
      ctx.fillStyle = '#ff4fd8';
      ctx.beginPath();
      ctx.arc(food.x * TILE_SIZE + TILE_SIZE / 2, food.y * TILE_SIZE + TILE_SIZE / 2, (TILE_SIZE / 2) - 2 + pulse, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.shadowBlur = 9 + pulse * 4;
      ctx.shadowColor = '#b967ff';
      ctx.fillStyle = '#b967ff';
      ctx.fillRect(food.x * TILE_SIZE + 3, food.y * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
    }

    snake.forEach((segment, index) => {
      if (index === 0) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#d7a2ff';
        ctx.fillStyle = '#d7a2ff';
      } else {
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'hsl(' + (278 + Math.min(index * 1.6, 22)) + ', 82%, ' + (58 - Math.min(index * 0.7, 19)) + '%)';
      }

      const x = segment.x * TILE_SIZE + 1;
      const y = segment.y * TILE_SIZE + 1;
      const size = TILE_SIZE - 2;
      ctx.beginPath();
      ctx.roundRect(x, y, size, size, index === 0 ? 6 : 4);
      ctx.fill();

      if (index === 0) {
        ctx.fillStyle = '#16052d';
        const eOffset = 4;
        const eSize = 3;
        let eye1X = x + eOffset, eye1Y = y + eOffset;
        let eye2X = x + size - eOffset - eSize, eye2Y = y + eOffset;

        if (direction.x === 1) {
          eye1X = x + size - eOffset - eSize; eye1Y = y + eOffset;
          eye2X = x + size - eOffset - eSize; eye2Y = y + size - eOffset - eSize;
        } else if (direction.x === -1) {
          eye1X = x + eOffset; eye1Y = y + eOffset;
          eye2X = x + eOffset; eye2Y = y + size - eOffset - eSize;
        } else if (direction.y === 1) {
          eye1X = x + eOffset; eye1Y = y + size - eOffset - eSize;
          eye2X = x + size - eOffset - eSize; eye2Y = y + size - eOffset - eSize;
        }

        ctx.fillRect(eye1X, eye1Y, eSize, eSize);
        ctx.fillRect(eye2X, eye2Y, eSize, eSize);
      }
    });

    ctx.shadowBlur = 0;
    particles.forEach(pt => {
      ctx.globalAlpha = Math.max(pt.life, 0);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.s, pt.s);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function spawnParticles(gx, gy, color, n) {
    const cx = gx * TILE_SIZE + TILE_SIZE / 2;
    const cy = gy * TILE_SIZE + TILE_SIZE / 2;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.8 + Math.random() * 2.2;
      particles.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: 2 + Math.random() * 2, life: 1, color });
    }
  }

  // --- Controls ---
  function setDirection(newX, newY) {
    const last = dirQueue.length ? dirQueue[dirQueue.length - 1] : direction;
    if (newX !== 0 && last.x === -newX) return;
    if (newY !== 0 && last.y === -newY) return;
    if (last.x === newX && last.y === newY) return;
    if (dirQueue.length < 2) dirQueue.push({ x: newX, y: newY });
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();

    if (!isRunning && (e.key === 'Enter' || e.key === ' ')) {
      if (!gameOverOverlay.classList.contains('hidden') || !startOverlay.classList.contains('hidden')) startGame();
      return;
    }

    switch (e.key) {
      case 'ArrowUp': case 'w': case 'W': setDirection(0, -1); break;
      case 'ArrowDown': case 's': case 'S': setDirection(0, 1); break;
      case 'ArrowLeft': case 'a': case 'A': setDirection(-1, 0); break;
      case 'ArrowRight': case 'd': case 'D': setDirection(1, 0); break;
      case ' ': pauseGame(); break;
    }
  });

  btnUp.addEventListener('click', () => setDirection(0, -1));
  btnDown.addEventListener('click', () => setDirection(0, 1));
  btnLeft.addEventListener('click', () => setDirection(-1, 0));
  btnRight.addEventListener('click', () => setDirection(1, 0));

  let touchStartX = 0, touchStartY = 0;
  canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  canvas.addEventListener('touchend', (e) => {
    const diffX = e.changedTouches[0].screenX - touchStartX;
    const diffY = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(diffX) > Math.abs(diffY)) {
      if (Math.abs(diffX) > 30) setDirection(diffX > 0 ? 1 : -1, 0);
    } else if (Math.abs(diffY) > 30) {
      setDirection(0, diffY > 0 ? 1 : -1);
    }
  }, { passive: true });

  startButton.addEventListener('click', startGame);
  restartButton.addEventListener('click', startGame);
  resumeButton.addEventListener('click', pauseGame);
  pauseBtn.addEventListener('click', pauseGame);

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
      soundText.textContent = 'Audio On';
      soundIcon.innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
      playSoundEffect('click');
    } else {
      soundText.textContent = 'Audio Off';
      soundIcon.innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';
    }
  });

  difficultySelect.addEventListener('change', () => {
    playSoundEffect('click');
    if (isRunning && !isPaused) {
      currentSpeed = SPEED_SETTINGS[difficultySelect.value] || SPEED_SETTINGS.MEDIUM;
      clearInterval(gameInterval);
      gameInterval = setInterval(gameLoop, currentSpeed);
    }
  });

  function handleResize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    TILE_SIZE = rect.width / GRID_SIZE;
    if (!isRunning) draw();
  }
  window.addEventListener('resize', handleResize);

  updateScoreUI();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && isRunning && !isPaused) pauseGame();
  });

  function frame() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.05;
      pt.life -= 0.025;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    if (shake > 0) shake = Math.max(0, shake - 0.6);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
});
