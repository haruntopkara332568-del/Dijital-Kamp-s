/**
 * Sahne geçişlerindeki yükleme göstergesi zamanlaması (D-032: WalkableCampusView.tsx'ten taşındı).
 * Gösterge ancak 350 ms'den uzun süren yüklemelerde çıkar; çıkarsa en az 400 ms görünür kalır.
 */
const LOADING_INDICATOR_DELAY_MS = 350;
const LOADING_INDICATOR_MIN_MS = 400;

export function deferLoadingIndicator(show: () => void, timeoutMs: number) {
  const deadline = performance.now() + timeoutMs;
  let visibleUntil = 0;
  let finishTimer: ReturnType<typeof setTimeout> | undefined;
  const showTimer = setTimeout(() => {
    const minimumEnd = performance.now() + LOADING_INDICATOR_MIN_MS;
    if (minimumEnd > deadline) return;
    visibleUntil = minimumEnd;
    show();
  }, LOADING_INDICATOR_DELAY_MS);

  return {
    finish(complete: () => void) {
      clearTimeout(showTimer);
      const remaining = visibleUntil - performance.now();
      if (remaining > 0) finishTimer = setTimeout(complete, remaining);
      else complete();
    },
    cancel() {
      clearTimeout(showTimer);
      clearTimeout(finishTimer);
    },
  };
}
