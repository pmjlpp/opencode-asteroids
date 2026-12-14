'use strict';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = 800;
const H = 600;

// ── Input ─────────────────────────────────────────────────────────────────────
const keys = {};
const justPressed = {};

window.addEventListener('keydown', e => {
  justPressed[e.code] = !keys[e.code];
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
    e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function pressed(code) {
  const val = justPressed[code];
  justPressed[code] = false;
  return val;
}

// ── Utils ─────────────────────────────────────────────────────────────────────
const wrap  = (v, max) => ((v % max) + max) % max;
const dist  = (a, b)   => Math.hypot(a.x - b.x, a.y - b.y);
const rand  = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// ── Bullet ────────────────────────────────────────────────────────────────────
class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    const SPEED = 520;
    this.vx = Math.cos(angle) * SPEED;
    this.vy = Math.sin(angle) * SPEED;
    this.ttl  = 1.1;
    this.radius = 2;
    this.dead = false;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── Asteroid ──────────────────────────────────────────────────────────────────
const RADII  = [0, 16, 30, 50];   // por tamaño 1, 2, 3
const SPEEDS = [0, 85, 55, 32];   // velocidad base por tamaño
const POINTS = [0, 100, 50, 20];  // puntos por tamaño

class Asteroid {
  constructor(x, y, size = 3) {
    this.x    = x;
    this.y    = y;
    this.size = size;
    this.radius = RADII[size];
    this.dead = false;

    const angle = rand(0, Math.PI * 2);
    const speed = SPEEDS[size] + rand(-15, 15);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.rotSpeed = rand(-1.2, 1.2);
    this.rot = rand(0, Math.PI * 2);

    // Polígono irregular
    const n = randInt(8, 13);
    this.verts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = this.radius * rand(0.6, 1.0);
      this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  update(dt) {
    this.x   = wrap(this.x + this.vx * dt, W);
    this.y   = wrap(this.y + this.vy * dt, H);
    this.rot += this.rotSpeed * dt;
  }

  split() {
    if (this.size <= 1) return [];
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++)
      ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

// ── Estrella fugaz ────────────────────────────────────────────────────────────
class ShootingStar {
  constructor() {
    this.radius = 13;
    this.points = 150;
    this.ttl    = rand(2.5, 4.0);
    this.dead   = false;

    // Aparece en un borde y cruza hacia el interior
    const edge = randInt(0, 3); // 0: izq, 1: der, 2: arriba, 3: abajo
    const margin = this.radius;
    if (edge === 0)      { this.x = -margin; this.y = rand(0, H); }
    else if (edge === 1) { this.x = W + margin; this.y = rand(0, H); }
    else if (edge === 2) { this.x = rand(0, W); this.y = -margin; }
    else                 { this.x = rand(0, W); this.y = H + margin; }

    const target = { x: rand(W * 0.2, W * 0.8), y: rand(H * 0.2, H * 0.8) };
    const angle = Math.atan2(target.y - this.y, target.x - this.x);
    const speed = rand(280, 380);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
  }

  update(dt) {
    this.x   += this.vx * dt;
    this.y   += this.vy * dt;
    this.ttl -= dt;
    const m = this.radius * 2;
    if (this.ttl <= 0 || this.x < -m || this.x > W + m || this.y < -m || this.y > H + m)
      this.dead = true;
  }

  split() { return []; }

  draw() {
    const speed = Math.hypot(this.vx, this.vy) || 1;
    const nx = this.vx / speed;
    const ny = this.vy / speed;
    const tail = 34;

    ctx.save();
    // Estela
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x - nx * tail, this.y - ny * tail);
    ctx.lineTo(this.x - nx * 4, this.y - ny * 4);
    ctx.stroke();

    // Núcleo
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
    ctx.stroke();

    // Destello
    ctx.beginPath();
    ctx.moveTo(this.x - nx * 10, this.y - ny * 10);
    ctx.lineTo(this.x + nx * 5,  this.y + ny * 5);
    ctx.stroke();
    ctx.restore();
  }
}

// ── Skins de la nave ──────────────────────────────────────────────────────────
// Todas mantienen la nariz en ~20px y la cola en ~-12px para no alterar
// las colisiones (ship.radius) ni el origen de las balas (NOSE).
const SKINS = [
  {
    id: 'clasica',
    name: 'CLÁSICA',
    draw() {
      ctx.beginPath();
      ctx.moveTo( 20,  0);   // nariz
      ctx.lineTo(-12, -9);   // ala izquierda
      ctx.lineTo( -7,  0);   // muesca trasera
      ctx.lineTo(-12,  9);   // ala derecha
      ctx.closePath();
      ctx.stroke();
    },
  },
  {
    id: 'dardo',
    name: 'DARDO',
    draw() {
      ctx.beginPath();
      ctx.moveTo( 21,  0);
      ctx.lineTo( -8, -4);
      ctx.lineTo(-12,  0);
      ctx.lineTo( -8,  4);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo( 14, 0);
      ctx.lineTo( -6, 0);
      ctx.stroke();
    },
  },
  {
    id: 'delta',
    name: 'DELTA',
    draw() {
      ctx.beginPath();
      ctx.moveTo( 19,   0);
      ctx.lineTo(-10, -13);
      ctx.lineTo( -5,   0);
      ctx.lineTo(-10,  13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },
  },
  {
    id: 'rombo',
    name: 'ROMBO',
    draw() {
      ctx.beginPath();
      ctx.moveTo( 20,   0);
      ctx.lineTo(  0, -10);
      ctx.lineTo(-12,   0);
      ctx.lineTo(  0,  10);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo( 20, 0);
      ctx.stroke();
    },
  },
];

function drawSkin(skin, x, y, angle, boosted, scale = 1, alpha = 1, triple = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = triple ? '#6BE7FF' : boosted ? '#7CFF6B' : '#fff';
  ctx.fillStyle   = triple
    ? 'rgba(107, 231, 255, 0.18)'
    : boosted ? 'rgba(124, 255, 107, 0.18)' : 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth   = 1.5;
  ctx.lineJoin    = 'round';
  skin.draw();
  ctx.restore();
}

// ── Ship ──────────────────────────────────────────────────────────────────────
class Ship {
  constructor() { this.reset(); }

  reset() {
    this.x      = W / 2;
    this.y      = H / 2;
    this.angle  = -Math.PI / 2;
    this.vx     = 0;
    this.vy     = 0;
    this.radius = 12;
    this.thrusting     = false;
    this.invincible    = 3;
    this.shootCooldown = 0;
    this.speedBoost    = 0;
    this.tripleShot    = 0;
    this.shield        = 0;
    this.dead          = false;
  }

  update(dt) {
    if (this.dead) return;
    if (this.invincible    > 0) this.invincible    -= dt;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.speedBoost    > 0) this.speedBoost    -= dt;
    if (this.tripleShot    > 0) this.tripleShot    -= dt;
    if (this.shield        > 0) this.shield        -= dt;

    const ROT    = 3.5;   // rad/s
    const THRUST = 260 * (this.speedBoost > 0 ? 2 : 1);  // px/s² (x2 con power-up)
    const DRAG   = 0.987;

    if (keys['ArrowLeft'])  this.angle -= ROT * dt;
    if (keys['ArrowRight']) this.angle += ROT * dt;

    this.thrusting = !!keys['ArrowUp'];
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * THRUST * dt;
      this.vy += Math.sin(this.angle) * THRUST * dt;
    }

    this.vx *= DRAG;
    this.vy *= DRAG;
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = 0.2;
    const NOSE = 21;
    const offsets = this.tripleShot > 0 ? [0, 16, 32] : [0];
    const bullets = [];
    for (const off of offsets) {
      const ox = this.x + Math.cos(this.angle) * (NOSE + off);
      const oy = this.y + Math.sin(this.angle) * (NOSE + off);
      bullets.push(new Bullet(ox, oy, this.angle));
    }
    return bullets;
  }

  draw() {
    if (this.dead) return;
    // Parpadeo durante invencibilidad de reaparición
    if (this.invincible > 0 && Math.floor(this.invincible * 8) % 2 === 0) return;

    const boosted = this.speedBoost > 0;
    const triple  = this.tripleShot > 0;

    // Escudo protector
    if (this.shield > 0) {
      const pulse = 0.35 + 0.25 * Math.sin(Date.now() / 120);
      ctx.save();
      ctx.strokeStyle = '#7FE9FF';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawSkin(currentSkin(), this.x, this.y, this.angle, boosted, 1, 1, triple);

    // Llama del propulsor
    if (this.thrusting && Math.random() > 0.35) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(-8 - rand(6, 14), 0);
      ctx.lineTo(-8,  4);
      ctx.lineWidth   = 1.5;
      ctx.strokeStyle = triple
        ? 'rgba(107, 231, 255, 0.9)'
        : boosted ? 'rgba(124, 255, 107, 0.9)' : 'rgba(255, 130, 0, 0.85)';
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ── Partículas (explosión) ────────────────────────────────────────────────────
class Particle {
  constructor(x, y) {
    this.x  = x;
    this.y  = y;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(30, 130);
    this.vx   = Math.cos(angle) * speed;
    this.vy   = Math.sin(angle) * speed;
    this.life = rand(0.4, 1.1);
    this.ttl  = this.life;
    this.dead = false;
  }

  update(dt) {
    this.x  += this.vx * dt;
    this.y  += this.vy * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const alpha = this.ttl / this.life;
    ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05);
    ctx.stroke();
  }
}

// ── Power-up ──────────────────────────────────────────────────────────────────
class PowerUp {
  constructor(x, y, type = 'speed') {
    this.x    = x;
    this.y    = y;
    this.type = type;
    this.radius = 12;
    this.ttl  = 10;
    this.dead = false;

    const angle = rand(0, Math.PI * 2);
    const speed = rand(20, 45);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const alpha = this.ttl < 2 ? Math.max(0.2, this.ttl / 2) : 1;
    const styles = {
      speed:  { color: '#7CFF6B', label: 'V' },
      triple: { color: '#6BE7FF', label: '3' },
      shield: { color: '#7FE9FF', label: 'S' },
    };
    const { color, label } = styles[this.type] || styles.speed;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, this.x, this.y + 1);
    ctx.restore();
  }
}

// ── Estado del juego ──────────────────────────────────────────────────────────
let ship, bullets, asteroids, particles, powerUps, shootingStars;
let score, lives, level;
let state;      // 'playing' | 'dead' | 'gameover'
let deadTimer;
let shootingStarTimer;

// ── Skin activa ───────────────────────────────────────────────────────────────
const SKIN_STORAGE_KEY = 'asteroids.skin';
let skinIndex = loadSkinIndex();
let skinMenuOpen = false;

function currentSkin() { return SKINS[skinIndex]; }

function loadSkinIndex() {
  try {
    const id = localStorage.getItem(SKIN_STORAGE_KEY);
    const i = SKINS.findIndex(s => s.id === id);
    return i >= 0 ? i : 0;
  } catch (_) {
    return 0;  // almacenamiento no disponible (p. ej. file://)
  }
}

function saveSkinIndex() {
  try {
    localStorage.setItem(SKIN_STORAGE_KEY, currentSkin().id);
  } catch (_) { /* almacenamiento no disponible */ }
}

function cycleSkin(step = 1) {
  skinIndex = (skinIndex + step + SKINS.length) % SKINS.length;
  saveSkinIndex();
}

function spawnAsteroids(count) {
  const SAFE_DIST = 130;
  for (let i = 0; i < count; i++) {
    let x, y;
    do {
      x = rand(0, W);
      y = rand(0, H);
    } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);
    asteroids.push(new Asteroid(x, y, 3));
  }
}

function spawnShootingStar() {
  shootingStars.push(new ShootingStar());
}

function initGame() {
  ship             = new Ship();
  bullets          = [];
  asteroids        = [];
  particles        = [];
  powerUps         = [];
  shootingStars    = [];
  score            = 0;
  lives            = 3;
  level            = 1;
  state            = 'playing';
  shootingStarTimer = rand(6, 12);
  spawnAsteroids(4);
}

function nextLevel() {
  level++;
  bullets          = [];
  particles        = [];
  powerUps         = [];
  shootingStars    = [];
  shootingStarTimer = rand(6, 12);
  ship.reset();
  spawnAsteroids(3 + level);
}

function explode(x, y, count = 8) {
  for (let i = 0; i < count; i++) particles.push(new Particle(x, y));
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  lives--;
  if (lives <= 0) {
    state = 'gameover';
  } else {
    state     = 'dead';
    deadTimer = 2;
  }
}

// ── Update ────────────────────────────────────────────────────────────────────
function update(dt) {
  // El menú de skins se atiende antes del resto de la lógica y pausa la partida.
  if (pressed('KeyS')) {
    skinMenuOpen = !skinMenuOpen;
    return;
  }

  if (skinMenuOpen) {
    if (pressed('ArrowLeft'))  cycleSkin(-1);
    if (pressed('ArrowRight')) cycleSkin(1);
    if (pressed('KeyC'))       cycleSkin(1);
    const enter = pressed('Enter'), space = pressed('Space'), esc = pressed('Escape');
    if (enter || space || esc) skinMenuOpen = false;
    return;
  }

  if (pressed('KeyC')) cycleSkin(1);

  if (state === 'gameover') {
    if (pressed('Space')) initGame();
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    return;
  }

  if (state === 'dead') {
    deadTimer -= dt;
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    asteroids.forEach(a => a.update(dt));
    shootingStars.forEach(s => s.update(dt));
    shootingStars = shootingStars.filter(s => !s.dead);
    if (deadTimer <= 0) { state = 'playing'; ship.reset(); }
    return;
  }

  // Disparar
  if (pressed('Space')) {
    bullets.push(...ship.tryShoot());
  }

  shootingStarTimer -= dt;
  if (shootingStarTimer <= 0) {
    spawnShootingStar();
    shootingStarTimer = rand(6, 12);
  }

  ship.update(dt);
  bullets.forEach(b => b.update(dt));
  asteroids.forEach(a => a.update(dt));
  particles.forEach(p => p.update(dt));
  powerUps.forEach(p => p.update(dt));
  shootingStars.forEach(s => s.update(dt));

  bullets       = bullets.filter(b => !b.dead);
  particles     = particles.filter(p => !p.dead);
  powerUps      = powerUps.filter(p => !p.dead);
  shootingStars = shootingStars.filter(s => !s.dead);

  // Nave vs power-up
  for (const p of powerUps) {
    if (!p.dead && dist(ship, p) < ship.radius + p.radius) {
      p.dead = true;
      if (p.type === 'speed') ship.speedBoost = 5;
      else if (p.type === 'triple') ship.tripleShot = 5;
      else if (p.type === 'shield') ship.shield = 6;
    }
  }
  powerUps = powerUps.filter(p => !p.dead);

  // Bala vs asteroide
  const newAsteroids = [];
  for (const b of bullets) {
    for (const a of asteroids) {
      if (!a.dead && !b.dead && dist(b, a) < a.radius) {
        b.dead = true;
        a.dead = true;
        score += POINTS[a.size];
        explode(a.x, a.y, a.size * 5);
        newAsteroids.push(...a.split());
        if (Math.random() < 0.2) {
          const types = ['speed', 'triple', 'shield'];
          const type = types[Math.floor(Math.random() * types.length)];
          powerUps.push(new PowerUp(a.x, a.y, type));
        }
      }
    }
  }
  asteroids = asteroids.filter(a => !a.dead).concat(newAsteroids);
  bullets   = bullets.filter(b => !b.dead);

  // Bala vs estrella fugaz
  for (const b of bullets) {
    for (const s of shootingStars) {
      if (!s.dead && !b.dead && dist(b, s) < s.radius) {
        b.dead = true;
        s.dead = true;
        score += s.points;
        explode(s.x, s.y, 6);
      }
    }
  }
  shootingStars = shootingStars.filter(s => !s.dead);
  bullets       = bullets.filter(b => !b.dead);

  // Nave vs asteroide
  if (ship.invincible <= 0 && ship.shield <= 0) {
    for (const a of asteroids) {
      if (dist(ship, a) < ship.radius + a.radius * 0.82) {
        killShip();
        break;
      }
    }
  }

  // Nave vs estrella fugaz
  if (ship.invincible <= 0 && ship.shield <= 0 && state === 'playing') {
    for (const s of shootingStars) {
      if (!s.dead && dist(ship, s) < ship.radius + s.radius * 0.82) {
        killShip();
        break;
      }
    }
  }

  // Nivel completado
  if (asteroids.length === 0) nextLevel();
}

// ── Draw ──────────────────────────────────────────────────────────────────────
function drawLifeIcon(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth   = 1.2;
  ctx.lineJoin    = 'round';
  ctx.beginPath();
  ctx.moveTo( 9,  0);
  ctx.lineTo(-6, -5);
  ctx.lineTo(-3,  0);
  ctx.lineTo(-6,  5);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '15px monospace';

  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${score}`, 14, 26);

  ctx.textAlign = 'center';
  ctx.fillText(`NIVEL ${level}`, W / 2, 26);

  for (let i = 0; i < lives; i++)
    drawLifeIcon(W - 16 - i * 22, 18);

  let hudY = 48;
  ctx.font = '14px monospace';

  if (ship && !ship.dead && ship.speedBoost > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7CFF6B';
    ctx.fillText(`VELOCIDAD ${Math.ceil(ship.speedBoost)}s`, 14, hudY);
    hudY += 18;
  }

  if (ship && !ship.dead && ship.tripleShot > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6BE7FF';
    ctx.fillText(`TRIPLE ${Math.ceil(ship.tripleShot)}s`, 14, hudY);
    hudY += 18;
  }

  if (ship && !ship.dead && ship.shield > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7FE9FF';
    ctx.fillText(`ESCUDO ${Math.ceil(ship.shield)}s`, 14, hudY);
  }

  ctx.textAlign = 'left';
  ctx.font = '12px monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText(`SKIN: ${currentSkin().name}  [S]`, 14, H - 14);
}

function drawOverlay(title, sub) {
  ctx.textAlign   = 'center';
  ctx.fillStyle   = '#fff';
  ctx.font        = 'bold 46px monospace';
  ctx.fillText(title, W / 2, H / 2 - 18);
  ctx.font        = '18px monospace';
  ctx.fillStyle   = 'rgba(255,255,255,0.65)';
  ctx.fillText(sub, W / 2, H / 2 + 22);
}

function drawSkinMenu() {
  const panelW = 480;
  const panelH = 280;
  const px = (W - panelW) / 2;
  const py = (H - panelH) / 2;

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.fillRect(px, py, panelW, panelH);
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, panelW - 1, panelH - 1);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('SKINS', W / 2, py + 44);

  // Vista previa con el mismo renderer que usa la nave en juego
  drawSkin(currentSkin(), W / 2, py + 110, -Math.PI / 2, false, 2.2);

  ctx.font = 'bold 20px monospace';
  ctx.fillText(currentSkin().name, W / 2, py + 170);

  ctx.font = '12px monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText(
    SKINS.map((s, i) => (i === skinIndex ? `‹${s.name}›` : s.name)).join('   '),
    W / 2, py + 194
  );

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('← →  elegir     ENTER / ESPACIO  aceptar', W / 2, py + 230);
  ctx.fillText('ESC  cerrar     C  cambiar rápido', W / 2, py + 252);
  ctx.restore();
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  particles.forEach(p => p.draw());
  asteroids.forEach(a => a.draw());
  shootingStars.forEach(s => s.draw());
  powerUps.forEach(p => p.draw());
  bullets.forEach(b => b.draw());
  ship.draw();

  drawHUD();

  if (state === 'gameover')
    drawOverlay('GAME OVER', `PUNTAJE: ${score}   —   ESPACIO PARA REINICIAR`);

  if (skinMenuOpen) drawSkinMenu();
}

// ── Loop principal ────────────────────────────────────────────────────────────
let lastTime = null;

function loop(ts) {
  const dt = lastTime === null ? 0 : Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

initGame();
requestAnimationFrame(loop);
