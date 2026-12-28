// Regras e combinados: usados na página de regras e na tela do primeiro acesso.
type Regra = { titulo: string; texto: string };

export const GRUPOS: { titulo: string; regras: Regra[] }[] = [
  {
    titulo: 'Atendimento e plano alimentar',
    regras: [
      {
        titulo: 'Suporte pelo WhatsApp',
        texto:
          'Suporte via WhatsApp é exclusivo para dúvidas pontuais. Para ajustes maiores, a gente realinha na consulta.',
      },
      {
        titulo: 'Prazo do plano alimentar',
        texto:
          'O Plano Alimentar personalizado é enviado em até 48h após a primeira consulta através do seu WhatsApp pessoal. Nas consultas de acompanhamento, o seu Plano Alimentar atualizado será enviado em até 24h.',
      },
      {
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
        titulo: 'Reagendamentos',
        texto:
          'Reagendamentos solicitados com menos de 48h de antecedência não serão aceitos. No caso de não comparecimento, a consulta é dada como “realizada”, ou seja, você perde a consulta.',
      },
      {
        titulo: 'Limite de reagendamento',
        texto:
          'Só é possível realizar 1 (um) reagendamento por consulta com, no mínimo, 24h de antecedência. Em caso de não comparecimento ou desmarcação após esse período, a consulta será considerada como “realizada”.',
      },
      {
        titulo: 'Intervalo entre consultas',
        texto:
          'O período entre cada consulta é de 30 dias, podendo se estender para (NO MÁXIMO) 45 dias.',
      },
    ],
  },
];
