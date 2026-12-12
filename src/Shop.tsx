import { useState, useContext, useEffect, useRef } from "react";
import {
  families,
  find,
  money,
  products,
  scents,
  clean,
  type Product,
} from "./data.ts";
import { Expand, ArrowRight, ArrowLeft, X } from "lucide-react";
import { asset, Store, Card, Photo, Bag, Fav, Qty } from "./main";
function ZoomImage({ img, alt }: { img: string; alt: string }) {
  const [magnify, zoom] = useState(false);
  return (
    <div className="lens">
      <button
        aria-label={magnify ? "Pomniejsz" : "Powiększ szczegóły"}
        aria-pressed={magnify}
        onClick={(e) => {
          const panel = e.currentTarget.parentElement!;
          const r = e.currentTarget.getBoundingClientRect();
          const x = e.detail ? (e.clientX - r.left) / r.width : 0.5;
          const y = e.detail ? (e.clientY - r.top) / r.height : 0.5;
          zoom(!magnify);
          requestAnimationFrame(() =>
            panel.scrollTo(
              panel.scrollWidth * x - panel.clientWidth / 2,
              panel.scrollHeight * y - panel.clientHeight / 2,
            ),
          );
        }}
      >
        <img className={"big " + img} src={asset(img)} alt={alt} />
      </button>
    </div>
  );
}
function Gallery({ p }: { p: Product }) {
  const [idx, pick] = useState(0),
    modal = useRef<HTMLDialogElement>(null);
  const gallery = [
    p.img,
    ...((
      {
        "0-0": ["campaign0"],
        "1-0": ["campaign0"],
        "1-4": ["campaign1"],
        "0-8": ["campaign2"],
      } as Record<string, string[]>
    )[p.id] || []),
    p.img.startsWith("note")
      ? ["crystal", "crystal", "cream", "leaf", "leaf", "oil", "hands"][p.f]
      : "note" + scents.indexOf(p.s),
  ];
  const turn = (d: number) =>
    pick((v) => (v + d + gallery.length) % gallery.length);
  const caption =
    idx || p.img.startsWith("note")
      ? "Wizualizacja inspiracyjna."
      : p.f === 3
        ? "Zdjęcie rodziny mgiełek z katalogu."
        : "Zdjęcie produktu z katalogu.";
  return (
    <div className="gallery">
      <button
        className="view"
        aria-label="Powiększ zdjęcie"
        onClick={() => modal.current?.showModal()}
      >
        <span className="fade" key={idx}>
          <img
            className={"product-shot " + gallery[idx]}
            src={asset(gallery[idx])}
            alt={p.name + " · " + p.s}
          />
        </span>
        <i className="icon">
          <Expand size={18} />
        </i>
      </button>
      <div className="row">
        {gallery.map((img, i) => (
          <button
            aria-label={"Zdjęcie " + (i + 1)}
            aria-pressed={i === idx}
            key={img}
            onClick={() => pick(i)}
          >
            <Photo img={img} alt="" />
          </button>
        ))}
      </div>
      <small>{caption}</small>
      <dialog
        aria-label={"Galeria " + p.name}
        ref={modal}
        className="zoom"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") turn(-1);
          if (e.key === "ArrowRight") turn(1);
        }}
      >
        <div className="between">
          <strong>
            {p.name} · {p.s}
          </strong>
          <button
            aria-label="Zamknij galerię"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </div>
        <ZoomImage key={idx} img={gallery[idx]} alt={caption} />
        <div className="row">
          <button
            className="circle"
            aria-label="Poprzednie zdjęcie"
            onClick={() => turn(-1)}
          >
            <ArrowLeft />
          </button>
          <small aria-live="polite">
            {idx + 1} / {gallery.length}
          </small>
          <button
            className="circle"
            aria-label="Następne zdjęcie"
            onClick={() => turn(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </div>
  );
}
function Detail({ p }: { p: Product }) {
  const { cart, open, change } = useContext(Store),
    [qty, set] = useState(1),
    left = 99 - (cart[p.id] || 0);
  return (
    <>
      <a className="under" href={"#katalog/" + p.f}>
        ← {p.cat}
      </a>
      <div className="detail">
        <Gallery p={p} />
        <div>
          <div className="label">
            {p.s} · {p.size}
          </div>
          <h1>{p.name}</h1>
          <h3>{money(p.price)}</h3>
          <p>{p.desc}</p>
          <label>
            Zapach
            <select
              value={p.id}
              onChange={(e) => (location.hash = "produkt/" + e.target.value)}
            >
              {products
                .filter((o) => o.f === p.f)
                .map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.s}
                  </option>
                ))}
            </select>
          </label>
          <div className="buy row">
            {left > 0 && <Qty n={Math.min(qty, left)} max={left} set={set} />}
            <button
              disabled={!left}
              className="btn"
              onClick={() => {
                change(p.id, (cart[p.id] || 0) + qty);
                set(1);
                open("Koszyk");
              }}
            >
              {left ? "Dodaj do koszyka" : "Limit 99 szt."}
            </button>
            <Fav id={p.id} />
          </div>
          <p>
            Tryb demonstracyjny ·{" "}
            {p.price ? "cena brutto z maja 2025 r." : "brak ceny w cenniku."}{" "}
            Dostępność do potwierdzenia.
          </p>
          <details>
            <summary>Informacje o produkcie</summary>
            <p>
              {p.cat} · {p.size} · {p.s}. Pełny skład INCI i instrukcja
              stosowania wymagają uzupełnienia z etykiety.
            </p>
          </details>
        </div>
      </div>
      <h2>
        Odkryj <em>także</em>
      </h2>
      <div className="grid">
        {products
          .filter(
            (o) =>
              (o.f !== p.f && o.s === p.s) || (o.f === p.f && o.id !== p.id),
          )
          .sort((a, b) => Number(b.s === p.s) - Number(a.s === p.s))
          .slice(0, 4)
          .map((o) => (
            <Card p={o} key={o.id} />
          ))}
      </div>
    </>
  );
}
export default function Shop({ route }: { route: string }) {
  const [path, arg] = route.split("/"),
    fav = path === "ulubione";
  const cached = useRef(history.state?.catalogue);
  const [query, q] = useState<string>(cached.current?.query || ""),
    [category, c] = useState<string>(
      cached.current?.category ?? (path === "katalog" ? (arg ?? "") : ""),
    ),
    [scent, s] = useState<string>(
      cached.current?.scent ??
        (path === "zapach"
          ? scents.find((x) => encodeURIComponent(x) === arg) || ""
          : ""),
    ),
    [sort, order] = useState<string>(cached.current?.sort || "");
  useEffect(() => {
    if (path === "produkt" || path === "zamowienie") return;
    const storePosition = () => {
      try {
        history.replaceState(
          {
            ...history.state,
            catalogue: { query, category, scent, sort, y: window.scrollY },
          },
          "",
        );
      } catch {
        /* file protocol can disable history writes */
      }
    };
    const y = cached.current?.y;
    const id = requestAnimationFrame(() => {
      if (y) window.scrollTo(0, y);
      cached.current = null;
      storePosition();
    });
    document.addEventListener("click", storePosition, true);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("click", storePosition, true);
    };
  }, [query, category, scent, sort, path]);

  const { likes } = useContext(Store);
  if (path === "zamowienie")
    return (
      <section className="checkout wrap">
        <h1>Podsumowanie</h1>
        <Bag checkout />
      </section>
    );
  if (path === "produkt")
    return (
      <section className="wrap">
        {find(arg) ? (
          <Detail p={find(arg)} />
        ) : (
          <a href="#katalog">Brak produktu. Wróć do katalogu</a>
        )}
      </section>
    );
  const items = products.filter(
    (p) =>
      (!fav || likes[p.id]) &&
      (!category || String(p.f) === category) &&
      (!scent || scent === p.s) &&
      clean(query)
        .split(/\s+/)
        .every((word) =>
          clean([p.name, p.cat, p.size, p.s, p.desc].join(" ")).includes(word),
        ),
  );
  if (!sort) {
    const featured = [
      "0-0",
      "1-4",
      "2-1",
      "3-2",
      "4-5",
      "5-3",
      "6-0",
      "0-8",
      "1-0",
    ];
    const rank = (p: Product) =>
      featured.includes(p.id)
        ? featured.indexOf(p.id)
        : 10 + Number(p.id.split("-")[1]);
    items.sort((a, b) => rank(a) - rank(b));
  }
  if (sort)
    items.sort((a, b) =>
      sort === "az"
        ? a.name.localeCompare(b.name, "pl")
        : a.price === null
          ? Number(b.price !== null)
          : b.price === null
            ? -1
            : (a.price - b.price) * (sort === "asc" ? 1 : -1),
    );
  return (
    <section className="wrap catalogue">
      <div className="label">Natural Aromas</div>
      <h1>
        {fav
          ? "Ulubione"
          : path === "szukaj"
            ? "Szukaj"
            : scent ||
              families[Number(category || -1)]?.[1] ||
              "Wszystkie produkty"}
      </h1>
      <p>
        Demo · ceny detaliczne brutto z maja 2025 r. i dostępność wymagają
        potwierdzenia. Zdjęcia przedstawiają wybrane warianty lub inspiracje.
      </p>
      <div className="filters">
        <input
          type="search"
          aria-label="Szukaj produktu"
          placeholder="Szukaj produktu…"
          autoFocus={path === "szukaj" && !query}
          value={query}
          onChange={(e) => q(e.target.value)}
        />
        <select
          aria-label="Kategoria"
          value={category}
          onChange={(e) => c(e.target.value)}
        >
          <option value="">Wszystkie kategorie</option>
          {families.map((f, i) => (
            <option value={i} key={i}>
              {f[1]}
            </option>
          ))}
        </select>
        <select
          aria-label="Zapach"
          value={scent}
          onChange={(e) => s(e.target.value)}
        >
          <option value="">Wszystkie zapachy</option>
          {scents.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label="Sortowanie"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          <option value="">Sortuj według</option>
          <option value="az">Nazwa A–Z</option>
          <option value="asc">Cena rosnąco</option>
          <option value="desc">Cena malejąco</option>
        </select>
      </div>
      <div className="between">
        <p role="status">Liczba wariantów — {items.length}</p>
        <button
          className="under"
          onClick={() => {
            q("");
            s("");
            c("");
            order("");
          }}
        >
          Wyczyść filtry
        </button>
      </div>
      {!items.length && (
        <p>
          {fav && !Object.keys(likes).length
            ? "Dodaj ulubione produkty za pomocą serca."
            : "Brak wyników. Zmień kryteria wyszukiwania."}{" "}
          <a className="under" href="#katalog">
            Cały katalog
          </a>
        </p>
      )}
      <div className="grid">
        {items.map((p) => (
          <Card p={p} key={p.id} />
        ))}
      </div>
    </section>
  );
}
