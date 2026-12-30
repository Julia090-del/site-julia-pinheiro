// Cupons da Júlia. Para mudar um código, um link ou um sabor, é só editar aqui.
const VIVELEV = 'https://www.instagram.com/vivelevmaissaude?bqrl=b3U3cjM4am1ucms5';

export const CUPONS = [
  { marca: 'Vitafor', codigo: 'JP28621VITAFOR', link: 'https://www.vitafor.com.br', botao: 'Abrir a loja' },
  { marca: 'Topway', codigo: 'NUTRIJULIAPINHEIRO', link: 'https://www.topwayfit.com.br/', botao: 'Abrir a loja' },
  { marca: 'Vivelev', codigo: 'NUTRIJULIA', link: VIVELEV, botao: 'Abrir o Instagram' },
  { marca: 'Emana', codigo: 'JULIAPINHEIRO', link: 'https://www.souemana.com.br/', botao: 'Abrir a loja' },
];

type Opcao = [nome: string, link: string];
export type MarcaProdutos = { marca: string; linhas: { nome: string; sabores: Opcao[] }[] };

const vitafor = (s: string) => `https://www.vitafor.com.br/${s}/p`;
const topway = (s: string) => `https://www.topwayfit.com.br/produtos/${s}/`;

const emana = (s: string) => `https://www.souemana.com.br/${s}/p`;

