<!-- Troubleshooting: what to do when something goes wrong. A topic comment
     starts each group; under it, one problem per "## " heading, with an id
     comment above it that the page links to (troubleshooting.html#that-id).
     Keep ids stable when the wording changes. Markdown, same as the FAQ. -->

<!-- topic: plugins | Other plugins showing errors when bots join -->

<!-- id: join-errors -->
## ProtocolLib, MTVehicles or another plugin throws an error each time a bot joins

Update to **FightBot 6.5.4**. A bot is a real player with a connection that leads nowhere, and before 6.5.4 that connection didn't look like a player's to plugins that hook every player as they join. ProtocolLib, StaffPlusPlus and MTVehicles threw a `NoSuchElementException` for each bot (MTVehicles turned itself off), and FastLoginPlus threw a `ClassCastException`.

From 6.5.4, a bot's connection has the same named parts a player's has and a normal address, `127.0.0.1`. It has been tested with bots joining and fighting alongside ProtocolLib, MTVehicles, FastLoginPlus, LuckPerms, Vault, WorldGuard, FastAsyncWorldEdit, PacketEvents, GrimAC, EssentialsX, TAB, PlaceholderAPI, Geyser and Floodgate.

<!-- id: luckperms-error -->
## WorldGuard or LuckPerms throws a ServerThreadLookupException when a bot joins

Update to 6.5.4. A bot never goes through a player's login, which is where LuckPerms loads a player's data, so a plugin asking LuckPerms about a bot as it joined (WorldGuard does, through Vault) got an error instead of an answer. From 6.5.4, FightBot loads a bot's LuckPerms data before it joins.

A bot waits up to 2 seconds for it, set by `luckperms.wait-for-data` in FightBot's config. It usually takes a few milliseconds. If the console says *LuckPerms took longer than 2.0 s*, your LuckPerms database is slow to answer: raise the setting until the message stops.

<!-- id: packetevents-kick -->
## The console says PacketEvents tried to kick a bot

That's expected and nothing is wrong. PacketEvents, on its own or inside a plugin like GrimAC, kicks a player whose connection it can't hook, and a bot's connection has nothing for it to hook. FightBot cancels that kick, for bots only, and says so once.

<!-- id: anticheat -->
## An anticheat flags or kicks bots

Anticheats judge players by what their game sends, and bots have no game. FightBot tags bots as NPCs when an anticheat is installed (`anticheat.npc-tag: auto`), which tells most anticheats to leave them alone, and it cancels kicks that are about what a player's game sends, for bots only. `/kick`, bans and ban plugins still remove bots, as they would a player.

Still flagged or kicked? Set `anticheat.npc-tag: true` in `config.yml` and spawn the bots again. The tag is on them before the join event since 6.6.3, so plugins that check players as they join see it. If that plugin doesn't look for the tag, send its author [this page](wiki-for-developers.html): it shows how to tell a bot from a player in one line.

<!-- id: login-plugin -->
## A login plugin like AuthMe holds bots or kicks them

FightBot logs each bot in to AuthMe before it arrives, so it can fight straight away. If you use a different login plugin and it holds or kicks bots, tell us which one on Discord.

<!-- id: other-errors -->
## Another plugin still shows an error when a bot joins

1. Update FightBot. Each version fixes more of these.
2. Run `/fb debug on`, spawn a bot so the error happens, then run `/fb debug off`.
3. Send the error from the console and the newest debug log on Discord or the [Report](report.html) page. Debug logs are in `plugins/FightBot/debug/`, in a folder for each day.

<!-- topic: fighting | Bots that won't spawn or fight -->

<!-- id: cant-spawn -->
## /fb spawn says it couldn't spawn a bot

The message says why after the bot's name.

- **"was kicked" or "removed by the server" the moment it joined:** another plugin is removing bots, usually an anti-bot or login plugin. Bots skip the whitelist, so it isn't that. Check the console for which plugin kicked it.
- **The console said "Bots cannot be created on this server" at startup:** FightBot needs Paper 1.20.5 or newer (or a fork like Purpur), or Spigot or CraftBukkit 26.1 or newer with the FightBot for Spigot build. Folia isn't supported.
- **The wrong build:** Paper and its forks take the ordinary build; Spigot takes the one whose version ends in `-spigot`. FightBot says at startup if you have the wrong one.

<!-- id: sent-to-spawn -->
## Bots vanish a moment after they spawn, but they're in the tab list

Update to **FightBot 6.5.5**. Another plugin sent them to the world's spawn point as they joined: they're standing at the world spawn, and `/fb tp <bot> <your name>` brings one back. Plugins that send new players to spawn see every bot as a new player. Multiverse-Core's `first-spawn-override` does this, and so can lobby and spawn-on-join plugins.

From 6.5.5, a bot sent to the world spawn in the first 3 seconds after it joins stays where you spawned it, and the console names the plugin once if it can. Moves after that, and moves by FightBot's own commands like `/fb tp`, still go through. Bots you spawn at the world spawn aren't affected. `restart.stay-where-spawned-seconds` changes the 3 seconds; `0` turns it off.

<!-- id: no-damage -->
## Bots swing but do no damage

FightBot works out why and says it in chat after a few hits that don't land. The usual reasons:

- **PvP is off.** Set `pvp=true` in `server.properties` and restart, or on newer versions run `/gamerule pvp true` in that world.
- **The player is in creative or spectator mode,** or a plugin has made them invulnerable (god mode).
- **They're on the same scoreboard team** with friendly fire off.
- **They haven't logged in to AuthMe yet.**

A player who has just joined or respawned can't be hurt for a few seconds. That's the game, and it's the same for bots.

<!-- id: no-pvp-region -->
## Bots stop at the edge of a region and wait

With WorldGuard or PvPManager and `combat.avoid-no-pvp: true`, a bot in a fight doesn't follow anyone into a region with PvP off. It waits at the edge until they come out, and it leaves alone a player PvPManager protects. Set it to `false` and bots go anywhere their target goes.

<!-- id: wont-fight-back -->
## A bot doesn't fight back when hit

It fights back when `combat.fight-back.players` is on, which it is by default. Each bot also has its own switch in its settings menu. It never goes after a player in creative or spectator mode. Bots that are on a job react their own way: a patrol keeps to its route's targets, a bot joining the server by itself follows `joining.when-attacked`, and a bot acting out a recording stays on its marks unless `recording.fight-back` is on.

<!-- topic: lag | Lag and performance -->

<!-- id: freeze-on-spawn -->
## The server freezes for a moment each time a bot spawns

Every bot is a real player, so every plugin that does something when a player joins does it for each bot too. If one is slow, the server waits for it each time.

- After a big spawn, the console names the plugins that run code when a player joins, and how long each bot took.
- `/fb debug on` names the plugin behind every freeze in the debug log, and the console says it once.
- If the same freeze happens when a real player joins with no bots, the plugin is slow for everyone: update it, ask its author, or turn it off while you film.

<!-- id: many-bots -->
## The server lags with a lot of bots

Bots move, path and fight like players, so a few hundred of them is real work for a server. FightBot keeps them as light as it can, and these settings under `performance:` help most:

- `view-distance` and `simulation-distance`: how much of the world each bot keeps loaded and running. The defaults, 4 and 3, are already low.
- `rest-when-idle`: a bot with nothing to do is checked twice a second instead of twenty times.
- `unseen-roamers-rest`: roaming bots no player can see stand still until someone comes near.
- `quiet-steps`: only bots near a player make footstep sounds.
- `locator-bar: false` keeps bots off the locator bar, which costs a lot with many players.
- `mob-spawning: false` stops mobs spawning around bots.

Spawn a few at a time and watch your TPS. One command spawns up to 200, a few each tick, and `/fb stop` ends a spawn that's still going.

<!-- id: client-lag -->
## The server is fine, but players' games lag near a big crowd of bots

That's the player's own game having to draw every bot near them. Set `performance.max-visible-bots` to, say, 150: each player is then sent only the 150 bots nearest them, and the rest as they come closer. The other bots still fight and march as normal.

<!-- topic: skins | Skins, names and the tab list -->

<!-- id: steve-skins -->
## Bots are all Steve and Alex

Check `identity.skin-source` in the config. With `none` every bot is Steve or Alex. The default, `random`, gives bots one of about a thousand built-in skins straight away, plus skins of names FightBot finds by itself. `/fb skins` shows how many it has.

<!-- id: skin-rate-limit -->
## The console says Mojang asked FightBot to slow down

That's normal with a lot of names. Mojang only answers so many skin lookups at a time, so FightBot waits and carries on by itself. The same goes for signing your own skin images: they're signed a few at a time, and a free key from mineskin.org in `identity.skin-api-key` makes it faster.

<!-- id: own-skin -->
## A bot named after a real player doesn't wear their skin

A name you type, like `/fb spawn Dream`, wears that account's skin, whatever `skin-source` says (except `none`). The first time, FightBot asks Mojang. If Mojang takes more than about 4 seconds to answer, the bot spawns with a usual skin instead: spawn it again in a moment. Once FightBot has a name's skin, it keeps it.

<!-- id: names-taken -->
## Bots won't take the name of someone who has played here

That's `identity.protect-real-names`. Bots have their own UUIDs, so they can never touch a real player's data either way, but by default they don't take the name of anyone who has played on your server. Turn it off to let bots use any name. If a real player joins while a bot has their name, the bot steps aside.

<!-- id: tab-list -->
## Bots show in the tab list

Bots are real players, so the server lists them like anyone else, each with its own believable ping. With `performance.max-visible-bots` set, a player's tab list only shows the bots they're sent.

<!-- topic: extensions | Extensions and the editors -->

<!-- id: extension-refused -->
## The console says an extension was refused

FightBot checks every class in an extension's jar before any of it runs. It refuses a jar that could reach the internet, read or write files, change FightBot's config, skins or models, or touch other plugins or the server, and the console names each class and what it used. Nothing in a refused jar runs, so your server is safe.

If the extension is one you trust, ask whoever made it for a version that doesn't use those things. If you made it, take that part out and build it again: [Making an extension](wiki-making-an-extension.html#when-a-jar-is-refused) shows what an extension can use. `/fb extensions info <id>` shows the reasons again.

<!-- id: extension-command -->
## An extension's command says "You need fightbot.extension..."

Each extension's commands need `fightbot.extension.<id>`, where the id is the one `/fb extensions` lists, or `fightbot.extensions` for every extension. Ops have both. Give the permission with your permissions plugin, LuckPerms for example.

<!-- id: extension-off -->
## An extension turned itself off

FightBot turns an extension off if it has 20 errors in a minute, so a broken one can't flood your console or slow the server. The console has the first errors. `/fb extensions on <id>` turns it back on. If it keeps happening, send those errors to whoever made it.

<!-- id: editor-locked -->
## A tab is missing from the web editor, or a setting can't be changed

The server's owner can turn off parts of the web editor in `config.yml`: `web.tabs.<tab>: false` hides a tab, and `web.settings.<group>: false` shows a group of settings without letting it be changed. The in-game screens have the same under `in-game-editor`. Some settings can only ever be changed in `config.yml`, whoever you are: who may use the editors, extensions, the AI key and where AI requests go, and the network link. They show as "only in config.yml".
