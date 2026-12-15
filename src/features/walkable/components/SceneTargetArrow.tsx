import { useEffect, useRef, type RefObject } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Position } from '../types';
import { placeTargetArrow } from '../targetArrow';

/**
 * Sıradaki hedefi gösteren ok. Hedef ekrandaysa üstünde aşağıyı, ekran dışındaysa kenarda hedefin
 * yönünü gösterir. `layerRef`, sahne ölçüsünde olup kamerayla birlikte dönüştürülen katmandır.
 */
export function SceneTargetArrow({ layerRef, scene, target }: {
  layerRef: RefObject<HTMLElement | null>;
  scene: { width: number; height: number };
  target: Position;
}) {
  const arrowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const follow = () => {
      frame = window.requestAnimationFrame(follow);
      const arrow = arrowRef.current;
      const layer = layerRef.current?.getBoundingClientRect();
      const view = arrow?.offsetParent?.getBoundingClientRect();
      if (!arrow || !view) return;
      if (!layer?.width || !layerRef.current?.style.transform) {
        arrow.style.opacity = '0';
        return;
      }
      const { x, y, angle, onScreen } = placeTargetArrow({
        x: layer.left - view.left + (target.x / scene.width) * layer.width,
        y: layer.top - view.top + (target.y / scene.height) * layer.height,
      }, view);
      arrow.style.opacity = '1';
      arrow.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -50%) rotate(${angle}rad)`;
      arrow.dataset.onScreen = String(onScreen);
    };
    frame = window.requestAnimationFrame(follow);
    return () => window.cancelAnimationFrame(frame);
  }, [layerRef, scene, target]);

  return (
    <div ref={arrowRef} aria-hidden="true" data-testid="scene-target-arrow" className="pointer-events-none absolute left-0 top-0 z-20 opacity-0">
      <div className="flex size-12 animate-pulse items-center justify-center rounded-full border-2 border-white bg-[#d97706] text-white shadow-lg">
        <ArrowRight className="size-7" strokeWidth={3} />
      </div>
    </div>
  );
}
