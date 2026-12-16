export type ConfidenceLevel = 'alta' | 'media' | 'baixa';

// Medidas caseiras específicas, agrupadas para o seletor da tela.
export const HOUSEHOLD_UNIT_GROUPS = [
  {
    label: 'Colheres',
    units: [
      'colher de sopa rasa',
      'colher de sopa cheia',
      'colher de sobremesa rasa',
      'colher de sobremesa cheia',
      'colher de chá rasa',
      'colher de chá cheia',
      'colher de café',
      'colher de servir',
    ],
  },
  {
    label: 'Conchas, escumadeiras e pegador',
    units: [
      'concha pequena',
      'concha média',
      'concha grande',
      'escumadeira média',
      'escumadeira grande',
      'pegador de macarrão',
    ],
  },
  {
    label: 'Copos e xícaras',
    units: [
      'copo americano',
      'copo de requeijão',
      'copo grande',
      'xícara de chá',
      'xícara de café',
      'pires',
    ],
  },
  {
    label: 'Fatias, pedaços e unidades',
    units: [
      'fatia fina',
      'fatia média',
      'fatia grossa',
      'pedaço pequeno',
      'pedaço médio',
      'pedaço grande',
      'unidade pequena',
      'unidade média',
      'unidade grande',
    ],
  },
] as const;

export type HouseholdUnit = (typeof HOUSEHOLD_UNIT_GROUPS)[number]['units'][number];

export const HOUSEHOLD_UNITS: readonly HouseholdUnit[] = HOUSEHOLD_UNIT_GROUPS.flatMap(
  (g) => g.units as readonly HouseholdUnit[]
);

export type HouseholdMeasure = {
  qty: number;
  unit: HouseholdUnit;
};

// Quantidade informada pela paciente: em gramas OU em medida caseira (um dos dois).
export type ManualItemInput = { name: string; grams?: number; measure?: HouseholdMeasure };

export const PREPARATION_METHODS = [
  'cru',
  'cozido',
  'grelhado',
  'frito',
  'empanado e frito',
  'assado',
  'refogado',
  'mexido',
  'ensopado',
  'outro',
] as const;

export type PreparationMethod = (typeof PREPARATION_METHODS)[number];

// O que a paciente diz que está no prato (obrigatório quando há foto).
export type DescribedFood = { name: string; method: PreparationMethod };

export type AnalyzedItem = {
  id: string;
  name: string;
  state?: string;
  estimatedGrams: number;
  gramsSource: 'foto' | 'informado';
  confidenceIdentification: ConfidenceLevel;
  confidenceWeight: ConfidenceLevel;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  notes?: string;
  /** Faixa plausível do peso e das calorias (margem de erro da estimativa). */
  gramsMin?: number;
  gramsMax?: number;
  kcalMin?: number;
  kcalMax?: number;
  /** Por que existe margem de erro nesse item, em linguagem simples. */
  marginReasons?: string[];
};

export type AnalysisTotals = {
  /** Faixa do total: soma das faixas dos itens. */
  kcalMin?: number;
  kcalMax?: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type AnalysisResult = {
  items: AnalyzedItem[];
  totals: AnalysisTotals;
  uncertainNotes: string[];
  disclaimer: string;
};
