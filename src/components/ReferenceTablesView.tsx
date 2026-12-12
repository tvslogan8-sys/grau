import React, { useState } from 'react';
import {
  CaseId,
  STANDARD_ANGLES,
  STANDARD_TRAY_WIDTHS,
  STANDARD_WING_HEIGHTS,
  calcularCoeficientes,
  calcularCotoveloPlano,
  calcularDeslocamentoPlano,
  calcularReducao,
  calcularSaltoObstaculos,
  calcularSubidaDescida,
  calcularTeeCruz,
  formatCoef,
  formatMm,
  formatNum,
} from '../lib/cableTrayMath';

type TableTab =
  | 'coeficientes'
  | 'subida_descida'
  | 'cotovelo_plano'
  | 'deslocamento_plano'
  | 'salto_obstaculos'
  | 'reducao'
  | 'tee_cruz';

interface ReferenceTablesViewProps {
  onApplyPreset: (targetCase: CaseId, payload: Record<string, unknown>) => void;
}

const DESLOCAMENTO_D_LIST = [100, 200, 300, 400, 600] as const;
const DESLOCAMENTO_L_LIST = [100, 200, 300] as const;
const SALTO_H_LIST = [50, 100, 150, 200, 250, 300, 400, 500, 600] as const;
const SALTO_ANGLES = [15, 22.5, 30, 45, 60] as const;
const REDUCAO_PAIRS: ReadonlyArray<[number, number]> = [
  [150, 100],
  [200, 100],
  [200, 150],
  [300, 100],
  [300, 150],
  [300, 200],
  [400, 300],
  [500, 300],
  [600, 400],
];
const TEE_WIDTHS = [50, 100, 150, 200, 300, 400, 500, 600] as const;

