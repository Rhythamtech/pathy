import { getSettings } from "./mock/settings";

export function playTingSound(): void {
  const settings = getSettings();
  if (settings.audio_notifications === false) {
    return;
  }

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    const now = ctx.currentTime;

    // High-pitched crystal "ting" bell sound (C6 1046.5Hz ramping up to E6 1318.5Hz)
    osc.frequency.setValueAtTime(1046.5, now);
    osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.08);

    // Fast attack and bell envelope decay
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.35, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.55);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 650);
  } catch (err) {
    console.warn("Could not play ting audio notification:", err);
  }
}
