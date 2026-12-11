/**
 * Halka içindeki etkileşimi başlatan tuşlar: E, Enter ve Boşluk.
 * Enter ve Boşluk, odak bir düğmede, form alanında veya açık bir diyalogdayken
 * o öğenin kendi işine bırakılır (düğmeye basma, kutu işaretleme, sayfa kaydırma).
 */

const CONTROL_SELECTOR = [
  'button',
  'a[href]',
  'input',
  'select',
  'textarea',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="button"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="slider"]',
  '[role="textbox"]',
  '[role="combobox"]',
  '[role="listbox"]',
].join(',');

const DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"], dialog[open], [aria-modal="true"]';

/** Odaktaki öğe Enter/Boşluk'u kendisi kullanıyorsa veya açık bir diyalogun içindeyse true. */
export function isKeyOwnedByFocusedElement(target: EventTarget | Element | null): boolean {
  if (!target || typeof (target as Element).closest !== 'function') return false;
  const el = target as Element;
  if (el === document.body || el === document.documentElement) return false;
  return Boolean(el.closest(CONTROL_SELECTOR) || el.closest(DIALOG_SELECTOR));
}

export type ZoneInteractionKey = 'e' | 'space' | undefined;

/**
 * Bölgenin etkileşim tuşu ayarına göre basılan tuşun etkileşimi başlatıp başlatmayacağını söyler.
 * key: KeyboardEvent.key değerinin küçük harfli hâli.
 */
export function canStartInteraction(options: {
  key: string;
  interactionKey: ZoneInteractionKey;
  npcTalking: boolean;
  focusTarget: EventTarget | Element | null;
}): boolean {
  const { key, interactionKey, npcTalking, focusTarget } = options;
  const isSpace = key === ' ';
  const isEnter = key === 'enter';
  if (key !== 'e' && !isSpace && !isEnter) return false;
  if ((isSpace || isEnter) && isKeyOwnedByFocusedElement(focusTarget)) return false;

  if (interactionKey === 'space') return isSpace;
  // Boşluk bu bölgelerde konuşma balonuna ayrılmıştır; Enter E ile aynı işi görür.
  if (interactionKey === 'e') return key === 'e' || isEnter;
  if (key === 'e') return true;
  return !npcTalking;
}
