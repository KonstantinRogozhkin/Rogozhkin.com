import { AsciiPalette, DARK_PALETTE, LIGHT_PALETTE } from '../model/types';
import { BAYER_4X4, SimplexNoise3D, clamp, smoothstep } from './noise';
import { POINT_STRIDE, PointCloudSpec, getBrainKnotPointCloud } from './pointClouds';

interface EngineOptions {
  canvas: HTMLCanvasElement;
  isDark: boolean;
}

interface TrackAnchor {
  y: number;
  x: number;
  widthScale: number;
}

interface RippleWave {
  x: number;
  y: number;
  bornAt: number;
}

const LIGHT_LEN = Math.hypot(-0.42, -0.58, 0.7);
const LIGHT_X = -0.42 / LIGHT_LEN;
const LIGHT_Y = -0.58 / LIGHT_LEN;
const LIGHT_Z = 0.7 / LIGHT_LEN;

export class AsciiCanvasEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly noise = new SimplexNoise3D(2026);
  private readonly cloud: PointCloudSpec;

  private isDark: boolean;
  private palette: AsciiPalette;

  private dpr = 1;
  private cssCell = 12;
  private cellPx = 12;
  private cols = 0;
  private rows = 0;
  private overscanPx = 0;
  private viewportW = 0;
  private viewportH = 0;
  private heroTop = 0;
  private heroHeight = 760;

  private atlasCanvas: HTMLCanvasElement;
  private bgCanvas: HTMLCanvasElement;

  private grid = new Uint8Array(0);
  private minDepth = new Float32Array(0);
  private shadeSum = new Float32Array(0);
  private shadeCount = new Uint16Array(0);

  private anchors: TrackAnchor[] = [];

  private rafId: number | null = null;
  private lastFrameTs = 0;
  private elapsed = 0;
  private reducedMotion = false;
  private destroyed = false;

  // Pointer state in viewport space (smoothly eased)
  private pointerTargetX = 0.5;
  private pointerTargetY = 0.45;
  private pointerX = 0.5;
  private pointerY = 0.45;
  private pointerTargetStrength = 0;
  private pointerStrength = 0;
  private ripples: RippleWave[] = [];

  // 3D object smoothed Euler angles
  private yaw: number;
  private pitch: number;

  private resizeTimer: number | null = null;
  private anchorTimer: number | null = null;
  private bodyObserver: ResizeObserver | null = null;
  private motionMedia: MediaQueryList | null = null;

  constructor(options: EngineOptions) {
    this.canvas = options.canvas;
    const ctx = this.canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      throw new Error('Failed to acquire 2D canvas context');
    }
    this.ctx = ctx;
    this.isDark = options.isDark;
    this.palette = options.isDark ? DARK_PALETTE : LIGHT_PALETTE;
    this.cloud = getBrainKnotPointCloud();
    this.yaw = this.cloud.baseYaw;
    this.pitch = this.cloud.basePitch;

    this.atlasCanvas = document.createElement('canvas');
    this.bgCanvas = document.createElement('canvas');

    this.detectReducedMotion();
    this.rebuildLayout();
    this.bindEvents();

    this.canvas.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 900,
      easing: 'ease-out',
      fill: 'forwards',
    });

    if (this.reducedMotion) {
      this.renderFrame(0);
    } else {
      this.startLoop();
    }
  }

  public setTheme(isDark: boolean): void {
    if (this.isDark === isDark) return;
    this.isDark = isDark;
    this.palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
    this.buildAtlasAndBackdrop();
    if (this.reducedMotion) {
      this.renderFrame(0);
    }
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeTimer !== null) {
      window.clearTimeout(this.resizeTimer);
    }
    if (this.anchorTimer !== null) {
      window.clearTimeout(this.anchorTimer);
    }
    if (this.bodyObserver) {
      this.bodyObserver.disconnect();
      this.bodyObserver = null;
    }
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointerleave', this.handlePointerLeave);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    if (this.motionMedia) {
      this.motionMedia.removeEventListener('change', this.handleMotionChange);
    }
  }

  private detectReducedMotion(): void {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    this.motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = this.motionMedia.matches;
    this.motionMedia.addEventListener('change', this.handleMotionChange);
  }

  private handleMotionChange = (e: MediaQueryListEvent): void => {
    this.reducedMotion = e.matches;
    if (this.reducedMotion) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.renderFrame(0);
    } else {
      this.startLoop();
    }
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', this.handlePointerDown, { passive: true });
    window.addEventListener('pointerleave', this.handlePointerLeave, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibility);

    if (typeof ResizeObserver !== 'undefined' && document.body) {
      this.bodyObserver = new ResizeObserver(() => {
        if (this.anchorTimer !== null) {
          window.clearTimeout(this.anchorTimer);
        }
        this.anchorTimer = window.setTimeout(() => {
          if (!this.destroyed) {
            this.measureAnchors();
          }
        }, 180);
      });
      this.bodyObserver.observe(document.body);
    }
  }

  private handleResize = (): void => {
    if (this.resizeTimer !== null) {
      window.clearTimeout(this.resizeTimer);
    }
    this.resizeTimer = window.setTimeout(() => {
      if (!this.destroyed) {
        this.rebuildLayout();
        if (this.reducedMotion) {
          this.renderFrame(0);
        }
      }
    }, 100);
  };

  private handleScroll = (): void => {
    if (this.reducedMotion && !this.destroyed) {
      this.renderFrame(0);
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.reducedMotion || e.pointerType === 'touch') return;
    if (this.viewportW <= 0 || this.viewportH <= 0) return;
    this.pointerTargetX = clamp(e.clientX / this.viewportW, 0, 1);
    this.pointerTargetY = clamp(e.clientY / this.viewportH, 0, 1);
    this.pointerTargetStrength = 1;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.reducedMotion || e.button !== 0) return;
    this.ripples.push({
      x: e.clientX,
      y: e.clientY + window.scrollY,
      bornAt: this.elapsed,
    });
    if (this.ripples.length > 3) {
      this.ripples.shift();
    }
  };

  private handlePointerLeave = (): void => {
    this.pointerTargetStrength = 0;
  };

  private handleVisibility = (): void => {
    if (document.hidden) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else if (!this.reducedMotion && !this.destroyed) {
      this.lastFrameTs = 0;
      this.startLoop();
    }
  };

  private measureAnchors(): void {
    const scrollY = window.scrollY;
    const heroEl = document.getElementById('hero');
    if (heroEl) {
      const rect = heroEl.getBoundingClientRect();
      this.heroTop = rect.top + scrollY;
      this.heroHeight = Math.max(520, rect.height);
    } else {
      this.heroTop = 0;
      this.heroHeight = Math.max(640, this.viewportH);
    }

    const docH = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      this.viewportH * 2,
    );

    const sectionOrder: ReadonlyArray<{ id: string; x: number; widthScale: number }> = [
      { id: 'highlights', x: 0.14, widthScale: 0.72 },
      { id: 'experience', x: 0.86, widthScale: 0.68 },
      { id: 'services', x: 0.16, widthScale: 0.7 },
      { id: 'portfolio', x: 0.84, widthScale: 0.68 },
      { id: 'resume', x: 0.88, widthScale: 0.66 },
      { id: 'contact', x: 0.2, widthScale: 0.72 },
    ];

    const anchors: TrackAnchor[] = [
      { y: Math.max(0, this.heroTop - 120), x: 0.94, widthScale: 1.02 },
      { y: this.heroTop + this.heroHeight * 0.24, x: 0.74, widthScale: 1.12 },
      { y: this.heroTop + this.heroHeight * 0.58, x: 0.52, widthScale: 1.05 },
      { y: this.heroTop + this.heroHeight * 0.95, x: 0.28, widthScale: 0.86 },
    ];

    for (const sec of sectionOrder) {
      const el = document.getElementById(sec.id);
      if (el) {
        const rect = el.getBoundingClientRect();
        const centerY = rect.top + scrollY + rect.height * 0.42;
        if (centerY > anchors[anchors.length - 1].y + 80) {
          anchors.push({ y: centerY, x: sec.x, widthScale: sec.widthScale });
        }
      }
    }

    anchors.push({ y: docH + 160, x: 0.48, widthScale: 0.95 });
    this.anchors = anchors;
  }

  private rebuildLayout(): void {
    this.viewportW = window.innerWidth;
    this.viewportH = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    const overscanCss = Math.round(this.viewportH * 0.25);
    const canvasCssH = this.viewportH + 2 * overscanCss;

    let cell = this.viewportW < 640 ? 10 : 12;
    while ((this.viewportW / cell) * (canvasCssH / cell) > 22000) {
      cell += 0.5;
    }

    this.cellPx = Math.max(8, Math.round(cell * this.dpr));
    this.cssCell = this.cellPx / this.dpr;
    this.overscanPx = Math.round(overscanCss * this.dpr);

    this.cols = Math.ceil((this.viewportW * this.dpr) / this.cellPx);
    this.rows = Math.ceil((canvasCssH * this.dpr) / this.cellPx);

    const physW = this.cols * this.cellPx;
    const physH = this.rows * this.cellPx;

    this.canvas.width = physW;
    this.canvas.height = physH;
    this.canvas.style.width = `${physW / this.dpr}px`;
    this.canvas.style.height = `${physH / this.dpr}px`;

    const totalCells = this.cols * this.rows;
    this.grid = new Uint8Array(totalCells);
    this.minDepth = new Float32Array(totalCells);
    this.shadeSum = new Float32Array(totalCells);
    this.shadeCount = new Uint16Array(totalCells);

    this.measureAnchors();
    this.buildAtlasAndBackdrop();
  }

  private buildAtlasAndBackdrop(): void {
    const s = this.cellPx;
    const totalGlyphs = 1 + this.palette.silkGlyphs.length + this.palette.objectGlyphs.length;

    this.atlasCanvas.width = totalGlyphs * s;
    this.atlasCanvas.height = s;
    const actx = this.atlasCanvas.getContext('2d');
    if (!actx) return;

    actx.clearRect(0, 0, this.atlasCanvas.width, this.atlasCanvas.height);
    const fontSize = Math.max(7, Math.round(s * 0.88));
    actx.font = `500 ${fontSize}px "JetBrains Mono", "DejaVu Sans Mono", Menlo, Consolas, monospace`;
    actx.textAlign = 'center';
    actx.textBaseline = 'middle';

    const half = s * 0.5;

    actx.fillStyle = this.palette.baseDot;
    actx.fillText('·', half, half + 0.5);

    for (let i = 0; i < this.palette.silkGlyphs.length; i++) {
      actx.fillStyle = this.palette.silkColors[i];
      actx.fillText(this.palette.silkGlyphs[i], (1 + i) * s + half, half + 0.5);
    }

    const objOffset = 1 + this.palette.silkGlyphs.length;
    for (let i = 0; i < this.palette.objectGlyphs.length; i++) {
      actx.fillStyle = this.palette.objectColors[i];
      actx.fillText(this.palette.objectGlyphs[i], (objOffset + i) * s + half, half + 0.5);
    }

    this.bgCanvas.width = this.canvas.width;
    this.bgCanvas.height = this.canvas.height;
    const bctx = this.bgCanvas.getContext('2d');
    if (!bctx) return;

    bctx.clearRect(0, 0, this.bgCanvas.width, this.bgCanvas.height);
    for (let r = 0; r < this.rows; r++) {
      const py = r * s;
      for (let c = 0; c < this.cols; c++) {
        bctx.drawImage(this.atlasCanvas, 0, 0, s, s, c * s, py, s, s);
      }
    }
  }

  private sampleTrack(worldY: number): { x: number; slope: number; widthScale: number } {
    const anchors = this.anchors;
    const n = anchors.length;
    if (n === 0) return { x: 0.5, slope: 0, widthScale: 1 };
    if (worldY <= anchors[0].y) {
      return { x: anchors[0].x, slope: 0, widthScale: anchors[0].widthScale };
    }
    if (worldY >= anchors[n - 1].y) {
      return { x: anchors[n - 1].x, slope: 0, widthScale: anchors[n - 1].widthScale };
    }

    let seg = 0;
    while (seg < n - 2 && worldY > anchors[seg + 1].y) {
      seg++;
    }

    const p0 = anchors[Math.max(0, seg - 1)];
    const p1 = anchors[seg];
    const p2 = anchors[seg + 1];
    const p3 = anchors[Math.min(n - 1, seg + 2)];

    const span = Math.max(1, p2.y - p1.y);
    const t = clamp((worldY - p1.y) / span, 0, 1);
    const t2 = t * t;
    const t3 = t2 * t;

    const x =
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);

    const dxDt =
      0.5 *
      ((-p0.x + p2.x) +
        2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t +
        3 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t2);

    const slope = (dxDt * this.viewportW) / span;
    const widthScale = p1.widthScale + (p2.widthScale - p1.widthScale) * t;
    return { x, slope, widthScale };
  }

  private startLoop(): void {
    if (this.rafId !== null || this.destroyed) return;

    const tick = (ts: number) => {
      if (this.destroyed || this.reducedMotion) {
        this.rafId = null;
        return;
      }

      if (this.lastFrameTs === 0) {
        this.lastFrameTs = ts;
      }

      // Cap to ~36fps on narrow mobile screens for battery friendliness, ~60fps on desktop
      const minInterval = this.viewportW < 768 ? 1 / 36 : 1 / 62;
      const rawDt = (ts - this.lastFrameTs) / 1000;
      if (rawDt >= minInterval) {
        const dt = Math.min(rawDt, 0.05);
        this.lastFrameTs = ts;
        this.elapsed += dt;
        this.renderFrame(dt);
      }

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private renderFrame(dt: number): void {
    const { cols, rows, cellPx, cssCell, dpr, viewportW, viewportH } = this;
    if (cols === 0 || rows === 0) return;

    const pEase = dt > 0 ? 1 - Math.pow(0.0015, dt) : 1;
    this.pointerX += (this.pointerTargetX - this.pointerX) * Math.min(0.24, pEase);
    this.pointerY += (this.pointerTargetY - this.pointerY) * Math.min(0.24, pEase);
    this.pointerStrength += (this.pointerTargetStrength - this.pointerStrength) * 0.07;

    const scrollY = window.scrollY;
    const originPx = Math.max(0, Math.floor((scrollY * dpr - this.overscanPx) / cellPx)) * cellPx;
    const originWorldY = originPx / dpr;
    this.canvas.style.transform = `translate3d(0, ${originWorldY}px, 0)`;

    const t = this.elapsed;
    const grid = this.grid;
    const totalCells = cols * rows;
    grid.fill(0);

    const mouseWorldX = this.pointerX * viewportW;
    const mouseWorldY = scrollY + this.pointerY * viewportH;
    const invMinDim = 1 / Math.max(320, Math.min(viewportW, viewportH));
    const hasPointer = this.pointerStrength > 0.01;

    if (this.ripples.length > 0) {
      this.ripples = this.ripples.filter((rp) => t - rp.bornAt < 1.15);
    }
    const activeRipples = this.ripples;
    const rippleCount = activeRipples.length;

    const rowTrackX = new Float32Array(rows);
    const rowTrackNorm = new Float32Array(rows);
    const rowTrackWidth = new Float32Array(rows);
    const rowWorldY = new Float32Array(rows);

    for (let r = 0; r < rows; r++) {
      const wy = originWorldY + (r + 0.5) * cssCell;
      rowWorldY[r] = wy;
      const sample = this.sampleTrack(wy);
      rowTrackX[r] = sample.x;
      rowTrackNorm[r] = 1 / Math.hypot(1, sample.slope * 0.72);
      rowTrackWidth[r] = sample.widthScale;
    }

    const silkIntensity = 0.9;
    const lightDamp = this.isDark ? 1 : 0.82;
    const heroFadeStart = this.heroTop + this.heroHeight * 0.88;
    const heroFadeSpan = Math.max(260, this.heroHeight * 0.45);

    for (let r = 0; r < rows; r++) {
      const wy = rowWorldY[r];
      const wyNorm = wy * 0.0014;
      const trackX = rowTrackX[r];
      const perpNorm = rowTrackNorm[r];
      const wScale = rowTrackWidth[r];

      const belowHeroFactor =
        1 - 0.36 * smoothstep(heroFadeStart, heroFadeStart + heroFadeSpan, wy);

      const braidA = Math.sin(wyNorm * 2.9 + t * 0.58) * 0.036 * wScale;
      const braidB = -braidA * 0.9 + Math.cos(wyNorm * 1.9 - t * 0.42) * 0.02;
      const widthA = (0.072 + 0.018 * Math.cos(wyNorm * 2.1 - t * 0.48)) * wScale;
      const widthB = (0.056 + 0.015 * Math.sin(wyNorm * 2.6 + t * 0.52)) * wScale;

      const rowOffset = r * cols;
      const bayerRow = (r & 3) << 2;

      for (let c = 0; c < cols; c++) {
        const wx = (c + 0.5) * cssCell;
        let nx = wx / viewportW;
        let ny = wyNorm;

        let mouseBoost = 0;
        if (hasPointer) {
          const dx = (wx - mouseWorldX) * invMinDim;
          const dy = (wy - mouseWorldY) * invMinDim;
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.032) {
            const g = Math.exp(-d2 / 0.0048) * this.pointerStrength;
            nx -= dx * 0.24 * g;
            ny -= dy * 0.24 * g;
            mouseBoost = 0.34 * g;
          }
        }

        const distA = Math.abs(nx - (trackX + braidA)) * perpNorm;
        const distB = Math.abs(nx - (trackX + braidB)) * perpNorm;

        let h = 0;
        if (distA < widthA * 2.05 || distB < widthB * 2.05) {
          const nVal = this.noise.noise(nx * 2.9, ny * 2.2, t * 0.19);
          const nFine = this.noise.noise(nx * 6.2 + 4.1, ny * 5.1, t * 0.28);

          const envA = Math.exp(-Math.pow(distA / widthA, 2));
          const envB = Math.exp(-Math.pow(distB / widthB, 2));

          const twistA = 0.55 + 0.45 * Math.cos(distA * 34 + nVal * 3.2 - t * 1.15);
          const twistB = 0.55 + 0.45 * Math.sin(distB * 38 - nVal * 3.0 + t * 1.05);

          const strandA = envA * (0.56 + 0.44 * twistA) * (0.84 + 0.26 * nVal);
          const strandB = envB * (0.52 + 0.48 * twistB) * (0.84 + 0.26 * nFine);
          h = Math.max(strandA, strandB) * silkIntensity * belowHeroFactor;
        }

        if (mouseBoost > 0) {
          h = Math.min(1, h + mouseBoost * (1 - 0.45 * h));
        }

        if (rippleCount > 0) {
          for (let ri = 0; ri < rippleCount; ri++) {
            const rp = activeRipples[ri];
            const age = t - rp.bornAt;
            const ringR = age * 420;
            const dist = Math.hypot(wx - rp.x, wy - rp.y);
            const band = Math.abs(dist - ringR);
            if (band < 46) {
              const fade = (1 - age / 1.15) * (1 - band / 46);
              h = Math.min(1, h + fade * fade * 0.58);
            }
          }
        }

        h *= lightDamp;

        if (h > 0.022) {
          if (h < 0.17) {
            const threshold = BAYER_4X4[bayerRow | (c & 3)];
            const frac = (h - 0.022) / (0.17 - 0.022);
            if (frac > threshold) {
              grid[rowOffset + c] = 1;
            }
          } else {
            const level = Math.min(
              6,
              2 + Math.floor(((h - 0.17) / 0.83) * 5),
            );
            grid[rowOffset + c] = level;
          }
        }
      }
    }

    this.renderPointCloud(this.cloud, originWorldY, t);

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.drawImage(this.bgCanvas, 0, 0);

    for (let i = 0; i < totalCells; i++) {
      const glyph = grid[i];
      if (glyph === 0) continue;
      const r = (i / cols) | 0;
      const c = i - r * cols;
      ctx.drawImage(
        this.atlasCanvas,
        glyph * cellPx,
        0,
        cellPx,
        cellPx,
        c * cellPx,
        r * cellPx,
        cellPx,
        cellPx,
      );
    }
  }

  private renderPointCloud(
    spec: PointCloudSpec,
    originWorldY: number,
    t: number,
  ): void {
    const { cols, rows, cssCell, viewportW, heroTop, heroHeight } = this;
    const isDesktop = viewportW >= 1024;

    const centerX = isDesktop ? viewportW * 0.57 : viewportW * 0.56;
    const centerWorldY = isDesktop
      ? heroTop + heroHeight * 0.38
      : heroTop + heroHeight * 0.24;
    const radius = isDesktop
      ? Math.min(viewportW * 0.3, heroHeight * 0.42)
      : Math.min(viewportW * 0.42, 220);

    const topVisible = originWorldY - radius * 1.4;
    const bottomVisible = originWorldY + rows * cssCell + radius * 1.4;
    if (centerWorldY < topVisible || centerWorldY > bottomVisible) {
      return;
    }

    const normMouseX = (this.pointerX - 0.5) * 2;
    const normMouseY = (this.pointerY - 0.5) * 2;
    const targetYaw =
      spec.baseYaw +
      spec.yawAmp * Math.sin(t * spec.yawSpeed) -
      0.58 * normMouseX * this.pointerStrength;
    const targetPitch =
      spec.basePitch + 0.36 * normMouseY * this.pointerStrength;

    this.yaw += (targetYaw - this.yaw) * 0.06;
    this.pitch += (targetPitch - this.pitch) * 0.06;

    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);

    const minDepth = this.minDepth;
    const shadeSum = this.shadeSum;
    const shadeCount = this.shadeCount;
    const totalCells = cols * rows;

    minDepth.fill(1e9);
    shadeSum.fill(0);
    shadeCount.fill(0);

    const data = spec.data;
    const len = spec.count * POINT_STRIDE;
    const invCell = 1 / cssCell;
    const backface = spec.backfaceCutoff;

    // Pass 1: Z-buffer depth pre-pass per ASCII cell
    for (let i = 0; i < len; i += POINT_STRIDE) {
      const x0 = data[i];
      const y0 = data[i + 1];
      const z0 = data[i + 2];
      const nx0 = data[i + 3];
      const ny0 = data[i + 4];
      const nz0 = data[i + 5];

      const ny1 = nx0 * sy + ny0 * cy;
      const ny2 = ny1 * cp - nz0 * sp;
      if (ny2 > backface) continue;

      const x1 = x0 * cy - y0 * sy;
      const y1 = x0 * sy + y0 * cy;
      const y2 = y1 * cp - z0 * sp;
      const z2 = y1 * sp + z0 * cp;

      const persp = 1 / (1 + y2 * 0.22);
      const col = Math.floor((centerX + x1 * radius * persp) * invCell);
      if (col < 0 || col >= cols) continue;
      const row = Math.floor((centerWorldY - z2 * radius * persp - originWorldY) * invCell);
      if (row < 0 || row >= rows) continue;

      const idx = row * cols + col;
      if (y2 < minDepth[idx]) {
        minDepth[idx] = y2;
      }
    }

    // Pass 2: Accumulate diffuse + rim + groove lighting for front-most layer
    const depthTol = 0.095;
    const grooveStrength = spec.grooveStrength;

    for (let i = 0; i < len; i += POINT_STRIDE) {
      const x0 = data[i];
      const y0 = data[i + 1];
      const z0 = data[i + 2];
      const nx0 = data[i + 3];
      const ny0 = data[i + 4];
      const nz0 = data[i + 5];
      const groove = data[i + 6];

      const nx1 = nx0 * cy - ny0 * sy;
      const ny1 = nx0 * sy + ny0 * cy;
      const ny2 = ny1 * cp - nz0 * sp;
      if (ny2 > backface) continue;

      const x1 = x0 * cy - y0 * sy;
      const y1 = x0 * sy + y0 * cy;
      const y2 = y1 * cp - z0 * sp;
      const z2 = y1 * sp + z0 * cp;

      const persp = 1 / (1 + y2 * 0.22);
      const col = Math.floor((centerX + x1 * radius * persp) * invCell);
      if (col < 0 || col >= cols) continue;
      const row = Math.floor((centerWorldY - z2 * radius * persp - originWorldY) * invCell);
      if (row < 0 || row >= rows) continue;

      const idx = row * cols + col;
      if (y2 > minDepth[idx] + depthTol) continue;

      const nz2 = ny1 * sp + nz0 * cp;
      const ndotl = Math.max(0, nx1 * LIGHT_X + ny2 * LIGHT_Y + nz2 * LIGHT_Z);
      const diffuse = (0.14 + 0.86 * ndotl) * (1 - grooveStrength * (1 - groove));
      const rim = 0.36 * Math.pow(1 - Math.min(1, Math.abs(ny2)), 2.4);

      shadeSum[idx] += diffuse + rim;
      shadeCount[idx] += 1;
    }

    const grid = this.grid;
    const objOffset = 1 + this.palette.silkGlyphs.length;
    const objLevels = this.palette.objectGlyphs.length;
    const cMin = spec.contrastMin;
    const cMax = spec.contrastMax;

    for (let idx = 0; idx < totalCells; idx++) {
      const cnt = shadeCount[idx];
      if (cnt === 0) continue;

      const avg = shadeSum[idx] / cnt;
      const shade = smoothstep(cMin, cMax, avg);

      if (shade > 0.045) {
        const q = Math.min(objLevels - 1, Math.floor(shade * objLevels));
        grid[idx] = objOffset + q;
      } else if (grid[idx] > 1) {
        grid[idx] = Math.max(1, Math.floor(grid[idx] * 0.45));
      }
    }
  }
}
