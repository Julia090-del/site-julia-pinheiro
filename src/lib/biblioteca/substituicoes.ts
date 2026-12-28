// Calculadora de substituições: valores aproximados POR 100 g (alimento pronto para comer).
// Fonte: TACO 4ª ed. (NEPA/UNICAMP). Os marcados com "USDA" vêm do FoodData Central (SR Legacy),
// porque a TACO não traz o valor. O número após "USDA" é o código do alimento (FDC ID).
// Para ajustar um valor ou incluir um alimento, basta editar as linhas abaixo.

export type Alimento = {
  nome: string;
  kcal: number;
  proteina: number; // g por 100 g
  carbo: number; // g por 100 g
  gordura: number; // g por 100 g
  unidade?: { nome: string; plural: string; gramas: number };
};

export type Grupo = { nome: string; alimentos: Alimento[] };

const a = (nome: string, kcal: number, proteina: number, carbo: number, gordura: number, unidade?: Alimento['unidade']): Alimento => ({
  nome,
  kcal,
  proteina,
  carbo,
  gordura,
  unidade,
});

export const GRUPOS: Grupo[] = [
  {
    nome: 'Carboidratos',
    alimentos: [
      a('Arroz branco cozido', 128, 2.5, 28.1, 0.2),
      a('Arroz integral cozido', 124, 2.6, 25.8, 1),
      a('Macarrão cozido', 158, 5.8, 30.9, 0.9), // USDA 169737
      a('Batata inglesa cozida', 52, 1.2, 11.9, 0),
      a('Batata-doce cozida', 77, 0.6, 18.4, 0.1),
      a('Mandioca cozida', 125, 0.6, 30.1, 0.3),
      a('Mandioquinha cozida', 80, 0.9, 18.9, 0.2),
      a('Cará cozido', 78, 1.5, 18.9, 0.1),
      a('Cuscuz de milho cozido', 113, 2.2, 25.3, 0.7),
      a('Inhame cozido', 142, 0.5, 34.6, 0.1), // USDA 168486
      a('Milho verde enlatado (escorrido)', 98, 3.2, 17.1, 2.4),
      a('Pipoca com óleo, sem sal', 448, 9.9, 70.3, 15.9),
      a('Pão de queijo assado', 363, 5.1, 34.2, 24.6),
      a('Granola caseira', 489, 13.7, 53.9, 24.3), // USDA 171646
      a('Quinoa cozida', 120, 4.4, 21.3, 1.9), // USDA 168917
      a('Pão francês', 300, 8, 58.6, 3.1, { nome: 'unidade', plural: 'unidades', gramas: 50 }),
      a('Pão de forma integral', 253, 9.4, 49.9, 3.7, { nome: 'fatia', plural: 'fatias', gramas: 25 }),
      a('Aveia em flocos', 394, 13.9, 66.6, 8.5),
    ],
  },
  {
    nome: 'Feijões e outras leguminosas',
    alimentos: [
      a('Feijão carioca cozido', 76, 4.8, 13.6, 0.5),
      a('Feijão preto cozido', 77, 4.5, 14, 0.5),
      a('Lentilha cozida', 93, 6.3, 16.3, 0.5),
      a('Grão-de-bico cozido', 164, 8.9, 27.4, 2.6), // USDA 173757
    ],
  },
  {
    nome: 'Carnes, ovos e queijos',
    alimentos: [
      a('Peito de frango grelhado', 159, 32, 0, 2.5),
      a('Patinho grelhado', 219, 35.9, 0, 7.3),
      a('Coxão mole cozido', 219, 32.4, 0, 8.9),
      a('Lombo suíno assado', 210, 35.7, 0, 6.4),
      a('Tilápia grelhada', 128, 26.2, 0, 2.7), // USDA 175177
      a('Merluza assada', 122, 26.6, 0, 0.9),
      a('Atum em água (escorrido)', 116, 25.5, 0, 0.8), // USDA 171986
      a('Carne moída (acém) cozida', 212, 26.7, 0, 10.9),
      a('Sobrecoxa de frango sem pele assada', 233, 29.2, 0, 12),
      a('Sardinha assada', 164, 32.2, 0, 3),
      a('Salmão sem pele grelhado', 243, 26.1, 0, 14.5),
      a('Ovo cozido', 146, 13.3, 0.6, 9.5, { nome: 'unidade', plural: 'unidades', gramas: 50 }),
      a('Queijo minas frescal', 264, 17.4, 3.2, 20.2),
      a('Queijo cottage', 98, 11.1, 3.4, 4.3), // USDA 172179
      a('Queijo muçarela', 330, 22.6, 3, 25.2),
      a('Ricota', 140, 12.6, 3.8, 8.1),
      a('Whey protein (pó)', 352, 78.1, 6.3, 1.6), // USDA 173180
    ],
  },
  {
    nome: 'Frutas',
    alimentos: [
      a('Banana prata', 98, 1.3, 26, 0.1),
      a('Banana nanica', 92, 1.4, 23.8, 0.1),
      a('Maçã', 56, 0.3, 15.2, 0),
      a('Pera', 53, 0.6, 14, 0.1),
      a('Mamão formosa', 45, 0.8, 11.6, 0.1),
      a('Mamão papaia', 40, 0.5, 10.4, 0.1),
      a('Melão', 29, 0.7, 7.5, 0),
      a('Melancia', 33, 0.9, 8.1, 0),
      a('Abacaxi', 48, 0.9, 12.3, 0.1),
      a('Morango', 30, 0.9, 6.8, 0.3),
      a('Laranja pera', 37, 1, 8.9, 0.1),
      a('Manga', 51, 0.9, 12.8, 0.2),
      a('Uva', 53, 0.7, 13.6, 0.2),
      a('Tangerina poncã', 38, 0.8, 9.6, 0.1),
      a('Goiaba vermelha', 54, 1.1, 13, 0.4),
      a('Kiwi', 51, 1.3, 11.5, 0.6),
      a('Pêssego', 36, 0.8, 9.3, 0),
      a('Ameixa fresca', 53, 0.8, 13.9, 0),
    ],
  },
  {
    nome: 'Leites e iogurtes',
    alimentos: [
      a('Leite integral', 61, 3.2, 4.8, 3.3), // USDA 171265
      a('Leite desnatado', 34, 3.4, 5, 0.1), // USDA 171269
      a('Iogurte natural integral', 51, 4.1, 1.9, 3),
      a('Iogurte natural desnatado', 41, 3.8, 5.8, 0.3),
      a('Requeijão cremoso', 257, 9.6, 2.4, 23.4),
      a('Leite em pó integral', 497, 25.4, 39.2, 26.9),
      a('Leite em pó desnatado', 362, 34.7, 53, 0.9),
    ],
  },
  {
    nome: 'Gorduras e castanhas',
    alimentos: [
      a('Azeite de oliva', 884, 0, 0, 100),
      a('Manteiga', 726, 0.4, 0.1, 82.4),
      a('Castanha de caju', 570, 18.5, 29.1, 46.3),
      a('Castanha-do-pará', 643, 14.5, 15.1, 63.5),
      a('Amendoim torrado', 606, 22.5, 18.7, 54),
      a('Pasta de amendoim integral', 598, 22.2, 22.3, 51.4), // USDA 172470
      a('Abacate', 96, 1.2, 6, 8.4),
      a('Nozes', 620, 14, 18.4, 59.4),
      a('Amêndoa torrada salgada', 581, 18.6, 29.5, 47.3),
      a('Semente de chia', 486, 16.5, 42.1, 30.7), // USDA 170554
      a('Semente de linhaça', 495, 14.1, 43.3, 32.3),
    ],
  },
  {
    nome: 'Doces',
    alimentos: [
      a('Chocolate ao leite', 540, 7.2, 59.6, 30.3),
      a('Chocolate meio amargo', 475, 4.9, 62.4, 29.9),
      a('Chocolate 70 a 85% cacau', 598, 7.8, 45.9, 42.6), // USDA 170273
      a('Doce de leite cremoso', 306, 5.5, 59.5, 6),
      a('Mel', 309, 0, 84, 0),
    ],
  },
];
