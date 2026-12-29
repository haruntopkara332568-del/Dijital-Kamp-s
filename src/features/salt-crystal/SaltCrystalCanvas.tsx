import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { SALT_CRYSTAL_ASSETS, SALT_CRYSTAL_TEXT } from '@/src/data/saltCrystal';
import { drawSaltCrystal, type CrystalPose } from './drawSaltCrystal';

const SPIN_SPEED = 0.45; // radyan/saniye
const DRAG_SPEED = 0.01; // radyan/piksel
const KEY_STEP = 0.16;
const MAX_PITCH = 1.35;

interface SaltCrystalCanvasProps {
  spinning: boolean;
  onGrab: () => void;
}

export function SaltCrystalCanvas({ spinning, onGrab }: SaltCrystalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pose = useRef<CrystalPose>({ yaw: 0.6, pitch: 0.45 });
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const texture = new Image();
    let frame = 0;

    const draw = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)];
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      // Küpün köşegeni kenarının √3 katıdır; hangi yöne dönerse dönsün sahneye sığar.
      const size = Math.min(width, height) * 0.54;
      ctx.translate(width / 2, height / 2);
      drawSaltCrystal(ctx, texture.naturalWidth ? texture : null, texture.naturalWidth, size, pose.current);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; draw(); });
    };

    redraw.current = request;
    texture.onload = request;
    texture.src = SALT_CRYSTAL_ASSETS.texture;
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(request);
    observer?.observe(canvas);
    request();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      texture.onload = null;
      redraw.current = () => {};
    };
  }, []);

  useEffect(() => {
    if (!spinning) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      // Sekme arkadayken geçen süre birden eklenmesin.
      pose.current.yaw += Math.min(0.1, (now - last) / 1000) * SPIN_SPEED;
      last = now;
      redraw.current();
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [spinning]);

  const turn = (yaw: number, pitch: number) => {
    pose.current.yaw += yaw;
    pose.current.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pose.current.pitch + pitch));
    redraw.current();
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (drag.current) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    onGrab();
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    turn((event.clientX - start.x) * DRAG_SPEED, (event.clientY - start.y) * DRAG_SPEED);
    drag.current = { id: start.id, x: event.clientX, y: event.clientY };
  };
  const onPointerEnd = (event: PointerEvent<HTMLCanvasElement>) => {
    if (drag.current?.id === event.pointerId) drag.current = null;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const step = {
      ArrowLeft: [-KEY_STEP, 0], ArrowRight: [KEY_STEP, 0], ArrowUp: [0, -KEY_STEP], ArrowDown: [0, KEY_STEP],
    }[event.key];
    if (!step) return;
    event.preventDefault();
    onGrab();
    turn(step[0], step[1]);
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      tabIndex={0}
      aria-label={SALT_CRYSTAL_TEXT.canvasLabel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
      className="absolute inset-0 size-full cursor-grab touch-none active:cursor-grabbing"
    />
  );
}
