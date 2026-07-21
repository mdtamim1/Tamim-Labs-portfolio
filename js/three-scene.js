/**
 * three-scene.js
 * PREMIUM 3D HERO — Holographic Design Orb
 * ─ Glowing core sphere with inner nebula shader
 * ─ 3 orbital rings at different angles
 * ─ Orbiting satellite spheres
 * ─ Floating particle constellation
 * ─ Full mouse parallax + reactive tilt
 */

(function () {
  const canvas = document.getElementById('three-scene');
  if (!canvas || typeof THREE === 'undefined' || window.self !== window.top) return;

  /* ─── Renderer ─── */
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.65;

  /* ─── Scene / Camera ─── */
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
  camera.position.set(0, 0, 5.5);

  /* ─── Resize ─── */
  function resize() {
    const rect = canvas.getBoundingClientRect();
    renderer.setSize(rect.width, rect.height);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', () => resize());
  window.addEventListener('load', resize);
  setTimeout(resize, 100);
  setTimeout(resize, 600);

  /* ════════════════════════════════════════════
     MASTER GROUP
  ════════════════════════════════════════════ */
  const masterGroup = new THREE.Group();
  scene.add(masterGroup);

  /* ════════════════════════════════════════════
     1. CORE ORB — Custom Shader (pulsing glow)
  ════════════════════════════════════════════ */
  const orbGeo = new THREE.SphereGeometry(1.25, 64, 64);
  const orbMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime:   { value: 0 },
      uColor1: { value: new THREE.Color('#0a1e38') },
      uColor2: { value: new THREE.Color('#0e3d5a') },
      uGlow:   { value: new THREE.Color('#5cc8f0') },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      uniform float uTime;
      void main() {
        vec3 pos = position;
        pos += normal * 0.02 * sin(uTime * 1.8 + position.y * 6.0);
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vViewPosition = -mvPosition.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      uniform float  uTime;
      uniform vec3   uColor1;
      uniform vec3   uColor2;
      uniform vec3   uGlow;

      void main() {
        /* Fresnel rim glow in view space */
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float rim = 1.0 - max(dot(viewDir, normal), 0.0);
        rim = pow(rim, 2.8);

        /* Animated pulse */
        float pulse = 0.5 + 0.5 * sin(uTime * 1.2 + vViewPosition.y * 0.5);

        /* Base gradient */
        float t   = normal.y * 0.5 + 0.5;
        vec3  col = mix(uColor1, uColor2, t);

        /* Add glow */
        col = mix(col, uGlow, rim * 0.65 + pulse * 0.08);

        float alpha = 0.82 + rim * 0.18;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    side: THREE.FrontSide,
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  masterGroup.add(orb);

  /* Outer glow shell */
  const glowGeo = new THREE.SphereGeometry(1.42, 32, 32);
  const glowMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#5cc8f0') } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPosition.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      uniform float uTime;
      uniform vec3  uColor;
      void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float rim     = 1.0 - max(dot(viewDir, normal), 0.0);
        rim = pow(rim, 3.5);
        float pulse   = 0.7 + 0.3 * sin(uTime * 1.5);
        gl_FragColor  = vec4(uColor, rim * 0.22 * pulse);
      }
    `,
    transparent: true,
    side: THREE.BackSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glowShell = new THREE.Mesh(glowGeo, glowMat);
  masterGroup.add(glowShell);

  /* ════════════════════════════════════════════
     2. WIREFRAME SPHERE OVERLAY
  ════════════════════════════════════════════ */
  const wireSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.27, 20, 20),
    new THREE.MeshBasicMaterial({
      color: 0x5cc8f0,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
    })
  );
  masterGroup.add(wireSphere);

  /* ════════════════════════════════════════════
     3. ORBITAL RINGS
  ════════════════════════════════════════════ */
  function createRing(innerR, outerR, rx, ry, rz, color, opacity, segments) {
    const geo = new THREE.TorusGeometry(innerR, outerR, 3, segments);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.set(rx, ry, rz);
    return ring;
  }

  /* Main equatorial ring */
  const ring1 = createRing(2.1, 0.022, Math.PI / 2, 0, 0, 0x5cc8f0, 0.75, 160);
  /* Tilted ring 1 */
  const ring2 = createRing(2.5, 0.014, 1.0, 0.4, 0.2,   0x9f78e8, 0.50, 140);
  /* Tilted ring 2 */
  const ring3 = createRing(1.75, 0.010, 0.3, 1.1, 0.6,  0x3addb0, 0.40, 120);
  /* Accent dot ring */
  const ring4 = createRing(3.0, 0.008, 0.7, 0.3, 1.1,   0x5cc8f0, 0.25, 100);

  const ringsGroup = new THREE.Group();
  ringsGroup.add(ring1, ring2, ring3, ring4);
  masterGroup.add(ringsGroup);

  /* ════════════════════════════════════════════
     4. ORBITING SATELLITES
  ════════════════════════════════════════════ */
  const satellites = [];

  function addSatellite(orbitR, orbitY, size, color, speed, phaseOffset) {
    const geo  = new THREE.SphereGeometry(size, 16, 16);
    const mat  = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.8,
      roughness: 0.1,
      metalness: 0.9,
    });
    const mesh = new THREE.Mesh(geo, mat);

    /* Glow around satellite */
    const glowGeoS = new THREE.SphereGeometry(size * 2.2, 8, 8);
    const glowMatS = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glowS = new THREE.Mesh(glowGeoS, glowMatS);
    mesh.add(glowS);

    masterGroup.add(mesh);
    satellites.push({ mesh, orbitR, orbitY, speed, phase: phaseOffset });
    return mesh;
  }

  addSatellite(2.1, 0.0,  0.09, 0x5cc8f0, 0.55, 0.0);
  addSatellite(2.1, 0.0,  0.06, 0xffffff, 0.55, Math.PI * 0.5);
  addSatellite(2.1, 0.0,  0.08, 0x5cc8f0, 0.55, Math.PI);
  addSatellite(2.5, 0.4,  0.07, 0x9f78e8, 0.38, 0.8);
  addSatellite(2.5, -0.3, 0.06, 0x3addb0, 0.38, 2.4);
  addSatellite(1.75,0.2,  0.05, 0xffd080, 0.72, 1.2);

  /* ════════════════════════════════════════════
     5. FLOATING PARTICLE HALO
  ════════════════════════════════════════════ */
  const PARTICLE_COUNT = 280;
  const pPositions = new Float32Array(PARTICLE_COUNT * 3);
  const pSizes     = new Float32Array(PARTICLE_COUNT);
  const pColors    = new Float32Array(PARTICLE_COUNT * 3);

  const pColOptions = [
    new THREE.Color('#5cc8f0'),
    new THREE.Color('#9f78e8'),
    new THREE.Color('#3addb0'),
    new THREE.Color('#ffffff'),
    new THREE.Color('#ffd080'),
  ];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    const r     = 2.2 + Math.random() * 2.8;

    pPositions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    pPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pPositions[i * 3 + 2] = r * Math.cos(phi);

    pSizes[i] = 1.5 + Math.random() * 3.5;

    const c = pColOptions[Math.floor(Math.random() * pColOptions.length)];
    pColors[i * 3]     = c.r;
    pColors[i * 3 + 1] = c.g;
    pColors[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute('aSize',    new THREE.BufferAttribute(pSizes, 1));
  pGeo.setAttribute('aColor',   new THREE.BufferAttribute(pColors, 3));

  const pMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSize;
      attribute vec3  aColor;
      varying   vec3  vColor;
      varying   float vAlpha;
      uniform   float uTime;
      void main() {
        vColor = aColor;
        vec3 pos = position;
        pos.y += sin(uTime * 0.6 + position.x * 1.2) * 0.06;
        pos.x += cos(uTime * 0.5 + position.z * 0.9) * 0.06;
        vAlpha = 0.5 + 0.5 * sin(uTime + position.y * 2.0);
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        
        // Prevent size explosion when particles are behind or near the camera
        float depth = max(-mv.z, 0.5);
        gl_PointSize = min(aSize * (120.0 / depth), 25.0);
        if (-mv.z < 0.1) {
          gl_PointSize = 0.0;
        }
        
        gl_Position  = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3  vColor;
      varying float vAlpha;
      void main() {
        vec2  uv = gl_PointCoord - 0.5;
        float d  = length(uv);
        if (d > 0.5) discard;
        float a  = pow(1.0 - d * 2.0, 2.5) * vAlpha;
        gl_FragColor = vec4(vColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const particles = new THREE.Points(pGeo, pMat);
  masterGroup.add(particles);

  /* ════════════════════════════════════════════
     6. FLOATING UI CARD ELEMENTS (design aesthetic)
  ════════════════════════════════════════════ */
  function makeFloatingCard(w, h, d, x, y, z, rx, ry, rz, color, emissive) {
    const geo  = new THREE.BoxGeometry(w, h, d);
    const mat  = new THREE.MeshStandardMaterial({
      color,
      emissive,
      emissiveIntensity: 0.4,
      roughness: 0.05,
      metalness: 0.9,
      transparent: true,
      opacity: 0.82,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    return mesh;
  }

  /* Floating data cards orbiting far from orb */
  const card1 = makeFloatingCard(0.55, 0.34, 0.04, 3.2,  0.6,  0.4,  0.1, -0.6, 0.15, 0x0a1e38, 0x0e3d5a);
  const card2 = makeFloatingCard(0.44, 0.28, 0.04, -3.0, -0.4, 0.6, -0.1,  0.5, 0.1,  0x0d1a2e, 0x1a2050);
  const card3 = makeFloatingCard(0.32, 0.32, 0.04, -0.8, -2.8, 0.5,  0.4,  0.2, 0.05, 0x0a1e38, 0x0e3d5a);

  /* Accent line on each card */
  function addCardAccent(card, color) {
    const lineMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
    const lineGeo = new THREE.BoxGeometry(0.85, 0.012, 0.001);
    const line = new THREE.Mesh(lineGeo, lineMat);
    line.position.y = 0.1;
    card.add(line);
    const line2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.008, 0.001), new THREE.MeshBasicMaterial({ color: 0x444a60, transparent: true, opacity: 0.6 }));
    line2.position.y = 0.04;
    card.add(line2);
  }

  addCardAccent(card1, 0x5cc8f0);
  addCardAccent(card2, 0x9f78e8);
  addCardAccent(card3, 0x3addb0);

  const cardsGroup = new THREE.Group();
  cardsGroup.add(card1, card2, card3);
  masterGroup.add(cardsGroup);

  /* ════════════════════════════════════════════
     7. LIGHTING
  ════════════════════════════════════════════ */
  const ambientLight = new THREE.AmbientLight(0x0a1428, 1.5);
  const keyLight = new THREE.PointLight(0x5cc8f0, 3.5, 12);
  keyLight.position.set(3, 3, 4);
  const rimLight = new THREE.PointLight(0x9f78e8, 2.5, 10);
  rimLight.position.set(-3, -1, 2);
  const fillLight = new THREE.PointLight(0x3addb0, 1.5, 9);
  fillLight.position.set(0, -3, 3);
  scene.add(ambientLight, keyLight, rimLight, fillLight);

  /* ════════════════════════════════════════════
     8. MOUSE INTERACTION
  ════════════════════════════════════════════ */
  const targetRot  = { x: 0, y: 0 };
  const currentRot = { x: 0, y: 0 };

  window.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth  - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    targetRot.y = nx * 0.45;
    targetRot.x = ny * 0.25;
  });

  /* Also canvas-specific pointer for fine detail */
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const nx   = (e.clientX - rect.left) / rect.width  * 2 - 1;
    const ny   = (e.clientY - rect.top)  / rect.height * 2 - 1;
    targetRot.y = nx * 0.6;
    targetRot.x = ny * 0.35;
  });

  /* ════════════════════════════════════════════
     9. ANIMATE
  ════════════════════════════════════════════ */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    /* Smooth mouse rotation */
    currentRot.x += (targetRot.x - currentRot.x) * 0.05;
    currentRot.y += (targetRot.y - currentRot.y) * 0.05;

    /* Master group tilt */
    masterGroup.rotation.x = currentRot.x;
    masterGroup.rotation.y = t * 0.12 + currentRot.y;

    /* Core orb pulse */
    orbMat.uniforms.uTime.value   = t;
    glowMat.uniforms.uTime.value  = t;

    /* Orb gentle float */
    orb.position.y       = Math.sin(t * 0.9) * 0.06;
    glowShell.position.y = orb.position.y;
    wireSphere.position.y = orb.position.y;

    /* Rings spin at different rates */
    ring1.rotation.z = t * 0.18;
    ring2.rotation.z = t * -0.12;
    ring3.rotation.z = t * 0.22;
    ring4.rotation.z = t * -0.08;

    /* Satellite orbits — independent axis */
    satellites.forEach((s, i) => {
      const angle = t * s.speed + s.phase;
      s.mesh.position.x = Math.cos(angle) * s.orbitR;
      s.mesh.position.y = s.orbitY + Math.sin(t * 0.3 + i) * 0.1;
      s.mesh.position.z = Math.sin(angle) * s.orbitR;
      /* Subtle pulse on scale */
      const scale = 1 + 0.15 * Math.sin(t * 2.5 + i * 1.5);
      s.mesh.scale.setScalar(scale);
    });

    /* Particles slow rotation */
    particles.rotation.y = t * 0.04;
    particles.rotation.x = t * 0.02;
    pMat.uniforms.uTime.value = t;

    /* Floating cards sway */
    card1.position.y = 0.6  + Math.sin(t * 0.7)  * 0.12;
    card1.rotation.y = -0.6 + Math.sin(t * 0.4)  * 0.08;
    card2.position.y = -0.4 + Math.sin(t * 0.65 + 1.2) * 0.10;
    card2.rotation.y = 0.5  + Math.sin(t * 0.38 + 0.5) * 0.08;
    card3.position.y = -2.8 + Math.sin(t * 0.75 + 2.1) * 0.12;

    renderer.render(scene, camera);
  }

  animate();

})();
