'use client';

import { useState } from 'react';

const SITE = 'https://www.juliapinheironutri.com.br';

// Mensagem pronta com o acesso, para a nutricionista conferir e enviar do próprio WhatsApp ou e-mail.
function accessMessage(name: string, email: string, password?: string) {
  const firstName = name.trim().split(/\s+/)[0];
  return `Olá${firstName ? `, ${firstName}` : ''}! Que bom ter você no acompanhamento.

Seu acesso à Área +eStratégia:
${SITE}/biblioteca
E-mail: ${email}
${password ? `Senha provisória: ${password}` : 'Senha: a que você já recebeu (se esqueceu, me avise).'}

Se quiser, depois de entrar você pode criar a sua própria senha:
${SITE}/biblioteca/definir-senha

Para usar como aplicativo no celular:
${SITE}/instalar-app

O que você encontra lá:
- Guias práticos para o dia a dia: supermercado, restaurante, delivery, viagem, treino e mais.
- Análise de refeição por foto, como apoio. Os valores são estimativas.

Qualquer dúvida, me chame no WhatsApp.
Júlia`;
}

const buttonClass =
  'focus-ring rounded-full border border-green bg-white px-4 py-2 text-sm font-bold text-green hover:bg-green/10';

export default function ShareAccess({ name, email, password }: { name: string; email: string; password?: string }) {
  const [copied, setCopied] = useState(false);
  const message = accessMessage(name, email, password);
  const subject = 'Seu acesso à Área +eStratégia';
  // Sem número: o WhatsApp pergunta para qual contato enviar.
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(message)}`;
  const mail = `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replace(/\n/g, '\r\n'))}`;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClass}>
        Enviar por WhatsApp
      </a>
      <a href={mail} className={buttonClass}>
        Enviar por e-mail
      </a>
      <button
        type="button"
        className={buttonClass}
        onClick={async () => {
          await navigator.clipboard.writeText(message);
          setCopied(true);
        }}
      >
        {copied ? 'Mensagem copiada' : 'Copiar mensagem'}
      </button>
    </div>
  );
}
