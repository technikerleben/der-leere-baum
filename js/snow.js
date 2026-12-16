// Schneefall mit three.js auf einer transparenten Canvas.
import * as THREE from 'three';

export function createSnow(canvas, { count = 700, speed = 1, size = 1 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);

  const pos = new Float32Array(count * 3), depth = new Float32Array(count), phase = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = Math.random() * 2.4 - 1.2;
    pos[i * 3 + 1] = Math.random() * 2.4 - 1.2;
    depth[i] = Math.random();
    phase[i] = Math.random() * 6.28;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('depth', new THREE.BufferAttribute(depth, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uScale: { value: 1 } },
    vertexShader: `
      attribute float depth; varying float vD; uniform float uScale;
      void main(){ vD = depth; gl_Position = vec4(position.xy, 0.0, 1.0);
        gl_PointSize = (2.0 + depth * 7.0) * uScale; }`,
    fragmentShader: `
      varying float vD;
      void main(){ float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.1, d) * (0.35 + vD * 0.6);
        gl_FragColor = vec4(1.0, 1.0, 1.0, a); }`,
  });
  scene.add(new THREE.Points(geo, mat));

  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    mat.uniforms.uScale.value = size * Math.max(0.6, Math.min(w, h) / 500) * renderer.getPixelRatio();
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

  let running = true, last = performance.now(), t = 0;
  const tick = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= dt * speed * (0.06 + depth[i] * 0.16);
      pos[i * 3] += Math.sin(t * 0.8 + phase[i]) * dt * 0.03;
      if (pos[i * 3 + 1] < -1.15) { pos[i * 3 + 1] = 1.15; pos[i * 3] = Math.random() * 2.4 - 1.2; }
    }
    geo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Pausieren statt zerstören: renderer.dispose() einer Instanz friert andere Instanzen ein.
  return {
    pause() { running = false; },
    resume() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } },
  };
}
