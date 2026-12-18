# HOP KUPAC — prvi funkcionalni prototip

**Status:** UI prototip / demo sadržaj  
**Aplikacija:** `apps/customer`  
**Grana:** `rebuild/platform-v1`

## Uključeno

- Responsive HOP CLUB početni ekran.
- Pretraga demo-partnera i artikala i filtriranje po kategorijama.
- Lokalna demo-korpa sa povećanjem/smanjenjem količina.
- Grupisanje korpe po partnerima kao prikaz buduće multi-partner narudžbe.
- Unos demo-adrese i informativni prikaz paketa START / PLUS / PREMIUM.

## Nije aktivno

- Partneri i artikli su ilustrativni, nisu stvarna ponuda.
- Nema stvarnih cijena, radnog vremena, udaljenosti niti procjene vremena dostave.
- Korpa i adresa su samo lokalno stanje stranice; ništa se ne šalje na server.
- Registracija, autentifikacija, pretplate, checkout, AirCash i gotovina nisu integrisani.
- Checkout je namjerno onemogućen do završetka API-ja, Supabase Auth-a, kataloga i provjere zone dostave.

## Pokretanje

Iz korijena repozitorija:

```powershell
pnpm install --frozen-lockfile
pnpm dev:customer
```

Otvori `http://localhost:3000`.

## Sljedeće integracije

1. Supabase Auth: registracija, prijava i profil.
2. Katalog aktivnih partnera i artikala iz baze/API-ja.
3. Server-side provjera zone, udaljenosti i dostupnosti dostave.
4. Pretplate START / PLUS / PREMIUM i browse-only trial.
5. Kreiranje parent narudžbe i zasebnih partner sub-orders.
6. Checkout i potvrđeni tokovi gotovine/AirCash nakon sigurnosne i računovodstvene provjere.
