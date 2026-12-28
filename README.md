# CineScope — Movie Database & Reviews

CineScope is a complete, original movie-database and reviews platform: a hand-built
catalogue of 25 fictional films (including Bangla cinema), a Top 25 chart with weekly
movement, director/actor directory, curated and personal lists, member ratings and
reviews, a watched diary, and a Premium membership with checkout.

Every film, person, studio and streaming service in the catalogue is an original
fictional creation. Poster art uses free-license photography (see `images/SOURCES.md`).

## Pages

- `index.html` — cinematic hero, animated stats, trending strip, top-rated row,
  genre tiles, latest reviews, chart teaser, Premium banner
- `movies.html` — browse all 25 films with live search, genre / decade / language /
  minimum-rating filters, four sort orders, grid/list toggle, results count, empty state
- `movie.html?id=...` — film detail: poster, meta, synopsis, cast & crew, rating
  breakdown bars, your star rating, watchlist + watched toggles, reviews with a
  write-a-review form, similar films, where-to-watch, copy-link sharing
- `charts.html` — Top 25 chart with rank movement, genre-champion and best-by-decade views
- `people.html` — 18 directors and actors with search/role filter and filmography modal
  (deep-linkable via `people.html?id=...`)
- `lists.html` — five editor-curated lists plus create-your-own lists with a film picker
- `pricing.html` — three Premium plans, promo code (`CINE20` = 20% off), bKash / Nagad /
  card checkout with validation and a saved order confirmation
- `login.html`, `signup.html`, `forgot.html` — local accounts; passwords are stored only
  as a salted hash in the browser, never in plain text and never sent anywhere
- `dashboard.html` — watchlist, watched diary with dates, my ratings and reviews, my
  lists, viewing stats (films, hours, average rating, favourite genre), Premium status,
  account settings, logout; guarded when logged out
- `about.html`, `contact.html` (working form), `faq.html` (accordion)

## Tech

Static HTML/CSS/JS, no build step, GitHub Pages ready. One shared `app.js` renders the
header/footer, holds the catalogue data and every page's logic; `style.css` carries the
deep-charcoal cinema theme (warm amber/gold + crimson, serif display headlines, 2:3
poster cards) with a dark/light toggle. All member data — accounts, session, ratings,
watchlist, diary, reviews, lists, Premium orders, newsletter and contact messages —
persists in `localStorage`. Guest activity merges into the account on sign-in.

## Run locally

```bash
cd cinescope
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from disk also works.
