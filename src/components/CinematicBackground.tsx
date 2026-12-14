import React, { useEffect, useRef } from 'react';
import cinemaBgUrl from '../assets/images/fenzo_cinema_bg_1797097323275.jpg';
import { ResolvedTheme } from '../features/theme/models/themeModel';

interface CinematicBackgroundProps {
  resolvedTheme: ResolvedTheme;
}

interface DustParticle {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  vx: number;
  vy: number;
  radius: number;
  depth: number; // 0.35 .. 1.0 (parallax & glow scaling)
  alpha: number;
  phase: number;
  twinkleSpeed: number;
  isWhiteHighlight: boolean;
  hasStreak: boolean;
}

interface LightStreak {
  x: number;
  y: number;
  length: number;
  angle: number;
  speed: number;
  alpha: number;
  width: number;
  band: 'top' | 'bottom';
}

const PARTICLE_COUNT = 260;
const STREAK_COUNT = 12;

function createParticles(): DustParticle[] {
  const particles: DustParticle[] = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Concentrate slightly denser particles around outer edges while leaving subtle ambient dust across depth
    let x = Math.random();
    let y = Math.random();
    if (i % 3 !== 0) {
      // Bias ~66% of motes toward edge bands & corners so central canvas stays uncluttered
      const edgeChoice = Math.random();
      if (edgeChoice < 0.5) {
        y = Math.random() < 0.5 ? Math.random() * 0.26 : 0.74 + Math.random() * 0.26;
      } else {
        x = Math.random() < 0.5 ? Math.random() * 0.22 : 0.78 + Math.random() * 0.22;
      }
    }

    const depth = 0.35 + Math.random() * 0.65;
    const isWhiteHighlight = i % 5 === 0;
    const hasStreak = i % 9 === 0 && depth > 0.72;

    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 0.00011 * depth,
      vy: (-0.00004 - Math.random() * 0.00009) * depth,
      radius: isWhiteHighlight ? 0.55 + Math.random() * 1.0 : 0.75 + Math.random() * 1.65,
      depth,
      alpha: isWhiteHighlight
        ? 0.14 + Math.random() * 0.28
        : 0.12 + Math.random() * 0.44,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.7 + Math.random() * 1.6,
      isWhiteHighlight,
      hasStreak,
    });
  }
  return particles;
}

function createStreaks(): LightStreak[] {
  const streaks: LightStreak[] = [];
  for (let i = 0; i < STREAK_COUNT; i++) {
    const band: 'top' | 'bottom' = i % 2 === 0 ? 'top' : 'bottom';
    streaks.push({
      x: Math.random(),
      y: band === 'top' ? 0.03 + Math.random() * 0.18 : 0.79 + Math.random() * 0.18,
      length: 90 + Math.random() * 190,
      angle: band === 'top' ? -0.14 + (Math.random() - 0.5) * 0.08 : -0.1 + (Math.random() - 0.5) * 0.08,
      speed: 0.00018 + Math.random() * 0.00028,
      alpha: 0.05 + Math.random() * 0.1,
      width: 0.8 + Math.random() * 1.4,
      band,
    });
  }
  return streaks;
}

