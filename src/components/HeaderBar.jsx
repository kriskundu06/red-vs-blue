import {
  Activity,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Swords,
  Zap,
} from 'lucide-react';

export function HeaderBar({
  redScore,
  blueScore,
  posture,
  isAutoRunning,
  onToggleAuto,
  speedMs,
  onChangeSpeed,
  domainFilter,
  onChangeDomain,
  onReset,
}) {
  return (
    <header className="border-b border-slate-800/90 bg-slate-950/90 backdrop-blur sticky top-0 z-30">
      <div className="max-w-[1600px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500/20 via-slate-900 to-cyan-500/20 border border-slate-700/80 flex items-center justify-center shadow-lg">
            <Swords className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                Red Team vs. Blue Team
              </h1>
              <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                Hybrid Cyber + AI Arena
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Live Adversarial Simulation &bull; OWASP LLM Top 10 &amp; MITRE ATT&amp;CK
            </p>
          </div>
        </div>

        {/* Scoreboard */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-950/40 border border-rose-500/30">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span className="text-xs font-medium text-rose-300">RED</span>
            <span className="text-sm font-mono font-bold text-rose-400">
              {redScore}
            </span>
          </div>

          <span className="text-xs font-mono text-slate-500">VS</span>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-950/40 border border-cyan-500/30">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-xs font-medium text-cyan-300">BLUE</span>
            <span className="text-sm font-mono font-bold text-cyan-400">
              {blueScore}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs text-slate-400">Coverage</span>
            <span className="text-sm font-mono font-bold text-emerald-400">
              {posture.coveragePct}%
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Domain Filter */}
          <div className="flex rounded-lg bg-slate-900 p-0.5 border border-slate-800">
            {['ALL', 'AI', 'Cyber'].map((d) => (
              <button
                key={d}
                onClick={() => onChangeDomain(d)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                  domainFilter === d
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {d === 'ALL' ? 'Hybrid (All)' : d === 'AI' ? 'AI / LLM' : 'Cyber'}
              </button>
            ))}
          </div>

          {/* Auto-Battle Toggle */}
          <button
            onClick={onToggleAuto}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              isAutoRunning
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25'
            }`}
          >
            {isAutoRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Pause Sim
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> Auto-Battle
              </>
            )}
          </button>

          {/* Speed Toggle */}
          <button
            onClick={() => onChangeSpeed(speedMs === 2200 ? 1000 : 2200)}
            title="Toggle simulation speed"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-mono bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            {speedMs === 1000 ? '2x' : '1x'}
          </button>

          {/* Reset */}
          <button
            onClick={onReset}
            title="Reset scores and telemetry"
            className="p-1.5 rounded-lg bg-slate-900 text-slate-400 border border-slate-800 hover:text-white hover:border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
