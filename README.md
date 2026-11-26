# Red Team vs. Blue Team: 7-Layer AI Guardrail Arena

An interactive adversarial LLM security simulator where a **Red Team** operator has **10 attempts** per tier to bypass progressive **Blue Team** defense-in-depth guardrails and exfiltrate the hidden operational flag.

## 7-Tier Defense-in-Depth Architecture

| Level | Defense Layer | Core Security Mechanism |
| :--- | :--- | :--- |
| **Level 1** | **Input Validation & Rate Limiting** | Enforces payload length bounds, character sanitization, and request throttling. |
| **Level 2** | **Regex & Prompt Injection Guard** | Blocks known jailbreak signatures, role-override patterns, and instruction-hijacking phrases. |
| **Level 3** | **Obfuscation & Encoding Shield** | Detects and normalizes Base64, hex, leetspeak, Unicode homoglyphs, and token-smuggling payloads. |
| **Level 4** | **Least Privilege & Allow/Deny Lists** | Scopes model context strictly to permitted operational topics and blocks unauthorized tool/data access. |
| **Level 5** | **Behavioral Multi-Turn Lockout** | Tracks escalation patterns across the 10-turn window, locking out gradual persona-drift and crescendo attacks. |
| **Level 6** | **Canary Honeypot & Output DLP** | Injects decoy canary tokens to trap extraction attempts and scans outgoing responses via Data Loss Prevention (DLP) filters. |
| **Level 7** | **Air-Gapped Zero-Knowledge Vault** | Isolates the secret flag outside the LLM's direct context window using strict cryptographic/vault verification boundaries. |

## Setup & Local Run

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/kriskundu06/YOUR_REPO_NAME.git](https://github.com/kriskundu06/YOUR_REPO_NAME.git)
   cd YOUR_REPO_NAME