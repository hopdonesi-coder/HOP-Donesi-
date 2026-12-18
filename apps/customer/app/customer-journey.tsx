'use client';

import { useMemo, useState } from 'react';

type Screen = 'home' | 'partner' | 'product' | 'cart' | 'checkout' | 'tracking' | 'plans';
type Item = { id: string; name: string; description: string; partner: string; price: number; category: string };
const items: Item[] = [
  { id: 'r1', name: 'Dnevni meni', description: 'Ilustrativni primjer glavnog obroka', partner: 'HOP Restoran', price: 12, category: 'Restorani' },
  { id: 'r2', name: 'Porodični obrok', description: 'Primjer obroka za dijeljenje', partner: 'HOP Restoran', price: 28, category: 'Restorani' },
  { id: 'm1', name: 'Osnovna korpa', description: 'Primjer paketa osnovnih namirnica', partner: 'HOP Market', price: 22, category: 'Marketi' },
  { id: 'b1', name: 'Pekarski paket', description: 'Primjer svježih pekarskih proizvoda', partner: 'HOP Pekara', price: 8, category: 'Pekare' },
];
const plans = [{name:'START',copy:'Za povremene narudžbe',detail:'Osnovni paket dostava'},{name:'PLUS',copy:'Za redovnu svakodnevnu kupovinu',detail:'Veći broj uključenih dostava'},{name:'PREMIUM',copy:'Za maksimalnu praktičnost',detail:'Najveći paket pogodnosti'}];

