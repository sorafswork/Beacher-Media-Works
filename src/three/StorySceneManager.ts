import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SceneKey = 'home' | 'about' | 'services' | 'works' | 'review' | 'faq' | 'contact';
export type IndustryKey = 'real-estate' | 'supermarket' | 'education' | 'healthcare';
export type WorksTabKey = 'projects' | 'industries';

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

function createWorkspaceScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B0B0D';
    ctx.fillRect(0, 0, 512, 320);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 32; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 320);
      ctx.stroke();
    }
    for (let y = 32; y < 320; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Top browser bar
    ctx.fillStyle = '#151518';
    ctx.fillRect(16, 16, 480, 28);
    ctx.fillStyle = '#ED292E';
    ctx.fillRect(28, 26, 42, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(86, 27, 120, 6);

    // Left analytics panel
    ctx.fillStyle = '#141418';
    ctx.fillRect(16, 56, 286, 160);
    ctx.strokeStyle = 'rgba(237,41,46,0.5)';
    ctx.strokeRect(16, 56, 286, 160);

    // Ascending campaign bar chart
    const bars = [48, 72, 60, 92, 114, 130, 146];
    bars.forEach((h, i) => {
      const bx = 34 + i * 36;
      const by = 202 - h;
      ctx.fillStyle = i >= 5 ? '#ED292E' : 'rgba(255,255,255,0.25)';
      ctx.fillRect(bx, by, 20, h);
    });

    // Trend curve overlay
    ctx.strokeStyle = '#ED292E';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    bars.forEach((h, i) => {
      const x = 44 + i * 36;
      const y = 196 - h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Right system blocks
    ctx.fillStyle = '#141418';
    ctx.fillRect(316, 56, 180, 74);
    ctx.fillRect(316, 142, 180, 74);
    ctx.fillStyle = '#ED292E';
    ctx.fillRect(332, 74, 68, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(332, 92, 134, 6);
    ctx.fillRect(332, 106, 98, 6);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(332, 160, 82, 8);
    ctx.fillStyle = 'rgba(237,41,46,0.75)';
    ctx.fillRect(332, 178, 128, 18);

    // Bottom horizontal strip
    ctx.fillStyle = '#151518';
    ctx.fillRect(16, 230, 480, 72);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(32, 248, 180, 8);
    ctx.fillStyle = 'rgba(237,41,46,0.85)';
    ctx.fillRect(32, 268, 290, 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createParticleSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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

  // Morphing Particle Field (Logo <-> Workspace <-> Marketing <-> Contact)
  private morphParticles: THREE.Points;
  private particleCount: number;
  private particleSeeds: Float32Array;

  // Scene 02: Digital Workspace / Laptop Composite
  private workspaceGroup: THREE.Group;
  private workspaceLid: THREE.Group;
  private workspaceTileA: THREE.Mesh;
  private workspaceTileB: THREE.Mesh;

  // Scene 03: Marketing System (10 nodes + spokes + studio frame)
  private serviceNodes: THREE.Mesh[] = [];
  private serviceSpokes: THREE.LineSegments;
  private marketingFrameGroup: THREE.Group;

  // Scene 04: Industries & Portfolio Planes
  private portfolioPlanes: THREE.Group[] = [];
  private industryGroup: THREE.Group;
  private industryModels: Record<IndustryKey, THREE.Group>;

  // Scene 06: Clarity Aperture Frame
  private monolithFrame: THREE.Mesh;

  // Scene 07: Contact Communication Relay
  private contactGroup: THREE.Group;
  private contactArcA: THREE.Mesh;
  private contactArcB: THREE.Mesh;
  private contactBeacon: THREE.Mesh;

  // Scroll, pointer & active UI context
  private targetScrollProgress = 0;
  private smoothScrollProgress = 0;
  private pointerX = 0;
  private pointerY = 0;
  private smoothPointerX = 0;
  private smoothPointerY = 0;
  private reducedMotion = false;
  private worksTab: WorksTabKey = 'projects';
  private activeIndustry: IndustryKey = 'real-estate';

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
    const isMobile = width < 768;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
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

    this.camera = new THREE.PerspectiveCamera(isMobile ? 46 : 42, width / height, 0.1, 100);
    this.camera.position.set(0, 0.15, isMobile ? 9.8 : 8.2);

    // Studio environment reflection
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // 3-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x181010, 0.6);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1eb, 2.25);
    keyLight.position.set(5, 6, 7);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xed292e, 2.5);
    rimLight.position.set(-6, 3, -4);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x9ca3af, 0.85);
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
    const matteSlateMat = new THREE.MeshStandardMaterial({
      color: 0x26262a,
      metalness: 0.45,
      roughness: 0.6,
    });
    const brushedSilverMat = new THREE.MeshStandardMaterial({
      color: 0xb4b4bc,
      metalness: 0.9,
      roughness: 0.28,
    });
    const spokeLineMat = new THREE.LineBasicMaterial({
      color: 0xed292e,
      transparent: true,
      opacity: 0.35,
    });

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const screenTex = createWorkspaceScreenTexture(maxAniso);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.42,
      roughness: 0.2,
      metalness: 0.1,
    });
    const glassTileMat = new THREE.MeshPhysicalMaterial({
      color: 0x18181c,
      metalness: 0.2,
      roughness: 0.15,
      transparent: true,
      opacity: 0.85,
      clearcoat: 0.9,
    });

    this.disposables.push(
      brandCrimsonMat,
      darkTitaniumMat,
      matteSlateMat,
      brushedSilverMat,
      spokeLineMat,
      screenTex,
      screenMat,
      glassTileMat
    );

    // Root sculpture hierarchy
    this.sculptureRoot = new THREE.Group();
    this.scene.add(this.sculptureRoot);

    // 1. Original Beacher 'b' Emblem Group (Home + Brand Ending)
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

    // 2. Identity Gyroscope & Core Nucleus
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

    // 3. Morphing Particle Field (Logo Particles <-> Workspace Stream <-> Contact Relay)
    this.particleCount = isMobile ? 220 : 420;
    const pPositions = new Float32Array(this.particleCount * 3);
    const pColors = new Float32Array(this.particleCount * 3);
    this.particleSeeds = new Float32Array(this.particleCount * 3);
    const redCol = new THREE.Color(0xed292e);
    const whiteCol = new THREE.Color(0xffffff);

    for (let i = 0; i < this.particleCount; i++) {
      const a = (i / this.particleCount) * Math.PI * 2 * 5;
      const r = 1.15 + ((i * 19) % 100) / 100 * 1.45;
      const z = (((i * 37) % 100) / 100 - 0.5) * 1.6;
      this.particleSeeds[i * 3] = a;
      this.particleSeeds[i * 3 + 1] = r;
      this.particleSeeds[i * 3 + 2] = z;

      pPositions[i * 3] = Math.cos(a) * r;
      pPositions[i * 3 + 1] = Math.sin(a) * r;
      pPositions[i * 3 + 2] = z;

      const c = i % 3 === 0 ? redCol : whiteCol;
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const spriteTex = createParticleSpriteTexture();
    const particleMat = new THREE.PointsMaterial({
      size: isMobile ? 0.085 : 0.075,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.disposables.push(particleGeo, spriteTex, particleMat);
    this.morphParticles = new THREE.Points(particleGeo, particleMat);
    this.sculptureRoot.add(this.morphParticles);

    // 4. Composite 6-Part Digital Workspace / Laptop (Scene 02 About)
    this.workspaceGroup = new THREE.Group();
    const baseGeo = new THREE.BoxGeometry(2.3, 0.08, 1.55);
    const keyboardGeo = new THREE.BoxGeometry(1.9, 0.025, 0.78);
    const trackpadGeo = new THREE.BoxGeometry(0.68, 0.026, 0.36);
    const lidGeo = new THREE.BoxGeometry(2.28, 1.46, 0.06);
    const screenPlaneGeo = new THREE.PlaneGeometry(2.08, 1.28);
    const tileGeo = new THREE.BoxGeometry(0.75, 0.48, 0.03);
    this.disposables.push(baseGeo, keyboardGeo, trackpadGeo, lidGeo, screenPlaneGeo, tileGeo);

    const chassisBase = new THREE.Mesh(baseGeo, darkTitaniumMat);
    chassisBase.position.set(0, -0.52, 0.28);
    const keyboardMesh = new THREE.Mesh(keyboardGeo, matteSlateMat);
    keyboardMesh.position.set(0, -0.47, 0.14);
    const trackpadMesh = new THREE.Mesh(trackpadGeo, brandCrimsonMat);
    trackpadMesh.position.set(0, -0.47, 0.74);

    this.workspaceLid = new THREE.Group();
    this.workspaceLid.position.set(0, -0.48, -0.48);
    const lidShell = new THREE.Mesh(lidGeo, darkTitaniumMat);
    lidShell.position.set(0, 0.73, 0);
    const displayPanel = new THREE.Mesh(screenPlaneGeo, screenMat);
    displayPanel.position.set(0, 0.73, 0.036);
    this.workspaceLid.add(lidShell, displayPanel);

    this.workspaceTileA = new THREE.Mesh(tileGeo, glassTileMat);
    this.workspaceTileA.position.set(-1.35, 0.55, 0.25);
    this.workspaceTileB = new THREE.Mesh(tileGeo, brandCrimsonMat);
    this.workspaceTileB.scale.set(0.7, 0.7, 1);
    this.workspaceTileB.position.set(1.38, 0.22, 0.35);

    this.workspaceGroup.add(
      chassisBase,
      keyboardMesh,
      trackpadMesh,
      this.workspaceLid,
      this.workspaceTileA,
      this.workspaceTileB
    );
    this.workspaceGroup.scale.setScalar(0.001);
    this.sculptureRoot.add(this.workspaceGroup);

    // 5. Marketing System Ecosystem (10 Nodes + Spokes + Lens/Web Frame)
    const satGeo = new THREE.IcosahedronGeometry(0.14, 1);
    const spokeGeo = new THREE.BufferGeometry();
    const spokePositions = new Float32Array(10 * 2 * 3);
    spokeGeo.setAttribute('position', new THREE.BufferAttribute(spokePositions, 3));
    const lensRingGeo = new THREE.TorusGeometry(0.95, 0.045, 16, 64);
    const innerShutterGeo = new THREE.TorusGeometry(0.62, 0.024, 12, 48);
    this.disposables.push(satGeo, spokeGeo, lensRingGeo, innerShutterGeo);

    for (let i = 0; i < 10; i++) {
      const node = new THREE.Mesh(satGeo, i % 3 === 0 ? brandCrimsonMat : brushedSilverMat);
      node.scale.setScalar(0.001);
      this.sculptureRoot.add(node);
      this.serviceNodes.push(node);
    }
    this.serviceSpokes = new THREE.LineSegments(spokeGeo, spokeLineMat);
    this.sculptureRoot.add(this.serviceSpokes);

    this.marketingFrameGroup = new THREE.Group();
    const lensOuter = new THREE.Mesh(lensRingGeo, brushedSilverMat);
    const lensInner = new THREE.Mesh(innerShutterGeo, brandCrimsonMat);
    this.marketingFrameGroup.add(lensOuter, lensInner);
    this.marketingFrameGroup.scale.setScalar(0.001);
    this.sculptureRoot.add(this.marketingFrameGroup);

    // 6. Industry-Specific Composite Models (Real Estate, Supermarket, Education, Healthcare)
    this.industryGroup = new THREE.Group();
    this.industryGroup.scale.setScalar(0.001);
    this.sculptureRoot.add(this.industryGroup);

    const plinthGeo = new THREE.CylinderGeometry(1.15, 1.25, 0.08, 36);
    const towerTallGeo = new THREE.BoxGeometry(0.44, 1.65, 0.44);
    const towerMidGeo = new THREE.BoxGeometry(0.42, 1.15, 0.42);
    const towerLowGeo = new THREE.BoxGeometry(0.4, 0.78, 0.4);
    const shelfTierGeo = new THREE.BoxGeometry(1.5, 0.12, 0.62);
    const shelfColGeo = new THREE.BoxGeometry(0.1, 1.25, 0.56);
    const crossHGeo = new THREE.BoxGeometry(1.35, 0.36, 0.24);
    const crossVGeo = new THREE.BoxGeometry(0.36, 1.35, 0.24);
    const eduFolioGeo = new THREE.BoxGeometry(0.88, 1.24, 0.08);
    this.disposables.push(
      plinthGeo,
      towerTallGeo,
      towerMidGeo,
      towerLowGeo,
      shelfTierGeo,
      shelfColGeo,
      crossHGeo,
      crossVGeo,
      eduFolioGeo
    );

    const realEstateGroup = new THREE.Group();
    const rePlinth = new THREE.Mesh(plinthGeo, darkTitaniumMat);
    rePlinth.position.y = -0.82;
    const t1 = new THREE.Mesh(towerTallGeo, brushedSilverMat);
    t1.position.set(0, 0.02, 0);
    const t2 = new THREE.Mesh(towerMidGeo, darkTitaniumMat);
    t2.position.set(-0.56, -0.22, 0.14);
    const t3 = new THREE.Mesh(towerLowGeo, brandCrimsonMat);
    t3.position.set(0.56, -0.4, -0.1);
    realEstateGroup.add(rePlinth, t1, t2, t3);

    const supermarketGroup = new THREE.Group();
    const smLeft = new THREE.Mesh(shelfColGeo, darkTitaniumMat);
    smLeft.position.set(-0.72, 0, 0);
    const smRight = new THREE.Mesh(shelfColGeo, darkTitaniumMat);
    smRight.position.set(0.72, 0, 0);
    for (let s = -1; s <= 1; s++) {
      const shelf = new THREE.Mesh(shelfTierGeo, s === 0 ? brandCrimsonMat : brushedSilverMat);
      shelf.position.y = s * 0.44;
      supermarketGroup.add(shelf);
    }
    supermarketGroup.add(smLeft, smRight);

    const educationGroup = new THREE.Group();
    const pageL = new THREE.Mesh(eduFolioGeo, brushedSilverMat);
    pageL.position.set(-0.46, 0, 0.08);
    pageL.rotation.y = 0.38;
    const pageR = new THREE.Mesh(eduFolioGeo, brushedSilverMat);
    pageR.position.set(0.46, 0, 0.08);
    pageR.rotation.y = -0.38;
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.32, 16), brandCrimsonMat);
    this.disposables.push(spine.geometry);
    educationGroup.add(pageL, pageR, spine);

    const healthcareGroup = new THREE.Group();
    const cH = new THREE.Mesh(crossHGeo, brandCrimsonMat);
    const cV = new THREE.Mesh(crossVGeo, brandCrimsonMat);
    const pulseRing = new THREE.Mesh(lensRingGeo, brushedSilverMat);
    pulseRing.scale.setScalar(1.08);
    healthcareGroup.add(cH, cV, pulseRing);

    this.industryModels = {
      'real-estate': realEstateGroup,
      supermarket: supermarketGroup,
      education: educationGroup,
      healthcare: healthcareGroup,
    };
    Object.values(this.industryModels).forEach((m) => this.industryGroup.add(m));

    // 7. 5 Architectural Portfolio Planes (Scene 04 Our Works)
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

    // 8. Clarity Aperture Frame (Scene 06 FAQ)
    const monolithGeo = new THREE.TorusGeometry(1.45, 0.05, 4, 4);
    this.disposables.push(monolithGeo);
    this.monolithFrame = new THREE.Mesh(monolithGeo, darkTitaniumMat);
    this.monolithFrame.rotation.z = Math.PI / 4;
    this.monolithFrame.scale.setScalar(0.001);
    this.sculptureRoot.add(this.monolithFrame);

    // 9. Connected Communication Visuals (Scene 07 Contact)
    this.contactGroup = new THREE.Group();
    const relayArcAGeo = new THREE.TorusGeometry(1.15, 0.03, 14, 48, Math.PI * 0.72);
    const relayArcBGeo = new THREE.TorusGeometry(1.52, 0.025, 14, 48, Math.PI * 0.72);
    const beaconGeo = new THREE.OctahedronGeometry(0.28, 1);
    this.disposables.push(relayArcAGeo, relayArcBGeo, beaconGeo);

    this.contactArcA = new THREE.Mesh(relayArcAGeo, brushedSilverMat);
    this.contactArcA.rotation.z = -Math.PI * 0.36;
    this.contactArcB = new THREE.Mesh(relayArcBGeo, brandCrimsonMat);
    this.contactArcB.rotation.z = Math.PI * 0.64;
    this.contactBeacon = new THREE.Mesh(beaconGeo, brandCrimsonMat);
    this.contactGroup.add(this.contactArcA, this.contactArcB, this.contactBeacon);
    this.contactGroup.scale.setScalar(0.001);
    this.sculptureRoot.add(this.contactGroup);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('touchmove', this.handleTouchMove, { passive: true });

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
    const isMobile = width < 768;
    this.camera.fov = isMobile ? 46 : 42;
    this.camera.aspect = width / height;
    this.camera.position.z = isMobile ? 9.8 : 8.2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  private handleTouchMove = (e: TouchEvent): void => {
    const touch = e.touches[0];
    if (!touch) return;
    this.pointerX = (touch.clientX / window.innerWidth) * 2 - 1;
    this.pointerY = -(touch.clientY / window.innerHeight) * 2 + 1;
  };

  public setScrollProgress(progress: number): void {
    this.targetScrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setSceneContext(ctx: { worksTab?: WorksTabKey; industryId?: string }): void {
    if (ctx.worksTab) {
      this.worksTab = ctx.worksTab;
    }
    if (ctx.industryId && ctx.industryId in this.industryModels) {
      this.activeIndustry = ctx.industryId as IndustryKey;
    }
  }

  private updateSceneMorph(elapsed: number, dt: number): void {
    const dampSpeed = this.reducedMotion ? 10 : 5.5;
    this.smoothScrollProgress = THREE.MathUtils.damp(
      this.smoothScrollProgress,
      this.targetScrollProgress,
      dampSpeed,
      dt
    );
    this.smoothPointerX = THREE.MathUtils.damp(this.smoothPointerX, this.pointerX, 4, dt);
    this.smoothPointerY = THREE.MathUtils.damp(this.smoothPointerY, this.pointerY, 4, dt);

    // Map 0..1 across 7 sections (0: Home, 1: About, 2: Services, 3: Works/Industries, 4: Review, 5: FAQ, 6: Contact/Footer)
    const p = this.smoothScrollProgress * 6;
    const isDesktop = (this.container.clientWidth || window.innerWidth) >= 1024;

    const wHome = Math.max(0, 1 - Math.abs(p - 0));
    const wAbout = Math.max(0, 1 - Math.abs(p - 1));
    const wServices = Math.max(0, 1 - Math.abs(p - 2));
    const wWorks = Math.max(0, 1 - Math.abs(p - 3));
    const wReview = Math.max(0, 1 - Math.abs(p - 4));
    const wFaq = Math.max(0, 1 - Math.abs(p - 5));
    const wContact = Math.max(0, 1 - Math.abs(p - 6));
    const brandEndingWeight = THREE.MathUtils.smoothstep(p, 5.55, 6.0);

    const shiftX = isDesktop
      ? wHome * 2.15 +
        wAbout * -2.2 +
        wServices * 2.15 +
        wWorks * -2.25 +
        wReview * 2.0 +
        wFaq * -2.1 +
        wContact * 2.15
      : 0;
    const shiftY = isDesktop ? 0.05 : 0.42 + wHome * 0.48;
    const rootScale = isDesktop ? 1 : 0.78;

    this.sculptureRoot.position.x = THREE.MathUtils.damp(this.sculptureRoot.position.x, shiftX, 5, dt);
    this.sculptureRoot.position.y = THREE.MathUtils.damp(this.sculptureRoot.position.y, shiftY, 5, dt);
    this.sculptureRoot.scale.setScalar(
      THREE.MathUtils.damp(this.sculptureRoot.scale.x, rootScale, 5, dt)
    );

    const idleRot = this.reducedMotion ? 0 : elapsed * 0.28;
    const pointerTiltX = this.reducedMotion ? 0 : this.smoothPointerY * 0.16;
    const pointerTiltY = this.reducedMotion ? 0 : this.smoothPointerX * 0.24;

    // 1. Original Beacher 'b' Emblem: prominent in Home, dissolves in About, returns gracefully at Brand Ending
    const emblemPresence = THREE.MathUtils.clamp(
      wHome * 1.12 + brandEndingWeight * 1.02 + 0.06,
      0.001,
      1.12
    );
    _targetScale.setScalar(emblemPresence);
    this.beacherEmblemGroup.scale.lerp(_targetScale, 1 - Math.exp(-6 * dt));
    this.beacherEmblemGroup.rotation.y =
      Math.sin(idleRot * 0.7) * 0.22 * (wHome + brandEndingWeight) + pointerTiltY + p * 0.25;
    this.beacherEmblemGroup.rotation.x = pointerTiltX * 0.6;

    // 2. Identity Gyroscope & Core Nucleus
    const gyroScale = THREE.MathUtils.clamp(
      0.22 + wAbout * 0.35 + wServices * 0.6 + wReview * 0.95 + wContact * 0.35,
      0.22,
      1.1
    );
    this.gyroGroup.scale.setScalar(THREE.MathUtils.damp(this.gyroGroup.scale.x, gyroScale, 5, dt));
    this.gyroRingA.rotation.x = Math.PI * 0.32 + idleRot * 0.55 + wReview * 0.6;
    this.gyroRingA.rotation.y = idleRot * 0.4 + p * 0.5;
    this.gyroRingB.rotation.x = -Math.PI * 0.28 + wAbout * 0.7 - idleRot * 0.45;
    this.gyroRingB.rotation.z = idleRot * 0.35;
    this.coreNucleus.rotation.y = idleRot * 0.9;
    this.coreNucleus.rotation.x = idleRot * 0.5;

    // 3. Morphing Particle Stream (bridges Logo -> Workspace -> Marketing -> Contact -> Brand Ending)
    const pAttr = this.morphParticles.geometry.attributes.position as THREE.BufferAttribute;
    const pArr = pAttr.array as Float32Array;
    const burst = Math.max(0, 1 - Math.abs(p - 0.55) * 1.8) + Math.max(0, 1 - Math.abs(p - 5.25) * 1.6);
    const orbitSpread = 1 + burst * 0.75 + wServices * 0.35;

    for (let i = 0; i < this.particleCount; i++) {
      const a0 = this.particleSeeds[i * 3];
      const r0 = this.particleSeeds[i * 3 + 1];
      const z0 = this.particleSeeds[i * 3 + 2];

      const angle = a0 + (this.reducedMotion ? 0 : elapsed * (0.22 + (i % 4) * 0.04));
      const rad = r0 * orbitSpread;
      const px = Math.cos(angle) * rad;
      const py = Math.sin(angle) * rad * (0.85 - wAbout * 0.2) + Math.sin(angle * 2 + elapsed) * 0.12;
      const pz = z0 + Math.cos(angle + p) * 0.35;

      pArr[i * 3] = px;
      pArr[i * 3 + 1] = py;
      pArr[i * 3 + 2] = pz;
    }
    pAttr.needsUpdate = true;
    (this.morphParticles.material as THREE.PointsMaterial).opacity = THREE.MathUtils.clamp(
      0.32 + wHome * 0.35 + burst * 0.45 + wContact * 0.3,
      0.25,
      0.85
    );

    // 4. Scene 02: Digital Workspace & Laptop Composite
    const workspacePresence = THREE.MathUtils.clamp(wAbout * 1.05, 0.001, 1.05);
    this.workspaceGroup.scale.setScalar(
      THREE.MathUtils.damp(this.workspaceGroup.scale.x, workspacePresence, 6, dt)
    );
    this.workspaceGroup.rotation.y = -0.35 + pointerTiltY * 0.7 + Math.sin(idleRot * 0.6) * 0.12;
    this.workspaceGroup.rotation.x = 0.22 + pointerTiltX * 0.4;
    // Laptop lid hinges open smoothly as About peaks
    this.workspaceLid.rotation.x = THREE.MathUtils.damp(
      this.workspaceLid.rotation.x,
      -0.25 + (1 - wAbout) * 1.2,
      6,
      dt
    );
    this.workspaceTileA.position.y = 0.55 + Math.sin(elapsed * 1.3) * 0.08;
    this.workspaceTileB.position.y = 0.22 + Math.cos(elapsed * 1.1) * 0.08;

    // 5. Scene 03: Marketing System (10 Satellite Nodes + Creative Lens Frame)
    const nodePresence = THREE.MathUtils.clamp(wServices * 1.15 + wReview * 0.3, 0.001, 1.1);
    const spokePositions = this.serviceSpokes.geometry.attributes.position as THREE.BufferAttribute;
    const sArr = spokePositions.array as Float32Array;
    const radius = 1.55 + wServices * 0.9;

    for (let i = 0; i < 10; i++) {
      const node = this.serviceNodes[i];
      const angle = (i / 10) * Math.PI * 2 + idleRot * 0.42;
      const elevation = Math.sin(angle * 2 + elapsed * 0.7) * (0.35 * wServices + 0.1);
      _targetPos.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.78 - 0.15, elevation);
      node.position.lerp(_targetPos, 1 - Math.exp(-6 * dt));
      node.scale.setScalar(THREE.MathUtils.damp(node.scale.x, nodePresence, 6, dt));
      node.rotation.y = idleRot + i;

      const idx = i * 6;
      sArr[idx] = 0.08;
      sArr[idx + 1] = -0.2;
      sArr[idx + 2] = 0;
      sArr[idx + 3] = node.position.x * nodePresence;
      sArr[idx + 4] = node.position.y * nodePresence;
      sArr[idx + 5] = node.position.z * nodePresence;
    }
    spokePositions.needsUpdate = true;
    (this.serviceSpokes.material as THREE.LineBasicMaterial).opacity = THREE.MathUtils.clamp(
      wServices * 0.55 + wReview * 0.18,
      0.0,
      0.6
    );
    this.marketingFrameGroup.scale.setScalar(
      THREE.MathUtils.damp(this.marketingFrameGroup.scale.x, Math.max(0.001, wServices * 1.05), 6, dt)
    );
    this.marketingFrameGroup.rotation.y = pointerTiltY * 0.8 + Math.sin(idleRot * 0.5) * 0.25;
    this.marketingFrameGroup.rotation.x = pointerTiltX * 0.5;

    // 6. Scene 04: Projects Planes vs Industry-Specific Morphing Models
    const isIndustryMode = this.worksTab === 'industries';
    const planePresence = THREE.MathUtils.clamp(
      (isIndustryMode ? wWorks * 0.35 : wWorks * 1.1) + wReview * 0.22,
      0.001,
      1.05
    );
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

    const industryPresence = THREE.MathUtils.clamp(
      isIndustryMode ? wWorks * 1.15 : Math.max(0, 1 - Math.abs(p - 2.55) * 1.9) * 0.95,
      0.001,
      1.15
    );
    this.industryGroup.scale.setScalar(
      THREE.MathUtils.damp(this.industryGroup.scale.x, industryPresence, 6, dt)
    );
    this.industryGroup.rotation.y = idleRot * 0.45 + pointerTiltY * 0.7;
    this.industryGroup.rotation.x = 0.18 + pointerTiltX * 0.35;

    (Object.keys(this.industryModels) as IndustryKey[]).forEach((key) => {
      const model = this.industryModels[key];
      const targetS = key === this.activeIndustry ? 1 : 0.001;
      model.scale.setScalar(THREE.MathUtils.damp(model.scale.x, targetS, 7, dt));
    });

    // 7. Scene 06: Clarity Aperture Frame
    const faqPresence = THREE.MathUtils.clamp(wFaq * 1.15, 0.001, 1.15);
    this.monolithFrame.scale.setScalar(THREE.MathUtils.damp(this.monolithFrame.scale.x, faqPresence, 6, dt));
    this.monolithFrame.rotation.y = idleRot * 0.35 + pointerTiltY * 0.6;
    this.monolithFrame.rotation.x = pointerTiltX * 0.4;

    // 8. Scene 07: Connected Communication Visuals (Contact)
    const contactPresence = THREE.MathUtils.clamp(wContact * (1 - brandEndingWeight * 0.55), 0.001, 1.05);
    this.contactGroup.scale.setScalar(
      THREE.MathUtils.damp(this.contactGroup.scale.x, contactPresence, 6, dt)
    );
    this.contactArcA.rotation.y = idleRot * 0.8 + pointerTiltY;
    this.contactArcB.rotation.y = -idleRot * 0.65 + pointerTiltY;
    this.contactBeacon.rotation.y = idleRot * 1.2;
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
    window.removeEventListener('touchmove', this.handleTouchMove);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);

    this.disposables.forEach((d) => d.dispose());
    this.envRenderTarget?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
