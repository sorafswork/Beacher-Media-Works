import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SceneKey = 'home' | 'about' | 'services' | 'works' | 'review' | 'faq' | 'contact';

// Pre-allocated math helpers (zero GC inside animation loop)
const _targetPos = new THREE.Vector3();
const _targetScale = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createBeacherStemGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Upright bar of Beacher 'b' with curved bottom cut & rounded top-right corner
  shape.moveTo(-1.02, 0.35);
  shape.lineTo(-1.02, 2.38);
  shape.lineTo(-0.74, 2.38);
  shape.quadraticCurveTo(-0.56, 2.38, -0.56, 2.18);
  shape.lineTo(-0.56, 0.88);
  shape.quadraticCurveTo(-0.78, 0.62, -1.02, 0.35);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geo.translate(0, 0, -0.14);
  return geo;
}

function createCrescentArcGeometry(
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
  segments = 48
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const a = startAngle + (endAngle - startAngle) * t;
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = segments; i >= 0; i--) {
    const t = i / segments;
    const a = startAngle + (endAngle - startAngle) * t;
    // Taper smoothly near ends to echo the Beacher swept swoosh
    const taper = Math.sin(t * Math.PI);
    const r = THREE.MathUtils.lerp(outerR - 0.02, innerR, Math.pow(taper, 0.45));
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geo.translate(0, 0, -0.12);
  return geo;
}

export class StorySceneManager {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private clock: THREE.Clock;
  private frameId = 0;
  private disposed = false;

  // Root continuous sculpture group
  private sculptureRoot: THREE.Group;
  private beacherEmblemGroup: THREE.Group;
  private gyroGroup: THREE.Group;
  private gyroRingA: THREE.Mesh;
  private gyroRingB: THREE.Mesh;
  private coreNucleus: THREE.Mesh;
  private serviceNodes: THREE.Mesh[] = [];
  private serviceSpokes: THREE.LineSegments;
  private portfolioPlanes: THREE.Group[] = [];
  private monolithFrame: THREE.Mesh;

  // Scroll & pointer state
  private targetScrollProgress = 0; // 0..1 across 7 scenes
  private smoothScrollProgress = 0;
  private pointerX = 0;
  private pointerY = 0;
  private smoothPointerX = 0;
  private smoothPointerY = 0;
  private reducedMotion = false;

  private disposables: Array<{ dispose: () => void }> = [];
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private onContextLostCallback?: () => void;

  constructor(container: HTMLElement, opts?: { reducedMotion?: boolean; onContextLost?: () => void }) {
    this.container = container;
    this.reducedMotion = Boolean(opts?.reducedMotion);
    this.onContextLostCallback = opts?.onContextLost;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.clock = new THREE.Clock();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = false;

    const canvas = this.renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x090909, 0.042);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.camera.position.set(0, 0.15, 8.2);

