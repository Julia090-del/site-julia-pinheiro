'use client';

import { reduzirFoto } from '@/lib/analise/reduzir-foto';
import { useEffect, useRef, useState } from 'react';
import { analyzeMealAction, recalculateItemAction, getUsageStatusAction } from './actions';
import type { UsageStatus } from './actions';
import { HOUSEHOLD_UNIT_GROUPS, PREPARATION_METHODS } from '@/lib/analise/types';
import type {
  AnalysisResult,
  AnalyzedItem,
  ManualItemInput,
  ConfidenceLevel,
  DescribedFood,
  HouseholdUnit,
  PreparationMethod,
} from '@/lib/analise/types';
import { Icon } from '@/lib/biblioteca/icons';

function ConfidenceBadge({ level, label }: { level: ConfidenceLevel; label: string }) {
  const colors: Record<ConfidenceLevel, string> = {
    alta: 'bg-green/10 text-green-deep',
    media: 'bg-taupe-soft text-ink-soft',
    baixa: 'bg-wine/10 text-wine',
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${colors[level]}`}>
      {label}: {level === 'alta' ? 'alta' : level === 'media' ? 'média' : 'baixa'}
    </span>
  );
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

export default function AnaliseAlimentarPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [describedFoods, setDescribedFoods] = useState<DescribedFood[]>([]);
  const [foodName, setFoodName] = useState('');
  const [foodMethod, setFoodMethod] = useState<PreparationMethod | ''>('');

  const [hasDrink, setHasDrink] = useState<'sim' | 'nao' | null>(null);
  const [drinkName, setDrinkName] = useState('');

  // Cada refeição é analisada de um jeito só: pela foto ou pelas quantidades digitadas.
  const [modo, setModo] = useState<'foto' | 'quantidade'>('foto');
  const usaFoto = modo === 'foto';
  const [manualItems, setManualItems] = useState<ManualItemInput[]>([]);
  const [manualName, setManualName] = useState('');
  const [manualGrams, setManualGrams] = useState('');
  const [manualMode, setManualMode] = useState<'gramas' | 'medida'>('gramas');
  const [manualQty, setManualQty] = useState('');
  const [manualUnit, setManualUnit] = useState<HouseholdUnit | ''>('');

  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editGrams, setEditGrams] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  const [addingItem, setAddingItem] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemGrams, setNewItemGrams] = useState('');

  const [usage, setUsage] = useState<UsageStatus | null>(null);

  async function refreshUsage() {
    try {
      setUsage(await getUsageStatusAction());
    } catch {
      // não crítico — a página funciona normalmente sem o contador
    }
  }

  useEffect(() => {
    refreshUsage();
  }, []);

  async function handlePickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const original = e.target.files?.[0];
    if (!original) return;
    e.target.value = '';
    const file = await reduzirFoto(original);
    if (file.size > 3.5 * 1024 * 1024) {
      setError('Não consegui reduzir essa foto. Tire outra ou envie em JPG.');
      e.target.value = '';
      return;
    }
    setError(null);
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  function removePhoto() {
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  }

  function addDescribedFood() {
    if (!foodName.trim() || !foodMethod) return;
    setDescribedFoods((list) => [...list, { name: foodName.trim(), method: foodMethod }]);
    setFoodName('');
    setFoodMethod('');
  }

  function removeDescribedFood(i: number) {
    setDescribedFoods((list) => list.filter((_, idx) => idx !== i));
  }

  function addManualItem() {
    if (!manualName.trim()) return;
    if (manualMode === 'gramas') {
      const grams = parseFloat(manualGrams.replace(',', '.'));
      if (!grams || grams <= 0) return;
      setManualItems((list) => [...list, { name: manualName.trim(), grams }]);
    } else {
      const qty = parseFloat(manualQty.replace(',', '.'));
      if (!qty || qty <= 0 || !manualUnit) return;
      setManualItems((list) => [
        ...list,
        {
          name: manualName.trim(),
          measure: { qty, unit: manualUnit },
        },
      ]);
    }
    setManualName('');
    setManualGrams('');
    setManualQty('');
    setManualUnit('');
  }

  function removeManualItem(i: number) {
    setManualItems((list) => list.filter((_, idx) => idx !== i));
  }

  // 1º passo: valida o que foi preenchido e abre a tela de conferência.
  function handleReview() {
    setError(null);
    setResult(null);
    if (usaFoto && !photoFile) {
      setError('Tire uma foto da refeição ou escolha uma da galeria.');
      return;
    }
    if (!usaFoto && manualItems.length === 0) {
      setError('Informe pelo menos um alimento e a quantidade, e toque em +.');
      return;
    }
    // Se ela digitou um alimento e esqueceu de clicar em "+", inclui automaticamente.
    let foods = describedFoods;
    if (foodName.trim() && foodMethod) {
      foods = [...foods, { name: foodName.trim(), method: foodMethod }];
      setDescribedFoods(foods);
      setFoodName('');
      setFoodMethod('');
    }
    if (usaFoto && foods.length === 0) {
      setError(
        foodName.trim()
          ? 'Escolha também o método de preparo do alimento que você digitou.'
          : 'Informe quais alimentos estão no prato e o método de preparo de cada um.'
      );
      return;
    }

    if (usaFoto && !hasDrink) {
      setError('Informe se há alguma bebida na foto (sim ou não).');
      return;
    }
    if (usaFoto && hasDrink === 'sim' && !drinkName.trim()) {
      setError('Informe qual é a bebida da foto.');
      return;
    }

    setConfirming(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // 2º passo: depois de conferir, envia para a análise (é aqui que gasta uma análise do limite).
  async function handleConfirm() {
    setError(null);
    setLoading(true);
    const formData = new FormData();
    if (usaFoto && photoFile) {
      formData.set('photo', photoFile);
      formData.set('hasDrink', hasDrink ?? '');
      formData.set('drinkName', hasDrink === 'sim' ? drinkName.trim() : '');
    }
    formData.set('manualItems', JSON.stringify(usaFoto ? [] : manualItems));
    formData.set('describedFoods', JSON.stringify(usaFoto ? describedFoods : []));

    const res = await analyzeMealAction(formData);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      setConfirming(false);
      return;
    }
    setConfirming(false);
    setResult(res.data);
    refreshUsage();
  }

  function recomputeTotals(items: AnalyzedItem[]) {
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

  function startEdit(item: AnalyzedItem) {
    setEditingId(item.id);
    setEditName(item.name);
    setEditGrams(String(item.estimatedGrams));
  }

  async function saveEdit() {
    if (!result || !editingId) return;
    const grams = parseFloat(editGrams.replace(',', '.'));
    if (!editName.trim() || !grams || grams <= 0) return;

    setEditSaving(true);
    const res = await recalculateItemAction({ name: editName.trim(), grams });
    setEditSaving(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    const newItems = result.items.map((it) => (it.id === editingId ? res.item : it));
    setResult({ ...result, items: newItems, totals: recomputeTotals(newItems) });
    setEditingId(null);
    refreshUsage();
  }

  function removeItem(id: string) {
    if (!result) return;
    const newItems = result.items.filter((it) => it.id !== id);
    setResult({ ...result, items: newItems, totals: recomputeTotals(newItems) });
  }

  async function addNewItem() {
    if (!result) return;
    const grams = parseFloat(newItemGrams.replace(',', '.'));
    if (!newItemName.trim() || !grams || grams <= 0) return;

    setEditSaving(true);
    const res = await recalculateItemAction({ name: newItemName.trim(), grams });
    setEditSaving(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    const newItems = [...result.items, res.item];
    setResult({ ...result, items: newItems, totals: recomputeTotals(newItems) });
    setNewItemName('');
    setNewItemGrams('');
    setAddingItem(false);
    refreshUsage();
  }

  function startOver() {
    setResult(null);
    setError(null);
    removePhoto();
    setManualItems([]);
    setDescribedFoods([]);
    setFoodName('');
    setFoodMethod('');
    setHasDrink(null);
    setDrinkName('');
    setConfirming(false);
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <p className="mb-1 font-serif text-sm italic text-wine">Área +eStratégia</p>
      <h1 className="mb-2 font-serif text-2xl text-wine sm:text-3xl">Análise de Refeição</h1>
      {/* A introdução só aparece antes de enviar: depois ela já não ajuda. */}
      {!result && !confirming && (
        <>
          <p className="mb-1.5 max-w-[60ch] text-ink-soft">
            Para ter uma estimativa de calorias e macronutrientes de uma refeição — em casa, no restaurante,
            no delivery, em viagem ou em um evento.
          </p>
          <p className="mb-4 max-w-[60ch] text-sm text-ink-soft/70">
            Não é preciso fotografar todas as refeições — use como apoio quando for útil.
          </p>
        </>
      )}

      {usage && !usage.isAdmin && (
        <div className="mb-6 flex flex-wrap gap-2 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5">
            <Icon name="camera" size={13} className="text-green-soft" />
            {Math.max(0, usage.analysisPhoto.limit - usage.analysisPhoto.used)} de {usage.analysisPhoto.limit}{' '}
            análises por foto restantes essa semana
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5">
            <Icon name="scale" size={13} className="text-green-soft" />
            {Math.max(0, usage.analysisManual.limit - usage.analysisManual.used)} de{' '}
            {usage.analysisManual.limit} por gramas ou medidas caseiras informadas restantes essa semana
          </span>
        </div>
      )}

      {!result && !confirming && (
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="mb-2 font-serif text-lg text-green">Você sabe a quantidade do que está no prato?</h2>
            <div className="flex flex-col gap-2 sm:flex-row" role="radiogroup" aria-label="Você sabe a quantidade do que está no prato?">
              {(
                [
                  ['foto', 'camera', 'Não sei a quantidade', 'Use a foto: a análise estima as porções do prato.'],
                  ['quantidade', 'scale', 'Sei a quantidade', 'Digite em gramas ou medida caseira. Não precisa de foto.'],
                ] as const
              ).map(([valor, icone, titulo, texto]) => (
                <button
                  key={valor}
                  type="button"
                  role="radio"
                  aria-checked={modo === valor}
                  onClick={() => {
                    setModo(valor);
                    setError(null);
                  }}
                  className={`focus-ring flex flex-1 items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${
                    modo === valor ? 'border-green bg-green text-cream' : 'border-black/15 bg-white text-ink-soft hover:border-green/40'
                  }`}
                >
                  <Icon name={icone} size={19} className="mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="block text-sm font-bold">{titulo}</span>
                    <span className="mt-0.5 block text-xs opacity-85">{texto}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {usaFoto && (
            <div className="rounded-2xl border border-black/10 bg-white p-5">
              <h2 className="mb-3 flex items-center gap-2 font-serif text-lg text-green">
                <Icon name="camera" size={19} className="text-wine" />
                Analisar uma foto
              </h2>

              <div className="mb-4 flex gap-3 rounded-xl border border-green/15 bg-green/5 px-4 py-3 text-sm text-green-deep">
                <Icon name="info" size={18} className="mt-0.5 flex-shrink-0 text-green-soft" />
                <div>
                  <strong>Para a estimativa ficar mais próxima da realidade:</strong>
                  <ul className="mt-1 list-disc pl-4">
                    <li>Fotografe de cima, mostrando o prato inteiro.</li>
                    <li>Deixe um garfo ou uma colher ao lado do prato — serve de referência de tamanho.</li>
                    <li>Use boa iluminação e deixe os alimentos separados, sem sobrepor.</li>
                    <li>Se for possível, fotografe antes de começar a comer.</li>
                  </ul>
                </div>
              </div>

              {!photoPreview ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="focus-ring flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-green/30 bg-cream/60 px-2 py-2 text-sm font-semibold text-green-deep transition hover:bg-cream"
                  >
                    <Icon name="camera" size={18} />
                    Tirar foto
                  </button>
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="focus-ring flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full border border-green/30 bg-cream/60 px-2 py-2 text-sm font-semibold text-green-deep transition hover:bg-cream"
                  >
                    Escolher da galeria
                  </button>
                </div>
              ) : (
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoPreview} alt="Prévia da refeição" className="max-h-96 w-full rounded-xl object-contain" />
                  <p className="mt-3 text-sm text-ink-soft">
                    Não ficou boa? Apague e escolha outra. A foto só é analisada depois que você confirmar.
                  </p>
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="focus-ring mt-2 inline-flex min-h-11 items-center rounded-full border border-wine px-5 text-sm font-semibold text-wine"
                  >
                    Apagar foto
                  </button>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePickPhoto}
                className="hidden"
              />
              <input ref={galleryInputRef} type="file" accept="image/*" onChange={handlePickPhoto} className="hidden" />
              {photoPreview && (
                <div className="mt-5 flex flex-col gap-3 border-t border-black/10 pt-5">
                  <div>
                    <h3 className="font-serif text-base text-green">
                      O que tem no prato? <span className="text-sm text-wine">(obrigatório)</span>
                    </h3>
                    <p className="mt-1 text-sm text-ink-soft">
                      Informe cada alimento e como foi preparado. A foto será usada para estimar a quantidade de cada
                      um.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={foodName}
                      onChange={(e) => setFoodName(e.target.value)}
                      placeholder="Alimento (ex: Arroz)"
                      maxLength={60}
                      className="focus-ring flex-1 rounded-lg border border-black/15 px-3 py-2 text-sm"
                    />
                    <select
                      value={foodMethod}
                      onChange={(e) => setFoodMethod(e.target.value as PreparationMethod | '')}
                      aria-label="Método de preparo"
                      className="focus-ring rounded-lg border border-black/15 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">Preparo…</option>
                      {PREPARATION_METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={addDescribedFood}
                      disabled={!foodName.trim() || !foodMethod}
                      className="focus-ring rounded-lg bg-green px-4 py-2 text-sm font-semibold text-cream disabled:opacity-50"
                    >
                      Adicionar
                    </button>
                  </div>
                  {describedFoods.length > 0 && (
                    <ul className="flex flex-col gap-1.5">
                      {describedFoods.map((f, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between rounded-lg bg-cream/60 px-3 py-2 text-sm"
                        >
                          <span>
                            {f.name} — {f.method}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeDescribedFood(i)}
                            className="focus-ring text-xs font-semibold text-wine"
                          >
                            remover
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-2 flex flex-col gap-2 border-t border-black/10 pt-4">
                    <h3 className="font-serif text-base text-green">
                      Tem bebida na foto? <span className="text-sm text-wine">(obrigatório)</span>
                    </h3>
                    <div className="flex gap-2" role="radiogroup" aria-label="Tem bebida na foto?">
                      {(['sim', 'nao'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={hasDrink === opt}
                          onClick={() => setHasDrink(opt)}
                          className={`focus-ring rounded-full border px-5 py-2 text-sm font-semibold transition ${
                            hasDrink === opt
                              ? 'border-green bg-green text-cream'
                              : 'border-black/15 bg-white text-ink-soft hover:border-green/40'
                          }`}
                        >
                          {opt === 'sim' ? 'Sim' : 'Não'}
                        </button>
                      ))}
                    </div>
                    {hasDrink === 'sim' && (
                      <input
                        type="text"
                        value={drinkName}
                        onChange={(e) => setDrinkName(e.target.value)}
                        placeholder="Qual bebida? (ex: Suco de laranja, refrigerante, água)"
                        maxLength={60}
                        className="focus-ring rounded-lg border border-black/15 px-3 py-2 text-sm"
                      />
                    )}
                  </div>
                </div>
              )}
              <p className="mt-3 text-xs text-ink-soft/70">
                A foto é enviada a um serviço de inteligência artificial (Anthropic, fora do Brasil) só para
                gerar essa estimativa — não é compartilhada com outras finalidades. A foto não fica salva, mas o
                resultado da análise (alimentos, quantidades e calorias estimadas) fica registrado e pode ser
                visto pela sua nutricionista.
              </p>
            </div>
          )}

          {!usaFoto && (
            <div className="rounded-2xl border border-black/10 bg-white p-5">
              <h2 className="flex items-center gap-2 font-serif text-lg text-green">
                <Icon name="scale" size={19} className="text-wine" />
                Informar a quantidade
              </h2>
                <div className="mt-4 flex flex-col gap-3">
                  <p className="text-sm text-ink-soft">
                    Informe cada alimento e a quantidade e toque em +. Não sabe as gramas? Use uma medida caseira,
                    como colher de sopa rasa, concha média ou copo americano.
                  </p>
                  <div className="flex gap-2" role="radiogroup" aria-label="Tipo de quantidade">
                    {(['gramas', 'medida'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        role="radio"
                        aria-checked={manualMode === mode}
                        onClick={() => setManualMode(mode)}
                        className={`focus-ring rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                          manualMode === mode
                            ? 'border-green bg-green text-cream'
                            : 'border-black/15 bg-white text-ink-soft hover:border-green/40'
                        }`}
                      >
                        {mode === 'gramas' ? 'Em gramas' : 'Medida caseira'}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={manualName}
                      onChange={(e) => setManualName(e.target.value)}
                      placeholder="Alimento (ex: Arroz)"
                      className="focus-ring min-w-[10rem] flex-1 rounded-lg border border-black/15 px-3 py-2 text-sm"
                    />
                    {manualMode === 'gramas' ? (
                      <input
                        type="text"
                        inputMode="decimal"
                        value={manualGrams}
                        onChange={(e) => setManualGrams(e.target.value)}
                        placeholder="Gramas"
                        className="focus-ring w-24 rounded-lg border border-black/15 px-3 py-2 text-sm"
                      />
                    ) : (
                      <>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={manualQty}
                          onChange={(e) => setManualQty(e.target.value)}
                          placeholder="Qtd"
                          aria-label="Quantidade"
                          className="focus-ring w-16 rounded-lg border border-black/15 px-3 py-2 text-sm"
                        />
                        <select
                          value={manualUnit}
                          onChange={(e) => setManualUnit(e.target.value as HouseholdUnit | '')}
                          aria-label="Medida"
                          className="focus-ring rounded-lg border border-black/15 bg-white px-3 py-2 text-sm"
                        >
                          <option value="">Medida…</option>
                          {HOUSEHOLD_UNIT_GROUPS.map((g) => (
                            <optgroup key={g.label} label={g.label}>
                              {g.units.map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={addManualItem}
                      className="focus-ring rounded-lg bg-green px-4 py-2 text-sm font-semibold text-cream"
                    >
                      +
                    </button>
                  </div>
                  {manualItems.length > 0 && (
                    <ul className="flex flex-col gap-1.5">
                      {manualItems.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between rounded-lg bg-cream/60 px-3 py-2 text-sm"
                        >
                          <span>
                            {item.name} —{' '}
                            {item.grams
                              ? `${item.grams} g`
                              : item.measure
                                ? `${item.measure.qty} × ${item.measure.unit}`
                                : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeManualItem(i)}
                            className="focus-ring text-xs font-semibold text-wine"
                          >
                            remover
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
            </div>
          )}

          {error && <p className="text-sm text-wine">{error}</p>}

          <button
            type="button"
            onClick={handleReview}
            className="focus-ring rounded-full bg-wine px-6 py-3.5 text-sm font-bold text-cream transition hover:bg-wine-deep"
          >
            Revisar e continuar
          </button>
        </div>
      )}

      {!result && confirming && (
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-black/10 bg-white p-5">
            <h2 className="mb-1 font-serif text-lg text-green">Confira antes de analisar</h2>
            <p className="mb-4 text-sm text-ink-soft">
              A análise usa exatamente o que está abaixo. Se algo estiver errado, volte e corrija — assim você
              não gasta uma análise à toa.
            </p>

            {usaFoto && photoPreview && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPreview}
                  alt="Foto da refeição"
                  className="mb-4 aspect-video w-full rounded-xl object-cover"
                />
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                  No prato
                </h3>
                <ul className="mb-4 flex flex-col gap-1.5">
                  {describedFoods.map((f, i) => (
                    <li key={i} className="rounded-lg bg-cream/60 px-3 py-2 text-sm">
                      {f.name} — {f.method}
                    </li>
                  ))}
                </ul>
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">Bebida</h3>
                <p className="mb-4 rounded-lg bg-cream/60 px-3 py-2 text-sm">
                  {hasDrink === 'sim' ? drinkName : 'Sem bebida na foto'}
                </p>
              </>
            )}

            {!usaFoto && manualItems.length > 0 && (
              <>
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                  Quantidades informadas por você
                </h3>
                <ul className="flex flex-col gap-1.5">
                  {manualItems.map((item, i) => (
                    <li key={i} className="rounded-lg bg-cream/60 px-3 py-2 text-sm">
                      {item.name} —{' '}
                      {item.grams
                        ? `${item.grams} g`
                        : item.measure
                          ? `${item.measure.qty} × ${item.measure.unit}`
                          : ''}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          {error && <p className="text-sm text-wine">{error}</p>}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={loading}
              className="focus-ring rounded-full border border-black/15 px-6 py-3.5 text-sm font-semibold text-ink-soft hover:border-green/40 hover:text-green disabled:opacity-60"
            >
              Voltar e corrigir
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading}
              className="focus-ring flex-1 rounded-full bg-wine px-6 py-3.5 text-sm font-bold text-cream transition hover:bg-wine-deep disabled:opacity-60"
            >
              {loading ? 'Analisando...' : 'Confirmar e analisar'}
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            {result.items.map((item) => (
              <div key={item.id} className="rounded-2xl border border-black/10 bg-white p-5">
                {editingId === item.id ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="focus-ring flex-1 rounded-lg border border-black/15 px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        inputMode="decimal"
                        value={editGrams}
                        onChange={(e) => setEditGrams(e.target.value)}
                        className="focus-ring w-24 rounded-lg border border-black/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={saveEdit}
                        disabled={editSaving}
                        className="focus-ring rounded-lg bg-green px-4 py-2 text-xs font-bold text-cream disabled:opacity-60"
                      >
                        {editSaving ? 'Calculando...' : 'Salvar'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="focus-ring rounded-lg border border-black/15 px-4 py-2 text-xs font-semibold text-ink-soft"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-serif text-lg text-ink">
                          {item.name}
                          {item.state && <span className="text-ink-soft"> ({item.state})</span>}
                        </h3>
                        <p className="text-xs text-ink-soft/70">
                          {item.estimatedGrams} g · {item.gramsSource === 'foto' ? 'estimado pela foto' : 'informado por você'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="focus-ring text-xs font-semibold text-green-deep"
                        >
                          corrigir
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="focus-ring text-xs font-semibold text-wine"
                        >
                          remover
                        </button>
                      </div>
                    </div>

                    <div className="mb-3 grid grid-cols-4 gap-2 rounded-xl border border-black/10 bg-cream/60 py-2.5 text-center">
                      <div>
                        <div className="font-serif text-base text-green">{Math.round(item.kcal)}</div>
                        <div className="text-[9.5px] uppercase tracking-wide text-ink-soft/70">kcal</div>
                      </div>
                      <div>
                        <div className="font-serif text-base text-green">{round1(item.proteinG)}g</div>
                        <div className="text-[9.5px] uppercase tracking-wide text-ink-soft/70">proteína</div>
                      </div>
                      <div>
                        <div className="font-serif text-base text-green">{round1(item.carbsG)}g</div>
                        <div className="text-[9.5px] uppercase tracking-wide text-ink-soft/70">carbo</div>
                      </div>
                      <div>
                        <div className="font-serif text-base text-green">{round1(item.fatG)}g</div>
                        <div className="text-[9.5px] uppercase tracking-wide text-ink-soft/70">gordura</div>
                      </div>
                    </div>

                    {item.kcalMin !== undefined &&
                      item.kcalMax !== undefined &&
                      (Math.round(item.kcalMin) !== Math.round(item.kcal) ||
                        Math.round(item.kcalMax) !== Math.round(item.kcal) ||
                        (item.marginReasons?.length ?? 0) > 0) && (
                        <div className="mb-3 rounded-xl bg-taupe-soft/50 px-3.5 py-2.5 text-xs text-ink-soft">
                          <p>
                            <strong className="text-ink">Margem de erro:</strong>{' '}
                            {item.gramsMin !== undefined &&
                              item.gramsMax !== undefined &&
                              Math.round(item.gramsMin) !== Math.round(item.gramsMax) &&
                              `${Math.round(item.gramsMin)}–${Math.round(item.gramsMax)} g · `}
                            {Math.round(item.kcalMin)}–{Math.round(item.kcalMax)} kcal
                          </p>
                          {(item.marginReasons?.length ?? 0) > 0 && (
                            <details className="mt-1.5">
                              <summary className="focus-ring cursor-pointer font-semibold text-green-deep">
                                Por que há margem de erro?
                              </summary>
                              <ul className="mt-1.5 list-disc pl-4">
                                {item.marginReasons!.map((r, i) => (
                                  <li key={i}>{r}</li>
                                ))}
                              </ul>
                            </details>
                          )}
                        </div>
                      )}

                    <div className="flex flex-wrap gap-1.5">
                      <ConfidenceBadge level={item.confidenceIdentification} label="identificação" />
                      <ConfidenceBadge level={item.confidenceWeight} label="peso" />
                    </div>
                    {item.notes && <p className="mt-2 text-xs text-ink-soft">{item.notes}</p>}
                  </>
                )}
              </div>
            ))}

            {addingItem ? (
              <div className="rounded-2xl border border-dashed border-black/15 bg-white p-5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Alimento"
                    className="focus-ring flex-1 rounded-lg border border-black/15 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    value={newItemGrams}
                    onChange={(e) => setNewItemGrams(e.target.value)}
                    placeholder="Gramas"
                    className="focus-ring w-24 rounded-lg border border-black/15 px-3 py-2 text-sm"
                  />
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={addNewItem}
                    disabled={editSaving}
                    className="focus-ring rounded-lg bg-green px-4 py-2 text-xs font-bold text-cream disabled:opacity-60"
                  >
                    {editSaving ? 'Calculando...' : 'Adicionar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingItem(false)}
                    className="focus-ring rounded-lg border border-black/15 px-4 py-2 text-xs font-semibold text-ink-soft"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAddingItem(true)}
                className="focus-ring rounded-2xl border border-dashed border-black/15 py-3 text-sm font-semibold text-ink-soft hover:border-green/40 hover:text-green"
              >
                + Adicionar alimento que não foi identificado
              </button>
            )}
          </div>

          {error && <p className="text-sm text-wine">{error}</p>}

          <div className="rounded-2xl bg-green px-5 py-5 text-cream">
            <h3 className="font-serif text-lg">Total da refeição</h3>
            {result.totals.kcalMin !== undefined && result.totals.kcalMax !== undefined && (
              <p className="mb-3 text-xs opacity-80">
                Faixa provável: {Math.round(result.totals.kcalMin)}–{Math.round(result.totals.kcalMax)} kcal
                (soma da margem de erro de cada alimento)
              </p>
            )}
            {(result.totals.kcalMin === undefined || result.totals.kcalMax === undefined) && (
              <div className="mb-3" />
            )}
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <div className="font-serif text-xl">{Math.round(result.totals.kcal)}</div>
                <div className="text-[10px] uppercase tracking-wide opacity-75">kcal</div>
              </div>
              <div>
                <div className="font-serif text-xl">{round1(result.totals.proteinG)}g</div>
                <div className="text-[10px] uppercase tracking-wide opacity-75">proteína</div>
              </div>
              <div>
                <div className="font-serif text-xl">{round1(result.totals.carbsG)}g</div>
                <div className="text-[10px] uppercase tracking-wide opacity-75">carbo</div>
              </div>
              <div>
                <div className="font-serif text-xl">{round1(result.totals.fatG)}g</div>
                <div className="text-[10px] uppercase tracking-wide opacity-75">gordura</div>
              </div>
            </div>
          </div>

          {result.uncertainNotes.length > 0 && (
            <div className="flex gap-3 rounded-xl border border-wine/15 bg-wine/5 px-5 py-4 text-sm text-wine-deep">
              <Icon name="alertCircle" size={18} className="mt-0.5 flex-shrink-0 text-wine" />
              <div>
                <strong>Pontos de atenção:</strong>
                <ul className="mt-1 list-disc pl-4">
                  {result.uncertainNotes.map((note, i) => (
                    <li key={i}>{note}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="flex gap-3 rounded-xl border border-green/15 bg-green/5 px-5 py-4 text-sm text-green-deep">
            <Icon name="info" size={18} className="mt-0.5 flex-shrink-0 text-green-soft" />
            <div>{result.disclaimer}</div>
          </div>

          <button
            type="button"
            onClick={startOver}
            className="focus-ring self-start rounded-full border border-black/15 px-5 py-2.5 text-sm font-semibold text-ink-soft hover:border-green/40 hover:text-green"
          >
            Analisar outra refeição
          </button>
        </div>
      )}
    </main>
  );
}
