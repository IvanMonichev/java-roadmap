# Working in this repository

- JavaPath is a Russian-language React and Ant Design learning tracker. Use Node.js 22+, `npm ci`, then `npm start` at http://localhost:3000. PORT overrides the port.
- `server/ui.js` bundles JSX and imported data with esbuild in memory on startup. Restart after client code changes. `npm run dev` watches server modules. Keep the public allowlist in `server/index.js` narrow.
- `public/js/app.jsx` owns hash navigation and the Ant Design theme. Keep pages in `public/js/ui/`, domain and storage logic in `public/js/state.js`, and learning materials in `public/data/`.
- Preserve 12 stage URLs, topic and task keys, initial completion marks and v1 localStorage and backup compatibility. Notes are legacy backup data only. AI templates are copied locally or downloaded as Markdown.
- Keep Russian UI text, responsive layout and keyboard access. Use single quotes and no semicolons in JavaScript.
- Run `npm run check` and `npm test` after changes. Check affected interactions in a browser.
- Preserve unrelated staged, unstaged and untracked work, including .idea files.
