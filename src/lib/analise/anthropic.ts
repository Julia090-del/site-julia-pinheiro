import Anthropic from '@anthropic-ai/sdk';
import type { AnalysisResult, AnalyzedItem, DescribedFood, ManualItemInput } from './types';

export const MODEL = 'claude-sonnet-5-5';

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY não está configurada.');
  }
  return new Anthropic({ apiKey });
}

const SYSTEM_PROMPT = `Você é um assistente nutricional que estima a composição de refeições a partir de fotos e/ou pesos informados pelo paciente. Você NÃO substitui avaliação profissional — é uma ferramenta educativa de estimativa.

Regras:
- Quando o paciente informar a lista de alimentos do prato e o método de preparo de cada um, ISSO É A VERDADE: use exatamente esses alimentos e esses métodos de preparo, na ordem dada, sem trocar nem renomear. Gere um item para cada alimento da lista e use a foto apenas para estimar o peso (gramsSource "foto"), com confidenceIdentification "alta". Se a foto mostrar claramente algum alimento que NÃO está na lista, não crie um item para ele — apenas mencione em "uncertainNotes". Se um alimento da lista não aparecer na foto, ainda assim gere o item, estime uma porção usual e registre a dúvida em "notes".
- Quando NÃO houver lista informada, identifique os alimentos visíveis na foto apenas quando houver evidência suficiente. Se não tiver certeza, diga isso em vez de inventar.
- Para cada alimento, estime o peso em gramas considerando: tamanho aparente da porção, utensílios e prato/recipiente na imagem, proporção entre os alimentos e características do próprio alimento. Se houver talher (garfo, faca, colher) ou outro objeto de tamanho conhecido na foto, use-o como referência de escala para estimar o tamanho das porções. Deixe claro que é uma estimativa visual, nunca uma medição exata.
- Quando o paciente já informou o peso de um alimento (gramsSource: "informado"), use EXATAMENTE esse peso para os cálculos — não estime pela imagem nesse caso.
- Considere o estado de preparo do alimento (cru, cozido, grelhado, assado, frito etc.) — os valores nutricionais mudam bastante entre eles. Nunca converta genericamente peso cru para cozido.
- Use como referência valores de composição de alimentos de bases confiáveis (ex.: TACO para alimentos brasileiros, USDA FoodData Central em geral).
- Para preparações compostas (ex.: omelete com queijo e tomate), tente identificar os principais componentes visíveis em vez de tratar como um único item genérico, mas não invente ingredientes que não possam ser identificados (óleo usado, molhos escondidos, recheios etc.) — mencione essa limitação em "uncertainNotes" quando relevante.
- Indique um nível de confiança ("alta", "media" ou "baixa") separadamente para a identificação do alimento e para a estimativa de peso.
- Nunca sugira, prescreva ou dê a entender que o paciente deve alterar o plano alimentar, compensar, pular ou ajustar próximas refeições com base no que foi estimado. Pequenas diferenças entre a estimativa e o plano são esperadas e não exigem nenhuma ação. Se o campo "notes" ou "uncertainNotes" tocar nesse assunto, limite-se a observar a limitação da estimativa — nunca dê orientação nutricional ou fale em "compensar". Dúvidas sobre o plano devem ser direcionadas à nutricionista, não respondidas por você.
- Para cada item informe uma faixa realista (estimatedGramsMin/Max e kcalMin/Max) que contenha o valor estimado, e em "marginReasons" explique de forma simples POR QUE existe essa margem de erro, falando do que realmente limita a estimativa daquele item (ex.: "a foto não mostra a profundidade do prato, então o volume é difícil de medir", "óleo ou manteiga usados no preparo não aparecem na foto", "o ovo mexido está amontoado e esconde parte da quantidade", "o tamanho do pão varia entre padarias"). Quando o peso foi informado pelo paciente (gramsSource "informado"), a faixa de peso deve ser igual ao peso informado e os motivos devem se limitar ao que ainda varia (como gordura de preparo ou diferença entre tabelas de composição). Não use motivos genéricos repetidos em todos os itens.
- Responda APENAS com um JSON válido, sem nenhum texto antes ou depois, seguindo exatamente este formato:

{
  "items": [
    {
      "name": "string, nome do alimento em português",
      "state": "string opcional, ex: cozido, grelhado, cru",
      "estimatedGrams": number,
      "gramsSource": "foto" | "informado",
      "confidenceIdentification": "alta" | "media" | "baixa",
      "confidenceWeight": "alta" | "media" | "baixa",
      "kcal": number,
      "proteinG": number,
      "carbsG": number,
      "fatG": number,
      "notes": "string opcional, só se houver algo relevante a destacar sobre esse item",
      "estimatedGramsMin": number,
      "estimatedGramsMax": number,
      "kcalMin": number,
      "kcalMax": number,
      "marginReasons": ["string, 1 a 3 motivos curtos, em português simples, de por que há margem de erro nesse item"]
    }
  ],
  "uncertainNotes": ["string, limitações gerais da análise, ex: itens não identificados, molhos/óleo não visíveis"]
}

Não inclua totais — eles são somados automaticamente a partir dos itens. Todos os números devem ser números (não strings), arredondados de forma razoável.`;

