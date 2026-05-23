
// =============================
//  getOptimum JUMP — Game Engine
//  Monochrome Chrome Edition
// =============================

const FACTS = [
  "getOptimum uses Random Linear Network Coding (RLNC) — a patented MIT technology — to encode and transmit blockchain data up to 10× faster than traditional methods.",
  "getOptimum's OptimumP2P layer reduces redundant bandwidth traffic across blockchain networks, helping validators cut operational costs significantly.",
  "getOptimum is co-founded by MIT professor Muriel Médard, one of the world's leading experts in network coding and information theory.",
  "deRAM (Decentralized Random Access Memory) is getOptimum's on-chain memory layer — bringing RAM-like speed to decentralized applications.",
  "getOptimum operates as an additive layer: it accelerates existing blockchains without requiring protocol changes or hard forks.",
  "By using getOptimum, validators on L1/L2 chains can improve their staking APY by reducing latency and increasing block propagation speed.",
  "getOptimum's infrastructure is designed for the 'world computer' — acting as the high-speed memory bus between consensus and execution layers.",
  "getOptimum was founded in 2024 and has quickly become one of the most talked-about Web3 infrastructure projects in the blockchain space.",
  "RLNC allows data to be broken into encoded fragments that any node can recombine — making data propagation resilient even if some nodes go offline.",
  "getOptimum targets L1s, L2s, node operators, and dApp developers — anyone who needs faster, cheaper, and more reliable on-chain data access.",
];

const QUESTIONS = [
  {
    question: "What technology does Optimum use to accelerate blockchain data?",
    options: ["Zero-Knowledge Proofs", "Random Linear Network Coding (RLNC)", "Proof of Stake consensus", "Sharding"],
    correct: 1
  },
  {
    question: "How much faster can Optimum deliver blocks compared to gossipsub?",
    options: ["2x faster", "6-20x faster", "100x faster", "Same speed"],
    correct: 1
  },
  {
    question: "What university is Optimum's CEO Muriel Médard affiliated with?",
    options: ["Stanford", "Harvard", "MIT", "Caltech"],
    correct: 2
  },
  {
    question: "What does deRAM stand for?",
    options: ["Decentralized Random Access Memory", "Distributed Relay Access Module", "Decentralized Routing And Messaging", "Digital RAM Extension"],
    correct: 0
  },
  {
    question: "Does Optimum require changes to a blockchain's consensus protocol?",
    options: ["Yes, a hard fork is required", "Only for L2 chains", "No, it works as an additive layer", "Only with PoS chains"],
    correct: 2
  },
  {
    question: "What bandwidth reduction does Optimum achieve vs gossipsub?",
    options: ["10-20%", "50-60%", "~90-95%", "100%"],
    correct: 2
  },
  {
    question: "What year was getOptimum founded?",
    options: ["2020", "2022", "2023", "2024"],
    correct: 3
  },
  {
    question: "What does RLNC allow nodes to do with data fragments?",
    options: ["Delete duplicate data", "Recombine encoded fragments from any node", "Compress data 100x", "Store data permanently on-chain"],
    correct: 1
  },
  {
    question: "What role does Optimum play in the blockchain stack?",
    options: ["Consensus layer", "Execution layer", "Propagation / data acceleration layer", "Storage layer"],
    correct: 2
  },
  {
    question: "Who is the target audience for getOptimum?",
    options: ["Only retail traders", "Validators, node operators, and dApp developers", "Only Ethereum miners", "NFT artists only"],
    correct: 1
  },
];

// Platform colors — monochrome / chrome
const PLATFORM_COLORS = ['#ffffff', '#c0c0c0', '#909090'];
const LETTER_EVERY_JUMPS = 8;

let canvas, ctx;
let W, H;
let player, platforms, letters, particles;
let cameraY, score, bestScore, jumpCount, lettersCollected;
let keys = {};
let gameRunning = false;
let animFrame;
let factsSinceLastQuiz = 0;
let usedQuestionIndices = new Set();
let usedFactIndices = new Set();
let touchLeft = false, touchRight = false;

