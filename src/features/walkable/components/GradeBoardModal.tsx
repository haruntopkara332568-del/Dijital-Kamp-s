import { useEffect, useState, useRef } from 'react';
import { X, Check, Sparkles, School } from 'lucide-react';
import { GRADE_LIST } from '@/src/data/gradeProfiles';
import { isGradeOpen } from '@/src/data/gradeSelectionConfig';
import type { GradeLevel } from '@/src/types/campus';

export interface GradeBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGrade: GradeLevel | null;
  onSelectGrade: (grade: GradeLevel) => void;
}

export function GradeBoardModal(props: GradeBoardModalProps) {
  if (!props.isOpen) return null;
  return <GradeBoardDialog {...props} />;
}

function GradeBoardDialog({
  onClose,
  selectedGrade,
  onSelectGrade,
}: GradeBoardModalProps) {
  const [activeGrade, setActiveGrade] = useState<GradeLevel | null>(selectedGrade);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Escape tuşu ve odak yönetimi: pano açılınca odak pencereye girer, kapanınca eski yerine döner.
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const firstCard = modalRef.current?.querySelector<HTMLButtonElement>('[data-grade-card]:not([disabled])');
    (firstCard ?? closeButtonRef.current)?.focus({ preventScroll: true });
    return () => previous?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !modalRef.current) return;
      const focusable = Array.from(modalRef.current.querySelectorAll<HTMLButtonElement>('button:not([disabled])'));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSave = (gradeToSave?: GradeLevel) => {
    const target = gradeToSave ?? activeGrade;
    if (!target) return;
    onSelectGrade(target);
    setSaveSuccess(true);
    setTimeout(() => {
      onClose();
    }, 450);
  };

  const primaryGrades = GRADE_LIST;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grade-board-title"
    >
      {/* Selçuklu Mimari Ahşap / Taş Kemerli Pano Gövdesi */}
      <div
        ref={modalRef}
        className="relative w-full max-w-lg bg-[#241a12] text-[#fbf2df] rounded-2xl border-4 border-[#bca888] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 35px rgba(216, 151, 43, 0.25)',
        }}
      >
        {/* Selçuklu Turkuaz Çini ve Altın Bordür Şeridi */}
        <div className="h-3 w-full bg-gradient-to-r from-[#0e768a] via-[#249ab0] to-[#0e768a] border-b border-[#d8972b]" />

        {/* Üst Kemer Başlığı */}
        <div className="relative px-5 pt-5 pb-3 border-b border-[#5c4532] bg-[#1a120b]/90 text-center">
          {/* Kapat Butonu */}
          <button
            type="button"
            ref={closeButtonRef}
            onClick={onClose}
            className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-lg text-[#bca888] hover:text-white hover:bg-[#3d2b1d] transition-colors cursor-pointer"
            aria-label="Panoyu Kapat"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Selçuklu Sekiz Köşeli Yıldız Simgesi */}
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#0e768a]/30 border border-[#d8972b] text-[#fef08a] mb-2 shadow-inner">
            <Sparkles className="w-5 h-5 text-[#d8972b]" />
          </div>

          <h2
            id="grade-board-title"
            className="text-lg sm:text-xl font-bold tracking-wide text-[#fbf2df] font-serif"
          >
            SELÇUKLU SINIF SEÇİM PANOSU
          </h2>
          <p className="text-xs text-[#ccb997] mt-1 max-w-sm mx-auto">
            İngilizce dersi etkinlikleri ve akıllı tahta görevlerinin düzeyine uygun olması için sınıfını belirle.
          </p>
        </div>

        {/* Sınıf Kartları Listesi */}
        <div className="p-4 sm:p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Bilgilendirme Bildirimi */}
          {!selectedGrade && (
            <div className="p-3 rounded-xl bg-[#2a1d13] border border-[#d8972b]/50 text-[#fef08a] text-xs leading-relaxed flex items-start gap-2 shadow-inner animate-in fade-in">
              <Sparkles className="w-4 h-4 text-[#d8972b] shrink-0 mt-0.5" />
              <span>
                {GRADE_LIST.every((profile) => isGradeOpen(profile.grade))
                  ? 'Kampüsümüz artık 2, 3 ve 4. sınıflara yönelik çalışmalar sunuyor. Devam etmek için sınıfını seçebilirsin.'
                  : 'Devam etmek için açık olan sınıfı seçebilirsin. Diğer sınıflar yakında açılacak.'}
              </span>
            </div>
          )}

          {/* Başarı Mesajı */}
          {saveSuccess && (
            <div className="p-2.5 rounded-xl bg-[#065f46] text-[#ecfdf5] border border-[#10b981] flex items-center justify-center gap-2 text-xs font-bold animate-in fade-in">
              <Check className="w-4 h-4 text-[#34d399]" />
              <span>Sınıfın başarıyla kaydedildi! Akıllı tahta hazır.</span>
            </div>
          )}

          {/* İlkokul Kademesi (2, 3, 4. Sınıf) */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#fef08a] tracking-wider uppercase border-b border-[#5c4532] pb-1">
              <School className="w-4 h-4 text-[#d8972b]" />
              <span>İlkokul Kademesi</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {primaryGrades.map((profile) => {
                const isSelected = activeGrade === profile.grade;
                const isOpenGrade = isGradeOpen(profile.grade);
                return (
                  <button
                    key={profile.grade}
                    type="button"
                    data-grade-card
                    aria-pressed={isSelected}
                    disabled={!isOpenGrade}
                    onClick={() => {
                      setActiveGrade(profile.grade);
                      handleSave(profile.grade);
                    }}
                    className={`relative p-3 rounded-xl border-2 text-center transition-all flex flex-col items-center justify-center gap-1 min-h-[72px] ${
                      !isOpenGrade
                        ? 'cursor-not-allowed grayscale bg-[#2b2b2b] border-[#6b6b6b] text-[#c9c9c9]'
                        : isSelected
                          ? 'cursor-pointer bg-[#0e768a] border-[#fef08a] text-white shadow-lg ring-2 ring-[#d8972b]'
                          : 'cursor-pointer bg-[#2f2014] hover:bg-[#3d2b1d] border-[#5c4532] text-[#e2d5c0] hover:border-[#bca888]'
                    }`}
                  >
                    <span className="text-base sm:text-lg font-black tracking-tight font-serif">
                      {profile.grade}. Sınıf
                    </span>
                    <span className="text-[length:calc(10px*var(--a11y-text-scale,1))] text-[#e2d5c0]/80">
                      {profile.grade === 2 ? 'Temel Seviye' : profile.grade === 3 ? 'Gelişim' : 'Mezuniyet'}
                    </span>
                    {!isOpenGrade && (
                      <span className="rounded-full bg-[#e5e5e5] px-2 py-0.5 text-[length:calc(11px*var(--a11y-text-scale,1))] font-bold text-[#262626]">
                        Yakında
                      </span>
                    )}
                    {isSelected && (
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#10b981] border border-[#fef08a] flex items-center justify-center text-white">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Alt Butonlar */}
        <div className="px-5 py-3.5 border-t border-[#5c4532] bg-[#1a120b] flex items-center justify-between gap-3">
          <span className="text-xs text-[#ccb997]">
            {activeGrade ? `${activeGrade}. Sınıf Seçili` : 'Lütfen bir sınıf seç'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 px-5 rounded-xl text-sm font-semibold bg-[#2f2014] hover:bg-[#3d2b1d] text-[#e2d5c0] border border-[#5c4532] transition-colors cursor-pointer"
            >
              Kapat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
