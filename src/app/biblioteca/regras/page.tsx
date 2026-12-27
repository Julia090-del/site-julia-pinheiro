import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/lib/biblioteca/icons';

export const metadata: Metadata = { title: 'Regras e combinados' };

type Regra = { icon: string; titulo: string; texto: string };

const GRUPOS: { titulo: string; regras: Regra[] }[] = [
  {
    titulo: 'Atendimento e plano alimentar',
    regras: [
      {
        icon: 'smartphone',
        titulo: 'Suporte pelo WhatsApp',
        texto:
          'Suporte via WhatsApp é exclusivo para dúvidas pontuais. Para ajustes maiores, a gente realinha na consulta.',
      },
      {
        icon: 'clock',
        titulo: 'Prazo do plano alimentar',
        texto:
          'O Plano Alimentar personalizado é enviado em até 48h após a primeira consulta através do seu WhatsApp pessoal. Nas consultas de acompanhamento, o seu Plano Alimentar atualizado será enviado em até 24h.',
      },
      {
        icon: 'checkCircle',
        titulo: 'Check-in quinzenal',
        texto:
          'Check-in quinzenal é fundamental para o suporte contínuo e resultados a longo prazo, fundamentais para a sua evolução. Lembrando que ele será enviado na Comunidade do Clube da Nutri via WhatsApp.',
      },
    ],
  },
  {
    titulo: 'Consultas',
    regras: [
      {
        icon: 'alertCircle',
        titulo: 'Reagendamentos',
        texto:
          'Reagendamentos solicitados com menos de 48h de antecedência não serão aceitos. No caso de não comparecimento, a consulta é dada como “realizada”, ou seja, você perde a consulta.',
      },
      {
        icon: 'clock',
        titulo: 'Limite de reagendamento',
        texto:
          'Só é possível realizar 1 (um) reagendamento por consulta com, no mínimo, 24h de antecedência. Em caso de não comparecimento ou desmarcação após esse período, a consulta será considerada como “realizada”.',
      },
      {
        icon: 'bookmark',
        titulo: 'Intervalo entre consultas',
        texto:
          'O período entre cada consulta é de 30 dias, podendo se estender para (NO MÁXIMO) 45 dias.',
      },
    ],
  },
];

export default function RegrasPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/biblioteca"
        className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-wine"
      >
        <Icon name="chevronLeft" size={16} />
        Início
      </Link>
      <p className="mb-1 font-serif text-sm italic text-wine">Área +eStratégia</p>
      <h1 className="mb-2 font-serif text-2xl text-green sm:text-3xl">
        Regras e combinados do nosso acompanhamento
      </h1>
      <p className="mb-8 max-w-[60ch] text-ink-soft">
        Para o acompanhamento funcionar bem, vale ter tudo combinado desde o início.
      </p>

      <div className="space-y-8">
        {GRUPOS.map((g) => (
          <section key={g.titulo}>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-ink-soft/70">
              {g.titulo}
            </h2>
            <div className="space-y-3">
              {g.regras.map((r) => (
                <article
                  key={r.titulo}
                  className="flex gap-4 rounded-2xl border border-black/10 bg-white p-5"
                >
                  <Icon name={r.icon} size={22} className="mt-0.5 flex-shrink-0 text-wine" />
                  <div>
                    <h3 className="mb-1 font-serif text-lg text-green">{r.titulo}</h3>
                    <p className="text-ink-soft">{r.texto}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-green px-6 py-6 text-cream">
        <p className="font-serif text-lg leading-snug">
          Você não precisa ser perfeito(a). Mas precisa ser presente e comprometido com sua
          mudança. Estou com você pra isso!
        </p>
        <p className="mt-3 text-sm text-cream/80">
          Lembre-se: eu te dou o caminho, mas o seu resultado depende de você!
        </p>
      </div>
    </main>
  );
}