// Load player image
const playerImg = new Image();
playerImg.src = 'icon.png';

// ---- AUDIO ENGINE (Web Audio API — no files needed) ----
let audioCtx = null;
let musicGain = null;
let musicOscillators = [];
let musicPlaying = false;

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

// -- SFX --
function playJumpSound() {
  ensureAudio();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(400, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.08);
  gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + 0.12);
}

function playCollectSound() {
  ensureAudio();
  const t = audioCtx.currentTime;
  [523, 659, 784].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, t + i * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.15);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t + i * 0.06); osc.stop(t + i * 0.06 + 0.15);
  });
}

function playCorrectSound() {
  ensureAudio();
  const t = audioCtx.currentTime;
  [523, 659, 784, 1047].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, t + i * 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.1 + 0.2);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t + i * 0.1); osc.stop(t + i * 0.1 + 0.2);
  });
}

function playWrongSound() {
  ensureAudio();
  const t = audioCtx.currentTime;
  [300, 200].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.1, t + i * 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.15 + 0.25);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t + i * 0.15); osc.stop(t + i * 0.15 + 0.25);
  });
}

function playGameOverSound() {
  ensureAudio();
  const t = audioCtx.currentTime;
  [400, 350, 300, 200, 150].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, t + i * 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.3);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t + i * 0.12); osc.stop(t + i * 0.12 + 0.3);
  });
}

// -- Background Music (generative loop) --
function startMusic() {
  if (musicPlaying) return;
  ensureAudio();
  musicPlaying = true;
  musicGain = audioCtx.createGain();
  musicGain.gain.value = 0.04;
  musicGain.connect(audioCtx.destination);

  // Bass drone
  const bass = audioCtx.createOscillator();
  bass.type = 'sine';
  bass.frequency.value = 55; // A1
  bass.connect(musicGain);
  bass.start();
  musicOscillators.push(bass);

  // Pad chord (Am7-ish)
  [220, 261.6, 329.6, 392].forEach(freq => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.value = 0.015;
    osc.connect(g).connect(musicGain);
    osc.start();
    musicOscillators.push(osc);
  });

  // Subtle LFO modulation on pad
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.type = 'sine';
  lfo.frequency.value = 0.3;
  lfoGain.gain.value = 3;
  lfo.connect(lfoGain);
  musicOscillators.forEach(osc => lfoGain.connect(osc.frequency));
  lfo.start();
  musicOscillators.push(lfo);
}

function stopMusic() {
  musicPlaying = false;
  musicOscillators.forEach(osc => { try { osc.stop(); } catch(e) {} });
  musicOscillators = [];
  if (musicGain) { musicGain.disconnect(); musicGain = null; }
}

// ---- INIT ----
function initCanvas() {
  canvas = document.getElementById('gameCanvas');
  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
}

function resize() {
  const wrapper = canvas.parentElement;
  W = canvas.width = wrapper.offsetWidth;
  H = canvas.height = wrapper.offsetHeight;
}

// ---- SCREENS ----
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showMenu() {
  gameRunning = false;
  cancelAnimationFrame(animFrame);
  stopMusic();
  document.getElementById('menu-best-score').textContent = bestScore || 0;
  showScreen('menu-screen');
}

function showHowToPlay() { showScreen('howtoplay-screen'); }

function startGame() {
  showScreen('game-screen');
  initGame();
  gameRunning = true;
  cancelAnimationFrame(animFrame);
  startMusic();
  loop();
}

function showGameOver() {
  gameRunning = false;
  cancelAnimationFrame(animFrame);
  stopMusic();
  playGameOverSound();
  document.getElementById('final-score').textContent = score;
  document.getElementById('final-best').textContent = bestScore;
  document.getElementById('final-letters').textContent = lettersCollected;
  showScreen('gameover-screen');
}

