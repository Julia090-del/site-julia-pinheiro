// Lê o PDF do plano alimentar (gerado no Nutrio) com a IA e devolve os dados para a nutricionista conferir.
// Só roda no servidor.
import Anthropic from '@anthropic-ai/sdk';
import { limparPlano, type Plano } from './plano';

const MODEL = 'claude-sonnet-5-6';

const texto = { type: 'string' } as const;
const objeto = (properties: Record<string, unknown>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

const FORMATO = objeto({
  refeicoes: {
    type: 'array',
    items: objeto({
      nome: texto,
      horario: texto,
      itens: {
        type: 'array',
        items: objeto({ alimento: texto, gramas: { anyOf: [{ type: 'number' }, { type: 'null' }] }, medida: texto }),
      },
      observacao: texto,
    }),
  },
  orientacoes: texto,
});

const INSTRUCOES = `Este PDF é um plano alimentar feito por uma nutricionista. Transcreva-o para o formato pedido.

- Copie exatamente o que está escrito. Não calcule, não converta, não complete e não invente nada.
- "gramas": somente quando o PDF informa o peso em gramas daquele alimento; caso contrário, null.
- "medida": a medida caseira ou a quantidade em outra unidade, como está escrita (ex.: "2 colheres de sopa", "200 ml").
- Opções de substituição de uma refeição vão em "observacao" dessa refeição, não em "itens".
- "orientacoes": recomendações gerais do plano.
- Não transcreva nome, CPF, data de nascimento, peso ou outros dados pessoais da paciente.
- Campo sem informação fica como texto vazio.`;

export async function lerPlanoDoPdf(pdfBase64: string): Promise<Plano> {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY não está configurada.');
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const message = await client.messages
    .stream({
      model: MODEL,
      max_tokens: 16000,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: FORMATO } },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdfBase64 } },
            { type: 'text', text: INSTRUCOES },
          ],
        },
      ],
    })
    .finalMessage();

  // Recusa, resposta cortada ou fora do formato: não aproveita nada.
  if (message.stop_reason !== 'end_turn') throw new Error(`Leitura incompleta (${message.stop_reason}).`);
  const bloco = message.content.find((b) => b.type === 'text');
  if (!bloco || bloco.type !== 'text') throw new Error('A IA não devolveu o plano.');
  return limparPlano(JSON.parse(bloco.text));
}
