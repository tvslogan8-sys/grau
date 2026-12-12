export type CaseId =
  | 'subida_descida'
  | 'cotovelo_plano'
  | 'deslocamento_plano'
  | 'salto_obstaculos'
  | 'reducao'
  | 'tee_cruz';

export type NavSection = 'calculadoras' | 'tabelas' | 'raio_cabo' | 'lista_obra';

export const STANDARD_WING_HEIGHTS = [25, 35, 50, 60, 85, 100, 110] as const;
export const STANDARD_TRAY_WIDTHS = [50, 75, 100, 150, 200, 300, 400, 500, 600] as const;
export const STANDARD_ANGLES = [15, 22.5, 30, 45, 60, 90] as const;

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function round1(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.round(val * 10) / 10;
}

export function round4(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.round(val * 10000) / 10000;
}

export function formatMm(val: number, decimals = 1): string {
  if (!Number.isFinite(val)) return '—';
  return val.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatNum(val: number, maxDecimals = 1): string {
  if (!Number.isFinite(val)) return '—';
  const rounded = Number(val.toFixed(maxDecimals));
  return rounded.toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

export function formatCoef(val: number): string {
  if (!Number.isFinite(val)) return '—';
  return val.toLocaleString('pt-BR', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });
}

// ============================================================================
// 1. Coeficientes base (Página 4)
// ============================================================================
export interface CoeficientesResult {
  angulo: number;
  coefEntalhe: number; // 2 * tan(alpha / 2)
  coefMeioEntalhe: number; // tan(alpha / 2)
  coefRampa: number; // 1 / sin(alpha)
  coefRecuoSolo: number; // 1 / tan(alpha)
  coefAbertura: number; // 2 * sin(alpha / 2)
}

export function calcularCoeficientes(anguloGraus: number): CoeficientesResult {
  const safeAngle = Math.max(1, Math.min(175, anguloGraus));
  const rad = degToRad(safeAngle);
  const halfRad = degToRad(safeAngle / 2);

  return {
    angulo: safeAngle,
    coefEntalhe: 2 * Math.tan(halfRad),
    coefMeioEntalhe: Math.tan(halfRad),
    coefRampa: 1 / Math.sin(rad),
    coefRecuoSolo: safeAngle === 90 ? 0 : 1 / Math.tan(rad),
    coefAbertura: 2 * Math.sin(halfRad),
  };
}

// ============================================================================
// 2. Subida e Descida (Páginas 5 e 6)
// ============================================================================
export interface SubidaDescidaInput {
  direcao: 'subida' | 'descida';
  alturaAba: number; // h (mm)
  anguloTotal: number; // graus
  numeroDobras: number; // n >= 1
  espacamentoS: number; // S (mm) quando n > 1
}

export interface SubidaDescidaResult {
  direcao: 'subida' | 'descida';
  alturaAba: number;
  anguloTotal: number;
  numeroDobras: number;
  anguloPorDobra: number;
  controleEsquadro: number; // 180 - alpha
  larguraV: number; // 2 * h * tan(alpha/2) (subida)
  meioV: number; // V / 2
  aberturaTopo: number; // 2 * h * sin(alpha/2) (descida)
  meiaAbertura: number;
  coefEntalhe: number;
  coefAbertura: number;
  espacamentoS: number;
  comprimentoTotalSegmentos: number; // (n - 1) * S
  raioCurvaturaEstimado: number | null; // S / (2 * tan(alpha/2)) quando n > 1
}

export function calcularSubidaDescida(input: SubidaDescidaInput): SubidaDescidaResult {
  const h = Math.max(5, input.alturaAba);
  const n = Math.max(1, Math.round(input.numeroDobras));
  const anguloTotal = Math.max(1, Math.min(180, input.anguloTotal));
  const alpha = anguloTotal / n;
  const coef = calcularCoeficientes(alpha);

  const larguraV = h * coef.coefEntalhe;
  const aberturaTopo = h * coef.coefAbertura;
  const s = Math.max(0, input.espacamentoS);

  const raioCurvaturaEstimado =
    n > 1 && s > 0 && coef.coefEntalhe > 0 ? s / coef.coefEntalhe : null;

  return {
    direcao: input.direcao,
    alturaAba: h,
    anguloTotal,
    numeroDobras: n,
    anguloPorDobra: alpha,
    controleEsquadro: 180 - alpha,
    larguraV,
    meioV: larguraV / 2,
    aberturaTopo,
    meiaAbertura: aberturaTopo / 2,
    coefEntalhe: coef.coefEntalhe,
    coefAbertura: coef.coefAbertura,
    espacamentoS: s,
    comprimentoTotalSegmentos: (n - 1) * s,
    raioCurvaturaEstimado,
  };
}

// ============================================================================
// 3. Cotovelo Plano (Páginas 7 e 8)
// ============================================================================
export interface CotoveloPlanoInput {
  larguraFundo: number; // l (mm)
  alturaAba: number; // h (mm)
  anguloTotal: number; // graus
  numeroDobras: number; // n >= 1
  espacamentoS: number; // S (mm)
}

export interface CotoveloPlanoResult {
  larguraFundo: number;
  alturaAba: number;
  anguloTotal: number;
  numeroDobras: number;
  anguloPorDobra: number;
  controleEsquadro: number;
  larguraB: number; // 2 * l * tan(alpha/2)
  meioB: number;
  coefEntalhe: number;
  espacamentoS: number;
  comprimentoEntreMarcas: number; // (n - 1) * S
  raioEixoEstimado: number | null;
  raioInternoEstimado: number | null;
}

export function calcularCotoveloPlano(input: CotoveloPlanoInput): CotoveloPlanoResult {
  const l = Math.max(10, input.larguraFundo);
  const h = Math.max(10, input.alturaAba);
  const n = Math.max(1, Math.round(input.numeroDobras));
  const anguloTotal = Math.max(1, Math.min(180, input.anguloTotal));
  const alpha = anguloTotal / n;
  const coef = calcularCoeficientes(alpha);
  const larguraB = l * coef.coefEntalhe;
  const s = Math.max(0, input.espacamentoS);

  const raioEixoEstimado =
    n > 1 && s > 0 && coef.coefEntalhe > 0 ? s / coef.coefEntalhe : null;
  const raioInternoEstimado =
    raioEixoEstimado !== null ? Math.max(0, raioEixoEstimado - l / 2) : null;

  return {
    larguraFundo: l,
    alturaAba: h,
    anguloTotal,
    numeroDobras: n,
    anguloPorDobra: alpha,
    controleEsquadro: 180 - alpha,
    larguraB,
    meioB: larguraB / 2,
    coefEntalhe: coef.coefEntalhe,
    espacamentoS: s,
    comprimentoEntreMarcas: (n - 1) * s,
    raioEixoEstimado,
    raioInternoEstimado,
  };
}

// ============================================================================
// 4. Deslocamento Plano (Páginas 9 e 10)
// ============================================================================
export interface DeslocamentoPlanoInput {
  larguraFundo: number; // l (mm)
  alturaAba: number; // h (mm)
  deslocamentoD: number; // D (mm)
  angulo: number; // alpha (graus)
}

export interface DeslocamentoPlanoResult {
  larguraFundo: number;
  alturaAba: number;
  deslocamentoD: number;
  angulo: number;
  controleEsquadro: number;
  deltaEntreMarcas: number; // D / sin(alpha) + l * tan(alpha/2)
  recuoE: number; // D / tan(alpha)
  larguraB: number; // 2 * l * tan(alpha/2)
  meioB: number;
  comprimentoDiagonalEixo: number; // D / sin(alpha)
  coefRampa: number;
  coefMeioEntalhe: number;
  coefRecuoSolo: number;
}

export function calcularDeslocamentoPlano(
  input: DeslocamentoPlanoInput
): DeslocamentoPlanoResult {
  const l = Math.max(10, input.larguraFundo);
  const h = Math.max(10, input.alturaAba);
  const D = Math.max(1, input.deslocamentoD);
  const alpha = Math.max(5, Math.min(89, input.angulo));
  const coef = calcularCoeficientes(alpha);

  const comprimentoDiagonalEixo = D * coef.coefRampa;
  const deltaEntreMarcas = comprimentoDiagonalEixo + l * coef.coefMeioEntalhe;
  const recuoE = D * coef.coefRecuoSolo;
  const larguraB = l * coef.coefEntalhe;

  return {
    larguraFundo: l,
    alturaAba: h,
    deslocamentoD: D,
    angulo: alpha,
    controleEsquadro: 180 - alpha,
    deltaEntreMarcas,
    recuoE,
    larguraB,
    meioB: larguraB / 2,
    comprimentoDiagonalEixo,
    coefRampa: coef.coefRampa,
    coefMeioEntalhe: coef.coefMeioEntalhe,
    coefRecuoSolo: coef.coefRecuoSolo,
  };
}

// ============================================================================
// 5. Salto de Obstáculos (Páginas 11 e 12)
// ============================================================================
export interface SaltoObstaculosInput {
  alturaH: number; // H = obstáculo + folga (mm)
  patamarP: number; // P = largura superior (mm)
  alturaAba: number; // h (mm)
  angulo: number; // alpha (graus)
}

export interface SaltoObstaculosResult {
  alturaH: number;
  patamarP: number;
  alturaAba: number;
  angulo: number;
  controleEsquadro: number;
  rampaL: number; // H / sin(alpha)
  recuoSoloE: number; // H / tan(alpha)
  ocupacaoSoloTotal: number; // 2 * E + P
  comprimentoCalhaTotal: number; // 2 * L + P
  cotaDobra1: number; // 0
  cotaDobra2: number; // L
  cotaDobra3: number; // L + P
  cotaDobra4: number; // 2 * L + P
  larguraV: number; // dobras 1 e 4
  meioV: number;
  aberturaTopo: number; // dobras 2 e 3
  coefRampa: number;
  coefRecuoSolo: number;
}

export function calcularSaltoObstaculos(input: SaltoObstaculosInput): SaltoObstaculosResult {
  const H = Math.max(5, input.alturaH);
  const P = Math.max(10, input.patamarP);
  const h = Math.max(5, input.alturaAba);
  const alpha = Math.max(5, Math.min(89, input.angulo));
  const coef = calcularCoeficientes(alpha);

  const rampaL = H * coef.coefRampa;
  const recuoSoloE = H * coef.coefRecuoSolo;
  const larguraV = h * coef.coefEntalhe;
  const aberturaTopo = h * coef.coefAbertura;

  return {
    alturaH: H,
    patamarP: P,
    alturaAba: h,
    angulo: alpha,
    controleEsquadro: 180 - alpha,
    rampaL,
    recuoSoloE,
    ocupacaoSoloTotal: 2 * recuoSoloE + P,
    comprimentoCalhaTotal: 2 * rampaL + P,
    cotaDobra1: 0,
    cotaDobra2: rampaL,
    cotaDobra3: rampaL + P,
    cotaDobra4: 2 * rampaL + P,
    larguraV,
    meioV: larguraV / 2,
    aberturaTopo,
    coefRampa: coef.coefRampa,
    coefRecuoSolo: coef.coefRecuoSolo,
  };
}

// ============================================================================
// 6. Redução (Páginas 13 e 14)
// ============================================================================
export interface ReducaoInput {
  tipo: 'centrada' | 'lateral';
  larguraMaior: number; // l_grande (mm)
  larguraMenor: number; // l_pequeno (mm)
  alturaAba: number; // h (mm)
  encaixeC: number; // c (mm), padrão 100
  angulo: number; // alpha (graus), padrão 45
}

export interface ReducaoResult {
  tipo: 'centrada' | 'lateral';
  larguraMaior: number;
  larguraMenor: number;
  alturaAba: number;
  encaixeC: number;
  angulo: number;
  recuoD: number; // metade da diferença se centrada, diferença total se lateral
  marcoA: number; // c + d / sin(alpha)
  fimDoVies: number; // A - d / tan(alpha) = c + d * tan(alpha/2)
  asaInclinada: number; // d / sin(alpha)
  avancoCone: number; // d / tan(alpha)
  valido: boolean;
}

export function calcularReducao(input: ReducaoInput): ReducaoResult {
  const maior = Math.max(20, input.larguraMaior);
  const menor = Math.max(10, input.larguraMenor);
  const valido = maior > menor;
  const diff = Math.max(0, maior - menor);
  const d = input.tipo === 'centrada' ? diff / 2 : diff;
  const c = Math.max(20, input.encaixeC);
  const alpha = Math.max(5, Math.min(85, input.angulo));
  const coef = calcularCoeficientes(alpha);

  const asaInclinada = d * coef.coefRampa;
  const avancoCone = d * coef.coefRecuoSolo;
  const marcoA = c + asaInclinada;
  const fimDoVies = marcoA - avancoCone;

  return {
    tipo: input.tipo,
    larguraMaior: maior,
    larguraMenor: menor,
    alturaAba: Math.max(10, input.alturaAba),
    encaixeC: c,
    angulo: alpha,
    recuoD: d,
    marcoA,
    fimDoVies,
    asaInclinada,
    avancoCone,
    valido,
  };
}

// ============================================================================
// 7. Junção em T e Cruzamento (Páginas 15, 16 e 17)
// ============================================================================
export interface TeeCruzInput {
  variante: 'tee' | 'cruz';
  larguraFundo: number; // l (mm)
  alturaAba: number; // h (mm)
}

export interface TeeCruzResult {
  variante: 'tee' | 'cruz';
  larguraFundo: number;
  alturaAba: number;
  asaRemovidaPrincipal: number; // 3 * l
  dobraT: number; // 2 * l
  dobraCruz: number; // l * sqrt(2) + e
  dobraAtiva: number; // 2*l para T, l*sqrt(2)+e para Cruz
  reforcoGousset: number; // l * sqrt(2)
  orelhaE: number; // min(50, 2*l - l*sqrt(2))
  asaCortadaAlem: number; // max(0, 2*l - (l*sqrt(2) + e))
  larguraFuro: number; // l * (3 - sqrt(2))
  profundidadeCobertura: number; // Math.round(l * (1 + sqrt(2)/2))
  raioCaboEstimado: number; // l * (1 + sqrt(2)/2)
  numeroFuros: number; // 1 para T, 2 para Cruz
  numeroRamos: number; // 1 para T, 2 para Cruz
}

export function calcularTeeCruz(input: TeeCruzInput): TeeCruzResult {
  const l = Math.max(20, input.larguraFundo);
  const h = Math.max(10, input.alturaAba);
  const sqrt2 = Math.SQRT2;

  const asaRemovidaPrincipal = 3 * l;
  const dobraT = 2 * l;
  const reforcoGousset = l * sqrt2;
  const orelhaE = Math.min(50, Math.max(0, dobraT - reforcoGousset));
  const dobraCruz = reforcoGousset + orelhaE;
  const asaCortadaAlem = Math.max(0, dobraT - (reforcoGousset + orelhaE));
  const larguraFuro = l * (3 - sqrt2);
  const raioCaboEstimado = l * (1 + sqrt2 / 2);
  const profundidadeCobertura = Math.round(raioCaboEstimado);

  return {
    variante: input.variante,
    larguraFundo: l,
    alturaAba: h,
    asaRemovidaPrincipal,
    dobraT,
    dobraCruz,
    dobraAtiva: input.variante === 'tee' ? dobraT : dobraCruz,
    reforcoGousset,
    orelhaE,
    asaCortadaAlem,
    larguraFuro,
    profundidadeCobertura,
    raioCaboEstimado,
    numeroFuros: input.variante === 'tee' ? 1 : 2,
    numeroRamos: input.variante === 'tee' ? 1 : 2,
  };
}

// ============================================================================
// 8. Raio Mínimo de Curvatura do Cabo (Página 18)
// ============================================================================
export interface RaioCaboInput {
  modo: 'fator' | 'direto';
  diametroCabo: number; // Ø (mm)
  fatorK: number; // k (múltiplo do diâmetro)
  raioDireto: number; // R informado pelo fabricante (mm)
  larguraCalha: number; // l (mm)
  espacamentoDobrasS: number; // S (mm)
  anguloDobra: number; // alpha (graus)
}

export interface VerificacaoCasoRaio {
  id: string;
  titulo: string;
  raioDisponivel: number | null;
  atende: boolean | null;
  observacao: string;
}

export interface RaioCaboResult {
  raioMinimoExigido: number;
  diametroCabo: number;
  fatorK: number;
  comparacoes: VerificacaoCasoRaio[];
}

export function calcularRaioCabo(input: RaioCaboInput): RaioCaboResult {
  const d = Math.max(1, input.diametroCabo);
  const k = Math.max(1, input.fatorK);
  const raioMinimoExigido =
    input.modo === 'direto' ? Math.max(1, input.raioDireto) : k * d;
  const l = Math.max(20, input.larguraCalha);
  const s = Math.max(20, input.espacamentoDobrasS);
  const alpha = Math.max(5, Math.min(90, input.anguloDobra));

  const coefAlpha = calcularCoeficientes(alpha);
  const coef45 = calcularCoeficientes(45);
  const coef30 = calcularCoeficientes(30);

  // Raio em curva segmentada no eixo e na borda interna
  const raioSegmentadoEixo = s / coefAlpha.coefEntalhe;
  const raioSegmentadoInterno = Math.max(0, raioSegmentadoEixo - l / 2);

  // Curva de 90° em 2 dobras de 45° com espaçamento S
  const raio90em2x45Interno = Math.max(0, s / coef45.coefEntalhe - l / 2);

  // Curva de 90° em 3 dobras de 30° com espaçamento S
  const raio90em3x30Interno = Math.max(0, s / coef30.coefEntalhe - l / 2);

  // Derivação em T ou Cruz com reforço a 45°: ~1.707 * l (pág. 18: 341 para laje de 200)
  const raioTeeCruz = l * (1 + Math.SQRT2 / 2);

  const comparacoes: VerificacaoCasoRaio[] = [
    {
      id: 'dobra_unica',
      titulo: 'Dobra única seca (90° em 1 corte)',
      raioDisponivel: 0,
      atende: false,
      observacao:
        'A dobra única é a mais compacta, mas cria um canto vivo. Divida em múltiplas dobras se o cabo for rígido.',
    },
    {
      id: 'personalizada',
      titulo: `Múltiplas dobras (${formatNum(alpha)}° espaçadas de ${formatNum(s)} mm)`,
      raioDisponivel: raioSegmentadoInterno,
      atende: raioSegmentadoInterno >= raioMinimoExigido,
      observacao: `Raio no eixo: ${formatMm(raioSegmentadoEixo)} mm · Raio interno útil: ${formatMm(raioSegmentadoInterno)} mm`,
    },
    {
      id: 'curva_2x45',
      titulo: `Curva 90° em 2 dobras de 45° (S = ${formatNum(s)} mm)`,
      raioDisponivel: raio90em2x45Interno,
      atende: raio90em2x45Interno >= raioMinimoExigido,
      observacao:
        raio90em2x45Interno >= raioMinimoExigido
          ? 'Atende ao raio mínimo na borda interna.'
          : `Aumente S para no mínimo ${formatMm((raioMinimoExigido + l / 2) * coef45.coefEntalhe)} mm ou divida em 3 dobras de 30°.`,
    },
    {
      id: 'curva_3x30',
      titulo: `Curva 90° em 3 dobras de 30° (S = ${formatNum(s)} mm)`,
      raioDisponivel: raio90em3x30Interno,
      atende: raio90em3x30Interno >= raioMinimoExigido,
      observacao:
        raio90em3x30Interno >= raioMinimoExigido
          ? 'Ângulo menor por dobra proporciona raio folgado.'
          : `Aumente S para pelo menos ${formatMm((raioMinimoExigido + l / 2) * coef30.coefEntalhe)} mm.`,
    },
    {
      id: 'tee_cruz',
      titulo: `Derivação em T ou Cruz (laje de ${formatNum(l)} mm)`,
      raioDisponivel: raioTeeCruz,
      atende: raioTeeCruz >= raioMinimoExigido,
      observacao: `Reforço a 45° oferece raio aproximado de 1,707 × ${formatNum(l)} = ${formatMm(raioTeeCruz)} mm.`,
    },
  ];

  return {
    raioMinimoExigido,
    diametroCabo: d,
    fatorK: k,
    comparacoes,
  };
}

// ============================================================================
// 9. Lista de Cortes da Obra (Página 19)
// ============================================================================
export interface SiteCutItem {
  id: string;
  local: string; // Ex: "Trecho Inversor -> Quadro CA"
  caso: CaseId;
  casoLabel: string;
  dimensaoPrincipal: string; // Ex: "h = 50 mm" ou "l = 200 mm"
  angulo: string; // Ex: "45°" ou "90° (2×45°)"
  cotasPrincipais: string; // Resumo das medidas de marcação
  observacoes: string; // Tala, parafuso, folga etc.
  concluido: boolean;
  criadoEm: string;
}

export const CASE_META: Record<
  CaseId,
  {
    titulo: string;
    tituloCurto: string;
    subtitulo: string;
    paginasGuia: string;
  }
> = {
  subida_descida: {
    titulo: 'Subida e Descida (Curva Vertical)',
    tituloCurto: 'Subida / Descida',
    subtitulo: 'O fundo é dobrado e nunca cortado; apenas as duas abas laterais são trabalhadas.',
    paginasGuia: 'Págs. 5–6',
  },
  cotovelo_plano: {
    titulo: 'Cotovelo Plano (Curva Horizontal)',
    tituloCurto: 'Cotovelo Plano',
    subtitulo: 'O fundo gira plano com corte contínuo; a aba interna é entalhada e a externa permanece inteira.',
    paginasGuia: 'Págs. 7–8',
  },
  deslocamento_plano: {
    titulo: 'Deslocamento Plano (Desvio Horizontal)',
    tituloCurto: 'Deslocamento Plano',
    subtitulo: 'Duas curvas planas opostas com o mesmo ângulo para contornar um pilar ou obstáculo no mesmo nível.',
    paginasGuia: 'Págs. 9–10',
  },
  salto_obstaculos: {
    titulo: 'Salto de Obstáculos (Ponte Vertical)',
    tituloCurto: 'Salto de Obstáculos',
    subtitulo: 'Sobe, segue em patamar horizontal acima do obstáculo e desce com 4 dobras no fundo.',
    paginasGuia: 'Págs. 11–12',
  },
  reducao: {
    titulo: 'Redução de Largura',
    tituloCurto: 'Redução',
    subtitulo: 'Tudo é traçado na extremidade da eletrocalha maior; a menor permanece inteira e encaixa dentro dela.',
    paginasGuia: 'Págs. 13–14',
  },
  tee_cruz: {
    titulo: 'Junção em T e Cruzamento',
    tituloCurto: 'Junção T / Cruz',
    subtitulo: 'Ramal de mesma largura com reforços a 45° que garantem o raio de curvatura do cabo.',
    paginasGuia: 'Págs. 15–17',
  },
};
