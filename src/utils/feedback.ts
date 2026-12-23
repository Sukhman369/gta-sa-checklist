import confetti from 'canvas-confetti';

export function fireChapterConfetti(accentColor = '#22c55e') {
  confetti({
    particleCount: 55,
    spread: 68,
    origin: { y: 0.72 },
    colors: [accentColor, '#4ade80', '#eab308', '#f1f5f2'],
    disableForReducedMotion: true,
  });
}

export function fireMilestoneConfetti(isFinale: boolean) {
  const count = isFinale ? 140 : 85;
  confetti({
    particleCount: count,
    spread: isFinale ? 95 : 80,
    startVelocity: isFinale ? 42 : 34,
    origin: { y: 0.65 },
    colors: ['#22c55e', '#4ade80', '#eab308', '#f97316', '#f1f5f2'],
    disableForReducedMotion: true,
  });
}

export function playRespectChime(enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    // Short uplifting GTA-inspired triad (G4 -> B4 -> D5)
    const notes = [392.0, 493.88, 587.33];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);

      gain.gain.setValueAtTime(0.001, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.065 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.38);
    });
  } catch {
    // Ignore audio context errors when blocked by browser autoplay policy
  }
}