// ---- GAME INIT ----
function initGame() {
  bestScore = bestScore || 0;
  score = 0;
  jumpCount = 0;
  lettersCollected = 0;
  particles = [];
  letters = [];
  factsSinceLastQuiz = 0;
  usedQuestionIndices = new Set();
  usedFactIndices = new Set();

  const wrapper = canvas.parentElement;
  W = canvas.width = wrapper.offsetWidth;
  H = canvas.height = wrapper.offsetHeight;

  cameraY = 0;

  // Generate initial platforms with consistent spacing
  platforms = [];
  const PLATFORM_GAP = 75;
  const numInitialPlatforms = Math.ceil((H + 200) / PLATFORM_GAP);
  for (let i = 0; i < numInitialPlatforms; i++) {
    spawnPlatform(H - 80 - i * PLATFORM_GAP);
  }

  // Make the very first platform centered and safe
  platforms[0].type = 'normal';
  platforms[0].x = W / 2 - platforms[0].w / 2;

  // Player starts exactly on top of the first platform
  player = {
    x: platforms[0].x + platforms[0].w / 2,
    y: platforms[0].y - 20,
    w: 40, h: 40,
    vx: 0, vy: 0,
    onGround: false,
    trail: [],
    facingRight: true,
  };

  document.getElementById('score-display').textContent = '0';
  document.getElementById('best-display').textContent = bestScore;
}

function spawnPlatform(y) {
  const type = Math.random() < 0.15 ? 'moving' : Math.random() < 0.1 ? 'fragile' : 'normal';
  const w = 40 + Math.random() * 25;
  // Narrower horizontal spread — platforms closer together
  const margin = 30;
  const x = margin + Math.random() * (W - w - margin * 2);
  platforms.push({
    x, y, w, h: 14,
    type,
    colorIdx: Math.floor(Math.random() * 3),
    glowPhase: Math.random() * Math.PI * 2,
    dir: Math.random() < 0.5 ? 1 : -1,
    speed: 0.6 + Math.random() * 0.8,
    cracked: false,
    alpha: 1,
  });
}

// ---- LETTER ----
function getNextFactIdx() {
  if (usedFactIndices.size >= FACTS.length) usedFactIndices.clear();
  let idx;
  do { idx = Math.floor(Math.random() * FACTS.length); } while (usedFactIndices.has(idx));
  usedFactIndices.add(idx);
  return idx;
}

function getNextQuizIdx() {
  if (usedQuestionIndices.size >= QUESTIONS.length) usedQuestionIndices.clear();
  let idx;
  do { idx = Math.floor(Math.random() * QUESTIONS.length); } while (usedQuestionIndices.has(idx));
  usedQuestionIndices.add(idx);
  return idx;
}

function spawnLetter(x, y) {
  // Force quiz after 3+ consecutive facts
  const forceQuiz = factsSinceLastQuiz >= 3;
  const isQuiz = forceQuiz ? true : (factsSinceLastQuiz >= 1 && Math.random() < 0.35);

  if (isQuiz) {
    factsSinceLastQuiz = 0;
  } else {
    factsSinceLastQuiz++;
  }

  letters.push({
    x, y,
    w: 30, h: 24,
    bobPhase: Math.random() * Math.PI * 2,
    glowPhase: 0,
    factIdx: getNextFactIdx(),
    isQuiz,
    quizIdx: getNextQuizIdx(),
    collected: false,
  });
}

function openLetter(letter) {
  gameRunning = false;
  lettersCollected++;
  spawnCollectParticles(letter.x, letter.y);
  playCollectSound();

  if (letter.isQuiz) {
    openQuiz(QUESTIONS[letter.quizIdx]);
  } else {
    const popup = document.getElementById('letter-popup');
    document.getElementById('letter-fact').textContent = FACTS[letter.factIdx];
    popup.classList.remove('hidden');
  }
}

function closeLetter() {
  document.getElementById('letter-popup').classList.add('hidden');
  gameRunning = true;
  cancelAnimationFrame(animFrame);
  loop();
}

