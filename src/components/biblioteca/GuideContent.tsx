import Link from 'next/link';
import { Icon } from '@/lib/biblioteca/icons';
import type { GuideContent as GuideContentType, IconItem, MethodStep } from '@/lib/biblioteca/types';

const BODY = 'text-[15px] leading-relaxed text-ink-soft';
const LABEL = 'text-[10.5px] font-bold uppercase tracking-wider text-ink-soft/70';

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 font-serif text-lg leading-snug text-green after:mt-2 after:block after:h-px after:w-8 after:bg-wine sm:text-xl">
      {children}
    </h2>
  );
}

function InfoRow({ title, text }: IconItem) {
  return (
    <div className="py-3.5">
      <h4 className="text-[15px] font-semibold leading-snug text-ink">{title}</h4>
      {text && <p className={`mt-1 max-w-[65ch] ${BODY}`}>{text}</p>}
    </div>
  );
}

function MethodSteps({ steps }: { steps: MethodStep[] }) {
  return (
    <div className="divide-y divide-black/10 border-y border-black/10">
      {steps.map((s, i) => (
        <div key={i} className="flex items-start gap-3 py-3.5">
          <span className="w-7 flex-shrink-0 font-serif text-lg leading-snug text-wine">{s.num || String(i + 1)}</span>
          <div>
            <h4 className="text-[15px] font-semibold leading-snug text-ink">{s.title}</h4>
            {s.text && <p className={`mt-1 ${BODY}`}>{s.text}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function GuideContent({ content }: { content: GuideContentType }) {
  const list = 'divide-y divide-black/10 border-y border-black/10';
  const deck = `mb-4 max-w-[65ch] ${BODY}`;

  return (
    <div className="flex flex-col gap-10">
      {content.method && content.method.length > 0 && (
        <div>
          <SectionTitle>{content.methodTitle || 'Como usar'}</SectionTitle>
          {content.methodDeck && <p className={deck}>{content.methodDeck}</p>}
          <MethodSteps steps={content.method} />
        </div>
      )}

      {content.concepts && content.concepts.length > 0 && (
        <div className="grid border-t border-black/10 sm:grid-cols-2 sm:gap-x-8">
          {content.concepts.map((c, i) => (
            <div key={i} className="border-b border-black/10 py-4">
              <h4 className="mb-1 font-serif text-base text-green">{c.title}</h4>
              <p className={BODY}>{c.text}</p>
            </div>
          ))}
        </div>
      )}

      {content.labelBlocks && content.labelBlocks.length > 0 && (
        <div>
          <SectionTitle>O que observar no rótulo?</SectionTitle>
          <div className={list}>
            {content.labelBlocks.map((b, i) => (
              <InfoRow key={i} title={b.title} text={b.text} />
            ))}
          </div>
        </div>
      )}

      {content.objectives && content.objectives.length > 0 && (
        <div>
          <SectionTitle>{content.objectivesTitle || 'Ajustando ao seu momento'}</SectionTitle>
          <div className={list}>
            {content.objectives.map((o, i) => (
              <div key={i} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:gap-4">
                <span className="flex-shrink-0 font-serif text-base text-wine sm:w-[190px]">{o.label}</span>
                <p className={BODY}>{o.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {content.comparisonTables?.map((table, ti) => (
        <div key={ti}>
          <SectionTitle>{table.title}</SectionTitle>
          {table.intro && <p className={deck}>{table.intro}</p>}

          {/* No celular, cada linha vira um bloco: nada de arrastar para o lado */}
          <div className={`sm:hidden ${list}`}>
            {table.rows.map((row, i) => (
              <div key={i} className={`py-3.5 ${i === table.pickIndex ? '-mx-3 rounded-lg bg-wine/5 px-3' : ''}`}>
                <p className="font-serif text-base leading-snug text-ink">{row.name}</p>
                {row.brand && <p className="text-xs text-ink-soft/70">{row.brand}</p>}
                <dl className="mt-1.5 grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-x-3 gap-y-1">
                  {row.cells.map((c, ci) => (
                    <div key={ci} className="contents">
                      <dt className={`pt-1 ${LABEL}`}>{table.columns[ci]}</dt>
                      <dd className="text-sm leading-relaxed text-ink-soft">{c}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[480px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-green/30">
                  <th />
                  {table.columns.map((c, i) => (
                    <th key={i} className={`px-3 pb-2 text-left ${LABEL}`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, i) => (
                  <tr key={i} className={`border-b border-black/10 ${i === table.pickIndex ? 'bg-wine/5' : ''}`}>
                    <td className="px-3 py-3 align-top font-serif text-ink">
                      {row.name}
                      {row.brand && <div className="text-xs text-ink-soft/70">{row.brand}</div>}
                    </td>
                    {row.cells.map((c, ci) => (
                      <td key={ci} className="px-3 py-3 align-top text-ink-soft">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {table.sourceNote && <p className="mt-2 text-xs leading-relaxed text-ink-soft/70">{table.sourceNote}</p>}
          {table.tip && (
            <p className={`mt-4 border-l-2 border-wine pl-3 ${BODY}`}>
              <strong className="text-wine">{table.tip.label} —</strong> {table.tip.text}
            </p>
          )}
        </div>
      ))}

      {content.noteSections?.map((group, gi) => (
        <div key={gi}>
          <SectionTitle>{group.title}</SectionTitle>
          {group.deck && <p className={deck}>{group.deck}</p>}
          {group.items.length > 0 &&
            (group.layout === 'method' ? (
              <MethodSteps steps={group.items} />
            ) : (
              <div className={list}>
                {group.items.map((b, i) => (
                  <InfoRow key={i} title={b.title} text={b.text} />
                ))}
              </div>
            ))}
          {group.link && (
            <Link
              href={group.link.href}
              className="focus-ring mt-1 inline-flex items-center gap-2 py-3 text-sm font-semibold text-wine hover:underline"
            >
              {group.link.label}
              <Icon name="arrowRight" size={16} className="flex-shrink-0" />
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