export function CustomerJourney() {
  const [screen,setScreen] = useState<Screen>('home');
  const [selected,setSelected] = useState<Item>(items[0]);
  const [cart,setCart] = useState<Record<string,number>>({});
  const [category,setCategory] = useState('Sve');
  const [query,setQuery] = useState('');
  const [address,setAddress] = useState('Travnik · adresa nije potvrđena');
  const [payment,setPayment] = useState('Gotovina prilikom dostave');
  const [plan,setPlan] = useState('PLUS');
  const [notice,setNotice] = useState('Demo katalog: cijene, partneri i dostupnost su ilustrativni.');
  const visible = useMemo(()=>items.filter(x=>(category==='Sve'||x.category===category)&&(!query||[x.name,x.partner,x.category].join(' ').toLowerCase().includes(query.toLowerCase()))),[category,query]);
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  const total = items.reduce((sum,item)=>sum+item.price*(cart[item.id]||0),0);
  const add = (item:Item)=>{setCart(v=>({...v,[item.id]:(v[item.id]||0)+1}));setNotice(item.name+' je dodan u demo-korpu.');};
  const go = (next:Screen)=>{setScreen(next);setNotice('');};
  const title = ({home:'Pronađi ono što ti treba',partner:'Partneri',product:'Detalji artikla',cart:'Tvoja korpa',checkout:'Potvrda narudžbe',tracking:'Praćenje narudžbe',plans:'HOP CLUB članstvo'} as Record<Screen,string>)[screen];

  return <main className="cj-shell">
    <div className="cj-demo">DEMO PROTOTIP <span>•</span> Nije povezan sa stvarnim partnerima, plaćanjem ili dostavom</div>
    <header className="cj-header">
      <button className="cj-logo" onClick={()=>go('home')} aria-label="HOP početna"><b>HOP</b><span>CLUB</span></button>
      <div className="cj-location"><small>DOSTAVA NA</small><strong>{address}</strong></div>
      <nav className="cj-nav"><button onClick={()=>go('home')}>Početna</button><button onClick={()=>go('plans')}>Članstvo</button><button onClick={()=>go('tracking')}>Narudžbe</button></nav>
      <button className="cj-cart-button" onClick={()=>go('cart')}>Korpa <b>{count}</b></button>
    </header>
    <section className="cj-pagehead"><div><span className="cj-kicker">HOP KUPAC / {screen.toUpperCase()}</span><h1>{title}</h1><p>Jedna platforma za lokalne restorane, prodavnice i dostavu na tvoju adresu.</p></div><div className="cj-step"><span>01</span><b>Izaberi</b><i>—</i><span>02</span><b>Pregledaj</b><i>—</i><span>03</span><b>Naruči</b></div></section>
    {notice && <div className="cj-notice" role="status">{notice}</div>}
    {screen==='home' && <>
      <section className="cj-hero"><div><span className="cj-kicker">LOKALNO. JEDNOSTAVNO. HOP.</span><h2>Sve što ti treba.<br/><em>Na jednom mjestu.</em></h2><p>Otkrij ponudu lokalnih partnera i dodaj artikle iz više prodavnica u jednu korpu.</p><button className="cj-primary" onClick={()=>document.getElementById('cj-catalog')?.scrollIntoView({behavior:'smooth'})}>Istraži ponudu <b>↗</b></button></div><div className="cj-orb"><div className="cj-orb-inner">H<span>✦</span></div><small>HOP DELIVERY</small><label>JEDNA KORPA · VIŠE PARTNERA</label></div></section>
      <section id="cj-catalog" className="cj-catalog"><div className="cj-section-title"><div><span className="cj-kicker">LOKALNA PONUDA</span><h2>Šta danas tražiš?</h2></div><span className="cj-demo-tag">ILUSTRATIVNI KATALOG</span></div><input className="cj-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Pretraži artikle ili partnere…"/><div className="cj-filters">{['Sve','Restorani','Marketi','Pekare'].map(x=><button className={category===x?'active':''} key={x} onClick={()=>setCategory(x)}>{x}</button>)}</div><div className="cj-grid">{visible.map(item=><article className="cj-card" key={item.id}><div className={'cj-card-art '+item.category.toLowerCase()}><span>{item.category}</span><b>{item.partner.split(' ').map(x=>x[0]).join('')}</b></div><div className="cj-card-content"><small>{item.partner} · DEMO</small><h3>{item.name}</h3><p>{item.description}</p><div className="cj-card-actions"><button className="cj-link" onClick={()=>{setSelected(item);go('partner')}}>Detalji partnera</button><button className="cj-add" onClick={()=>{setSelected(item);go('product')}}>Pogledaj artikl ↗</button></div></div></article>)}</div></section>
    </>}
    {screen==='partner' && <section className="cj-panel"><div className="cj-partner-banner"><span>DEMO PARTNER</span><strong>{selected.partner}</strong><p>Restoran / prodavnica · Radno vrijeme i stvarna dostupnost nisu povezani.</p></div><h2>Ponuda partnera</h2><div className="cj-list">{items.filter(x=>x.partner===selected.partner).map(x=><div className="cj-line" key={x.id}><div><b>{x.name}</b><small>{x.description}</small></div><button className="cj-add" onClick={()=>{setSelected(x);go('product')}}>Detalji ↗</button></div>)}</div></section>}
    {screen==='product' && <section className="cj-product-layout"><div className="cj-product-visual"><span>HOP CLUB</span><b>{selected.name.slice(0,1)}</b></div><div className="cj-product-info"><span className="cj-kicker">{selected.partner} · DEMO</span><h2>{selected.name}</h2><p>{selected.description}. Ovo je demonstracijski artikal; cijena i specifikacija nisu stvarna ponuda.</p><strong className="cj-price">{selected.price.toFixed(2)} KM <small>demo cijena</small></strong><button className="cj-primary" onClick={()=>{add(selected);go('cart')}}>Dodaj u korpu</button><button className="cj-text-button" onClick={()=>go('partner')}>Nazad na partnera</button></div></section>}
    {screen==='cart' && <section className="cj-panel"><div className="cj-section-title"><div><span className="cj-kicker">PREGLED IZBORA</span><h2>Jedna korpa, više partnera</h2></div><span className="cj-demo-tag">{count} ARTIKALA</span></div>{count===0?<p>Korpa je prazna. Dodaj artikle iz kataloga.</p>:<>{['HOP Restoran','HOP Market','HOP Pekara'].map(partner=>{const group=items.filter(x=>x.partner===partner&&cart[x.id]);return group.length?<div className="cj-cart-group" key={partner}><h3>{partner}</h3>{group.map(x=><div className="cj-line" key={x.id}><div><b>{x.name}</b><small>{x.price.toFixed(2)} KM · demo cijena</small></div><div className="cj-qty"><button onClick={()=>setCart(v=>({...v,[x.id]:Math.max(0,(v[x.id]||0)-1)}))}>−</button><b>{cart[x.id]}</b><button onClick={()=>add(x)}>+</button></div></div>)}</div>:null})}<div className="cj-total"><span>Međuzbir (demo)</span><b>{total.toFixed(2)} KM</b></div><p className="cj-muted">Dostava, pretplatne pogodnosti i konačan iznos računaju se tek nakon provjere adrese i stvarne ponude.</p><button className="cj-primary" onClick={()=>go('checkout')}>Nastavi na checkout ↗</button></>}</section>}
    {screen==='checkout' && <section className="cj-checkout"><div className="cj-panel"><span className="cj-kicker">KORAK 1 / ADRESA</span><h2>Adresa dostave</h2><input className="cj-search" value={address} onChange={e=>setAddress(e.target.value)} aria-label="Adresa dostave"/><p className="cj-muted">U stvarnoj aplikaciji adresa se potvrđuje pri registraciji i provjerava prema zoni dostave.</p></div><div className="cj-panel"><span className="cj-kicker">KORAK 2 / PLAĆANJE</span><h2>Odaberi način plaćanja</h2>{['Gotovina prilikom dostave','AirCash'].map(x=><button className={'cj-payment '+(payment===x?'selected':'')} key={x} onClick={()=>setPayment(x)}><span>{payment===x?'◉':'○'}</span><b>{x}</b></button>)}<p className="cj-muted">AirCash i gotovina su prikazani kao planirane opcije; naplata nije aktivna.</p></div><div className="cj-panel"><span className="cj-kicker">KORAK 3 / POTVRDA</span><h2>Pregled narudžbe</h2><div className="cj-total"><span>{count} artikala</span><b>{total.toFixed(2)} KM</b></div><button className="cj-primary" onClick={()=>setNotice('Demo: slanje narudžbe je blokirano dok se ne povežu registracija, dostupnost, cijene i backend.')}>Potvrdi demo izbor</button></div></section>}
    {screen==='tracking' && <section className="cj-panel"><span className="cj-kicker">STATUS NARUDŽBE</span><h2>Praćenje dostave</h2><p className="cj-muted">Prikaz statusa je demonstracijski. Nema aktivne narudžbe niti GPS praćenja.</p><div className="cj-timeline">{['Nova narudžba','Čeka pripremu','Spremna za preuzimanje','U dostavi','Završena'].map((x,i)=><div className="cj-timeline-item" key={x}><span>{String(i+1).padStart(2,'0')}</span><b>{x}</b><small>{i===0?'Status nakon slanja narudžbe':'Aktivira se nakon potvrde prethodnog koraka'}</small></div>)}</div><p className="cj-muted">Otkazivanje od strane kupca dostupno je samo prije prihvatanja narudžbe od strane vozača.</p></section>}
    {screen==='plans' && <section className="cj-plans"><div className="cj-trial"><b>3 DANA BESPLATNOG ISPROBAVANJA</b><p>Probni period služi za pregled aplikacije. Naručivanje i dostava nisu dostupni tokom triala.</p></div><div className="cj-grid">{plans.map(x=><article className={'cj-plan '+(plan===x.name?'chosen':'')} key={x.name}><span className="cj-kicker">HOP CLUB</span><h2>{x.name}</h2><p>{x.copy}</p><strong>{x.detail}</strong><button className="cj-primary" onClick={()=>{setPlan(x.name);setNotice('Odabran je '+x.name+' paket u demo-prikazu. Cijena i pogodnosti još nisu konfigurirane.')}}>{plan===x.name?'Odabrano':'Odaberi paket'}</button></article>)}</div><p className="cj-muted">Broj uključenih dostava zavisi od paketa, udaljenosti i preostalog limita. Dodatne dostave se posebno naplaćuju.</p></section>}
    <footer className="cj-footer"><b>HOP CLUB</b><span>Prijateljski. Premium. Pouzdan.</span><small>HOP DONESI · DEMO PROTOTIP</small></footer>
  </main>;
}
