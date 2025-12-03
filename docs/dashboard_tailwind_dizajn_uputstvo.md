# Uputstvo za rekreiranje dashboard dizajna (Tailwind + React)

Ovaj dokument opisuje kako rekreirati dizajn prikazan na slici – moderan **fintech / analitički dashboard** – koristeći **React + Tailwind CSS**.  
Fokus je na _layoutu_, _komponentama_ i _Tailwind klasama_ koje možeš koristiti kao osnovu za svoj analitički sistem (64 pumpe, interni korisnici).

---

## 1. Opšti vizuelni stil

**Karakteristike dizajna:**

- Svijetla pozadina sa blagim plavkastim tonom u pozadini (van glavnog panela).
- Centralni **bijeli panel** sa velikim zaobljenjem (`rounded-3xl` ili `rounded-[32px]`) i blagim shadowom.
- **Neumorfizam / soft UI**:
  - blage sjene,
  - zaobljeni elementi,
  - mnogo “airspace‑a” (padding, margin).
- Primarne boje:
  - tamna siva / crna za tekst (`#111827` / `#0f172a`),
  - svijetlo siva za pozadinu kartica (`#f3f4f6` / `#f9fafb`),
  - naglašena **plava** za primarne akcije i graf (`#3b82f6`),
  - zelena/crvena za statuse (success/failed).
- Tipografija:
  - moderan sans-serif (npr. `Inter`, `SF Pro`, `Nunito`),
  - različite veličine (`text-xs` do `text-2xl`) i težine (`font-medium`, `font-semibold`).

---

## 2. Layout aplikacije

Glavna struktura:

```txt
┌─────────────────────────────────────────────┐
│  Sidebar (lijevo)   |   Glavni sadržaj     │
└─────────────────────────────────────────────┘
```

### 2.1. Wrapper

```jsx
<div className="min-h-screen bg-slate-100 flex items-center justify-center">
  <div className="w-full max-w-6xl h-[700px] bg-white rounded-[32px] shadow-lg flex overflow-hidden">
    {/* Sidebar */}
    {/* Main content */}
  </div>
</div>
```

- `min-h-screen bg-slate-100` – pozadina stranice.
- `max-w-6xl` + `h-[700px]` – dimenzije glavnog panela (prilagodi).
- `rounded-[32px] shadow-lg flex` – veliki zaobljeni panel sa sjenom.

### 2.2. Sidebar

Lijevo je vertikalni sidebar sa ikonama:

- širina ~ `80px`,
- tamnija pozadina (`bg-slate-900`),
- ikone raspoređene vertikalno (gore logo, u sredini glavne sekcije, dole pomoć/namještanje…),
- aktivna ikona je u “pill” pozadini.

```jsx
<aside className="w-20 bg-slate-900 text-slate-100 flex flex-col items-center py-6 space-y-6">
  {/* Logo */}
  <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center">
    <span className="text-lg font-bold">N</span>
  </div>

  {/* Navigacija */}
  <nav className="flex-1 flex flex-col items-center space-y-4 mt-8">
    {/* Svaka ikona */}
    <button className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center">
      {/* Ikona kalendara npr. */}
    </button>
    {/* ...ostale ikone */}
  </nav>

  {/* Donja ikona / profil */}
  <button className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center">
    {/* Settings/help */}
  </button>
</aside>
```

---

## 3. Glavni sadržaj (desni dio)

Desna strana je podijeljena na:

1. **Top bar** (greeting + search + account),
2. **Grid zona**:
   - lijevo: kartice + quick actions + recent sales,
   - desno: statistika (donut chart + lista transakcija).

```jsx
<main className="flex-1 bg-slate-50 px-8 py-6">
  {/* Top bar */}
  {/* Cards + statistics grid */}
</main>
```

### 3.1. Top bar

Elementi:

- avatar/emoji + pozdravni tekst,
- velika pretraživačka traka u sredini,
- desno “My account” dropdown.

```jsx
<header className="flex items-center justify-between mb-6">
  {/* Greeting */}
  <div className="flex items-center space-x-3">
    <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center">
      <span className="text-2xl">👋</span>
    </div>
    <div>
      <p className="text-sm text-slate-400">Greetings!</p>
      <p className="text-base font-semibold text-slate-800">
        Start your day with NIKITIN
      </p>
    </div>
  </div>

  {/* Search */}
  <div className="flex-1 mx-8">
    <div className="relative">
      <input
        className="w-full rounded-full bg-white shadow-sm border border-slate-100 py-2.5 pl-10 pr-4 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Search"
      />
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
        🔍
      </span>
    </div>
  </div>

  {/* Account */}
  <button className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-slate-50 px-4 py-2 text-sm font-medium">
    <span>My account</span>
    <span>▾</span>
  </button>
</header>
```

