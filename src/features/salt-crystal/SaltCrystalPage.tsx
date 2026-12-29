import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { SALT_CRYSTAL_TEXT as T } from '@/src/data/saltCrystal';
import { SaltCrystalView } from './SaltCrystalView';

/** /tuz-kristali: kristalin kısa adresi. Avluda yürümeden, doğrudan telefonda açılır. */
export function SaltCrystalPage() {
  return (
    <div className="min-h-dvh bg-[var(--campus-canvas)] text-[var(--campus-ink)]">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--campus-border)] bg-[var(--campus-surface)] px-4 py-2 sm:px-6">
        <div>
          <p className="text-sm font-semibold text-[var(--seljuk-teal-shade)]">{T.building}</p>
          <h1 className="text-2xl font-bold text-[var(--seljuk-navy)]">{T.title}</h1>
        </div>
        <Link
          to="/"
          className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--campus-border)] bg-[var(--campus-surface)] px-4 font-semibold text-[var(--seljuk-navy)] hover:bg-[var(--campus-surface-muted)]"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
          {T.backToCampus}
        </Link>
      </header>
      <main className="mx-auto max-w-6xl">
        <SaltCrystalView />
      </main>
    </div>
  );
}
