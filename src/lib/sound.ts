import type { Effect } from "@/lib/mines";

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx ??= new Ctor();
  return ctx;
}

function beep(freq: number, duration: number, type: OscillatorType, gain = 0.05) {
  const ac = audio();
  if (!ac) return;
  if (ac.state === "suspended") void ac.resume();
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.value = gain;
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duration);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + duration);
}

export function playEffect(effect: Effect | null, enabled: boolean) {
  if (!enabled || !effect) return;
  if (effect === "open") beep(520, 0.06, "triangle", 0.04);
  else if (effect === "flag") beep(340, 0.07, "square", 0.03);
  else if (effect === "chord") beep(610, 0.08, "triangle", 0.04);
  else if (effect === "short") beep(180, 0.08, "sawtooth", 0.03);
  else if (effect === "boom") {
    beep(90, 0.28, "sawtooth", 0.07);
    beep(60, 0.34, "square", 0.04);
  } else if (effect === "win") {
    beep(523, 0.12, "triangle", 0.05);
    window.setTimeout(() => beep(659, 0.12, "triangle", 0.05), 90);
    window.setTimeout(() => beep(784, 0.18, "triangle", 0.05), 180);
  }
}

export function buzz(effect: Effect | null) {
  if (!effect || typeof navigator === "undefined" || !navigator.vibrate) return;
  if (effect === "flag") navigator.vibrate(12);
  else if (effect === "boom") navigator.vibrate([30, 40, 50]);
  else if (effect === "win") navigator.vibrate([16, 30, 16, 30, 24]);
}
