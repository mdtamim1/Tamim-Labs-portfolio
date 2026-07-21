/**
 * about-scene.js
 * PREMIUM 3D ABOUT SCENE — Geodesic Architectural Scanner
 * ─ Dual-core geodesic octahedrons rotating inside each other
 * ─ Glowing wireframe scan lines
 * ─ Holographic grid rings with ticking markers
 * ─ Mouse position parallax and scroll reactive tilt
 */

(function () {
  const canvas = document.getElementById('about-three-scene');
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
  renderer.toneMappingExposure = 0.8;

  /* ─── Scene / Camera ─── */
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 5.0);

  /* ─── Resize ─── */
  function resize() {
    const rect = canvas.getBoundingClientRect();
    renderer.setSize(rect.width, rect.height);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('load', resize);
  setTimeout(resize, 100);
  setTimeout(resize, 600);

  /* ════════════════════════════════════════════
     MASTER GROUP
  ════════════════════════════════════════════ */
  const masterGroup = new THREE.Group();
  scene.add(masterGroup);

  /* ════════════════════════════════════════════
     1. INNER CORE — Geodesic Wireframe (Octahedron)
  ════════════════════════════════════════════ */
  const innerGeo = new THREE.OctahedronGeometry(0.85, 2);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x9f78e8,
    wireframe: true,
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  masterGroup.add(innerMesh);

  /* Glowing vertices dots for the inner octahedron */
  const vertices = innerGeo.attributes.position.array;
  const pCount = vertices.length / 3;
  const pPositions = new Float32Array(pCount * 3);
  
  for (let i = 0; i < pCount * 3; i++) {
    pPositions[i] = vertices[i];
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  
  const pMat = new THREE.PointsMaterial({
    color: 0x3addb0,
    size: 0.08,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  
  const pointCloud = new THREE.Points(pGeo, pMat);
  innerMesh.add(pointCloud);

  /* ════════════════════════════════════════════
     2. OUTER GEODESIC SHELL (Dodecahedron)
  ════════════════════════════════════════════ */
  const outerGeo = new THREE.IcosahedronGeometry(1.22, 1);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x5cc8f0,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
  });
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  masterGroup.add(outerMesh);

  /* Vertex glow dots for outer shell */
  const outerVertices = outerGeo.attributes.position.array;
  const outerPCount = outerVertices.length / 3;
  const outerPositions = new Float32Array(outerPCount * 3);
  for (let i = 0; i < outerPCount * 3; i++) {
    outerPositions[i] = outerVertices[i];
  }
  
  const outerPGeo = new THREE.BufferGeometry();
  outerPGeo.setAttribute('position', new THREE.BufferAttribute(outerPositions, 3));
  
  const outerPoints = new THREE.Points(outerPGeo, new THREE.PointsMaterial({
    color: 0x5cc8f0,
    size: 0.09,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
  }));
  outerMesh.add(outerPoints);

  /* ════════════════════════════════════════════
     3. LATERAL SCANNER RINGS
  ════════════════════════════════════════════ */
  function createScannerRing(radius, thickness, rx, ry, rz, color, opacity) {
    const geo = new THREE.TorusGeometry(radius, thickness, 3, 60);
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

  const ringY = createScannerRing(1.45, 0.012, Math.PI / 2, 0, 0, 0x3addb0, 0.65);
  const ringX = createScannerRing(1.65, 0.008, 0, Math.PI / 2, 0, 0x9f78e8, 0.45);
  const ringTilt = createScannerRing(1.85, 0.006, 0.7, 0.5, 0.2, 0x5cc8f0, 0.35);

  masterGroup.add(ringY, ringX, ringTilt);

  /* ════════════════════════════════════════════
     4. PARTICLES CLOUD SCAN LINES
  ════════════════════════════════════════════ */
  const dustCount = 80;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = 1.3 + Math.random() * 0.45;
    dustPos[i * 3]     = Math.cos(theta) * r;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 2.2;
    dustPos[i * 3 + 2] = Math.sin(theta) * r;
  }
  
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  
  const dustMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying float vAlpha;
      uniform float uTime;
      void main() {
        vec3 pos = position;
        // Slowly float upward
        pos.y += sin(uTime * 0.3 + position.x * 2.0) * 0.1;
        vAlpha = 0.3 + 0.7 * sin(uTime * 1.5 + position.y * 3.0);
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = 3.5 * (120.0 / -mv.z);
        gl_Position  = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        if (length(uv) > 0.5) discard;
        gl_FragColor = vec4(0.36, 0.78, 0.94, vAlpha * 0.65);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  
  const dust = new THREE.Points(dustGeo, dustMat);
  masterGroup.add(dust);

  /* ════════════════════════════════════════════
     5. LIGHTING
  ════════════════════════════════════════════ */
  const ambientLight = new THREE.AmbientLight(0x0e1422, 1.5);
  const pointLight1 = new THREE.PointLight(0x5cc8f0, 2.5, 8);
  pointLight1.position.set(2, 2, 2);
  const pointLight2 = new THREE.PointLight(0x9f78e8, 2.0, 8);
  pointLight2.position.set(-2, -2, 1);
  scene.add(ambientLight, pointLight1, pointLight2);

  /* ════════════════════════════════════════════
     6. MOUSE & SCROLL ROTATION
  ════════════════════════════════════════════ */
  const mouse = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };

  window.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    target.y = nx * 0.4;
    target.x = ny * 0.3;
  });

  /* ─── Anim loop ─── */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Mouse parallax smoothing
    mouse.x += (target.x - mouse.x) * 0.05;
    mouse.y += (target.y - mouse.y) * 0.05;

    // Apply rotation
    masterGroup.rotation.x = mouse.x;
    masterGroup.rotation.y = t * 0.08 + mouse.y;

    // Spin meshes individually
    innerMesh.rotation.y = -t * 0.18;
    innerMesh.rotation.x = t * 0.06;
    
    outerMesh.rotation.y = t * 0.12;
    outerMesh.rotation.z = -t * 0.08;

    // Torus rings counter-rotations
    ringY.rotation.z = t * 0.35;
    ringX.rotation.x = t * -0.22;
    ringTilt.rotation.z = -t * 0.15;
    
    // Shader animations
    dustMat.uniforms.uTime.value = t;

    // Gentle floating
    masterGroup.position.y = Math.sin(t * 0.8) * 0.05;

    renderer.render(scene, camera);
  }

  animate();

})();