---

## 4. Cards sekcija (gore lijevo)

Blok s karticama i “Cards” naslovom:

- naslov “Cards” + “See all” link,
- dvije kartice jedna do druge,
- kartice su **tamne/svijetle**, sa zaobljenjem i blagim shadowom.

```jsx
<section className="mb-6">
  <div className="flex items-center justify-between mb-3">
    <h2 className="text-lg font-semibold text-slate-800">Cards</h2>
    <button className="text-xs text-slate-400 hover:text-slate-600">
      See all
    </button>
  </div>

  <div className="grid grid-cols-2 gap-4">
    {/* Tamna kartica */}
    <div className="relative rounded-2xl bg-slate-900 text-slate-50 p-5 overflow-hidden">
      <p className="text-xs text-slate-400 mb-2">Balance</p>
      <p className="text-2xl font-semibold mb-4">$ 15,780.0</p>
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span>**** 1810</span>
        <span>10/24</span>
      </div>
      <span className="absolute right-5 bottom-4 text-sm font-semibold">
        VISA
      </span>
    </div>

    {/* Svijetla kartica */}
    <div className="relative rounded-2xl bg-white border border-slate-100 p-5 shadow-sm">
      <p className="text-xs text-slate-400 mb-2">Balance</p>
      <p className="text-2xl font-semibold mb-4">₹ 123,424.0</p>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>**** 1423</span>
        <span>10/24</span>
      </div>
      {/* Toggle switch / neki dodatni element desno */}
      <div className="absolute right-5 top-5">
        <div className="w-10 h-5 rounded-full bg-slate-200 flex items-center px-1">
          <div className="w-4 h-4 rounded-full bg-slate-900 translate-x-4" />
        </div>
      </div>
    </div>
  </div>
</section>
```

---

## 5. Quick actions (Transfer, Utility, Taxes, Transport)

Ispod kartica je red zaobljenih “pill” dugmadi:

- svako dugme ima ikonu i labelu,
- prvi (Transfer) ima primarnu plavu pozadinu,
- ostali su svijetli sa blagom ivicom.

```jsx
<section className="mb-6">
  <div className="flex items-center gap-3">
    {/* Primarni */}
    <button className="flex items-center gap-2 rounded-full bg-blue-500 text-white text-sm font-medium px-4 py-2 shadow-sm">
      <span className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-base">
        ⇄
      </span>
      <span>Transfer</span>
    </button>

    {/* Sekundarni */}
    {["Utility", "Taxes", "Transport"].map((label) => (
      <button
        key={label}
        className="flex items-center gap-2 rounded-full bg-white border border-slate-100 text-slate-700 text-sm px-4 py-2 shadow-sm"
      >
        <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-base">
          ⬤
        </span>
        <span>{label}</span>
      </button>
    ))}
  </div>
</section>
```

---

## 6. Recent Sales (donji lijevi blok)

Lista transakcija sa:

- avatar + ime pošiljaoca,
- datum,
- status badge (Success / Processing / Failed),
- iznos poravnat desno.

```jsx
<section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex-1">
  <h3 className="text-base font-semibold text-slate-800 mb-4">
    Recent Sales
  </h3>

  <div className="space-y-3">
    {/* Red 1 */}
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <img
          src="/avatars/james.png"
          className="w-10 h-10 rounded-full object-cover"
          alt=""
        />
        <div>
          <p className="text-sm font-medium text-slate-800">
            James Smith
          </p>
          <p className="text-xs text-slate-400">Mar 18, 2023</p>
        </div>
      </div>

      <span className="text-xs rounded-full bg-emerald-50 text-emerald-600 px-3 py-1">
        Success
      </span>

      <p className="text-sm font-semibold text-slate-800">- $1,980.0</p>
    </div>

    {/* Ostali redovi sa statusima Processing / Failed (žuta/crvena) */}
  </div>
</section>
```

---

## 7. Statistika (desni stupac)

Desni panel koristi grid:

