# DLINKORA

**Dreamer Linkora** is a responsive URL shortener frontend hosted on GitHub Pages.

## Features
- Shorten URLs using the public spoo.me endpoint
- Optional custom alias (up to 16 alphanumeric characters)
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
- Shortened URLs are created by spoo.me, and normal short links redirect to their saved destination.
- The public endpoint does not require an API key. Anonymous use is rate-limited.
- The provider may block links it identifies as unsafe or abusive.
- Custom aliases must be unique and contain only letters and numbers, up to 16 characters.
- Recent-link history is stored only in the browser that created it. It is not a shared account database.
