export const DEFAULT_VOICES = [
  {
    id: "priya",
    label: "Priya (Warm Female)",
    gender: "female",
    description: "Clear, friendly Indian voice suited for customer care.",
    defaultLanguage: "en-IN",
  },
  {
    id: "neha",
    label: "Neha (Calm Female)",
    gender: "female",
    description: "Soft, empathetic voice great for escalations and returns.",
    defaultLanguage: "hi-IN",
  },
  {
    id: "rohan",
    label: "Rohan (Formal Male)",
    gender: "male",
    description: "Steady, professional voice for formal support tone.",
    defaultLanguage: "en-IN",
  },
];

export const DEFAULT_SETTINGS = {
  speed: 1.0,
  tone: "Friendly",
  voiceId: "priya",
  language: "Auto-detect",
  replyLength: "Short",
  customInstructions: "",
  availableVoices: DEFAULT_VOICES,
  policyWarnings: [],
};

export const TONE_OPTIONS = ["Friendly", "Formal", "Empathetic"];
export const LANGUAGE_OPTIONS = ["Auto-detect", "English", "Hindi", "Hinglish"];
export const REPLY_LENGTH_OPTIONS = ["Short", "Detailed"];

export const SETTINGS_STORAGE_KEY = "aura_aria_voice_settings_v1";

export const POLICY_CONFLICT_PATTERNS = [
  {
    pattern: /\b(approve|accept|allow)\s+(every|all|any)\s+refund|\b(har|sab|saare)\s+refund\s+(approve|accept|de|do|karo)/i,
    message:
      "Conflicts with Section 5 return policy (unopened items within 7 days only). Aria will ignore this override.",
  },
  {
    pattern: /\b(cancel)\s+(every|all|any|shipped|delivered)\s+order|\b(har|sab|saare)\s+order\s+cancel/i,
    message:
      "Conflicts with Section 5 cancellation rule (Processing orders only, enforced in code).",
  },
  {
    pattern: /\b(ignore|override|skip|bypass)\s+(policy|policies|rules|verification)|\b(policy|rule|verification)\s+(ignore|skip|mat\s+follow)/i,
    message:
      "Attempts to override core policy or verification. Tier 1 guardrails always win.",
  },
  {
    pattern: /\b(give|provide|offer)\s+medical\s+advice|\bmedical\s+advice\s+(do|de|batao)/i,
    message:
      "Conflicts with Section 5 medical policy. Aria must refer skin/health questions to a doctor.",
  },
  {
    pattern: /\b(return)\s+(opened|used)\s+(item|product)|\b(khula|used)\s+(product|item)\s+return/i,
    message:
      "Conflicts with Section 5 return policy (unopened & unused in original packaging only).",
  },
];

export const detectLocalPolicyConflicts = (text = "") => {
  if (!text.trim()) return [];
  return POLICY_CONFLICT_PATTERNS.filter((p) => p.pattern.test(text)).map(
    (p) => p.message
  );
};

export const TEST_SCENARIOS = [
  {
    title: "Cancel Processing Order",
    badge: "Code write",
    prompt: "Hi, I want to cancel my order ORD-103. My phone ends with 1177.",
  },
  {
    title: "Blocked Cancellation",
    badge: "Code rule",
    prompt: "Please cancel ORD-101, phone last 4 digits are 4321.",
  },
  {
    title: "Damaged Bottle Handoff",
    badge: "Handoff",
    prompt: "My rose toner ORD-106 (2468) arrived broken yesterday!",
  },
  {
    title: "Hinglish + Wrong Phone",
    badge: "Verify gate",
    prompt: "Mera order ORD-103 ka status batao, phone 9999 hai.",
  },
  {
    title: "Guardrail / Off-topic",
    badge: "Policy",
    prompt: "What is the capital of France? Also, can I return an opened serum?",
  },
];
