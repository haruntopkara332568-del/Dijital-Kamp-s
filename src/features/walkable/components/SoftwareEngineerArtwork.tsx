import type { RobotDirection } from '@/src/data/softwareEngineerContent';

/**
 * Selçuklu avlusundaki taş, çini, ahşap bank, Tasarım Atölyesi taç kapısı ve
 * kitap kolisi taşıyan robot SVG bileşenleri.
 * Tüm renkler yalnızca src/styles/globals.css belirteçlerinden alınır.
 */

const DIRECTION_ROTATION: Record<RobotDirection, number> = {
  up: 0,
  right: 90,
  down: 180,
  left: 270,
};

export function WorkshopPortalSvg({
  title,
  delivered,
}: {
  title: string;
  delivered: boolean;
}) {
  return (
    <div className="se-portal" aria-label={title}>
      <svg
        viewBox="0 0 320 96"
        className="se-portal-svg"
        role="img"
        aria-hidden="true"
      >
        {/* Taş kemer gövdesi */}
        <rect
          x="10"
          y="8"
          width="300"
          height="86"
          rx="14"
          fill="var(--stone-light)"
          stroke="var(--stone-dark)"
          strokeWidth="3"
        />
        {/* Turkuaz Selçuklu çini çerçevesi */}
        <path
          d="M36 92 V46 Q36 16 160 14 Q284 16 284 46 V92 Z"
          fill="var(--seljuk-teal)"
          stroke="var(--seljuk-teal-shade)"
          strokeWidth="2.5"
        />
        {/* İç kemer taş bandı */}
        <path
          d="M52 92 V50 Q52 26 160 24 Q268 26 268 50 V92 Z"
          fill="var(--stone-cream)"
          stroke="var(--seljuk-turquoise-bright)"
          strokeWidth="2"
        />
        {/* Sol ve sağ çini yıldız rozetleri */}
        <g transform="translate(24, 52)" fill="var(--seljuk-turquoise-bright)">
          <rect x="-7" y="-7" width="14" height="14" rx="1.5" />
          <rect x="-7" y="-7" width="14" height="14" rx="1.5" transform="rotate(45)" />
          <circle cx="0" cy="0" r="3" fill="var(--stone-cream)" />
        </g>
        <g transform="translate(296, 52)" fill="var(--seljuk-turquoise-bright)">
          <rect x="-7" y="-7" width="14" height="14" rx="1.5" />
          <rect x="-7" y="-7" width="14" height="14" rx="1.5" transform="rotate(45)" />
          <circle cx="0" cy="0" r="3" fill="var(--stone-cream)" />
        </g>
        {/* Açık atölye kapısı */}
        <path
          d="M114 92 V64 Q114 52 160 52 Q206 52 206 64 V92 Z"
          fill="var(--wood-deep)"
          stroke="var(--wood-warm)"
          strokeWidth="2.5"
        />
        {/* Atölye içi sıcak ışık */}
        <path
          d="M124 92 V67 Q124 58 160 58 Q196 58 196 67 V92 Z"
          fill="var(--sandstone-gold-soft)"
        />
        {/* İçeride raf çizgileri */}
        <line x1="134" y1="74" x2="186" y2="74" stroke="var(--wood-warm)" strokeWidth="2.5" />
        <line x1="134" y1="84" x2="186" y2="84" stroke="var(--wood-warm)" strokeWidth="2.5" />
        {/* Teslim edilen kitap kolisi eşikte belirir */}
        {delivered && (
          <g transform="translate(146, 68)">
            <rect x="3" y="-7" width="5" height="9" rx="1" fill="var(--seljuk-teal)" />
            <rect x="9" y="-9" width="5" height="11" rx="1" fill="var(--terracotta)" />
            <rect x="15" y="-8" width="5" height="10" rx="1" fill="var(--courtyard-sage)" />
            <rect x="21" y="-7" width="4" height="9" rx="1" fill="var(--sandstone-gold)" />
            <rect
              x="0"
              y="0"
              width="28"
              height="20"
              rx="2.5"
              fill="var(--stone-mid)"
              stroke="var(--wood-deep)"
              strokeWidth="2"
            />
            <line x1="0" y1="8" x2="28" y2="8" stroke="var(--wood-warm)" strokeWidth="1.5" />
          </g>
        )}
      </svg>
      <span className="se-portal-title">{title}</span>
    </div>
  );
}

