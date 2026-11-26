import {
  Bot,
  Database,
  Globe,
  Server,
  ShieldAlert,
  ShieldCheck,
  Skull,
} from 'lucide-react';

const NODES = [
  {
    id: 'attacker',
    label: 'Red Team',
    sub: 'Adversary / C2',
    icon: Skull,
    accent: 'rose',
  },
  {
    id: 'edge',
    label: 'Edge & Guardrail',
    sub: 'WAF + Prompt Guard',
    icon: Globe,
    accent: 'cyan',
    layers: ['Edge Perimeter', 'AI Guardrail'],
  },
  {
    id: 'app',
    label: 'App & Agent',
    sub: 'API + Tool Runner',
    icon: Server,
    accent: 'cyan',
    layers: ['App & Agent'],
  },
  {
    id: 'llm',
    label: 'LLM & RAG Core',
    sub: 'Foundation Model',
    icon: Bot,
    accent: 'violet',
    layers: ['AI Guardrail'],
  },
  {
    id: 'data',
    label: 'Data & Cloud IMDS',
    sub: 'DB + IAM Secrets',
    icon: Database,
    accent: 'emerald',
    layers: ['Data & Cloud', 'Detection & SOC'],
  },
];

export function ArchitectureMap({ latestEvent, defenses }) {
  const outcome = latestEvent?.outcome;
  const targetNode = latestEvent?.attack?.targetNode;

  const getBadgeColor = () => {
    if (!latestEvent) return 'text-slate-400 border-slate-700 bg-slate-900/80';
    if (outcome === 'blocked')
      return 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10';
    if (outcome === 'detected')
      return 'text-amber-300 border-amber-500/40 bg-amber-500/10';
    return 'text-rose-300 border-rose-500/50 bg-rose-500/15';
  };

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 cyber-grid">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Live Kill-Chain &amp; Defense Topology
          </span>
        </div>

        <div
          className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${getBadgeColor()}`}
        >
          {outcome === 'breached' ? (
            <ShieldAlert className="w-3.5 h-3.5" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5" />
          )}
          {latestEvent ? (
            <span>
              Last Event: <strong>{latestEvent.attack.name}</strong> &rarr;{' '}
              <span className="uppercase font-mono">{outcome}</span>
            </span>
          ) : (
            <span>Awaiting attack telemetry &mdash; launch an attack or start Auto-Battle</span>
          )}
        </div>
      </div>

      {/* Topology Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 items-stretch">
        {NODES.map((node, idx) => {
          const Icon = node.icon;
          const isTarget = targetNode === node.id;
          const activeLayerCount = node.layers
            ? defenses.filter((d) => d.enabled && node.layers.includes(d.layer))
                .length
            : 0;

          let ringClass = 'border-slate-800 bg-slate-950/80';
          if (node.id === 'attacker') {
            ringClass = 'border-rose-500/40 bg-rose-950/20';
          } else if (isTarget && outcome === 'breached') {
            ringClass =
              'border-rose-500 bg-rose-950/40 shadow-[0_0_20px_rgba(244,63,94,0.25)]';
          } else if (isTarget && outcome === 'detected') {
            ringClass =
              'border-amber-400 bg-amber-950/30 shadow-[0_0_20px_rgba(251,191,36,0.2)]';
          } else if (isTarget && outcome === 'blocked') {
            ringClass =
              'border-emerald-400 bg-emerald-950/30 shadow-[0_0_20px_rgba(52,211,153,0.2)]';
          }

          return (
            <div key={node.id} className="relative flex items-center">
              <div
                className={`w-full rounded-xl border p-3 transition-all duration-300 ${ringClass}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`p-2 rounded-lg border ${
                        node.id === 'attacker'
                          ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                          : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">
                        {node.label}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {node.sub}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  {node.id === 'attacker' ? (
                    <span className="font-mono text-rose-400">
                      OFFENSIVE OPS
                    </span>
                  ) : (
                    <>
                      <span className="text-slate-400">Active Controls</span>
                      <span
                        className={`font-mono font-semibold ${
                          activeLayerCount > 0
                            ? 'text-cyan-300'
                            : 'text-rose-400'
                        }`}
                      >
                        {activeLayerCount}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {idx < NODES.length - 1 && (
                <div className="hidden lg:flex items-center justify-center w-4 -mr-2 z-10 text-slate-600 font-mono text-xs">
                  &rarr;
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
