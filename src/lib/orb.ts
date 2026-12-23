/* ══ the orb ═══════════════════════════════════════════════
   Derived hue-family palette for @outpacelabs/avatars GradientAvatar.
   One source of truth so every specialist and AI orb shares the same
   tactile gradient across the roster, live room, and allocation cards. */

export function hsl(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + ((h % 360) + 360) / 30) % 12;
    const v = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * v)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function family(hue: number): string[] {
  return [hsl(hue, 88, 64), hsl(hue + 34, 84, 58), hsl(hue - 20, 90, 68)];
}

const PRESET_HUES: Record<string, number> = {
  "aarav-sharma": 22,   // warm peach-amber
  "priya-nair": 196,    // crisp cyan-blue
  "rohan-mehta": 12,    // vivid coral-red
  "ananya-verma": 148,  // fresh emerald-mint
  "ai-agent": 262,      // electric violet
};

export function getMemberHue(idOrName: string): number {
  if (PRESET_HUES[idOrName] !== undefined) {
    return PRESET_HUES[idOrName];
  }
  let hash = 0;
  for (let i = 0; i < idOrName.length; i++) {
    hash = (hash * 31 + idOrName.charCodeAt(i)) % 360;
  }
  return Math.abs(hash);
}
