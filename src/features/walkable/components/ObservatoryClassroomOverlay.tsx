import { useEffect, useRef, type RefObject } from 'react';
import { Sparkles, Telescope, X } from 'lucide-react';
import {
  OBSERVATORY_CLASSROOM,
  OBSERVATORY_STATIONS,
  type ObservatoryCloseUpCrop,
  type ObservatoryStationDefinition,
} from '@/src/data/observatoryClassroomConfig';
import { useModalFocus } from '@/src/hooks/useModalFocus';
import { OBSERVATORY_CLASSROOM_BG_ASSET_URL } from '../engine/assetLoader';

interface ObservatoryArchitecturalLabelsProps {
  layerRef: RefObject<HTMLDivElement | null>;
}

/**
 * Gözlemevi sınıfındaki tüm Türkçe başlık ve tabela metinlerini görselin içine gömmeden
 * doğrudan React/HTML katmanıyla referans mimarideki kemer ve kürsülere birebir oturtur.
 */
export function ObservatoryArchitecturalLabels({
  layerRef,
}: ObservatoryArchitecturalLabelsProps) {
  const { width, height, titleLines, subtitle, headerPlacement, centerPodiumPlacement } =
    OBSERVATORY_CLASSROOM;

  return (
    <div
      ref={layerRef}
      aria-label="Yerden Göklere gözlemevi mimari başlıkları"
      style={{
        width,
        height,
        visibility: 'hidden',
        transformOrigin: '0 0',
      }}
      className="pointer-events-none absolute top-0 left-0 z-10 select-none overflow-hidden"
    >
      {/* Merkezî Kemer Ana Başlık: İki satır hâlinde ortalanmış YERDEN / GÖKLERE */}
      <div
        style={{
          left: headerPlacement.titleCenterX,
          top: headerPlacement.titleTopY,
          width: 210,
          transform: 'translateX(-50%)',
        }}
        className="absolute text-center"
      >
        <h1
          className="font-serif text-[length:calc(15.5px*var(--a11y-text-scale,1))] font-extrabold tracking-[0.07em] text-[#f7df9d] uppercase leading-[1.06]"
          style={{
            textShadow: '0 2px 5px rgba(9, 18, 42, 0.96), 0 0 10px rgba(247, 223, 157, 0.25)',
          }}
        >
          {titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
      </div>

      {/* Merkezî Altın Şerit Alt Başlık: Uzayı Keşfediyorum */}
      <div
        style={{
          left: headerPlacement.subtitleCenterX,
          top: headerPlacement.subtitleTopY,
          width: 170,
          transform: 'translateX(-50%)',
        }}
        className="absolute text-center"
      >
        <p className="whitespace-nowrap font-serif text-[length:calc(11.5px*var(--a11y-text-scale,1))] font-bold tracking-[0.02em] text-[#172747] leading-none">
          {subtitle}
        </p>
      </div>

      {/* Dört Keşif Alanı Kemer Başlıkları */}
      {OBSERVATORY_STATIONS.map((station) => {
        if (!station.archLabel) return null;
        return (
          <div
            key={station.id}
            data-observatory-label={station.id}
            style={{
              left: station.archLabel.x,
              top: station.archLabel.y,
              width: station.archLabel.width,
              transform: 'translate(-50%, -50%)',
              fontSize: `${station.archLabel.fontSize}px`,
            }}
            className="absolute text-center font-bold leading-[1.18] text-[#fff8e6]"
          >
            {station.archLabel.lines.map((line) => (
              <span
                key={line}
                className="block"
                style={{
                  textShadow: '0 1px 4px rgba(8, 16, 36, 0.96)',
                }}
              >
                {line}
              </span>
            ))}
          </div>
        );
      })}

      {/* Merkezî Güneş Sistemi Bilgi Kürsüsü Başlığı ve Temsilî Gösterim İbaresi */}
      <div
        style={{
          left: centerPodiumPlacement.titleCenterX,
          top: centerPodiumPlacement.titleTopY,
          width: 132,
          transform: 'translateX(-50%)',
        }}
        className="absolute text-center"
      >
        <span
          className="block text-[length:calc(12.5px*var(--a11y-text-scale,1))] font-extrabold tracking-wide text-[#f8f3e3]"
          style={{ textShadow: '0 1px 3px rgba(7, 17, 38, 0.95)' }}
        >
          Güneş Sistemi
        </span>
      </div>

      <div
        style={{
          left: centerPodiumPlacement.representativeCenterX,
          top: centerPodiumPlacement.representativeTopY,
          width: 120,
          transform: 'translateX(-50%)',
        }}
        className="absolute text-center"
      >
        <span className="inline-block rounded-full border border-[#f6dc9b]/50 bg-[#0d1f44]/85 px-2 py-[1px] text-[length:calc(7.5px*var(--a11y-text-scale,1))] font-semibold tracking-wide text-[#f7e7ba]">
          {centerPodiumPlacement.representativeLabel}
        </span>
      </div>
    </div>
  );
}

function ObservatoryCloseUpPreview({
  crop,
  title,
}: {
  crop: ObservatoryCloseUpCrop;
  title: string;
}) {
  const bgSizeX = (OBSERVATORY_CLASSROOM.width / crop.width) * 100;
  const bgSizeY = (OBSERVATORY_CLASSROOM.height / crop.height) * 100;
  const maxPosX = OBSERVATORY_CLASSROOM.width - crop.width;
  const maxPosY = OBSERVATORY_CLASSROOM.height - crop.height;
  const bgPosX = maxPosX > 0 ? (crop.x / maxPosX) * 100 : 0;
  const bgPosY = maxPosY > 0 ? (crop.y / maxPosY) * 100 : 0;

  return (
    <div
      role="img"
      aria-label={`${title} yakın görseli`}
      style={{
        aspectRatio: `${crop.width} / ${crop.height}`,
        backgroundImage: `url(${OBSERVATORY_CLASSROOM_BG_ASSET_URL})`,
        backgroundSize: `${bgSizeX.toFixed(2)}% ${bgSizeY.toFixed(2)}%`,
        backgroundPosition: `${bgPosX.toFixed(2)}% ${bgPosY.toFixed(2)}%`,
        backgroundRepeat: 'no-repeat',
      }}
      className="mx-auto mb-4 max-h-56 w-full rounded-2xl border border-[#f3cc7a]/45 bg-[#09152e] shadow-inner"
    />
  );
}

interface ObservatoryStationCardProps {
  station: ObservatoryStationDefinition | null;
  onClose: () => void;
}

/**
 * Gözlemevindeki keşif panoları, merkezî Güneş Sistemi veya pirinç teleskoba
 * yaklaşıp etkileşim başlatıldığında açılan yakın inceleme / bilgi kartı.
 * Henüz etkinliği olmayan panolarda yakın görsel ile yalnızca "Yakında" bilgisi gösterilir.
 */
export function ObservatoryStationCard({ station, onClose }: ObservatoryStationCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Odak kartın içinde kalır, kart kapanınca önceki yere döner; açılışta kapatma düğmesindedir.
  useModalFocus(cardRef, station !== null);
  useEffect(() => {
    if (station) closeButtonRef.current?.focus();
  }, [station]);

  useEffect(() => {
    if (!station) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [station, onClose]);

  if (!station) return null;

  const isComingSoonPanel = Boolean(station.comingSoon);

  return (
    <div
      ref={cardRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="observatory-station-title"
      data-testid="observatory-station-card"
      data-station-id={station.id}
      className="fixed inset-0 z-50 flex items-center justify-center outline-none bg-[#09142c]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-3xl border-2 border-[#d8a94c] bg-[#102042]/95 p-5 sm:p-6 text-[#f8f1dd] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e6be6c]/50 bg-[#1b3263] text-[#f6dc9b]">
              {station.kind === 'telescope' ? (
                <Telescope className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <span className="text-[length:calc(11px*var(--a11y-text-scale,1))] font-bold tracking-wider text-[#f3cc7a] uppercase">
                {station.badgeLabel}
              </span>
              <h2
                id="observatory-station-title"
                className="text-lg font-extrabold text-[#fff7e2]"
              >
                {station.title}
              </h2>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Panoyu kapat"
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-[#f6dc9b]/30 bg-[#182d59] text-[#f7e7ba] transition-colors hover:bg-[#223e77]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {station.closeUpCrop && (
          <ObservatoryCloseUpPreview crop={station.closeUpCrop} title={station.title} />
        )}

        {isComingSoonPanel ? (
          <div className="mb-4 rounded-2xl border border-[#f3cc7a]/40 bg-[#0b1733]/85 px-4 py-3 text-center">
            <span className="inline-block rounded-full border border-[#f6dc9b]/50 bg-[#1b3263] px-3.5 py-1 text-sm font-extrabold tracking-wide text-[#f7df9d]">
              Yakında
            </span>
          </div>
        ) : (
          <>
            <p className="mb-3.5 text-sm leading-relaxed text-[#e6ecf8]">{station.summary}</p>

            <ul className="mb-4 space-y-2 rounded-2xl border border-[#f6dc9b]/20 bg-[#0b1733]/80 p-3.5 text-xs sm:text-sm text-[#f4ecda]">
              {station.scientificFacts.map((fact) => (
                <li key={fact} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f3cc7a]"
                    aria-hidden="true"
                  />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>

            {station.representativeNotice && (
              <p className="mb-4 rounded-xl border border-[#f3cc7a]/35 bg-[#1b315f]/85 px-3 py-2 text-xs font-semibold text-[#fbe4a8]">
                {station.representativeNotice}
              </p>
            )}
          </>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[#d8a94c] px-5 py-2 text-sm font-bold text-[#102042] transition-colors hover:bg-[#e8be66]"
          >
            Gözlemevine Dön
          </button>
        </div>
      </div>
    </div>
  );
}
