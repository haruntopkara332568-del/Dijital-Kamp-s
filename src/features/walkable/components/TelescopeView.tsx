import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { OBSERVATORY_TELESCOPE_VIEW } from '@/src/data/observatoryClassroomConfig';
import { speakSegments, stopSpeaking } from '@/src/services/speech';
import { RECORDED_VOICE_CREDIT, anyRecorded } from '@/src/data/recordedVoices';
import { telescopeVoiceLines } from '@/src/data/recordedVoiceCatalog';
import { TELESCOPE_ZOOM, telescopeBackgroundPosition } from '../telescopeLens';

/** Cümle cümle okunur: her cümlenin kayıtlı sesi önce çalar (akıllı tahtada Türkçe ses motoru olmayabilir). */
const TELESCOPE_LINES = telescopeVoiceLines();
const TELESCOPE_RECORDED = anyRecorded(TELESCOPE_LINES);

function speakNarration() {
  void speakSegments(TELESCOPE_LINES.map((text) => ({ lang: 'tr-TR' as const, text })));
}

interface TelescopeViewProps {
  onClose: () => void;
  speechEnabled: boolean;
}

/**
 * Pirinç teleskoptan bakış. Ekranda yazı yoktur: gökyüzü fotoğrafı dairesel mercekte görünür,
 * Kutup Yıldızı bilgisi sesli okunur. Seslendirme kapalıysa hoparlör düğmesiyle dinlenebilir;
 * ekran okuyucular aynı bilgiyi görünmez metinden okur.
 */
export default function TelescopeView({ onClose, speechEnabled }: TelescopeViewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [focused, setFocused] = useState(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.showModal === 'function' && !dialog.open) dialog.showModal();
    return () => {
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
    };
  }, []);

  // Mercek "netleşir": kısa bir bulanıklıktan net görüntüye geçer (azaltılmış harekette anında).
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setFocused(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (speechEnabled) speakNarration();
    return () => stopSpeaking();
  }, [speechEnabled]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Pirinç teleskop: Kutup Yıldızı"
      data-testid="telescope-view"
      className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none overflow-hidden border-0 bg-[#02040b] p-0"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-5 p-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Gözlemevine dön"
          className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-full border border-[#d8a94c]/70 bg-[#1b2a4d] text-[#f7e7ba] transition-colors hover:bg-[#25396a]"
        >
          <X className="h-6 w-6" aria-hidden="true" />
        </button>

        <div
          className="rounded-full p-[clamp(10px,2.2vmin,20px)] shadow-[0_0_60px_rgba(216,169,76,0.25)]"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, #f6dc9b 0%, #c89b4b 38%, #7a5420 72%, #3d2a10 100%)',
          }}
        >
          <div
            role="img"
            aria-label={OBSERVATORY_TELESCOPE_VIEW.imageAlt}
            data-testid="telescope-eyepiece"
            className="relative h-[min(78vmin,72dvh)] w-[min(78vmin,72dvh)] overflow-hidden rounded-full bg-[#050a1c] transition-[filter,transform] duration-[1400ms] ease-out motion-reduce:transition-none"
            style={{
              filter: focused ? 'none' : 'blur(6px)',
              transform: focused ? 'none' : 'scale(1.06)',
              backgroundImage: `url(${OBSERVATORY_TELESCOPE_VIEW.imageSrc})`,
              backgroundSize: `${TELESCOPE_ZOOM * 100}% auto`,
              backgroundPosition: telescopeBackgroundPosition(OBSERVATORY_TELESCOPE_VIEW.focus),
              backgroundRepeat: 'no-repeat',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{ background: 'radial-gradient(circle, transparent 58%, rgba(0,0,0,0.85) 100%)' }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={speakNarration}
          aria-label="Kutup Yıldızı bilgisini dinle"
          className="inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-full border border-[#d8a94c]/70 bg-[#1b2a4d] text-[#f7e7ba] transition-colors hover:bg-[#25396a]"
        >
          <Volume2 className="h-6 w-6" aria-hidden="true" />
        </button>

        {TELESCOPE_RECORDED && <p className="text-[11px] text-white/60">{RECORDED_VOICE_CREDIT}</p>}
        <p className="sr-only">{OBSERVATORY_TELESCOPE_VIEW.narration}</p>
      </div>
    </dialog>
  );
}
