# LINKORA

A responsive URL shortener frontend for GitHub Pages.

## Features
- Shorten URLs through the public is.gd API
- Optional custom alias (availability is controlled by is.gd)
- Indonesian / English interface
- Dark / light theme
- Recent-link history stored in the current browser
- Copy shortened links

## Deploy on GitHub Pages
1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then save.

Your site will be available at `https://DreamerThatDeath.github.io/linkora/`.

## Important notes
- The website is hosted on GitHub Pages. Actual shortened URLs are created by the is.gd service, so their domain will be `is.gd`, not `linkora`.
- Custom aliases are requested through the is.gd API and may be unavailable if already taken.
- Recent-link history is stored only in the browser that created it. It is not a shared account database.
- This project does not include a private backend or analytics dashboard. Click analytics and fully branded short domains require a redirect service/database or a custom domain and backend.
