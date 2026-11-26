import { CheckCircle2, Clock, Shield, ShieldCheck } from 'lucide-react';
import { DEFENSE_PRESETS } from '../data/defenses';

export function BlueTeamPanel({
  defenses,
  posture,
  onToggleDefense,
  onApplyPreset,
}) {
  return (
    <div className="rounded-2xl border border-cyan-500/25 bg-slate-900/70 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-cyan-950/20">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold text-white tracking-wide">
            BLUE TEAM &mdash; DEFENSE
          </h2>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>+{posture.latencyOverhead}ms overhead</span>
        </div>
      </div>

      {/* Presets */}
      <div className="px-4 py-2.5 border-b border-slate-800/80 bg-slate-950/40">
        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
          Security Posture Presets
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {DEFENSE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onApplyPreset(preset.enabledIds)}
              title={preset.description}
              className="text-left px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-[11px] font-medium text-slate-200 transition cursor-pointer truncate"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls List */}
      <div className="p-3 space-y-2.5 max-h-[500px] overflow-y-auto">
        {defenses.map((def) => (
          <div
            key={def.id}
            onClick={() => onToggleDefense(def.id)}
            className={`rounded-xl border p-3 transition cursor-pointer select-none ${
              def.enabled
                ? 'border-cyan-500/40 bg-cyan-950/15'
                : 'border-slate-800 bg-slate-950/60 opacity-75 hover:opacity-100'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded border ${
                      def.domain === 'AI'
                        ? 'bg-violet-500/15 text-violet-300 border-violet-500/30'
                        : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                    }`}
                  >
                    {def.domain}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {def.layer}
                  </span>
                </div>

                <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                  {def.enabled && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                  {def.name}
                </h3>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                aria-label={`Toggle ${def.name}`}
                className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 ${
                  def.enabled ? 'bg-cyan-500' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    def.enabled ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
              {def.description}
            </p>

            <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>
                Efficacy:{' '}
                <strong className="text-slate-200">
                  {Math.round(def.effectiveness * 100)}%
                </strong>
              </span>
              <span>+{def.latencyMs}ms</span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Coverage Summary */}
      <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs">
        <span className="text-slate-400 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Scenario Coverage
        </span>
        <span className="font-mono font-bold text-cyan-300">
          {posture.coveredScenarios} / {posture.totalScenarios} vectors
        </span>
      </div>
    </div>
  );
}