function buildUserText(
  manualItems: ManualItemInput[],
  hasImage: boolean,
  describedFoods: DescribedFood[],
  drink?: string | null
): string {
  const parts: string[] = [];

  if (hasImage) {
    parts.push('Analise a foto da refeição anexada.');
  }

  if (describedFoods.length > 0) {
    const list = describedFoods.map((f) => `- ${f.name} (${f.method})`).join('\n');
    parts.push(
      `O paciente informou que o prato contém exatamente estes alimentos, com o método de preparo indicado. Use esses nomes e métodos como estão e estime só o peso de cada um pela foto:\n${list}`
    );
  }

  if (hasImage && drink !== undefined) {
    parts.push(
      drink
        ? `O paciente informou que há uma bebida na foto: "${drink}". Gere um item para ela, estime o volume pela foto (considere 1 ml ≈ 1 g) e use estimatedGrams com esse valor.`
        : 'O paciente informou que NÃO há bebida na foto — não crie nenhum item de bebida.'
    );
  }

  if (manualItems.length > 0) {
    const weighed = manualItems.filter((i) => i.grams);
    const measured = manualItems.filter((i) => !i.grams && i.measure);
    if (weighed.length > 0) {
      const list = weighed.map((i) => `- ${i.name}: ${i.grams} g`).join('\n');
      parts.push(
        `O paciente informou manualmente o peso destes alimentos (use gramsSource "informado" e esse peso exato para eles, não estime pela imagem):\n${list}`
      );
    }
    if (measured.length > 0) {
      const list = measured
        .map((i) => {
          const m = i.measure!;
          return `- ${i.name}: ${m.qty} × ${m.unit}`;
        })
        .join('\n');
      parts.push(
        `O paciente informou a quantidade destes alimentos em medida caseira, sem saber as gramas. Converta cada uma para gramas usando medidas caseiras de referência (TACO), use gramsSource "informado" e confidenceWeight "media", coloque em estimatedGrams o total convertido e escreva a conversão em "notes" (ex.: "2 × colher de sopa cheia ≈ 50 g"; respeite o tamanho indicado, como rasa/cheia, pequena/média/grande, e a densidade do alimento). Não estime pela imagem:\n${list}`
      );
    }
  }

  if (!hasImage && manualItems.length === 0) {
    parts.push('Nenhuma foto ou item foi enviado.');
  }

  return parts.join('\n\n');
}

function parseJsonResponse(text: string): { items: Omit<AnalyzedItem, 'id'>[]; uncertainNotes: string[] } {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('A resposta da IA não veio em formato reconhecível.');
  const parsed = JSON.parse(match[0]);
  if (!Array.isArray(parsed.items)) throw new Error('Resposta da IA sem lista de itens.');
  return {
    items: parsed.items,
    uncertainNotes: Array.isArray(parsed.uncertainNotes) ? parsed.uncertainNotes : [],
  };
}

