export class Game {
  constructor(canvas, level, hud, onGameOver, onTick) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hud = hud;
    this.onGameOver = onGameOver;
    this.onTick = onTick;

    this.running = false;
    this.timestamp = 0;
    this.dt = 0;

    this.input = { left: false, right: false, up: false, down: false };

    this.world = {
      roadWidth: 240,
      laneCount: 3,
      laneMarkWidth: 4,
      laneMarkLength: 24,
      laneGap: 24,
      sideMargin: 30,
      scroll: 0,
    };

    this.player = {
      x: 0,
      y: 0,
      w: 32,
      h: 54,
      baseSpeed: 120,
      maxSpeed: 420,
      accel: 220,
      brake: 420,
      steer: 180,
      color: '#4cc2ff',
      alive: true,
    };

    this.obstacles = [];
    this.particles = [];
    this.score = 0;

    this.loadLevel(level);
    this.restart();
    this.loop = this.loop.bind(this);
  }

  loadLevel(level) {
    this.level = JSON.parse(JSON.stringify(level));
    this.world.laneCount = level.lanes;
    this.player.baseSpeed = level.player.baseSpeed;
    this.player.maxSpeed = level.player.maxSpeed;
    this.player.color = level.player.color || '#4cc2ff';
    this.obstacles = [];
    this.spawnTimer = 0;
    this.score = 0;
    this.player.alive = true;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.timestamp = performance.now();
    requestAnimationFrame(this.loop);
  }
  pause() { this.running = false; }
  restart() {
    this.player.x = this.canvas.width / 2;
    this.player.y = this.canvas.height - 90;
    this.player.speed = this.player.baseSpeed;
    this.world.scroll = 0;
    this.obstacles.length = 0;
    this.particles.length = 0;
    this.score = 0;
    this.player.alive = true;
  }

  loop(now) {
    if (!this.running) return;
    this.dt = Math.min(0.033, (now - this.timestamp) / 1000);
    this.timestamp = now;

    this.update(this.dt);
    this.render();

    requestAnimationFrame(this.loop);
  }

  update(dt) {
    // Input
    if (this.input.left) this.player.x -= this.player.steer * dt;
    if (this.input.right) this.player.x += this.player.steer * dt;
    if (this.input.up) this.player.speed += this.player.accel * dt;
    if (this.input.down) this.player.speed -= this.player.brake * dt;

    // Clamp speed and bounds
    this.player.speed = Math.max(60, Math.min(this.player.speed, this.player.maxSpeed));

    const roadLeft = (this.canvas.width - this.world.roadWidth) / 2;
    const roadRight = roadLeft + this.world.roadWidth;
    this.player.x = Math.max(roadLeft + 16, Math.min(this.player.x, roadRight - 16));

    // World scrolling
    this.world.scroll += this.player.speed * dt;

    // Spawn obstacles
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = randomRange(this.level.spawn.minDelay, this.level.spawn.maxDelay);
      const lane = Math.floor(Math.random() * this.world.laneCount);
      const laneWidth = this.world.roadWidth / this.world.laneCount;
      const x = roadLeft + laneWidth * lane + laneWidth / 2;
      const w = 34, h = 56;

      this.obstacles.push({
        x, y: -80,
        w, h,
        speed: randomRange(this.level.obstacle.minSpeed, this.level.obstacle.maxSpeed),
        color: randomPick(this.level.obstacle.colors),
      });
    }

    // Move obstacles
    for (const o of this.obstacles) {
      o.y += (this.player.speed - o.speed) * dt;
    }
    // Remove off-screen
    this.obstacles = this.obstacles.filter(o => o.y < this.canvas.height + 80);

    // Collision
    for (const o of this.obstacles) {
      if (rectsOverlap(this.player, o)) {
        this.crash(o);
        break;
      }
    }

    // Score
    this.score += this.player.speed * dt * 0.1;

    // Tick HUD
    this.onTick?.({ speed: this.player.speed, score: this.score });
  }

  crash(o) {
    this.player.alive = false;
    this.running = false;
    this.emitCrashParticles(o.x, o.y);
    this.onGameOver?.();
  }

  emitCrashParticles(x, y) {
    for (let i = 0; i < 40; i++) {
      this.particles.push({
        x, y,
        vx: randomRange(-220, 220),
        vy: randomRange(-220, 220),
        life: randomRange(0.3, 0.9),
        color: randomPick(['#ff5c5c', '#f9a23f', '#ffd166', '#ffffff'])
      });
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Road
    const roadLeft = (w - this.world.roadWidth) / 2;
    const roadRight = roadLeft + this.world.roadWidth;

    // Background
    gradientRect(ctx, 0, 0, w, h, '#0b1117', '#0e141b');

    // Road body
    roundRect(ctx, roadLeft, 0, this.world.roadWidth, h, 10, '#20252b');

    // Road edges
    ctx.fillStyle = '#323841';
    ctx.fillRect(roadLeft - 8, 0, 8, h);
    ctx.fillRect(roadRight, 0, 8, h);

    // Lane markings (dashed, scrolling)
    const laneWidth = this.world.roadWidth / this.world.laneCount;
    ctx.fillStyle = '#9aa2ad';
    for (let i = 1; i < this.world.laneCount; i++) {
      const x = roadLeft + laneWidth * i;
      const offset = (this.world.scroll % (this.world.laneMarkLength + this.world.laneGap));
      for (let y = -offset; y < h; y += this.world.laneMarkLength + this.world.laneGap) {
        ctx.fillRect(x - this.world.laneMarkWidth / 2, y, this.world.laneMarkWidth, this.world.laneMarkLength);
      }
    }

    // Obstacles
    for (const o of this.obstacles) {
      drawCar(ctx, o.x, o.y, o.w, o.h, o.color);
    }

    // Player
    drawCar(ctx, this.player.x, this.player.y, this.player.w, this.player.h, this.player.color, true);

    // Particles
    this.updateParticles(1 / 60);
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 3, 3);
    }
    ctx.globalAlpha = 1;
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);
  }
}

function drawCar(ctx, cx, cy, w, h, color, isPlayer = false) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  roundRect(ctx, x, y, w, h, 6, isPlayer ? shade(color, -10) : color);

  // Windows
  ctx.fillStyle = '#1f2a33';
  roundRect(ctx, x + 5, y + 8, w - 10, h - 16, 4, '#1f2a33');

  // Highlights
  ctx.fillStyle = isPlayer ? '#7dffa1' : '#ffd166';
  ctx.fillRect(cx - 8, y + 6, 16, 3);
  ctx.fillStyle = isPlayer ? '#7dffa1' : '#ff5c5c';
  ctx.fillRect(cx - 8, y + h - 9, 16, 3);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function gradientRect(ctx, x, y, w, h, c1, c2) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function rectsOverlap(a, b) {
  const ax = a.x - a.w / 2, ay = a.y - a.h / 2;
  const bx = b.x - b.w / 2, by = b.y - b.h / 2;
  return ax < bx + b.w && ax + a.w > bx && ay < by + b.h && ay + a.h > by;
}

function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}
function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function shade(hex, percent) {
  const c = parseInt(hex.replace('#',''), 16);
  const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
  const f = (100 + percent) / 100;
  const nr = Math.max(0, Math.min(255, Math.round(r * f)));
  const ng = Math.max(0, Math.min(255, Math.round(g * f)));
  const nb = Math.max(0, Math.min(255, Math.round(b * f)));
  return '#' + ((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1);
}