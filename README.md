![Paper Snow](thumbnail.png)

# Paper Snow

First light in Pine Hollow. A little kid, a paper dog and enough fresh snow to wake the whole town.

**[Play Paper Snow locally](./index.html)** · [GitHub Pages destination](https://starknightt.github.io/paper-snow/) (not this build yet)

**35,121 bytes** for the entire game. Open `index.html` in a current browser with WebGL 2 and `DecompressionStream`. It works offline, with no install, CDN or asset requests. The thumbnail, source and reference photos are separate and never load during play.

## Play

| | Desktop | Phone |
|---|---|---|
| Walk | WASD or arrows | Left thumbstick |
| Look around | Drag | Swipe |
| Start rolling, turn toward the goal or add pieces | E, Space or the red button | Red button |
| Throw | Click the snow or press F | Tap the snow or Throw |
| Sound | Music note or M | Music note |

Walk to grow a ball. Push it into the ring, then roll two more back to the same place. Look for the carrot, sticks and hat. Walk up to collect them and bring them to the snowman. No timer, no score.

The first interaction starts the sound. Press H to hide or restore the controls for recording. For a clean opening, append `?cam=hero&hud=0` to the game URL. `?cam=sunrise&hud=0` previews the last shot. To see the end card and its two buttons, restore the controls with H.

## Making the town

Every cut edge, pine, window, dog ear, snowflake and paper fiber comes from JavaScript and shaders. Web Audio generates the crunch, wind and music box. The melody gains parts as the snowman grows. No downloaded fonts, images, models or recordings are used in the game.

The [25 reference photos and their licenses](refs/SOURCES.md) are study material only. See [visual targets](refs/observations.md) and the [critic log](notes.md). The art direction and camera checks follow [world-taste](https://github.com/StarKnightt/world-taste).

The readable source lives in `src/`. To rebuild, run `npm ci` and `npm run build` with Node.js. Terser minifies the code and Zopfli packs it together with the interface. Both are build tools only. The browser unpacks the game in memory.

## Original prompt

```text
use the world-taste skill first.

build a cozy browser game called Paper Snow. full freedom on framework and technique, but ZERO downloaded assets: every model, texture and sound is generated in code. keep it as small as you can and tell me the final total size, because the caption will lead with it.

THE FEELING
the morning after the first snow in a small american town, made entirely of paper. like a handmade papercraft diorama come to life: folded paper houses, cut-paper trees, paper snowflakes drifting down, visible paper fibers, soft folds and slightly uneven hand-cut edges. soft blue-pink winter morning light, warm yellow lit windows, chimney smoke made of curled paper. calm, cute, low-stress. the kind of thing a non-tech person sends to a friend.

THE GAME
- a small paper kid in a red scarf, third-person with a gentle camera slightly above, in a tiny paper town: a few houses with porches, a picket fence, a little hill, pine trees, a frozen pond, a mailbox, a streetlamp.
- walk around and leave footprints in the snow. snow sticks to the kid's boots and scarf.
- roll snowballs that grow as you push them, and stack 3 to build a snowman. add a carrot nose, stick arms and a hat found around town.
- throw snowballs that burst into paper flakes. a paper dog follows you and chases them.
- when the snowman is finished, the town wakes up: windows light up, paper birds fly, the sun comes over the hill and everything glows. that's the ending, with a soft end card.
- controls: WASD + mouse on desktop, joystick + tap on phone. must work perfectly on both.
- sound generated in code: soft crunchy footsteps, quiet wind, a gentle music-box melody that grows as the snowman is built.

REFERENCES
before building, find and save 15-25 real reference photos into refs/: papercraft dioramas, paper cut-out winter scenes, folded paper houses, snowy small-town american streets in morning light. use only freely licensed images and list sources in refs/SOURCES.md.

CRITIC LOOP
after each build round, a separate critic agent plays it on desktop and phone sizes, takes screenshots and compares them side by side with the refs/ photos. it lists what looks fake, flat, cheap or not like real paper. fix the biggest issues first. max 5 critic rounds. log every round in notes.md.

SHIP
- thumbnail.png: the most beautiful frame, with the title "Paper Snow".
- no trailer needed, i'll record gameplay myself.
- github repo StarKnightt/paper-snow with github pages. README: play link, short description and the full prompt. no support or sponsor buttons.
- 60fps on my rtx 4060, smooth on phones.
```
