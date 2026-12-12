import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Layers3,
  Package,
  ReceiptText,
  LogOut,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { money, total, type Cart } from "./data";
import "./admin.css";
export const localDemo = !!document.querySelector(
  'meta[name="na-local"][content="sandbox"]',
);
type Entry = {
  id: string;
  name: string;
  s: string;
  size: string;
  cents: number | null;
};
type Item = Entry & { qty: number; rev: number };
type Status = "pending" | "paid" | "cancelled" | "packed";
type Order = {
  id: string;
  created: string;
  amount: number;
  status: Status;
  lines: (Entry & { n: number })[];
};
type Event9 = {
  seq: number;
  created: string;
  event: string;
  payload: { orderId?: string; grossMinor?: number; id?: string; qty?: number };
};
type Data = { orders: Order[]; stock: Item[]; events: Event9[] };
const captions = {
  pending: "Do opłacenia",
  paid: "Opłacono testowo",
  cancelled: "Anulowano",
  packed: "Spakowano",
};
async function request<T>(path: string, body: unknown = {}): Promise<T> {
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok)
    throw Object.assign(new Error(payload.error), { status: response.status });
  return payload;
}
const problem = (e: unknown) =>
  e instanceof Error ? e.message : "Brak odpowiedzi serwera.";
