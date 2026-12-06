import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Effect } from "pixelfx";

const effects = {
  portal: () => import("pixelfx/fx/spawn/spawn-portal"),
  collect: () => import("pixelfx/fx/pickups/collect-burst"),
  learn: () => import("pixelfx/fx/nature/healing-bloom"),
  correct: () => import("pixelfx/fx/holy/heal-aoe"),
  retry: () => import("pixelfx/fx/ui/exclamation"),
  combo: () => import("pixelfx/fx/ui/combo-counter"),
  flag: () => import("pixelfx/fx/pickups/key-glint"),
  place: () => import("pixelfx/fx/water/ripples"),
};

export type QuestEffect = keyof typeof effects;
export type QuestCue = { effect: QuestEffect; id: number; combo?: number };
const reduced = "(prefers-reduced-motion: reduce)";
const palette = ["#233653", "#3e6684", "#4ca3ad", "#7ee6b9", "#f5e6a3", "#fff4ce"];
const subscribe = (change: () => void) => {
  const media = window.matchMedia(reduced);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
};

export function useQuestMotion(enabled: boolean) {
  const reduceMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(reduced).matches,
    () => false,
  );
  return enabled && !reduceMotion;
}

export function warmQuestEffects() {
  void Promise.all([import("pixelfx"), effects.portal(), effects.correct(), effects.retry()]).catch(
    () => {},
  );
}

export default function PixelEffect({
  cue,
  preview,
  animate,
  restart = 0,
  onError,
}: {
  cue?: QuestCue;
  preview?: Effect;
  animate: boolean;
  restart?: number;
  onError?: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element || (!cue && !preview)) return;
    let frameId = 0;
    let active = true;

    Promise.all([import("pixelfx"), preview ?? effects[cue!.effect]()])
      .then(([core, effect]) => {
        if (!active) return;
        const ctx = element.getContext("2d");
        if (!ctx) {
          onError?.();
          return;
        }
        const meta = effect.meta;
        const acted = Boolean(preview && effect.act);
        const bounds = acted ? core.actBounds(effect) : undefined;
        const pad = preview && bounds ? 8 : 0;
        const width = bounds ? bounds.x1 - bounds.x0 + 2 * pad : meta.size[0];
        const height = bounds ? bounds.y1 - bounds.y0 + 2 * pad : meta.size[1];
        const x = bounds ? pad - bounds.x0 : meta.origin[0];
        const y = bounds ? pad - bounds.y0 : meta.origin[1];
        element.width = width;
        element.height = height;
        const frame = core.createFrame(width, height);
        const pixels = ctx.createImageData(width, height);
        const background = preview ? core.backdrop(meta.bg ?? "dark", width, height, y) : null;
        const options = {
          x,
          y,
          ...(preview ? {} : { palette, light: 0.55 }),
          ...(cue?.effect === "combo" ? { count: cue.combo } : {}),
        };
        const instance = acted ? core.createAct(effect, options) : core.createFx(effect, options);
        const actor =
          preview && !acted && meta.actor ? (instance.options.actor ?? core.stockActor()) : null;
        const duration = meta.duration || 1;
        function draw() {
          core.clearFrame(frame);
          if (actor) {
            instance.draw(frame, "back");
            const time = meta.loop ? instance.t % duration : Math.min(instance.t, duration);
            core.drawActor(
              core.painterFor(frame).place(x, y),
              actor,
              core.actorAlphaOf(effect, time, instance.options),
            );
            instance.draw(frame, "front");
          } else instance.draw(frame);
          core.composite(frame, pixels.data, background);
          const shake = acted ? instance.shake : undefined;
          if (shake && (shake[0] || shake[1])) ctx!.clearRect(0, 0, width, height);
          ctx!.putImageData(pixels, shake?.[0] ?? 0, shake?.[1] ?? 0);
        }
        if (!animate) {
          if (preview) {
            instance.update(duration * 0.3);
            draw();
          }
          return;
        }
        draw();
        let last = performance.now();
        let elapsed = 0;
        function tick(now: number) {
          if (!active) return;
          if (!document.hidden && now - last >= 29) {
            const dt = Math.min((now - last) / 1000, 0.075);
            elapsed += dt;
            instance.update(dt * (preview ? 1 : 2.65));
            draw();
            last = now;
            if (instance.done() || (cue && elapsed >= 1.35)) {
              if (cue) ctx!.clearRect(0, 0, width, height);
              return;
            }
          }
          frameId = requestAnimationFrame(tick);
        }
        frameId = requestAnimationFrame(tick);
      })
      .catch(() => {
        if (active) onError?.();
      });
    return () => {
      active = false;
      cancelAnimationFrame(frameId);
      element.getContext("2d")?.clearRect(0, 0, element.width, element.height);
    };
  }, [cue, preview, animate, restart, onError]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={preview ? "fx-preview-canvas" : "quest-vfx"}
    />
  );
}