    // Studio environment reflection
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // 3-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x181010, 0.55);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1eb, 2.2);
    keyLight.position.set(5, 6, 7);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xed292e, 2.4);
    rimLight.position.set(-6, 3, -4);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x9ca3af, 0.8);
    fillLight.position.set(0, -5, 4);
    this.scene.add(fillLight);

    // Materials (calibrated PBR values)
    const brandCrimsonMat = new THREE.MeshPhysicalMaterial({
      color: 0xed292e,
      metalness: 0.78,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      anisotropy: 0.6,
    });
    const darkTitaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b1b1b,
      metalness: 0.88,
      roughness: 0.28,
      clearcoat: 0.4,
    });
    const brushedSilverMat = new THREE.MeshStandardMaterial({
      color: 0xa0a0a0,
      metalness: 0.9,
      roughness: 0.32,
    });
    const spokeLineMat = new THREE.LineBasicMaterial({
      color: 0xed292e,
      transparent: true,
      opacity: 0.35,
    });
    this.disposables.push(brandCrimsonMat, darkTitaniumMat, brushedSilverMat, spokeLineMat);

    // Root sculpture hierarchy
    this.sculptureRoot = new THREE.Group();
    this.scene.add(this.sculptureRoot);

    // 1. Original Beacher 'b' Emblem Group (Parts 1-3)
    this.beacherEmblemGroup = new THREE.Group();
    const stemGeo = createBeacherStemGeometry();
    const outerArcGeo = createCrescentArcGeometry(1.18, 0.84, Math.PI * 0.16, Math.PI * 1.66);
    const innerArcGeo = createCrescentArcGeometry(1.02, 0.74, -Math.PI * 0.62, Math.PI * 0.44);
    this.disposables.push(stemGeo, outerArcGeo, innerArcGeo);

    const stemMesh = new THREE.Mesh(stemGeo, brandCrimsonMat);
    const outerArcMesh = new THREE.Mesh(outerArcGeo, brandCrimsonMat);
    const innerArcMesh = new THREE.Mesh(innerArcGeo, brandCrimsonMat);
    outerArcMesh.position.set(0.08, -0.25, 0);
    innerArcMesh.position.set(0.08, -0.25, 0.03);
    stemMesh.position.set(0.08, -0.25, 0);

    this.beacherEmblemGroup.add(stemMesh, outerArcMesh, innerArcMesh);
    this.sculptureRoot.add(this.beacherEmblemGroup);

    // 2. Identity Gyroscope & Core Nucleus (Parts 4-6)
    this.gyroGroup = new THREE.Group();
    const coreGeo = new THREE.OctahedronGeometry(0.42, 2);
    const ringAGeo = new THREE.TorusGeometry(1.52, 0.032, 16, 96);
    const ringBGeo = new THREE.TorusGeometry(1.88, 0.022, 16, 96);
    this.disposables.push(coreGeo, ringAGeo, ringBGeo);

    this.coreNucleus = new THREE.Mesh(coreGeo, darkTitaniumMat);
    this.coreNucleus.position.set(0.08, -0.25, 0);
    this.gyroRingA = new THREE.Mesh(ringAGeo, brushedSilverMat);
    this.gyroRingA.position.set(0.08, -0.25, 0);
    this.gyroRingB = new THREE.Mesh(ringBGeo, brandCrimsonMat);
    this.gyroRingB.position.set(0.08, -0.25, 0);

    this.gyroGroup.add(this.coreNucleus, this.gyroRingA, this.gyroRingB);
    this.sculptureRoot.add(this.gyroGroup);

    // 3. 10-Node Marketing Ecosystem Satellites + Spokes (Scene 03 Services)
    const satGeo = new THREE.IcosahedronGeometry(0.14, 1);
    this.disposables.push(satGeo);
    const spokePositions = new Float32Array(10 * 2 * 3);
    for (let i = 0; i < 10; i++) {
      const node = new THREE.Mesh(satGeo, i % 3 === 0 ? brandCrimsonMat : brushedSilverMat);
      node.scale.setScalar(0.001);
      this.sculptureRoot.add(node);
      this.serviceNodes.push(node);
    }
    const spokeGeo = new THREE.BufferGeometry();
    spokeGeo.setAttribute('position', new THREE.BufferAttribute(spokePositions, 3));
    this.disposables.push(spokeGeo);
    this.serviceSpokes = new THREE.LineSegments(spokeGeo, spokeLineMat);
    this.sculptureRoot.add(this.serviceSpokes);

    // 4. 5 Architectural Portfolio Planes (Scene 04 Our Works)
    const planeGeo = new THREE.BoxGeometry(0.76, 1.04, 0.04);
    const trimGeo = new THREE.BoxGeometry(0.78, 0.035, 0.055);
    this.disposables.push(planeGeo, trimGeo);
    for (let i = 0; i < 5; i++) {
      const cardGroup = new THREE.Group();
      const body = new THREE.Mesh(planeGeo, darkTitaniumMat);
      const topTrim = new THREE.Mesh(trimGeo, brandCrimsonMat);
      topTrim.position.y = 0.51;
      cardGroup.add(body, topTrim);
      cardGroup.scale.setScalar(0.001);
      this.sculptureRoot.add(cardGroup);
      this.portfolioPlanes.push(cardGroup);
    }

    // 5. Clarity Aperture Frame (Scene 06 FAQ)
    const monolithGeo = new THREE.TorusGeometry(1.45, 0.05, 4, 4);
    this.disposables.push(monolithGeo);
    this.monolithFrame = new THREE.Mesh(monolithGeo, darkTitaniumMat);
    this.monolithFrame.rotation.z = Math.PI / 4;
    this.monolithFrame.scale.setScalar(0.001);
    this.sculptureRoot.add(this.monolithFrame);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });

    this.startLoop();
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.stopLoop();
    this.onContextLostCallback?.();
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  public setScrollProgress(progress: number): void {
    this.targetScrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  private updateSceneMorph(elapsed: number, dt: number): void {
    // Smooth scroll & pointer damping
    const dampSpeed = this.reducedMotion ? 10 : 5.5;
    this.smoothScrollProgress = THREE.MathUtils.damp(
      this.smoothScrollProgress,
      this.targetScrollProgress,
      dampSpeed,
      dt
    );
    this.smoothPointerX = THREE.MathUtils.damp(this.smoothPointerX, this.pointerX, 4, dt);
    this.smoothPointerY = THREE.MathUtils.damp(this.smoothPointerY, this.pointerY, 4, dt);

    // Map 0..1 across 7 scenes (indices 0..6)
    const p = this.smoothScrollProgress * 6;
    const isDesktop = (this.container.clientWidth || window.innerWidth) >= 1024;

    // Influence weights per scene (smooth bell curves)
    const wHome = Math.max(0, 1 - Math.abs(p - 0));
    const wAbout = Math.max(0, 1 - Math.abs(p - 1));
    const wServices = Math.max(0, 1 - Math.abs(p - 2));
    const wWorks = Math.max(0, 1 - Math.abs(p - 3));
    const wReview = Math.max(0, 1 - Math.abs(p - 4));
    const wFaq = Math.max(0, 1 - Math.abs(p - 5));
    const wContact = Math.max(0, 1 - Math.abs(p - 6));

    // Root horizontal choreography so 3D sculpture pairs gracefully with text layouts
    const shiftX = isDesktop
      ? wHome * 2.15 +
        wAbout * -2.2 +
        wServices * 2.1 +
        wWorks * -2.3 +
        wReview * 2.0 +
        wFaq * -2.1 +
        wContact * 2.2
      : 0;
    const shiftY = isDesktop ? 0.05 : 0.35;

    this.sculptureRoot.position.x = THREE.MathUtils.damp(this.sculptureRoot.position.x, shiftX, 5, dt);
    this.sculptureRoot.position.y = THREE.MathUtils.damp(this.sculptureRoot.position.y, shiftY, 5, dt);

    const idleRot = this.reducedMotion ? 0 : elapsed * 0.28;
    const pointerTiltX = this.reducedMotion ? 0 : this.smoothPointerY * 0.16;
    const pointerTiltY = this.reducedMotion ? 0 : this.smoothPointerX * 0.24;

    // 1. Original Beacher 'b' Mark: strong in Home (0), softens in middle, returns cleanly in Contact (6)
    const emblemPresence = THREE.MathUtils.clamp(wHome * 1.1 + wAbout * 0.45 + wContact * 1.05 + 0.18, 0.18, 1.05);
    _targetScale.setScalar(emblemPresence);
    this.beacherEmblemGroup.scale.lerp(_targetScale, 1 - Math.exp(-6 * dt));
    this.beacherEmblemGroup.rotation.y =
      Math.sin(idleRot * 0.7) * 0.24 * (wHome + wContact) + pointerTiltY + p * 0.35;
    this.beacherEmblemGroup.rotation.x = pointerTiltX * 0.6;

    // 2. Gyroscope & Core Nucleus: blooms in About (1) and Review (4)
    const gyroScale = THREE.MathUtils.clamp(
      0.32 + wAbout * 0.82 + wServices * 0.55 + wReview * 0.92 + wContact * 0.4,
      0.32,
      1.15
    );
    this.gyroGroup.scale.setScalar(THREE.MathUtils.damp(this.gyroGroup.scale.x, gyroScale, 5, dt));
    this.gyroRingA.rotation.x = Math.PI * 0.32 + idleRot * 0.55 + wReview * 0.6;
    this.gyroRingA.rotation.y = idleRot * 0.4 + p * 0.5;
    this.gyroRingB.rotation.x = -Math.PI * 0.28 + wAbout * 0.7 - idleRot * 0.45;
    this.gyroRingB.rotation.z = idleRot * 0.35;
    this.coreNucleus.rotation.y = idleRot * 0.9;
    this.coreNucleus.rotation.x = idleRot * 0.5;

    // 3. 10-Node Marketing Ecosystem (Scene 03 Services)
    const nodePresence = THREE.MathUtils.clamp(wServices * 1.15 + wAbout * 0.25 + wReview * 0.35, 0.001, 1.1);
    const spokePositions = this.serviceSpokes.geometry.attributes.position as THREE.BufferAttribute;
    const arr = spokePositions.array as Float32Array;
    const radius = 1.5 + wServices * 0.95;

    for (let i = 0; i < 10; i++) {
      const node = this.serviceNodes[i];
      const angle = (i / 10) * Math.PI * 2 + idleRot * 0.42;
      const elevation = Math.sin(angle * 2 + elapsed * 0.7) * (0.35 * wServices + 0.1);
      _targetPos.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.78 - 0.2, elevation);
      node.position.lerp(_targetPos, 1 - Math.exp(-6 * dt));
      node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, nodePresence, 6, dt));
      node.rotation.y = idleRot + i;

      // Update connecting spoke from nucleus center
      const idx = i * 6;
      arr[idx] = 0.08;
      arr[idx + 1] = -0.25;
      arr[idx + 2] = 0;
      arr[idx + 3] = node.position.x * nodePresence;
      arr[idx + 4] = node.position.y * nodePresence;
      arr[idx + 5] = node.position.z * nodePresence;
    }
    spokePositions.needsUpdate = true;
    (this.serviceSpokes.material as THREE.LineBasicMaterial).opacity = THREE.MathUtils.clamp(
      wServices * 0.55 + wReview * 0.2,
      0.0,
      0.6
    );

    // 4. 5 Architectural Portfolio Planes (Scene 04 Our Works)
    const planePresence = THREE.MathUtils.clamp(wWorks * 1.1 + wReview * 0.2, 0.001, 1.05);
    for (let i = 0; i < 5; i++) {
      const card = this.portfolioPlanes[i];
      const offset = i - 2;
      const fanAngle = offset * 0.28 * wWorks;
      _targetPos.set(offset * 0.72 * wWorks, Math.abs(offset) * -0.14 - 0.18, -Math.abs(offset) * 0.32);
      card.position.lerp(_targetPos, 1 - Math.exp(-6 * dt));
      card.rotation.y = THREE.MathUtils.damp(card.rotation.y, -fanAngle + pointerTiltY * 0.5, 5, dt);
      card.rotation.x = THREE.MathUtils.damp(card.rotation.x, pointerTiltX * 0.3, 5, dt);
      card.scale.setScalar(THREE.MathUtils.damp(card.scale.x, planePresence, 6, dt));
    }

    // 5. Clarity Aperture Frame (Scene 06 FAQ)
    const faqPresence = THREE.MathUtils.clamp(wFaq * 1.15 + wContact * 0.2, 0.001, 1.1);
    this.monolithFrame.scale.setScalar(THREE.MathUtils.damp(this.monolithFrame.scale.x, faqPresence, 6, dt));
    this.monolithFrame.rotation.y = idleRot * 0.35 + pointerTiltY * 0.6;
    this.monolithFrame.rotation.x = pointerTiltX * 0.4;
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    this.updateSceneMorph(elapsed, dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private startLoop(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(this.tick, 16);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private stopLoop(): void {
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
  }

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);

    this.disposables.forEach((d) => d.dispose());
    this.envRenderTarget?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
