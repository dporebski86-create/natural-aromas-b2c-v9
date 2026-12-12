import { useEffect, useRef, useState, useContext } from "react";
import {
  ArrowRight,
  Pause,
  Play,
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  ShoppingBag,
  Plus,
} from "lucide-react";
import { asset, Store } from "./main";
import { find, money, families } from "./data";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const reduce = "(prefers-reduced-motion: reduce)";
const scenes = [
  [
    "0-0",
    "Zielona",
    "herbata",
    "Świeża nuta zielonej herbaty w kryształkach soli.",
    "blade",
  ],
  ["1-4", "Owoc", "pomarańczy", "Cukrowy peeling z nutą pomarańczy.", "citrus"],
  [
    "0-8",
    "Soczysta",
    "brzoskwinia",
    "Kąpiel o zapachu dojrzałej brzoskwini.",
    "blossom",
  ],
];
export function Quick({
  ids,
  mini = false,
  compact = false,
  hero = false,
}: {
  ids: string[];
  mini?: boolean;
  compact?: boolean;
  hero?: boolean;
}) {
  const { addMany, cart } = useContext(Store);
  const full = ids.some((id) => cart[id] >= 99);
  const sum = ids.reduce((n, id) => n + (find(id).price ?? 0), 0);
  return (
    <button
      className={
        hero ? "btn add6" : mini ? "instant" : compact ? "quick" : "btn bundle"
      }
      aria-label={
        !mini && !compact
          ? undefined
          : full
            ? "Osiągnięto limit 99 sztuk"
            : "Dodaj do koszyka – " +
              ids.map((id) => find(id).name + " " + find(id).s).join(", ") +
              " – " +
              money(sum)
      }
      disabled={full || !ids.length}
      onClick={() => addMany(ids)}
    >
      {mini ? (
        <Plus size={19} />
      ) : compact ? (
        <ShoppingBag size={21} />
      ) : (
        <>
          <ShoppingBag size={19} />
          {full
            ? "Limit 99 sztuk"
            : ids.length
              ? "Dodaj do koszyka"
              : "Wybierz produkt"}{" "}
          · {money(sum)}
        </>
      )}
    </button>
  );
}
export function Story() {
  const [i, choose] = useState(0),
    el = useRef<HTMLElement>(null),
    touch = useRef([0, 0]);
  const [id, line1, line2, desc, leaf] = scenes[i],
    p = find(id);
  const screen = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    let done = false,
      cleanup: (() => void) | undefined;
    const host = el.current!,
      view = screen.current!;
    if (matchMedia(reduce).matches || !window.WebGL2RenderingContext) return;
    Promise.all([
      import("./studio"),
      document.fonts.load("500 90px 'Cormorant Garamond'"),
      document.fonts.load("italic 500 79px 'Cormorant Garamond'"),
    ])
      .then(([engine]) => {
        if (!done) cleanup = engine.launch(host, view, i);
      })
      .catch(() => host.classList.remove("ready8"));
    return () => {
      done = true;
      cleanup?.();
    };
  }, [i]);
  function next(d: number) {
    choose((v) => (v + d + 3) % 3);
  }
  return (
    <>
      <section
        className={"film6 chapter" + i}
        ref={el}
        data-paused={paused}
        data-motion=""
        aria-label="Polecane zapachy"
        onTouchStart={(e) =>
          (touch.current = [e.touches[0].clientX, e.touches[0].clientY])
        }
        onTouchEnd={(e) => {
          const x = e.changedTouches[0].clientX - touch.current[0];
          if (
            Math.abs(x) <
            Math.abs(e.changedTouches[0].clientY - touch.current[1])
          )
            return;
          if (Math.abs(x) > 70) next(x < 0 ? 1 : -1);
        }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" && !matchMedia(reduce).matches)
            el.current?.style.setProperty(
              "--tilt",
              String(e.clientX / innerWidth - 0.5),
            );
        }}
        onPointerLeave={() => el.current?.style.setProperty("--tilt", "0")}
      >
        <div className="pin6">
          <img className="lake8" src={asset("lake")} alt="" />
          <img
            className="fallback8"
            src={asset(i === 0 ? "jade" : p.img)}
            alt=""
          />
          <canvas key={"canvas-" + id} ref={screen} aria-hidden="true" />
          <div className="mist8" />
          <img className="leaf6" src={asset(leaf)} alt="" />
          <div className="copy8" key={"text-" + id}>
            <div className="cap8">
              <b /> {p.name} · {p.size}
            </div>
            <div className="title8" aria-live="polite">
              <h1>
                {line1} <em>{line2}</em>
              </h1>
              <div aria-hidden="true">
                {i === 1 ? "Ziarenka" : "Kryształki"}{" "}
                <em>{i === 1 ? "cukru" : "soli"}</em>
              </div>
              <div aria-hidden="true">
                Twój <em>rytuał</em>
              </div>
            </div>
            <div className="buy6">
              <Quick ids={[id]} hero />
              <a href={"#produkt/" + id}>
                Poznaj produkt <ArrowUpRight size={17} />
              </a>
              <small>Cena archiwalna z maja 2025 r.</small>
            </div>
          </div>
          <div className="pager6">
            <button aria-label="Poprzednia scena" onClick={() => next(-1)}>
              <ArrowLeft size={18} />
            </button>
            <button aria-label="Następna scena" onClick={() => next(1)}>
              <ArrowRight size={18} />
            </button>
            {scenes.map(([code], j) => (
              <button
                key={code}
                aria-label={find(code).s}
                aria-pressed={i === j}
                onClick={() => choose(j)}
              >
                <img alt="" src={asset(["leaf", "note4", "note8"][j])} />
              </button>
            ))}
          </div>
          <div className="timeline8">
            <span>01</span>
            <i />
            <span>03</span>
          </div>
          <div className="controls8">
            <button
              className="pause8"
              aria-label={paused ? "Wznów ruch" : "Wstrzymaj ruch"}
              onClick={() => setPaused((v) => !v)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
            <button
              onClick={() =>
                el.current?.nextElementSibling?.scrollIntoView({
                  behavior: matchMedia(reduce).matches ? "instant" : "smooth",
                })
              }
            >
              Pomiń intro <ArrowDown size={16} />
            </button>
          </div>
        </div>
      </section>
      <section className="macro6" data-motion="">
        <div>
          <span>0{i + 1} / 03</span>
          <h2>{desc}</h2>
          <a href={"#produkt/" + id}>
            Zobacz {i === 1 ? "peeling" : "sól do kąpieli"} <ArrowUpRight />
          </a>
        </div>
        <img
          loading="lazy"
          src={asset(["splash", "campaign1", "campaign2"][i])}
          alt={p.s}
        />
      </section>
    </>
  );
}
export function Range() {
  return (
    <section className="ranges" data-motion="">
      <div className="between">
        <h2>Twój rytuał</h2>
        <a className="under" href="#katalog">
          Cały sklep <ArrowUpRight size={19} />
        </a>
      </div>
      <div className="gallery7">
        {families.map((f, k) => (
          <a href={"#katalog/" + k} key={k}>
            <img
              src={asset(
                ["crystal", "note4", "cream", "bath", "leaf", "oil", "hands"][
                  k
                ],
              )}
              alt=""
              loading="lazy"
            />
            <span>
              {f[1]} <ArrowUpRight size={20} />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
export function useChoreography() {
  useEffect(() => {
    const sections = [
      ...document.querySelectorAll<HTMLElement>("[data-motion]"),
    ];
    const current = new Set<HTMLElement>();
    let raf = 0;
    const mq = matchMedia(reduce);
    const update = () => {
      raf = 0;
      const visible = [...current].map((node) => ({
        node,
        r: node.getBoundingClientRect(),
      }));
      for (const { node, r } of visible) {
        const t = mq.matches
          ? 0.5
          : clamp((innerHeight - r.top) / (innerHeight + r.height));
        if (node.classList.contains("film6")) {
          const pin = node.firstElementChild as HTMLElement;
          const d = r.height - pin.offsetHeight;
          const v =
            mq.matches || d <= 1
              ? 0
              : clamp((parseFloat(getComputedStyle(pin).top) - r.top) / d);
          const ease = (a: number, b: number) => {
            const n = clamp((v - a) / (b - a));
            return n * n * (3 - 2 * n);
          };
          node.style.setProperty("--p", String(v));
          node.style.setProperty(
            "--zoom",
            String(ease(0, 0.68) - 0.72 * ease(0.78, 1)),
          );
          node.style.setProperty("--out", String(ease(0.16, 0.3)));
          node.style.setProperty("--in", String(ease(0.67, 0.81)));
        }
        node.style.setProperty("--t", String(t));
        node.style.setProperty(
          "--open",
          String(mq.matches ? 1 : clamp((t - 0.05) * 2.65)),
        );
        if (r.top < innerHeight * 0.92 || mq.matches)
          node.classList.add("seen");
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) current.add(e.target as HTMLElement);
          else current.delete(e.target as HTMLElement);
        });
        schedule();
      },
      { rootMargin: "15% 0px" },
    );
    sections.forEach((node) => io.observe(node));
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    mq.addEventListener("change", schedule);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      mq.removeEventListener("change", schedule);
    };
  }, []);
}
