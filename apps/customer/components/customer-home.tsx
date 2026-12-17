"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { BrandMark, Button } from "@hop/ui";

type CategoryKey = "all" | "food" | "market" | "bakery";

type DemoProduct = {
  id: string;
  name: string;
  description: string;
  category: Exclude<CategoryKey, "all">;
  partnerId: string;
  price: number;
  emoji: string;
};

const categories: { id: CategoryKey; label: string; emoji: string }[] = [
  { id: "all", label: "Sve", emoji: "✦" },
  { id: "food", label: "Hrana", emoji: "🍽️" },
  { id: "market", label: "Namirnice", emoji: "🛍️" },
  { id: "bakery", label: "Pekara", emoji: "🥐" },
];

const demoPartners = [
  {
    id: "bistro",
    name: "Bistro Demo",
    type: "Restoran",
    category: "food" as CategoryKey,
    emoji: "🍔",
    description: "Primjer restoranske ponude",
    tone: "violet",
  },
  {
    id: "market",
    name: "Market Demo",
    type: "Prodavnica",
    category: "market" as CategoryKey,
    emoji: "🥑",
    description: "Primjer svakodnevnih namirnica",
    tone: "pink",
  },
  {
    id: "bakery",
    name: "Pekara Demo",
    type: "Pekara",
    category: "bakery" as CategoryKey,
    emoji: "🥖",
    description: "Primjer pekarskih proizvoda",
    tone: "lavender",
  },
];

const demoProducts: DemoProduct[] = [
  {
    id: "burger",
    name: "Classic burger",
    description: "Burger, prilog i sos",
    category: "food",
    partnerId: "bistro",
    price: 12.5,
    emoji: "🍔",
  },
  {
    id: "chicken-wrap",
    name: "Pileći wrap",
    description: "Piletina, povrće i blagi sos",
    category: "food",
    partnerId: "bistro",
    price: 9.5,
    emoji: "🌯",
  },
  {
    id: "salad",
    name: "Svježa salata",
    description: "Sezonsko povrće",
    category: "food",
    partnerId: "bistro",
    price: 7.5,
    emoji: "🥗",
  },
  {
    id: "fruit-box",
    name: "Voćni paket",
    description: "Odabrano svježe voće",
    category: "market",
    partnerId: "market",
    price: 8.9,
    emoji: "🍎",
  },
  {
    id: "daily-basket",
    name: "Dnevna korpa",
    description: "Primjer osnovnih namirnica",
    category: "market",
    partnerId: "market",
    price: 18,
    emoji: "🧺",
  },
  {
    id: "bread",
    name: "Domaći hljeb",
    description: "Primjer pekarskog proizvoda",
    category: "bakery",
    partnerId: "bakery",
    price: 2.5,
    emoji: "🥖",
  },
];

const money = (value: number) => value.toFixed(2).replace(".", ",") + " KM";

