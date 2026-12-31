import { readFile } from "node:fs/promises";
import { join } from "node:path";

/*
 * The animated scene behind the intro: a branch with paper pieces (flowers, buds,
 * leaves) laid out ahead of time in a 'scene.json'. Coordinates are in the scene's
 * own pixel space (`width` x `height`); piece paths are relative to the JSON file.
 */

export type IntroSceneImage = {
  src: string;
  /** Drawn width, and the image's offset from its hinge. */
  w: number;
  l: number;
  t: number;
  /** Rotation in degrees about the point (ox, oy), given as fractions of the image. */
  ox: number;
  oy: number;
  r: number;
  flip?: 1;
};

/** Anything that sways: hinged where it joins the wood. */
type Hinge = {
  x: number;
  y: number;
  z: number;
  /** Sway amplitude (degrees), phase and speed. */
  amp: number;
  phase: number;
  speed: number;
  /** 0 at the trunk, 1 at the far tips: wind and the intro reach it later. */
  reach: number;
};

export type IntroScenePart = Hinge & {
  img: IntroSceneImage;
  /** A flower's stalk: quadratic curve from the hinge, [control x, control y, end x, end y]. */
  stalk?: [number, number, number, number];
  /** [brightness, saturation] */
  tone?: [number, number];
};

/** A bud that opens through its stages during the intro. */
export type IntroSceneOpener = Hinge & { stages: IntroSceneImage[] };

export type IntroScene = {
  version: 1;
  width: number;
  height: number;
  /** Where the branch leaves the frame; the whole branch sways about it. */
  root: [number, number];
  branch: { src: string; x: number; y: number; w: number };
  parts: IntroScenePart[];
  openers: IntroSceneOpener[];
  petals: string[];
};

async function readScene(url: string): Promise<unknown> {
  // A path under public/ is handy for local previews; host the scene with its pieces for production.
  if (url.startsWith("/")) return JSON.parse(await readFile(join(process.cwd(), "public", url), "utf8"));
  const response = await fetch(url, { next: { revalidate: 86400 } });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

/** Loads the scene, or null (the static intro art is used instead) if it's unset or unreadable. */
export async function getIntroScene(url: string | null | undefined): Promise<IntroScene | null> {
  if (!url) return null;
  try {
    const scene = (await readScene(url)) as IntroScene;
    if (scene?.version !== 1 || !Array.isArray(scene.parts) || !scene.branch) return null;
    const base = url.slice(0, url.lastIndexOf("/") + 1);
    const at = <T extends { src: string }>(item: T): T => ({ ...item, src: base + item.src });
    return {
      ...scene,
      branch: at(scene.branch),
      parts: scene.parts.map((part) => ({ ...part, img: at(part.img) })),
      openers: (scene.openers ?? []).map((opener) => ({ ...opener, stages: opener.stages.map(at) })),
      petals: (scene.petals ?? []).map((src) => at({ src }).src),
    };
  } catch (err) {
    console.warn(`Couldn't load the intro scene from ${url}:`, err);
    return null;
  }
}
