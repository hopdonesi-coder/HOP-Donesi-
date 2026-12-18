'use client';

import { useMemo, useState, type FormEvent } from 'react';

type Category = 'Sve' | 'Restorani' | 'Marketi' | 'Pekare';
type Product = { id: string; name: string; detail: string };
type Partner = {
  id: string;
  name: string;
  category: Exclude<Category, 'Sve'>;
  description: string;
  initials: string;
  tone: 'violet' | 'rose' | 'amber';
  products: Product[];
};

const categories: Category[] = ['Sve', 'Restorani', 'Marketi', 'Pekare'];
const categoryIcons: Record<Category, string> = {
  Sve: '✦',
  Restorani: '♨',
  Marketi: '▦',
  Pekare: '◌',
};
const partners: Partner[] = [
  {
    id: 'demo-restaurant',
    name: 'Primjer restorana',
    category: 'Restorani',
    description: 'Ilustrativni primjer lokalne restoranske ponude.',
    initials: 'R',
    tone: 'violet',
    products: [
      {
        id: 'meal-01',
        name: 'Dnevni meni',
        detail: 'Primjer artikla · stvarni detalji nisu povezani.',
      },
      {
        id: 'meal-02',
        name: 'Porodični obrok',
        detail: 'Primjer artikla · dostupnost definiše partner.',
      },
    ],
  },
  {
    id: 'demo-market',
    name: 'Primjer marketa',
    category: 'Marketi',
    description: 'Ilustrativni primjer lokalnih proizvoda.',
    initials: 'M',
    tone: 'rose',
    products: [
      {
        id: 'market-01',
        name: 'Osnovna korpa namirnica',
        detail: 'Primjer artikla · bez stvarne cijene.',
      },
      {
        id: 'market-02',
        name: 'Kućne potrepštine',
        detail: 'Primjer artikla · katalog će se povezati.',
      },
    ],
  },
  {
    id: 'demo-bakery',
    name: 'Primjer pekare',
    category: 'Pekare',
    description: 'Ilustrativni primjer lokalne pekarske ponude.',
    initials: 'P',
    tone: 'amber',
    products: [
      {
        id: 'bakery-01',
        name: 'Svježe pecivo',
        detail: 'Primjer artikla · bez cijene i raspoloživosti.',
      },
      {
        id: 'bakery-02',
        name: 'Pekarski paket',
        detail: 'Primjer artikla · ponudu definiše partner.',
      },
    ],
  },
];

