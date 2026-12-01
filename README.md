# DLINKORA

**Dreamer Linkora** is a responsive URL shortener frontend hosted on GitHub Pages.

## Features
- Shorten URLs using Spoo.me's public legacy endpoint
- Optional custom alias (up to 14 alphanumeric characters)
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
- The public endpoint uses a form-urlencoded POST request and does not require an API key for basic shortening.
- Custom aliases must be unique and contain only letters and numbers, up to 14 characters.
- Recent-link history is stored only in the browser that created it. It is not a shared account database.
