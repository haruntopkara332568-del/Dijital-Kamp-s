const BACKGROUND_STARS = Array.from({ length: 46 }, (_, i) => ({
  x: ((i * 73 + 19) % 100) / 100,
  y: ((i * 41 + 31) % 100) / 100,
  r: 0.7 + ((i * 17) % 10) * 0.11,
  a: 0.35 + ((i * 29) % 10) * 0.06,
}));

/** Derin uzay arka planı ve yıldızlar (mantıksal w×h alanı). */
export function drawStarfield(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, w * 0.68);
  bgGrad.addColorStop(0, '#102247');
  bgGrad.addColorStop(0.65, '#08132b');
  bgGrad.addColorStop(1, '#040917');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  for (const star of BACKGROUND_STARS) {
    ctx.fillStyle = `rgba(255, 248, 224, ${star.a})`;
    ctx.beginPath();
    ctx.arc(star.x * w, star.y * h, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
}
