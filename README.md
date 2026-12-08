# sabhya.vip

You're on the list. A velvet rope you unhook by giving your name, doors that open onto a gold guest pass with that name on it (tilt it with your cursor or phone), then the projects as the evening's lineup and some house rules.

Pass links work: `https://sabhya.vip/?guest=Ada` walks straight in with that name on the pass.

Plain HTML, CSS and JavaScript. No build step, no framework.

## Develop

```bash
cd site
python3 -m http.server 8080
```

Open http://localhost:8080.

## Edit content

What the site says about me lives in [`site/data.js`](site/data.js) (the same content as sabhya.me's `src/data.ts`).

## Layout

| Path | What |
|---|---|
| `site/main.js` | The rope and door animation, the pass (name, number, barcode, tilt), the lineup |
| `site/data.js` | Profile, projects and the smaller "bench" list |
| `Dockerfile`, `nginx.conf` | Production image: nginx serving `site/` on port 8080, `/healthz` for health checks |

## Run the container

```bash
docker build -t sabhya.vip .
docker run --rm -p 8080:8080 sabhya.vip
```

## Deployment

Runs on Orchard (project sabhya.me, deployment `sabhya.vip`), auto-deploying `main`. Until the domain is connected it's served at https://sabhya.me/sabhya.vip/ ; nginx strips that prefix, and the page uses relative asset paths so it works at both places.

Visits are counted by the same private analytics as sabhya.me (`site/a.js` → stats.apps.sabhya.me), shown on one combined dashboard with a per-site filter. `?notrack=1` stops counting your own visits.
