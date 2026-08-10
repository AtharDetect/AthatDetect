# Putting Athar on the web at athardetect.com

Everything here is prepared and committed but **nothing has been pushed**. When
you want it live, follow this in order. It takes about fifteen minutes, and no
step needs code.

---

## What you get

A real website at your own address, that you control, which **rebuilds itself
every hour**. The three things that make this different from the Claude
artifact link:

| | Claude artifact link | Your own domain |
|---|---|---|
| Address | a long random URL | `athardetect.com` |
| The download button | blocked by the frame it runs in | works properly |
| Updating | you ask me, I republish | rebuilds hourly on its own |
| Who can see it | whoever has the link | anyone, or password-protected |

---

## Step 1 — Put the code on GitHub

1. Go to <https://github.com/new>.
2. Repository name: `athar`. Set it **Private** if you'd rather the judges not
   read the source before you present.
3. Do **not** tick "Add a README" — the project already has one.
4. Create it, then run these three lines in the project folder. GitHub shows
   you the exact URL to paste in the second one.

```bash
git init && git add -A && git commit -m "Athar — international communication instrument"
```

```bash
git remote add origin https://github.com/YOUR-USERNAME/athar.git
```

```bash
git branch -M main && git push -u origin main
```

## Step 2 — Turn on the website

1. In the repository, click **Settings**, then **Pages** in the left sidebar.
2. Under "Build and deployment", set **Source** to **GitHub Actions**.

That is the whole step. The workflow in `.github/workflows/deploy.yml` takes
over: it builds the site and publishes it, then does it again every hour. Watch
it run under the **Actions** tab — the first build takes two or three minutes.

You now have a working site at `https://YOUR-USERNAME.github.io/athar/`.

## Step 3 — Point your own domain at it

Buy `athardetect.com` from any registrar (Namecheap, Cloudflare and Porkbun are
the usual three; expect roughly $10–15 a year).

Then, in your registrar's DNS settings, add these five records:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `YOUR-USERNAME.github.io` |

Back in **Settings → Pages**, type `athardetect.com` into **Custom domain** and
save. Tick **Enforce HTTPS** once it becomes available — usually within the
hour, occasionally up to a day.

> The four A records are GitHub's own servers. They are the same for everybody
> and are safe to publish.

---

## About the hourly rebuild — read this bit

The scheduled job is real and will run. But be clear about what it does today:

**Right now** it rebuilds the site every hour from the coverage that is
committed in `src/core/record.ts`. Since that file only changes when someone
edits it, each hourly run currently republishes the same content. The plumbing
is live; the tap is not yet connected.

**To make it genuinely self-updating**, one more piece is needed: a step that
goes out, reads the news, and commits what it finds before the build runs.
`server/api.mjs` already does the reading — it queries GDELT per country and
keeps the last good result when nothing new appears, which is exactly the
behaviour you described. What does not exist yet is the part that writes those
results back into the repository.

That is perhaps an afternoon of work and it is the honest next step. I have not
built it speculatively, because a half-finished auto-updater that silently
publishes wrong data would undo the one thing this project is built on.

---

## If something goes wrong

**The Actions tab shows a red X.** Click the failed run; the error is usually
the last red line. Most first failures are a missing `npm ci` lockfile — commit
`package-lock.json`.

**The site loads but is blank.** Almost always a base-path problem. If you are
on `USERNAME.github.io/athar/` rather than a custom domain, open
`vite.config.ts` and add `base: "/athar/"` next to `define`. On a custom domain
you do not need this.

**The domain does not resolve.** DNS takes time — up to 24 hours, though it is
usually minutes. Check it with <https://dnschecker.org>.
