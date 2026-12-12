import React, { useMemo, useState } from 'react';
import {
  RaioCaboInput,
  STANDARD_TRAY_WIDTHS,
  calcularRaioCabo,
  formatMm,
  formatNum,
} from '../lib/cableTrayMath';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export const CableRadiusView: React.FC = () => {
  const [input, setInput] = useState<RaioCaboInput>({
    modo: 'fator',
    diametroCabo: 28,
    fatorK: 8,
    raioDireto: 224,
    larguraCalha: 200,
    espacamentoDobrasS: 300,
    anguloDobra: 45,
  });

  const result = useMemo(() => calcularRaioCabo(input), [input]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Verificação do raio mínimo de curvatura do cabo</h1>
        <p className="text-sm text-slate-600 mt-1">
          Um corte limpo não basta: o cabo mais grosso do feixe precisa contornar a curva sem ultrapassar o raio mínimo permitido pelo fabricante (R = k × Ø).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Parâmetros */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <div>
            <span className="block text-sm font-medium text-slate-800 mb-1.5">Como informar o requisito do cabo</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setInput((p) => ({ ...p, modo: 'fator' }))}
                className={`py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  input.modo === 'fator' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Por fator (k × Ø)
              </button>
              <button
                type="button"
                onClick={() => setInput((p) => ({ ...p, modo: 'direto' }))}
                className={`py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  input.modo === 'direto' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Raio direto (R)
              </button>
            </div>
          </div>

          {input.modo === 'fator' ? (
            <>
              <div>
                <label htmlFor="cabo-diam" className="block text-sm font-medium text-slate-800 mb-1">
                  Diâmetro externo do maior cabo (Ø)
                </label>
                <div className="relative">
                  <input
                    id="cabo-diam"
                    type="number"
                    min={1}
                    max={200}
                    step={0.5}
                    value={input.diametroCabo}
                    onChange={(e) => setInput((p) => ({ ...p, diametroCabo: parseFloat(e.target.value) || 1 }))}
                    className="w-full px-3 py-2 pr-12 text-sm font-mono-tabular border border-slate-300 rounded-md"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-mono text-slate-500">mm</span>
                </div>
              </div>

              <div>
                <label htmlFor="cabo-k" className="block text-sm font-medium text-slate-800 mb-1">
                  Multiplicador do fabricante (k)
                </label>
                <div className="relative">
                  <input
                    id="cabo-k"
                    type="number"
                    min={1}
                    max={30}
                    step={1}
                    value={input.fatorK}
                    onChange={(e) => setInput((p) => ({ ...p, fatorK: parseFloat(e.target.value) || 1 }))}
                    className="w-full px-3 py-2 pr-12 text-sm font-mono-tabular border border-slate-300 rounded-md"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-mono text-slate-500">× Ø</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {[4, 6, 8, 10, 12, 15].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setInput((p) => ({ ...p, fatorK: k }))}
                      className={`px-2 py-1 text-xs font-mono-tabular rounded border cursor-pointer ${
                        input.fatorK === k ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {k}×
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div>
              <label htmlFor="cabo-rdireto" className="block text-sm font-medium text-slate-800 mb-1">
                Raio mínimo informado no catálogo (R)
              </label>
              <div className="relative">
                <input
                  id="cabo-rdireto"
                  type="number"
                  min={10}
                  max={2000}
                  step={5}
                  value={input.raioDireto}
                  onChange={(e) => setInput((p) => ({ ...p, raioDireto: parseFloat(e.target.value) || 10 }))}
                  className="w-full px-3 py-2 pr-12 text-sm font-mono-tabular border border-slate-300 rounded-md"
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono text-slate-500">mm</span>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 space-y-4">
            <div>
              <label htmlFor="cabo-l" className="block text-sm font-medium text-slate-800 mb-1">
                Largura da eletrocalha (l)
              </label>
              <div className="relative">
                <input
                  id="cabo-l"
                  type="number"
                  min={25}
                  max={1200}
                  value={input.larguraCalha}
                  onChange={(e) => setInput((p) => ({ ...p, larguraCalha: parseFloat(e.target.value) || 50 }))}
                  className="w-full px-3 py-2 pr-12 text-sm font-mono-tabular border border-slate-300 rounded-md"
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono text-slate-500">mm</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {STANDARD_TRAY_WIDTHS.slice(1, 7).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, larguraCalha: l }))}
                    className={`px-2 py-1 text-xs font-mono-tabular rounded border cursor-pointer ${
                      input.larguraCalha === l ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cabo-s" className="block text-sm font-medium text-slate-800 mb-1">
                  Espaçamento (S)
                </label>
                <input
                  id="cabo-s"
                  type="number"
                  min={20}
                  max={2000}
                  step={10}
                  value={input.espacamentoDobrasS}
                  onChange={(e) => setInput((p) => ({ ...p, espacamentoDobrasS: parseFloat(e.target.value) || 100 }))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="cabo-ang" className="block text-sm font-medium text-slate-800 mb-1">
                  Ângulo dobra (α)
                </label>
                <input
                  id="cabo-ang"
                  type="number"
                  min={5}
                  max={90}
                  step={0.5}
                  value={input.anguloDobra}
                  onChange={(e) => setInput((p) => ({ ...p, anguloDobra: parseFloat(e.target.value) || 45 }))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Resultado e Comparação */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-amber-900">Raio mínimo exigido pelo cabo</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono-tabular text-slate-900">
                  {formatMm(result.raioMinimoExigido)}
                </span>
                <span className="text-sm font-mono text-slate-600">mm</span>
              </div>
            </div>
            <div className="text-xs text-slate-700 font-mono-tabular">
              {input.modo === 'fator'
                ? `R = ${formatNum(result.fatorK)} × ${formatNum(result.diametroCabo)} mm`
                : 'Valor direto do fabricante'}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
              <span className="text-sm font-semibold text-slate-900">Comparação com as configurações de corte e dobra</span>
            </div>
            <div className="divide-y divide-slate-200">
              {result.comparacoes.map((item) => (
                <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900">{item.titulo}</div>
                    <div className="text-xs text-slate-600">{item.observacao}</div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right font-mono-tabular">
                      <div className="text-xs text-slate-500">Raio útil</div>
                      <div className="text-sm font-bold text-slate-900">
                        {item.raioDisponivel !== null ? `${formatMm(item.raioDisponivel)} mm` : '—'}
                      </div>
                    </div>
                    {item.atende ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        Atende
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold bg-red-50 text-red-800 border border-red-200">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-700" />
                        Insuficiente
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs text-slate-700">
            <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm">
              <Info className="w-4 h-4 text-slate-700" />
              <span>Como ganhar raio na obra (Pág. 18)</span>
            </div>
            <p>• Uma dobra única de 90° é a mais compacta. Dividida em várias dobras espaçadas de S, libera muito mais raio.</p>
            <p>• Um ângulo menor por dobra (ex.: 30° em vez de 45°) no deslocamento plano aumenta consideravelmente o raio do cabo.</p>
            <p>• Antes de parafusar definitivamente, passe manualmente o cabo mais grosso pelo trecho dobrado. Se encontrar resistência na borda, refaça com mais dobras.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
