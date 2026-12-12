import React, { useMemo, useState } from 'react';
import { CASE_META, CaseId, SiteCutItem } from '../lib/cableTrayMath';
import { Check, Download, Plus, Printer, Search, Trash2 } from 'lucide-react';

interface SiteListViewProps {
  items: SiteCutItem[];
  onToggleDone: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onAddManual: (item: Omit<SiteCutItem, 'id' | 'criadoEm'>) => void;
  onGoToCalculator: (caso: CaseId) => void;
}

export const SiteListView: React.FC<SiteListViewProps> = ({
  items,
  onToggleDone,
  onDelete,
  onClearAll,
  onAddManual,
  onGoToCalculator,
}) => {
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'todos' | 'pendentes' | 'concluidos'>('todos');
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualForm, setManualForm] = useState({
    local: '',
    caso: 'cotovelo_plano' as CaseId,
    dimensaoPrincipal: 'l = 200 mm',
    angulo: '45°',
    cotasPrincipais: 'B = 165,7 mm (82,8 mm cada lado)',
    observacoes: 'Tala de ângulo + parafuso na sobreposição',
  });

  const filtered = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return items.filter((item) => {
      if (filtroStatus === 'pendentes' && item.concluido) return false;
      if (filtroStatus === 'concluidos' && !item.concluido) return false;
      if (!q) return true;
      return (
        item.local.toLowerCase().includes(q) ||
        item.casoLabel.toLowerCase().includes(q) ||
        item.cotasPrincipais.toLowerCase().includes(q) ||
        item.observacoes.toLowerCase().includes(q)
      );
    });
  }, [items, busca, filtroStatus]);

  const exportCsv = () => {
    const headers = ['Local', 'Caso', 'h ou l', 'Ângulo', 'Cotas de Marcação', 'Observações', 'Status'];
    const rows = items.map((it) => [
      it.local,
      it.casoLabel,
      it.dimensaoPrincipal,
      it.angulo,
      it.cotasPrincipais,
      it.observacoes,
      it.concluido ? 'Concluído' : 'Pendente',
    ]);
    const csvContent = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lista-cortes-eletrocalha.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddManual({
      local: manualForm.local.trim() || 'Trecho sem nome',
      caso: manualForm.caso,
      casoLabel: CASE_META[manualForm.caso].tituloCurto,
      dimensaoPrincipal: manualForm.dimensaoPrincipal.trim(),
      angulo: manualForm.angulo.trim(),
      cotasPrincipais: manualForm.cotasPrincipais.trim(),
      observacoes: manualForm.observacoes.trim(),
      concluido: false,
    });
    setManualForm((p) => ({ ...p, local: '' }));
    setShowManualForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dimensões do meu canteiro de obras</h1>
          <p className="text-sm text-slate-600 mt-1">
            Registre e confira todas as medidas antes de iniciar o corte com a esmerilhadeira (salvo automaticamente no navegador).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowManualForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Entrada manual
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 disabled:opacity-40 rounded-md cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 rounded-md cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir ficha
          </button>
        </div>
      </div>

      {showManualForm && (
        <form onSubmit={handleManualSubmit} className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 no-print">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Local / trecho na obra</label>
              <input
                type="text"
                required
                placeholder="Ex: Subida para cobertura bloco B"
                value={manualForm.local}
                onChange={(e) => setManualForm((p) => ({ ...p, local: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de corte</label>
              <select
                value={manualForm.caso}
                onChange={(e) => setManualForm((p) => ({ ...p, caso: e.target.value as CaseId }))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
              >
                {(Object.keys(CASE_META) as CaseId[]).map((cid) => (
                  <option key={cid} value={cid}>
                    {CASE_META[cid].tituloCurto}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">h ou l (mm)</label>
              <input
                type="text"
                value={manualForm.dimensaoPrincipal}
                onChange={(e) => setManualForm((p) => ({ ...p, dimensaoPrincipal: e.target.value }))}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ângulo (α)</label>
              <input
                type="text"
                value={manualForm.angulo}
                onChange={(e) => setManualForm((p) => ({ ...p, angulo: e.target.value }))}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cotas de marcação</label>
              <input
                type="text"
                value={manualForm.cotasPrincipais}
                onChange={(e) => setManualForm((p) => ({ ...p, cotasPrincipais: e.target.value }))}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Observações / talas</label>
              <input
                type="text"
                value={manualForm.observacoes}
                onChange={(e) => setManualForm((p) => ({ ...p, observacoes: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowManualForm(false)}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 cursor-pointer"
            >
              Salvar item
            </button>
          </div>
        </form>
      )}

      {/* Filtros */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por trecho, caso ou cota..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-md"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-md">
              {(['todos', 'pendentes', 'concluidos'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFiltroStatus(st)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    filtroStatus === st ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st === 'todos' ? `Todos (${items.length})` : st === 'pendentes' ? 'Pendentes' : 'Concluídos'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-red-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              Limpar lista
            </button>
          </div>
        </div>
      )}

      {/* Tabela / Estado Vazio */}
      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center space-y-3">
          <div className="text-base font-semibold text-slate-900">Sua ficha de obra está vazia</div>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Calcule qualquer subida, cotovelo, deslocamento, salto, redução ou derivação em T/Cruz e clique em &ldquo;Adicionar à lista da obra&rdquo; para montar seu plano de corte.
          </p>
          <button
            type="button"
            onClick={() => onGoToCalculator('subida_descida')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 cursor-pointer"
          >
            Ir para as calculadoras
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold no-print w-10">Feito</th>
                  <th className="px-4 py-3 font-semibold">Local / Trecho</th>
                  <th className="px-4 py-3 font-semibold">Caso</th>
                  <th className="px-4 py-3 font-semibold">h ou l</th>
                  <th className="px-4 py-3 font-semibold">α</th>
                  <th className="px-4 py-3 font-semibold">Cotas de marcação</th>
                  <th className="px-4 py-3 font-semibold">Observações</th>
                  <th className="px-4 py-3 font-semibold text-right no-print">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-slate-50/80 ${item.concluido ? 'opacity-60 bg-slate-50/40' : ''}`}
                  >
                    <td className="px-4 py-3 no-print">
                      <button
                        type="button"
                        onClick={() => onToggleDone(item.id)}
                        aria-label={item.concluido ? 'Marcar como pendente' : 'Marcar como concluído'}
                        className={`w-5 h-5 rounded border flex items-center justify-center cursor-pointer ${
                          item.concluido
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {item.concluido && <Check className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                    <td className={`px-4 py-3 font-medium text-slate-900 ${item.concluido ? 'line-through' : ''}`}>
                      {item.local}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{item.casoLabel}</td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-800 whitespace-nowrap">{item.dimensaoPrincipal}</td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-800 whitespace-nowrap">{item.angulo}</td>
                    <td className="px-4 py-3 font-mono-tabular font-semibold text-slate-900">{item.cotasPrincipais}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{item.observacoes}</td>
                    <td className="px-4 py-3 text-right no-print">
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        aria-label="Excluir item"
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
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
