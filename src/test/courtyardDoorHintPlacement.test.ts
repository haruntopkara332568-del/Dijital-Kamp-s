import { describe, expect, it } from 'vitest';
import {
  DOOR_HINT_GAP,
  placeCourtyardDoorHint,
  studentWorldBox,
  type ScreenBox,
} from '@/src/features/walkable/courtyardDoorHintPlacement';

const hint = { width: 230, height: 104 };

function hintBox(p: { x: number; y: number }, size = hint): ScreenBox {
  return { left: p.x - size.width / 2, right: p.x + size.width / 2, top: p.y, bottom: p.y + size.height };
}

function overlaps(a: ScreenBox, b: ScreenBox) {
  return Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);
}

/** Keşif Merkezi kapısı: yaklaşma noktası (326, 316); öğrenci kutusu yakınlaştırmayla büyür. */
function scene(zoom: number, studentWorld: { x: number; y: number }, viewport = { w: 1920, h: 1080 }) {
  const cameraX = 0;
  const cameraY = 150;
  const toScreen = (p: { x: number; y: number }) => ({ x: (p.x - cameraX) * zoom, y: (p.y - cameraY) * zoom });
  const door = toScreen({ x: 326, y: 316 });
  const world = studentWorldBox(studentWorld.x, studentWorld.y);
  const tl = toScreen({ x: world.left, y: world.top });
  const br = toScreen({ x: world.right, y: world.bottom });
  return {
    viewportWidth: viewport.w,
    viewportHeight: viewport.h,
    door,
    student: { left: tl.x, top: tl.y, right: br.x, bottom: br.y },
  };
}

describe('Avlu kapısı "Gir" balonu', () => {
  it('öğrenci yokken eski yerinde durur (kapının 165 px yanı)', () => {
    const p = placeCourtyardDoorHint({ viewportWidth: 1280, viewportHeight: 720, door: { x: 400, y: 300 }, student: null, hint });
    expect(p).toEqual({ x: 565, y: 282 });
  });

  it('öğrenciyle çakışmıyorsa yerini değiştirmez', () => {
    const input = scene(1, { x: 326, y: 316 }, { w: 1280, h: 720 });
    const before = placeCourtyardDoorHint({ ...input, student: null, hint });
    const after = placeCourtyardDoorHint({ ...input, hint });
    expect(after).toEqual(before);
  });

  it.each([1.37, 2, 2.6])('akıllı tahtada (yakınlaştırma %s) kapıya sağdan gelen öğrencinin üstüne binmez', (zoom) => {
    const input = scene(zoom, { x: 345, y: 322 });
    const placed = placeCourtyardDoorHint({ ...input, hint });
    expect(overlaps(hintBox(placed), input.student)).toBe(false);
    const legacy = placeCourtyardDoorHint({ ...input, student: null, hint });
    if (zoom >= 2) expect(overlaps(hintBox(legacy), input.student)).toBe(true);
  });

  it('balon öğrenciden en az boşluk kadar uzak durur', () => {
    const input = scene(2.6, { x: 345, y: 322 });
    const placed = placeCourtyardDoorHint({ ...input, hint });
    const box = hintBox(placed);
    const gap = Math.max(box.left - input.student.right, input.student.left - box.right, box.top - input.student.bottom, input.student.top - box.bottom);
    expect(gap).toBeGreaterThanOrEqual(DOOR_HINT_GAP - 1);
  });

  it('dar ekranda kapının önüne gelen öğrencinin üstüne binmez ve ekranda kalır', () => {
    const input = scene(1, { x: 326, y: 334 }, { w: 560, h: 800 });
    const placed = placeCourtyardDoorHint({ ...input, hint });
    const box = hintBox(placed);
    expect(overlaps(box, input.student)).toBe(false);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(560);
    expect(box.top).toBeGreaterThanOrEqual(0);
    expect(box.bottom).toBeLessThanOrEqual(800);
  });

  it('balon her zaman ekranın içinde kalır', () => {
    for (const zoom of [0.8, 1, 1.37, 2, 2.6]) {
      for (const x of [300, 326, 350]) {
        const input = scene(zoom, { x, y: 322 });
        const box = hintBox(placeCourtyardDoorHint({ ...input, hint }));
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(input.viewportWidth);
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.bottom).toBeLessThanOrEqual(input.viewportHeight);
      }
    }
  });
});
