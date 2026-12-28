# Oscar's Very Good Day

A small pixel game about a golden retriever. You are Oscar. There are six things
buried out in the world and no way to lose: wander, sniff what takes your fancy,
dig where it smells interesting, drink, nap, fetch, get patted. Find all six and
the day ends with a card that says **THAT WAS A GOOD DAY**.

No timers, no score, no fail state.

- Play: <https://files.instinct.com/wsbily6m652u-oscars-very-good-day>
- Run the code yourself: open `standalone/index.html`

## Controls

| | Keyboard | Phone |
| --- | --- | --- |
| Walk | arrows or WASD | left thumb joystick |
| Do the thing | space, enter or E | paw button |

The prompt bubble over Oscar tells you what the paw will do where he is standing.

## What is in it

- A world of four places: the house, the garden, the field and the pond.
- Six things to find, kept in a six-slot counter in the corner.
- Interactions: sniff, dig, drink at the bowl, nap on the bed, fetch the ball,
  give the ball back, get patted, paddle in the pond, head in through the door.
- A title screen with a portrait, an ending, and a restart button.
- A cast of characters, each with their own interaction (see below).

## How it is built

Plain TypeScript on an HTML5 canvas. There is no game engine, no sprite sheet and
no image assets: every sprite, prop and letter is drawn in code from a fixed
palette, and the font is a hand-drawn 5x7 bitmap grid. The game module has no
runtime dependencies at all.

The hosted page wraps that in a small React shell (`src/App.tsx`) that uses the
`@instinct/files` page components. That shell only runs inside the Instinct Files
builder, which is where the live link above is built from. The game itself does
not need it: `standalone/` is a bare page that mounts the same engine on a canvas.

```
src/
  App.tsx              page shell for the hosted version (Instinct File components)
  main.tsx             entry for the hosted version
  style.css            stage styling
  game/
    engine.ts          game loop, camera, screens, interactions
    world.ts           builds the world from the layout, collision, ground painting
    font.ts            the 5x7 bitmap font
    palette.ts         every colour in the game
    art.ts             props, the title portrait, the person, item icons
    dog.ts             Oscar, in four directions, walking, sniffing, digging, napping
    content/
      layout.ts        sizes, house, garden, pond, paths, trees, props, dig spots, smells
      items.ts         the six things and what he says when he finds each one
      people.ts        the cast: names, places, looks, and each one's interaction
      text.ts          every word on screen
standalone/
  index.html           run the game with no build step
  game.js              the same engine, bundled (generated, see below)
```

## Run it

```sh
open standalone/index.html          # no build, no install
```

To rebuild the standalone bundle after editing the game:

```sh
npx esbuild src/game/engine.ts --bundle --format=iife --global-name=Oscar \
  --target=es2020 --outfile=standalone/game.js
```

`src/game/engine.ts` exports `mountOscar(canvas, host)`, so it can also be dropped
into any other page that has a canvas and a sized parent element.

## Characters

Everyone in the world lives in `src/game/content/people.ts`. Each character is one
object: an `id`, a `name`, a tile position (`at`), a `look` (shirt, skin, hair
colours and optional glasses), the `prompt` Oscar gets when he stands near them,
Oscar's `caption` for the moment, an optional `theirLine` for what they say back,
and a `beat` - the one thing that character does with him.

The engine knows the beats, not the people. A character picks one:

| beat | what happens |
| --- | --- |
| `pats` | they crouch, he sits, hearts |
| `treat` | they crouch, he sniffs out what is in the hand, sparkles |
| `photo` | they crouch, the screen flashes, a photo is taken |
| `towel` | they rub him down and the droplets fly |
| `walk` | they set off and he trots after |
| `throw` | they throw the ball (whoever has `playsBall: true` gets it back) |

`pose` sets what Oscar does during the beat and `duration` how long it lasts.
They speak first, then he answers, so the two captions never sit on top of each
other.

**Placeholder.** The single character in the file is a placeholder so the system
can be built and tested. It is marked `placeholder: true`, the engine logs a
warning at startup while it is present, and it must not ship.

## Changing the world

The engine never decides what is in the world; it only knows how to draw and
simulate it. Everything a player sees lives in `src/game/content/`:

- `layout.ts` — the map size, the house and garden rectangles, the pond, the path
  polylines, every tree and bush, the props, the six dig spots, the smells and the
  landmarks (bed, bowl, ball, door). All in tiles.
- `items.ts` — the six finds, in HUD order, with the line he says for each.
- `people.ts` — the cast: who is in the world, where they stand, how they look
  and what Oscar does with each of them.
- `text.ts` — titles, prompts, floaters, the ending card.

Swapping the setting is a content edit, not an engine change.
