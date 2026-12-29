import { getWhatsappLink } from '@/config/site';

// Fica ao lado do botão de voltar e abre o WhatsApp com a mensagem pronta.
export default function BotaoSuporte() {
  return (
    <a
      href={getWhatsappLink('suporte')}
      target="_blank"
      rel="noopener noreferrer"
      className="botao-suporte mb-3 sm:ml-2"
    >
      Falar com suporte
    </a>
  );
}
