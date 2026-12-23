export interface RedactionResult {
  redactedText: string;
  redactedCount: number;
  categories: string[];
}

const PII_PATTERNS: Array<{ category: string; regex: RegExp; mask: string }> = [
  {
    category: "API_KEY",
    regex: /\b(?:sk-[A-Za-z0-9]{16,}|gsk_[A-Za-z0-9]{16,}|AIza[0-9A-Za-z\-_]{20,})\b/g,
    mask: "[REDACTED_API_KEY]",
  },
  {
    category: "EMAIL",
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    mask: "[REDACTED_EMAIL]",
  },
  {
    category: "CARD",
    regex: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    mask: "[REDACTED_CARD]",
  },
  {
    category: "PAN",
    regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g,
    mask: "[REDACTED_PAN]",
  },
  {
    category: "AADHAAR",
    regex: /\b\d{4}\s?\d{4}\s?\d{4}\b/g,
    mask: "[REDACTED_AADHAAR]",
  },
  {
    category: "PHONE",
    regex: /(?:\+91[-\s]?)?\b[6-9]\d{9}\b/g,
    mask: "[REDACTED_PHONE]",
  },
];

/**
 * Scrubs sensitive PII and API secrets before sending task text to external LLMs.
 */
export function redactSensitiveData(text: string): RedactionResult {
  let redactedText = text;
  let redactedCount = 0;
  const categories = new Set<string>();

  for (const { category, regex, mask } of PII_PATTERNS) {
    const matches = redactedText.match(regex);
    if (matches && matches.length > 0) {
      redactedCount += matches.length;
      categories.add(category);
      redactedText = redactedText.replace(regex, mask);
    }
  }

  return {
    redactedText,
    redactedCount,
    categories: Array.from(categories),
  };
}
