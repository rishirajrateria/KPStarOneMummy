# KP Jyotish

KP (Krishnamurti Paddhati) astrology in the browser: natal, horary and moment charts, significators, nadi, dasha, transits, event finder, muhurta, panchang, matching. No login and no server; charts are stored in the browser.

## Run

```bash
npm start
```

Open http://localhost:8000.

## Deploy to Vercel

Import the repository in Vercel, choose the "Other" framework preset and leave the build settings empty. It is a static site.

## Test

```bash
npm test
```

`test/reference.test.js` compares results with published output of an established KP desktop program.

## Licence

AGPL-3.0, because it includes the Swiss Ephemeris. If you change the site and publish it, the source must stay available to its users. City data: GeoNames, CC BY 4.0.
