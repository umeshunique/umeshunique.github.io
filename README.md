# Umesh Kumar Vangari — Portfolio

Personal portfolio for **Umesh Kumar Vangari**, Lead Database Administrator (PostgreSQL · MySQL · AWS Aurora & RDS · Database CI/CD).
Live site: **https://umeshunique.github.io/**

Plain HTML, CSS and JavaScript — no build step, no dependencies.

```
index.html                       # All page content
404.html                         # Custom "not found" page
style.css                        # Theme, layout, responsive rules
main.js                          # Menu, scroll spy, animations, resume + copy-email
favicon.svg, umesh-profile.*, leo-*.webp      # Images and Leo screenshots
Umesh_Kumar_Vangari.pdf          # Latest attached resume
Umesh_Kumar_Vangari_Resume.pdf   # Resume compatibility filename
robots.txt, sitemap.xml, .nojekyll
```

## 1. Add your resume (required)

Save your resume PDF as:

```
Umesh_Kumar_Vangari.pdf
```

The "Download Resume" and "Preview Resume" buttons point to that file. If it's missing, the site shows a polite
"please email me" message instead of a broken link. To use a different filename, search-and-replace
`Umesh_Kumar_Vangari.pdf` in `index.html`.

## 2. Create the repository

1. Sign in to GitHub as **umeshunique**.
2. Click **+ → New repository**.
3. Repository name: **`umeshunique.github.io`** (must match your username exactly — this is what gives you the root URL).
4. Set it to **Public**, leave "Add a README" unchecked, click **Create repository**.

## 3. Upload the source code

**Option A — in the browser (easiest)**

1. Open the new repo and click **uploading an existing file**.
2. Drag in all the site files.
   `index.html` must sit at the top level of the repo, not inside a sub-folder.
3. `.nojekyll` is a hidden file — if your OS hides it, click **Add file → Create new file**, name it `.nojekyll`, leave it empty, and commit.
4. Click **Commit changes**.

**Option B — with Git**

```bash
cd portfolio
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/umeshunique/umeshunique.github.io.git
git push -u origin main
```

## 4. Configure GitHub Pages

1. In the repo, go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)** → **Save**.
4. Tick **Enforce HTTPS** once it becomes available.

## 5. Deploy

GitHub builds the site automatically after every push/commit (check the **Actions** tab — a green tick means it's live).
First deploy usually takes 1–3 minutes. Then open **https://umeshunique.github.io/**.

To update the site later, edit the files and commit again — it redeploys on its own.
Hard-refresh (Ctrl/Cmd + Shift + R) if you still see the old version.

## 6. Connect a custom domain later (optional)

1. Buy a domain (e.g. `umeshkumar.dev`) from any registrar.
2. At the registrar's DNS settings add:
   - Four **A** records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - One **CNAME** record for `www` → `umeshunique.github.io`
3. In the repo: **Settings → Pages → Custom domain** → enter your domain → **Save** (this creates a `CNAME` file).
4. Wait for the DNS check to pass (minutes to a few hours), then tick **Enforce HTTPS**.
5. Update `https://umeshunique.github.io/` to your new domain in `index.html` (canonical, og:url, JSON-LD), `robots.txt` and `sitemap.xml`.

Tip: verify the domain under **GitHub profile Settings → Pages → Verified domains** to protect it from takeover.

## Editing content

- Text for every section lives in `index.html`, clearly marked with `<!-- ===== SECTION ===== -->` comments.
- Colours are CSS variables at the top of `style.css` (`--accent`, `--accent-2`, `--bg`…).
- Typing-effect titles are in `main.js` (`roles` array).
- To add certifications or personal learning projects, copy an existing card and change the badge text
  (e.g. `Personal Learning Project`) so it stays clearly separate from professional work.
