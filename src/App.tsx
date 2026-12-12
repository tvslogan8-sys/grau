import { useEffect, useMemo, useState } from 'react';
import { CalculatorControls } from './components/CalculatorControls';
import { CableRadiusView } from './components/CableRadiusView';
import { ReferenceTablesView } from './components/ReferenceTablesView';
import { ResultsAndSteps } from './components/ResultsAndSteps';
import { SiteListView } from './components/SiteListView';
import { TechnicalDiagram } from './components/TechnicalDiagram';
import {
  CASE_META,
  CaseId,
  CotoveloPlanoInput,
  DeslocamentoPlanoInput,
  NavSection,
  ReducaoInput,
  SaltoObstaculosInput,
  SiteCutItem,
  SubidaDescidaInput,
  TeeCruzInput,
  calcularCotoveloPlano,
  calcularDeslocamentoPlano,
  calcularReducao,
  calcularSaltoObstaculos,
  calcularSubidaDescida,
  calcularTeeCruz,
  formatMm,
  formatNum,
} from './lib/cableTrayMath';
import { CheckCircle2 } from 'lucide-react';

const STORAGE_KEY = 'tracocalha_site_list_v1';

export default function App() {
  const [nav, setNav] = useState<NavSection>('calculadoras');
  const [activeCase, setActiveCase] = useState<CaseId>('subida_descida');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [trechoLabel, setTrechoLabel] = useState('');

  // Inputs para cada caso (com exemplos exatos do guia)
  const [subidaInput, setSubidaInput] = useState<SubidaDescidaInput>({
    direcao: 'subida',
    alturaAba: 50,
    anguloTotal: 45,
    numeroDobras: 1,
    espacamentoS: 200,
  });

  const [cotoveloInput, setCotoveloInput] = useState<CotoveloPlanoInput>({
    larguraFundo: 200,
    alturaAba: 50,
    anguloTotal: 90,
    numeroDobras: 2,
    espacamentoS: 300,
  });

  const [deslocamentoInput, setDeslocamentoInput] = useState<DeslocamentoPlanoInput>({
    larguraFundo: 200,
    alturaAba: 50,
    deslocamentoD: 300,
    angulo: 45,
  });

  const [saltoInput, setSaltoInput] = useState<SaltoObstaculosInput>({
    alturaH: 200,
    patamarP: 300,
    alturaAba: 50,
    angulo: 45,
  });

  const [reducaoInput, setReducaoInput] = useState<ReducaoInput>({
    tipo: 'centrada',
    larguraMaior: 200,
    larguraMenor: 100,
    alturaAba: 50,
    encaixeC: 100,
    angulo: 45,
  });

  const [teeInput, setTeeInput] = useState<TeeCruzInput>({
    variante: 'tee',
    larguraFundo: 200,
    alturaAba: 50,
  });

  // Resultados calculados em tempo real
  const subidaResult = useMemo(() => calcularSubidaDescida(subidaInput), [subidaInput]);
  const cotoveloResult = useMemo(() => calcularCotoveloPlano(cotoveloInput), [cotoveloInput]);
  const deslocamentoResult = useMemo(
    () => calcularDeslocamentoPlano(deslocamentoInput),
    [deslocamentoInput]
  );
  const saltoResult = useMemo(() => calcularSaltoObstaculos(saltoInput), [saltoInput]);
  const reducaoResult = useMemo(() => calcularReducao(reducaoInput), [reducaoInput]);
  const teeResult = useMemo(() => calcularTeeCruz(teeInput), [teeInput]);

  // Lista da obra persistida no navegador
  const [siteItems, setSiteItems] = useState<SiteCutItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignora erro de leitura
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(siteItems));
    } catch {
      // ignora erro de gravação
    }
  }, [siteItems]);

  const showToast = (msg: string) => {
    setSavedBanner(msg);
    window.setTimeout(() => {
      setSavedBanner((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleAddCurrentToSiteList = () => {
    let dimensaoPrincipal = '';
    let angulo = '';
    let cotasPrincipais = '';
    let observacoes = '';

    if (activeCase === 'subida_descida') {
      const r = subidaResult;
      dimensaoPrincipal = `h = ${formatNum(r.alturaAba)} mm`;
      angulo = r.numeroDobras > 1 ? `${formatNum(r.anguloTotal)}° (${r.numeroDobras}×${formatNum(r.anguloPorDobra)}°)` : `${formatNum(r.anguloTotal)}°`;
      cotasPrincipais =
        r.direcao === 'subida'
          ? `V = ${formatMm(r.larguraV)} mm (${formatMm(r.meioV)} cada lado)`
          : `Corte reto · abertura ${formatMm(r.aberturaTopo)} mm`;
      observacoes =
        r.direcao === 'subida'
          ? 'Tala por aba · controle ' + formatNum(r.controleEsquadro) + '°'
          : 'Fechar lacuna com tala + trança de aterramento';
    } else if (activeCase === 'cotovelo_plano') {
      const r = cotoveloResult;
      dimensaoPrincipal = `l = ${formatNum(r.larguraFundo)} mm`;
      angulo = r.numeroDobras > 1 ? `${formatNum(r.anguloTotal)}° (${r.numeroDobras}×${formatNum(r.anguloPorDobra)}°)` : `${formatNum(r.anguloTotal)}°`;
      cotasPrincipais = `B = ${formatMm(r.larguraB)} mm (${formatMm(r.meioB)} cada lado)${r.numeroDobras > 1 ? ` · S = ${formatNum(r.espacamentoS)} mm` : ''}`;
      observacoes = 'Aba externa inteira · tala em ângulo + parafuso na sobreposição';
    } else if (activeCase === 'deslocamento_plano') {
      const r = deslocamentoResult;
      dimensaoPrincipal = `l = ${formatNum(r.larguraFundo)} · D = ${formatNum(r.deslocamentoD)} mm`;
      angulo = `${formatNum(r.angulo)}°`;
      cotasPrincipais = `Δ = ${formatMm(r.deltaEntreMarcas)} mm · E = ${formatMm(r.recuoE)} mm · B = ${formatMm(r.larguraB)} mm`;
      observacoes = 'Marca 1 na aba oposta ao obstáculo; Marca 2 no lado do obstáculo';
    } else if (activeCase === 'salto_obstaculos') {
      const r = saltoResult;
      dimensaoPrincipal = `H = ${formatNum(r.alturaH)} · P = ${formatNum(r.patamarP)} mm`;
      angulo = `${formatNum(r.angulo)}°`;
      cotasPrincipais = `0 · ${formatMm(r.cotaDobra2)} · ${formatMm(r.cotaDobra3)} · ${formatMm(r.cotaDobra4)} mm (V=${formatMm(r.larguraV)})`;
      observacoes = `Ocupação solo: ${formatMm(r.ocupacaoSoloTotal)} mm · Lacuna 2/3: ${formatMm(r.aberturaTopo)} mm`;
    } else if (activeCase === 'reducao') {
      const r = reducaoResult;
      dimensaoPrincipal = `${formatNum(r.larguraMaior)} → ${formatNum(r.larguraMenor)} mm (${r.tipo})`;
      angulo = `${formatNum(r.angulo)}°`;
      cotasPrincipais = `A = ${formatMm(r.marcoA)} · c = ${formatNum(r.encaixeC)} · viés = ${formatMm(r.fimDoVies)} mm (d=${formatMm(r.recuoD)})`;
      observacoes = 'Encaixe da menor em c com entrada do cabo por cima';
    } else if (activeCase === 'tee_cruz') {
      const r = teeResult;
      dimensaoPrincipal = `l = ${formatNum(r.larguraFundo)} mm`;
      angulo = '45° (reforço)';
      cotasPrincipais = `Principal: 3×l=${formatNum(r.asaRemovidaPrincipal)} · Dobra=${formatMm(r.dobraAtiva)} · Ref=${formatMm(r.reforcoGousset)} · e=${formatMm(r.orelhaE)} mm`;
      observacoes = `Cobrir ${r.numeroFuros} furo(s) de ${formatMm(r.larguraFuro)} × ${r.profundidadeCobertura} mm`;
    }

    const labelFinal =
      trechoLabel.trim() || `${CASE_META[activeCase].tituloCurto} #${siteItems.length + 1}`;

    const newItem: SiteCutItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      local: labelFinal,
      caso: activeCase,
      casoLabel: CASE_META[activeCase].tituloCurto,
      dimensaoPrincipal,
      angulo,
      cotasPrincipais,
      observacoes,
      concluido: false,
      criadoEm: new Date().toISOString(),
    };

    setSiteItems((prev) => [newItem, ...prev]);
    setTrechoLabel('');
    showToast(`"${labelFinal}" adicionado à Lista da Obra.`);
  };

  const handleApplyPresetFromTable = (targetCase: CaseId, payload: Record<string, unknown>) => {
    if (targetCase === 'subida_descida') {
      setSubidaInput((prev) => ({ ...prev, ...payload }));
    } else if (targetCase === 'cotovelo_plano') {
      setCotoveloInput((prev) => ({ ...prev, ...payload }));
    } else if (targetCase === 'deslocamento_plano') {
      setDeslocamentoInput((prev) => ({ ...prev, ...payload }));
    } else if (targetCase === 'salto_obstaculos') {
      setSaltoInput((prev) => ({ ...prev, ...payload }));
    } else if (targetCase === 'reducao') {
      setReducaoInput((prev) => ({ ...prev, ...payload }));
    } else if (targetCase === 'tee_cruz') {
      setTeeInput((prev) => ({ ...prev, ...payload }));
    }
    setActiveCase(targetCase);
    setNav('calculadoras');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: exatamente 3 zonas separadas por gap-8 */}
      <header className="bg-white border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zona 1: Brand wordmark em 1 linha */}
          <button
            type="button"
            onClick={() => setNav('calculadoras')}
            className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0 cursor-pointer"
          >
            TraçoCalha
          </button>

          {/* Zona 2: 4 links de navegação em 1 linha */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'calculadoras', label: 'Calculadoras' },
                { id: 'tabelas', label: 'Tabelas Rápidas' },
                { id: 'raio_cabo', label: 'Raio do Cabo' },
                { id: 'lista_obra', label: `Lista da Obra (${siteItems.length})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setNav(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  nav === item.id
                    ? 'text-slate-900 border-amber-500 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zona 3: 1 ação primária */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                if (nav === 'lista_obra') {
                  window.print();
                } else if (nav === 'calculadoras') {
                  handleAddCurrentToSiteList();
                } else {
                  setNav('calculadoras');
                }
              }}
              className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {nav === 'lista_obra'
                ? 'Imprimir Ficha'
                : nav === 'calculadoras'
                ? 'Salvar na Obra'
                : 'Abrir Calculadora'}
            </button>
          </div>
        </div>

        {/* Navegação mobile compacta */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
          {(
            [
              { id: 'calculadoras', label: 'Calculadoras' },
              { id: 'tabelas', label: 'Tabelas' },
              { id: 'raio_cabo', label: 'Raio do Cabo' },
              { id: 'lista_obra', label: `Lista (${siteItems.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setNav(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                nav === item.id ? 'text-slate-900 font-semibold underline decoration-amber-500 decoration-2 underline-offset-4' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Banner de confirmação discreto */}
      {savedBanner && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 no-print">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-xs font-medium text-emerald-900">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              {savedBanner}
            </span>
            <button
              type="button"
              onClick={() => setNav('lista_obra')}
              className="font-semibold underline hover:text-emerald-950 cursor-pointer whitespace-nowrap"
            >
              Ver Lista da Obra
            </button>
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {nav === 'calculadoras' && (
          <div className="space-y-6">
            {/* Título do caso ativo + metadados limpos */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                  <span>Cortes e dobras em chapa metálica</span>
                  <span aria-hidden="true">·</span>
                  <span>Dimensões em milímetros</span>
                  <span aria-hidden="true">·</span>
                  <span>{CASE_META[activeCase].paginasGuia}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                  {CASE_META[activeCase].titulo}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  {CASE_META[activeCase].subtitulo}
                </p>
              </div>

              {/* Campo opcional para nomear o trecho antes de salvar */}
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="text"
                  value={trechoLabel}
                  onChange={(e) => setTrechoLabel(e.target.value)}
                  placeholder="Nome do trecho (opcional)"
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md w-52 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              </div>
            </div>

            {/* Seletor de casos (6 abas em 1 linha) */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-200/75 rounded-lg overflow-x-auto">
              {(Object.keys(CASE_META) as CaseId[]).map((cid) => {
                const isSelected = activeCase === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setActiveCase(cid)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {CASE_META[cid].tituloCurto}
                  </button>
                );
              })}
            </div>

            {/* Console Assimétrico: Parâmetros à esquerda + Diagrama e Resultados à direita */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4">
                <CalculatorControls
                  activeCase={activeCase}
                  subidaInput={subidaInput}
                  setSubidaInput={setSubidaInput}
                  cotoveloInput={cotoveloInput}
                  setCotoveloInput={setCotoveloInput}
                  deslocamentoInput={deslocamentoInput}
                  setDeslocamentoInput={setDeslocamentoInput}
                  saltoInput={saltoInput}
                  setSaltoInput={setSaltoInput}
                  reducaoInput={reducaoInput}
                  setReducaoInput={setReducaoInput}
                  teeInput={teeInput}
                  setTeeInput={setTeeInput}
                  onAddToSiteList={handleAddCurrentToSiteList}
                />
              </div>

              <div className="lg:col-span-8 space-y-5">
                <TechnicalDiagram
                  activeCase={activeCase}
                  subidaDescida={subidaResult}
                  cotoveloPlano={cotoveloResult}
                  deslocamentoPlano={deslocamentoResult}
                  saltoObstaculos={saltoResult}
                  reducao={reducaoResult}
                  teeCruz={teeResult}
                />

                <ResultsAndSteps
                  activeCase={activeCase}
                  subidaDescida={subidaResult}
                  cotoveloPlano={cotoveloResult}
                  deslocamentoPlano={deslocamentoResult}
                  saltoObstaculos={saltoResult}
                  reducao={reducaoResult}
                  teeCruz={teeResult}
                  onOpenCableRadius={() => setNav('raio_cabo')}
                />
              </div>
            </div>
          </div>
        )}

        {nav === 'tabelas' && (
          <ReferenceTablesView onApplyPreset={handleApplyPresetFromTable} />
        )}

        {nav === 'raio_cabo' && <CableRadiusView />}

        {nav === 'lista_obra' && (
          <SiteListView
            items={siteItems}
            onToggleDone={(id) =>
              setSiteItems((prev) =>
                prev.map((it) => (it.id === id ? { ...it, concluido: !it.concluido } : it))
              )
            }
            onDelete={(id) => setSiteItems((prev) => prev.filter((it) => it.id !== id))}
            onClearAll={() => setSiteItems([])}
            onAddManual={(item) =>
              setSiteItems((prev) => [
                {
                  ...item,
                  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                  criadoEm: new Date().toISOString(),
                },
                ...prev,
              ])
            }
            onGoToCalculator={(caso) => {
              setActiveCase(caso);
              setNav('calculadoras');
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 sm:px-6 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>TraçoCalha — Cálculos geométricos para cortes e dobras em eletrocalhas de chapa metálica</span>
          <span>Sempre valide em um pedaço de teste e siga as normas de aterramento e fixação do fabricante.</span>
        </div>
      </footer>
    </div>
  );
}
