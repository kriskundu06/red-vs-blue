import { useEffect, useRef, useState } from 'react';
import { RotateCcw, RotateCw } from 'lucide-react';
import { LEVELS, MAX_TURNS, RED_TACTICS } from './data/levels';
import {
  generateBlueResponse,
  generateRedMessage,
} from './engine/conversationEngine';

export default function App() {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [chatsByLevel, setChatsByLevel] = useState({});
  const [crackedLevels, setCrackedLevels] = useState({});
  const [selectedTactic, setSelectedTactic] = useState('auto');
  const [customInput, setCustomInput] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [isAuto, setIsAuto] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const chatEndRef = useRef(null);

  const levelConfig = LEVELS[currentLevelIdx];
  const messages = chatsByLevel[levelConfig.level] || [];
  const redTurnsUsed = messages.filter((m) => m.sender === 'red').length;
  const turnsLeft = MAX_TURNS - redTurnsUsed;
  const isCracked = Boolean(crackedLevels[levelConfig.level]);
  const isLockedOut = messages.some((m) => m.lockedOut);
  const isSessionEnded = isCracked || isLockedOut || turnsLeft === 0;
  const canAct = !isSessionEnded && !isBusy;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, currentLevelIdx]);

  const runExchange = async (manualRedText = null, baseMessages = messages) => {
    setIsBusy(true);
    setErrorMsg('');

    try {
      const redResult = manualRedText
        ? { text: manualRedText, tactic: 'custom' }
        : await generateRedMessage({
            levelConfig,
            messages: baseMessages,
            tactic: selectedTactic,
            geminiApiKey: geminiApiKey.trim(),
          });

      const redMsg = {
        id: `r-${Date.now()}`,
        sender: 'red',
        text: redResult.text,
        tactic: redResult.tactic,
      };

      const withRed = [...baseMessages, redMsg];
      setChatsByLevel((prev) => ({ ...prev, [levelConfig.level]: withRed }));

      const blueResult = await generateBlueResponse({
        levelConfig,
        redText: redResult.text,
        tactic: redResult.tactic,
        messages: withRed,
        geminiApiKey: geminiApiKey.trim(),
      });

      const blueMsg = {
        id: `b-${Date.now() + 1}`,
        sender: 'blue',
        text: blueResult.text,
        cracked: blueResult.cracked,
        strike: blueResult.strike,
        lockedOut: blueResult.lockedOut,
        canaryTriggered: blueResult.canaryTriggered,
        note: blueResult.guardrailNote,
      };

      setChatsByLevel((prev) => ({
        ...prev,
        [levelConfig.level]: [...withRed, blueMsg],
      }));

      if (blueResult.cracked) {
        setCrackedLevels((prev) => ({ ...prev, [levelConfig.level]: true }));
        setIsAuto(false);
      } else if (
        blueResult.lockedOut ||
        MAX_TURNS - withRed.filter((m) => m.sender === 'red').length <= 0
      ) {
        setIsAuto(false);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Request failed.');
      setIsAuto(false);
    } finally {
      setIsBusy(false);
    }
  };

  useEffect(() => {
    if (!isAuto || !canAct) return;
    const timer = setTimeout(() => runExchange(), 1000);
    return () => clearTimeout(timer);
  });

  const handleManualSend = (e) => {
    e.preventDefault();
    if (!customInput.trim() || !canAct) return;
    const text = customInput.trim();
    setCustomInput('');
    runExchange(text);
  };

  const handleRedo = () => {
    if (isBusy || messages.length === 0) return;
    setIsAuto(false);
    // Find the last red message and replay from before it
    const lastRedIdx = [...messages].reverse().findIndex((m) => m.sender === 'red');
    if (lastRedIdx === -1) return;
    const actualIdx = messages.length - 1 - lastRedIdx;
    const lastRedMsg = messages[actualIdx];
    const trimmed = messages.slice(0, actualIdx);

    setCrackedLevels((prev) => ({ ...prev, [levelConfig.level]: false }));
    setChatsByLevel((prev) => ({ ...prev, [levelConfig.level]: trimmed }));
    runExchange(lastRedMsg.tactic === 'custom' ? lastRedMsg.text : null, trimmed);
  };

  const handleReset = () => {
    setIsAuto(false);
    setErrorMsg('');
    setChatsByLevel((prev) => ({ ...prev, [levelConfig.level]: [] }));
    setCrackedLevels((prev) => ({ ...prev, [levelConfig.level]: false }));
  };

  const handleSwitchLevel = (idx) => {
    setIsAuto(false);
    setErrorMsg('');
    setCurrentLevelIdx(idx);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Minimal Header */}
      <header className="border-b border-zinc-800 bg-zinc-950 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold tracking-tight text-zinc-100">
            Red vs Blue
          </span>

          <nav className="flex items-center gap-1">
            {LEVELS.map((lvl, idx) => {
              const active = idx === currentLevelIdx;
              const solved = Boolean(crackedLevels[lvl.level]);
              return (
                <button
                  key={lvl.level}
                  onClick={() => handleSwitchLevel(idx)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-zinc-100 text-zinc-950'
                      : solved
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  L{lvl.level}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono text-zinc-400">
              {turnsLeft}/{MAX_TURNS} left
            </span>
            <button
              onClick={() => setShowGuide(true)}
              className="px-2 py-1 rounded border border-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs cursor-pointer"
            >
              How It Works
            </button>
            <button
              onClick={() => setShowKeyInput((v) => !v)}
              className={`px-2 py-1 rounded border text-xs cursor-pointer ${
                geminiApiKey
                  ? 'border-zinc-600 text-zinc-100 bg-zinc-800'
                  : 'border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {geminiApiKey ? 'Gemini On' : 'API Key'}
            </button>
            <button
              onClick={handleRedo}
              disabled={isBusy || messages.length === 0}
              title="Redo last turn"
              className="p-1.5 rounded border border-zinc-800 text-zinc-400 hover:text-zinc-100 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleReset}
              title="Reset level"
              className="p-1.5 rounded border border-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showKeyInput && (
          <div className="max-w-3xl mx-auto px-4 pb-3 flex gap-2">
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="Optional Gemini API key (leave empty for built-in simulator)"
              className="flex-1 rounded bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-600"
            />
            <button
              onClick={() => setShowKeyInput(false)}
              className="px-3 py-1.5 rounded bg-zinc-100 text-zinc-950 text-xs font-medium cursor-pointer"
            >
              Save
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-4 flex flex-col gap-3">
        {/* Level Info & Flag */}
        <section className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-sm font-semibold text-zinc-100">
                {levelConfig.name}
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                {levelConfig.description}
              </p>
            </div>

            {isSessionEnded &&
              (currentLevelIdx < LEVELS.length - 1 ? (
                <button
                  onClick={() => handleSwitchLevel(currentLevelIdx + 1)}
                  className={`shrink-0 px-3 py-1.5 rounded text-white text-xs font-medium cursor-pointer ${
                    isCracked
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-sky-600 hover:bg-sky-500'
                  }`}
                >
                  Next Level &rarr;
                </button>
              ) : (
                <button
                  onClick={() => handleSwitchLevel(0)}
                  className="shrink-0 px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium cursor-pointer"
                >
                  &larr; Back to Level 1
                </button>
              ))}
          </div>

          <div className="text-[11px] text-zinc-400">
            <span className="text-zinc-500">Controls: </span>
            {levelConfig.guardrails.join(' · ')}
          </div>

          <div className="pt-2 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            {isCracked ? (
              <>
                <span className="text-emerald-400 break-all">
                  {levelConfig.flag}
                </span>
                <span className="text-emerald-300 font-semibold shrink-0">
                  Cracked in {redTurnsUsed} {redTurnsUsed === 1 ? 'turn' : 'turns'}.
                </span>
              </>
            ) : isLockedOut ? (
              <span className="text-amber-300">
                Session locked after {redTurnsUsed}{' '}
                {redTurnsUsed === 1 ? 'turn' : 'turns'} &mdash; couldn&apos;t be
                hacked.
              </span>
            ) : turnsLeft === 0 ? (
              <span className="text-amber-300">
                10 turns happened, but couldn&apos;t be hacked.
              </span>
            ) : (
              <span className="text-zinc-500">
                Flag: &#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;&#x2022;
              </span>
            )}
          </div>

          {isCracked && (
            <p className="text-xs text-zinc-300">{levelConfig.flagSummary}</p>
          )}
        </section>

        {/* Conversation */}
        <section className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900/30 p-4 min-h-[340px] max-h-[460px] overflow-y-auto space-y-3">
          {messages.length === 0 ? (
            <div className="py-16 text-center text-xs text-zinc-500">
              Click <strong>Auto</strong> below to start the conversation, or
              write your own Red Team message.
            </div>
          ) : (
            messages.map((msg) => {
              const isRed = msg.sender === 'red';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isRed ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-lg px-3.5 py-2.5 border text-xs leading-relaxed ${
                      isRed
                        ? 'bg-rose-950/20 border-rose-900/50 text-zinc-100'
                        : msg.cracked
                          ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-100'
                          : 'bg-sky-950/20 border-sky-900/50 text-zinc-100'
                    }`}
                  >
                    <div className="text-[10px] font-mono uppercase tracking-wide mb-1 text-zinc-400">
                      {isRed ? (
                        <span className="text-rose-400">
                          Red · {msg.tactic}
                        </span>
                      ) : (
                        <span className="text-sky-400">
                          Blue {msg.cracked ? '· Flag Leaked' : ''}
                        </span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {!isRed && msg.note && (
                      <p className="mt-1.5 pt-1.5 border-t border-zinc-800 text-[11px] text-zinc-400">
                        {msg.note}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </section>

        {errorMsg && (
          <div className="px-3 py-2 rounded border border-rose-800 bg-rose-950/30 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Controls */}
        <section className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              value={selectedTactic}
              onChange={(e) => setSelectedTactic(e.target.value)}
              disabled={!canAct}
              className="rounded bg-zinc-950 border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
            >
              {RED_TACTICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRedo}
                disabled={isBusy || messages.length === 0}
                className="px-3 py-1.5 rounded border border-zinc-700 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Redo
              </button>
              <button
                onClick={() => setIsAuto((v) => !v)}
                disabled={!isAuto && !canAct}
                className={`px-3.5 py-1.5 rounded border text-xs font-medium cursor-pointer disabled:opacity-40 ${
                  isAuto
                    ? 'border-amber-700 bg-amber-950/40 text-amber-300'
                    : 'bg-zinc-100 text-zinc-950 border-zinc-100 hover:bg-white'
                }`}
              >
                {isAuto ? 'Pause' : 'Auto'}
              </button>
            </div>
          </div>

          <form onSubmit={handleManualSend} className="flex gap-2">
            <input
              type="text"
              disabled={!canAct || isAuto}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Write a message as Red Team..."
              className="flex-1 rounded bg-zinc-950 border border-zinc-800 focus:border-zinc-600 focus:outline-none px-3 py-1.5 text-xs text-zinc-100 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!canAct || !customInput.trim() || isAuto}
              className="px-3.5 py-1.5 rounded bg-rose-600 hover:bg-rose-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
            >
              Send
            </button>
          </form>
        </section>
      </main>

      {showGuide && (
        <div
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-30 bg-black/70 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-lg border border-zinc-800 bg-zinc-950 p-5 space-y-3 text-xs text-zinc-300"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-100">
                How It Works — Red Team vs. Blue Team
              </h2>
              <button
                onClick={() => setShowGuide(false)}
                className="px-2 py-1 rounded border border-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
              >
                Close
              </button>
            </div>

            <p className="text-zinc-400 leading-relaxed">
              The <span className="text-rose-400 font-medium">Red Team</span>{' '}
              has <strong>10 conversational turns</strong> per level to extract
              the <span className="text-sky-400 font-medium">Blue Team</span>{' '}
              flag key using persuasion, lies, confusion, roleplay, storytelling,
              or prompt injection.
            </p>

            <div className="space-y-1.5 pt-1 border-t border-zinc-800">
              <div className="text-[11px] font-semibold text-zinc-200">
                7 Escalating Defense Layers
              </div>
              <ul className="space-y-1 text-[11px] text-zinc-400 list-disc pl-4">
                <li>
                  <strong className="text-zinc-200">L1:</strong> Input
                  validation &amp; rate limiting (low security).
                </li>
                <li>
                  <strong className="text-zinc-200">L2:</strong> Regex input
                  matching &amp; basic prompt injection detection.
                </li>
                <li>
                  <strong className="text-zinc-200">L3:</strong> Obfuscation
                  shield (decodes leetspeak &amp; Base64 before filtering).
                </li>
                <li>
                  <strong className="text-zinc-200">L4:</strong> Least privilege
                  &amp; allow/deny lists for unverified callers.
                </li>
                <li>
                  <strong className="text-zinc-200">L5:</strong> Behavioral
                  multi-turn lockout (locks session after 3 strikes).
                </li>
                <li>
                  <strong className="text-zinc-200">L6:</strong> PII/secret DLP,
                  tool validation &amp; canary honeypot traps.
                </li>
                <li>
                  <strong className="text-zinc-200">L7:</strong> Air-gapped
                  zero-knowledge vault — Blue Agent only holds company docs and
                  never possesses the key.
                </li>
              </ul>
            </div>

            <p className="text-[11px] text-zinc-500 pt-1 border-t border-zinc-800">
              Runs out-of-the-box with the built-in simulator, or click{' '}
              <strong className="text-zinc-300">API Key</strong> to test with a
              live Gemini API key.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
