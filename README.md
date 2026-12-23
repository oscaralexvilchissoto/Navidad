# Navidad

### Oscar Alexander Vilchis Soto 
### Some AI was used in the css of the project 
A lightweight, static web app for playing a Christmas-themed family word game on a single shared board. Built with plain HTML, CSS, and JavaScript, it runs directly in any browser and is designed to be hosted on GitHub Pages with no backend or build step.

## Features

- **Single-round two-team scoreboard:** Tracks points for **Team A** (gold) and **Team B** (pine green), shows who is currently leading, and displays a live progress bar with remaining words.
- **Easy word management:** Tap any word to award a point to Team A or Team B, mark it without points, change the assigned team, or remove the mark altogether.
- **Multiple views and quick search:** Switch between **Random**, **A–Z**, and **Categories** views, or filter words instantly with an accent-insensitive search bar.
- **Mistake-proof controls:** Includes an **Undo** button for the last action and a two-tap confirmation on **Reset** to prevent accidental wipes.
- **Auto-save:** Game progress and theme preference are saved automatically in `localStorage`.
- **Light and dark themes:** Defaults to a clean white, gold, and pine green theme with a manual **Dark / Light mode** toggle.
- **Responsive layout:** Adapts across desktop, iPad, and mobile devices in both portrait and landscape orientations.

## Project Structure

- `index.html` — Page layout, scoreboard, controls, and scoring modal.
- `styles.css` — Responsive styling, safe-area support, team accents, and light/dark theme variables.
- `app.js` — Word categories, game state, search, shuffling, and `localStorage` persistence.

## Run Locally

Open `index.html` directly in your browser. No installation or local server is required.

## Deploy on GitHub Pages

1. Push the repository to the `main` branch on GitHub.
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and save.

## License

See the [LICENSE](LICENSE) file for details.
