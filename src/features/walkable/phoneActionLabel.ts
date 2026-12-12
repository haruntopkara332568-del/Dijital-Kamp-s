import { PHONE_ACTION_TEXT } from '@/src/data/mobileUiContent';
import { stripKeyHint } from './phoneLayout';
import type { InteractiveZone } from './types';

/** Zone metninden en fazla iki kelimelik düğme etiketi üretir. */
export function phoneActionLabel(zone: InteractiveZone, buttonText: string | undefined): string {
  const own = buttonText ? stripKeyHint(buttonText) : '';
  if (own && own.split(/\s+/).length <= 2) return own;
  const source = stripKeyHint(own || zone.prompt);
  return PHONE_ACTION_TEXT.rules.find((rule) => rule.match.test(source))?.label ?? PHONE_ACTION_TEXT.fallback;
}
