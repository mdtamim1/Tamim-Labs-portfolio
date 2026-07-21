/**
 * bg-scene.js
 * Spider-web particle network — moves with mouse cursor
 * Pure black + cyan/silver line mesh
 */
(function () {
  if (window.self !== window.top) return;

  /* ── Canvas ── */
  const canvas = document.createElement('canvas');
  canvas.id = 'bg-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');

  let W = window.innerWidth;
  let H = window.innerHeight;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width  = W;
    canvas.height = H;
  }
  resize();
  window.addEventListener('resize', () => { resize(); initParticles(); });

  /* ── Mouse ── */
  const mouse = { x: W / 2, y: H / 2, active: false };
  const smoothMouse = { x: W / 2, y: H / 2 };

  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });
  window.addEventListener('mouseleave', () => { mouse.active = false; });

  /* ── Config ── */
  const CONFIG = {
    particleCount: 130,        // number of nodes
    connectDist:   210,        // max distance to draw a line
    mouseConnectDist: 260,     // mouse connects to nodes within this range
    particleSpeed: 0.40,       // base drift speed
    nodeRadius:    2.4,        // dot size
    mouseRepel:    true,
    repelRadius:   130,
    repelStrength: 0.35,
  };

  /* ── Particles ── */
  let particles = [];

  function Particle() {
    this.x  = Math.random() * W;
    this.y  = Math.random() * H;
    this.vx = (Math.random() - 0.5) * CONFIG.particleSpeed;
    this.vy = (Math.random() - 0.5) * CONFIG.particleSpeed;
    this.r  = CONFIG.nodeRadius + Math.random() * 1.5;
    // subtle variance in brightness
    const b = 80 + Math.floor(Math.random() * 80);
    this.color = `rgba(${b+30},${b+80},${b+110},`;
  }

  Particle.prototype.update = function () {
    /* Gentle repel from mouse */
    if (mouse.active) {
      const dx = this.x - smoothMouse.x;
      const dy = this.y - smoothMouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONFIG.repelRadius && dist > 0) {
        const force = (CONFIG.repelRadius - dist) / CONFIG.repelRadius;
        this.vx += (dx / dist) * force * CONFIG.repelStrength;
        this.vy += (dy / dist) * force * CONFIG.repelStrength;
      }
    }

    /* Speed cap */
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    const maxSpeed = CONFIG.particleSpeed * 2.5;
    if (speed > maxSpeed) {
      this.vx = (this.vx / speed) * maxSpeed;
      this.vy = (this.vy / speed) * maxSpeed;
    }

    /* Friction */
    this.vx *= 0.995;
    this.vy *= 0.995;

    this.x += this.vx;
    this.y += this.vy;

    /* Bounce off edges */
    if (this.x < 0)  { this.x = 0;  this.vx *= -1; }
    if (this.x > W)  { this.x = W;  this.vx *= -1; }
    if (this.y < 0)  { this.y = 0;  this.vy *= -1; }
    if (this.y > H)  { this.y = H;  this.vy *= -1; }
  };

  function initParticles() {
    particles = [];
    for (let i = 0; i < CONFIG.particleCount; i++) {
      particles.push(new Particle());
    }
  }
  initParticles();

  /* ── Draw helpers ── */
  function drawLine(x1, y1, x2, y2, alpha, r, g, b, width) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    ctx.lineWidth   = width;
    ctx.stroke();
  }

  function drawDot(x, y, r, alpha, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color + alpha.toFixed(3) + ')';
    ctx.fill();
  }

  /* ── Animate ── */
  function animate() {
    requestAnimationFrame(animate);

    /* Smooth mouse lerp */
    smoothMouse.x += (mouse.x - smoothMouse.x) * 0.08;
    smoothMouse.y += (mouse.y - smoothMouse.y) * 0.08;

    /* Clear — pure black */
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    /* Update particles */
    particles.forEach(p => p.update());

    /* ── Draw connections between particles ── */
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx   = a.x - b.x;
        const dy   = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.connectDist) {
          const alpha = (1 - dist / CONFIG.connectDist) * 0.55;
          drawLine(a.x, a.y, b.x, b.y, alpha, 70, 170, 215, 0.8);
        }
      }
    }

    /* ── Mouse node connections ── */
    if (mouse.active) {
      particles.forEach(p => {
        const dx   = smoothMouse.x - p.x;
        const dy   = smoothMouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.mouseConnectDist) {
          const alpha = (1 - dist / CONFIG.mouseConnectDist) * 0.90;
          /* Bright glowing mouse lines */
          drawLine(smoothMouse.x, smoothMouse.y, p.x, p.y, alpha, 140, 225, 255, 1.2);

          /* Glow on close nodes */
          if (dist < 100) {
            const glow = (1 - dist / 100) * 0.9;
            ctx.shadowBlur  = 14;
            ctx.shadowColor = 'rgba(100,210,255,0.7)';
            drawDot(p.x, p.y, p.r * 3.0, glow, 'rgba(160,230,255,');
            ctx.shadowBlur  = 0;
          }
        }
      });

      /* Draw mouse node itself */
      ctx.shadowBlur  = 24;
      ctx.shadowColor = 'rgba(120,220,255,0.95)';
      drawDot(smoothMouse.x, smoothMouse.y, 5, 1.0, 'rgba(200,245,255,');
      ctx.shadowBlur  = 0;
    }

    /* ── Draw all particle dots ── */
    particles.forEach(p => {
      ctx.shadowBlur  = 4;
      ctx.shadowColor = 'rgba(80,180,220,0.4)';
      drawDot(p.x, p.y, p.r, 0.80, p.color);
      ctx.shadowBlur  = 0;
    });
  }

  animate();

})();
