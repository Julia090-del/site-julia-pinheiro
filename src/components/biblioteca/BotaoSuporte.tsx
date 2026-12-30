import { getWhatsappLink } from '@/config/site';

// Fica ao lado do botão de voltar (ou à direita, no início) e abre o WhatsApp com a mensagem pronta.
export default function BotaoSuporte({ className = 'sm:ml-2' }: { className?: string }) {
  return (
    <a
      href={getWhatsappLink('suporte')}
      target="_blank"
      rel="noopener noreferrer"
      className={`botao-suporte mb-3 ${className}`}
    >
      Falar com suporte
    </a>
  );
}
