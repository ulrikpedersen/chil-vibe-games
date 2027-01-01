# AGENTS.md

Small, cheerful browser games, vibe-coded for fun and published on GitHub Pages:
**https://ulrikpedersen.github.io/chil-vibe-games/**

## House rules

- Plain HTML, CSS and JavaScript. No build step, no package manager, no framework. What is in the repo is exactly what gets served.
- Work directly on `main`. No branches or pull requests, unless the vibe coder 😎 asks for one for a specific purpose, feature or game.
- No versioning scheme, test harness or CI. Make the change, play it, push it.
- Play the game yourself before shipping. That one is not optional.
- Phones first: portrait, touch, about 390 px wide. It must also work with a mouse and keyboard.
- The repo and the site are public. No secrets, keys or personal details.
- The human in charge is "the vibe coder 😎". Use that, never their real name, in files, commits and pull requests.

## Games

Newest first. Keep this table up to date.

| Game | Folder | What it is | Play |
| --- | --- | --- | --- |
| Ribbit Orbit | `ribbit-orbit/` | One-tap endless planet hopper with a frog | [v2, 3D](https://ulrikpedersen.github.io/chil-vibe-games/ribbit-orbit/v2/) · [v1, 2D](https://ulrikpedersen.github.io/chil-vibe-games/ribbit-orbit/v1/) |

## Structure

```
index.html          landing page: one <section class="game"> per game
site/               landing page style, cloud and share image
<game-name>/        one folder per game, lowercase-with-dashes
  index.html        the game itself, or a redirect to its newest version
  art/              artwork and screenshots for the landing page
.nojekyll           tells GitHub Pages to serve the files untouched
```

A game with several playable versions gets a subfolder for each, as Ribbit Orbit does:

- `ribbit-orbit/v1/`: the original 2D canvas game, all in one file. Feel and difficulty numbers are in `TUNE` at the top of its script.
- `ribbit-orbit/v2/`: the 3D version and the one to keep improving. `js/config.js` has the tuning numbers and planet twists, `js/game.js` the rules, `js/models.js` the 3D shapes and `js/view.js` the drawing. Only the last two know about three.js, which loads from jsDelivr at a pinned version.
- `ribbit-orbit/index.html`: redirects to `v2/`.

Both versions can log each round to a database, but only when they run as a claude.ai page. On GitHub Pages there is no database: the latest 30 rounds stay in the player's own browser and nothing is sent anywhere.

## Deploy a game

GitHub Pages serves the root of the `main` branch. Every push to `main` is online a minute or so later, at a public address. What makes a new game *launched* is its link on the landing page.

### A brand new game

Build it on `main` and push as often as you like. Until it is linked, only people who know the address will find it.

1. **Add the game** in `<game-name>/`, with an `index.html`. Use relative paths (`js/game.js`, never `/js/game.js`), because the site lives under `/chil-vibe-games/`. File names are case-sensitive.
2. **Play it locally.** From the repo root run `python3 -m http.server 8000`, then open `http://localhost:8000/<game-name>/`. Play a few rounds at phone size and check the browser console for errors.
3. **Push it, unlinked:**
   ```sh
   git switch main && git pull
   git add -A && git commit -m "Add <Game Name>"
   git push origin main
   ```
4. **Let the vibe coder 😎 play it** at `https://ulrikpedersen.github.io/chil-vibe-games/<game-name>/`. To log rounds for tuning, also publish the folder to a private claude.ai page. Fix and push until they confirm it is basically playable. Do not link it before that.
5. **Make the art** in `<game-name>/art/`: two or three portrait screenshots from real play (600 x 1200 WebP) and a few cut-out pictures of its characters.
6. **Deploy it: push the landing page change.** In `index.html`, copy the block between the `GAME: ribbit-orbit` and `END GAME` comments and paste it above the other games. Change the text, pictures, links and the three colours in its `style`. Set `--top` of the first game as the `fill` of the hero's wavy edge too, so the colours meet. Look at the page at phone and desktop width, and click every link.
   Add the game to the Games table above, then commit and push `main`.
7. **Check it live.** Wait a minute, open the landing page, follow the new link and play one round. If the old version shows, reload: browsers may keep files for up to 10 minutes.

### An update to a game that is already linked

A push reaches players straight away, so the vibe coder 😎 tries it first.

1. Make the change and play it locally, as in step 2 above.
2. Publish the game folder to its private claude.ai page (the same page each time, one per version) and send the vibe coder the link. Rounds played there are logged, so read them and tune the difficulty if needed.
3. When the vibe coder gives the word for this update, commit, push `main` and check it live.

To undo a bad release, run `git revert HEAD && git push origin main`.

### If nothing shows up

- Pages must be on: repo **Settings > Pages**, Source "Deploy from a branch", Branch `main`, folder `/ (root)`. Only a repo admin can set this, and it is needed once.
- The **Actions** tab shows each "pages build and deployment" run and any error.
