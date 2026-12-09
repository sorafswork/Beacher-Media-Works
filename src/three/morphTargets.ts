import { siteConfig } from '../config/siteConfig';

export type MorphSceneId =
  | 'home'
  | 'about'
  | 'services'
  | 'works-projects'
  | 'industry-real-estate'
  | 'industry-supermarket'
  | 'industry-education'
  | 'industry-healthcare'
  | 'review'
  | 'faq'
  | 'contact';

export interface SampledPoint {
  nx: number; // -0.5 .. 0.5 relative to stage width
  ny: number; // -0.5 .. 0.5 relative to stage height
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface MorphTargetAsset {
  id: MorphSceneId;
  canvas: HTMLCanvasElement;
  points: SampledPoint[];
  label: string;
}

const TARGET_W = 520;
const TARGET_H = 400;

function createOffscreenCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = TARGET_W;
  canvas.height = TARGET_H;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawStagePedestalGrid(ctx: CanvasRenderingContext2D) {
  ctx.save();
  // Subtle perspective pedestal ellipse
  const grad = ctx.createRadialGradient(260, 342, 12, 260, 342, 190);
  grad.addColorStop(0, 'rgba(237, 41, 46, 0.22)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.06)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(260, 342, 190, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(237, 41, 46, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(260, 342, 165, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawFallbackBeacherMark(ctx: CanvasRenderingContext2D) {
  ctx.save();
  // Stem of 'b'
  ctx.fillStyle = '#ED292E';
  ctx.beginPath();
  ctx.moveTo(205, 58);
  ctx.lineTo(234, 66);
  ctx.lineTo(234, 154);
  ctx.lineTo(205, 184);
  ctx.closePath();
  ctx.fill();

  // Outer crescent
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(262, 182, 74, Math.PI * 0.28, Math.PI * 1.82);
  ctx.stroke();

  // Inner crescent
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(266, 182, 54, -Math.PI * 0.4, Math.PI * 0.65);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Beacher Media Works', 260, 308);
  ctx.fillStyle = '#A0A0A0';
  ctx.font = '500 13px Plus Jakarta Sans, sans-serif';
  ctx.fillText("From Your Passion to People's Hearts", 260, 334);
  ctx.restore();
}

function drawAboutLaptopSystem(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  // Connected floating system architecture nodes
  ctx.save();
  ctx.strokeStyle = 'rgba(237, 41, 46, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(92, 118);
  ctx.lineTo(148, 138);
  ctx.moveTo(426, 108);
  ctx.lineTo(372, 138);
  ctx.moveTo(94, 248);
  ctx.lineTo(132, 236);
  ctx.stroke();
  ctx.restore();

  // Left Floating UI System Card
  ctx.save();
  drawRoundedRect(ctx, 40, 86, 86, 62, 10);
  ctx.fillStyle = '#18181C';
  ctx.fill();
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ED292E';
  drawRoundedRect(ctx, 52, 100, 34, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 52, 116, 58, 6, 3);
  ctx.fill();
  ctx.fillStyle = '#A0A0A0';
  drawRoundedRect(ctx, 52, 128, 44, 6, 3);
  ctx.fill();
  ctx.restore();

  // Right Floating Node Hub Card
  ctx.save();
  drawRoundedRect(ctx, 392, 76, 88, 68, 10);
  ctx.fillStyle = '#18181C';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // Mini pie/ring gauge
  ctx.beginPath();
  ctx.arc(436, 110, 18, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(436, 110, 18, -Math.PI / 2, Math.PI * 0.9);
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // Main Sleek Laptop Screen Frame
  ctx.save();
  drawRoundedRect(ctx, 134, 86, 252, 174, 14);
  ctx.fillStyle = '#141418';
  ctx.fill();
  ctx.strokeStyle = '#E5E5E5';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Inner Display Screen
  drawRoundedRect(ctx, 146, 98, 228, 150, 8);
  ctx.fillStyle = '#0B0B0F';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Top browser dots + brand strip inside screen
  ctx.fillStyle = '#ED292E';
  ctx.beginPath();
  ctx.arc(162, 112, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(174, 112, 3.5, 0, Math.PI * 2);
  ctx.arc(186, 112, 3.5, 0, Math.PI * 2);
  ctx.fill();
  drawRoundedRect(ctx, 202, 109, 96, 6, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();

  // Ascending Campaign Bar Chart inside screen
  const bars = [32, 46, 40, 62, 74, 90];
  bars.forEach((bh, i) => {
    const bx = 166 + i * 28;
    const by = 228 - bh;
    ctx.fillStyle = i >= 4 ? '#ED292E' : '#FFFFFF';
    drawRoundedRect(ctx, bx, by, 16, bh, 3);
    ctx.fill();
  });

  // Growth Curve Overlay inside screen
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(174, 186);
  ctx.lineTo(202, 170);
  ctx.lineTo(230, 176);
  ctx.lineTo(258, 152);
  ctx.lineTo(286, 140);
  ctx.lineTo(314, 124);
  ctx.stroke();

  // System Metrics Sidebar inside laptop
  drawRoundedRect(ctx, 336, 126, 26, 102, 4);
  ctx.fillStyle = 'rgba(237, 41, 46, 0.25)';
  ctx.fill();
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Sleek Angled Laptop Base / Keyboard Deck
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(134, 262);
  ctx.lineTo(386, 262);
  ctx.lineTo(426, 308);
  ctx.lineTo(94, 308);
  ctx.closePath();
  ctx.fillStyle = '#1E1E24';
  ctx.fill();
  ctx.strokeStyle = '#E5E5E5';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Keyboard Grid Accent
  ctx.fillStyle = 'rgba(255,255,255,0.26)';
  for (let row = 0; row < 3; row++) {
    drawRoundedRect(ctx, 142 - row * 6, 270 + row * 8, 236 + row * 12, 4.5, 2);
    ctx.fill();
  }
  // Crimson Trackpad Highlight
  drawRoundedRect(ctx, 224, 294, 72, 10, 3);
  ctx.fillStyle = '#ED292E';
  ctx.fill();
  ctx.restore();

  return canvas;
}

function drawServicesVectorSystem(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  // Connecting Hub Lines
  ctx.save();
  ctx.strokeStyle = 'rgba(237, 41, 46, 0.6)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(150, 128);
  ctx.lineTo(260, 198);
  ctx.lineTo(372, 126);
  ctx.moveTo(150, 268);
  ctx.lineTo(260, 198);
  ctx.lineTo(372, 268);
  ctx.stroke();

  // Central Hub Ring
  ctx.beginPath();
  ctx.arc(260, 198, 36, 0, Math.PI * 2);
  ctx.fillStyle = '#141418';
  ctx.fill();
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(260, 198, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // 1. Top-Left: Web Development Browser Window (</>)
  ctx.save();
  drawRoundedRect(ctx, 74, 72, 126, 92, 12);
  ctx.fillStyle = '#16161B';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = '#ED292E';
  drawRoundedRect(ctx, 74, 72, 126, 20, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('</>', 137, 134);
  ctx.restore();

  // 2. Top-Right: Digital Marketing Megaphone + Broadcast Waves
  ctx.save();
  drawRoundedRect(ctx, 320, 72, 126, 92, 12);
  ctx.fillStyle = '#16161B';
  ctx.fill();
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Megaphone cone
  ctx.beginPath();
  ctx.moveTo(346, 114);
  ctx.lineTo(392, 94);
  ctx.lineTo(392, 140);
  ctx.lineTo(346, 124);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.fillStyle = '#ED292E';
  ctx.fillRect(354, 125, 10, 18);
  // Broadcast waves
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(398, 117, 14, -0.7, 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(398, 117, 24, -0.7, 0.7);
  ctx.stroke();
  ctx.restore();

  // 3. Bottom-Left: Video & Creative Production Frame
  ctx.save();
  drawRoundedRect(ctx, 74, 224, 126, 92, 12);
  ctx.fillStyle = '#16161B';
  ctx.fill();
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Play Circle + Triangle
  ctx.beginPath();
  ctx.arc(137, 270, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#ED292E';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(131, 259);
  ctx.lineTo(150, 270);
  ctx.lineTo(131, 281);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // 4. Bottom-Right: SEO & Performance Growth Target
  ctx.save();
  drawRoundedRect(ctx, 320, 224, 126, 92, 12);
  ctx.fillStyle = '#16161B';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Bars + Upward Arrow
  [18, 30, 44, 58].forEach((h, idx) => {
    ctx.fillStyle = idx === 3 ? '#ED292E' : '#FFFFFF';
    drawRoundedRect(ctx, 344 + idx * 20, 300 - h, 12, h, 3);
    ctx.fill();
  });
  ctx.restore();

  return canvas;
}

function drawWorksShowcase(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  // Left Wing Frame
  ctx.save();
  ctx.translate(148, 198);
  ctx.rotate(-0.12);
  drawRoundedRect(ctx, -64, -84, 128, 168, 12);
  ctx.fillStyle = '#151519';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ED292E';
  drawRoundedRect(ctx, -46, -62, 92, 10, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  drawRoundedRect(ctx, -46, -38, 92, 74, 8);
  ctx.fill();
  ctx.restore();

  // Right Wing Frame
  ctx.save();
  ctx.translate(372, 198);
  ctx.rotate(0.12);
  drawRoundedRect(ctx, -64, -84, 128, 168, 12);
  ctx.fillStyle = '#151519';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, -46, -62, 92, 10, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(237,41,46,0.3)';
  drawRoundedRect(ctx, -46, -38, 92, 74, 8);
  ctx.fill();
  ctx.restore();

  // Center Prominent Showcase Card
  ctx.save();
  drawRoundedRect(ctx, 182, 84, 156, 224, 16);
  ctx.fillStyle = '#1A1A20';
  ctx.fill();
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top Header Strip
  drawRoundedRect(ctx, 200, 104, 120, 88, 10);
  ctx.fillStyle = '#0D0D12';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Rising Growth Arc
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(214, 174);
  ctx.quadraticCurveTo(256, 152, 304, 122);
  ctx.stroke();

  // Verified Seal
  ctx.beginPath();
  ctx.arc(304, 122, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Stat Bars Below
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 200, 214, 72, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#ED292E';
  drawRoundedRect(ctx, 200, 236, 118, 12, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  drawRoundedRect(ctx, 200, 258, 96, 10, 4);
  ctx.fill();
  ctx.restore();

  return canvas;
}

function drawIndustryRealEstate(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  // Blueprint Grid Horizon
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(80, 304);
  ctx.lineTo(440, 304);
  ctx.stroke();

  // Left Mid-Rise Tower
  drawRoundedRect(ctx, 114, 152, 74, 152, 6);
  ctx.fillStyle = '#18181E';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  for (let r = 0; r < 5; r++) {
    ctx.fillStyle = r % 2 === 0 ? '#FFFFFF' : 'rgba(255,255,255,0.4)';
    ctx.fillRect(130, 170 + r * 24, 16, 10);
    ctx.fillRect(156, 170 + r * 24, 16, 10);
  }

  // Center Architectural Flagship Tower
  ctx.beginPath();
  ctx.moveTo(206, 304);
  ctx.lineTo(206, 98);
  ctx.lineTo(260, 68);
  ctx.lineTo(314, 98);
  ctx.lineTo(314, 304);
  ctx.closePath();
  ctx.fillStyle = '#1B1B22';
  ctx.fill();
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Vertical glass ribs on center tower
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(224, 122 + i * 28);
    ctx.lineTo(296, 122 + i * 28);
    ctx.stroke();
  }

  // Right Modern Villa Roof & Block
  drawRoundedRect(ctx, 330, 184, 80, 120, 6);
  ctx.fillStyle = '#18181E';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Prominent Crimson Location Pin Above Center Tower
  ctx.beginPath();
  ctx.arc(368, 124, 24, Math.PI, 0);
  ctx.lineTo(368, 168);
  ctx.closePath();
  ctx.fillStyle = '#ED292E';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(368, 124, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  return canvas;
}

function drawIndustrySupermarket(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  // Storefront Canopy Awning
  ctx.save();
  drawRoundedRect(ctx, 96, 86, 328, 36, 10);
  ctx.fillStyle = '#18181E';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ED292E' : '#FFFFFF';
    ctx.fillRect(108 + i * 44, 92, 34, 24);
  }

  // Sleek Modern Shopping Cart Vector
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(126, 164);
  ctx.lineTo(166, 164);
  ctx.lineTo(194, 262);
  ctx.lineTo(360, 262);
  ctx.lineTo(388, 182);
  ctx.lineTo(172, 182);
  ctx.stroke();

  // Cart grid accent bars in crimson
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(208, 210);
  ctx.lineTo(364, 210);
  ctx.moveTo(214, 236);
  ctx.lineTo(354, 236);
  ctx.stroke();

  // Retail Packages inside Cart
  drawRoundedRect(ctx, 224, 146, 48, 36, 6);
  ctx.fillStyle = '#ED292E';
  ctx.fill();
  drawRoundedRect(ctx, 286, 134, 52, 48, 6);
  ctx.fillStyle = '#1C1C22';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Cart Wheels
  [214, 340].forEach((wx) => {
    ctx.beginPath();
    ctx.arc(wx, 294, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#ED292E';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(wx, 294, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  });
  ctx.restore();

  return canvas;
}

function drawIndustryEducation(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  ctx.save();
  // Graduation Mortarboard Cap Top
  ctx.beginPath();
  ctx.moveTo(260, 74);
  ctx.lineTo(386, 122);
  ctx.lineTo(260, 170);
  ctx.lineTo(134, 122);
  ctx.closePath();
  ctx.fillStyle = '#1B1B22';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Cap Base Band
  ctx.beginPath();
  ctx.moveTo(192, 152);
  ctx.lineTo(192, 192);
  ctx.quadraticCurveTo(260, 216, 328, 192);
  ctx.lineTo(328, 152);
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Crimson Tassel
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(356, 134);
  ctx.lineTo(356, 196);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(356, 200, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#ED292E';
  ctx.fill();

  // Open Knowledge Book Below
  ctx.beginPath();
  ctx.moveTo(260, 224);
  ctx.quadraticCurveTo(194, 204, 122, 226);
  ctx.lineTo(122, 304);
  ctx.quadraticCurveTo(194, 284, 260, 304);
  ctx.quadraticCurveTo(326, 284, 398, 304);
  ctx.lineTo(398, 226);
  ctx.quadraticCurveTo(326, 204, 260, 224);
  ctx.closePath();
  ctx.fillStyle = '#16161B';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Book center spine & glowing text lines
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(260, 224);
  ctx.lineTo(260, 304);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(148, 246 + i * 16);
    ctx.lineTo(234, 242 + i * 16);
    ctx.moveTo(286, 242 + i * 16);
    ctx.lineTo(372, 246 + i * 16);
    ctx.stroke();
  }
  ctx.restore();

  return canvas;
}

function drawIndustryHealthcare(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  ctx.save();
  // Outer Clinical Shield Silhouette
  ctx.beginPath();
  ctx.moveTo(260, 74);
  ctx.lineTo(378, 108);
  ctx.quadraticCurveTo(378, 238, 260, 312);
  ctx.quadraticCurveTo(142, 238, 142, 108);
  ctx.closePath();
  ctx.fillStyle = '#16161B';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Bold Crimson Clinical Cross
  ctx.fillStyle = '#ED292E';
  drawRoundedRect(ctx, 236, 122, 48, 120, 8);
  ctx.fill();
  drawRoundedRect(ctx, 200, 158, 120, 48, 8);
  ctx.fill();

  // Crisp White ECG Heartbeat Pulse Across Shield
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(110, 184);
  ctx.lineTo(188, 184);
  ctx.lineTo(206, 152);
  ctx.lineTo(226, 214);
  ctx.lineTo(248, 134);
  ctx.lineTo(270, 224);
  ctx.lineTo(290, 184);
  ctx.lineTo(410, 184);
  ctx.stroke();
  ctx.restore();

  return canvas;
}

function drawReviewTrustShield(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  ctx.save();
  // Trust Halo Rings
  ctx.beginPath();
  ctx.arc(260, 186, 114, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Shield
  ctx.beginPath();
  ctx.moveTo(260, 92);
  ctx.lineTo(350, 120);
  ctx.quadraticCurveTo(350, 224, 260, 288);
  ctx.quadraticCurveTo(170, 224, 170, 120);
  ctx.closePath();
  ctx.fillStyle = '#18181E';
  ctx.fill();
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Quote & Check Accent inside Shield
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(226, 184);
  ctx.lineTo(248, 208);
  ctx.lineTo(298, 154);
  ctx.stroke();

  // Five Trust Dots / Diamonds along top arc
  for (let i = -2; i <= 2; i++) {
    const angle = -Math.PI / 2 + i * 0.34;
    const x = 260 + Math.cos(angle) * 126;
    const y = 186 + Math.sin(angle) * 126;
    ctx.beginPath();
    ctx.arc(x, y, i === 0 ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? '#ED292E' : '#FFFFFF';
    ctx.fill();
  }
  ctx.restore();

  return canvas;
}

function drawFaqClarityPrism(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  ctx.save();
  // Outer Diamond Aperture
  ctx.beginPath();
  ctx.moveTo(260, 74);
  ctx.lineTo(378, 192);
  ctx.lineTo(260, 310);
  ctx.lineTo(142, 192);
  ctx.closePath();
  ctx.fillStyle = '#16161B';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Inner Crimson Ring
  ctx.beginPath();
  ctx.arc(260, 192, 54, 0, Math.PI * 2);
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Crisp Question Glyph (?)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 66px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 260, 196);

  // Orbiting Answer Nodes
  [
    [136, 110],
    [384, 110],
    [136, 274],
    [384, 274],
  ].forEach(([nx, ny], idx) => {
    ctx.beginPath();
    ctx.arc(nx, ny, 8, 0, Math.PI * 2);
    ctx.fillStyle = idx % 2 === 0 ? '#ED292E' : '#FFFFFF';
    ctx.fill();
  });
  ctx.restore();

  return canvas;
}

function drawContactRelay(): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  ctx.save();
  // Connecting Signal Arcs
  ctx.strokeStyle = 'rgba(237, 41, 46, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(260, 192, 68, -Math.PI * 0.75, Math.PI * 0.75);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(260, 192, 96, -Math.PI * 0.65, Math.PI * 0.65);
  ctx.stroke();

  // Left: WhatsApp Chat Bubble Node
  drawRoundedRect(ctx, 102, 128, 118, 86, 16);
  ctx.fillStyle = '#18181E';
  ctx.fill();
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 124, 154, 74, 8, 4);
  ctx.fill();
  drawRoundedRect(ctx, 124, 174, 52, 8, 4);
  ctx.fill();

  // Right: Direct Call Handset Card
  drawRoundedRect(ctx, 300, 160, 118, 86, 16);
  ctx.fillStyle = '#18181E';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.8;
  ctx.stroke();
  // Phone signal icon
  ctx.strokeStyle = '#ED292E';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(359, 206, 22, Math.PI * 0.9, Math.PI * 1.8);
  ctx.stroke();

  // Center Beacher Node Hub
  ctx.beginPath();
  ctx.arc(260, 192, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#ED292E';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(260, 192, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  return canvas;
}

export function sampleCanvasPoints(
  canvas: HTMLCanvasElement,
  targetCount: number
): SampledPoint[] {
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  const { width, height } = canvas;
  const { data } = ctx.getImageData(0, 0, width, height);

  const brightCandidates: SampledPoint[] = [];
  const fillCandidates: SampledPoint[] = [];
  const step = 3;

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a < 45) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const luminance = r * 0.299 + g * 0.587 + b * 0.114;
      const isCrimson = r > 140 && g < 90 && b < 90;

      const pt: SampledPoint = {
        nx: x / width - 0.5,
        ny: y / height - 0.5,
        r,
        g,
        b,
        a: a / 255,
      };

      if (luminance > 80 || isCrimson) {
        brightCandidates.push(pt);
      } else {
        fillCandidates.push(pt);
      }
    }
  }

  const pool =
    brightCandidates.length >= targetCount * 0.55
      ? [
          ...brightCandidates,
          ...fillCandidates.slice(0, Math.max(0, Math.floor(targetCount * 0.2))),
        ]
      : [...brightCandidates, ...fillCandidates];

  if (pool.length === 0) return [];

  const result: SampledPoint[] = new Array(targetCount);
  // Deterministic stride sampling so silhouette stays balanced and crisp
  for (let i = 0; i < targetCount; i++) {
    const pickIdx = Math.floor((i * pool.length) / targetCount) % pool.length;
    result[i] = pool[pickIdx];
  }
  return result;
}

function buildHomeCanvasFromLogoImg(img: HTMLImageElement | null): HTMLCanvasElement {
  const { canvas, ctx } = createOffscreenCanvas();
  drawStagePedestalGrid(ctx);

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const pad = 26;
    const maxW = TARGET_W - pad * 2;
    const maxH = TARGET_H - pad * 2 - 20;
    const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    ctx.drawImage(img, (TARGET_W - drawW) / 2, (TARGET_H - drawH) / 2 - 8, drawW, drawH);
  } else {
    drawFallbackBeacherMark(ctx);
  }
  return canvas;
}

export async function createMorphTargetLibrary(
  particleCount: number
): Promise<Record<MorphSceneId, MorphTargetAsset>> {
  // Preload official transparent Beacher logo
  const logoImg = await new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = siteConfig.logoPath;
  });

  const canvases: Record<MorphSceneId, { canvas: HTMLCanvasElement; label: string }> = {
    home: { canvas: buildHomeCanvasFromLogoImg(logoImg), label: 'Beacher Brand Mark' },
    about: { canvas: drawAboutLaptopSystem(), label: 'Digital System & Workspace' },
    services: { canvas: drawServicesVectorSystem(), label: 'Connected Digital Services' },
    'works-projects': { canvas: drawWorksShowcase(), label: 'Client Campaign Showcase' },
    'industry-real-estate': { canvas: drawIndustryRealEstate(), label: 'Real Estate Solutions' },
    'industry-supermarket': { canvas: drawIndustrySupermarket(), label: 'Supermarket Growth' },
    'industry-education': { canvas: drawIndustryEducation(), label: 'Education Marketing' },
    'industry-healthcare': { canvas: drawIndustryHealthcare(), label: 'Healthcare Practice' },
    review: { canvas: drawReviewTrustShield(), label: 'Verified Client Trust' },
    faq: { canvas: drawFaqClarityPrism(), label: 'Strategy & Clarity' },
    contact: { canvas: drawContactRelay(), label: 'Direct Connection' },
  };

  const library = {} as Record<MorphSceneId, MorphTargetAsset>;
  (Object.keys(canvases) as MorphSceneId[]).forEach((id) => {
    const entry = canvases[id];
    library[id] = {
      id,
      canvas: entry.canvas,
      points: sampleCanvasPoints(entry.canvas, particleCount),
      label: entry.label,
    };
  });

  return library;
}