export const ReferenceTablesView: React.FC<ReferenceTablesViewProps> = ({ onApplyPreset }) => {
  const [activeTab, setActiveTab] = useState<TableTab>('coeficientes');

  const tabs: { id: TableTab; label: string }[] = [
    { id: 'coeficientes', label: 'Coeficientes' },
    { id: 'subida_descida', label: 'Subida e Descida' },
    { id: 'cotovelo_plano', label: 'Cotovelo Plano' },
    { id: 'deslocamento_plano', label: 'Deslocamento Plano' },
    { id: 'salto_obstaculos', label: 'Salto de Obstáculos' },
    { id: 'reducao', label: 'Redução Centrada' },
    { id: 'tee_cruz', label: 'Junção T e Cruz' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tabelas rápidas de referência</h1>
          <p className="text-sm text-slate-600 mt-1">
            Valores exatos sem arredondamento manual. Clique em qualquer linha ou célula para carregar diretamente na calculadora.
          </p>
        </div>
      </div>

      {/* Sub-navegação de tabelas */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 rounded-lg">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === t.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'coeficientes' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">Os coeficientes trigonométricos (Pág. 4)</span>
            <span className="text-xs text-slate-500">Mantenha 4 casas decimais ao multiplicar manualmente</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-900 text-white text-xs">
                <tr>
                  <th className="px-4 py-3 font-semibold">Fórmula / Ângulo α</th>
                  {STANDARD_ANGLES.map((a) => (
                    <th key={a} className={`px-4 py-3 text-right font-mono-tabular ${a === 45 ? 'bg-amber-500 text-slate-950 font-bold' : ''}`}>
                      {String(a).replace('.', ',')}°
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono-tabular">
                <tr>
                  <td className="px-4 py-3 font-sans font-medium text-slate-900">2 × tan(α / 2) — Entalhe (V ou B)</td>
                  {STANDARD_ANGLES.map((a) => (
                    <td key={a} className={`px-4 py-3 text-right ${a === 45 ? 'bg-amber-50 font-bold' : ''}`}>
                      {formatCoef(calcularCoeficientes(a).coefEntalhe)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-sans font-medium text-slate-900">1 ÷ sen(α) — Rampa inclinada (L)</td>
                  {STANDARD_ANGLES.map((a) => (
                    <td key={a} className={`px-4 py-3 text-right ${a === 45 ? 'bg-amber-50 font-bold' : ''}`}>
                      {formatCoef(calcularCoeficientes(a).coefRampa)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-sans font-medium text-slate-900">1 ÷ tan(α) — Recuo no solo (E)</td>
                  {STANDARD_ANGLES.map((a) => (
                    <td key={a} className={`px-4 py-3 text-right ${a === 45 ? 'bg-amber-50 font-bold' : ''}`}>
                      {formatCoef(calcularCoeficientes(a).coefRecuoSolo)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-sans font-medium text-slate-900">2 × sen(α / 2) — Lacuna na descida</td>
                  {STANDARD_ANGLES.map((a) => (
                    <td key={a} className={`px-4 py-3 text-right ${a === 45 ? 'bg-amber-50 font-bold' : ''}`}>
                      {formatCoef(calcularCoeficientes(a).coefAbertura)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'subida_descida' && (
        <div className="space-y-6">
          {/* Tabela Subida (V) */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
              <span className="text-sm font-semibold text-slate-900">Subida: entalhe V a remover em cada aba (mm)</span>
              <span className="ml-2 text-xs text-slate-500">V = 2 × h × tan(α/2)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-900 text-white text-xs">
                  <tr>
                    <th className="px-4 py-2.5 text-left">h \ α</th>
                    {STANDARD_ANGLES.map((a) => (
                      <th key={a} className={`px-4 py-2.5 text-right font-mono-tabular ${a === 45 ? 'bg-amber-500 text-slate-950 font-bold' : ''}`}>
                        {String(a).replace('.', ',')}°
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono-tabular">
                  {STANDARD_WING_HEIGHTS.map((h) => (
                    <tr key={h} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-bold text-slate-900">{h}</td>
                      {STANDARD_ANGLES.map((a) => {
                        const res = calcularSubidaDescida({
                          direcao: 'subida',
                          alturaAba: h,
                          anguloTotal: a,
                          numeroDobras: 1,
                          espacamentoS: 200,
                        });
                        return (
                          <td key={a} className={`px-4 py-2.5 text-right ${a === 45 ? 'bg-amber-50/70 font-semibold' : ''}`}>
                            <button
                              type="button"
                              onClick={() =>
                                onApplyPreset('subida_descida', {
                                  direcao: 'subida',
                                  alturaAba: h,
                                  anguloTotal: a,
                                  numeroDobras: 1,
                                  espacamentoS: 200,
                                })
                              }
                              className="hover:underline text-slate-800 cursor-pointer"
                              title="Abrir na calculadora"
                            >
                              {formatNum(res.larguraV, 1)}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tabela Descida (Abertura) */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
              <span className="text-sm font-semibold text-slate-900">Descida: lacuna a preencher no topo de cada aba (mm)</span>
              <span className="ml-2 text-xs text-slate-500">Abertura = 2 × h × sen(α/2)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-900 text-white text-xs">
                  <tr>
                    <th className="px-4 py-2.5 text-left">h \ α</th>
                    {STANDARD_ANGLES.map((a) => (
                      <th key={a} className={`px-4 py-2.5 text-right font-mono-tabular ${a === 45 ? 'bg-amber-500 text-slate-950 font-bold' : ''}`}>
                        {String(a).replace('.', ',')}°
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono-tabular">
                  {STANDARD_WING_HEIGHTS.map((h) => (
                    <tr key={h} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-bold text-slate-900">{h}</td>
                      {STANDARD_ANGLES.map((a) => {
                        const res = calcularSubidaDescida({
                          direcao: 'descida',
                          alturaAba: h,
                          anguloTotal: a,
                          numeroDobras: 1,
                          espacamentoS: 200,
                        });
                        return (
                          <td key={a} className={`px-4 py-2.5 text-right ${a === 45 ? 'bg-amber-50/70 font-semibold' : ''}`}>
                            <button
                              type="button"
                              onClick={() =>
                                onApplyPreset('subida_descida', {
                                  direcao: 'descida',
                                  alturaAba: h,
                                  anguloTotal: a,
                                  numeroDobras: 1,
                                  espacamentoS: 200,
                                })
                              }
                              className="hover:underline text-slate-800 cursor-pointer"
                            >
                              {formatNum(res.aberturaTopo, 1)}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cotovelo_plano' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <span className="text-sm font-semibold text-slate-900">Cotovelo plano: largura B a remover na aba interna (mm)</span>
            <span className="ml-2 text-xs text-slate-500">B = 2 × l × tan(α/2)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 text-white text-xs">
                <tr>
                  <th className="px-4 py-2.5 text-left">l \ α</th>
                  {STANDARD_ANGLES.map((a) => (
                    <th key={a} className={`px-4 py-2.5 text-right font-mono-tabular ${a === 45 ? 'bg-amber-500 text-slate-950 font-bold' : ''}`}>
                      {String(a).replace('.', ',')}°
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono-tabular">
                {STANDARD_TRAY_WIDTHS.map((l) => (
                  <tr key={l} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-bold text-slate-900">{l}</td>
                    {STANDARD_ANGLES.map((a) => {
                      const res = calcularCotoveloPlano({
                        larguraFundo: l,
                        alturaAba: 50,
                        anguloTotal: a,
                        numeroDobras: 1,
                        espacamentoS: 300,
                      });
                      return (
                        <td key={a} className={`px-4 py-2.5 text-right ${a === 45 ? 'bg-amber-50/70 font-semibold' : ''}`}>
                          <button
                            type="button"
                            onClick={() =>
                              onApplyPreset('cotovelo_plano', {
                                larguraFundo: l,
                                alturaAba: 50,
                                anguloTotal: a,
                                numeroDobras: 1,
                                espacamentoS: 300,
                              })
                            }
                            className="hover:underline text-slate-800 cursor-pointer"
                          >
                            {formatNum(res.larguraB, 1)}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'deslocamento_plano' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <span className="text-sm font-semibold text-slate-900">Deslocamento plano: distância Δ entre marcas e recuo E (mm)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 text-white text-xs">
                <tr>
                  <th rowSpan={2} className="px-4 py-2.5 text-left border-r border-slate-700">D</th>
                  <th colSpan={4} className="px-4 py-2 text-center border-r border-slate-700">α = 30°</th>
                  <th colSpan={4} className="px-4 py-2 text-center bg-amber-500 text-slate-950">α = 45°</th>
                </tr>
                <tr className="bg-slate-800">
                  {DESLOCAMENTO_L_LIST.map((l) => (
                    <th key={`30-${l}`} className="px-3 py-2 text-right font-mono-tabular">l {l}</th>
                  ))}
                  <th className="px-3 py-2 text-right font-mono-tabular border-r border-slate-700">E</th>
                  {DESLOCAMENTO_L_LIST.map((l) => (
                    <th key={`45-${l}`} className="px-3 py-2 text-right font-mono-tabular bg-amber-400 text-slate-950">l {l}</th>
                  ))}
                  <th className="px-3 py-2 text-right font-mono-tabular bg-amber-400 text-slate-950">E</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono-tabular">
                {DESLOCAMENTO_D_LIST.map((D) => (
                  <tr key={D} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-bold text-slate-900 border-r border-slate-200">{D}</td>
                    {DESLOCAMENTO_L_LIST.map((l) => {
                      const r = calcularDeslocamentoPlano({ larguraFundo: l, alturaAba: 50, deslocamentoD: D, angulo: 30 });
                      return (
                        <td key={`30-${D}-${l}`} className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => onApplyPreset('deslocamento_plano', { larguraFundo: l, alturaAba: 50, deslocamentoD: D, angulo: 30 })}
                            className="hover:underline cursor-pointer"
                          >
                            {formatNum(r.deltaEntreMarcas, 1)}
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-3 py-2.5 text-right text-slate-500 border-r border-slate-200">
                      {formatNum(calcularDeslocamentoPlano({ larguraFundo: 100, alturaAba: 50, deslocamentoD: D, angulo: 30 }).recuoE, 1)}
                    </td>
                    {DESLOCAMENTO_L_LIST.map((l) => {
                      const r = calcularDeslocamentoPlano({ larguraFundo: l, alturaAba: 50, deslocamentoD: D, angulo: 45 });
                      return (
                        <td key={`45-${D}-${l}`} className="px-3 py-2.5 text-right bg-amber-50/60 font-semibold">
                          <button
                            type="button"
                            onClick={() => onApplyPreset('deslocamento_plano', { larguraFundo: l, alturaAba: 50, deslocamentoD: D, angulo: 45 })}
                            className="hover:underline cursor-pointer"
                          >
                            {formatNum(r.deltaEntreMarcas, 1)}
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-3 py-2.5 text-right bg-amber-50/60 text-slate-600">
                      {formatNum(calcularDeslocamentoPlano({ larguraFundo: 100, alturaAba: 50, deslocamentoD: D, angulo: 45 }).recuoE, 1)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td className="px-4 py-2.5 border-r border-slate-200">B (aba)</td>
                  {DESLOCAMENTO_L_LIST.map((l) => (
                    <td key={`B30-${l}`} className="px-3 py-2.5 text-right">
                      {formatNum(calcularDeslocamentoPlano({ larguraFundo: l, alturaAba: 50, deslocamentoD: 100, angulo: 30 }).larguraB, 1)}
                    </td>
                  ))}
                  <td className="px-3 py-2.5 border-r border-slate-200" />
                  {DESLOCAMENTO_L_LIST.map((l) => (
                    <td key={`B45-${l}`} className="px-3 py-2.5 text-right bg-amber-50">
                      {formatNum(calcularDeslocamentoPlano({ larguraFundo: l, alturaAba: 50, deslocamentoD: 100, angulo: 45 }).larguraB, 1)}
                    </td>
                  ))}
                  <td className="px-3 py-2.5 bg-amber-50" />
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'salto_obstaculos' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <span className="text-sm font-semibold text-slate-900">Salto de obstáculos: rampa L (negrito) e recuo no solo E (abaixo)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 text-white text-xs">
                <tr>
                  <th className="px-4 py-2.5 text-left">H \ α</th>
                  {SALTO_ANGLES.map((a) => (
                    <th key={a} className={`px-4 py-2.5 text-right font-mono-tabular ${a === 45 ? 'bg-amber-500 text-slate-950 font-bold' : ''}`}>
                      {String(a).replace('.', ',')}°
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono-tabular">
                {SALTO_H_LIST.map((H) => (
                  <tr key={H} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-bold text-slate-900">{H}</td>
                    {SALTO_ANGLES.map((a) => {
                      const r = calcularSaltoObstaculos({ alturaH: H, patamarP: 300, alturaAba: 50, angulo: a });
                      return (
                        <td key={a} className={`px-4 py-2.5 text-right ${a === 45 ? 'bg-amber-50/70' : ''}`}>
                          <button
                            type="button"
                            onClick={() => onApplyPreset('salto_obstaculos', { alturaH: H, patamarP: 300, alturaAba: 50, angulo: a })}
                            className="text-right hover:underline cursor-pointer"
                          >
                            <div className="font-bold text-slate-900">{formatNum(r.rampaL, 1)}</div>
                            <div className="text-xs text-slate-500">{formatNum(r.recuoSoloE, 1)}</div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'reducao' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <span className="text-sm font-semibold text-slate-900">Redução centrada a 45° com encaixe c = 100 mm (Pág. 14)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 text-white text-xs">
                <tr>
                  <th className="px-4 py-2.5 text-left">Maior → Menor</th>
                  <th className="px-4 py-2.5 text-right">Recuo d</th>
                  <th className="px-4 py-2.5 text-right">Marco A</th>
                  <th className="px-4 py-2.5 text-right">Fim do viés</th>
                  <th className="px-4 py-2.5 text-right">Asa inclinada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono-tabular">
                {REDUCAO_PAIRS.map(([maior, menor]) => {
                  const r = calcularReducao({
                    tipo: 'centrada',
                    larguraMaior: maior,
                    larguraMenor: menor,
                    alturaAba: 50,
                    encaixeC: 100,
                    angulo: 45,
                  });
                  return (
                    <tr
                      key={`${maior}-${menor}`}
                      onClick={() =>
                        onApplyPreset('reducao', {
                          tipo: 'centrada',
                          larguraMaior: maior,
                          larguraMenor: menor,
                          alturaAba: 50,
                          encaixeC: 100,
                          angulo: 45,
                        })
                      }
                      className="hover:bg-amber-50/60 cursor-pointer"
                    >
                      <td className="px-4 py-2.5 font-bold text-slate-900">
                        {maior} → {menor}
                      </td>
                      <td className="px-4 py-2.5 text-right">{formatNum(r.recuoD, 1)}</td>
                      <td className="px-4 py-2.5 text-right font-semibold">{formatNum(r.marcoA, 1)}</td>
                      <td className="px-4 py-2.5 text-right">{formatNum(r.fimDoVies, 1)}</td>
                      <td className="px-4 py-2.5 text-right">{formatNum(r.asaInclinada, 1)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'tee_cruz' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <span className="text-sm font-semibold text-slate-900">Dimensões de Junção em T e Cruzamento com reforços a 45° (Pág. 16)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 text-white text-xs">
                <tr>
                  <th className="px-4 py-2.5 text-left">Cota \ Largura l</th>
                  {TEE_WIDTHS.map((l) => (
                    <th key={l} className="px-3 py-2.5 text-right font-mono-tabular">{l}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono-tabular">
                {[
                  { label: 'Asa removida no principal (3×l)', fn: (l: number) => formatNum(calcularTeeCruz({ variante: 'tee', larguraFundo: l, alturaAba: 50 }).asaRemovidaPrincipal, 1) },
                  { label: 'Dobra da junta em T (2×l)', fn: (l: number) => formatNum(calcularTeeCruz({ variante: 'tee', larguraFundo: l, alturaAba: 50 }).dobraT, 1) },
                  { label: 'Dobra da cruz (extremidade)', fn: (l: number) => formatNum(calcularTeeCruz({ variante: 'cruz', larguraFundo: l, alturaAba: 50 }).dobraCruz, 1) },
                  { label: 'Reforço (asa inclinada 45°)', fn: (l: number) => formatNum(calcularTeeCruz({ variante: 'tee', larguraFundo: l, alturaAba: 50 }).reforcoGousset, 1) },
                  { label: 'Orelha (e)', fn: (l: number) => formatNum(calcularTeeCruz({ variante: 'tee', larguraFundo: l, alturaAba: 50 }).orelhaE, 1) },
                  { label: 'Asa a cortar além da orelha (T)', fn: (l: number) => formatNum(calcularTeeCruz({ variante: 'tee', larguraFundo: l, alturaAba: 50 }).asaCortadaAlem, 1) },
                  { label: 'Largura do furo a cobrir', fn: (l: number) => formatNum(calcularTeeCruz({ variante: 'tee', larguraFundo: l, alturaAba: 50 }).larguraFuro, 1) },
                  { label: 'Profundidade / Raio estimado', fn: (l: number) => String(calcularTeeCruz({ variante: 'tee', larguraFundo: l, alturaAba: 50 }).profundidadeCobertura) },
                ].map((row) => (
                  <tr key={row.label} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">{row.label}</td>
                    {TEE_WIDTHS.map((l) => (
                      <td key={l} className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onApplyPreset('tee_cruz', { variante: 'tee', larguraFundo: l, alturaAba: 50 })}
                          className="hover:underline cursor-pointer"
                        >
                          {row.fn(l)}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
