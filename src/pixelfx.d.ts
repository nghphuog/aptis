declare module "pixelfx" {
  export type Frame = { w: number; h: number };
  export type Effect = {
    meta: {
      name: string;
      desc?: string;
      tags?: string[];
      size: [number, number];
      origin: [number, number];
      duration: number;
      loop?: boolean;
      actor?: boolean | number;
      bg?: string;
    };
    act?: object;
  };
  type Actor = object;
  type Options = { x: number; y: number; palette?: string[]; light?: number };
  type Painter = { place(x: number, y: number): Painter };
  type Player = {
    t: number;
    options: { actor?: Actor };
    shake?: [number, number];
    update(seconds: number): void;
    draw(frame: Frame, layer?: "back" | "front"): void;
    done(): boolean;
  };

  export function createFrame(width: number, height: number): Frame;
  export function clearFrame(frame: Frame): Frame;
  export function createFx(effect: Effect, options: Options): Player;
  export function createAct(effect: Effect, options: Options): Player;
  export function actBounds(effect: Effect): { x0: number; y0: number; x1: number; y1: number };
  export function composite(
    frame: Frame,
    pixels: Uint8ClampedArray,
    background: Uint32Array | null,
  ): void;
  export function backdrop(
    kind: string,
    width: number,
    height: number,
    ground: number,
  ): Uint32Array;
  export function painterFor(frame: Frame): Painter;
  export function stockActor(): Actor;
  export function drawActor(painter: Painter, actor: Actor, alpha: number): void;
  export function actorAlphaOf(effect: Effect, time: number, options: Player["options"]): number;
}

declare module "pixelfx/fx/index" {
  export const effects: Record<string, import("pixelfx").Effect>;
  export const categories: readonly { id: string; name: string }[];
}

declare module "pixelfx/fx/*" {
  export const meta: import("pixelfx").Effect["meta"];
  export const act: import("pixelfx").Effect["act"];
}
