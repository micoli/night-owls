# Night Owls

*You're not alone in the dark.*

Multiplayer isometric 3D hide-and-seek in the dark, with flashlights, playable in the browser. There is no game server: players connect peer-to-peer with a game code, a link or a QR code.

## How to play

2 to 8 players. One of them starts as the seeker, everyone else hides. A round lasts 180 seconds, in one of 21 mazes.

**Hiders** switch on 3 fuses to open the exit, then escape.

**Seekers** light up a hider for 1.2 s, or stay in contact for 0.5 s to catch them. They can also sabotage the fuses.

The hiders win if at least one of them escapes. Otherwise the seekers win.

### Game modes

Anyone can pick the mode between two rounds.

| Mode | A caught player… | Seekers at the start |
|---|---|---|
| Contagion | becomes a seeker | 1 |
| Prison | is locked in a cell, in the middle of the maze | 1 for up to 4 players, 2 beyond |
| Free for all | restarts elsewhere | none: everyone hunts everyone |
| Armed prey | becomes a seeker | 1 |

In Prison mode, a free hider staying 3 s by the cell, with no seeker around, frees every inmate. Freed hiders cannot be caught for 3 s. The seekers win as soon as no hider is left free.

Free for all has no teams, fuses or exit. Lighting a player for 1.2 s scores 20 points; contact alone does nothing. The caught player restarts far from the others, protected for 3 s. The best score of the round wins when time runs out, and earns 100 points.

Armed prey is Contagion with a flash for the hiders: it blinds every seeker within 4 cells and in sight for 2.5 s. Blinded seekers cannot move, light or catch. A flash costs half the battery, needs 6 s before the next one, and everyone hears it.

### Worth knowing

- Running makes noise that the other team can hear. Walking silently does not, at half speed.
- A flashlight gives you away, and its battery drains. Chargers refill it.
- Once the exit is open, the area around it protects hiders and jams seekers' flashlights.
- A player who joins during a round joins the seekers, except in Free for all.

### Score

Scores add up from one round to the next.

| Action | Points |
|---|---|
| Being on the winning team | 100 |
| Capturing a hider | 20 |
| Freeing the inmates (Prison) | 15 |
| Activating or sabotaging a fuse | 15 |

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | `W` `A` `S` `D` or arrows (`Z` `Q` `S` `D` on AZERTY) | Pad, bottom left |
| Walk silently | `Shift` | Push the pad gently |
| Flashlight | `Space` | Button, bottom right |
| Flash (Armed prey) | `E` | ⚡ button |

With the keyboard, left and right turn the character. With the pad, the character heads where you push.

## Joining a game

Create a game, then select its code at the top left to copy the invite link and show the QR code.

| URL | Result |
|---|---|
| `/game/CODE?join` | Joins the game right away |
| `/game/CODE` | Home screen with the code filled in |

The game runs in the browser of the player who created it: it ends when they leave.

A solo mode lets you play against bots, as a hider or as a seeker.

## Development

Requires Node.js 24 or later.

```bash
npm ci
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build
```

### Testing on a phone

```bash
npm run lan
```

This builds the game and serves it on the local network, on port 4173. Open `https://<your-ip>:4173` and accept the self-signed certificate: browsers only allow peer connections over HTTPS.

### Debug mode

On local addresses only, `?debug=2` to `?debug=4` shows several players side by side in one window.

## Deployment

Every push to `main` runs the tests, builds the game and deploys it to GitHub Pages. In the repository settings, set the Pages source to **GitHub Actions**.

GitHub Pages cannot rewrite URLs, so `/game/CODE` links are served through a copy of `index.html` named `404.html`, with a 404 status.

## Under the hood

TypeScript, [Three.js](https://threejs.org), [React](https://react.dev), [Vite](https://vite.dev), [Vitest](https://vitest.dev) and [Trystero](https://github.com/dmotz/trystero) for the peer-to-peer connection.

| Folder | Content |
|---|---|
| `src/shared` | Game rules, mazes and bots, free of any rendering |
| `src/net` | Host and guest sessions, transports |
| `src/game` | 3D rendering and controls |
| `src/ui` | React interface |
| `src/i18n` | French and English texts |

The host is authoritative and only sends each player what they can see or hear.
