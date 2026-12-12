import {
  useEffect,
  useState,
  useRef,
  lazy,
  Suspense,
  createContext,
  useContext,
} from "react";
import { createRoot } from "react-dom/client";
import { localDemo, Trial, Admin } from "./Admin";
import {
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  Heart,
  Search,
  X,
  Menu,
  Plus,
  Minus,
  Trash2,
  ArrowUpRight,
} from "lucide-react";
import {
  products,
  families,
  scents,
  find,
  money,
  total,
  type Cart,
  type Product,
} from "./data.ts";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/700.css";
import "./style.css";
import "./editorial.css";
import "./atelier.css";
import "./ocean.css";
import "./eight.css";
import { Story, Quick, Range, useChoreography } from "./Story";
const Shop = lazy(() => import("./Shop"));
const link = (f: number) => "#katalog/" + f;
const nav = (
  <>
    <a href="#katalog">Produkty</a>
    <a href="#kolekcje">Kolekcje</a>
    <a href="#rytualy">Rytuały</a>
    <a href="#marka">O marce</a>
  </>
);
function Logo() {
  return (
    <a className="logo" href="#start">
      <svg viewBox="0 0 56 56" width="46" aria-hidden="true">
        <circle cx="28" cy="28" r="27" fill="currentColor" />
        <circle
          cx="28"
          cy="28"
          r="24"
          fill="none"
          stroke="#faf9e955"
          strokeWidth=".7"
        />
        <g fill="#fffdf3" fontFamily="Cormorant Garamond" fontSize="29">
          <text x="9" y="35">
            N
          </text>
          <text x="24" y="41" fontStyle="italic">
            A
          </text>
        </g>
      </svg>
      Natural Aromas
    </a>
  );
}
function read<T>(key: string, init: T): T {
  try {
    const v = JSON.parse(localStorage.getItem("na-" + key) || "null");
    if (
      v &&
      Object.keys(v).every(
        (k) => find(k) && Number.isInteger(v[k]) && v[k] > 0 && v[k] <= 99,
      )
    )
      return v;
  } catch {
    return init;
  }
  return init;
}
function useStore() {
  const [cart, set] = useState<Cart>(() => read("bag", {})),
    [likes, like] = useState<Cart>(() => read("likes", {})),
    [panel, open] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem("na-bag", JSON.stringify(cart));
      localStorage.setItem("na-likes", JSON.stringify(likes));
    } catch {
      /* private mode */
    }
  }, [cart, likes]);
  function change(id: string, n: number) {
    const next = { ...cart };
    if (n > 0) next[id] = Math.min(99, n);
    else delete next[id];
    set(next);
  }
  return {
    cart,
    change,
    addMany: (ids: string[]) => {
      set((current) => {
        const next = { ...current };
        ids.forEach((id) => (next[id] = Math.min(99, (next[id] || 0) + 1)));
        return next;
      });
      open("Koszyk");
    },
    likes,
    toggle: (id: string) => {
      const a = { ...likes };
      if (a[id]) delete a[id];
      else a[id] = 1;
      like(a);
    },
    panel,
    open,
  };
}
export const Store = createContext<ReturnType<typeof useStore>>(null!);
export function Fav({ id }: { id: string }) {
  const { likes, toggle } = useContext(Store);
  return (
    <button
      className="icon"
      aria-label="Ulubione"
      aria-pressed={!!likes[id]}
      onClick={() => toggle(id)}
    >
      <Heart fill={likes[id] ? "currentColor" : "none"} />
    </button>
  );
}
export function Photo({ img, alt }: { img: string; alt: string }) {
  return (
    <div className={"photo " + (img === "hero" ? "still" : img)}>
      <img loading="lazy" src={asset(img)} alt={alt} />
    </div>
  );
}
export function Card({ p }: { p: Product }) {
  return (
    <article>
      <a href={"#produkt/" + p.id}>
        <div className="portrait" data-kind={p.img}>
          <Photo
            img={p.img}
            alt={
              p.img.startsWith("note")
                ? "Inspiracja zapachowa"
                : "Zdjęcie kolekcji"
            }
          />
          <Photo
            img={
              p.img.startsWith("note")
                ? [
                    "crystal",
                    "crystal",
                    "cream",
                    "leaf",
                    "leaf",
                    "oil",
                    "hands",
                  ][p.f]
                : "note" + scents.indexOf(p.s)
            }
            alt=""
          />
          <span>
            <ArrowUpRight />
          </span>
        </div>
        <small>
          {p.s} · {p.size}
        </small>
        <h3>{p.name}</h3>
        {money(p.price)}
      </a>
      <Fav id={p.id} />
      {p.price !== null && <Quick ids={[p.id]} mini />}
    </article>
  );
}
function Arrows({ move }: { move: (dir: number) => void }) {
  return (
    <div className="row">
      <button
        className="circle"
        aria-label="Poprzedni"
        onClick={() => move(-1)}
      >
        <ArrowLeft />
      </button>
      <button className="circle" aria-label="Następny" onClick={() => move(1)}>
        <ArrowRight />
      </button>
    </div>
  );
}
function Rituals() {
  const [selected, select] = useState(0);
  const options = [
    {
      name: "Zielona herbata",
      photo: "hero",
      text: "Od żelu pod prysznic przez cukrowy peeling po aksamitne masło do ciała. Trzy konsystencje łączy zapach zielonej herbaty.",
      ids: ["4-0", "1-0", "2-0"],
    },
    {
      name: "Owoc mango",
      photo: "note1",
      text: "Zacznij od kąpieli z solą o zapachu mango. Do masażu wybierz olej, a na koniec sięgnij po lekką mgiełkę z tej samej kolekcji.",
      ids: ["0-1", "5-1", "3-1"],
    },
    {
      name: "Trufla",
      photo: "note2",
      text: "Ciepła nuta trufli w trzech odsłonach. Wybierz peeling do ciała, masło i krem do dłoni, który możesz zabrać ze sobą.",
      ids: ["1-2", "2-2", "6-2"],
    },
  ];
  const r = options[selected];
  const [steps, pick] = useState([true, true, true]);
  return (
    <section className="wrap ritual" data-motion="" id="rytualy">
      <div>
        <div className="label">Rytuały Natural Aromas</div>
        <h2>
          Stwórz własny
          <br />
          <em>rytuał</em>
        </h2>
        <div className="switches">
          {options.map((v, k) => (
            <button
              key={k}
              onClick={() => {
                select(k);
                pick([true, true, true]);
              }}
              aria-pressed={selected === k}
            >
              {v.name}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="steps">
          <p>{r.text}</p>
          <small>Wybierz produkty do swojego rytuału</small>
          {r.ids.map((id, j) => (
            <div className="buildrow" key={id}>
              <input
                type="checkbox"
                checked={steps[j]}
                aria-label={find(id).name}
                onChange={() => pick(steps.map((v, k) => (k === j ? !v : v)))}
              />
              <a href={"#produkt/" + id}>
                {find(id).name} <ArrowUpRight size={15} />
              </a>
              <span>{money(find(id).price)}</span>
            </div>
          ))}
        </div>
        <Quick ids={r.ids.filter((_, k) => steps[k])} />
      </div>
      <div key={r.photo} className="fade mood">
        <Photo img={r.photo} alt={"Inspiracja – " + r.name} />
        <div className="orbit" aria-hidden="true">
          {r.ids.map((id, k) => (
            <div className={steps[k] ? "active" : ""} key={id}>
              <img
                alt=""
                loading="lazy"
                src={asset(
                  [
                    "crystal",
                    "crystal",
                    "cream",
                    "bath",
                    "leaf",
                    "oil",
                    "hands",
                  ][find(id).f],
                )}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function Notes() {
  const [i, choose] = useState(0);
  const [more, show] = useState(false);
  const indices = [
    0,
    4,
    8,
    12,
    2,
    ...scents.map((_, k) => k).filter((k) => ![0, 4, 8, 12, 2].includes(k)),
  ];
  return (
    <section className="atlas wrap" id="kolekcje" data-motion="">
      <div className="still-life">
        <div key={i} className="art">
          <Photo img={"note" + i} alt={scents[i]} />
        </div>
        <img
          className="loose"
          src={asset(i === 8 ? "blossom" : i === 4 ? "neroli" : "sprig")}
          alt=""
          loading="lazy"
        />
        <a
          className="collection-link"
          href={"#zapach/" + encodeURIComponent(scents[i])}
        >
          Zobacz produkty <ArrowUpRight size={20} />
        </a>
      </div>
      <div className="scent-list">
        <div className="label">17 kompozycji zapachowych</div>
        <h2>
          Wybierz <em>swój zapach</em>
        </h2>
        <div className="options">
          {indices.slice(0, more ? 17 : 5).map((id, n) => (
            <button key={id} onClick={() => choose(id)} aria-pressed={i === id}>
              <small>{String(n + 1).padStart(2, "0")}</small>
              <img loading="lazy" src={asset("note" + id)} alt="" />
              {scents[id]}
              <ArrowRight size={22} />
            </button>
          ))}
        </div>
        <button
          className="under"
          aria-expanded={more}
          onClick={() => {
            if (more && !indices.slice(0, 5).includes(i)) choose(0);
            show(!more);
            if (more) document.getElementById("kolekcje")?.scrollIntoView();
          }}
        >
          {more ? "Zwiń listę" : "Pokaż wszystkie zapachy"}{" "}
          {more ? <Minus size={17} /> : <Plus size={17} />}
        </button>
        <a
          className="btn compact"
          aria-live="polite"
          href={"#zapach/" + encodeURIComponent(scents[i])}
        >
          {scents[i]} <ArrowUpRight size={18} />
        </a>
      </div>
    </section>
  );
}
function Home() {
  const rail = useRef<HTMLDivElement>(null);
  useChoreography();
  return (
    <>
      <Story />
      <Range />
      <Rituals />{" "}
      <section className="wrap picks" data-motion="">
        <div className="between">
          <h2>
            Nasze <em>propozycje</em>
          </h2>
          <Arrows
            move={(d) => {
              const el = rail.current!,
                max = el.scrollWidth - el.clientWidth;
              if (d > 0 && el.scrollLeft >= max - 2) el.scrollTo({ left: 0 });
              else if (d < 0 && el.scrollLeft < 2) el.scrollTo({ left: max });
              else el.scrollBy({ left: d * (el.children[0].clientWidth + 22) });
            }}
          />
        </div>
        <div className="rail" ref={rail}>
          {["0-0", "1-4", "0-8", "1-0", "2-1", "3-2", "5-0", "4-0", "6-2"].map(
            (id) => (
              <Card p={find(id)} key={id} />
            ),
          )}
        </div>
      </section>
      <Notes />
      <section className="manifest" id="marka" data-motion="">
        <img
          className="water"
          src={asset("bath")}
          alt="Białe kwiaty na powierzchni wody"
          loading="lazy"
        />
        <div className="veil" />
        <div className="narration">
          <div className="label">O marce</div>
          <h2>
            Od pierwszej nuty
            <br />
            <em>do ostatniej kropli.</em>
          </h2>
          <p>
            W Natural Aromas ten sam zapach przybiera różne formy. Zanurz dłonie
            w kryształkach soli, poczuj ziarenka cukru w peelingu lub wybierz
            lekką mgiełkę.
          </p>
          <a className="under" href="#rytualy">
            Odkryj rytuały <ArrowUpRight size={18} />
          </a>
        </div>
        <img className="drifting" src={asset("petal")} alt="" />
      </section>
      <section data-motion="" className="textures wrap">
        <div className="label">Pielęgnacja ciała</div>
        <h2>
          Wybierz <em>konsystencję</em>
        </h2>
        <div className="tiles">
          {[0, 2, 5].map((f, i) => (
            <a key={f} href={link(f)}>
              <Photo img={["crystal", "cream", "oil"][i]} alt="" />
              <h3>
                {families[f][1]} <ArrowUpRight />
              </h3>
            </a>
          ))}
        </div>
      </section>{" "}
    </>
  );
}
export function Qty({
  n,
  set,
  max = 99,
}: {
  n: number;
  set: (n: number) => void;
  max?: number;
}) {
  return (
    <div className="qty row">
      <button
        aria-label="Zmniejsz ilość"
        disabled={n <= 1}
        onClick={() => set(n - 1)}
      >
        <Minus />
      </button>
      {n}
      <button
        aria-label="Zwiększ ilość"
        disabled={n >= max}
        onClick={() => set(n + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
export function Bag({ checkout = false }) {
  const { cart, change, open } = useContext(Store);
  const last = Object.keys(cart).at(-1);
  const extra =
    last &&
    products.find(
      (item) =>
        !cart[item.id] && item.price !== null && item.s === find(last).s,
    );

  return (
    <>
      <p>
        Tryb demonstracyjny · ceny detaliczne brutto z maja 2025 r. wymagają
        potwierdzenia.
      </p>
      {Object.entries(cart).map(([id, n]) => {
        const p = find(id);
        return (
          <div className="line" key={id}>
            <Photo img={p.img} alt="" />
            <div>
              <a href={"#produkt/" + id}>{p.name}</a>
              <p>
                {p.s} · {p.size} · {money(p.price)}
              </p>
              <div className="between">
                <Qty n={n} set={(v) => change(id, v)} />
                <button aria-label="Usuń produkt" onClick={() => change(id, 0)}>
                  <Trash2 />
                </button>
              </div>
            </div>
          </div>
        );
      })}
      {Object.keys(cart).length ? (
        <>
          <h3 aria-live="polite">Razem {money(total(cart))}</h3>
          {checkout && localDemo ? (
            <Trial key={JSON.stringify(cart)} cart={cart} />
          ) : checkout ? (
            <>
              <p>
                Dostawa i płatność są wyłączone. Zamówienie nie zostanie
                wysłane.
              </p>
              <button className="btn" disabled>
                Złóż zamówienie
              </button>
            </>
          ) : (
            <a className="btn" href="#zamowienie" onClick={() => open("")}>
              Podsumowanie <ArrowRight />
            </a>
          )}
        </>
      ) : (
        <p>Koszyk jest pusty.</p>
      )}
      {extra && !checkout && (
        <aside className="suggest" key={extra.id}>
          <h3>W tym samym zapachu</h3>
          <div>
            <Photo img={extra.img} alt="" />
            <a href={"#produkt/" + extra.id}>
              {extra.name}
              <small>
                {extra.s} · {extra.size}
              </small>
              {money(extra.price)}
            </a>
            <Quick ids={[extra.id]} compact />
          </div>
        </aside>
      )}
      <p>
        <a className="under" href="#katalog" onClick={() => open("")}>
          Wróć do produktów
        </a>
      </p>
    </>
  );
}
function Drawer() {
  const { panel, open } = useContext(Store),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (panel) ref.current?.showModal();
    else ref.current?.close();
  }, [panel]);
  return (
    <dialog
      aria-label={panel}
      ref={ref}
      onCancel={() => open("")}
      onClick={(e) => {
        if (e.target === ref.current || (e.target as Element).closest("a"))
          open("");
      }}
    >
      <div>
        <div className="between">
          <h2>{panel}</h2>
          <button aria-label="Zamknij" onClick={() => open("")}>
            <X />
          </button>
        </div>
        {panel === "Menu" ? (
          <nav>
            {nav}
            <a href="#ulubione">Ulubione</a>
          </nav>
        ) : panel === "Koszyk" ? (
          <Bag />
        ) : (
          <p>
            Wersja demonstracyjna. Koszyk i ulubione są zapisywane lokalnie w
            przeglądarce. Możesz je usunąć w ustawieniach witryny. Formularz
            newslettera nie przekazuje danych. Sprzedaż jest wyłączona.
            Regulamin, polityka prywatności i warunki dostawy wymagają
            uzupełnienia przed uruchomieniem sklepu.
          </p>
        )}
      </div>
    </dialog>
  );
}
function Footer() {
  const [step, next] = useState(0),
    { open } = useContext(Store);
  return (
    <footer>
      <section className="wrap">
        <div>
          <div className="label">Newsletter</div>
          <h2>
            Listy od <em>Natural Aromas</em>
          </h2>
          <p>
            Newsletter demonstracyjny. Adres nie jest zapisywany ani wysyłany.
          </p>
        </div>
        {step === 2 ? (
          <p role="status">Symulacja zakończona. Adres nie został zapisany.</p>
        ) : step === 1 ? (
          <button className="under" onClick={() => next(2)}>
            Symuluj potwierdzenie z wiadomości e-mail
          </button>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              next(1);
            }}
          >
            <div className="row">
              <input
                aria-label="Adres e-mail"
                placeholder="Adres e-mail"
                required
                type="email"
              />
              <button aria-label="Zapisz się">
                <ArrowRight />
              </button>
            </div>
            <label>
              <input type="checkbox" required /> Chcę otrzymywać newsletter
              Natural Aromas e-mailem.
            </label>
          </form>
        )}
      </section>
      <div className="wrap foot">
        <Logo />
        <nav>{nav}</nav>
        <div>
          Natural Aromas Sp. z o.o.
          <br />
          ul. Kasztanowa 51, 32-020 Wieliczka
          <br />
          <a href="mailto:biuro@naturalaromas.pl">biuro@naturalaromas.pl</a>
          <br />
          <a href="tel:+48508664443">+48 508 664 443</a> ·{" "}
          <a href="https://www.facebook.com/NaturalAromas1">Facebook</a>
        </div>
        <button onClick={() => open("Prywatność i regulamin")}>
          Prywatność i regulamin
        </button>
      </div>
      <small>
        Demo · Aranżacje i zdjęcia makro są wizualizacjami. Ceny brutto z maja
        2025 r. {localDemo && <a href="#admin">Panel testowy ↗</a>}
      </small>
    </footer>
  );
}
function App() {
  const store = useStore(),
    [route, go] = useState(location.hash.slice(1));
  const home = ["", "start", "marka", "kolekcje", "rytualy"].includes(route);
  useEffect(() => {
    const fn = () => go(location.hash.slice(1));
    addEventListener("hashchange", fn);
    return () => removeEventListener("hashchange", fn);
  }, []);
  useEffect(() => {
    store.open("");
    document.title =
      (home
        ? "Pielęgnacja ciała"
        : find(route.split("/")[1])?.name || "Katalog") + " | Natural Aromas";
    if (home && route && route !== "start")
      document.getElementById(route)?.scrollIntoView();
    else {
      scrollTo(0, 0);
      document.querySelector("main")?.focus({ preventScroll: true });
    }
  }, [route, home]);
  return (
    <Store.Provider value={store}>
      {route === "admin" ? (
        <Admin />
      ) : (
        <>
          <header id="start" className={home ? "overlay" : ""}>
            <button
              className="mobile"
              aria-label="Menu"
              onClick={() => store.open("Menu")}
            >
              <Menu />
            </button>
            <nav>{nav}</nav>
            <Logo />
            <div className="tools row">
              <a aria-label="Szukaj" href="#szukaj">
                <Search />
              </a>
              <a aria-label="Ulubione" href="#ulubione">
                <Heart
                  fill={
                    Object.keys(store.likes).length ? "currentColor" : "none"
                  }
                />
              </a>
              <button
                aria-label={
                  "Koszyk, liczba produktów " +
                  Object.values(store.cart).reduce((a, b) => a + b, 0)
                }
                onClick={() => store.open("Koszyk")}
              >
                <ShoppingBag />
                <b key={JSON.stringify(store.cart)}>
                  {Object.values(store.cart).reduce((a, b) => a + b, 0)}
                </b>
              </button>
            </div>
          </header>
          <main tabIndex={-1}>
            {home ? (
              <Home />
            ) : (
              <Suspense fallback={<p role="status">Wczytywanie katalogu…</p>}>
                <Shop key={route} route={route} />
              </Suspense>
            )}
          </main>
          <Footer />
          <Drawer />
        </>
      )}
    </Store.Provider>
  );
}
history.scrollRestoration = "manual";
createRoot(document.getElementById("root")!).render(<App />);
export function asset(name: string) {
  return (
    (window as Window & { pictures?: Record<string, string> }).pictures?.[
      name
    ] || "/" + name + ".webp"
  );
}
