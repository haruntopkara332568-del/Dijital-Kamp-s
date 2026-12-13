import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, MapPin, Newspaper, BookOpen, Square, Volume2, X } from 'lucide-react';
import {
  PRESS_PUBLICATIONS,
  PRESS_READER_TEXT as T,
  articleSpeechText,
  type PressArticle,
  type PressPublication,
} from '@/src/data/pressPublications';
import { useTourNarration } from '@/src/features/virtual-tours/useTourNarration';

interface PressReaderPanelProps {
  onClose: () => void;
}

const TAB_ICONS = { gazete: Newspaper, dergi: BookOpen } as const;

/**
 * Basın ve Yayın Kulübü ekranlarından açılan e-Gazete / e-Dergi okuma paneli.
 * İçerik `pressPublications.ts` dosyasından gelir; ses yalnız "Dinle" ile başlar.
 */
export function PressReaderPanel({ onClose }: PressReaderPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [publicationId, setPublicationId] = useState<PressPublication['id']>('gazete');
  const [articleId, setArticleId] = useState<string | null>(null);
  const narration = useTourNarration();

  const publication = PRESS_PUBLICATIONS.find(({ id }) => id === publicationId) ?? PRESS_PUBLICATIONS[0];
  const article = articleId ? publication.articles.find(({ id }) => id === articleId) ?? null : null;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  // Sayfa değişince başa kaydır ve süren okumayı durdur.
  const { stop } = narration;
  useEffect(() => {
    bodyRef.current?.scrollTo?.({ top: 0 });
    stop();
  }, [publicationId, articleId, stop]);

  // Yazı açılınca odak başlığa gider; "Yazılara dön" ile odak açılan karta geri döner.
  const lastOpenedRef = useRef<string | null>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (articleId) {
      lastOpenedRef.current = articleId;
      dialog.querySelector<HTMLElement>('[data-article-heading]')?.focus({ preventScroll: true });
      return;
    }
    const opened = lastOpenedRef.current;
    if (!opened) return;
    lastOpenedRef.current = null;
    dialog.querySelector<HTMLElement>(`[data-article-card="${opened}"]`)?.focus({ preventScroll: true });
  }, [articleId, publicationId]);

  // Sekmelerde sağ/sol ok, Home ve End tuşlarıyla gezinme.
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const selectTab = (id: PressPublication['id']) => {
    lastOpenedRef.current = null;
    setPublicationId(id);
    setArticleId(null);
    tabRefs.current[id]?.focus();
  };
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = PRESS_PUBLICATIONS.length;
    const target = event.key === 'ArrowRight' ? (index + 1) % count
      : event.key === 'ArrowLeft' ? (index - 1 + count) % count
        : event.key === 'Home' ? 0
          : event.key === 'End' ? count - 1 : null;
    if (target === null) return;
    event.preventDefault();
    selectTab(PRESS_PUBLICATIONS[target].id);
  };

  const close = () => {
    stop();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="press-reader-title"
      data-testid="press-reader"
      onCancel={(event) => {
        event.preventDefault();
        if (article) setArticleId(null);
        else close();
      }}
      className="fixed inset-0 m-auto flex h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-canvas)] p-0 text-[var(--campus-ink)] shadow-2xl backdrop:bg-black/60 sm:h-[calc(100dvh-3rem)]"
    >
      <header className="flex items-center justify-between gap-2 border-b border-[var(--campus-border)] bg-[var(--campus-surface)] px-3 py-2">
        <p className="truncate text-sm font-bold text-[var(--seljuk-teal-shade)]">{T.clubName}</p>
        <button
          type="button"
          onClick={close}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-[var(--seljuk-teal)] px-4 py-2 font-semibold text-white hover:bg-[var(--seljuk-teal-hover)]"
        >
          <X className="size-5" aria-hidden="true" />
          {T.close}
        </button>
      </header>

      <div role="tablist" aria-label="Yayınlar" className="flex gap-2 border-b border-[var(--campus-border)] bg-[var(--campus-surface)] px-3 pb-2">
        {PRESS_PUBLICATIONS.map(({ id, tabLabel }, index) => {
          const Icon = TAB_ICONS[id];
          const selected = id === publicationId;
          return (
            <button
              key={id}
              ref={(element) => { tabRefs.current[id] = element; }}
              type="button"
              role="tab"
              id={`press-tab-${id}`}
              aria-controls="press-tabpanel"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              onClick={() => selectTab(id)}
              className={
                'inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 text-base font-bold sm:flex-none sm:px-5 ' +
                (selected
                  ? 'border-[var(--seljuk-navy)] bg-[var(--seljuk-navy)] text-white'
                  : 'border-[var(--campus-border)] bg-[var(--campus-surface)] text-[var(--seljuk-navy)] hover:bg-[var(--seljuk-teal-soft)]')
              }
            >
              <Icon className="size-5" aria-hidden="true" />
              {tabLabel}
            </button>
          );
        })}
      </div>

      <div ref={bodyRef} role="tabpanel" id="press-tabpanel" aria-labelledby={`press-tab-${publication.id}`} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        {article ? (
          <ArticleView
            article={article}
            onBack={() => setArticleId(null)}
            narration={narration}
          />
        ) : (
          <IssueView publication={publication} onOpen={setArticleId} />
        )}
      </div>
    </dialog>
  );
}

