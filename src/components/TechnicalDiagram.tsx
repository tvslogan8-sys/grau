import React, { useState } from 'react';
import {
  CaseId,
  CotoveloPlanoResult,
  DeslocamentoPlanoResult,
  ReducaoResult,
  SaltoObstaculosResult,
  SubidaDescidaResult,
  TeeCruzResult,
  formatMm,
  formatNum,
} from '../lib/cableTrayMath';

interface TechnicalDiagramProps {
  activeCase: CaseId;
  subidaDescida: SubidaDescidaResult;
  cotoveloPlano: CotoveloPlanoResult;
  deslocamentoPlano: DeslocamentoPlanoResult;
  saltoObstaculos: SaltoObstaculosResult;
  reducao: ReducaoResult;
  teeCruz: TeeCruzResult;
}

const COLORS = {
  sheetBg: '#e2e8f0',
  sheetEdge: '#64748b',
  sheetSlot: '#cbd5e1',
  cut: '#be185d', // Magenta sólido: corte de esmerilhadeira
  fold: '#2563eb', // Azul tracejado: linha de dobra ou eixo
  wasteFill: 'rgba(217, 119, 6, 0.16)',
  wasteStroke: '#d97706',
  holeStroke: '#ea580c',
  dimLine: '#334155',
  dimText: '#0f172a',
  obstacleFill: '#cbd5e1',
  obstacleStroke: '#64748b',
};

function DimensionLabel({
  x1,
  y1,
  x2,
  y2,
  label,
  offset = -16,
  vertical = false,
  color = COLORS.dimText,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  offset?: number;
  vertical?: boolean;
  color?: string;
}) {
  if (vertical) {
    const lx = x1 + offset;
    const midY = (y1 + y2) / 2;
    return (
      <g>
        <line x1={x1} y1={y1} x2={lx} y2={y1} stroke="#94a3b8" strokeWidth={1} />
        <line x1={x2} y1={y2} x2={lx} y2={y2} stroke="#94a3b8" strokeWidth={1} />
        <line x1={lx} y1={y1} x2={lx} y2={y2} stroke={COLORS.dimLine} strokeWidth={1.25} />
        <circle cx={lx} cy={y1} r={2} fill={COLORS.dimLine} />
        <circle cx={lx} cy={y2} r={2} fill={COLORS.dimLine} />
        <rect
          x={lx + (offset >= 0 ? 6 : -66)}
          y={midY - 10}
          width={60}
          height={20}
          rx={3}
          fill="#ffffff"
          fillOpacity={0.92}
        />
        <text
          x={lx + (offset >= 0 ? 10 : -10)}
          y={midY + 4}
          textAnchor={offset >= 0 ? 'start' : 'end'}
          fontSize={11}
          fontFamily="JetBrains Mono, monospace"
          fontWeight={600}
          fill={color}
        >
          {label}
        </text>
      </g>
    );
  }

  const ly = y1 + offset;
  const midX = (x1 + x2) / 2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x1} y2={ly} stroke="#94a3b8" strokeWidth={1} />
      <line x1={x2} y1={y2} x2={x2} y2={ly} stroke="#94a3b8" strokeWidth={1} />
      <line x1={x1} y1={ly} x2={x2} y2={ly} stroke={COLORS.dimLine} strokeWidth={1.25} />
      <circle cx={x1} cy={ly} r={2} fill={COLORS.dimLine} />
      <circle cx={x2} cy={ly} r={2} fill={COLORS.dimLine} />
      <rect
        x={midX - 46}
        y={ly + (offset < 0 ? -20 : 4)}
        width={92}
        height={17}
        rx={3}
        fill="#ffffff"
        fillOpacity={0.94}
      />
      <text
        x={midX}
        y={ly + (offset < 0 ? -8 : 16)}
        textAnchor="middle"
        fontSize={11}
        fontFamily="JetBrains Mono, monospace"
        fontWeight={600}
        fill={color}
      >
        {label}
      </text>
    </g>
  );
}

function TrayPerforations({
  x,
  y,
  w,
  h,
  rows = 2,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rows?: number;
}) {
  const slots: React.ReactNode[] = [];
  const stepX = 34;
  const cols = Math.max(1, Math.floor((w - 24) / stepX));
  for (let r = 0; r < rows; r++) {
    const sy = y + ((r + 1) * h) / (rows + 1) - 3;
    for (let c = 0; c < cols; c++) {
      const sx = x + 14 + c * stepX + (r % 2 === 1 ? 10 : 0);
      if (sx + 16 < x + w - 8) {
        slots.push(
          <rect
            key={`${r}-${c}`}
            x={sx}
            y={sy}
            width={16}
            height={6}
            rx={3}
            fill={COLORS.sheetSlot}
          />
        );
      }
    }
  }
  return <>{slots}</>;
}