export function CustomerExperience() {
  const [category, setCategory] = useState<Category>('Sve');
  const [search, setSearch] = useState('');
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [basketOpen, setBasketOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [addressDraft, setAddressDraft] = useState('');
  const [notice, setNotice] = useState('');

  const visiblePartners = useMemo(() => {
    const term = search.trim().toLowerCase();
    return partners.filter((partner) => {
      const matchesCategory = category === 'Sve' || partner.category === category;
      const text = [
        partner.name,
        partner.category,
        partner.description,
        ...partner.products.map((p) => p.name),
      ]
        .join(' ')
        .toLowerCase();
      return matchesCategory && (!term || text.includes(term));
    });
  }, [category, search]);

  const itemCount = Object.values(basket).reduce((sum, quantity) => sum + quantity, 0);
  const groups = useMemo(
    () =>
      partners
        .map((partner) => ({
          partner,
          products: partner.products
            .map((product) => ({ ...product, quantity: basket[product.id] ?? 0 }))
            .filter((p) => p.quantity > 0),
        }))
        .filter((group) => group.products.length > 0),
    [basket],
  );

  function addItem(id: string) {
    setBasket((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    setNotice('Artikl je dodan u demo-korpu.');
  }

  function adjustItem(id: string, delta: number) {
    setBasket((current) => {
      const next = { ...current };
      const quantity = (next[id] ?? 0) + delta;
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  }

  function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = addressDraft.trim();
    if (!value) {
      setNotice('Unesi adresu za demo-prikaz.');
      return;
    }
    setAddress(value);
    setAddressOpen(false);
    setNotice('Adresa je sačuvana samo u ovom demo-prikazu.');
  }

  return (
    <main className="hc-app">
      <div className="hc-demo-strip">
        <i /> DEMO PROTOTIP <span>·</span> Sadržaj je ilustrativan i ne predstavlja aktivnu ponudu
        partnera.
      </div>

      <header className="hc-header hc-container">
        <a className="hc-brand" href="/" aria-label="HOP Donesi početna">
          <span className="hc-brand-mark">H</span>
          <span className="hc-brand-copy">
            <strong>HOP CLUB</strong>
            <small>HOP DONESI</small>
          </span>
        </a>
        <div className="hc-region">
          <span>⌖</span>
          <div>
            <small>Područje dostave</small>
            <strong>Travnik i okolina</strong>
          </div>
        </div>
        <div className="hc-header-actions">
          <button
            className="hc-address-button"
            onClick={() => {
              setAddressDraft(address);
              setAddressOpen(true);
            }}
            type="button"
          >
            <span>⌖</span>
            <div>
              <small>Adresa isporuke</small>
              <strong>{address || 'Odaberi adresu'}</strong>
            </div>
            <b>⌄</b>
          </button>
          <button className="hc-account-button" onClick={() => setAccountOpen(true)} type="button">
            Moj račun
          </button>
        </div>
      </header>

      <section className="hc-hero hc-container">
        <div className="hc-hero-copy">
          <span className="hc-eyebrow">
            <i /> LOKALNO. JEDNOSTAVNO. HOP.
          </span>
          <h1>
            Sve što ti treba,<span> na jednom mjestu.</span>
          </h1>
          <p>
            Istraži ponudu lokalnih restorana i prodavnica. Pronađi ono što tražiš i dodaj artikle u
            jednu korpu.
          </p>
          <div className="hc-hero-actions">
            <a href="#ponuda" className="hc-primary-link">
              Istraži ponudu <b>↘</b>
            </a>
            <small>Demo prikaz za Travnik i okolinu</small>
          </div>
        </div>
        <div className="hc-hero-art" aria-hidden="true">
          <div className="hc-orbit hc-orbit-one" />
          <div className="hc-orbit hc-orbit-two" />
          <div className="hc-art-center">
            <strong>H</strong>
            <i>✦</i>
            <b>✧</b>
          </div>
          <div className="hc-float hc-float-top">
            <span>✦</span>
            <div>
              <strong>Jedna korpa</strong>
              <small>Više partnera</small>
            </div>
          </div>
          <div className="hc-float hc-float-bottom">
            <span>↗</span>
            <div>
              <strong>Na tvoju adresu</strong>
              <small>Pregled buduće usluge</small>
            </div>
          </div>
          <small className="hc-art-label">HOP DELIVERY</small>
        </div>
        <div className="hc-hero-footer">
          <span>● Lokalna ponuda</span>
          <span>● Jednostavno naručivanje</span>
          <span>● Dostava na adresu</span>
        </div>
      </section>

      <section className="hc-content hc-container" id="ponuda">
        <div className="hc-section-heading">
          <div>
            <span className="hc-kicker">PRONAĐI SVOJE</span>
            <h2>Šta danas tražiš?</h2>
            <p>Pretraži demo-partnere ili izaberi kategoriju.</p>
          </div>
          <span className="hc-demo-label">ILUSTRATIVNI KATALOG</span>
        </div>
        <label className="hc-search">
          <span>⌕</span>
          <input
            type="search"
            aria-label="Pretraži partnere i artikle"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pretraži restoran, market ili artikl..."
          />
          {search ? (
            <button type="button" onClick={() => setSearch('')} aria-label="Očisti pretragu">
              ×
            </button>
          ) : (
            <small>PRETRAGA</small>
          )}
        </label>
        <div className="hc-categories" aria-label="Kategorije ponude">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              className={category === item ? 'hc-chip is-active' : 'hc-chip'}
              onClick={() => setCategory(item)}
            >
              <span>{categoryIcons[item]}</span>
              {item}
            </button>
          ))}
        </div>
        <div className="hc-results-heading">
          <div>
            <h3>Partneri u demo-prikazu</h3>
            <small>{visiblePartners.length} primjera kategorija i ponude</small>
          </div>
          <span>Bez stvarnih cijena i radnog vremena</span>
        </div>

        {visiblePartners.length ? (
          <div className="hc-partner-grid">
            {visiblePartners.map((partner, index) => (
              <article className="hc-partner-card" key={partner.id}>
                <div className={'hc-partner-art hc-tone-' + partner.tone}>
                  <small>0{index + 1}</small>
                  <strong>{partner.initials}</strong>
                  <b>HOP CLUB</b>
                </div>
                <div className="hc-partner-body">
                  <div className="hc-partner-meta">
                    <small>{partner.category}</small>
                    <b>DEMO</b>
                  </div>
                  <h4>{partner.name}</h4>
                  <p>{partner.description}</p>
                  <div className="hc-products">
                    {partner.products.map((product) => (
                      <div className="hc-product" key={product.id}>
                        <span className="hc-product-icon">✳</span>
                        <div>
                          <strong>{product.name}</strong>
                          <small>{product.detail}</small>
                        </div>
                        <button
                          type="button"
                          onClick={() => addItem(product.id)}
                          aria-label={'Dodaj ' + product.name + ' u demo-korpu'}
                        >
                          +
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="hc-card-footer">
                    <span>Primjer ponude</span>
                    <span>
                      Detalji se povezuju kasnije <b>↗</b>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="hc-empty">
            <span>⌕</span>
            <strong>Nema rezultata za ovu pretragu.</strong>
            <p>Promijeni pojam ili odaberi drugu kategoriju.</p>
            <button
              onClick={() => {
                setSearch('');
                setCategory('Sve');
              }}
              type="button"
            >
              Prikaži sve primjere
            </button>
          </div>
        )}
      </section>

      <section className="hc-how">
        <div className="hc-container hc-how-inner">
          <div>
            <span className="hc-kicker">JEDNOSTAVAN TOK</span>
            <h2>Od izbora do jedne korpe.</h2>
            <p>Prototip prikazuje osnovni korisnički tok prije povezivanja stvarnih servisa.</p>
          </div>
          <div className="hc-steps">
            <div>
              <small>01</small>
              <strong>Pronađi</strong>
              <span>Pretraži demo-ponudu.</span>
            </div>
            <div>
              <small>02</small>
              <strong>Dodaj</strong>
              <span>Kombinuj više partnera u korpi.</span>
            </div>
            <div>
              <small>03</small>
              <strong>Pregledaj</strong>
              <span>Provjeri korpu i adresu.</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="hc-footer hc-container">
        <a className="hc-brand" href="/">
          <span className="hc-brand-mark">H</span>
          <span className="hc-brand-copy">
            <strong>HOP CLUB</strong>
            <small>HOP DONESI</small>
          </span>
        </a>
        <span>Jedna platforma. Lokalna dostava.</span>
        <small>Prototip · nije aktivna usluga</small>
      </footer>

      {notice ? (
        <div className="hc-notice" role="status" aria-live="polite">
          <span>✓</span>
          {notice}
          <button type="button" aria-label="Zatvori obavijest" onClick={() => setNotice('')}>
            ×
          </button>
        </div>
      ) : null}
      <button className="hc-floating-basket" type="button" onClick={() => setBasketOpen(true)}>
        <span className="hc-basket-icon">▣</span>
        <span>
          <small>DEMO-KORPA</small>
          <strong>{itemCount} artikala</strong>
        </span>
        <b>Pregledaj →</b>
        <i>{itemCount}</i>
      </button>

      {basketOpen ? (
        <div className="hc-layer">
          <button
            className="hc-layer-backdrop"
            type="button"
            aria-label="Zatvori korpu"
            onClick={() => setBasketOpen(false)}
          />
          <aside
            className="hc-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hc-cart-title"
          >
            <header>
              <div>
                <small className="hc-kicker">TVOJ IZBOR</small>
                <h2 id="hc-cart-title">Demo-korpa</h2>
              </div>
              <button
                className="hc-close"
                type="button"
                aria-label="Zatvori"
                onClick={() => setBasketOpen(false)}
              >
                ×
              </button>
            </header>
            <div className="hc-cart-notice">
              Ovo je lokalni demo-prikaz. Sadržaj korpe se ne šalje na server.
            </div>
            {groups.length ? (
              <div className="hc-cart-groups">
                {groups.map((group) => (
                  <section key={group.partner.id}>
                    <div className="hc-cart-partner">
                      <i>{group.partner.initials}</i>
                      <div>
                        <strong>{group.partner.name}</strong>
                        <small>{group.partner.category} · demo-partner</small>
                      </div>
                    </div>
                    {group.products.map((product) => (
                      <div className="hc-cart-line" key={product.id}>
                        <div>
                          <strong>{product.name}</strong>
                          <small>Ilustrativni artikl</small>
                        </div>
                        <div className="hc-quantity">
                          <button
                            type="button"
                            aria-label="Smanji količinu"
                            onClick={() => adjustItem(product.id, -1)}
                          >
                            −
                          </button>
                          <b>{product.quantity}</b>
                          <button
                            type="button"
                            aria-label="Povećaj količinu"
                            onClick={() => adjustItem(product.id, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </section>
                ))}
              </div>
            ) : (
              <div className="hc-cart-empty">
                <span>▣</span>
                <strong>Korpa je trenutno prazna.</strong>
                <p>Dodaj artikle iz različitih demo-partnera i pregledaj ih zajedno.</p>
                <button type="button" onClick={() => setBasketOpen(false)}>
                  Nastavi pregled
                </button>
              </div>
            )}
            <div className="hc-drawer-footer">
              <div className="hc-address-summary">
                <small>Adresa isporuke</small>
                <strong>{address || 'Nije odabrana'}</strong>
                <button
                  type="button"
                  onClick={() => {
                    setAddressDraft(address);
                    setAddressOpen(true);
                    setBasketOpen(false);
                  }}
                >
                  {address ? 'Promijeni adresu' : 'Odaberi adresu'}
                </button>
              </div>
              <button className="hc-checkout" type="button" disabled>
                Naručivanje nije aktivirano
              </button>
              <p>
                Prijava, provjera dostave, cijene, naplata i slanje narudžbe biće povezani u
                narednim fazama.
              </p>
              {itemCount ? (
                <button
                  className="hc-clear"
                  type="button"
                  onClick={() => {
                    setBasket({});
                    setNotice('Demo-korpa je ispražnjena.');
                  }}
                >
                  Isprazni demo-korpu
                </button>
              ) : null}
            </div>
          </aside>
        </div>
      ) : null}

      {addressOpen ? (
        <div className="hc-modal-layer">
          <button
            className="hc-modal-bg"
            aria-label="Zatvori"
            type="button"
            onClick={() => setAddressOpen(false)}
          />
          <section
            className="hc-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hc-address-title"
          >
            <button
              className="hc-close"
              type="button"
              aria-label="Zatvori"
              onClick={() => setAddressOpen(false)}
            >
              ×
            </button>
            <small className="hc-kicker">DOSTAVA NA TVOJU ADRESU</small>
            <h2 id="hc-address-title">Gdje dostavljamo?</h2>
            <p>Unos adrese u prototipu služi samo za prikaz korisničkog toka.</p>
            <form onSubmit={saveAddress}>
              <label htmlFor="hc-address">Adresa ili naselje</label>
              <input
                id="hc-address"
                autoFocus
                value={addressDraft}
                onChange={(e) => setAddressDraft(e.target.value)}
                placeholder="Npr. ulica, naselje, Travnik"
              />
              <button type="submit">Sačuvaj demo-adresu</button>
            </form>
            <small className="hc-footnote">
              Ne provjerava se stvarna dostupnost dostave niti se adresa pohranjuje.
            </small>
          </section>
        </div>
      ) : null}

      {accountOpen ? (
        <div className="hc-modal-layer">
          <button
            className="hc-modal-bg"
            aria-label="Zatvori račun"
            type="button"
            onClick={() => setAccountOpen(false)}
          />
          <section
            className="hc-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hc-account-title"
          >
            <button
              className="hc-close"
              type="button"
              aria-label="Zatvori"
              onClick={() => setAccountOpen(false)}
            >
              ×
            </button>
            <small className="hc-kicker">HOP KUPAC</small>
            <h2 id="hc-account-title">Tvoj HOP račun</h2>
            <p>
              Registracija i prijava biće povezane sa Supabase Auth nakon integracije identiteta.
            </p>
            <div className="hc-plan-preview">
              <span>✦</span>
              <div>
                <strong>START · PLUS · PREMIUM</strong>
                <small>Pregled paketa biće dostupan nakon povezivanja pretplata.</small>
              </div>
            </div>
            <button className="hc-secondary" type="button" onClick={() => setAccountOpen(false)}>
              Nastavi kao posjetilac
            </button>
          </section>
        </div>
      ) : null}
    </main>
  );
}