function IssueView({ publication, onOpen }: { publication: PressPublication; onOpen: (id: string) => void }) {
  const [lead, ...rest] = publication.articles;
  return (
    <div className="space-y-5">
      <div className="border-b-4 border-double border-[var(--seljuk-navy)] pb-3 text-center">
        <h2 id="press-reader-title" className="font-serif text-3xl font-extrabold tracking-tight text-[var(--seljuk-navy)] sm:text-4xl">
          {publication.name}
        </h2>
        <p className="mt-1 text-sm text-[var(--campus-ink-muted)]">
          {publication.tagline} · {publication.issue}
        </p>
      </div>

      {lead && (
        <button
          type="button"
          data-article-card={lead.id}
          onClick={() => onOpen(lead.id)}
          className="block w-full overflow-hidden rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] text-left shadow-sm hover:border-[var(--seljuk-teal)] focus-visible:outline-3 focus-visible:outline-[var(--seljuk-teal)]"
        >
          {lead.image && (
            <img src={lead.image.src} alt={lead.image.alt} className="aspect-[2/1] w-full object-cover" loading="lazy" />
          )}
          <span className="block p-4">
            <span className="block text-xs font-bold uppercase tracking-wide text-[var(--seljuk-teal-shade)]">{lead.kicker}</span>
            <span className="mt-1 block text-2xl font-extrabold leading-tight text-[var(--seljuk-navy)]">{lead.title}</span>
            <span className="mt-2 block text-base">{lead.summary}</span>
            <span className="mt-3 inline-block font-bold text-[var(--seljuk-teal)] underline underline-offset-4">{T.readMore}</span>
          </span>
        </button>
      )}

      <ul className="grid gap-3 sm:grid-cols-2">
        {rest.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              data-article-card={item.id}
              onClick={() => onOpen(item.id)}
              className="flex h-full w-full flex-col rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 text-left hover:border-[var(--seljuk-teal)] focus-visible:outline-3 focus-visible:outline-[var(--seljuk-teal)]"
            >
              <span className="text-xs font-bold uppercase tracking-wide text-[var(--seljuk-teal-shade)]">{item.kicker}</span>
              <span className="mt-1 text-lg font-bold leading-snug text-[var(--seljuk-navy)]">{item.title}</span>
              <span className="mt-1 text-sm text-[var(--campus-ink-muted)]">{item.summary}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="border-t border-[var(--campus-border)] pt-3 text-center text-xs text-[var(--campus-ink-muted)]">{T.credit}</p>
    </div>
  );
}

function ArticleView({
  article,
  onBack,
  narration,
}: {
  article: PressArticle;
  onBack: () => void;
  narration: ReturnType<typeof useTourNarration>;
}) {
  const speaking = narration.speakingId === article.id;
  return (
    <article className="mx-auto max-w-2xl space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-1 font-bold text-[var(--seljuk-teal)] underline underline-offset-4 hover:text-[var(--seljuk-teal-hover)]"
      >
        <ArrowLeft className="size-5" aria-hidden="true" />
        {T.back}
      </button>

      <header>
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--seljuk-teal-shade)]">{article.kicker}</p>
        <h2 id="press-reader-title" tabIndex={-1} data-article-heading className="mt-1 text-3xl font-extrabold leading-tight text-[var(--seljuk-navy)]">{article.title}</h2>
        {article.date && <p className="mt-1 text-sm text-[var(--campus-ink-muted)]">{article.date}</p>}
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={narration.unavailable}
          aria-pressed={speaking}
          onClick={() => (speaking ? narration.stop() : narration.speak(article.id, articleSpeechText(article)))}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--seljuk-navy)] px-5 py-2 text-lg font-bold text-white hover:bg-[var(--seljuk-navy-shade)] disabled:opacity-50"
        >
          {speaking ? <Square className="size-5" aria-hidden="true" /> : <Volume2 className="size-6" aria-hidden="true" />}
          {speaking ? T.stopListening : T.listen}
        </button>
        {narration.unavailable && <p className="text-sm text-[var(--campus-ink-muted)]">{T.noVoice}</p>}
      </div>

      {article.image && (
        <img src={article.image.src} alt={article.image.alt} className="aspect-[2/1] w-full rounded-xl object-cover" />
      )}

      <div className="space-y-3 text-lg leading-relaxed">
        {article.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {article.where && (
        <p className="flex gap-2 rounded-xl border-l-4 border-[var(--seljuk-teal)] bg-[var(--seljuk-teal-soft)] px-3 py-3 text-base">
          <MapPin className="mt-0.5 size-5 shrink-0 text-[var(--seljuk-teal-shade)]" aria-hidden="true" />
          <span>
            <strong>{T.whereLabel} </strong>
            {article.where}
          </span>
        </p>
      )}
    </article>
  );
}

export default PressReaderPanel;