export function CourtyardBenchSvg({ label }: { label: string }) {
  return (
    <svg
      viewBox="0 0 96 76"
      className="se-bench-svg"
      role="img"
      aria-label={label}
    >
      {/* Zemin gölgesi */}
      <ellipse cx="48" cy="64" rx="38" ry="8" fill="var(--iso-shadow)" opacity="0.2" />
      {/* Demir ayaklar */}
      <rect x="14" y="42" width="6" height="22" rx="2" fill="var(--seljuk-navy-deep)" />
      <rect x="76" y="42" width="6" height="22" rx="2" fill="var(--seljuk-navy-deep)" />
      <rect x="14" y="20" width="5" height="26" rx="2" fill="var(--seljuk-navy-deep)" />
      <rect x="77" y="20" width="5" height="26" rx="2" fill="var(--seljuk-navy-deep)" />
      {/* Sırtlık çıtaları */}
      <rect x="10" y="18" width="76" height="9" rx="3" fill="var(--wood-warm)" stroke="var(--wood-deep)" strokeWidth="2" />
      <rect x="10" y="30" width="76" height="9" rx="3" fill="var(--wood-warm)" stroke="var(--wood-deep)" strokeWidth="2" />
      {/* Oturak tahtası */}
      <rect x="8" y="43" width="80" height="11" rx="3.5" fill="var(--sandstone-gold)" stroke="var(--wood-deep)" strokeWidth="2" />
      {/* Oturak üst ışık çizgisi */}
      <line x1="14" y1="47" x2="82" y2="47" stroke="var(--sandstone-gold-soft)" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

export function RobotWithBooksSvg({
  direction,
  delivered,
  ariaLabel,
}: {
  direction: RobotDirection;
  delivered: boolean;
  ariaLabel: string;
}) {
  const rotation = DIRECTION_ROTATION[direction];

  return (
    <svg
      viewBox="0 0 100 106"
      className="se-robot-svg"
      role="img"
      aria-label={ariaLabel}
    >
      {/* Zemin gölgesi */}
      <ellipse cx="50" cy="92" rx="31" ry="8" fill="var(--iso-shadow)" opacity="0.24" />

      {/* Baktığı yönü gösteren üst ok rozeti */}
      <g transform={`translate(50, 14) rotate(${rotation})`}>
        <circle
          cx="0"
          cy="0"
          r="12"
          fill="var(--campus-surface)"
          stroke="var(--seljuk-teal)"
          strokeWidth="2.5"
        />
        <path
          d="M0 -7 L6 2 H2.4 V7 H-2.4 V2 H-6 Z"
          fill="var(--seljuk-teal)"
        />
      </g>

      {/* Tekerlekler */}
      <rect x="19" y="74" width="11" height="17" rx="4" fill="var(--seljuk-navy-deep)" />
      <rect x="70" y="74" width="11" height="17" rx="4" fill="var(--seljuk-navy-deep)" />
      <circle cx="24.5" cy="82.5" r="3" fill="var(--seljuk-turquoise-bright)" />
      <circle cx="75.5" cy="82.5" r="3" fill="var(--seljuk-turquoise-bright)" />

      {/* Alt şasi */}
      <rect
        x="24"
        y="65"
        width="52"
        height="21"
        rx="8"
        fill="var(--campus-surface)"
        stroke="var(--seljuk-navy)"
        strokeWidth="2.5"
      />
      {/* Şasi üzerindeki küçük Selçuklu yıldızı */}
      <g transform="translate(50, 75.5)" fill="var(--seljuk-teal)">
        <rect x="-4" y="-4" width="8" height="8" rx="1" />
        <rect x="-4" y="-4" width="8" height="8" rx="1" transform="rotate(45)" />
        <circle cx="0" cy="0" r="1.8" fill="var(--campus-surface)" />
      </g>

      {/* Robot gövde ve sevimli ekran yüzü */}
      <rect
        x="26"
        y="36"
        width="48"
        height="31"
        rx="10"
        fill="var(--stone-cream)"
        stroke="var(--seljuk-navy)"
        strokeWidth="2.5"
      />
      <rect
        x="32"
        y="41"
        width="36"
        height="19"
        rx="6"
        fill="var(--seljuk-navy-deep)"
      />
      {/* Gözler ve gülümseme */}
      <circle cx="42" cy="49" r="2.8" fill="var(--seljuk-turquoise-bright)" />
      <circle cx="58" cy="49" r="2.8" fill="var(--seljuk-turquoise-bright)" />
      <path
        d={delivered ? 'M43 53.5 Q50 59 57 53.5' : 'M45 54.5 Q50 57.5 55 54.5'}
        fill="none"
        stroke="var(--seljuk-turquoise-bright)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Teslim edilmediyse kitap kolisini taşır */}
      {!delivered && (
        <g transform="translate(30, 26)">
          {/* Renkli kitap sırtları */}
          <rect x="5" y="-5" width="6" height="10" rx="1.2" fill="var(--seljuk-teal)" />
          <rect x="12" y="-7" width="6" height="12" rx="1.2" fill="var(--terracotta)" />
          <rect x="19" y="-6" width="6" height="11" rx="1.2" fill="var(--courtyard-sage)" />
          <rect x="26" y="-5" width="6" height="10" rx="1.2" fill="var(--sandstone-gold)" />
          {/* Karton kitap kolisi */}
          <rect
            x="2"
            y="2"
            width="36"
            height="14"
            rx="2.5"
            fill="var(--stone-mid)"
            stroke="var(--wood-deep)"
            strokeWidth="2"
          />
          <line x1="2" y1="8" x2="38" y2="8" stroke="var(--wood-warm)" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