export const TechnicalDiagram: React.FC<TechnicalDiagramProps> = ({
  activeCase,
  subidaDescida,
  cotoveloPlano,
  deslocamentoPlano,
  saltoObstaculos,
  reducao,
  teeCruz,
}) => {
  const [subView, setSubView] = useState<'principal' | 'detalhe'>('principal');

  const renderSvgContent = () => {
    if (activeCase === 'subida_descida') {
      const { direcao, alturaAba, larguraV, meioV, aberturaTopo, anguloPorDobra, numeroDobras, espacamentoS } =
        subidaDescida;
      const isSubida = direcao === 'subida';
      const wingH = Math.min(130, Math.max(70, alturaAba * 1.4));
      const trayTop = 95;
      const trayBottom = trayTop + wingH;
      const baseBottom = trayBottom + 24;
      const notchHalfPx = isSubida
        ? Math.min(80, Math.max(18, (larguraV / Math.max(25, alturaAba)) * wingH * 0.5))
        : 2;

      return (
        <svg viewBox="0 0 640 310" className="w-full h-auto" role="img" aria-label="Diagrama técnico de subida e descida">
          <defs>
            <pattern id="hatchPattern" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke={COLORS.wasteStroke} strokeWidth="2" strokeOpacity="0.45" />
            </pattern>
          </defs>

          {subView === 'principal' ? (
            <>
              {/* Corpo da aba e fundo */}
              <rect x={45} y={trayTop} width={530} height={wingH} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              {/* Borda de segurança superior */}
              <rect x={45} y={trayTop} width={530} height={11} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <TrayPerforations x={50} y={trayTop + 14} w={520} h={wingH - 18} rows={2} />
              {/* Fundo (base) */}
              <rect x={45} y={trayBottom} width={530} height={24} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              <text x={60} y={trayBottom + 16} fontSize={11} fontWeight={600} fill="#475569">
                Fundo (nunca cortar)
              </text>
              <text x={60} y={trayTop + 30} fontSize={11} fontWeight={600} fill="#475569">
                Aba lateral
              </text>

              {/* Marcação da(s) dobra(s) */}
              {(numeroDobras > 1 ? [210, 410] : [310]).map((cx, idx) => (
                <g key={cx}>
                  <line
                    x1={cx}
                    y1={trayTop - 16}
                    x2={cx}
                    y2={baseBottom + 12}
                    stroke={COLORS.fold}
                    strokeWidth={1.75}
                    strokeDasharray="6 4"
                  />
                  {isSubida ? (
                    <>
                      <polygon
                        points={`${cx - notchHalfPx},${trayTop} ${cx + notchHalfPx},${trayTop} ${cx},${trayBottom}`}
                        fill="url(#hatchPattern)"
                      />
                      <polyline
                        points={`${cx - notchHalfPx},${trayTop} ${cx},${trayBottom} ${cx + notchHalfPx},${trayTop}`}
                        fill="none"
                        stroke={COLORS.cut}
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </>
                  ) : (
                    <line
                      x1={cx}
                      y1={trayTop}
                      x2={cx}
                      y2={trayBottom}
                      stroke={COLORS.cut}
                      strokeWidth={3.2}
                      strokeLinecap="round"
                    />
                  )}
                  <circle cx={cx} cy={baseBottom + 24} r={10} fill="#0f172a" />
                  <text x={cx} y={baseBottom + 28} textAnchor="middle" fontSize={10} fill="#ffffff" fontWeight={700}>
                    {idx + 1}
                  </text>
                </g>
              ))}

              {/* Cotas */}
              {isSubida ? (
                <>
                  <DimensionLabel
                    x1={(numeroDobras > 1 ? 210 : 310) - notchHalfPx}
                    y1={trayTop}
                    x2={(numeroDobras > 1 ? 210 : 310) + notchHalfPx}
                    y2={trayTop}
                    label={`V = ${formatMm(larguraV)} mm`}
                    offset={-26}
                    color={COLORS.wasteStroke}
                  />
                  <text
                    x={numeroDobras > 1 ? 210 : 310}
                    y={trayTop - 52}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontFamily="JetBrains Mono, monospace"
                    fill={COLORS.fold}
                  >
                    V÷2 = {formatMm(meioV)} mm de cada lado
                  </text>
                </>
              ) : (
                <text
                  x={numeroDobras > 1 ? 210 : 310}
                  y={trayTop - 28}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={600}
                  fill={COLORS.cut}
                >
                  Corte reto único · Abertura ao dobrar: {formatMm(aberturaTopo)} mm
                </text>
              )}

              {numeroDobras > 1 && (
                <DimensionLabel
                  x1={210}
                  y1={baseBottom + 2}
                  x2={410}
                  y2={baseBottom + 2}
                  label={espacamentoS > 0 ? `S = ${formatNum(espacamentoS)} mm` : `${numeroDobras} dobras de ${formatNum(anguloPorDobra)}°`}
                  offset={28}
                />
              )}

              <DimensionLabel
                x1={575}
                y1={trayTop}
                x2={575}
                y2={trayBottom}
                label={`h ${formatNum(alturaAba)}`}
                offset={16}
                vertical
              />
            </>
          ) : (
            /* Vista lateral dobrada */
            <g>
              <line x1={70} y1={225} x2={570} y2={225} stroke="#94a3b8" strokeDasharray="4 4" />
              {isSubida ? (
                <>
                  <polygon
                    points="80,225 270,225 270,175 80,175"
                    fill={COLORS.sheetBg}
                    stroke={COLORS.sheetEdge}
                    strokeWidth={1.5}
                  />
                  <g transform={`translate(270, 225) rotate(${-Math.min(75, Math.max(12, subidaDescida.anguloTotal))})`}>
                    <rect x={0} y={-50} width={220} height={50} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
                    <line x1={0} y1={-50} x2={0} y2={0} stroke={COLORS.fold} strokeWidth={2} strokeDasharray="5 3" />
                  </g>
                  <text x={320} y={260} textAnchor="middle" fontSize={12} fontWeight={600} fill={COLORS.dimText}>
                    Subida: ângulo de {formatNum(subidaDescida.anguloTotal)}° · Controle com esquadro: {formatNum(subidaDescida.controleEsquadro)}° entre segmentos
                  </text>
                </>
              ) : (
                <>
                  <polygon
                    points="80,120 270,120 270,70 80,70"
                    fill={COLORS.sheetBg}
                    stroke={COLORS.sheetEdge}
                    strokeWidth={1.5}
                  />
                  <g transform={`translate(270, 120) rotate(${Math.min(75, Math.max(12, subidaDescida.anguloTotal))})`}>
                    <rect x={0} y={-50} width={210} height={50} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
                    <path
                      d={`M -16,-50 L 0,-50 L 0,0 Z`}
                      fill="#fff7ed"
                      stroke={COLORS.holeStroke}
                      strokeWidth={1.5}
                      strokeDasharray="4 2"
                    />
                  </g>
                  <text x={320} y={270} textAnchor="middle" fontSize={12} fontWeight={600} fill={COLORS.dimText}>
                    Descida: abertura de {formatMm(aberturaTopo)} mm no topo de cada aba (fechar com tala aparafusada)
                  </text>
                </>
              )}
            </g>
          )}
        </svg>
      );
    }

    if (activeCase === 'cotovelo_plano') {
      const { larguraFundo, alturaAba, larguraB, meioB, numeroDobras, espacamentoS, anguloPorDobra } = cotoveloPlano;
      const bends = numeroDobras > 1 ? [205, 415] : [310];
      const bHalfPx = Math.min(70, Math.max(18, (larguraB / Math.max(50, larguraFundo)) * 68));

      return (
        <svg viewBox="0 0 640 310" className="w-full h-auto" role="img" aria-label="Diagrama técnico de cotovelo plano">
          <defs>
            <pattern id="hatchPattern" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke={COLORS.wasteStroke} strokeWidth="2" strokeOpacity="0.45" />
            </pattern>
          </defs>

          {subView === 'principal' ? (
            <>
              {/* Vista de topo do fundo */}
              <rect x={45} y={76} width={520} height={150} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              {/* Aba externa (topo) e aba interna (base) */}
              <rect x={45} y={64} width={520} height={12} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <rect x={45} y={226} width={520} height={12} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <TrayPerforations x={50} y={84} w={510} h={134} rows={4} />

              <text x={60} y={56} fontSize={11} fontWeight={600} fill="#475569">
                Aba externa (fica inteira — apenas entalhe na borda de segurança)
              </text>
              <text x={60} y={258} fontSize={11} fontWeight={600} fill="#475569">
                Aba interna (recortada em B)
              </text>

              {bends.map((cx, idx) => (
                <g key={cx}>
                  {/* Triângulo de sobreposição ilustrativo */}
                  <polygon
                    points={`${cx - bHalfPx},226 ${cx + bHalfPx},226 ${cx},76`}
                    fill="url(#hatchPattern)"
                    stroke={COLORS.wasteStroke}
                    strokeWidth={1}
                    strokeDasharray="4 3"
                  />
                  {/* Linha de dobra/corte no fundo */}
                  <line x1={cx} y1={76} x2={cx} y2={226} stroke={COLORS.cut} strokeWidth={2.8} />
                  {/* Entalhe pequeno na aba externa */}
                  <line x1={cx} y1={58} x2={cx} y2={76} stroke={COLORS.cut} strokeWidth={2.8} />
                  {/* Corte na aba interna */}
                  <line
                    x1={cx - bHalfPx}
                    y1={238}
                    x2={cx + bHalfPx}
                    y2={238}
                    stroke={COLORS.cut}
                    strokeWidth={3}
                  />
                  {/* Eixo tracejado */}
                  <line
                    x1={cx}
                    y1={56}
                    x2={cx}
                    y2={245}
                    stroke={COLORS.fold}
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                  />
                  {idx === 0 && (
                    <DimensionLabel
                      x1={cx - bHalfPx}
                      y1={238}
                      x2={cx + bHalfPx}
                      y2={238}
                      label={`B = ${formatMm(larguraB)} mm`}
                      offset={34}
                      color={COLORS.wasteStroke}
                    />
                  )}
                </g>
              ))}

              {numeroDobras > 1 && (
                <DimensionLabel
                  x1={205}
                  y1={64}
                  x2={415}
                  y2={64}
                  label={espacamentoS > 0 ? `S = ${formatNum(espacamentoS)} mm` : `${numeroDobras}× ${formatNum(anguloPorDobra)}°`}
                  offset={-24}
                />
              )}

              <DimensionLabel
                x1={565}
                y1={76}
                x2={565}
                y2={226}
                label={`l ${formatNum(larguraFundo)}`}
                offset={16}
                vertical
              />
            </>
          ) : (
            /* Vista frontal das duas abas */
            <g>
              <text x={45} y={32} fontSize={11.5} fontWeight={600} fill={COLORS.dimText}>
                Aba interna (remover B = {formatMm(larguraB)} mm · {formatMm(meioB)} mm para cada lado da marca)
              </text>
              <rect x={45} y={48} width={520} height={82} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              <rect x={45} y={48} width={520} height={10} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <TrayPerforations x={50} y={62} w={510} h={62} rows={1} />
              {bends.map((cx, i) => (
                <g key={cx}>
                  <rect
                    x={cx - bHalfPx}
                    y={48}
                    width={bHalfPx * 2}
                    height={82}
                    fill="url(#hatchPattern)"
                  />
                  <polyline
                    points={`${cx - bHalfPx},48 ${cx - bHalfPx},130 ${cx + bHalfPx},130 ${cx + bHalfPx},48`}
                    fill="none"
                    stroke={COLORS.cut}
                    strokeWidth={3}
                  />
                  <line x1={cx} y1={42} x2={cx} y2={138} stroke={COLORS.fold} strokeWidth={1.5} strokeDasharray="5 4" />
                  {i === 0 && (
                    <text x={cx} y={148} textAnchor="middle" fontSize={10.5} fontFamily="JetBrains Mono, monospace" fill={COLORS.wasteStroke} fontWeight={600}>
                      B = {formatMm(larguraB)} mm (h = {formatNum(alturaAba)} mm)
                    </text>
                  )}
                </g>
              ))}

              <text x={45} y={182} fontSize={11.5} fontWeight={600} fill={COLORS.dimText}>
                Aba externa (mantida inteira — entalhe apenas na borda superior)
              </text>
              <rect x={45} y={196} width={520} height={82} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              <rect x={45} y={196} width={520} height={10} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <TrayPerforations x={50} y={210} w={510} h={62} rows={1} />
              {bends.map((cx) => (
                <g key={`ext-${cx}`}>
                  <line x1={cx} y1={190} x2={cx} y2={208} stroke={COLORS.cut} strokeWidth={3} />
                  <line x1={cx} y1={208} x2={cx} y2={284} stroke={COLORS.fold} strokeWidth={1.5} strokeDasharray="5 4" />
                </g>
              ))}
            </g>
          )}
        </svg>
      );
    }

    if (activeCase === 'deslocamento_plano') {
      const { larguraFundo, deslocamentoD, deltaEntreMarcas, recuoE, larguraB, angulo } = deslocamentoPlano;
      const bHalfPx = Math.min(50, Math.max(16, (larguraB / Math.max(50, larguraFundo)) * 45));

      return (
        <svg viewBox="0 0 640 310" className="w-full h-auto" role="img" aria-label="Diagrama técnico de deslocamento plano">
          <defs>
            <pattern id="hatchPattern" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke={COLORS.wasteStroke} strokeWidth="2" strokeOpacity="0.45" />
            </pattern>
          </defs>

          {subView === 'principal' ? (
            <>
              <rect x={45} y={84} width={520} height={140} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              <rect x={45} y={72} width={520} height={12} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <rect x={45} y={224} width={520} height={12} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <TrayPerforations x={50} y={92} w={510} h={124} rows={3} />

              {/* Marca 1: remove aba oposta ao obstáculo (base) */}
              <g>
                <polygon
                  points={`${185 - bHalfPx},224 ${185 + bHalfPx},224 185,84`}
                  fill="url(#hatchPattern)"
                  stroke={COLORS.wasteStroke}
                  strokeWidth={1}
                  strokeDasharray="4 3"
                />
                <line x1={185} y1={72} x2={185} y2={224} stroke={COLORS.cut} strokeWidth={2.8} />
                <line x1={185 - bHalfPx} y1={236} x2={185 + bHalfPx} y2={236} stroke={COLORS.cut} strokeWidth={3} />
                <line x1={185} y1={56} x2={185} y2={245} stroke={COLORS.fold} strokeWidth={1.5} strokeDasharray="5 4" />
                <circle cx={185} cy={280} r={11} fill="#0f172a" />
                <text x={185} y={284} textAnchor="middle" fontSize={10.5} fill="#ffffff" fontWeight={700}>
                  1
                </text>
              </g>

              {/* Marca 2: remove aba lado obstáculo (topo) */}
              <g>
                <polygon
                  points={`${415 - bHalfPx},84 ${415 + bHalfPx},84 415,224`}
                  fill="url(#hatchPattern)"
                  stroke={COLORS.wasteStroke}
                  strokeWidth={1}
                  strokeDasharray="4 3"
                />
                <line x1={415} y1={84} x2={415} y2={236} stroke={COLORS.cut} strokeWidth={2.8} />
                <line x1={415 - bHalfPx} y1={72} x2={415 + bHalfPx} y2={72} stroke={COLORS.cut} strokeWidth={3} />
                <line x1={415} y1={56} x2={415} y2={245} stroke={COLORS.fold} strokeWidth={1.5} strokeDasharray="5 4" />
                <circle cx={415} cy={280} r={11} fill="#0f172a" />
                <text x={415} y={284} textAnchor="middle" fontSize={10.5} fill="#ffffff" fontWeight={700}>
                  2
                </text>
              </g>

              <DimensionLabel
                x1={185}
                y1={72}
                x2={415}
                y2={72}
                label={`Δ = ${formatMm(deltaEntreMarcas)} mm`}
                offset={-28}
                color={COLORS.fold}
              />
              <DimensionLabel
                x1={185 - bHalfPx}
                y1={236}
                x2={185 + bHalfPx}
                y2={236}
                label={`B = ${formatMm(larguraB)} mm`}
                offset={22}
                color={COLORS.wasteStroke}
              />
              <DimensionLabel
                x1={565}
                y1={84}
                x2={565}
                y2={224}
                label={`l ${formatNum(larguraFundo)}`}
                offset={16}
                vertical
              />
              <text x={46} y={262} fontSize={11} fill="#475569">
                Lado do obstáculo: marcar ponto 1 a ≥ E ({formatMm(recuoE)} mm) antes do obstáculo
              </text>
            </>
          ) : (
            /* Esquema montado contornando o obstáculo */
            <g>
              <path
                d="M 55,220 L 210,220 L 365,100 L 580,100"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth={54}
                strokeLinejoin="round"
              />
              <path
                d="M 55,220 L 210,220 L 365,100 L 580,100"
                fill="none"
                stroke={COLORS.sheetEdge}
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              {/* Obstáculo */}
              <rect
                x={365}
                y={156}
                width={175}
                height={95}
                rx={4}
                fill={COLORS.obstacleFill}
                stroke={COLORS.obstacleStroke}
                strokeWidth={1.5}
              />
              <text x={452} y={208} textAnchor="middle" fontSize={12} fontWeight={600} fill="#334155">
                Obstáculo / Pilar
              </text>
              <DimensionLabel
                x1={210}
                y1={248}
                x2={365}
                y2={248}
                label={`E = ${formatMm(recuoE)} mm`}
                offset={24}
              />
              <DimensionLabel
                x1={580}
                y1={100}
                x2={580}
                y2={220}
                label={`D = ${formatNum(deslocamentoD)}`}
                offset={12}
                vertical
              />
              <text x={320} y={36} textAnchor="middle" fontSize={12} fontWeight={600} fill={COLORS.dimText}>
                Desvio em {formatNum(angulo)}° · Δ entre marcas = {formatMm(deltaEntreMarcas)} mm · Recuo E = {formatMm(recuoE)} mm
              </text>
            </g>
          )}
        </svg>
      );
    }

    if (activeCase === 'salto_obstaculos') {
      const { alturaH, patamarP, larguraV, cotaDobra2, cotaDobra3, cotaDobra4, ocupacaoSoloTotal, rampaL, recuoSoloE } =
        saltoObstaculos;

      return (
        <svg viewBox="0 0 640 310" className="w-full h-auto" role="img" aria-label="Diagrama técnico de salto de obstáculos">
          <defs>
            <pattern id="hatchPattern" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke={COLORS.wasteStroke} strokeWidth="2" strokeOpacity="0.45" />
            </pattern>
          </defs>

          {subView === 'principal' ? (
            <>
              {/* Perfil lateral montado */}
              <path
                d="M 45,230 L 140,230 L 240,100 L 400,100 L 500,230 L 595,230"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth={30}
                strokeLinejoin="round"
              />
              <path
                d="M 45,230 L 140,230 L 240,100 L 400,100 L 500,230 L 595,230"
                fill="none"
                stroke={COLORS.sheetEdge}
                strokeWidth={1.5}
              />
              {/* Obstáculo */}
              <rect
                x={245}
                y={145}
                width={150}
                height={95}
                rx={4}
                fill={COLORS.obstacleFill}
                stroke={COLORS.obstacleStroke}
                strokeWidth={1.5}
              />
              <text x={320} y={196} textAnchor="middle" fontSize={12} fontWeight={600} fill="#334155">
                Obstáculo
              </text>

              {/* Bolinhas numeradas 1 a 4 */}
              {[
                { x: 140, y: 230, n: '1' },
                { x: 240, y: 100, n: '2' },
                { x: 400, y: 100, n: '3' },
                { x: 500, y: 230, n: '4' },
              ].map((pt) => (
                <g key={pt.n}>
                  <circle cx={pt.x} cy={pt.y} r={11} fill="#0f172a" />
                  <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize={10.5} fill="#ffffff" fontWeight={700}>
                    {pt.n}
                  </text>
                </g>
              ))}

              <DimensionLabel x1={240} y1={84} x2={400} y2={84} label={`P = ${formatNum(patamarP)} mm`} offset={-26} color={COLORS.fold} />
              <DimensionLabel x1={140} y1={246} x2={500} y2={246} label={`Solo: ${formatMm(ocupacaoSoloTotal)} mm (E=${formatMm(recuoSoloE)})`} offset={26} />
              <DimensionLabel x1={100} y1={100} x2={100} y2={230} label={`H ${formatNum(alturaH)}`} offset={-18} vertical />
              <text x={175} y={158} textAnchor="end" fontSize={11} fontFamily="JetBrains Mono, monospace" fontWeight={600} fill={COLORS.wasteStroke}>
                L = {formatMm(rampaL)} mm
              </text>
            </>
          ) : (
            /* Traçado das 4 linhas de dobra na aba */
            <>
              <rect x={45} y={82} width={540} height={116} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              <rect x={45} y={82} width={540} height={10} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <rect x={45} y={198} width={540} height={20} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              <TrayPerforations x={50} y={96} w={530} h={94} rows={2} />

              {[
                { x: 115, n: '1', cota: '0', isV: true },
                { x: 245, n: '2', cota: formatMm(cotaDobra2), isV: false },
                { x: 385, n: '3', cota: formatMm(cotaDobra3), isV: false },
                { x: 515, n: '4', cota: formatMm(cotaDobra4), isV: true },
              ].map((b) => (
                <g key={b.n}>
                  <line x1={b.x} y1={68} x2={b.x} y2={225} stroke={COLORS.fold} strokeWidth={1.5} strokeDasharray="5 4" />
                  {b.isV ? (
                    <>
                      <polygon
                        points={`${b.x - 28},82 ${b.x + 28},82 ${b.x},198`}
                        fill="url(#hatchPattern)"
                      />
                      <polyline
                        points={`${b.x - 28},82 ${b.x},198 ${b.x + 28},82`}
                        fill="none"
                        stroke={COLORS.cut}
                        strokeWidth={2.8}
                      />
                    </>
                  ) : (
                    <line x1={b.x} y1={82} x2={b.x} y2={198} stroke={COLORS.cut} strokeWidth={3} />
                  )}
                  <circle cx={b.x} cy={244} r={11} fill="#0f172a" />
                  <text x={b.x} y={248} textAnchor="middle" fontSize={10.5} fill="#ffffff" fontWeight={700}>
                    {b.n}
                  </text>
                  <text x={b.x} y={272} textAnchor="middle" fontSize={11} fontFamily="JetBrains Mono, monospace" fontWeight={600} fill={COLORS.dimText}>
                    {b.cota}
                  </text>
                </g>
              ))}
              <text x={115} y={56} textAnchor="middle" fontSize={11} fontFamily="JetBrains Mono, monospace" fontWeight={600} fill={COLORS.wasteStroke}>
                V = {formatMm(larguraV)} mm
              </text>
              <text x={515} y={56} textAnchor="middle" fontSize={11} fontFamily="JetBrains Mono, monospace" fontWeight={600} fill={COLORS.wasteStroke}>
                V = {formatMm(larguraV)} mm
              </text>
              <text x={320} y={296} textAnchor="middle" fontSize={11} fill="#475569">
                Cotas no fundo medidas a partir da dobra 1 (mm) · Dobras 1 e 4: V · Dobras 2 e 3: corte reto
              </text>
            </>
          )}
        </svg>
      );
    }

    if (activeCase === 'reducao') {
      const { tipo, larguraMaior, larguraMenor, encaixeC, recuoD, marcoA, fimDoVies } = reducao;
      const isCentrada = tipo === 'centrada';
      const topCutPx = isCentrada ? 36 : 70;
      const botCutPx = isCentrada ? 36 : 0;

      return (
        <svg viewBox="0 0 640 310" className="w-full h-auto" role="img" aria-label="Diagrama técnico de redução">
          <defs>
            <pattern id="hatchPattern" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke={COLORS.wasteStroke} strokeWidth="2" strokeOpacity="0.45" />
            </pattern>
          </defs>

          {subView === 'principal' ? (
            <>
              {/* Chapa principal (extremidade à direita) */}
              <rect x={85} y={70} width={455} height={160} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              <rect x={85} y={58} width={455} height={12} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <rect x={85} y={230} width={455} height={12} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <TrayPerforations x={92} y={78} w={440} h={144} rows={4} />

              {/* Área recortada lado superior */}
              {topCutPx > 0 && (
                <>
                  <polygon
                    points={`245,70 335,${70 + topCutPx} 540,${70 + topCutPx} 540,70`}
                    fill="url(#hatchPattern)"
                  />
                  <polyline
                    points={`245,70 335,${70 + topCutPx} 540,${70 + topCutPx}`}
                    fill="none"
                    stroke={COLORS.cut}
                    strokeWidth={3}
                  />
                  <line x1={245} y1={58} x2={540} y2={58} stroke={COLORS.cut} strokeWidth={3} />
                </>
              )}

              {/* Área recortada lado inferior (se centrada) */}
              {botCutPx > 0 && (
                <>
                  <polygon
                    points={`245,230 335,${230 - botCutPx} 540,${230 - botCutPx} 540,230`}
                    fill="url(#hatchPattern)"
                  />
                  <polyline
                    points={`245,230 335,${230 - botCutPx} 540,${230 - botCutPx}`}
                    fill="none"
                    stroke={COLORS.cut}
                    strokeWidth={3}
                  />
                  <line x1={245} y1={242} x2={540} y2={242} stroke={COLORS.cut} strokeWidth={3} />
                </>
              )}

              {/* Linhas de dobra na aba (A e c) */}
              <line x1={245} y1={48} x2={245} y2={76} stroke={COLORS.fold} strokeWidth={2} strokeDasharray="4 3" />
              <line x1={385} y1={48} x2={385} y2={76} stroke={COLORS.fold} strokeWidth={2} strokeDasharray="4 3" />
              <line x1={245} y1={224} x2={245} y2={252} stroke={COLORS.fold} strokeWidth={2} strokeDasharray="4 3" />
              <line x1={385} y1={224} x2={385} y2={252} stroke={COLORS.fold} strokeWidth={2} strokeDasharray="4 3" />

              {/* Cotas */}
              <DimensionLabel x1={245} y1={56} x2={540} y2={56} label={`A = ${formatMm(marcoA)}`} offset={-26} color={COLORS.wasteStroke} />
              <DimensionLabel x1={385} y1={56} x2={540} y2={56} label={`c = ${formatNum(encaixeC)}`} offset={-8} color={COLORS.fold} />
              <DimensionLabel x1={335} y1={242} x2={540} y2={242} label={`Fim viés: ${formatMm(fimDoVies)}`} offset={28} color={COLORS.cut} />
              <DimensionLabel x1={85} y1={70} x2={85} y2={230} label={`l ${formatNum(larguraMaior)}`} offset={-14} vertical />
              <DimensionLabel x1={540} y1={70} x2={540} y2={70 + topCutPx} label={`d ${formatMm(recuoD)}`} offset={14} vertical color={COLORS.wasteStroke} />
              <text x={548} y={165} fontSize={11} fontFamily="JetBrains Mono, monospace" fontWeight={600} fill="#334155">
                → {formatNum(larguraMenor)} mm
              </text>
            </>
          ) : (
            /* Vista lateral da aba dobrada */
            <g>
              <text x={45} y={38} fontSize={12} fontWeight={600} fill={COLORS.dimText}>
                {isCentrada ? 'As duas abas da eletrocalha maior' : 'Apenas a aba do lado da redução (a outra fica reta)'}
              </text>
              <rect x={60} y={85} width={500} height={115} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
              <rect x={60} y={85} width={500} height={12} fill="#cbd5e1" stroke={COLORS.sheetEdge} strokeWidth={1} />
              <TrayPerforations x={66} y={102} w={488} h={92} rows={2} />

              {/* Corte na base da aba */}
              <line x1={220} y1={200} x2={560} y2={200} stroke={COLORS.cut} strokeWidth={3.5} />
              {/* Entalhes na borda de segurança em A e c */}
              <line x1={220} y1={78} x2={220} y2={100} stroke={COLORS.cut} strokeWidth={3} />
              <line x1={380} y1={78} x2={380} y2={100} stroke={COLORS.cut} strokeWidth={3} />
              <line x1={220} y1={85} x2={220} y2={210} stroke={COLORS.fold} strokeWidth={1.75} strokeDasharray="5 4" />
              <line x1={380} y1={85} x2={380} y2={210} stroke={COLORS.fold} strokeWidth={1.75} strokeDasharray="5 4" />

              <DimensionLabel x1={220} y1={85} x2={560} y2={85} label={`Marco A = ${formatMm(marcoA)} mm`} offset={-28} color={COLORS.wasteStroke} />
              <DimensionLabel x1={380} y1={85} x2={560} y2={85} label={`Encaixe c = ${formatNum(encaixeC)} mm`} offset={-8} color={COLORS.fold} />
              <text x={300} y={248} textAnchor="middle" fontSize={11.5} fill="#475569">
                Corte a base da aba de A até a extremidade sem cortar a aba; entalhe a borda de segurança nas 2 dobras.
              </text>
            </g>
          )}
        </svg>
      );
    }

    // Junção em T e Cruzamento
    const {
      variante,
      larguraFundo,
      asaRemovidaPrincipal,
      dobraAtiva,
      reforcoGousset,
      orelhaE,
      asaCortadaAlem,
      larguraFuro,
      profundidadeCobertura,
    } = teeCruz;
    const isCruz = variante === 'cruz';

    return (
      <svg viewBox="0 0 640 320" className="w-full h-auto" role="img" aria-label="Diagrama técnico de junção em T ou Cruz">
        <defs>
          <pattern id="hatchOrange" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke={COLORS.holeStroke} strokeWidth="2" strokeOpacity="0.45" />
          </pattern>
        </defs>

        {subView === 'principal' ? (
          /* Conjunto Montado (T ou Cruz) */
          <g>
            {/* Calha principal */}
            <rect x={60} y={isCruz ? 115 : 42} width={520} height={82} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
            <TrayPerforations x={66} y={isCruz ? 120 : 47} w={508} h={72} rows={2} />

            {/* Ramo inferior (sempre presente) */}
            <polygon
              points={`272,${isCruz ? 288 : 265} 368,${isCruz ? 288 : 265} 368,${isCruz ? 255 : 225} 495,${isCruz ? 197 : 124} 450,${isCruz ? 197 : 124} 320,${isCruz ? 255 : 225} 190,${isCruz ? 197 : 124} 145,${isCruz ? 197 : 124} 272,${isCruz ? 255 : 225}`}
              fill="#cbd5e1"
              stroke={COLORS.sheetEdge}
              strokeWidth={1.5}
            />
            {/* Furo central inferior a cobrir */}
            <polygon
              points={`190,${isCruz ? 197 : 124} 450,${isCruz ? 197 : 124} 320,${isCruz ? 255 : 225}`}
              fill="url(#hatchOrange)"
              stroke={COLORS.holeStroke}
              strokeWidth={2}
              strokeDasharray="5 4"
            />
            <text
              x={320}
              y={isCruz ? 222 : 168}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fill={COLORS.holeStroke}
            >
              Furo: {formatMm(larguraFuro)} × {profundidadeCobertura} mm
            </text>

            {/* Ramo superior se Cruz */}
            {isCruz && (
              <>
                <polygon
                  points="272,22 368,22 368,55 495,115 450,115 320,55 190,115 145,115 272,55"
                  fill="#cbd5e1"
                  stroke={COLORS.sheetEdge}
                  strokeWidth={1.5}
                />
                <polygon
                  points="190,115 450,115 320,55"
                  fill="url(#hatchOrange)"
                  stroke={COLORS.holeStroke}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
                <text x={320} y={96} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={COLORS.holeStroke}>
                  2º furo a cobrir
                </text>
              </>
            )}

            <text x={320} y={306} textAnchor="middle" fontSize={11} fill="#475569">
              Principal: asa removida 3×l = {formatNum(asaRemovidaPrincipal)} mm · Reforço 45° = {formatMm(reforcoGousset)} mm · Orelha = {formatMm(orelhaE)} mm
            </text>
          </g>
        ) : (
          /* Detalhe de corte no Principal e no Ramal */
          <g>
            {/* Calha Principal (esq) */}
            <text x={165} y={30} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={COLORS.dimText}>
              Principal (asa removida 3×l)
            </text>
            <rect x={45} y={62} width={240} height={116} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
            <TrayPerforations x={50} y={68} w={230} h={104} rows={3} />
            <line x1={165} y1={48} x2={165} y2={192} stroke={COLORS.fold} strokeWidth={1.5} strokeDasharray="5 4" />
            {/* Corte inferior (e superior se cruz) */}
            <line x1={85} y1={178} x2={245} y2={178} stroke={COLORS.cut} strokeWidth={3.5} />
            <line x1={85} y1={170} x2={85} y2={185} stroke={COLORS.cut} strokeWidth={3} />
            <line x1={245} y1={170} x2={245} y2={185} stroke={COLORS.cut} strokeWidth={3} />
            {isCruz && (
              <>
                <line x1={85} y1={62} x2={245} y2={62} stroke={COLORS.cut} strokeWidth={3.5} />
                <line x1={85} y1={55} x2={85} y2={70} stroke={COLORS.cut} strokeWidth={3} />
                <line x1={245} y1={55} x2={245} y2={70} stroke={COLORS.cut} strokeWidth={3} />
              </>
            )}
            <DimensionLabel x1={85} y1={182} x2={245} y2={182} label={`3×l = ${formatNum(asaRemovidaPrincipal)}`} offset={24} color={COLORS.cut} />

            {/* Ramal (dir) */}
            <text x={455} y={30} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={COLORS.dimText}>
              {isCruz ? 'Cada Ramo da Cruz (×2)' : 'Ramal da Junção em T'}
            </text>
            <rect x={335} y={62} width={250} height={116} fill={COLORS.sheetBg} stroke={COLORS.sheetEdge} strokeWidth={1.5} />
            <TrayPerforations x={340} y={68} w={240} h={104} rows={3} />
            {/* Linha de dobra e corte central */}
            <line x1={385} y1={48} x2={385} y2={192} stroke={COLORS.fold} strokeWidth={1.5} strokeDasharray="5 4" />
            <line x1={385} y1={62} x2={385} y2={178} stroke={COLORS.cut} strokeWidth={3} />
            <line x1={385} y1={120} x2={585} y2={120} stroke={COLORS.cut} strokeWidth={3} />
            {/* Separação orelha e sobra */}
            <line x1={525} y1={48} x2={525} y2={76} stroke={COLORS.fold} strokeWidth={1.5} strokeDasharray="4 3" />
            <line x1={525} y1={164} x2={525} y2={192} stroke={COLORS.fold} strokeWidth={1.5} strokeDasharray="4 3" />
            {asaCortadaAlem > 0 && !isCruz && (
              <>
                <line x1={555} y1={54} x2={555} y2={76} stroke={COLORS.cut} strokeWidth={2.5} />
                <line x1={555} y1={164} x2={555} y2={186} stroke={COLORS.cut} strokeWidth={2.5} />
              </>
            )}

            <DimensionLabel x1={385} y1={62} x2={525} y2={62} label={`Ref. ${formatMm(reforcoGousset)}`} offset={-18} color={COLORS.fold} />
            <DimensionLabel x1={385} y1={178} x2={585} y2={178} label={`Dobra ${formatMm(dobraAtiva)}`} offset={24} color={COLORS.cut} />
            <text x={555} y={48} textAnchor="middle" fontSize={10} fontFamily="JetBrains Mono, monospace" fill="#334155">
              e {formatMm(orelhaE)}
            </text>
            <text x={455} y={248} textAnchor="middle" fontSize={11} fill="#475569">
              Largura l = {formatNum(larguraFundo)} mm · {isCruz ? 'Nada a cortar além da orelha na Cruz' : `Cortar além da orelha: ${formatMm(asaCortadaAlem)} mm`}
            </text>
          </g>
        )}
      </svg>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-1 rounded-full bg-[#be185d] inline-block" />
            Corte esmerilhadeira
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-[#2563eb] inline-block" />
            Dobra / eixo
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-xs border border-amber-600 bg-amber-500/20 inline-block" />
            Queda / abertura
          </span>
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 rounded-md">
          <button
            type="button"
            onClick={() => setSubView('principal')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              subView === 'principal'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {activeCase === 'subida_descida'
              ? 'Traçado na aba'
              : activeCase === 'cotovelo_plano'
              ? 'Vista do fundo'
              : activeCase === 'deslocamento_plano'
              ? 'Traçado reto'
              : activeCase === 'salto_obstaculos'
              ? 'Perfil montado'
              : activeCase === 'reducao'
              ? 'Traçado no fundo'
              : 'Conjunto montado'}
          </button>
          <button
            type="button"
            onClick={() => setSubView('detalhe')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              subView === 'detalhe'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {activeCase === 'subida_descida'
              ? 'Perfil dobrado'
              : activeCase === 'cotovelo_plano'
              ? 'Vista das abas'
              : activeCase === 'deslocamento_plano'
              ? 'Desvio montado'
              : activeCase === 'salto_obstaculos'
              ? '4 dobras na aba'
              : activeCase === 'reducao'
              ? 'Corte nas abas'
              : 'Cortes principal / ramal'}
          </button>
        </div>
      </div>

      <div className="p-4 bg-white">{renderSvgContent()}</div>
    </div>
  );
};
