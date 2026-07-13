const canvas = document.getElementById('three-scene');

if (canvas && typeof THREE !== 'undefined') {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.6, 6.5);

  const group = new THREE.Group();
  scene.add(group);

  const ambientLight = new THREE.AmbientLight(0x9dd9ff, 1.35);
  const pointLight = new THREE.PointLight(0x7ad8ff, 13, 18);
  pointLight.position.set(2, 2.2, 3.2);
  scene.add(ambientLight, pointLight);

  const boardMaterial = new THREE.MeshStandardMaterial({
    color: 0x101622,
    emissive: 0x0d1624,
    roughness: 0.3,
    metalness: 0.45,
    transparent: true,
    opacity: 0.92,
  });

  const panelGeometry = new THREE.BoxGeometry(2.35, 1.45, 0.14);
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0x1f2b3f,
    emissive: 0x2a4a6b,
    roughness: 0.2,
    metalness: 0.6,
  });

  const panels = [];
  const createPanel = (x, y, z, scale, material) => {
    const panel = new THREE.Mesh(panelGeometry, material);
    panel.position.set(x, y, z);
    panel.scale.setScalar(scale);
    group.add(panel);
    panels.push(panel);
    return panel;
  };

  createPanel(0.2, 0.6, 0.1, 1, boardMaterial);
  createPanel(-0.35, -0.15, 0.45, 0.82, accentMaterial);
  createPanel(0.55, -0.55, 0.8, 0.6, accentMaterial);

  const wireframeMaterial = new THREE.LineBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: 0.85 });
  const gridGeometry = new THREE.BufferGeometry();
  const points = [];
  for (let i = -2; i <= 2; i += 0.5) {
    points.push(-2, i, 0, 2, i, 0);
    points.push(i, -2, 0, i, 2, 0);
  }
  gridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const grid = new THREE.LineSegments(gridGeometry, wireframeMaterial);
  grid.position.set(0.1, 0, 0.2);
  grid.rotation.x = Math.PI / 2;
  group.add(grid);

  const ringGeometry = new THREE.TorusGeometry(1.35, 0.04, 12, 80);
  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xb48cff, transparent: true, opacity: 0.8 });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = Math.PI / 2.1;
  ring.position.set(0.1, 0.2, -0.2);
  group.add(ring);

  const logoGeometry = new THREE.BoxGeometry(0.26, 0.26, 0.14);
  const logoMaterial = new THREE.MeshStandardMaterial({ color: 0xf4f6ff, emissive: 0x7ad8ff, roughness: 0.15, metalness: 0.65 });
  const logo = new THREE.Mesh(logoGeometry, logoMaterial);
  logo.position.set(0.8, 0.75, 0.3);
  group.add(logo);

  group.position.set(0, -0.2, 0);
  group.rotation.set(-0.2, 0.4, 0.08);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  resize();
  window.addEventListener('resize', resize);

  let pointerX = 0;
  let pointerY = 0;

  const updatePointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX = x * 0.22;
    pointerY = y * 0.16;
  };

  canvas.addEventListener('pointermove', updatePointer);
  canvas.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
  });

  const clock = new THREE.Clock();

  const animate = () => {
    const elapsed = clock.getElapsedTime();
    group.rotation.y = 0.4 + pointerX * 0.45;
    group.rotation.x = -0.25 + pointerY * 0.22;
    group.position.y = -0.15 + Math.sin(elapsed * 1.2) * 0.08;
    panels.forEach((panel, index) => {
      panel.rotation.z = Math.sin(elapsed * 1.2 + index) * 0.025;
    });
    ring.rotation.z = elapsed * 0.35;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };

  animate();
} else if (canvas) {
  canvas.style.display = 'none';
  const fallback = document.createElement('div');
  fallback.className = 'hero__fallback';
  fallback.setAttribute('aria-hidden', 'true');
  canvas.parentElement?.appendChild(fallback);
}
