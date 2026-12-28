# Oscar's Very Good Day

A small pixel game about a golden retriever. You are Oscar. The job for the day
is on the title screen: **six things, one pile, then a lie down.** Wander, sniff
what takes your fancy, dig where it smells interesting, drink, nap, fetch, get
patted, and flop onto every pillow you pass. Dig up all six things, carry them
back to the pile on your bed, and the day ends with a card that says **THAT WAS
A GOOD DAY**.

No timers, no score, no fail state.

- Play: <https://files.instinct.com/wsbily6m652u-oscars-very-good-day>
- Run the code yourself: open `standalone/index.html`

## Controls

| | Keyboard | Phone |
| --- | --- | --- |
| Walk | arrows or WASD | left thumb joystick |
| Do the thing | space, enter or E | paw button |
| Map | M or escape | map button, top right |

The prompt bubble over Oscar tells you what the paw will do where he is standing.
Every line on screen says who is saying it: a dim plate with a name is Oscar
thinking, a solid plate with a name is somebody talking to him.

## What is in it

- A world of four places: the house, the garden, the field and the pond, with
  trees, tracks, stepping stones, bare patches and flowers so it is not one flat
  green.
- A map you can open anywhere: the house and its six rooms, the garden, the pond,
  the paths, the six things still out there and where everyone is standing.
- A house of six rooms, each with its own floor and a rug: the entertainment
  room, Ani and Varun's room, Papa's room, Dadu's room, the living room and the
  kitchen.
- Six things to find, kept in a six-slot counter in the corner, and a pile on his
  bed that fills up as they come home.
- Pillows. There are pillows around the house and the garden, and flopping onto
  one is the best thing that has ever happened to him. The ending counts them.
- Interactions: sniff, dig, drink at the bowl, nap on the bed, flop on a pillow,
  fetch the ball, give the ball back, get patted, paddle in the pond, pile the six
  things on the bed.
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
      layout.ts        sizes, rooms, house, garden, pond, paths, trees, props, pillows,
                       dig spots, smells, landmarks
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

Everyone in the world lives in `src/game/content/people.ts`. A character is one
object: an `id`, a `name`, a tile position, a `look`, who may start things, and a
list of `beats` - the things Oscar can do with them.

A `look` is a build (`slim`, `regular`, `stocky`, `round`), a hair style
(`short`, `long`, `bald`, `curly`, `tied`, `parted`), shirt, trousers, skin and
hair colours, and optional glasses, moustache, apron and `old`. Build sets the
shoulders, the head size and the posture, so nobody in the cast is the same
person with a different shirt: Nanu is thin, bald and stooped; Papa is broad with
a moustache; Mamma is round and wears a saree; Ani is small and slight.

**Who starts it** is a property of the character, not a global rule:

| `who` | meaning |
| --- | --- |
| `oscar` | only Oscar can start it, by asking. Leave him alone and nothing happens. |
| `them` | only they start it, when Oscar wanders close. |
| `both` | either side. They start it themselves on a cooldown when he is near, and Oscar can ask any time. |

The same property sits on a beat, so one character can have one beat only Oscar
starts and another they start on their own. Mausi is both: he follows her about
because he cannot help it, and she decides when he gets something to eat.

**Beats** carry the prompt over Oscar, what Oscar says as he asks, what they say
when they start it, Oscar's caption once it is happening, their line, the pose,
how long it lasts and an effect (hearts, sparkles, flash, droplets). A beat can
carry an `again` block: a second stage the player reaches by pressing again while
it is offered. A character with more than one beat rotates through them, so
Mamma's food is its own beat next to her cuddle. A beat can also move the person
instead of Oscar: `theyWalk` takes them a couple of tiles and brings them back,
which is how following Mausi looks - she goes off to do a job, he is under her
feet, she tells him to get out of the way.

The engine knows the beats, not the people: it renders whoever is in the cast,
walks them about, runs their beats and handles who may start what.

**Placeholder.** The cast is complete, so nothing here is a placeholder. The
guard is still in the engine: any character marked `placeholder: true` logs a
warning at startup, and the README rule stands - a placeholder must not ship.

## Changing the world

The engine never decides what is in the world; it only knows how to draw and
simulate it. Everything a player sees lives in `src/game/content/`:

- `layout.ts` — the map size, the six rooms (name, rectangle, floor, rug), the
  house and garden rectangles, the pond, the path polylines, every tree and bush,
  the props, the pillows, the six dig spots, the smells and the landmarks (bed,
  bowl, ball, door). All in tiles.

The rooms are a list, so the house is reordered by reordering that list: the
engine reads the room rectangles and never assumes a shape. Moving a room, a
pillow or a dig spot is one line.
- `items.ts` — the six finds, in HUD order, with the line he says for each.
- `people.ts` — the cast: who is in the world, where they stand, how they look
  and what Oscar does with each of them.
- `text.ts` — titles, prompts, floaters, the ending card.

Swapping the setting is a content edit, not an engine change.
