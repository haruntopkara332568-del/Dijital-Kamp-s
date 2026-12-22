import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router';

/**
 * Tarayıcının geri tuşu kampüsün içinde kalır.
 *
 * Kampüs tek adreste çalışır; geri tuşu eskiden öğrenciyi siteden çıkarıyordu. Artık her derinlik
 * (kapı 0, avlu 1, bina 2, oda ya da meslek 3, Sultanhanı içi 4) tarayıcı geçmişinde bir basamaktır.
 * Geri tuşu bir basamak yukarı çıkarır: ekrandaki "Dön" düğmesiyle aynı işi yapar. Aynı bilgi sayfa
 * yenilenince öğrenciyi bulunduğu binaya döndürür.
 */
export interface CampusHistoryEntry {
  depth: number;
  scene: string;
  profileId: string | null;
}

const STATE_KEY = 'kampus';

export function readCampusHistory(state: unknown): CampusHistoryEntry | null {
  if (typeof state !== 'object' || state === null) return null;
  const entry = (state as Record<string, unknown>)[STATE_KEY] as Partial<CampusHistoryEntry> | undefined;
  if (!entry || typeof entry.depth !== 'number' || typeof entry.scene !== 'string') return null;
  return { depth: entry.depth, scene: entry.scene, profileId: entry.profileId ?? null };
}

export function withoutCampusHistory(state: unknown): object | null {
  if (typeof state !== 'object' || state === null) return null;
  const rest = { ...(state as Record<string, unknown>) };
  delete rest[STATE_KEY];
  return Object.keys(rest).length > 0 ? rest : null;
}

export function sceneDepth(scene: string): number {
  if (scene === 'courtyard') return 1;
  if (scene === 'sultanhani_inner') return 4;
  if (['classroom', 'discovery_classroom', 'observatory_classroom', 'production_center', 'cami_avlusu'].includes(scene)) return 2;
  return 3;
}

/** Sayfa yenilenince açılacak sahne: odalar ve meslekler baştan başlayacağı için bağlı oldukları bina açılır. */
export function sceneAfterReload(scene: string) {
  if (scene.startsWith('discovery_')) return 'discovery_classroom' as const;
  if (scene.startsWith('production_')) return 'production_center' as const;
  if (scene === 'observatory_classroom') return 'observatory_classroom' as const;
  if (scene === 'classroom' || scene.startsWith('sultanhani_')) return 'classroom' as const;
  return 'courtyard' as const;
}

/** React Router her geçmiş kaydının sırasını burada tutar; geri mi ileri mi gidildiği bundan anlaşılır. */
const historyIndex = (): number => {
  const index = (window.history.state as { idx?: unknown } | null)?.idx;
  return typeof index === 'number' ? index : 0;
};

/** Çıkış işe yaramadıysa (ör. koltuktaki öğrenci) geçmiş bu süre sonunda eski yerine döner. */
const EXIT_WAIT_MS = 3000;

/**
 * `goBack`: geri tuşuna basılınca çalışır. Sahneden çıkış başladıysa `true` döner; pencere kapatıldıysa,
 * onay sorulduysa ya da çıkılamıyorsa `false` döner ve öğrenci olduğu yerde kalır.
 */
export function useCampusHistory(scene: string, profileId: string | null, goBack: () => boolean) {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const goBackRef = useRef(goBack);
  const sceneRef = useRef(scene);
  const locationRef = useRef(location);
  const seenLocation = useRef(location);
  const handledLocation = useRef(location);
  const lastIndex = useRef(historyIndex());
  const ownMoves = useRef(0);
  const restoreTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    goBackRef.current = goBack;
    sceneRef.current = scene;
  });
  useEffect(() => {
    if (seenLocation.current === location) return;
    seenLocation.current = location;
    locationRef.current = location;
  }, [location]);

  const move = useCallback((steps: number) => {
    if (steps === 0) return;
    ownMoves.current += 1;
    void navigate(steps);
  }, [navigate]);

  const write = useCallback((depth: number, replace: boolean) => {
    const { pathname, search, hash, state: previous } = locationRef.current;
    const state = { ...(previous as object | null), [STATE_KEY]: { depth, scene: sceneRef.current, profileId } };
    // Yeni konum gelene kadar aynı kayıt ikinci kez yazılmasın.
    locationRef.current = { ...locationRef.current, state };
    void navigate({ pathname, search, hash }, { replace, preventScrollReset: true, state });
  }, [navigate, profileId]);

  // Sahne değişince geçmişteki basamak da değişir.
  useEffect(() => {
    window.clearTimeout(restoreTimer.current);
    const entry = readCampusHistory(locationRef.current.state);
    const depth = sceneDepth(scene);
    if (!entry) write(depth, depth > 1);
    else if (depth > entry.depth) write(depth, false);
    else if (depth < entry.depth) move(depth - entry.depth);
    else if (entry.scene !== scene) write(depth, true);
  }, [move, scene, write]);

  // Geri ve ileri tuşları.
  useEffect(() => {
    if (handledLocation.current === location) return;
    handledLocation.current = location;
    const index = historyIndex();
    const steps = index - lastIndex.current;
    lastIndex.current = index;
    if (navigationType !== 'POP' || steps === 0) return;
    const depth = sceneDepth(sceneRef.current);
    const entry = readCampusHistory(location.state);
    if (ownMoves.current > 0) {
      ownMoves.current -= 1;
      if (entry?.depth !== depth || entry.scene !== sceneRef.current) write(depth, true);
      return;
    }
    if (steps > 0) {
      move(-steps);
    } else if ((entry?.depth ?? 0) >= depth) {
      // Aynı basamaktan kalma eski kayıt: bir adım daha geri.
      void navigate(-1);
    } else if (goBackRef.current()) {
      const from = sceneRef.current;
      window.clearTimeout(restoreTimer.current);
      restoreTimer.current = window.setTimeout(() => {
        if (sceneRef.current === from) move(-steps);
      }, EXIT_WAIT_MS);
    } else {
      move(-steps);
    }
  }, [location, move, navigate, navigationType, write]);

  useEffect(() => () => window.clearTimeout(restoreTimer.current), []);
}

/** Açık pencereyi Esc'ye basılmış gibi kapatır; açık pencere varsa `true` döner. */
export function closeOpenDialog(root: ParentNode = document): boolean {
  const native = root.querySelector<HTMLDialogElement>('dialog[open]');
  if (native) {
    if (native.dispatchEvent(new Event('cancel', { cancelable: true }))) native.close();
    return true;
  }
  const dialog = root.querySelector<HTMLElement>('[role="dialog"][aria-modal="true"]');
  if (!dialog) return false;
  (dialog.contains(document.activeElement) ? document.activeElement! : dialog)
    .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  return true;
}