// O que aparece dentro de cada guia de suplemento (a chave é o endereço do guia).
export const PRODUTOS_POR_GUIA: Record<string, MarcaProdutos[]> = {
  'guia-de-whey-protein': [
    {
      marca: 'Vitafor',
      linhas: [
        {
          nome: 'Whey concentrado (WPC) · 900 g',
          sabores: [
            ['Baunilha', vitafor('whey-protein-wpc-pouch-900g-baunilha---vitafor')],
            ['Beijinho', vitafor('whey-protein-wpc-pouch-900g-beijinho')],
            ['Morango', vitafor('whey-protein-wpc-pouch-900g-morango')],
            ['Mousse de maracujá', vitafor('whey-protein-wpc-pouch-900g-mousse-de-maracuja')],
          ],
        },
        {
          nome: 'Whey Fort 3W · 900 g',
          sabores: [
            ['Baunilha', vitafor('whey-fort-3w---900g-baunilha---vitafor')],
            ['Chocolate', vitafor('whey-fort-3w---900g-chocolate---vitafor')],
            ['Cookies & Cream', vitafor('whey-fort-3w---900g-cookies---cream---vitafor')],
            ['Mochaccino', vitafor('whey-fort-3w---900g-mochaccino---vitafor')],
            ['Paçoca', vitafor('whey-fort-3w---900g-pacoca---vitafor')],
            ['Banana', vitafor('whey-fort-3w---900g-banana---vitafor')],
            ['Frutas vermelhas', vitafor('whey-fort-3w---900g-frutas-vermelhas---vitafor')],
            ['Sem sabor', vitafor('whey-fort-3w---900g-neutro---vitafor')],
          ],
        },
        {
          nome: 'Isofort (isolado) · 900 g',
          sabores: [
            ['Baunilha', vitafor('whey-protein-isolado---isofort---900g-baunilha---vitafor')],
            ['Chocolate', vitafor('whey-protein-isolado---isofort---900g-chocolate---vitafor')],
            ['Frutas vermelhas', vitafor('whey-protein-isolado---isofort---900g-frutas-vermelhas---vitafor')],
            ['Sem sabor', vitafor('whey-protein-isolado---isofort---900g-neutro---vitafor')],
          ],
        },
        {
          nome: 'Isofort Ultra · 900 g',
          sabores: [
            ['Baunilha', vitafor('isofort-ultra--900g-baunilha---vitafor')],
            ['Cacau', vitafor('isofort-ultra--900g-cacau---vitafor')],
          ],
        },
        {
          nome: 'Isofort Beauty · 450 g',
          sabores: [
            ['Baunilha', vitafor('isofort-beauty---450g-baunilha---vitafor')],
            ['Cacau', vitafor('isofort-beauty---450g-cacau---vitafor')],
            ['Cranberry', vitafor('isofort-beauty---450g-cranberry---vitafor')],
            ['Abacaxi com gengibre', vitafor('isofort-beauty---450g-abacaxi-com-gengibre---vitafor')],
            ['Sem sabor', vitafor('isofort-beauty---450g-neutro---vitafor')],
          ],
        },
        {
          nome: 'Isofort Plant (vegetal) · 450 g',
          sabores: [
            ['Baunilha', vitafor('isofort-plant---450g-baunilha---vitafor')],
            ['Cacau', vitafor('isofort-plant---450g-cacau---vitafor')],
            ['Paçoca', vitafor('isofort-plant---450g-pacoca---vitafor')],
            ['Banana com canela', vitafor('isofort-plant---450g-banana-com-canela---vitafor')],
          ],
        },
      ],
    },
    {
      marca: 'Topway',
      linhas: [
        {
          nome: '100% Whey · 900 g',
          sabores: [
            ['Coco com baunilha', topway('100-whey-900g-coco-baunilha')],
            ['Chocolate com avelã', topway('100-whey-900g-chocolate-avela')],
            ['Cookies', topway('100-whey-900g-cookies')],
            ['Banoffee', topway('100-whey-900g-banoffee')],
            ['Maracujá', topway('100-whey-900g-maracuja')],
            ['Torta de limão com cookies', topway('100-whey-900g-torta-de-limao-cookies')],
          ],
        },
        {
          nome: 'Whey 3W · 900 g',
          sabores: [
            ['Baunilha', topway('3w-whey-900g-baunilha-wcloo')],
            ['Chocolate com avelã', topway('3w-whey-900g-chocolate-avela')],
            ['Cookies', topway('3w-whey-900g-cookies-51nxe')],
            ['Leite em pó com cookies', topway('3w-whey-900g-leite-em-po-com-cookies-47c7e')],
            ['Torta de limão com cookies', topway('3w-whey-900g-torta-de-limao-com-cookies-19b3z')],
          ],
        },
        {
          nome: 'Iso Whey (isolado) · 900 g',
          sabores: [
            ['Baunilha', topway('iso-whey-900g-baunilha')],
            ['Chocolate', topway('iso-whey-900g-chocolate-1nlnm')],
            ['Morango', topway('iso-whey-900g-morango-q3z09')],
          ],
        },
        {
          nome: 'Proteína vegetal · 450 g',
          sabores: [
            ['Chocolate', topway('100-proteina-zero-lactose-vegetal-chocolate-450g')],
            ['Cookies', topway('100-proteina-zero-lactose-vegetal-cookies-450g')],
            ['Morango', topway('100-proteina-zero-lactose-vegetal-morango-450g')],
            ['Caramelo macchiato', topway('100-proteina-zero-lactose-vegetal-caramelo-machiato-450g')],
          ],
        },
      ],
    },
    {
      marca: 'Emana',
      linhas: [
      {
        nome: 'Whey em sachê · 30 g',
        sabores: [
          ['Chocolate belga', emana('sache-whey-protein-chocolate-belga-30g-emn7898215158493')],
          ['Coco', emana('sache-whey-protein-coco-30g-emn7898215158530')],
        ],
      },
      ],
    },
  ],
  'guia-de-creatina': [
    {
      marca: 'Vitafor',
      linhas: [
      {
        nome: 'Creatina monohidratada',
        sabores: [
          ['100 g', vitafor('creatine---100g---vitafor')],
          ['300 g', vitafor('creatine---300g---vitafor')],
          ['600 g', vitafor('creatine-pouch-600g-vitafor')],
        ],
      },
      {
        nome: 'Creafort (selo Creapure)',
        sabores: [
          ['300 g', vitafor('creafort--creapure----300g---vitafor')],
          ['30 sachês', vitafor('creafort--creapure----30-saches-3g---vitafor')],
        ],
      },
      ],
    },
    {
      marca: 'Topway',
      linhas: [
      {
        nome: 'Creatina 100% pura',
        sabores: [
          ['210 g', topway('creatina-100-pura-topway-210g')],
          ['300 g', topway('creatina-100-pura-topway-300g')],
        ],
      },
      ],
    },
  ],
  'guia-de-beta-alanina': [
    {
      marca: 'Vitafor',
      linhas: [
      {
        nome: 'Beta-alanina',
        sabores: [
          ['Pó 120 g', vitafor('beta-alanina---120g---vitafor')],
          ['120 cápsulas', vitafor('beta-alanina---120-cap---vitafor')],
          ['240 cápsulas', vitafor('beta-alanina---240-cap---vitafor')],
        ],
      },
      ],
    },
    {
      marca: 'Emana',
      linhas: [
      {
        nome: 'Pré-treino com beta-alanina',
        sabores: [
          ['BÓRA 300 g', emana('bora-pre-treino-300g')],
        ],
      },
      ],
    },
  ],
  'guia-de-cafeina': [
    {
      marca: 'Vitafor',
      linhas: [
      {
        nome: 'Gel com cafeína',
        sabores: [
          ['Limão · 12 sachês', vitafor('endurance-caffeine-gel---12-saches-30g-limao---vitafor')],
        ],
      },
      ],
    },
    {
      marca: 'Topway',
      linhas: [
      {
        nome: 'Cafeína com TCM',
        sabores: [
          ['Power Cafeína', topway('power-cafeina')],
        ],
      },
      ],
    },
    {
      marca: 'Emana',
      linhas: [
      {
        nome: 'Bebida pronta',
        sabores: [
          ['Café 250 ml', emana('bebida-emana-nofoco-15g-cafe-250-ml')],
        ],
      },
      ],
    },
  ],
  'guia-de-omega-3': [
    {
      marca: 'Vitafor',
      linhas: [
      {
        nome: 'Ômega 3 EPA DHA',
        sabores: [
          ['60 cápsulas', vitafor('omega-3-epa-dha---60-cap---vitafor')],
          ['120 cápsulas', vitafor('omega-3-epa-dha---120-cap---vitafor')],
          ['240 cápsulas', vitafor('omega-3-epa-dha---240-cap---vitafor')],
        ],
      },
      {
        nome: 'Omegafor Plus',
        sabores: [
          ['60 cápsulas', vitafor('omegafor-plus---60-cap---vitafor')],
          ['120 cápsulas', vitafor('omegafor-plus---120-cap---vitafor')],
          ['240 cápsulas', vitafor('omegafor-plus---240-cap---vitafor')],
        ],
      },
      {
        nome: 'Outras versões',
        sabores: [
          ['Mega DHA', vitafor('mega-dha---60-cap---vitafor')],
          ['Vegano', vitafor('omegafor-vegan---60-cap---vitafor')],
          ['Family', vitafor('omegafor-family---60-cap---vitafor')],
          ['Vision', vitafor('omegafor-vision---60-cap---vitafor')],
        ],
      },
      ],
    },
    {
      marca: 'Topway',
      linhas: [
      {
        nome: 'Ômega 3',
        sabores: [
          ['EPA DHA', topway('omega-3-epa-dha')],
          ['Super DHA', topway('omega-3-super-dha')],
          ['Com fosfatidilserina', topway('omega-3-fosfatidilserina')],
        ],
      },
      ],
    },
  ],
};