```jsx
<div className="grid grid-cols-[2fr,1.4fr] gap-6">
  {/* Lijeva kolona: Cards + Actions + Recent Sales */}
  <div className="flex flex-col">
    {/* Cards */}
    {/* Quick actions */}
    {/* Recent Sales */}
  </div>

  {/* Desna kolona: Statistics */}
  <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col">
    {/* Header + dropdown */}
    {/* Donut chart + list */}
  </section>
</div>
```

### 7.1. Header statistike

```jsx
<div className="flex items-center justify-between mb-4">
  <h3 className="text-base font-semibold text-slate-800">Statistic</h3>
  <button className="inline-flex items-center gap-2 rounded-full bg-slate-100 text-xs text-slate-600 px-3 py-1">
    <span>This week</span>
    <span>▾</span>
  </button>
</div>
```

### 7.2. Donut chart dio

Za sam chart možeš koristiti bilo koju biblioteku (npr. `react-chartjs-2`), ali struktura oko njega:

```jsx
<div className="flex items-center gap-4 mb-4">
  {/* Placeholder donut */}
  <div className="relative w-32 h-32 rounded-full border-[10px] border-blue-400 border-t-slate-200 border-l-slate-200 flex items-center justify-center">
    <div className="text-center">
      <p className="text-xs text-slate-400">Total</p>
      <p className="text-lg font-semibold text-slate-800">$14,810.0</p>
    </div>
    {/* mali label sa $9,560.0 može biti mali badge na obodu */}
  </div>

  <div className="flex flex-col gap-2 text-xs text-slate-500">
    <div className="flex items-center gap-2">
      <span className="w-3 h-3 rounded-full bg-blue-500" />
      <span>Payment at the store</span>
    </div>
    <div className="flex items-center gap-2">
      <span className="w-3 h-3 rounded-full bg-slate-400" />
      <span>Money transaction</span>
    </div>
  </div>
</div>
```

### 7.3. Lista transakcija (Spotify, Apple, Bitcoin…)

- ikona aplikacije u krugu,
- naziv + kratki opis,
- vrijeme,
- iznos poravnat desno.

```jsx
<div className="space-y-3 text-sm">
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
        S
      </div>
      <div>
        <p className="text-slate-800">Spotify</p>
        <p className="text-xs text-slate-400">Payment at the store · 11 minutes ago</p>
      </div>
    </div>
    <p className="text-slate-800 font-semibold">-321$</p>
  </div>

  {/* ponovi za Apple, Bitcoin, Binance... */}
</div>
```

---

## 8. Tailwind teme i varijable

Preporuka: u `tailwind.config.js` definiši **custom boje i radius**:

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          500: "#3b82f6",
          900: "#0f172a",
        },
      },
      borderRadius: {
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
};
```

Onda koristi:
- `bg-brand-500`, `text-brand-900`,
- `rounded-3xl` / `rounded-4xl` za glavne kartice.

---

## 9. Responsive prilagodba

Minimalno:

- Na širim ekranima: `grid grid-cols-[2fr,1.4fr]`.
- Na manjim (`md:` breakpoint):
  - koristi `grid-cols-1`,
  - stavi statistiku ispod ili iznad, npr.:

```jsx
<div className="grid gap-6 lg:grid-cols-[2fr,1.4fr]">
  {/* Lijeva kolona */}
  {/* Desna kolona */}
</div>
```

Sidebar na mobilnom:
- može postati gornji horizontalni bar ili se sakriti iza `drawer` menija.

---

## 10. Kako ovo prilagoditi tvom projektu (64 pumpe)

- **Cards**: umjesto kreditnih kartica, možeš prikazati:
  - zbirne KPI‑je (ukupna dnevna prodaja, prosječni CCC, zalihe goriva u danima).
- **Quick actions**:
  - “Nova narudžba”, “Pregled kompenzacija”, “Alerti”, “Izvještaj”.
- **Recent Sales**:
  - “Recent alerts” ili “Recent pump events” (zadnje korekcije, inventure).
- **Statistic panel**:
  - breakdown prodaje po kategorijama (gorivo, shop),
  - ili struktura zaliha (fast/slow/dead stock),
  - donut graf može predstavljati udio pumpi u različitim statusima (OK / risk / kritično).

Struktura i vizuelni stil ostaju isti – mijenjaš samo sadržaj i ikonice.

---

Ovaj .md fajl možeš koristiti kao osnovni vizuelni i tehnički vodič dok implementiraš dashboard u Next.js + Tailwind.
