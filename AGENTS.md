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
| Moonwhistle Thimblewhip | `moonwhistle-thimblewhip/` | Silly fantasy side-scroller with two trainee witches | [Play](https://ulrikpedersen.github.io/chil-vibe-games/moonwhistle-thimblewhip/) · [Characters](https://ulrikpedersen.github.io/chil-vibe-games/moonwhistle-thimblewhip/characters/) |
| Ribbitational Pull | `ribbitational-pull/` | One-tap endless planet hopper with a frog | [v2, 3D](https://ulrikpedersen.github.io/chil-vibe-games/ribbitational-pull/v2/) · [v1, 2D](https://ulrikpedersen.github.io/chil-vibe-games/ribbitational-pull/v1/) |

## Structure

```
index.html          landing page: one <section class="game"> per game
site/               landing page style, cloud and share image
<game-name>/        one folder per game, lowercase-with-dashes
  index.html        the game itself, or a redirect to its newest version
  art/              artwork and screenshots for the landing page
.nojekyll           tells GitHub Pages to serve the files untouched
```

A game with several playable versions gets a subfolder for each, as Ribbitational Pull does:

- `ribbitational-pull/v1/`: the original 2D canvas game, all in one file. Feel and difficulty numbers are in `TUNE` at the top of its script.
- `ribbitational-pull/v2/`: the 3D version and the one to keep improving. `js/config.js` has the tuning numbers and planet twists, `js/game.js` the rules, `js/models.js` the 3D shapes and `js/view.js` the drawing. Only the last two know about three.js, which loads from jsDelivr at a pinned version.
- `ribbitational-pull/index.html`: redirects to `v2/`.

Moonwhistle Thimblewhip (`moonwhistle-thimblewhip/`) is a three.js side-scroller with one level so far. That level is the introduction, so keep it fairly easy:

- `js/level.js`: the whole level as plain lists (ground, ledges, pests, jokes). Start here to change the level or the words.
- `js/game.js`: the rules, with feel and difficulty numbers in `TUNE`. It draws nothing, so it also runs in Node for quick simulations.
- `js/heroes.js` and `js/cast.js`: the characters. `js/props.js` and `js/scenery.js`: everything else you can see. `js/kit.js`: shared cartoon materials and shapes.
- `js/view.js` draws the game, `js/main.js` has the controls, `js/sound.js` the sounds and music, `js/log.js` the play log.
- `characters/`: the "Meet the characters" page, which introduces the game on the landing page. It uses the game's own `js/heroes.js` and `js/cast.js`, so a change there shows up in both.
- Keep photos of real people and pets out of the repo.

Moonwhistle Thimblewhip and both versions of Ribbitational Pull can log each round to a database, but only when they run as a claude.ai page. On GitHub Pages there is no database: the latest rounds stay in the player's own browser and nothing is sent anywhere.

## Licensing and copyright

The repo is under the [MIT license](LICENSE) and the games are public. Everything in it must be ours to give away, or come with a license that allows that.

- **Make it ourselves by default.** Draw art in code, build 3D models from simple shapes, synthesise sounds, write our own text and tunes. Artwork generated for the game in our own chats is fine.
- **Inspired by is fine, copied is not.** Game ideas and rules are free to borrow. Never copy another game's art, characters, music, sounds, text, level layouts or code, and don't trace or closely imitate them. No characters, logos or brands from existing games, films or companies.
- **Check the name.** Search for a new game's name before launch, and pick another if a game already uses it.
- **Anything from outside gets checked before it goes in**, whether it is committed or loaded from a link: images, fonts, sounds, music, models, code snippets and libraries. Find the license at the original source, read it, and add a row to the table below.

| License | Use it? |
| --- | --- |
| CC0, public domain, MIT, BSD, ISC, Apache 2.0, zlib | Yes. Keep the copyright and license notices that it asks for. |
| SIL Open Font License | Yes, for fonts. Include the license text if the font files are in the repo. |
| CC BY | Yes, with a visible credit: author, title, source link, license link and what we changed. |
| CC BY-SA, GPL, LGPL, AGPL, MPL | Ask the vibe coder 😎 first. They put conditions on what we share. |
| Anything "non-commercial" or "no derivatives" | No. It clashes with MIT, which allows both. |
| No license, unclear license, "free to download", "found on Google" | No. Without a license, all rights are reserved. |

When in doubt, leave it out and make our own. If something doubtful is already in the repo, tell the vibe coder 😎 straight away.

### What we use from elsewhere

| What | Where | License | Source | How |
| --- | --- | --- | --- | --- |
| three.js 0.187.0 | `ribbitational-pull/v2/`, `moonwhistle-thimblewhip/` | MIT | [mrdoob/three.js](https://github.com/mrdoob/three.js) | Loaded from jsDelivr |
| Nunito | Landing page, Ribbitational Pull, Moonwhistle Thimblewhip | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Nunito) | Loaded from Google Fonts |
| Titan One | Landing page, Ribbitational Pull | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Titan+One) | Loaded from Google Fonts |
| Caprasimo | Moonwhistle Thimblewhip | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Caprasimo) | Loaded from Google Fonts |

Everything else, including all artwork, 3D models and sounds, was made for this project.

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
6. **Deploy it: push the landing page change.** First check the game against [Licensing and copyright](#licensing-and-copyright), including its name. In `index.html`, copy the block between the `GAME: ...` and `END GAME` comments and paste it above the other games. Change the text, pictures, links and the three colours in its `style`. Set `--top` of the first game as the `fill` of the hero's wavy edge too, so the colours meet. Look at the page at phone and desktop width, and click every link.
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
