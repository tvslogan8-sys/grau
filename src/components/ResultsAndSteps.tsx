import React from 'react';
import {
  CaseId,
  CotoveloPlanoResult,
  DeslocamentoPlanoResult,
  ReducaoResult,
  SaltoObstaculosResult,
  SubidaDescidaResult,
  TeeCruzResult,
  formatCoef,
  formatMm,
  formatNum,
} from '../lib/cableTrayMath';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface MetricItem {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
  highlight?: boolean;
}

interface ResultsAndStepsProps {
  activeCase: CaseId;
  subidaDescida: SubidaDescidaResult;
  cotoveloPlano: CotoveloPlanoResult;
  deslocamentoPlano: DeslocamentoPlanoResult;
  saltoObstaculos: SaltoObstaculosResult;
  reducao: ReducaoResult;
  teeCruz: TeeCruzResult;
  onOpenCableRadius?: () => void;
}

export const ResultsAndSteps: React.FC<ResultsAndStepsProps> = ({
  activeCase,
  subidaDescida,
  cotoveloPlano,
  deslocamentoPlano,
  saltoObstaculos,
  reducao,
  teeCruz,
  onOpenCableRadius,
}) => {
  let metrics: MetricItem[] = [];
  let formulaLine = '';
  let steps: string[] = [];
  let warningText: string | null = null;

  if (activeCase === 'subida_descida') {
    const r = subidaDescida;
    const isSubida = r.direcao === 'subida';
    formulaLine = isSubida
      ? `V = 2 × h × tan(α/2) = 2 × ${formatNum(r.alturaAba)} × ${formatCoef(r.coefEntalhe / 2)}`
      : `Abertura = 2 × h × sen(α/2) = 2 × ${formatNum(r.alturaAba)} × ${formatCoef(r.coefAbertura / 2)}`;

    metrics = isSubida
      ? [
          {
            label: 'Entalhe V por dobra',
            value: formatMm(r.larguraV),
            unit: 'mm',
            sub: `Coef. 2×tan(α/2): ${formatCoef(r.coefEntalhe)}`,
            highlight: true,
          },
          {
            label: 'Metade (V ÷ 2) p/ cada lado',
            value: formatMm(r.meioV),
            unit: 'mm',
            sub: 'A partir da linha de dobra',
          },
          {
            label: 'Ângulo por dobra (α)',
            value: `${formatNum(r.anguloPorDobra)}°`,
            sub: `${r.numeroDobras}× · Controle esquadro: ${formatNum(r.controleEsquadro)}°`,
          },
          {
            label: r.raioCurvaturaEstimado !== null ? 'Raio estimado na curva' : 'Profundidade do corte V',
            value: r.raioCurvaturaEstimado !== null ? formatMm(r.raioCurvaturaEstimado) : formatNum(r.alturaAba),
            unit: 'mm',
            sub:
              r.raioCurvaturaEstimado !== null
                ? `Com S = ${formatNum(r.espacamentoS)} mm`
                : 'Até a base da aba (sem cortar fundo)',
          },
        ]
      : [
          {
            label: 'Abertura no topo da aba',
            value: formatMm(r.aberturaTopo),
            unit: 'mm',
            sub: `Coef. 2×sen(α/2): ${formatCoef(r.coefAbertura)}`,
            highlight: true,
          },
          {
            label: 'Corte na aba',
            value: formatNum(r.alturaAba),
            unit: 'mm',
            sub: '1 corte reto por aba até a base',
          },
          {
            label: 'Ângulo por dobra (α)',
            value: `${formatNum(r.anguloPorDobra)}°`,
            sub: `${r.numeroDobras}× · Controle esquadro: ${formatNum(r.controleEsquadro)}°`,
          },
          {
            label: 'Fechamento obrigatório',
            value: 'Tala + aterramento',
            sub: `Preencher lacuna de ${formatMm(r.aberturaTopo)} mm`,
          },
        ];

    steps = isSubida
      ? [
          `Trace a(s) ${r.numeroDobras} linha(s) de dobra no fundo com esquadro${r.numeroDobras > 1 && r.espacamentoS > 0 ? ` (espaçadas de S = ${formatNum(r.espacamentoS)} mm)` : ''} e transfira para a base das duas abas.`,
          `No topo de cada aba, marque ${formatMm(r.meioV)} mm (V ÷ 2) para cada lado da linha de dobra, totalizando V = ${formatMm(r.larguraV)} mm.`,
          `Ligue essas duas marcas do topo até o ponto da linha de dobra na base da aba (profundidade ${formatNum(r.alturaAba)} mm).`,
          `Corte os triângulos em V com a esmerilhadeira sem cortar o fundo. Remova rebarbas e aplique galvanização a frio.`,
          `Dobre o fundo ao longo da linha até fechar o V. Confira o ângulo entre segmentos com esquadro: ${formatNum(r.controleEsquadro)}° (180° − ${formatNum(r.anguloPorDobra)}°).`,
          `Fixe uma tala por aba em cada dobra, sempre com as cabeças dos parafusos voltadas para o lado interno dos cabos.`,
        ]
      : [
          `Trace a(s) ${r.numeroDobras} linha(s) de dobra no fundo em ângulo reto${r.numeroDobras > 1 && r.espacamentoS > 0 ? ` (espaçadas de S = ${formatNum(r.espacamentoS)} mm)` : ''} e transfira verticalmente pelas duas abas.`,
          `Faça um corte reto único em cada aba, de cima até a base (${formatNum(r.alturaAba)} mm), exatamente sobre a linha de dobra, sem cortar o fundo.`,
          `Dobre o fundo para baixo abrindo as abas. Confira o ângulo de ${formatNum(r.controleEsquadro)}° entre os segmentos.`,
          `As abas abrirão uma lacuna de ${formatMm(r.aberturaTopo)} mm no topo. Feche cada espaço com uma tala ou chapa metálica aparafusada (cabeças para dentro).`,
          `Se não houver tala metálica contínua nos dois lados, instale obrigatoriamente uma malha/trança de aterramento ligando os trechos.`,
        ];
  } else if (activeCase === 'cotovelo_plano') {
    const r = cotoveloPlano;
    formulaLine = `B = 2 × l × tan(α/2) = 2 × ${formatNum(r.larguraFundo)} × ${formatCoef(r.coefEntalhe / 2)}`;
    metrics = [
      {
        label: 'Recorte B na aba interna',
        value: formatMm(r.larguraB),
        unit: 'mm',
        sub: `Coef. 2×tan(α/2): ${formatCoef(r.coefEntalhe)}`,
        highlight: true,
      },
      {
        label: 'Metade (B ÷ 2) p/ cada lado',
        value: formatMm(r.meioB),
        unit: 'mm',
        sub: 'Por marcação de dobra',
      },
      {
        label: 'Ângulo por dobra (α)',
        value: `${formatNum(r.anguloPorDobra)}°`,
        sub: `${r.numeroDobras}× · Controle esquadro: ${formatNum(r.controleEsquadro)}°`,
      },
      {
        label: r.raioInternoEstimado !== null ? 'Raio interno estimado' : 'Aba externa',
        value: r.raioInternoEstimado !== null ? formatMm(r.raioInternoEstimado) : 'Inteira',
        unit: r.raioInternoEstimado !== null ? 'mm' : undefined,
        sub:
          r.raioInternoEstimado !== null
            ? `No eixo: ${formatMm(r.raioEixoEstimado ?? 0)} mm (S = ${formatNum(r.espacamentoS)} mm)`
            : 'Entalhe apenas na borda dobrada',
      },
    ];

    steps = [
      `Identifique o lado interno da curva: é essa aba que será recortada; a aba externa permanece inteira.`,
      `Marque os pontos de referência na base da aba externa${r.numeroDobras > 1 ? ` espaçados de S = ${formatNum(r.espacamentoS)} mm` : ''} e trace linhas em ângulo reto cruzando o fundo com o esquadro.`,
      `Na aba interna, remova uma largura B = ${formatMm(r.larguraB)} mm por dobra, marcando ${formatMm(r.meioB)} mm (B ÷ 2) para cada lado da linha de dobra.`,
      `Corte o fundo em linha reta contínua ao longo da marca de dobra até encostar na base da aba externa.`,
      `Na aba externa, faça apenas um pequeno entalhe na borda dobrada superior (borda de segurança) alinhado com a marca.`,
      `Dobre no plano: as partes do fundo se sobrepõem. Coloque a entrada do cabo por cima para não enroscar na borda ao puxar e fixe com parafuso na sobreposição.`,
      `Feche as abas internas com tala dobrada em ângulo (cabeças para o lado do cabo) e verifique a continuidade do aterramento.`,
    ];
  } else if (activeCase === 'deslocamento_plano') {
    const r = deslocamentoPlano;
    formulaLine = `Δ = D ÷ sen(α) + l × tan(α/2) = ${formatNum(r.deslocamentoD)} × ${formatCoef(r.coefRampa)} + ${formatNum(r.larguraFundo)} × ${formatCoef(r.coefMeioEntalhe)}`;
    metrics = [
      {
        label: 'Distância Δ entre marcas',
        value: formatMm(r.deltaEntreMarcas),
        unit: 'mm',
        sub: 'Medida na calha ainda reta',
        highlight: true,
      },
      {
        label: 'Recuo mínimo E (obstáculo)',
        value: formatMm(r.recuoE),
        unit: 'mm',
        sub: `D ÷ tan(${formatNum(r.angulo)}°) · Independe de l`,
      },
      {
        label: 'Recorte B em cada marca',
        value: formatMm(r.larguraB),
        unit: 'mm',
        sub: `${formatMm(r.meioB)} mm para cada lado da marca`,
      },
      {
        label: 'Ângulo das duas dobras',
        value: `${formatNum(r.angulo)}°`,
        sub: `Controle esquadro: ${formatNum(r.controleEsquadro)}°`,
      },
    ];

    steps = [
      `Posicione o Marcador 1 na base da aba do lado do obstáculo, a uma distância mínima E = ${formatMm(r.recuoE)} mm antes do obstáculo (já considerando a folga).`,
      `A partir do Marcador 1, meça Δ = ${formatMm(r.deltaEntreMarcas)} mm ao longo da calha ainda reta para definir o Marcador 2 na aba oposta. Trace ambas as linhas em ângulo reto.`,
      `No Marcador 1, remova B = ${formatMm(r.larguraB)} mm (${formatMm(r.meioB)} mm cada lado) na aba OPOSTA ao obstáculo.`,
      `No Marcador 2, remova B = ${formatMm(r.larguraB)} mm (${formatMm(r.meioB)} mm cada lado) na aba do LADO do obstáculo.`,
      `Em ambas as marcas, corte o fundo em linha reta até a base da aba que fica inteira e entalhe a borda de segurança dessa aba.`,
      `Dobre ${formatNum(r.angulo)}° no Marcador 1 e depois ${formatNum(r.angulo)}° no sentido oposto no Marcador 2. O trecho retoma paralelo deslocado de D = ${formatNum(r.deslocamentoD)} mm.`,
    ];
  } else if (activeCase === 'salto_obstaculos') {
    const r = saltoObstaculos;
    formulaLine = `L = H ÷ sen(α) = ${formatNum(r.alturaH)} × ${formatCoef(r.coefRampa)} · Recuo E = H ÷ tan(α)`;
    metrics = [
      {
        label: 'Comprimento da rampa (L)',
        value: formatMm(r.rampaL),
        unit: 'mm',
        sub: `Recuo no solo E = ${formatMm(r.recuoSoloE)} mm`,
        highlight: true,
      },
      {
        label: 'Cotas das 4 dobras no fundo',
        value: `0 · ${formatMm(r.cotaDobra2)} · ${formatMm(r.cotaDobra3)} · ${formatMm(r.cotaDobra4)}`,
        unit: 'mm',
        sub: 'Medidas a partir da dobra 1',
      },
      {
        label: 'Ocupação total no solo',
        value: formatMm(r.ocupacaoSoloTotal),
        unit: 'mm',
        sub: `2 × E + P (${formatNum(r.patamarP)} mm)`,
      },
      {
        label: 'Entalhe V (dobras 1 e 4)',
        value: formatMm(r.larguraV),
        unit: 'mm',
        sub: `V÷2 = ${formatMm(r.meioV)} mm · Lacuna 2 e 3: ${formatMm(r.aberturaTopo)} mm`,
      },
    ];

    steps = [
      `Confirme H = ${formatNum(r.alturaH)} mm (altura do obstáculo + folga) e patamar P = ${formatNum(r.patamarP)} mm.`,
      `A partir da Dobra 1 (origem 0 mm), trace as 4 linhas de dobra em ângulo reto no fundo: 0 mm | ${formatMm(r.cotaDobra2)} mm | ${formatMm(r.cotaDobra3)} mm | ${formatMm(r.cotaDobra4)} mm.`,
      `Nas Dobras 1 e 4 (abas fecham): recorte um V de largura ${formatMm(r.larguraV)} mm (${formatMm(r.meioV)} mm de cada lado) nas duas abas, sem cortar o fundo.`,
      `Nas Dobras 2 e 3 (abas abrem): faça um corte reto único até a base nas duas abas (abrirão uma lacuna de ${formatMm(r.aberturaTopo)} mm no topo).`,
      `Dobre em sequência de 1 a 4 conferindo ${formatNum(r.controleEsquadro)}° entre os trechos. O conjunto ocupará ${formatMm(r.ocupacaoSoloTotal)} mm no plano horizontal.`,
      `Posicione o salto sobre o obstáculo antes da fixação final, feche as abas com talas (inclusive cobrindo as lacunas 2 e 3) e garanta a continuidade elétrica de aterramento.`,
    ];
  } else if (activeCase === 'reducao') {
    const r = reducao;
    if (!r.valido) {
      warningText = 'A largura maior deve ser estritamente maior que a largura menor para realizar a redução.';
    }
    formulaLine = `Asa inclinada = d ÷ sen(α) = ${formatMm(r.recuoD)} ÷ sen(${formatNum(r.angulo)}°) · Marco A = c + d ÷ sen(α)`;
    metrics = [
      {
        label: 'Marco A (1ª dobra na aba)',
        value: formatMm(r.marcoA),
        unit: 'mm',
        sub: 'Medido a partir da extremidade',
        highlight: true,
      },
      {
        label: 'Fim do viés no fundo',
        value: formatMm(r.fimDoVies),
        unit: 'mm',
        sub: 'Onde inicia o corte reto paralelo',
      },
      {
        label: r.tipo === 'centrada' ? 'Recuo d (cada lado)' : 'Recuo d (lado único)',
        value: formatMm(r.recuoD),
        unit: 'mm',
        sub: `Avanço do cone no fundo: ${formatMm(r.avancoCone)} mm`,
      },
      {
        label: 'Asa inclinada (entre A e c)',
        value: formatMm(r.asaInclinada),
        unit: 'mm',
        sub: `2ª dobra no encaixe c = ${formatNum(r.encaixeC)} mm`,
      },
    ];

    steps = [
      `Recuo lateral d = ${formatMm(r.recuoD)} mm (${r.tipo === 'centrada' ? 'metade da diferença em cada lado' : 'toda a diferença em apenas um lado; o outro permanece reto'}).`,
      `Na base da(s) aba(s) reduzida(s), marque o ponto A a ${formatMm(r.marcoA)} mm da extremidade e a segunda dobra em c = ${formatNum(r.encaixeC)} mm da extremidade.`,
      `No fundo, marque o fim do viés a ${formatMm(r.fimDoVies)} mm da extremidade (afastado de d = ${formatMm(r.recuoD)} mm da borda). Ligue esse ponto em diagonal até A e trace o corte reto até a extremidade.`,
      `Corte na base da aba de A até a extremidade sem cortar a aba. Depois corte o fundo na diagonal e ao longo da linha paralela para remover a sobra.`,
      `Faça um entalhe na borda de segurança da aba em A e em c. Dobre ${formatNum(r.angulo)}° para dentro em A e ${formatNum(r.angulo)}° no sentido oposto em c.`,
      `Encaixe a eletrocalha menor de ${formatNum(r.larguraMenor)} mm no trecho c = ${formatNum(r.encaixeC)} mm (entrada do cabo por cima), parafuse as abas e depois o fundo com cabeças para dentro.`,
    ];
  } else if (activeCase === 'tee_cruz') {
    const r = teeCruz;
    const isCruz = r.variante === 'cruz';
    formulaLine = `Principal: 3×l = ${formatNum(r.asaRemovidaPrincipal)} mm · Reforço 45° = l×√2 = ${formatMm(r.reforcoGousset)} mm`;
    metrics = [
      {
        label: 'Asa removida no principal',
        value: formatNum(r.asaRemovidaPrincipal),
        unit: 'mm',
        sub: isCruz ? 'Nos DOIS lados, centrada no eixo' : '1 lado, centrada no eixo do ramal',
        highlight: true,
      },
      {
        label: isCruz ? 'Dobra da cruz (extremidade)' : 'Dobra do T (extremidade)',
        value: formatMm(r.dobraAtiva),
        unit: 'mm',
        sub: isCruz
          ? `Reforço ${formatMm(r.reforcoGousset)} + orelha ${formatMm(r.orelhaE)}`
          : `2 × l (${formatNum(r.larguraFundo)} mm)`,
      },
      {
        label: 'Reforço (asa inclinada) + orelha',
        value: `${formatMm(r.reforcoGousset)} + ${formatMm(r.orelhaE)}`,
        unit: 'mm',
        sub: isCruz
          ? 'Nada a cortar além da orelha'
          : `Cortar além da orelha: ${formatMm(r.asaCortadaAlem)} mm`,
      },
      {
        label: isCruz ? 'Furos a cobrir (×2)' : 'Furo central a cobrir (×1)',
        value: `${formatMm(r.larguraFuro)} × ${r.profundidadeCobertura}`,
        unit: 'mm',
        sub: `Raio estimado p/ cabo: ~${formatMm(r.raioCaboEstimado)} mm`,
      },
    ];

    steps = isCruz
      ? [
          `Na calha principal, marque o eixo do cruzamento e remova as DUAS abas em 3 × l = ${formatNum(r.asaRemovidaPrincipal)} mm centradas no mesmo eixo, sem danificar o fundo.`,
          `Prepare DOIS ramos iguais: em cada um, trace a dobra a ${formatMm(r.dobraCruz)} mm da extremidade e a linha central longitudinal no fundo.`,
          `Corte o fundo ao longo da linha de dobra e depois abra pelo centro em duas metades até a dobra.`,
          `Em cada aba do ramo, a partir da dobra, meça o reforço de ${formatMm(r.reforcoGousset)} mm e a orelha de ${formatMm(r.orelhaE)} mm (não sobra aba além da orelha na Cruz).`,
          `Separe cada orelha do fundo, remova sua borda de segurança, rebarbe e aplique galvanização a frio.`,
          `Dobre cada metade 45° para fora, alinhe as orelhas contra as abas da principal, cubra os DOIS furos centrais (${formatMm(r.larguraFuro)} × ${r.profundidadeCobertura} mm) com chapas inferiores, parafuse e verifique o aterramento.`,
        ]
      : [
          `Na calha principal, marque o eixo da derivação e remova a aba em 3 × l = ${formatNum(r.asaRemovidaPrincipal)} mm centrada no eixo, sem danificar o fundo.`,
          `No ramal, trace a linha de dobra a 2 × l = ${formatMm(r.dobraT)} mm da extremidade e a linha central do fundo. Corte ao longo da dobra e depois divida o fundo ao meio até a dobra.`,
          `Em cada aba do ramal, a partir da dobra, meça o reforço de ${formatMm(r.reforcoGousset)} mm e em seguida a orelha de ${formatMm(r.orelhaE)} mm. Corte os ${formatMm(r.asaCortadaAlem)} mm restantes da aba.`,
          `Separe cada orelha do fundo e remova a borda de segurança da orelha. Rebarbe e aplique galvanização a frio.`,
          `Dobre cada metade do ramal 45° para fora até encostar na borda da principal. Dobre as orelhas alinhadas contra as abas da calha principal.`,
          `Cubra o furo central (${formatMm(r.larguraFuro)} × ${r.profundidadeCobertura} mm) por baixo com chapa sobressalente, fixe com talas nos cantos e parafusos (cabeças para o lado do cabo) e verifique a continuidade da massa.`,
        ];
  }

  return (
    <div className="space-y-4">
      {warningText && (
        <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
          <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
          <span>{warningText}</span>
        </div>
      )}

      {/* Resultados Numéricos */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-200">
          <span className="text-xs font-semibold text-slate-700">Cotas calculadas para marcação</span>
          <span className="text-xs font-mono-tabular text-slate-500">{formulaLine}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {metrics.map((m) => (
            <div
              key={m.label}
              className={`p-4 ${m.highlight ? 'bg-amber-50/50' : 'bg-white'}`}
            >
              <div className="text-xs text-slate-600 font-medium">{m.label}</div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-xl font-bold font-mono-tabular text-slate-900">
                  {m.value}
                </span>
                {m.unit && <span className="text-xs font-mono text-slate-500">{m.unit}</span>}
              </div>
              {m.sub && <div className="mt-1 text-xs text-slate-500">{m.sub}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Passo a Passo de Execução + Regras da Obra */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Ordem de corte e dobra no local
          </h3>
          <ol className="space-y-2.5">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-xs font-mono-tabular font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Regras obrigatórias de canteiro</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 mt-0.5 shrink-0" />
                <span>Corte pelo lado da sobra para que a linha traçada permaneça na peça boa.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 mt-0.5 shrink-0" />
                <span>Rebarbe todo corte e aplique spray de galvanização a frio no aço exposto.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 mt-0.5 shrink-0" />
                <span>Parafusos sempre com a cabeça voltada para o lado do cabo; fundo de saída por cima na sobreposição.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 mt-0.5 shrink-0" />
                <span>Teste antes em uma sobra de calha e confira a continuidade de aterramento (tala ou trança).</span>
              </li>
            </ul>
          </div>

          {onOpenCableRadius && (
            <button
              type="button"
              onClick={onOpenCableRadius}
              className="w-full py-2 px-3 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Verificar raio do cabo para esta dobra
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
