import { createContext, useContext, useEffect, useRef } from "react";

type Cue = "tap" | "drop" | "travel" | "correct" | "retry" | "finish";
type Play = (cue: Cue, source?: Element) => void;

export const GameSoundContext = createContext<Play>(() => {});

export function useGameSound() {
  return useContext(GameSoundContext);
}

const patterns = {
  tap: [74],
  drop: [62, 74],
  travel: [57, 69],
  correct: [72, 76, 79, 84],
  retry: [65, 60],
  finish: [67, 71, 74, 79, 83, 86],
} satisfies Record<Cue, number[]>;

export function useGameAudio(enabled: boolean, quiet: boolean, ambient: boolean) {
  const context = useRef<AudioContext>(null);
  const music = useRef<HTMLAudioElement>(null);

  function unlock() {
    if (!context.current && !document.hidden) {
      try {
        context.current = new AudioContext();
      } catch {
        return;
      }
    }
    const audio = context.current;
    if (audio?.state === "suspended") void audio.resume().catch(() => {});
  }

  function startMusic() {
    if (document.hidden) return;
    if (!music.current) {
      const track = new Audio(`${import.meta.env.BASE_URL}game/moonlit-grove.mp3`);
      track.loop = true;
      track.volume = 0.36;
      music.current = track;
    }
    if (music.current.paused) void music.current.play().catch(() => {});
  }

  useEffect(() => {
    function sync() {
      if (enabled && ambient && !document.hidden) startMusic();
      else music.current?.pause();
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      music.current?.pause();
    };
  }, [enabled, ambient]);

  useEffect(() => {
    if (enabled && !quiet) return;
    const audio = context.current;
    context.current = null;
    void audio?.close().catch(() => {});
  }, [enabled, quiet]);

  const play: Play = (cue, source) => {
    if (!enabled || quiet || document.hidden || source?.closest("[data-game-quiet]")) return;
    if ([...document.querySelectorAll("audio")].some((audio) => !audio.paused && !audio.ended))
      return;
    unlock();
    const audio = context.current;
    if (!audio) return;
    const now = audio.currentTime;
    const interval = cue === "tap" ? 0.036 : cue === "finish" ? 0.096 : 0.071;
    patterns[cue].forEach((midi, index, notes) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const start = now + index * interval;
      const duration = interval * (index === notes.length - 1 && cue !== "tap" ? 1.7 : 0.87);
      oscillator.type = cue === "tap" || cue === "retry" ? "triangle" : "square";
      oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(cue === "tap" ? 0.027 : 0.041, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.004);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
    });
  };

  return { play, unlock, startMusic };
}
