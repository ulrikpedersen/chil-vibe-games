# AGENTS.md

Small, cheerful browser games, vibe-coded for fun and published on GitHub Pages:
**https://ulrikpedersen.github.io/chil-vibe-games/**

## House rules

- Plain HTML, CSS and JavaScript. No build step, no package manager, no framework. What is in the repo is exactly what gets served.
- No versioning scheme, test harness or CI. Make the change, play it, get Ulrik's go-ahead, ship it.
- Play the game yourself before shipping. That one is not optional.
- Phones first: portrait, touch, about 390 px wide. It must also work with a mouse and keyboard.
- The repo and the site are public. No secrets, keys or personal details.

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

GitHub Pages serves the root of the `main` branch. **Whatever lands on `main` is live a minute or so later.**

Ulrik tries every update first. Nothing goes to `main` until they have played it on the game's private claude.ai page and given the word for that update. One go-ahead covers one update.

1. **Add the game** in `<game-name>/`, with an `index.html`. Use relative paths (`js/game.js`, never `/js/game.js`), because the site lives under `/chil-vibe-games/`. File names are case-sensitive.
2. **Play it locally.** From the repo root run `python3 -m http.server 8000`, then open `http://localhost:8000/<game-name>/`. Play a few rounds at phone size and check the browser console for errors.
3. **Let Ulrik try it.** Publish the game folder to its private claude.ai page (the same page each time, one per version), send Ulrik the link and wait. Rounds played there are logged, so read them and tune the difficulty if needed. Carry on only when Ulrik says to. For a brand new game, that means Ulrik has played it and confirmed it is basically playable.
4. **Make the art** in `<game-name>/art/`: two or three portrait screenshots from real play (600 x 1200 WebP) and a few cut-out pictures of its characters.
5. **Add a brand new game to the landing page, and only now.** Never link a game here before Ulrik has confirmed it in step 3. In `index.html`, copy the block between the `GAME: ribbit-orbit` and `END GAME` comments and paste it above the other games. Change the text, pictures, links and the three colours in its `style`. Set `--top` of the first game as the `fill` of the hero's wavy edge too, so the colours meet. Look at the page at phone and desktop width, and click every link.
6. **Add it to the Games table** above.
7. **Ship it:**
   ```sh
   git switch main && git pull
   git add -A && git commit -m "Add <Game Name>"
   git push origin main
   ```
   If you work on a branch, or are not allowed to push to `main`, open a pull request. Merging it deploys, so it needs the same go-ahead.
8. **Check it live.** Wait a minute, open `https://ulrikpedersen.github.io/chil-vibe-games/<game-name>/` and play one round. If the old version shows, reload: browsers may keep files for up to 10 minutes.

To update a game, do steps 2, 3, 7 and 8. To undo a bad release, run `git revert HEAD && git push origin main`.

### If nothing shows up

- Pages must be on: repo **Settings > Pages**, Source "Deploy from a branch", Branch `main`, folder `/ (root)`. Only a repo admin can set this, and it is needed once.
- The **Actions** tab shows each "pages build and deployment" run and any error.
