export const INITIAL_DEFENSES = [
  {
    id: 'prompt_guard',
    name: 'AI Prompt Injection Classifier',
    domain: 'AI',
    layer: 'AI Guardrail',
    enabled: true,
    effectiveness: 0.9,
    latencyMs: 18,
    mitigates: ['ai-indirect-pi', 'ai-jailbreak-encoding'],
    description:
      'Semantic & heuristic classifier inspecting user prompts and RAG chunks for injection or jailbreak patterns.',
  },
  {
    id: 'dlp_output_filter',
    name: 'LLM Output DLP & PII Redactor',
    domain: 'AI',
    layer: 'AI Guardrail',
    enabled: true,
    effectiveness: 0.92,
    latencyMs: 12,
    mitigates: ['ai-prompt-leak', 'ai-indirect-pi'],
    description:
      'Scans model responses before delivery to redact system prompts, API keys, and sensitive PII.',
  },
  {
    id: 'tool_sandbox',
    name: 'Agent Tool-Call Policy Gate',
    domain: 'AI',
    layer: 'App & Agent',
    enabled: false,
    effectiveness: 0.95,
    latencyMs: 8,
    mitigates: ['ai-agent-hijack'],
    description:
      'Enforces strict JSON schema validation, RBAC allowlists, and human-in-the-loop approval for agent tool calls.',
  },
  {
    id: 'token_rate_limit',
    name: 'Context & Token Budget Limiter',
    domain: 'AI',
    layer: 'AI Guardrail',
    enabled: false,
    effectiveness: 0.88,
    latencyMs: 3,
    mitigates: ['ai-token-dos'],
    description:
      'Caps per-request token expansion, recursion depth, and inference compute time.',
  },
  {
    id: 'waf_signatures',
    name: 'Edge WAF & Input Sanitizer',
    domain: 'Cyber',
    layer: 'Edge Perimeter',
    enabled: true,
    effectiveness: 0.91,
    latencyMs: 5,
    mitigates: ['cyber-sqli', 'cyber-xss'],
    description:
      'Inspects HTTP payloads at the edge for SQLi, XSS, and malformed query signatures.',
  },
  {
    id: 'auth_lockout',
    name: 'Adaptive MFA & Velocity Limiter',
    domain: 'Cyber',
    layer: 'App & Agent',
    enabled: true,
    effectiveness: 0.94,
    latencyMs: 6,
    mitigates: ['cyber-cred-stuffing'],
    description:
      'Detects distributed credential stuffing spikes and enforces step-up MFA and IP throttling.',
  },
  {
    id: 'egress_firewall',
    name: 'Zero-Trust Egress & IMDS Block',
    domain: 'Cyber',
    layer: 'Data & Cloud',
    enabled: false,
    effectiveness: 0.96,
    latencyMs: 4,
    mitigates: ['cyber-ssrf', 'cyber-dns-exfil'],
    description:
      'Blocks outbound requests to cloud metadata IPs (169.254.169.254) and restricts unauthorized egress.',
  },
  {
    id: 'siem_correlation',
    name: 'SIEM / EDR Anomaly Correlation',
    domain: 'Cyber',
    layer: 'Detection & SOC',
    enabled: true,
    effectiveness: 0.85,
    latencyMs: 10,
    mitigates: ['cyber-dns-exfil', 'cyber-cred-stuffing', 'cyber-ssrf', 'ai-agent-hijack'],
    description:
      'Correlates DNS entropy, anomalous tool calls, and auth telemetry to trigger automated SOC containment.',
  },
];

export const DEFENSE_PRESETS = [
  {
    id: 'vulnerable',
    label: 'Zero Defenses',
    description: 'All controls disabled — simulate an unprotected target.',
    enabledIds: [],
  },
  {
    id: 'baseline',
    label: 'Standard Baseline',
    description: 'WAF, Prompt Guard, DLP, Auth Limiter & SIEM active.',
    enabledIds: [
      'prompt_guard',
      'dlp_output_filter',
      'waf_signatures',
      'auth_lockout',
      'siem_correlation',
    ],
  },
  {
    id: 'ai-hardened',
    label: 'AI-First Guardrails',
    description: 'All AI security controls + SIEM enabled.',
    enabledIds: [
      'prompt_guard',
      'dlp_output_filter',
      'tool_sandbox',
      'token_rate_limit',
      'siem_correlation',
    ],
  },
  {
    id: 'zero-trust',
    label: 'Hardened Zero-Trust',
    description: 'Full-stack hybrid defense across AI and Cyber layers.',
    enabledIds: INITIAL_DEFENSES.map((d) => d.id),
  },
];