export function Trial({ cart }: { cart: Cart }) {
  const [state, set] = useState(""),
    [busy, wait] = useState(false),
    [sent, done] = useState(false);
  const [token] = useState(() => crypto.randomUUID());
  return (
    <div className="trial9">
      <p>
        Tylko test lokalny. Zapiszesz koszyk w panelu i zarezerwujesz testowy
        stan magazynowy. Bez płatności i dostawy.
      </p>
      <button
        className="btn"
        disabled={busy || sent || total(cart) === null}
        onClick={async () => {
          wait(true);
          try {
            const order = await request<{ id: string; amount: number }>(
              "trial",
              { cart, token },
            );
            set(
              "Zapisano próbę " +
                order.id.slice(0, 8) +
                " · " +
                money(order.amount / 100),
            );
            done(true);
          } catch (e) {
            set(problem(e));
          } finally {
            wait(false);
          }
        }}
      >
        {sent
          ? "Zapisano"
          : busy
            ? "Zapisywanie…"
            : "Zapisz zamówienie testowe"}
      </button>
      <p role="status">{state}</p>
      <a href="#admin">Otwórz panel testowy ↗</a>
    </div>
  );
}
function StockRow({
  p,
  apply,
  working,
}: {
  p: Item;
  apply: (data: unknown) => void;
  working: boolean;
}) {
  const [value, set] = useState(String(p.qty));
  return (
    <form
      className="item9"
      onSubmit={(e) => {
        e.preventDefault();
        apply({ id: p.id, qty: Number(value), rev: p.rev });
      }}
    >
      <div>
        <b>{p.s}</b>
        <small>
          {p.name} · {p.size} · {p.id}
        </small>
      </div>
      <span>{money(p.cents === null ? null : p.cents / 100)}</span>
      <input
        aria-label={"Stan " + p.id}
        type="number"
        min="0"
        max="100000"
        required
        value={value}
        onChange={(e) => set(e.target.value)}
      />
      <button disabled={working || Number(value) === p.qty}>Zapisz</button>
    </form>
  );
}
export function Admin() {
  const [model, show] = useState<Data | null>(null),
    [busy, wait] = useState(false),
    [error, inform] = useState(""),
    [section, view] = useState(0),
    [filter, set] = useState("");
  async function act(path = "admin", body: unknown = {}) {
    wait(true);
    inform("");
    try {
      if (path !== "admin") await request(path, body);
      if (path === "logout") {
        show(null);
        return;
      }
      show(await request<Data>("admin"));
    } catch (e) {
      if (e instanceof Error && "status" in e && e.status === 401) show(null);
      inform(problem(e));
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (localDemo) void act();
  }, []);
  const orders = model?.orders || [],
    billing =
      model?.events.filter((e) => e.event === "billing.test_ready") || [];
  const tabs = ["Zamówienia", "Magazyn", "Rozliczenia", "Historia"];
  const icons = [ShoppingBag, Package, ReceiptText, Layers3];
  return (
    <main className="office9">
      <aside>
        <div className="brand9">Natural Aromas</div>
        <small>Panel testowy · V9</small>
        {model && (
          <div>
            {tabs.map((name, j) => {
              const Icon = icons[j];
              return (
                <button
                  key={name}
                  aria-pressed={section === j}
                  onClick={() => {
                    view(j);
                    set("");
                  }}
                >
                  <Icon size={18} />
                  {name}
                </button>
              );
            })}
          </div>
        )}
        <a href="#start">
          Wróć do sklepu <ArrowUpRight size={17} />
        </a>
        {model && (
          <button onClick={() => act("logout")}>
            <LogOut size={15} />
            Wyloguj
          </button>
        )}
      </aside>
      <section>
        {!localDemo ? (
          <h1>Panel wymaga lokalnego serwera. Uruchom npm run demo.</h1>
        ) : !model ? (
          <form
            className="login9"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const key = String(new FormData(form).get("key")).trim();
              form.reset();
              void act("login", { key });
            }}
          >
            <small>Dostęp administratora</small>
            <h1>Panel sklepu</h1>
            <label>
              Klucz lokalny
              <input name="key" type="password" autoComplete="off" required />
            </label>
            <p>
              Odczytaj plik admin.key z katalogu .natural-aromas-v9 w folderze
              użytkownika. Nie wysyłaj klucza do Gemini.
            </p>
            <button disabled={busy}>Zaloguj</button>
          </form>
        ) : (
          <>
            <div className="top9">
              <h1>{tabs[section]}</h1>
              <button onClick={() => act()} disabled={busy}>
                <RefreshCw size={15} />
                Odśwież
              </button>
            </div>
            <div className="stats9">
              {[
                ["Zamówienia", orders.length],
                [
                  "Do opłacenia",
                  orders.filter((o) => o.status === "pending").length,
                ],
                [
                  "Symulowane wpłaty",
                  money(
                    orders
                      .filter((o) => ["paid", "packed"].includes(o.status))
                      .reduce((s, o) => s + o.amount, 0) / 100,
                  ),
                ],
              ].map(([label, n]) => (
                <div key={label}>
                  <small>{label}</small>
                  <strong>{n}</strong>
                </div>
              ))}
            </div>
            {section < 2 && (
              <input
                type="search"
                placeholder="Szukaj po nazwie lub identyfikatorze"
                aria-label="Szukaj"
                value={filter}
                onChange={(e) => set(e.target.value)}
              />
            )}
            <div className="paper9">
              {section === 0 && (
                <>
                  {!orders.length && (
                    <p>
                      Brak zamówień. W sklepie dodaj produkt do koszyka i zapisz
                      próbę w podsumowaniu.
                    </p>
                  )}
                  {orders
                    .filter((o) =>
                      [o.id, ...o.lines.map((p) => p.name + " " + p.s)]
                        .join(" ")
                        .toLowerCase()
                        .includes(filter.toLowerCase()),
                    )
                    .map((o) => (
                      <div className="order9" key={o.id}>
                        <div className="top9">
                          <b>
                            #{o.id.slice(0, 8)} · {money(o.amount / 100)}
                          </b>
                          <small>{captions[o.status]}</small>
                        </div>
                        <small>
                          {new Date(o.created).toLocaleString("pl-PL")}
                        </small>
                        {o.lines.map((p) => (
                          <p key={p.id}>
                            {p.n} × {p.name} · {p.s} · {p.size}
                          </p>
                        ))}
                        {o.status === "pending" && (
                          <>
                            <button
                              disabled={busy}
                              onClick={() =>
                                act("status", { id: o.id, status: "paid" })
                              }
                            >
                              Symuluj wpłatę
                            </button>
                            <button
                              disabled={busy}
                              onClick={() =>
                                act("status", { id: o.id, status: "cancelled" })
                              }
                            >
                              Anuluj próbę
                            </button>
                          </>
                        )}
                        {o.status === "paid" && (
                          <button
                            disabled={busy}
                            onClick={() =>
                              act("status", { id: o.id, status: "packed" })
                            }
                          >
                            Oznacz jako spakowane
                          </button>
                        )}
                      </div>
                    ))}
                </>
              )}
              {section === 1 && (
                <>
                  <p>
                    Stany testowe. Wszystkie ceny pochodzą z archiwalnego
                    katalogu.
                  </p>
                  {model.stock
                    .filter((p) =>
                      (p.id + " " + p.name + " " + p.s)
                        .toLowerCase()
                        .includes(filter.toLowerCase()),
                    )
                    .map((p) => (
                      <StockRow
                        key={p.id + "-" + p.rev}
                        p={p}
                        working={busy}
                        apply={(data) => act("stock", data)}
                      />
                    ))}
                </>
              )}
              {section === 2 && (
                <>
                  <b>Integracja zewnętrzna wyłączona</b>
                  <p>
                    Po symulacji wpłaty możesz pobrać dane testowe dla
                    przyszłego adaptera. Plik nie jest fakturą.
                  </p>
                  {billing.map((e) => (
                    <div className="top9 order9" key={e.seq}>
                      <span>
                        #{e.payload.orderId?.slice(0, 8)} ·{" "}
                        {money(Number(e.payload.grossMinor) / 100)}
                      </span>
                      <a
                        download={"test-" + e.seq + ".json"}
                        href={
                          "data:application/json;charset=utf-8," +
                          encodeURIComponent(JSON.stringify(e.payload, null, 2))
                        }
                      >
                        Pobierz JSON ↓
                      </a>
                    </div>
                  ))}
                </>
              )}
              {section === 3 && (
                <>
                  {!model.events.length && <p>Brak wpisów.</p>}
                  {model.events.map((e) => (
                    <div className="order9" key={e.seq}>
                      <small>{e.created} UTC</small>
                      <p>
                        {e.event} · {e.payload.orderId || e.payload.id}{" "}
                        {e.payload.qty !== undefined
                          ? " → " + e.payload.qty + " szt."
                          : ""}
                      </p>
                    </div>
                  ))}
                </>
              )}
            </div>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
