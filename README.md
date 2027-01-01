# Project Prime website

Next.js App Router and React. Use Node 22.15 or newer. Install with `npm ci`, run `npm run dev`, then visit [localhost:3000](http://localhost:3000). For a production check, run `npm run build` followed by `npm start`. Run `npm run test:prime` for the current game contracts. The other test scripts cover retained legacy modules.

## Game integration

- The public brand is **Project Prime**. Keep the existing product identifier in the signed launcher contract. The Windows preview checks the pinned publisher key and release metadata from the game repo's `Deploy/online/preview-v2-launcher.json` and `Launcher/ReleaseContract.cs`. If the feed fails verification the website disables downloads. Changes to the signing key, feed or archive naming require updating `lib/projectPrimeRelease.ts`. No game executables are stored here.
- `lib/prime.ts` targets the preview service used by the game. It reads health, Play Night and public season, tournament, clan, profile and leaderboard projections. Check `Online/ProjectPrime.Online/SeasonProgressionEndpoints.cs` when those change. Keep private and public data separate.
- Hunter License uses Next server actions and the game's login, logout, progression, history and career endpoints. It uses an HTTPS-only, HTTP-only cookie for at most one hour. It never persists a resume token. Use localhost or HTTPS. Create accounts and manage guest upgrades, and recovery in the client. Website login uses a game device session. Before deploying, check sign-in and sign-out on a dedicated preview account and review the service's per-IP limits behind a shared website host.
- The join page accepts a lobby code in the URL fragment or typed locally. The player chooses whether to open the game. The client handles admission.
- `/maps` is the current arena browser. Its capability data comes from `Docs/native-multiplayer-modes.md`. The game handles .ppearena import. At `/forge`, registered players can browse, download, publish and withdraw editable Forge sources. The game service validates the full geometry. `/maps/archive`, creator sign-in and historic upload URLs retain the older map service and Supabase identity. The legacy documents under `docs/` describe those earlier integrations. They do not describe current game authentication.
- The gold mark, fonts and three menu scenes come from `Art/MenuV2` and `UnityProject/Assets/Game/Client/Resources` in the game workspace. WebP gallery exports come from `Builds/ArenaSurfaces/Native` and `Builds/Showcase`. Font licenses are in `public/fonts`.

## Player tools

- The Armory, match reports, ranked status, clan directory and championship brackets use the current game API. The server sends the game token only to the configured service. Commands go through a fixed list in `lib/commands.ts` and require review. Store prices, roster eligibility, membership and permissions are enforced by the game. Matchmaking and ready checks remain in the client.
- Theatre plays MP4 and WebM, reads local v5 .ppr recordings on the device, and lists private and community replays when the game service enables cloud storage. Cloud previews are limited to 64 MiB. Browser timelines display indexed events and highlights. Portable JSON highlights also show positions. Use the game for 3D playback, full file validation and Director projects.
- Regenerate the 14 static display meshes with `python tools/pack-showcase.py ../projectprimeevolution` using a game art checkout, NumPy and Pillow. The sample clip comes from `rendered/ctf-flag-toss.mp4` in that checkout.

## Release checks

Check the live feed, game service reachability from the deployment region, mobile navigation, setup tabs, arena filtering and public standings before promoting a preview. The production domain is [projectprime.gg](https://projectprime.gg). Pushing the connected production branch can deploy automatically.
