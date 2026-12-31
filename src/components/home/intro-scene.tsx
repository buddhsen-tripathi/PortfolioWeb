"use client";

import { useEffect, useRef } from "react";
import type { IntroScene as Scene, IntroSceneImage } from "@/lib/intro-scene";

/*
 * The paper branch behind the intro. The pieces are server-rendered in place; this
 * component only moves them: a grow-in on the first visit of a session (the trunk,
 * then flowers popping open out to the tips, then three buds opening), and after
 * that a light sway, gusts of wind and falling petals. Everything is driven from one
 * animation frame loop that writes transforms directly, and it stops while the
 * hero is off screen or the tab is hidden. Reduced motion gets the finished branch.
 */

const PLAYED_KEY = "intro-scene-played";
const STAGE_MS = 850;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// Overshoots a touch, like paper springing open.
const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

function Piece({ img, opacity, tone }: { img: IntroSceneImage; opacity?: number; tone?: [number, number] }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={img.src}
      alt=""
      draggable={false}
      decoding="async"
      // Low priority keeps these out of the page's preloads: the text and photo come first.
      fetchPriority="low"
      style={{
        left: img.l,
        top: img.t,
        width: img.w,
        opacity,
        filter: tone ? `brightness(${tone[0]}) saturate(${tone[1]})` : undefined,
        transformOrigin: `${img.ox * 100}% ${img.oy * 100}%`,
        transform: `rotate(${img.r}deg)${img.flip ? " scaleX(-1)" : ""}`,
      }}
    />
  );
}