// ---- QUIZ ----
function openQuiz(q) {
  const popup = document.getElementById('quiz-popup');
  document.getElementById('quiz-question').textContent = q.question;
  const optionsEl = document.getElementById('quiz-options');
  const resultEl = document.getElementById('quiz-result');
  resultEl.textContent = '';
  resultEl.className = 'quiz-result';
  optionsEl.innerHTML = '';

  const letters = ['A', 'B', 'C', 'D'];
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.innerHTML = `<span class="opt-letter">${letters[i]}</span> ${opt}`;
    btn.onclick = () => handleQuizAnswer(i, q.correct, btn, optionsEl);
    optionsEl.appendChild(btn);
  });

  popup.classList.remove('hidden');
}

function handleQuizAnswer(selected, correct, btn, container) {
  // Disable all buttons
  container.querySelectorAll('.quiz-option').forEach((b, i) => {
    b.disabled = true;
    b.style.pointerEvents = 'none';
    if (i === correct) b.classList.add('correct');
  });

  const resultEl = document.getElementById('quiz-result');

  if (selected === correct) {
    playCorrectSound();
    resultEl.textContent = '✓ CORRECT! +50 BONUS';
    resultEl.className = 'quiz-result success';
    score += 50;
    // Resume after short delay
    setTimeout(() => {
      document.getElementById('quiz-popup').classList.add('hidden');
      gameRunning = true;
      cancelAnimationFrame(animFrame);
      loop();
    }, 1200);
  } else {
    playWrongSound();
    btn.classList.add('wrong');
    resultEl.textContent = '✗ WRONG ANSWER — YOU FALL!';
    resultEl.className = 'quiz-result fail';
    // Fall after delay
    setTimeout(() => {
      document.getElementById('quiz-popup').classList.add('hidden');
      showGameOver();
    }, 1500);
  }
}

// ---- PARTICLES ----
function spawnJumpParticles(x, y) {
  for (let i = 0; i < 6; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * -2,
      alpha: 1,
      size: 3 + Math.random() * 3,
      color: PLATFORM_COLORS[Math.floor(Math.random() * 3)],
      life: 1,
    });
  }
}

function spawnCollectParticles(x, y) {
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    particles.push({
      x, y,
      vx: Math.cos(angle) * (2 + Math.random() * 3),
      vy: Math.sin(angle) * (2 + Math.random() * 3),
      alpha: 1,
      size: 4 + Math.random() * 4,
      color: '#ffffff',
      life: 1,
    });
  }
}

// ---- PHYSICS ----
const GRAVITY = 0.45;
const JUMP_FORCE = -13;
const MOVE_SPEED = 3.2;
const CAMERA_OFFSET = 0.38;

