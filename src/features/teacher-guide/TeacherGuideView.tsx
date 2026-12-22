import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ChevronDown, ExternalLink, Printer } from 'lucide-react';
import { AccessibilityButton } from '@/src/components/AccessibilityPanel';
import { CAMPUS_BRAND } from '@/src/data/brandConfig';
import { TEACHER_GUIDE, type GuideBlock } from '@/src/data/ogretmenKilavuzu';

const CELL_BASE =
  'block break-words text-sm before:mb-0.5 before:block before:text-xs before:font-bold before:text-[var(--campus-ink-muted)] before:content-[attr(data-label)] md:table-cell md:border-b md:border-[var(--campus-border)] md:px-3 md:py-3 md:align-top md:before:hidden print:table-cell';

function GuideTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  // Dar ekranda kartlara dönüşür; rol özellikleri tablo anlamını korur.
  return (
    <table role="table" className="block w-full border-collapse text-left md:table print:table">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="hidden md:table-header-group print:table-header-group print:break-after-avoid">
        <tr role="row" className="md:table-row">
          {columns.map((column) => (
            <th
              key={column}
              role="columnheader"
              scope="col"
              className="border-b-2 border-[var(--seljuk-teal)] px-3 py-2 text-sm font-bold text-[var(--seljuk-navy)]"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block md:table-row-group print:table-row-group">
        {rows.map((row) => (
          <tr
            key={row[0]}
            role="row"
            className="mb-3 block break-inside-avoid rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-3 md:mb-0 md:table-row md:rounded-none md:border-0 md:bg-transparent md:p-0 print:table-row print:first:break-before-avoid"
          >
            {row.map((cell, index) => (
              <td
                key={columns[index]}
                role="cell"
                data-label={columns[index]}
                className={CELL_BASE + (index > 0 ? ' mt-2 md:mt-0' : '')}
              >
                {index === 0 ? <strong className="text-[var(--seljuk-navy)]">{cell}</strong> : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Uzun tabloları kapalı tutar; içerik sayfada kalır, yazdırırken açık çıkar. */
function Collapsible({ title, blocks }: { title: string; blocks: GuideBlock[] }) {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  return (
    <div className="rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)] print:border-0 print:bg-transparent">
      <h3 className="text-lg font-bold text-[var(--seljuk-navy)] print:break-after-avoid print:pt-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3 text-left hover:bg-[var(--seljuk-teal-soft)] print:min-h-0 print:p-0"
        >
          {title}
          <ChevronDown
            className={'size-5 shrink-0 text-[var(--seljuk-teal)] print:hidden' + (open ? ' rotate-180' : '')}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div id={contentId} className={(open ? 'block' : 'hidden print:block') + ' space-y-3 px-4 pb-4 print:p-0'}>
        {blocks.map((block, index) => (
          <Block key={index} block={block} />
        ))}
      </div>
    </div>
  );
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case 'collapsible':
      return <Collapsible title={block.title} blocks={block.blocks} />;
    case 'link': {
      const external = block.href.startsWith('https://');
      return (
        <p>
          <a
            href={block.href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="inline-flex min-h-12 items-center gap-2 text-base font-bold text-[var(--seljuk-teal)] underline underline-offset-4 hover:text-[var(--seljuk-teal-hover)]"
          >
            {block.text}
            {external && (
              <>
                <ExternalLink className="size-4 shrink-0 print:hidden" aria-hidden="true" />
                <span className="sr-only">(yeni sekmede açılır)</span>
              </>
            )}
          </a>
        </p>
      );
    }
    case 'paragraph':
      return <p className="max-w-3xl text-base leading-relaxed">{block.text}</p>;
    case 'list':
      return (
        <ul className="max-w-3xl list-disc space-y-2 pl-6 text-base leading-relaxed marker:text-[var(--seljuk-teal)]">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'steps':
      return (
        <ol className="max-w-3xl list-decimal space-y-2 pl-6 text-base leading-relaxed marker:font-bold marker:text-[var(--seljuk-teal)]">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case 'subheading':
      return <h3 className="pt-2 print:break-after-avoid text-lg font-bold text-[var(--seljuk-navy)]">{block.text}</h3>;
    case 'note':
      return (
        <p className="rounded-lg border-l-4 border-[var(--seljuk-teal)] bg-[var(--seljuk-teal-soft)] px-3 py-2 text-base leading-relaxed">
          {block.label && <strong>{block.label}: </strong>}
          {block.text}
        </p>
      );
    case 'table':
      return <GuideTable caption={block.caption} columns={block.columns} rows={block.rows} />;
  }
}

/** Yazdırma sırasında yalnızca hedef bölümün görünmesi için kök öğeye konan işaret. */
export const YAZDIRILAN_BOLUM_ATTR = 'data-yazdirilan-bolum';

/** Yalnızca verilen bölümü yazdırır; tarayıcı yazdırma penceresi kapanınca işaret kaldırılır. */
function SectionPrintButton({ sectionId, label }: { sectionId: string; label: string }) {
  const handlePrint = () => {
    const root = document.documentElement;
    const temizle = () => {
      root.removeAttribute(YAZDIRILAN_BOLUM_ATTR);
      window.removeEventListener('afterprint', temizle);
    };
    root.setAttribute(YAZDIRILAN_BOLUM_ATTR, sectionId);
    window.addEventListener('afterprint', temizle);
    window.print();
  };

  return (
    <button
      type="button"
      onClick={handlePrint}
      className="inline-flex min-h-12 items-center gap-2 rounded-lg border-2 border-[var(--seljuk-teal)] bg-[var(--campus-surface)] px-4 text-base font-bold text-[var(--seljuk-teal)] hover:bg-[var(--seljuk-teal-soft)] print:hidden"
    >
      <Printer className="size-5" aria-hidden="true" />
      {label}
    </button>
  );
}

/** Öğretmen ve veliler için tek sütunlu, yazdırılabilir kılavuz sayfası (/ogretmen). */
export function TeacherGuideView() {
  useEffect(() => {
    const previous = document.title;
    document.title = `${TEACHER_GUIDE.title} — ${CAMPUS_BRAND.name}`;
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="min-h-dvh bg-[var(--campus-canvas)] text-[var(--campus-ink)] print:bg-white">
      <header className="border-b border-[var(--campus-border)] bg-[var(--campus-surface)] print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2 lg:max-w-5xl">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg px-1 text-base font-bold text-[var(--seljuk-teal)] underline underline-offset-4 hover:text-[var(--seljuk-teal-hover)]"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
            {TEACHER_GUIDE.backLink}
          </Link>
          <AccessibilityButton />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-8 lg:max-w-5xl print:max-w-none print:py-0">
        <h1 className="text-3xl font-bold text-balance text-[var(--seljuk-navy)]">{TEACHER_GUIDE.title}</h1>

        <nav aria-labelledby="kilavuz-icindekiler" className="rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 print:border-0 print:p-0">
          <h2 id="kilavuz-icindekiler" className="text-lg font-bold text-[var(--seljuk-navy)]">
            {TEACHER_GUIDE.tocTitle}
          </h2>
          <ol className="mt-2 list-decimal space-y-1 pl-6 text-base md:columns-2 md:gap-8 marker:font-bold marker:text-[var(--seljuk-teal)]">
            {TEACHER_GUIDE.sections.map((section) => (
              <li key={section.id} className="break-inside-avoid">
                <a
                  href={`#${section.id}`}
                  className="inline-flex min-h-12 items-center text-[var(--seljuk-teal)] underline underline-offset-4 hover:text-[var(--seljuk-teal-hover)] print:min-h-0 print:text-black print:no-underline"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {TEACHER_GUIDE.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-baslik`}
            data-bolum={section.id}
            className="scroll-mt-4 space-y-3"
          >
            <h2 id={`${section.id}-baslik`} className="text-2xl font-bold text-balance text-[var(--seljuk-navy)] print:break-after-avoid">
              {section.title}
            </h2>
            {'printLabel' in section && section.printLabel && (
              <SectionPrintButton sectionId={section.id} label={section.printLabel} />
            )}
            {section.blocks.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </section>
        ))}
      </main>
    </div>
  );
}
