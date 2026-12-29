// Every listing gets its own waveform, drawn from its slug, so the same project
// always has the same "voice". It moves only when the visitor points at it.

function seeded(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function bars(seed: string, count: number): number[] {
  const rand = seeded(seed);
  const out: number[] = [];
  let level = 0.4;
  for (let i = 0; i < count; i++) {
    // A speech-like shape: words (loud runs) and pauses (quiet dips).
    level += (rand() - 0.5) * 0.55;
    if (rand() < 0.08) level = 0.18;
    level = Math.min(1, Math.max(0.18, level));
    out.push(level);
  }
  return out;
}

export function Voiceprint({ seed, count = 48, className = "" }: { seed: string; count?: number; className?: string }) {
  const heights = bars(seed, count);
  return (
    <span className={`gx-voice ${className}`} aria-hidden="true">
      {heights.map((h, i) => (
        <i key={i} style={{ height: `${Math.round(h * 100)}%`, animationDelay: `${(i % 7) * 70}ms` }} />
      ))}
    </span>
  );
}