function update() {
  if (!gameRunning) return;

  // Move — tighter controls
  let moveX = 0;
  if (keys['ArrowLeft'] || keys['a'] || keys['A'] || touchLeft) { moveX = -MOVE_SPEED; player.facingRight = false; }
  if (keys['ArrowRight'] || keys['d'] || keys['D'] || touchRight) { moveX = MOVE_SPEED; player.facingRight = true; }
  player.vx = moveX;
  player.vy += GRAVITY;

  // Wrap horizontally
  player.x += player.vx;
  if (player.x > W + 20) player.x = -20;
  if (player.x < -20) player.x = W + 20;

  player.y += player.vy;

  // Trail
  player.trail.unshift({ x: player.x, y: player.y });
  if (player.trail.length > 8) player.trail.pop();

  // Camera follow upward
  const targetCamY = player.y - H * CAMERA_OFFSET;
  if (targetCamY < cameraY) cameraY = targetCamY;

  // Score
  const newScore = Math.max(0, Math.floor(-cameraY / 10));
  if (newScore > score) score = newScore;
  if (score > bestScore) bestScore = score;
  document.getElementById('score-display').textContent = score;
  document.getElementById('best-display').textContent = bestScore;

  // Platform collisions
  player.onGround = false;
  for (let p of platforms) {
    if (p.type === 'moving') {
      p.x += p.dir * p.speed;
      if (p.x < 0 || p.x + p.w > W) p.dir *= -1;
    }
    p.glowPhase += 0.06;

    if (player.vy > 0 &&
        player.x + player.w / 2 > p.x &&
        player.x - player.w / 2 < p.x + p.w &&
        player.y + player.h / 2 > p.y &&
        player.y - player.h / 2 < p.y + p.h) {

      if (p.type === 'fragile') {
        if (!p.cracked) { p.cracked = true; }
        else {
          p.alpha -= 0.05;
          continue;
        }
      }

      player.y = p.y - player.h / 2;
      player.vy = JUMP_FORCE;
      player.onGround = true;
      jumpCount++;
      playJumpSound();
      spawnJumpParticles(player.x, player.y + player.h / 2);

      // Spawn letter every N jumps
      if (jumpCount % LETTER_EVERY_JUMPS === 0) {
        spawnLetter(p.x + p.w / 2, p.y - 30);
      }
    }
  }

  // Letter collection
  for (let l of letters) {
    if (l.collected) continue;
    l.bobPhase += 0.07;
    l.glowPhase += 0.08;
    const lx = l.x;
    const ly = l.y + Math.sin(l.bobPhase) * 5;
    if (
      Math.abs(player.x - lx) < (player.w / 2 + l.w / 2) &&
      Math.abs(player.y - ly) < (player.h / 2 + l.h / 2)
    ) {
      l.collected = true;
      openLetter(l);
      return;
    }
  }

  // Particles
  for (let p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 0.03;
    p.alpha = p.life;
  }
  particles = particles.filter(p => p.life > 0);

  // Clean up far below platforms
  platforms = platforms.filter(p => p.y - cameraY < H + 100 && p.alpha > 0);
  letters = letters.filter(l => l.y - cameraY < H + 100);

  // Spawn new platforms above with consistent spacing
  let topPlatY = Math.min(...platforms.map(p => p.y));
  const SPAWN_GAP = 75;
  while (topPlatY - cameraY > -200) {
    topPlatY = topPlatY - SPAWN_GAP + (Math.random() * 20 - 10); // 75px ± 10px
    spawnPlatform(topPlatY);
  }

  // Game Over — fell below screen
  if (player.y - cameraY > H + 60) {
    showGameOver();
  }
}

