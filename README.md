# Transylvania — A Romanian Restaurant in Yuen Long

A self-contained, browser-playable restaurant tycoon. It uses original canvas pixel art, HTML/CSS and plain JavaScript. No build step, external packages, account or network connection is required.

## Play

Open `index.html` in a current desktop or mobile browser. Progress autosaves to the browser every 10 seconds and when the page closes. Use **Settings** to make up to three stories, export a save, or import it on another device. The offline cap is adjustable.

The simulation runs at one game minute per real second. Use the `Ⅱ`, `1×`, `2×` and `3×` controls in the upper right to pause or change pace. The day moves between 10:00 and 22:00; at closing, the game records the daily report and settles food, rent, wages, utilities, marketing and estimated tax.

## What is in the game

- An animated pixel-art Yuen Long street and Romanian dining room, with day/night lighting, weather, local signage, Romanian patterns and pottery.
- Individual guests with budgets, preferences and patience who enter, wait, sit, order, eat, pay and leave.
- David and Tracy as working co-owners with assignable jobs, priorities, fatigue, skills, levels and editable hair, expressions, outfits and accessories.
- A 28-dish Romanian menu, recipe discovery, seasonal menus, ingredient stock, supplier orders and optional automatic restocking.
- Table and kitchen upgrades, 20 research topics across four branches, neighbourhood marketing and recurring event decisions.
- Reservations, community catering, daily missions, weekly challenges and more than 250 definition-driven achievements.
- Yuen Long, six Hong Kong districts and international restaurant locations with distinct traffic, rent, customer character and daily branch accounts.
- Daily financial reports, a 90-day history, local save versioning/migration, three browser save slots, export/import and recovery from the last safe browser backup.

## Project layout

- `index.html` — entry point
- `styles.css` — responsive management interface
- `src/data.js` — recipes, guests, locations, research, upgrades, missions and achievements
- `src/engine.js` — simulation, economy, progression and save system
- `src/app.js` — interface and original animated canvas scene

The source is intentionally dependency-free so the project remains easy to open, review and extend.
