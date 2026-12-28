import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/lib/biblioteca/icons';

export const metadata: Metadata = { title: 'Aviso de privacidade | Área +eStratégia' };

const titulo = 'mb-2 mt-6 font-serif text-lg text-green';

export default function PrivacidadePage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pb-10 pt-16 text-[15px] leading-relaxed text-ink-soft sm:pt-8">
      <Link href="/biblioteca/login" className="botao-voltar mb-3">
        <Icon name="chevronLeft" size={16} />
        Voltar
      </Link>
      <h1 className="mb-1 font-serif text-2xl leading-tight text-wine sm:text-3xl">Aviso de privacidade</h1>
      <p className="text-xs">Área +eStratégia · atualizado em dezembro de 2026</p>

      <h2 className={titulo}>Quem cuida dos seus dados</h2>
      <p>
        Júlia Pinheiro, nutricionista, CRN-1 28621. Contato:{' '}
        <a href="mailto:juliacunhapinheiro@gmail.com" className="break-all font-semibold text-green underline">
          juliacunhapinheiro@gmail.com
        </a>
      </p>

      <h2 className={titulo}>Quais dados são guardados</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>Nome e e-mail, para criar seu acesso. A data de nascimento é usada para gerar a primeira senha.</li>
        <li>Seu plano alimentar e sua lista de compras.</li>
        <li>Fotos das refeições que você envia, com horário, refeição e comentário.</li>
        <li>Análises de refeição: os alimentos que você informa e o resultado.</li>
        <li>Favoritos, conteúdos visitados e quantidade de análises usadas.</li>
      </ul>

      <h2 className={titulo}>Para que são usados</h2>
      <p>
        Somente para o seu acompanhamento nutricional e o funcionamento da área. Seus dados não são vendidos nem usados
        para propaganda.
      </p>

      <h2 className={titulo}>Quem pode ver</h2>
      <p>
        Você e a sua nutricionista. A foto enviada junto ao plano aparece para você apenas no dia do envio, mas continua
        disponível para a nutricionista.
      </p>

      <h2 className={titulo}>Serviços que ajudam o site a funcionar</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>Supabase: guarda o banco de dados e os arquivos.</li>
        <li>Vercel: hospeda o site.</li>
        <li>
          Anthropic (inteligência artificial, nos Estados Unidos): recebe a foto e os alimentos na análise de refeição, e
          pode ser usada para ler o PDF do plano alimentar.
        </li>
      </ul>
      <p className="mt-2">
        Na tela Analisar, a foto não é salva pelo site. A estimativa da inteligência artificial pode errar e não
        substitui a orientação da nutricionista.
      </p>

      <h2 className={titulo}>Por quanto tempo</h2>
      <p>
        Enquanto durar o acompanhamento. Você pode apagar, no mesmo dia, a foto que enviou. Pode também pedir a exclusão
        do seu acesso e dos seus dados.
      </p>

      <h2 className={titulo}>Seus direitos (LGPD)</h2>
      <p>Você pode pedir para ver, corrigir ou apagar seus dados e retirar sua autorização, pelo contato acima.</p>

      <h2 className={titulo}>Cookies</h2>
      <p>
        O site usa apenas os necessários para manter você conectada. Não há cookies de propaganda. As marcações da lista
        de compras ficam salvas só no seu aparelho.
      </p>
    </main>
  );
}