// ---- DRAW — Monochrome / Chrome ----
function draw() {
  ctx.clearRect(0, 0, W, H);

  // Background — pure black with subtle gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#000000');
  bgGrad.addColorStop(1, '#080808');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  const gridSize = 50;
  const gridOffY = ((-cameraY) % gridSize);
  for (let x = 0; x < W; x += gridSize) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = gridOffY; y < H; y += gridSize) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.restore();

  // Platforms — white/chrome
  for (let p of platforms) {
    const py = p.y - cameraY;
    if (py > H + 20 || py < -30) continue;

    const col = PLATFORM_COLORS[p.colorIdx];
    const glow = 0.5 + 0.5 * Math.sin(p.glowPhase);

    ctx.save();
    ctx.globalAlpha = p.alpha !== undefined ? p.alpha : 1;

    // Glow
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 6 + glow * 8;

    // Platform body — chrome gradient
    const grad = ctx.createLinearGradient(p.x, py, p.x, py + p.h);
    grad.addColorStop(0, col);
    grad.addColorStop(1, 'rgba(255,255,255,0.15)');
    ctx.fillStyle = grad;

    const r = 7;
    ctx.beginPath();
    ctx.moveTo(p.x + r, py);
    ctx.lineTo(p.x + p.w - r, py);
    ctx.quadraticCurveTo(p.x + p.w, py, p.x + p.w, py + r);
    ctx.lineTo(p.x + p.w, py + p.h - r);
    ctx.quadraticCurveTo(p.x + p.w, py + p.h, p.x + p.w - r, py + p.h);
    ctx.lineTo(p.x + r, py + p.h);
    ctx.quadraticCurveTo(p.x, py + p.h, p.x, py + p.h - r);
    ctx.lineTo(p.x, py + r);
    ctx.quadraticCurveTo(p.x, py, p.x + r, py);
    ctx.closePath();
    ctx.fill();

    // Crack for fragile
    if (p.type === 'fragile' && p.cracked) {
      ctx.strokeStyle = '#ff3344';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#ff3344';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(p.x + p.w * 0.4, py);
      ctx.lineTo(p.x + p.w * 0.5, py + p.h);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Letters (data packets) — green for facts, yellow for quizzes
  for (let l of letters) {
    if (l.collected) continue;
    const lx = l.x;
    const ly = l.y - cameraY + Math.sin(l.bobPhase) * 5;
    if (ly > H + 30 || ly < -30) continue;

    // Color scheme: green = fact, yellow = quiz
    const letterColor = l.isQuiz ? '#ffd700' : '#44ff88';
    const letterFill = l.isQuiz ? 'rgba(255,215,0,0.12)' : 'rgba(68,255,136,0.12)';
    const letterStroke = l.isQuiz ? 'rgba(255,215,0,0.7)' : 'rgba(68,255,136,0.7)';

    ctx.save();
    const glow2 = 0.5 + 0.5 * Math.sin(l.glowPhase);
    ctx.shadowColor = letterColor;
    ctx.shadowBlur = 10 + glow2 * 10;

    ctx.fillStyle = letterFill;
    ctx.strokeStyle = letterStroke;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(lx - l.w / 2, ly - l.h / 2, l.w, l.h, 4);
    ctx.fill();
    ctx.stroke();

    // Envelope flap V
    ctx.beginPath();
    ctx.moveTo(lx - l.w / 2, ly - l.h / 2);
    ctx.lineTo(lx, ly);
    ctx.lineTo(lx + l.w / 2, ly - l.h / 2);
    ctx.stroke();

    // Icon
    ctx.shadowBlur = 0;
    ctx.fillStyle = letterColor;
    ctx.font = 'bold 13px Outfit';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(l.isQuiz ? '?' : '✉', lx, ly + 4);

    ctx.restore();
  }

  // Particles
  for (let p of particles) {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y - cameraY, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Player trail removed to prevent background glow

  // Player — from PNG image
  const px = player.x;
  const py = player.y - cameraY;

  ctx.save();
  
  const drawW = player.w * 2;
  const drawH = player.h * 2;

  // Flip if not facing right
  if (!player.facingRight) {
    ctx.translate(px, py);
    ctx.scale(-1, 1);
    ctx.drawImage(playerImg, -drawW / 2, -drawH / 2, drawW, drawH);
  } else {
    ctx.drawImage(playerImg, px - drawW / 2, py - drawH / 2, drawW, drawH);
  }
  
  ctx.restore();

  // Jump counter
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = '12px Space Mono, monospace';
  ctx.textAlign = 'left';
  const nextLetter = LETTER_EVERY_JUMPS - (jumpCount % LETTER_EVERY_JUMPS);
  ctx.fillText(`Next packet in ${nextLetter} jumps`, 12, H - 14);
  ctx.restore();
}

// ---- LOOP ----
function loop() {
  if (!gameRunning) return;
  update();
  draw();
  animFrame = requestAnimationFrame(loop);
}

// ---- INPUT ----
window.addEventListener('keydown', e => { keys[e.key] = true; });
window.addEventListener('keyup', e => { keys[e.key] = false; });

// Touch Controls
window.addEventListener('DOMContentLoaded', () => {
  initCanvas();
  bestScore = 0;
  showMenu();

  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    for (let t of e.touches) {
      if (t.clientX < W / 2) touchLeft = true;
      else touchRight = true;
    }
  }, { passive: false });

  canvas.addEventListener('touchend', e => {
    touchLeft = false;
    touchRight = false;
  });

  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    touchLeft = false; touchRight = false;
    for (let t of e.touches) {
      if (t.clientX < W / 2) touchLeft = true;
      else touchRight = true;
    }
  }, { passive: false });
});
