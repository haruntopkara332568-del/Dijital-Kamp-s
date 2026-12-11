/**
 * "Ay yükleniyor…" göstergesi: Ay Gezgini'nin kod parçası ve dokuları yüklenirken boş alan yerine görünür.
 * Ekran okuyucuya kibarca duyurulur; azaltılmış hareket tercihinde halka dönmez.
 */
export function MoonLoadingIndicator({ className = '' }: { className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none flex flex-col items-center justify-center gap-3 p-4 text-center text-sm text-sky-100 ${className}`}
    >
      <span
        aria-hidden="true"
        data-testid="moon-loading-spinner"
        className="size-8 rounded-full border-4 border-sky-200/25 border-t-sky-200 motion-safe:animate-spin"
      />
      <span>Ay yükleniyor…</span>
    </div>
  );
}