export default function IntroScene({ scene }: { scene: Scene }) {
  const artRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const treeRef = useRef<HTMLDivElement>(null);
  const petalsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const art = artRef.current, stage = stageRef.current, tree = treeRef.current, petalLayer = petalsRef.current;
    if (!art || !stage || !tree || !petalLayer) return;

    // Cover the box, anchored top right (the trunk's side).
    const fit = () => {
      const s = Math.max(art.clientWidth / scene.width, art.clientHeight / scene.height);
      stage.style.transform = `scale(${s})`;
    };
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(art);

    const hinges = [...tree.querySelectorAll<HTMLElement>("[data-hinge]")];
    const specs = [...scene.parts, ...scene.openers];
    const openers = [...tree.querySelectorAll<HTMLElement>("[data-opener]")].map((el) => [...el.querySelectorAll<HTMLElement>("img")]);
    const showStage = (imgs: HTMLElement[], k: number, prevToo: boolean) =>
      imgs.forEach((img, i) => (img.style.opacity = i === k || (prevToo && i === k - 1) ? "1" : "0"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      openers.forEach((imgs) => showStage(imgs, imgs.length - 1, false));
      art.dataset.state = "still";
      return () => resize.disconnect();
    }

    let intro = false;
    try {
      intro = !sessionStorage.getItem(PLAYED_KEY);
    } catch {}

    // Where petals come from: the flower heads.
    const heads = scene.parts.filter((p) => p.stalk).map((p) => [p.x + p.stalk![2], p.y + p.stalk![3]] as const);
    const maxPetals = art.clientWidth < 500 ? 10 : 18;
    type Petal = { el: HTMLImageElement; x: number; y: number; vx: number; rz: number; wx: number; wy: number; wz: number; px: number; py: number; fall: number; flutter: number; life: number; fadeIn: number };
    let petals: Petal[] = [];
    const spawnPetal = (anywhere = false) => {
      if (petals.length >= maxPetals || !heads.length || !scene.petals.length) return;
      const [hx, hy] = heads[(Math.random() * heads.length) | 0];
      const el = document.createElement("img");
      el.src = scene.petals[(Math.random() * scene.petals.length) | 0];
      el.alt = "";
      el.className = "intro-scene-petal";
      el.style.width = `${40 + Math.random() * 26}px`;
      petalLayer.appendChild(el);
      petals.push({
        el,
        x: anywhere ? 200 + Math.random() * (scene.width - 400) : hx - 30,
        y: anywhere ? Math.random() * scene.height * 0.7 : hy - 20,
        vx: -20 - Math.random() * 30,
        rz: Math.random() * 360,
        wx: 60 + Math.random() * 120,
        wy: 40 + Math.random() * 140,
        wz: 20 + Math.random() * 60,
        px: Math.random() * 9,
        py: Math.random() * 9,
        fall: 70 + Math.random() * 60,
        flutter: Math.random() * 10,
        life: 0,
        fadeIn: anywhere ? 0 : 0.6,
      });
    };

    // Wind: a gust swells over 0.9s and dies away; one comes along every 9-16s.
    let gust = { start: -1e9, strength: 0 };
    const gustAt = (t: number) => {
      const dt = (t - gust.start) / 1000;
      if (dt < 0) return 0;
      return gust.strength * (dt < 0.9 ? Math.sin(((dt / 0.9) * Math.PI) / 2) : Math.exp(-(dt - 0.9) / 1.6));
    };
    const timers: number[] = [];
    const sendGust = (strength: number) => {
      gust = { start: performance.now(), strength };
      for (let i = 0; i < 6; i++) timers.push(window.setTimeout(() => spawnPetal(), i * 140 + Math.random() * 200));
    };

    let t0 = 0, last = 0, raf = 0, running = false, nextGust = 0, nextPetal = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const age = now - t0, t = now / 1000;
      if (now > nextGust) {
        sendGust(0.6 + Math.random() * 0.6);
        nextGust = now + 9000 + Math.random() * 7000;
      }
      const g0 = gustAt(now);
      tree.style.transform = `rotate(${0.28 * Math.sin(t * 0.9) + 0.12 * Math.sin(t * 2.1 + 1.3) + 0.9 * g0}deg)`;
      for (let i = 0; i < hinges.length; i++) {
        const p = specs[i];
        // Grow-in: the wave runs from the trunk out to the tips.
        const grow = intro ? Math.max(0, easeOutBack(clamp01((age - 350 - p.reach * 1100 - p.phase * 25) / 480))) : 1;
        const g = gustAt(now - p.reach * 900);
        const a = p.amp * Math.sin(t * p.speed * 2.2 + p.phase) * (0.35 + 1.4 * g) + 6 * g * (0.5 + p.reach);
        hinges[i].style.transform = `translate(${p.x}px,${p.y}px) rotate(${a}deg)${grow !== 1 ? ` scale(${grow})` : ""}`;
      }
      if (intro) {
        scene.openers.forEach((o, n) => {
          const e = age - 1250 - n * 550 - o.reach * 300, k = Math.max(0, Math.min(openers[n].length - 1, Math.floor(e / STAGE_MS)));
          showStage(openers[n], k, e - k * STAGE_MS < STAGE_MS * 0.8);
        });
      }
      if (age > 1600 && now > nextPetal) {
        spawnPetal();
        nextPetal = now + 900 + Math.random() * 1600;
      }
      const wind = 30 + 380 * g0;
      petals = petals.filter((p) => {
        p.life += dt;
        p.vx += (-wind - p.vx) * 0.9 * dt;
        p.x += p.vx * dt + Math.sin(p.life * 2.2 + p.flutter) * 26 * dt;
        p.y += (p.fall + Math.sin(p.life * 3.1 + p.flutter) * 34) * dt;
        p.rz += p.wz * dt * (1 + g0);
        // Tumble, but never fully edge-on: a petal seen side-on is just a sliver.
        const rx = 55 * Math.sin((p.life * p.wx) / 40 + p.px), ry = 50 * Math.sin((p.life * p.wy) / 45 + p.py);
        p.el.style.opacity = String(p.fadeIn ? Math.min(1, p.life / p.fadeIn) : 1);
        p.el.style.transform = `translate3d(${p.x}px,${p.y}px,0) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${p.rz}deg)`;
        if (p.y > scene.height + 80 || p.x < -150) {
          p.el.remove();
          return false;
        }
        return true;
      });
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    let onScreen = true;
    const sync = () => (onScreen && document.visibilityState === "visible" ? start() : stop());
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    document.addEventListener("visibilitychange", sync);

    // Start once the pieces are decoded (or after a moment regardless), so nothing pops in half loaded.
    let cancelled = false;
    const imgs = [...stage.querySelectorAll("img")];
    Promise.race([Promise.allSettled(imgs.map((img) => img.decode())), new Promise((r) => setTimeout(r, 2500))]).then(() => {
      if (cancelled) return;
      try {
        sessionStorage.setItem(PLAYED_KEY, "1");
      } catch {}
      t0 = performance.now();
      nextGust = t0 + (intro ? 4200 : 6000);
      if (intro) {
        hinges.forEach((el, i) => (el.style.transform = `translate(${specs[i].x}px,${specs[i].y}px) scale(0)`));
      } else {
        openers.forEach((imgs) => showStage(imgs, imgs.length - 1, false));
        for (let i = 0; i < Math.min(4, maxPetals); i++) spawnPetal(true);
      }
      art.dataset.state = intro ? "intro" : "live";
      seen.observe(art);
    });

    return () => {
      cancelled = true;
      stop();
      resize.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", sync);
      timers.forEach(clearTimeout);
      petals.forEach((p) => p.el.remove());
    };
  }, [scene]);

  return (
    <div
      ref={artRef}
      aria-hidden
      className="intro-scene pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 overflow-hidden opacity-40 [mask-image:linear-gradient(to_bottom,black_30%,transparent_85%)] sm:h-80 dark:opacity-55"
    >
      <div ref={stageRef} className="intro-scene-stage" style={{ width: scene.width, height: scene.height }}>
        <div ref={treeRef} className="intro-scene-tree" style={{ transformOrigin: `${scene.root[0]}px ${scene.root[1]}px` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={scene.branch.src}
            alt=""
            draggable={false}
            fetchPriority="low"
            className="intro-scene-branch"
            style={{ width: scene.branch.w, transform: `translate(${scene.branch.x}px,${scene.branch.y}px)` }}
          />
          {scene.parts.map((part, i) => (
            <div key={i} data-hinge style={{ zIndex: part.z, transform: `translate(${part.x}px,${part.y}px)` }}>
              {part.stalk && (
                <svg width="1" height="1">
                  <path d={`M0 0Q${part.stalk.join(" ")}`} stroke="#5f6f3c" strokeWidth="6.5" />
                  <path d={`M0 0Q${part.stalk.join(" ")}`} stroke="#8a9a5b" strokeWidth="4" />
                </svg>
              )}
              <Piece img={part.img} tone={part.tone} />
            </div>
          ))}
          {scene.openers.map((opener, i) => (
            <div key={i} data-hinge data-opener style={{ zIndex: opener.z, transform: `translate(${opener.x}px,${opener.y}px)` }}>
              {opener.stages.map((img, k) => (
                <Piece key={k} img={img} opacity={k === 0 ? 1 : 0} />
              ))}
            </div>
          ))}
        </div>
        <div ref={petalsRef} className="intro-scene-petals" />
      </div>
    </div>
  );
}
