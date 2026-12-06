import { createContext, useContext, useEffect, useLayoutEffect, useRef } from "react";

const assetRoot = `${import.meta.env.BASE_URL}game/audio/`;
const samples = {
  tap: { file: "tap.wav", volume: 0.54 },
  drop: { file: "drop.wav", volume: 0.58 },
  travel: { file: "travel.wav", volume: 0.69 },
  correct: { file: "correct.wav", volume: 0.72 },
  retry: { file: "retry.wav", volume: 0.64 },
  finish: { file: "finish.wav", volume: 0.72 },
} as const;
type Cue = keyof typeof samples;
type Play = (cue: Cue, source?: Element) => void;

export const GameSoundContext = createContext<Play>(() => {});

export function useGameSound() {
  return useContext(GameSoundContext);
}

function isLessonAudioPlaying() {
  return [...document.querySelectorAll("audio")].some((audio) => !audio.paused && !audio.ended);
}

export function useGameAudio(enabled: boolean, quiet: boolean, ambient: boolean) {
  const context = useRef<AudioContext>(null);
  const buffers = useRef(new Map<Cue, Promise<AudioBuffer>>());
  const music = useRef<HTMLAudioElement>(null);
  const lastTap = useRef(-Infinity);

  function loadSample(cue: Cue, audio: AudioContext) {
    const cached = buffers.current.get(cue);
    if (cached) return cached;
    const sample = fetch(assetRoot + samples[cue].file)
      .then((response) => {
        if (!response.ok) throw new Error("Game sound could not load");
        return response.arrayBuffer();
      })
      .then((data) => audio.decodeAudioData(data));
    buffers.current.set(cue, sample);
    void sample.catch(() => {
      if (buffers.current.get(cue) === sample) buffers.current.delete(cue);
    });
    return sample;
  }

  function prepare() {
    if (document.hidden) return;
    if (!context.current) {
      try {
        context.current = new AudioContext();
      } catch {
        return;
      }
      const audio = context.current;
      for (const cue of Object.keys(samples) as Cue[]) void loadSample(cue, audio);
    }
    const audio = context.current;
    const running = audio.state === "running" ? Promise.resolve() : audio.resume();
    return { audio, running };
  }

  function unlock() {
    void prepare()?.running.catch(() => {});
  }

  function stopEffects() {
    const audio = context.current;
    context.current = null;
    buffers.current.clear();
    void audio?.close().catch(() => {});
  }

  function startMusic() {
    if (document.hidden) return;
    if (!music.current) {
      const track = new Audio(assetRoot + "campfire-guitar.mp3");
      track.loop = true;
      track.volume = 0.42;
      music.current = track;
    }
    if (music.current.paused) void music.current.play().catch(() => {});
  }

  useEffect(() => {
    function sync() {
      if (document.hidden) stopEffects();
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

  useLayoutEffect(() => {
    if (!enabled || quiet) stopEffects();
  }, [enabled, quiet]);
  useEffect(() => stopEffects, []);

  const play: Play = (cue, source) => {
    if (!enabled || quiet || document.hidden || source?.closest("[data-game-quiet]")) return;
    if (isLessonAudioPlaying()) return;
    const now = performance.now();
    if (cue === "tap" && now - lastTap.current < 75) return;
    if (cue === "tap") lastTap.current = now;
    const prepared = prepare();
    if (!prepared) return;
    const { audio, running } = prepared;
    void Promise.all([running, loadSample(cue, audio)])
      .then(([, buffer]) => {
        if (
          context.current !== audio ||
          document.hidden ||
          isLessonAudioPlaying() ||
          performance.now() - now > 500
        )
          return;
        const player = audio.createBufferSource();
        const gain = audio.createGain();
        player.buffer = buffer;
        gain.gain.value = samples[cue].volume;
        player.connect(gain).connect(audio.destination);
        player.onended = () => {
          player.disconnect();
          gain.disconnect();
        };
        player.start();
      })
      .catch(() => {});
  };

  return { play, unlock, startMusic };
}
