# Emily's Coloring Book 🎨

A coloring app for iPad + Apple Pencil. No install or internet needed — plain HTML/JS.

## Open it on the iPad
1. On the Mac: `./start.sh`
2. On the iPad (same Wi-Fi), open Safari at the address it prints (e.g. `http://192.168.1.20:8090`).
3. Share → **Add to Home Screen** → it opens full-screen like a real app.

## What Emily can do
- 🖍️ Crayon — follows Apple Pencil pressure (press harder = thicker)
- ✨ Glitter crayon, 🪄 magic wand (trail of stars), 🪣✨ glitter bucket — glitter twinkles on screen
- 💖 Stickers (30 emoji stickers), gold & silver colors
- 🪣 Paint bucket — tap an area to fill it, color stays inside the lines
- 🧽 Eraser, 3 sizes, ↩️ undo, 🗑️ start over (tap twice)
- 🌈 Rainbow color
- 📸 Save to Photos
- Her coloring is saved automatically per picture
- Once she uses the Pencil, her palm/fingers won't make marks
- 📷 Add a picture: pick a coloring page from Photos, or photograph a drawing on paper — it becomes a page to color

## Pages
Ice Princess, Unicorn, Bibi the Fluffy Monster, Little Mermaid, Ice Castle, Kitty, Butterfly,
Princess Dress, Sweet Treats, Teddy Bear, Fairy House, Under the Sea, Bibi & Friend, Magic Snowflake, Blank Page.

## Offline
`sw.js` keeps a copy of the app on the iPad, but browsers only allow that on an https address.
Served from the Mac over Wi-Fi (http) it still needs the Mac running. Bump `VERSION` in `sw.js` after changes.
New built-in pages go in `pictures.js`.