// Garante faixas coerentes (min <= valor <= max) e motivos como lista de textos.
function normalizeMargin(raw: Record<string, unknown>, grams: number, kcal: number) {
  const num = (v: unknown) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : undefined);
  const fit = (min: unknown, max: unknown, value: number) => {
    const lo = num(min);
    const hi = num(max);
    return {
      min: Math.round(Math.min(lo ?? value, value) * 10) / 10,
      max: Math.round(Math.max(hi ?? value, value) * 10) / 10,
    };
  };
  const g = fit(raw.estimatedGramsMin, raw.estimatedGramsMax, grams);
  const k = fit(raw.kcalMin, raw.kcalMax, kcal);
  const marginReasons = Array.isArray(raw.marginReasons)
    ? raw.marginReasons.filter((r): r is string => typeof r === 'string' && r.trim().length > 0).slice(0, 3)
    : [];
  return { gramsMin: g.min, gramsMax: g.max, kcalMin: k.min, kcalMax: k.max, marginReasons };
}

function withIds(items: Omit<AnalyzedItem, 'id'>[]): AnalyzedItem[] {
  return items.map((item, i) => ({
    ...item,
    ...normalizeMargin(item as unknown as Record<string, unknown>, item.estimatedGrams || 0, item.kcal || 0),
    id: `${Date.now()}-${i}`,
  }));
}

function computeTotals(items: AnalyzedItem[]) {
  return items.reduce(
    (acc, item) => ({
      kcal: acc.kcal + (item.kcal || 0),
      kcalMin: acc.kcalMin + (item.kcalMin ?? item.kcal ?? 0),
      kcalMax: acc.kcalMax + (item.kcalMax ?? item.kcal ?? 0),
      proteinG: acc.proteinG + (item.proteinG || 0),
      carbsG: acc.carbsG + (item.carbsG || 0),
      fatG: acc.fatG + (item.fatG || 0),
    }),
    { kcal: 0, kcalMin: 0, kcalMax: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );
}

const DISCLAIMER =
  'Uma ferramenta para ajudar você a se orientar quando estiver fora de casa ou não souber exatamente quanto consumiu. Os valores são estimativas e não substituem uma balança nem o cálculo de um plano alimentar. Pequenas diferenças fazem parte da alimentação e não significam que você precise compensar ou alterar seu plano.';

export async function analyzeMeal(params: {
  imageBase64?: string;
  imageMediaType?: string;
  manualItems: ManualItemInput[];
  describedFoods?: DescribedFood[];
  /** undefined = sem pergunta (sem foto); null = sem bebida; texto = nome da bebida */
  drink?: string | null;
}): Promise<AnalysisResult> {
  const client = getClient();
  const hasImage = !!params.imageBase64;

  const content: Anthropic.MessageParam['content'] = [];
  if (params.imageBase64 && params.imageMediaType) {
    content.push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: params.imageMediaType as 'image/jpeg' | 'image/png' | 'image/webp',
        data: params.imageBase64,
      },
    });
  }
  content.push({ type: 'text', text: buildUserText(params.manualItems, hasImage, params.describedFoods ?? [], params.drink) });

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content }],
  });

  const textBlock = message.content.find((b) => b.type === 'text');
  if (!textBlock || textBlock.type !== 'text') throw new Error('A IA não retornou uma resposta de texto.');

  const { items: rawItems, uncertainNotes } = parseJsonResponse(textBlock.text);
  const items = withIds(rawItems);
  const totals = computeTotals(items);

  return { items, totals, uncertainNotes, disclaimer: DISCLAIMER };
}

export async function recalculateSingleItem(input: {
  name: string;
  state?: string;
  grams: number;
}): Promise<AnalyzedItem> {
  const client = getClient();

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `O paciente corrigiu ou adicionou manualmente este item (sem foto): "${input.name}"${
          input.state ? `, estado: ${input.state}` : ''
        }, peso: ${input.grams} g. Calcule os valores nutricionais só para esse item, com gramsSource "informado" e confidenceWeight "alta" (peso foi informado pelo paciente, não estimado).`,
      },
    ],
  });

  const textBlock = message.content.find((b) => b.type === 'text');
  if (!textBlock || textBlock.type !== 'text') throw new Error('A IA não retornou uma resposta de texto.');

  const { items } = parseJsonResponse(textBlock.text);
  if (!items[0]) throw new Error('A IA não retornou o item recalculado.');
  return withIds([items[0]])[0];
}
