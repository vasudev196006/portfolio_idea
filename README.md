# Pixel wizard portfolio (React + Vite)

Needs Node.js 20.19 or newer.

    npm install
    npm run dev      # work on it: http://localhost:5173
    npm run build    # production files in dist/
    npm start        # serve dist/ with Node: http://localhost:3000

- **Words, links, projects, tools:** `src/content.js` (page title and description: `index.html`)
- **Colours, layout, sprite size (`--px`):** `src/styles.css`
- **Sections:** `src/components/`
- **Scroll animation:** `src/magic/choreography.js`; sparks: `spells.js`; wizard: `wizard.js`, `wizard-model.js`

`npm run art` redraws the sprites (Python with opencv-python, numpy, pillow).
To host it, upload `dist/` to any static host, or run `npm start` on a Node server.