export function CustomerHome() {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");
  const [activePartner, setActivePartner] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const [addressInput, setAddressInput] = useState("");
  const [address, setAddress] = useState("Odaberite adresu dostave");
  const [toast, setToast] = useState("");

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("bs");
    return demoProducts.filter((product) => {
      const categoryMatches = activeCategory === "all" || product.category === activeCategory;
      const partnerMatches = activePartner === null || product.partnerId === activePartner;
      const queryMatches =
        query.length === 0 ||
        (product.name + " " + product.description).toLocaleLowerCase("bs").includes(query);
      return categoryMatches && partnerMatches && queryMatches;
    });
  }, [activeCategory, activePartner, search]);

  const cartLines = useMemo(
    () =>
      demoProducts
        .filter((product) => (cart[product.id] ?? 0) > 0)
        .map((product) => ({ ...product, quantity: cart[product.id] ?? 0 })),
    [cart],
  );

  const cartCount = cartLines.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartLines.reduce((total, item) => total + item.price * item.quantity, 0);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function addToCart(product: DemoProduct) {
    setCart((current) => ({
      ...current,
      [product.id]: (current[product.id] ?? 0) + 1,
    }));
    setToast(product.name + " je dodan u demo korpu.");
  }

  function changeQuantity(productId: string, change: number) {
    setCart((current) => {
      const nextQuantity = (current[productId] ?? 0) + change;
      const next = { ...current };
      if (nextQuantity <= 0) delete next[productId];
      else next[productId] = nextQuantity;
      return next;
    });
  }

  function chooseCategory(category: CategoryKey) {
    setActiveCategory(category);
    setActivePartner(null);
  }

  function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = addressInput.trim();
    if (!value) return;
    setAddress(value);
    setAddressOpen(false);
    setToast("Adresa je sačuvana samo u ovom demo prikazu.");
  }

  function continueToCheckout() {
    setCartOpen(false);
    setToast("Demo prototip: naručivanje će biti aktivirano nakon povezivanja API-ja i plaćanja.");
  }

  return (
    <main className="customer-app">
      <div className="prototype-bar">
        <span className="prototype-dot" />
        PROTOTIP · Demo partneri i cijene · Narudžbe nisu aktivne
      </div>

      <header className="site-header">
        <div className="header-inner">
          <a className="brand-link" href="#" aria-label="HOP CLUB početna">
            <BrandMark context="KUPAC" />
          </a>

          <nav className="desktop-nav" aria-label="Glavna navigacija">
            <a className="nav-link nav-link--active" href="#">Početna</a>
            <a className="nav-link" href="#partneri">Partneri</a>
            <a className="nav-link" href="#clanstvo">Članstvo</a>
          </nav>

          <div className="header-actions">
            <button
              className="address-button"
              type="button"
              onClick={() => setAddressOpen(true)}
              aria-label="Odaberi adresu dostave"
            >
              <span className="address-pin">⌖</span>
              <span className="address-copy">
                <small>Dostava na</small>
                <strong>{address}</strong>
              </span>
              <span className="address-chevron">⌄</span>
            </button>
            <Button variant="ghost" className="login-button" onClick={() => setToast("Prijava će biti dostupna nakon povezivanja autentifikacije.")}>
              Prijava
            </Button>
            <Button className="cart-button" onClick={() => setCartOpen(true)}>
              <span aria-hidden="true">▢</span>
              Korpa
              <span className="cart-count">{cartCount}</span>
            </Button>
          </div>
        </div>
      </header>

      <section className="hero-wrap">
        <div className="hero">
          <div className="hero-copy">
            <div className="hero-kicker"><span /> HOP DONESI · LOKALNA DOSTAVA</div>
            <h1>Šta vam danas<br /><em>treba?</em></h1>
            <p>
              Hrana i svakodnevne potrepštine na jednom mjestu.
              Odaberite ponudu, a mi ćemo povezati narudžbu s partnerima i dostavom.
            </p>
            <div className="hero-actions">
              <Button onClick={() => document.getElementById("partneri")?.scrollIntoView({ behavior: "smooth" })}>
                Istraži ponudu <span aria-hidden="true">→</span>
              </Button>
              <button className="hero-secondary" type="button" onClick={() => setAddressOpen(true)}>
                <span aria-hidden="true">⌖</span> Unesi adresu
              </button>
            </div>
            <div className="hero-note">
              <span className="hero-note-icon">✦</span>
              Jednostavno naručivanje. Jedna platforma.
            </div>
          </div>

          <div className="hero-art" aria-label="Ilustracija dostavne torbe" role="img">
            <div className="art-orbit art-orbit--one" />
            <div className="art-orbit art-orbit--two" />
            <div className="art-spark art-spark--one">✦</div>
            <div className="art-spark art-spark--two">✧</div>
            <div className="art-card art-card--top">
              <span className="art-card-icon">⌖</span>
              <span><b>Vaša adresa</b><small>Jednostavno unesite lokaciju</small></span>
            </div>
            <div className="delivery-bag">
              <div className="bag-handle" />
              <div className="bag-front">
                <span className="bag-mark">H</span>
                <span className="bag-line" />
                <span className="bag-line bag-line--short" />
              </div>
            </div>
            <div className="art-card art-card--bottom">
              <span className="art-card-check">✓</span>
              <span><b>Na jednom mjestu</b><small>Restorani i prodavnice</small></span>
            </div>
          </div>
          <div className="hero-decoration" />
        </div>
      </section>

      <section className="search-section page-width" aria-label="Pretraga ponude">
        <div className="search-box">
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pretražite jela, proizvode ili kategorije..."
            aria-label="Pretražite ponudu"
          />
          {search && (
            <button type="button" className="clear-search" onClick={() => setSearch("")} aria-label="Očisti pretragu">
              ×
            </button>
          )}
          <Button onClick={() => document.getElementById("ponuda")?.scrollIntoView({ behavior: "smooth" })}>
            Pretraži
          </Button>
        </div>
        <div className="search-hint">Pronađite ono što vam treba iz ponude lokalnih partnera.</div>
      </section>

      <section className="page-width categories-section" aria-labelledby="categories-title">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">ODABERITE KATEGORIJU</span>
            <h2 id="categories-title">Šta vam se naručuje?</h2>
          </div>
          <span className="section-side-note">Jedna korpa. Više partnera.</span>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={"category-tile " + (activeCategory === category.id ? "category-tile--active" : "")}
              onClick={() => chooseCategory(category.id)}
            >
              <span className="category-emoji">{category.emoji}</span>
              <span>{category.label}</span>
              <span className="category-arrow">↗</span>
            </button>
          ))}
        </div>
      </section>

      <section className="page-width partners-section" id="partneri">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">LOKALNA PONUDA</span>
            <h2>Partneri na jednom mjestu</h2>
            <p className="section-description">
              Istražite različite vrste ponude. Prikazani partneri su testni primjeri.
            </p>
          </div>
          <span className="demo-chip">DEMO SADRŽAJ</span>
        </div>

        <div className="partner-grid">
          {demoPartners
            .filter((partner) => activeCategory === "all" || partner.category === activeCategory)
            .map((partner) => (
              <button
                className={"partner-card partner-card--" + partner.tone}
                type="button"
                key={partner.id}
                onClick={() => {
                  setActivePartner(partner.id);
                  setActiveCategory("all");
                  document.getElementById("ponuda")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <span className="partner-art">{partner.emoji}</span>
                <span className="partner-details">
                  <small>{partner.type} · DEMO</small>
                  <strong>{partner.name}</strong>
                  <span>{partner.description}</span>
                  <span className="partner-explore">Pogledaj ponudu <b>→</b></span>
                </span>
              </button>
            ))}
        </div>
      </section>

      <section className="page-width offer-section" id="ponuda">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">ZA POČETAK</span>
            <h2>{activePartner ? "Ponuda odabranog partnera" : "Izdvojeno iz ponude"}</h2>
            <p className="section-description">
              {activePartner
                ? "Prikaz testnih artikala odabranog partnera."
                : "Primjeri proizvoda koji pokazuju kako će izgledati katalog."}
            </p>
          </div>
          {(activePartner || activeCategory !== "all") && (
            <button
              className="reset-filter"
              type="button"
              onClick={() => {
                setActivePartner(null);
                setActiveCategory("all");
              }}
            >
              Prikaži sve <span>×</span>
            </button>
          )}
        </div>

        {visibleProducts.length > 0 ? (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className={"product-visual product-visual--" + product.category}>
                  <span>{product.emoji}</span>
                  <span className="product-demo-tag">DEMO</span>
                </div>
                <div className="product-content">
                  <small>{demoPartners.find((partner) => partner.id === product.partnerId)?.name}</small>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="product-footer">
                    <strong>{money(product.price)}</strong>
                    <button type="button" className="add-button" onClick={() => addToCart(product)} aria-label={"Dodaj " + product.name + " u korpu"}>
                      +
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <span>⌕</span>
            <strong>Nema rezultata za ovu pretragu.</strong>
            <p>Pokušajte s drugim pojmom ili odaberite drugu kategoriju.</p>
          </div>
        )}
        <p className="demo-disclaimer">
          Napomena: nazivi partnera, artikli i cijene su ilustrativni testni podaci. Ne predstavljaju stvarne ponude.
        </p>
      </section>

      <section className="membership-section" id="clanstvo">
        <div className="page-width membership-inner">
          <div className="membership-copy">
            <span className="section-eyebrow section-eyebrow--light">HOP CLUB ČLANSTVO</span>
            <h2>Vi birate paket.<br /><em>Mi povezujemo uslugu.</em></h2>
            <p>
              START, PLUS i PREMIUM su planovi članstva predviđeni za kupce.
              Cijene i tačne pogodnosti bit će prikazane nakon završetka konfiguracije paketa.
            </p>
          </div>
          <div className="membership-cards">
            {["START", "PLUS", "PREMIUM"].map((plan, index) => (
              <div className={"membership-card membership-card--" + (index + 1)} key={plan}>
                <span>HOP CLUB</span>
                <strong>{plan}</strong>
                <small>ČLANSTVO</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="page-width footer-inner">
          <BrandMark context="DONESI" />
          <p>HOP Donesi · Lokalna dostava na jednom mjestu.</p>
          <span>Prototip za razvoj · {new Date().getFullYear()}</span>
        </div>
      </footer>

      <div className="mobile-cart-bar">
        <button type="button" onClick={() => setCartOpen(true)}>
          <span>Korpa</span><strong>{cartCount} artikala</strong><b>{money(cartTotal)}</b>
        </button>
      </div>

      {cartOpen && (
        <div className="drawer-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCartOpen(false);
        }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Demo korpa">
            <div className="drawer-heading">
              <div><small>HOP KUPAC</small><h2>Vaša korpa</h2></div>
              <button type="button" className="close-button" onClick={() => setCartOpen(false)} aria-label="Zatvori korpu">×</button>
            </div>
            {cartLines.length > 0 ? (
              <>
                <div className="cart-lines">
                  {cartLines.map((item) => (
                    <div className="cart-line" key={item.id}>
                      <span className="cart-line-emoji">{item.emoji}</span>
                      <div className="cart-line-info"><strong>{item.name}</strong><small>{money(item.price)} · demo cijena</small></div>
                      <div className="quantity-control">
                        <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label={"Smanji količinu " + item.name}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label={"Povećaj količinu " + item.name}>+</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <div><span>Ukupno (demo)</span><strong>{money(cartTotal)}</strong></div>
                  <small>Dostava i konačan iznos nisu obračunati u prototipu.</small>
                  <Button className="checkout-button" onClick={continueToCheckout}>Nastavi na narudžbu <span>→</span></Button>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <span>🛍️</span><strong>Korpa je trenutno prazna</strong>
                <p>Dodajte artikle iz demo ponude kako biste isprobali korpu.</p>
                <Button onClick={() => setCartOpen(false)}>Istraži ponudu</Button>
              </div>
            )}
            <p className="drawer-disclaimer">Demo korpa se ne šalje partnerima i ne kreira stvarnu narudžbu.</p>
          </aside>
        </div>
      )}

      {addressOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setAddressOpen(false);
        }}>
          <section className="address-modal" role="dialog" aria-modal="true" aria-labelledby="address-title">
            <button type="button" className="close-button modal-close" onClick={() => setAddressOpen(false)} aria-label="Zatvori">×</button>
            <span className="modal-icon">⌖</span>
            <span className="section-eyebrow">ADRESA DOSTAVE</span>
            <h2 id="address-title">Gdje dostavljamo?</h2>
            <p>Unesite adresu kako biste u budućnosti vidjeli partnere koji pokrivaju vašu lokaciju.</p>
            <form onSubmit={saveAddress}>
              <label htmlFor="delivery-address">Vaša adresa</label>
              <input
                id="delivery-address"
                value={addressInput}
                onChange={(event) => setAddressInput(event.target.value)}
                placeholder="Ulica, broj, naselje"
                autoFocus
                required
              />
              <Button type="submit">Sačuvaj adresu</Button>
            </form>
            <small>U ovom prototipu adresa se čuva samo dok je stranica otvorena.</small>
          </section>
        </div>
      )}

      {toast && <div className="toast-message" role="status">{toast}</div>}
    </main>
  );
}
