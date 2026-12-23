# The Crow’s Deck

A memory game against a crow who cheats at cards.

**Try it:** https://afox.im/experiments/crows-deck/

## How it works

The Crow King deals a hand face up, then turns it over. Find the pairs from memory. Every mistake puts out one of your five candles, and the game ends in the dark. Hands get bigger, and from the third one he moves cards about after you've seen them: he swaps two, cycles three or turns the whole table round. The candle pair gives a candle back, the eye pair shows you every card again, and the crow's own card is best left alone.

Click or tap the cards, or use the arrow keys and Enter.

## Files

HTML, CSS and JavaScript. There is nothing to install or build.

- `rules.js`: the hands, the tricks and the scoring. It knows nothing about the screen, and the same seed and picks always give the same game. Difficulty is in `plan`.
- `rules.test.mjs`: tests for the rules. Run them with `node --test`.
- `main.js`: the flow of a game, what the crow says, and the controls.
- `scene.js`: the 3D table and everything that moves on it.
- `cards.js`: the card faces and backs, painted in code.
- `models.js` and `kit.js`: the fox, the crow and the room, built in code.
- `scores.js`: the Scores button. It's kept in the site's repo, which also checks each run with a copy of `rules.js`, so change both together.
- `sound.js`: the effects, made on the spot. `table.mp3` is the background tune, made with the program behind [Tailwind](https://github.com/OMA-AFOX/tailwind)'s soundtrack.
- `vendor/three.js`: a cut-down build of [three.js](https://threejs.org) (MIT licence).

## Run it

```bash
npx serve .
```

## Publishing

This repo has no website of its own. [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) copies the `main` branch into `/experiments/crows-deck/` when it is deployed, so changes here go live the next time that site is published. Keep links relative.
