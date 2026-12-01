# DLINKORA

**Dreamer Linkora** is a responsive URL shortener frontend hosted on GitHub Pages.

## Features
- Shorten URLs using the public da.gd shortener endpoint
- Optional custom alias, subject to da.gd availability and supported alias rules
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
- Shortened URLs are created by da.gd, so their domain is `da.gd`. This does not change the website's own address.
- No API key is required by the current public da.gd endpoint.
- Custom aliases may be unavailable if already taken or rejected by the provider.
- Recent-link history is stored only in the browser that created it. It is not a shared account database.
- The frontend does not expose a private API key.