export const CinematicBackground: React.FC<CinematicBackgroundProps> = ({
  resolvedTheme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backdropLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (resolvedTheme !== 'dark') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
    };
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particles = createParticles();
    const streaks = createStreaks();

    // Smooth interactive cursor state (defaults to edge focal orbit until user moves cursor)
    const pointer = {
      targetX: width * 0.82,
      targetY: height * 0.68,
      x: width * 0.82,
      y: height * 0.68,
      active: false,
      lastMovedAt: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      pointer.lastMovedAt = performance.now();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    let scrollRatio = 0;
    const onScroll = () => {
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatio = window.scrollY / docHeight;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const drawEnergyRibbon = (
      timeSec: number,
      baseYRatio: number,
      amplitude: number,
      frequency: number,
      speed: number,
      alpha: number,
      lineWidth: number,
      hasWhiteCore: boolean
    ) => {
      const segments = 46;
      const stepX = width / segments;

      ctx.beginPath();
      for (let s = 0; s <= segments; s++) {
        const px = s * stepX;
        const normX = px / Math.max(1, width);

        // Organic layered wave curve
        const wave1 = Math.sin(normX * Math.PI * frequency + timeSec * speed) * amplitude;
        const wave2 = Math.cos(normX * Math.PI * (frequency * 1.65) - timeSec * (speed * 0.72)) * (amplitude * 0.42);

        let py = height * baseYRatio + wave1 + wave2;

        // Subtle interactive deflection around cursor position
        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const distSq = dx * dx + dy * dy;
        const influenceRadius = 320;
        if (distSq < influenceRadius * influenceRadius) {
          const dist = Math.sqrt(distSq);
          const falloff = Math.pow(1 - dist / influenceRadius, 2);
          const pushSign = baseYRatio < 0.5 ? -1 : 1;
          py += pushSign * falloff * 26 + (dy / Math.max(24, dist)) * falloff * 14;
        }

        if (s === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }

      // Soft outer neon-green luminescence pass
      ctx.strokeStyle = `rgba(112, 224, 0, ${alpha * 0.42})`;
      ctx.lineWidth = lineWidth * 3.8;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Primary flowing #70E000 light trail pass
      ctx.strokeStyle = `rgba(112, 224, 0, ${alpha})`;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      // Ultra-fine subtle white specular core
      if (hasWhiteCore) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.16, alpha * 0.48)})`;
        ctx.lineWidth = Math.max(0.55, lineWidth * 0.35);
        ctx.stroke();
      }
    };

    const renderFrame = (now: number) => {
      const timeSec = now * 0.001;

      // Ambient graceful periphery orbit when pointer is idle
      if (!pointer.active || now - pointer.lastMovedAt > 4800) {
        pointer.targetX = width * (0.5 + Math.cos(timeSec * 0.19) * 0.34);
        pointer.targetY = height * (0.5 + Math.sin(timeSec * 0.14) * 0.32);
      }

      const ease = prefersReduced ? 1 : 0.065;
      pointer.x += (pointer.targetX - pointer.x) * ease;
      pointer.y += (pointer.targetY - pointer.y) * ease;

      // Apply delicate parallax to underlying 16:9 image concept layer
      if (backdropLayerRef.current && !prefersReduced) {
        const pxOffset = ((pointer.x / Math.max(1, width)) - 0.5) * -18;
        const pyOffset = ((pointer.y / Math.max(1, height)) - 0.5) * -14 - scrollRatio * 24;
        backdropLayerRef.current.style.transform = `translate3d(${pxOffset.toFixed(1)}px, ${pyOffset.toFixed(1)}px, 0) scale(1.05)`;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Concentrated Soft Radial Green Illumination around cursor focal point
      const spotRadius = Math.max(240, Math.min(width, height) * 0.42);
      const spotGrad = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        spotRadius
      );
      spotGrad.addColorStop(0, 'rgba(112, 224, 0, 0.11)');
      spotGrad.addColorStop(0.32, 'rgba(112, 224, 0, 0.045)');
      spotGrad.addColorStop(0.7, 'rgba(25, 26, 31, 0.02)');
      spotGrad.addColorStop(1, 'rgba(16, 17, 20, 0)');
      ctx.fillStyle = spotGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle Edge Atmospheric Glow Pools (leaving central area dark & clean)
      const topLeftGlow = ctx.createRadialGradient(
        width * 0.08,
        height * 0.06,
        0,
        width * 0.08,
        height * 0.06,
        width * 0.36
      );
      topLeftGlow.addColorStop(0, 'rgba(112, 224, 0, 0.075)');
      topLeftGlow.addColorStop(1, 'rgba(16, 17, 20, 0)');
      ctx.fillStyle = topLeftGlow;
      ctx.fillRect(0, 0, width, height);

      const bottomRightGlow = ctx.createRadialGradient(
        width * 0.92,
        height * 0.9,
        0,
        width * 0.92,
        height * 0.9,
        width * 0.4
      );
      bottomRightGlow.addColorStop(0, 'rgba(112, 224, 0, 0.085)');
      bottomRightGlow.addColorStop(1, 'rgba(16, 17, 20, 0)');
      ctx.fillStyle = bottomRightGlow;
      ctx.fillRect(0, 0, width, height);

      // 3. Layered Flowing Green Energy Waves & Abstract Luminous Curves (Upper & Lower Edges)
      drawEnergyRibbon(timeSec, 0.08, 28, 1.35, 0.36, 0.24, 1.35, true);
      drawEnergyRibbon(timeSec + 2.1, 0.11, 36, 1.15, -0.26, 0.14, 1.9, false);
      drawEnergyRibbon(timeSec + 4.4, 0.055, 18, 1.9, 0.44, 0.18, 0.95, true);

      drawEnergyRibbon(timeSec + 1.2, 0.89, 34, 1.45, -0.32, 0.24, 1.4, true);
      drawEnergyRibbon(timeSec + 3.5, 0.93, 24, 1.1, 0.24, 0.15, 2.1, false);
      drawEnergyRibbon(timeSec + 5.7, 0.84, 22, 1.85, -0.4, 0.12, 0.9, false);

      // 4. Motion-Blur-Inspired Light Streaks gliding smoothly near the edges
      for (let i = 0; i < streaks.length; i++) {
        const st = streaks[i];
        if (!prefersReduced) {
          st.x += st.speed;
          if (st.x > 1.15) st.x = -0.15;
        }
        const sx = st.x * width;
        const sy = st.y * height;
        const ex = sx + Math.cos(st.angle) * st.length;
        const ey = sy + Math.sin(st.angle) * st.length;

        const streakGrad = ctx.createLinearGradient(sx, sy, ex, ey);
        streakGrad.addColorStop(0, 'rgba(112, 224, 0, 0)');
        streakGrad.addColorStop(0.55, `rgba(112, 224, 0, ${st.alpha})`);
        streakGrad.addColorStop(0.85, `rgba(255, 255, 255, ${st.alpha * 0.45})`);
        streakGrad.addColorStop(1, 'rgba(112, 224, 0, 0)');

        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = streakGrad;
        ctx.lineWidth = st.width;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // 5. Hundreds of Floating Dust Particles with Parallax, Twinkle & Cursor Gathering
      const parallaxNormX = (pointer.x / Math.max(1, width)) - 0.5;
      const parallaxNormY = (pointer.y / Math.max(1, height)) - 0.5;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReduced) {
          p.x += p.vx + Math.sin(timeSec * 0.45 + p.phase) * 0.000035;
          p.y += p.vy + Math.cos(timeSec * 0.38 + p.phase) * 0.000025;

          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
          if (p.y < -0.02) p.y = 1.02;
          if (p.y > 1.02) p.y = -0.02;
        }

        // Base screen position + multi-layer parallax
        let sx = p.x * width - parallaxNormX * 28 * p.depth;
        let sy = p.y * height - parallaxNormY * 22 * p.depth;

        // Soft magnetic attraction + orbital swirl near mouse focal point
        const dx = pointer.x - sx;
        const dy = pointer.y - sy;
        const distSq = dx * dx + dy * dy;
        const gatherRadius = 250;
        let boostAlpha = 0;

        if (distSq < gatherRadius * gatherRadius) {
          const dist = Math.sqrt(distSq);
          const factor = Math.pow(1 - dist / gatherRadius, 1.8);
          sx += dx * factor * 0.16 * p.depth;
          sy += dy * factor * 0.16 * p.depth;
          // Gentle orbital swirl around focal point
          sx += (-dy / Math.max(20, dist)) * factor * 10 * Math.sin(timeSec * 1.1 + p.phase);
          sy += (dx / Math.max(20, dist)) * factor * 10 * Math.sin(timeSec * 1.1 + p.phase);
          boostAlpha = factor * 0.36;
        }

        // Attenuate alpha smoothly inside the central quiet zone so content/posters never get noisy
        const centerDistX = Math.abs(sx / Math.max(1, width) - 0.5) * 2;
        const centerDistY = Math.abs(sy / Math.max(1, height) - 0.5) * 2;
        const edgeMask = Math.min(1, 0.34 + Math.max(centerDistX, centerDistY) * 0.72);

        const twinkle = 0.65 + 0.35 * Math.sin(timeSec * p.twinkleSpeed + p.phase);
        const finalAlpha = Math.min(0.85, (p.alpha * twinkle + boostAlpha) * edgeMask);

        if (finalAlpha <= 0.02) continue;

        if (p.hasStreak && !p.isWhiteHighlight) {
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - p.vx * 18000, sy - p.vy * 18000);
          ctx.strokeStyle = `rgba(112, 224, 0, ${finalAlpha * 0.55})`;
          ctx.lineWidth = p.radius * 0.9;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Soft halo on brighter neon-green motes
        if (!p.isWhiteHighlight && p.radius > 1.35) {
          ctx.beginPath();
          ctx.arc(sx, sy, p.radius * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(112, 224, 0, ${finalAlpha * 0.16})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(sx, sy, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.isWhiteHighlight
          ? `rgba(255, 255, 255, ${finalAlpha})`
          : `rgba(112, 224, 0, ${finalAlpha})`;
        ctx.fill();
      }
    };

    let rafId = 0;
    let paused = document.hidden;

    const loop = (now: number) => {
      if (paused) return;
      renderFrame(now);
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onVisibilityChange = () => {
      paused = document.hidden;
      if (!paused && !prefersReduced) {
        rafId = window.requestAnimationFrame(loop);
      } else if (paused && rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    renderFrame(performance.now());
    if (!prefersReduced && !paused) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [resolvedTheme]);

  if (resolvedTheme !== 'dark') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#101114]"
    >
      {/* Layer 1: Bespoke 16:9 Wide Atmospheric Backdrop with Parallax & Central Negative-Space Mask */}
      <div
        ref={backdropLayerRef}
        className="absolute inset-0 will-change-transform transition-transform duration-300 ease-out scale-[1.04]"
      >
        <img
          src={cinemaBgUrl}
          alt=""
          className="h-full w-full object-cover opacity-[0.38] saturate-[1.08]"
          draggable={false}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 46%, rgba(16, 17, 20, 0.92) 0%, rgba(16, 17, 20, 0.56) 54%, rgba(16, 17, 20, 0.14) 100%)',
          }}
        />
      </div>

      {/* Layer 2: Subtle Secondary Dark Vignette Depth (#191A1F -> #101114) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(25, 26, 31, 0.28) 0%, rgba(16, 17, 20, 0) 68%)',
        }}
      />

      {/* Layer 3: Real-Time Mouse-Interactive Neon-Green Waves, Dust & Focal Illumination */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
};
