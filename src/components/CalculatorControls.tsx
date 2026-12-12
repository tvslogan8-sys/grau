import React from 'react';
import {
  CaseId,
  CotoveloPlanoInput,
  DeslocamentoPlanoInput,
  ReducaoInput,
  STANDARD_ANGLES,
  STANDARD_TRAY_WIDTHS,
  STANDARD_WING_HEIGHTS,
  SaltoObstaculosInput,
  SubidaDescidaInput,
  TeeCruzInput,
} from '../lib/cableTrayMath';

interface PresetButtonsProps {
  values: readonly number[];
  current: number;
  unit?: string;
  onSelect: (v: number) => void;
}

const PresetButtons: React.FC<PresetButtonsProps> = ({ values, current, unit = '', onSelect }) => (
  <div className="flex flex-wrap gap-1.5 mt-1.5">
    {values.map((v) => {
      const active = Math.abs(current - v) < 0.001;
      return (
        <button
          key={v}
          type="button"
          onClick={() => onSelect(v)}
          className={`px-2 py-1 text-xs font-mono-tabular rounded border transition-colors whitespace-nowrap shrink-0 ${
            active
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:text-slate-900'
          }`}
        >
          {String(v).replace('.', ',')}
          {unit}
        </button>
      );
    })}
  </div>
);

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  unit: string;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  onChange: (val: number) => void;
  presets?: readonly number[];
  presetUnit?: string;
}

const NumberField: React.FC<NumberFieldProps> = ({
  id,
  label,
  value,
  unit,
  min = 1,
  max = 5000,
  step = 1,
  hint,
  onChange,
  presets,
  presetUnit = '',
}) => (
  <div>
    <div className="flex items-baseline justify-between gap-2 mb-1">
      <label htmlFor={id} className="text-sm font-medium text-slate-800">
        {label}
      </label>
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </div>
    <div className="relative flex items-center">
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : ''}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          if (!Number.isNaN(parsed)) onChange(parsed);
        }}
        className="w-full px-3 py-2 pr-12 text-sm font-mono-tabular bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600"
      />
      <span className="absolute right-3 text-xs font-mono text-slate-500 pointer-events-none">
        {unit}
      </span>
    </div>
    {presets && <PresetButtons values={presets} current={value} unit={presetUnit} onSelect={onChange} />}
  </div>
);

interface CalculatorControlsProps {
  activeCase: CaseId;
  subidaInput: SubidaDescidaInput;
  setSubidaInput: React.Dispatch<React.SetStateAction<SubidaDescidaInput>>;
  cotoveloInput: CotoveloPlanoInput;
  setCotoveloInput: React.Dispatch<React.SetStateAction<CotoveloPlanoInput>>;
  deslocamentoInput: DeslocamentoPlanoInput;
  setDeslocamentoInput: React.Dispatch<React.SetStateAction<DeslocamentoPlanoInput>>;
  saltoInput: SaltoObstaculosInput;
  setSaltoInput: React.Dispatch<React.SetStateAction<SaltoObstaculosInput>>;
  reducaoInput: ReducaoInput;
  setReducaoInput: React.Dispatch<React.SetStateAction<ReducaoInput>>;
  teeInput: TeeCruzInput;
  setTeeInput: React.Dispatch<React.SetStateAction<TeeCruzInput>>;
  onAddToSiteList: () => void;
}

