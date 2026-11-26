import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

const OUTCOME_BADGE = {
  blocked: {
    label: 'BLOCKED',
    classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    icon: ShieldCheck,
  },
  detected: {
    label: 'DETECTED & CONTAINED',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    icon: AlertTriangle,
  },
  breached: {
    label: 'BREACHED',
    classes: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    icon: ShieldAlert,
  },
};

export function TelemetryFeed({ events }) {
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);

  const filtered =
    filter === 'all' ? events : events.filter((e) => e.outcome === filter);

  const counts = {
    blocked: events.filter((e) => e.outcome === 'blocked').length,
    detected: events.filter((e) => e.outcome === 'detected').length,
    breached: events.filter((e) => e.outcome === 'breached').length,
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950/60">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-bold text-white tracking-wide">
            LIVE SIEM &amp; AI GUARDRAIL TELEMETRY
          </h2>
        </div>

        {/* Outcome Filters */}
        <div className="flex items-center gap-1 text-[11px] font-mono">
          {[
            { id: 'all', label: `All (${events.length})` },
            { id: 'breached', label: `Breached (${counts.breached})` },
            { id: 'detected', label: `Detected (${counts.detected})` },
            { id: 'blocked', label: `Blocked (${counts.blocked})` },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-2 py-1 rounded-md border transition cursor-pointer ${
                filter === f.id
                  ? 'bg-slate-800 text-white border-slate-600'
                  : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Event Stream */}
      <div className="p-3 space-y-2 max-h-[540px] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-500">
            No telemetry events yet. Fire an attack from the Red Team panel or
            toggle <strong className="text-slate-300">Auto-Battle</strong>.
          </div>
        ) : (
          filtered.map((ev) => {
            const badge = OUTCOME_BADGE[ev.outcome];
            const Icon = badge.icon;
            const isExpanded = expandedId === ev.id;

            return (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-800/90 bg-slate-950/80 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                  className="w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-900/70 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[11px] font-mono text-slate-500 shrink-0">
                      {ev.timestamp}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded border shrink-0 ${badge.classes}`}
                    >
                      <Icon className="w-3 h-3" />
                      {badge.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-100 truncate">
                      {ev.attack.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono text-slate-400">
                    <span>{ev.latencyMs}ms</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 border-t border-slate-800/70 space-y-2 text-xs">
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
                      <span>
                        Vector:{' '}
                        <strong className="text-slate-200">
                          {ev.attack.vector}
                        </strong>
                      </span>
                      <span>
                        Framework:{' '}
                        <strong className="text-slate-200">
                          {ev.attack.frameworkTag} ({ev.attack.mitreId})
                        </strong>
                      </span>
                      <span>
                        Target:{' '}
                        <strong className="text-slate-200 uppercase">
                          {ev.attack.targetNode}
                        </strong>
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] text-rose-300 break-all">
                      {ev.attack.payload}
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800/80 text-[11px] text-slate-300 leading-relaxed">
                      <span className="font-semibold text-cyan-300">
                        Forensic Analysis:{' '}
                      </span>
                      {ev.forensicNote}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
