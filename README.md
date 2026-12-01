# DLINKORA

**Dreamer Linkora** is a responsive URL shortener frontend hosted on GitHub Pages.

## Features
- Shorten URLs using the current public Spoo.me API v1
- Optional custom alias (3–16 characters; letters, numbers, hyphens, underscores)
- Indonesian / English interface
- Dark / light theme
- Recent-link history stored in the current browser
- Copy shortened links

## Deploy on GitHub Pages
1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then save.

Your site will be available at `https://dreamerthatdeath.github.io/linkora/`.

## Important notes
- The website remains hosted on GitHub Pages.
- Shortened URLs are created by Spoo.me and redirect to their saved destination.
- API v1 supports anonymous shortening without an API key, with lower rate limits.
- The provider may reject invalid aliases or links identified as unsafe.
- Recent-link history is stored only in the browser that created it. It is not a shared account database.