export const CalculatorControls: React.FC<CalculatorControlsProps> = ({
  activeCase,
  subidaInput,
  setSubidaInput,
  cotoveloInput,
  setCotoveloInput,
  deslocamentoInput,
  setDeslocamentoInput,
  saltoInput,
  setSaltoInput,
  reducaoInput,
  setReducaoInput,
  teeInput,
  setTeeInput,
  onAddToSiteList,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-base font-semibold text-slate-900">Parâmetros do corte</h2>
        <span className="text-xs font-mono text-slate-500">Unidade: mm / °</span>
      </div>

      {activeCase === 'subida_descida' && (
        <div className="space-y-4">
          <div>
            <span className="block text-sm font-medium text-slate-800 mb-1.5">Sentido da curva vertical</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setSubidaInput((p) => ({ ...p, direcao: 'subida' }))}
                className={`py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  subidaInput.direcao === 'subida'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Subida (fecha em V)
              </button>
              <button
                type="button"
                onClick={() => setSubidaInput((p) => ({ ...p, direcao: 'descida' }))}
                className={`py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  subidaInput.direcao === 'descida'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Descida (abre lacuna)
              </button>
            </div>
          </div>

          <NumberField
            id="subida-h"
            label="Altura da aba (h)"
            value={subidaInput.alturaAba}
            unit="mm"
            min={10}
            max={300}
            presets={STANDARD_WING_HEIGHTS}
            onChange={(alturaAba) => setSubidaInput((p) => ({ ...p, alturaAba }))}
          />

          <NumberField
            id="subida-angulo"
            label="Ângulo total da curva"
            value={subidaInput.anguloTotal}
            unit="°"
            min={1}
            max={180}
            step={0.5}
            hint="Qualquer ângulo"
            presets={STANDARD_ANGLES}
            presetUnit="°"
            onChange={(anguloTotal) => setSubidaInput((p) => ({ ...p, anguloTotal }))}
          />

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              id="subida-dobras"
              label="Nº de dobras"
              value={subidaInput.numeroDobras}
              unit="×"
              min={1}
              max={6}
              onChange={(numeroDobras) =>
                setSubidaInput((p) => ({ ...p, numeroDobras: Math.max(1, Math.min(6, Math.round(numeroDobras))) }))
              }
            />
            {subidaInput.numeroDobras > 1 && (
              <NumberField
                id="subida-s"
                label="Espaçamento (S)"
                value={subidaInput.espacamentoS}
                unit="mm"
                min={0}
                max={1500}
                step={10}
                onChange={(espacamentoS) => setSubidaInput((p) => ({ ...p, espacamentoS }))}
              />
            )}
          </div>
        </div>
      )}

      {activeCase === 'cotovelo_plano' && (
        <div className="space-y-4">
          <NumberField
            id="cotovelo-l"
            label="Largura do fundo (l)"
            value={cotoveloInput.larguraFundo}
            unit="mm"
            min={20}
            max={1200}
            presets={STANDARD_TRAY_WIDTHS}
            onChange={(larguraFundo) => setCotoveloInput((p) => ({ ...p, larguraFundo }))}
          />

          <NumberField
            id="cotovelo-h"
            label="Altura da aba (h)"
            value={cotoveloInput.alturaAba}
            unit="mm"
            min={10}
            max={300}
            presets={STANDARD_WING_HEIGHTS}
            onChange={(alturaAba) => setCotoveloInput((p) => ({ ...p, alturaAba }))}
          />

          <NumberField
            id="cotovelo-angulo"
            label="Ângulo total do cotovelo"
            value={cotoveloInput.anguloTotal}
            unit="°"
            min={1}
            max={180}
            step={0.5}
            presets={STANDARD_ANGLES}
            presetUnit="°"
            onChange={(anguloTotal) => setCotoveloInput((p) => ({ ...p, anguloTotal }))}
          />

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              id="cotovelo-dobras"
              label="Nº de dobras"
              value={cotoveloInput.numeroDobras}
              unit="×"
              min={1}
              max={6}
              hint="Ex: 2×45°"
              onChange={(numeroDobras) =>
                setCotoveloInput((p) => ({ ...p, numeroDobras: Math.max(1, Math.min(6, Math.round(numeroDobras))) }))
              }
            />
            {cotoveloInput.numeroDobras > 1 && (
              <NumberField
                id="cotovelo-s"
                label="Espaçamento (S)"
                value={cotoveloInput.espacamentoS}
                unit="mm"
                min={0}
                max={2000}
                step={10}
                onChange={(espacamentoS) => setCotoveloInput((p) => ({ ...p, espacamentoS }))}
              />
            )}
          </div>
        </div>
      )}

      {activeCase === 'deslocamento_plano' && (
        <div className="space-y-4">
          <NumberField
            id="desloc-l"
            label="Largura do fundo (l)"
            value={deslocamentoInput.larguraFundo}
            unit="mm"
            min={20}
            max={1200}
            presets={STANDARD_TRAY_WIDTHS}
            onChange={(larguraFundo) => setDeslocamentoInput((p) => ({ ...p, larguraFundo }))}
          />

          <NumberField
            id="desloc-d"
            label="Deslocamento lateral total (D)"
            value={deslocamentoInput.deslocamentoD}
            unit="mm"
            min={10}
            max={2000}
            step={10}
            hint="Obstáculo + folga"
            presets={[100, 200, 300, 400, 600]}
            onChange={(deslocamentoD) => setDeslocamentoInput((p) => ({ ...p, deslocamentoD }))}
          />

          <NumberField
            id="desloc-angulo"
            label="Ângulo das duas dobras (α)"
            value={deslocamentoInput.angulo}
            unit="°"
            min={5}
            max={85}
            step={0.5}
            hint="30° p/ cabo rígido"
            presets={[15, 22.5, 30, 45, 60]}
            presetUnit="°"
            onChange={(angulo) => setDeslocamentoInput((p) => ({ ...p, angulo }))}
          />

          <NumberField
            id="desloc-h"
            label="Altura da aba (h)"
            value={deslocamentoInput.alturaAba}
            unit="mm"
            min={10}
            max={300}
            onChange={(alturaAba) => setDeslocamentoInput((p) => ({ ...p, alturaAba }))}
          />
        </div>
      )}

      {activeCase === 'salto_obstaculos' && (
        <div className="space-y-4">
          <NumberField
            id="salto-H"
            label="Altura a superar (H)"
            value={saltoInput.alturaH}
            unit="mm"
            min={10}
            max={2000}
            step={10}
            hint="Obstáculo + folga"
            presets={[50, 100, 150, 200, 250, 300, 400, 500, 600]}
            onChange={(alturaH) => setSaltoInput((p) => ({ ...p, alturaH }))}
          />

          <NumberField
            id="salto-P"
            label="Patamar superior (P)"
            value={saltoInput.patamarP}
            unit="mm"
            min={20}
            max={3000}
            step={10}
            hint="Largura acima do obstáculo"
            presets={[150, 200, 300, 400, 500, 600]}
            onChange={(patamarP) => setSaltoInput((p) => ({ ...p, patamarP }))}
          />

          <NumberField
            id="salto-angulo"
            label="Ângulo da rampa (α)"
            value={saltoInput.angulo}
            unit="°"
            min={5}
            max={85}
            step={0.5}
            presets={[15, 22.5, 30, 45, 60]}
            presetUnit="°"
            onChange={(angulo) => setSaltoInput((p) => ({ ...p, angulo }))}
          />

          <NumberField
            id="salto-h"
            label="Altura da aba (h)"
            value={saltoInput.alturaAba}
            unit="mm"
            min={10}
            max={300}
            presets={STANDARD_WING_HEIGHTS}
            onChange={(alturaAba) => setSaltoInput((p) => ({ ...p, alturaAba }))}
          />
        </div>
      )}

      {activeCase === 'reducao' && (
        <div className="space-y-4">
          <div>
            <span className="block text-sm font-medium text-slate-800 mb-1.5">Tipo de redução</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setReducaoInput((p) => ({ ...p, tipo: 'centrada' }))}
                className={`py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  reducaoInput.tipo === 'centrada'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Centrada (2 abas)
              </button>
              <button
                type="button"
                onClick={() => setReducaoInput((p) => ({ ...p, tipo: 'lateral' }))}
                className={`py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  reducaoInput.tipo === 'lateral'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lateral (1 aba reta)
              </button>
            </div>
          </div>

          <NumberField
            id="red-maior"
            label="Largura maior (principal)"
            value={reducaoInput.larguraMaior}
            unit="mm"
            min={30}
            max={1200}
            presets={[150, 200, 300, 400, 500, 600]}
            onChange={(larguraMaior) => setReducaoInput((p) => ({ ...p, larguraMaior }))}
          />

          <NumberField
            id="red-menor"
            label="Largura menor (encaixe)"
            value={reducaoInput.larguraMenor}
            unit="mm"
            min={20}
            max={1000}
            presets={[50, 100, 150, 200, 300, 400]}
            onChange={(larguraMenor) => setReducaoInput((p) => ({ ...p, larguraMenor }))}
          />

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              id="red-c"
              label="Encaixe (c)"
              value={reducaoInput.encaixeC}
              unit="mm"
              min={20}
              max={400}
              step={10}
              onChange={(encaixeC) => setReducaoInput((p) => ({ ...p, encaixeC }))}
            />
            <NumberField
              id="red-angulo"
              label="Ângulo funil (α)"
              value={reducaoInput.angulo}
              unit="°"
              min={15}
              max={75}
              step={1}
              onChange={(angulo) => setReducaoInput((p) => ({ ...p, angulo }))}
            />
          </div>

          <NumberField
            id="red-h"
            label="Altura da aba (h)"
            value={reducaoInput.alturaAba}
            unit="mm"
            min={10}
            max={300}
            onChange={(alturaAba) => setReducaoInput((p) => ({ ...p, alturaAba }))}
          />
        </div>
      )}

      {activeCase === 'tee_cruz' && (
        <div className="space-y-4">
          <div>
            <span className="block text-sm font-medium text-slate-800 mb-1.5">Tipo de derivação (reforço a 45°)</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setTeeInput((p) => ({ ...p, variante: 'tee' }))}
                className={`py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  teeInput.variante === 'tee'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Junção em T (1 ramal)
              </button>
              <button
                type="button"
                onClick={() => setTeeInput((p) => ({ ...p, variante: 'cruz' }))}
                className={`py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  teeInput.variante === 'cruz'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cruzamento (2 ramos)
              </button>
            </div>
          </div>

          <NumberField
            id="tee-l"
            label="Largura da eletrocalha (l)"
            value={teeInput.larguraFundo}
            unit="mm"
            min={25}
            max={1200}
            hint="Principal = ramal"
            presets={[50, 100, 150, 200, 300, 400, 500, 600]}
            onChange={(larguraFundo) => setTeeInput((p) => ({ ...p, larguraFundo }))}
          />

          <NumberField
            id="tee-h"
            label="Altura da aba (h)"
            value={teeInput.alturaAba}
            unit="mm"
            min={10}
            max={300}
            presets={STANDARD_WING_HEIGHTS}
            onChange={(alturaAba) => setTeeInput((p) => ({ ...p, alturaAba }))}
          />
        </div>
      )}

      <div className="pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={onAddToSiteList}
          className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap"
        >
          Adicionar à lista da obra
        </button>
      </div>
    </div>
  );
};
