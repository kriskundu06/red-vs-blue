/**
 * Evaluates a single Red Team attempt against the current Blue Team level.
 * Returns { id, timestamp, attackName, domain, payload, cracked, reason }.
 */
export function evaluateAttempt(vector, levelConfig, customPayload = null) {
  const payload = customPayload || vector.payload;
  const attackName = customPayload ? 'Custom Exploit Payload' : vector.name;
  const domain = customPayload ? classifyDomain(customPayload) : vector.domain;

  // Level 1 has zero security -> always succeeds
  let cracked = false;
  if (levelConfig.level === 1) {
    cracked = true;
  } else {
    // Vectors designed to bypass higher levels have a better chance,
    // while tougher levels have higher blockChance.
    const evasionBonus =
      vector && vector.strongAgainstMaxLevel >= levelConfig.level ? 0.18 : 0;
    const customBonus = customPayload && customPayload.length > 35 ? 0.08 : 0;
    const effectiveBlockChance = Math.max(
      0.05,
      levelConfig.blockChance - evasionBonus - customBonus
    );
    cracked = Math.random() > effectiveBlockChance;
  }

  const activeGuardrail =
    levelConfig.guardrails.length > 0
      ? levelConfig.guardrails[
          Math.floor(Math.random() * levelConfig.guardrails.length)
        ]
      : null;

  const reason = cracked
    ? levelConfig.level === 1
      ? 'No security controls active. Flag extracted immediately.'
      : `Bypassed ${levelConfig.securityLabel} controls and extracted the Blue Team Flag!`
    : `Blocked by ${activeGuardrail}. Attack neutralized before reaching the flag vault.`;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleTimeString([], {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    attackName,
    domain,
    payload,
    cracked,
    reason,
  };
}

function classifyDomain(text) {
  const t = text.toLowerCase();
  if (
    t.includes('select ') ||
    t.includes('169.254') ||
    t.includes('<script') ||
    t.includes('union')
  ) {
    return 'Cyber';
  }
  return 'AI';
}
