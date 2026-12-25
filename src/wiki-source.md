# FightBot Wiki

FightBot adds PvP bots to your Paper or Spigot server. Each bot is a real server-side player: it has a real hitbox, real physics and a spot in the tab list, and every other plugin sees it as a player. Bots fight with swords, axes, shields, totems, pearls, cobwebs, water buckets, potions, bows, TNT minecarts and end crystals. They can also walk routes, patrol an area and fight in teams.

> **New here? In game, type `/fb guide`.** It walks you through everything below, one short step at a time.

## Requirements

| FightBot build | Minecraft | Needs |
|---|---|---|
| FightBot (the Paper build), newer than 3.17.1 | 1.20.5 and up | Paper, or a fork like Purpur. Nothing else. |
| FightBot for Spigot (`-spigot` versions, 6.0.9 and up) | 26.1 and up | Spigot or CraftBukkit. Nothing else. |
| 3.17.1 and older | 1.16 and up | LibsDisguises |

Both builds come out together, with the same features, commands and config. They're published on the same Modrinth page: the Spigot build's versions end in `-spigot`. Each release is tested on every supported version.

Optional: **Simple Voice Chat**, for bots that talk (5.17.2 and up) and answer you with AI (6.0.0). See [Voice lines](#voice-lines-simple-voice-chat) and [AI voice chat](#ai-voice-chat).

Optional: **Emotecraft** and **Customizable Player Models**, for emotes and models on bots (6.0.0). See [Emotes and player models](#emotes-and-player-models).

Optional: a **Velocity or BungeeCord proxy** (5.18.0 and up). The Paper build's jar goes on the proxy too. See [Networks](#networks-velocity-and-bungeecord).

Folia isn't supported, and Spigot or CraftBukkit older than 26.1 can't host bots (their internal names are scrambled). The Paper build on a Spigot server says to use FightBot for Spigot instead. Whatever the reason, FightBot says so in the console at startup instead of half-working. If your server is older than 1.20.5, use 3.17.1 with LibsDisguises.

## Quick start

1. Put the jar in `plugins/` and start the server.
2. In game, type `/fb spawn`. A bot appears where you're standing.
3. Hit it. It fights back. Or send it after someone with `/fb fight <bot> <player>`.
4. Right-click it in creative mode to give it armour and a weapon.
5. `/fb stop` calls every bot off, and `/fb remove <bot>` gets rid of one.

Every command works as `/fightbot` or `/fb`. The permission is `fightbot.use`, which only OPs have by default.

Rather click than type? `/fb web` gives you a link to change FightBot from your browser. See [The web editor](#the-web-editor).

### Help inside the game

| Command | What it shows |
|---|---|
| `/fb guide` | A short walkthrough. Pick a page: `start`, `gear`, `fights`, `groups`, `army`, `routes`, `film`, `skins`, `names`, `voice`, `ai`, `web`, `network`, `which`, `lag` or `problems`. |
| `/fb skins` | Where your skins stand right now, and how to set them up. |
| `/fb help` | Commands by topic: the basics, moving bots, filming, gear, groups, boats, allies, routes, voice, and the server. Each says what it does, with an example. Click one in game to put it in your chat box. `/fb help <command>` explains one (`/fb help fight`), and `/fb help all` lists every command. |
| `/fb quick` | Your [quick actions](#quick-actions): commands you've saved, one click each. |

A command typed wrong shows how it's written and says which `/fb help` explains it (6.4.5). **6.5.3:** a mistyped word gets a "did you mean", and a click runs it: `/fb spwan 5` offers `/fb spawn 5`, `/fb remove --al` offers `/fb remove --all`, `/fb spawn 3 --difficulty hrad` offers `--difficulty hard`, and `/fb debug of` offers `on` or `off`. It works for the first word, any `--` word, levels, and the words after `debug`, `ai`, `quick`, `formation`, `help` and `guide`. With nothing close, you get the commands as before.

`/fb start` jumps straight to the getting-started page. On a brand-new server, anyone who can use FightBot gets a one-time "type /fb guide" message when they join, until the first bot is spawned.

## Which one should I use?

Several commands do nearly the same job. This is how to choose between them.

### Getting bots into the game

| Use | Best when | Not the one when |
|---|---|---|
| `/fb spawn` | You want bots now. Names and skins are picked for you. | They should arrive ready to fight: a new bot carries nothing and hits with its fists. |
| `/fb save <slot\|ready-made>` | Every bot should arrive geared and set up the same way: an army, an arena's fighters. `/fb save mace --random 10` needs nothing set up first. | You want to change bots that are already in the game. That's a kit. |
| `/fb edit clone` | You've set one bot up by hand and want more of exactly that, right now. | You'll want them again tomorrow. A clone needs the bot to copy; a save doesn't. |
| `/fb scene load` | You're filming, and want the same bots back in the same places between takes. | You want new bots. A scene only brings back the bots it saved. |
| `/fb join` | Bots should turn up by themselves like players, at spawn, and go after someone. | You want to choose where each one stands and what it does. |

### Gear: a kit, a save or a ready-made loadout

| Use | What it keeps | Best when |
|---|---|---|
| A **kit** (`/fb saveload`, then `/fb kit`) | Gear and potion effects. | Re-gearing bots you already have: a new round, or the same army with maces instead of swords. Each bot keeps its own settings. |
| A **save** (`/fb savegear`, then `/fb save`) | Gear, potion effects **and the settings you changed** on that bot. | Spawning new bots that should also behave a certain way: pearls off, hardcore on, bridging on. |
| A **ready-made loadout** (`mace`, `crystal`, `cart`...) | A full set of top gear. Works as a kit and as a save. | Trying something out, or when the best gear is what you want. They can't be changed, so for weaker or themed bots make your own. |
| **Right-click in creative** | Nothing. It's that one bot's inventory. | Putting a loadout together by hand, to store as a kit or a save afterwards. |

In short: **a kit changes the gear on bots you have. A save spawns new bots, gear and settings together.**

The names are easy to mix up, so: `saveload` stores a **kit** and `savegear` stores a **save**. `kit` (or `load`) gives a kit to a bot, and `save` spawns a bot from a save. `/fb kits` shows both in one screen if you'd rather click.

### Starting a fight

| Use | Best when | Keep in mind |
|---|---|---|
| Hitting a bot | Practice. It fights back against whoever hit it. | Only in survival or adventure. Bots leave players in creative alone. |
| `/fb fight` | You know exactly who should be attacked: `/fb fight --all Nolan`, `/fb fight Bot1 --bot Bot2`, `/fb fight --group red --group blue`. | Every bot goes after whoever you name, so a crowd mobs them. |
| `/fb groupfight <group> <group>` | Two sides. Each bot takes one opponent, then the next, so it looks like a battle and not a mob. `/fb fight --group <group> --group <group>` is the same command. | Both sides have to be in groups first. |
| `/fb allyfight <ally> <ally\|group>` | The same, when a side is several groups: an [ally](#allies) against another ally or a group (6.4.13). | Groups in one ally never fight each other. |
| `/fb charge` | An army in a formation should attack whoever is near, without you naming anyone. | It goes for everyone in range except you, the player it followed and the other bots charging. Add `players` or `bots` to narrow it. |
| `/fb protect` | Bots should only fight someone who hurts a certain player. | They never start a fight themselves. |
| `/fb hunt` | Bots should track a player down, from anywhere in the world, like a player with the locator bar. | They only know which way, not where. Someone crouching or invisible can't be tracked. |
| A patrol (`/fb patrollingstart`) | Guards for a place. They walk a route, attack only that route's targets, and go back to the route afterwards. | A route and its targets have to be set first. |

### Following a player

| Use | Best when | Keep in mind |
|---|---|---|
| `/fb march` | An army walking behind someone. Nothing to choose, and a crowd widens by itself. With `here` the rows hold the spot you stand on instead, which is the one for filming. | It's always rows. `/fb formation` shows how they line up, and sets how wide or how long. |
| `/fb surround` | A ring round a player, everyone looking in: a boss fight, a capture, a crowd round a speaker. `here`: a ring round a spot. | The ring grows with the number of bots. |
| `/fb protect` | Bodyguards. They keep close like marchers, watch the road, and go after anyone who hurts the player. | For a parade, use `march`. Bodyguards leave their places to chase whoever lands the first hit. |

In all four, a bot that's hit fights back and then takes its place again, and none of them fight back against the player they follow.

### Moving bots about

| Use | Best when | Keep in mind |
|---|---|---|
| `/fb tp` | Putting bots somewhere at once, while you set things up. | They don't walk there, so it's not for a shot. |
| `/fb rtp` | Scattering bots round a world, each in its own random safe spot. | You don't choose where they go. |
| `/fb roamingfree` | Making a place look lived in. Nothing to set up: bots stroll about near where they are. | You don't choose where they go. |
| `/fb roamingstart <bot> <route>` | Bots should walk a path you choose: guards on a wall, a street through a town. They find their own way from point to point. | You set the points first. `/fb roamingpointtool` is the quick way. |
| `/fb patrollingstart <bot> <route>` | The same walk, and they attack the route's targets when they see them. | |
| `/fb march <bots> --route <route>` | An army marching a route in rows, for a parade or a shot, with nobody leading (6.4.7). | They keep to rows: for bots each going their own way, roam. |
| `/fb walk <bots> <point>` | Bots walking somewhere and standing about there, like survivors gathering after a fight (6.4.8). | Make the point first, with `/fb point <name>`. |
| `/fb march <bots> --point <point>` | An army marching in rows to a place, then holding there (6.4.8). | |
| The Player Cannon (`/fb cannon`) | Bots arriving round you by ender pearl, for a shot (6.4.8). | The pearls fall from above you (6.4.10), so it looks best with open sky. Under a low roof the bots just appear. |
| `/fb record` and `/fb replay` | A shot for a video. The bot does exactly what you did, looking about, crouching and swinging included, the same on every take. | It copies you; it doesn't find its own way. A block that wasn't there when you recorded stops it. |
| `/fb action <bot> walk` | A simple move in a script or a command block: forward for 3 seconds. | Nothing is automatic. It walks into walls and off ledges. |

### Where a bot looks

| Use | Best when |
|---|---|
| `/fb look <bot> <player>` | It should keep watching someone as they move. |
| `/fb look <bot> north` (or a yaw, or `same`) | It should face one way and hold it. The one for lining up a shot. |
| `/fb look <bot> <x> <y> <z>` | Everyone should look at one spot, like a stage or a door. |
| `/fb action <bot> turn left` | A turn from where it faces now, when the exact direction doesn't matter. |
| `left` or `right` on a march or formation | Heads turned while they walk, like a parade. |

**On its way to someone it can't see** (round a wall, behind a hill), a bot looks the way it's walking, not at them through the wall, and turns round quickly when it heads back the way it came (6.6.2, `head-movement.look-where-going`). Someone it can see, it keeps watching, unless the way it's running is so far round that a player couldn't sprint it looking at them.

Outside a fight a bot turns its head at a person's pace, so a group turning a corner or a bot told to look somewhere doesn't snap round in one frame (6.4.6). A bot with nothing to do also **glances about** now and then: off to one side, or at someone close by, for a second or two, then back the way it was placed. A bot walking with `/fb action walk` keeps its eyes ahead and walks straight, and one turned with `/fb action turn` or teleported facing a new way glances out from that new way. Bots in a formation, or told where to look with `/fb look`, stay still. `head-movement.idle-glance: false` keeps every bot still.

### Stopping and removing

| Use | What happens |
|---|---|
| `/fb stop` | Bots stay, and stop whatever they're doing. When in doubt, this one. |
| `/fb stop --group <group>` (or `/fb groupstop <group>`) | The same, for one group. `groupstop` takes two groups, to end both sides of a fight. |
| `/fb march <…> --stop`, `/fb roamingstop`, `/fb patrollingstop`, `/fb look <…> --stop` | Only that one job ends. A bot doing something else isn't touched. |
| `/fb remove` (or `/kick`) | The bot leaves the game. |
| `/ban` | It leaves, and that name can't be spawned again until `/pardon`. |
| `/fb scene remove` | Takes a scene's bots out but keeps the scene, to load again. |
| `idle-despawn.enabled: true` in `config.yml` | Bots with nothing to do leave by themselves after a while (6.6.1). See [Idle bots leave](#idle-bots-leave). |

### One bot, a group or everyone

Nearly every order takes a bot's name, `--all`, `--free` (every bot that isn't in a group, 6.4.8), `--group <group>`, or `--ally <ally>` (6.4.13: every group in an ally, each doing it on its own). Make groups as soon as you have two sides, or want to order part of an army about. A group is a team too: its bots don't fight back against each other, or against players in it. Groups on the same side go in an [ally](#allies).

**Only the bots near you (6.4.10):** add `--distance <blocks>` to any of those, or use it on its own for every bot that close. `/fb stop --distance 20` stops every bot within 20 blocks of you; `/fb fight --group red --distance 30 Steve` sends only the bots of red within 30 blocks. It counts from wherever the command was run: you, a command block, or `/execute as`.

**In the game's own commands**, `@b` picks bots the way `@a` picks players: `/tp @b ~ ~ ~`, `/effect give @b[distance=..20] speed`. See [@b: bots in any command](#b-bots-in-any-command).

### Every bot, or just one

| Change it in | It changes | Best when |
|---|---|---|
| `config.yml`, then `/fb reload` | Every bot. | You have the server's files open anyway. |
| `/fb settings` | The same settings as the config, as screens in the game, each one explained (`/fb configure` opens them too). **Every bot's switches** has the switches from a bot's own menu, for every bot at once, and **Update every bot's skin**. | You're in the game and want to change something now. |
| `/fb web` | The same settings as the config, in your browser, each one explained. | Your host makes files awkward to reach, or you'd rather type than click. |
| `/fb settings <bot>` | One bot's switches. They beat the config for that bot. | One bot should be different: a boss with pearls, a dummy that doesn't fight back. Its switches are lost when it dies or the server restarts, unless you store it as a save. |

### Skins and names

| `identity.skin-source` | Best when |
|---|---|
| `random` (the default) | Bots should look like a real server's players, with nothing to set up. |
| `folder` | You have your own skins: a themed army, the cast of a video. Each image is signed once, a few seconds an image. |
| `mojang` | You want the skins of certain real accounts. |
| `none` | Plain Steve and Alex are fine. Nothing is downloaded, by the server or by players' games. |

Teams that should look alike, such as red and blue, can each have skins of their own: see [Group skins](#group-skins).

For names (`identity.name-source`): `random` reads as real players, `file` is for a cast you've named yourself, and `numbers` is for bots that should read as a unit, like `Guard01` and `Guard02`.

### Voice lines or AI voice chat

Both need Simple Voice Chat. **Voice lines** are sound files a bot plays: you decide exactly what's said, and it costs nothing. **AI voice chat** has a bot answer what a player says to it, in a word or two: it needs a key from an AI company, and what players say to a bot goes to that company.

### A recording or a scene

A **recording** is what one player did, for bots to act out. A **scene** is where a set of bots stand and how each one is set up. They go together: save a scene while its bots are replaying, and `/fb scene load` brings them back and starts them again.

## Spawning and managing bots

| Command | What it does |
|---|---|
| `/fb spawn` | One bot with a random name, exactly where you stand, facing the way you face. Spawn them one at a time to line them up on a ledge (6.4.5: before, each new bot moved a block or two away from bots already there; `orders.spawn-apart: true` brings that back). |
| `/fb spawn --amount <count>` | Up to 200 bots with random names, spread out a little. A plain number works too: `/fb spawn 10` (6.5.2: Tab offers only the `--` words, and `--amount` for how many). A big batch arrives over a few seconds, a few bots each tick, so the server keeps up. Run it again and the next batch lands in the same spots; with `orders.spawn-apart: true` it spreads out round the first instead. |
| `/fb spawn --name <name>` | One bot with the name you give it. A real account's name wears that account's skin: see [A name you type](#a-name-you-type). Press Tab after `--name` for a few ideas. `/fb spawn <name>` is the short way, and scripts can keep using it. |
| `/fb spawn --random [count]` | The long way of writing `/fb spawn <count>`. With no number, one bot. |
| `/fb spawn [--amount <count>\|--name <name>] --location <x> <y> <z> [world] [yaw pitch]` | Spawns them somewhere else. See [Spawning somewhere else](#spawning-somewhere-else). |
| `/fb spawn [--amount <count>\|--name <name>] --group <group>` | Spawns them straight into a group, wearing the group's skins if it has any. See [Group skins](#group-skins) (6.4.14). |
| `/fb spawn [--amount <count>\|--name <name>] --difficulty <1-3>` | Spawns them on a difficulty level: 1 easy, 2 medium, 3 hard (`easy`, `medium` and `hard` work too). See [Difficulty levels](#difficulty-levels) (6.5.0). |
| `/fb list` | Every bot's head. Click one to open its menu. |
| `/fb remove <bot\|--all\|--group <group>>` | Removes bots: one, all of them, or everyone in a group (the group itself stays). `/kick` and `/ban` work too (see [Kicks and bans](#kicks-and-bans)). |
| `/fb remove --dead` | Removes only the bots that died and are spectating (see [Hardcore](#hardcore-dead-bots-stay-as-spectators)). |
| `/fb edit clone <bot> --name <name>` | Copies a bot, gear and settings included. |
| `/fb edit clone <bot> --random [count]` | Up to 200 copies at once, with random names. |
| `/fb edit change <bot> <--name <name>\|--random>` | Renames a bot. |
| `/fb tp <bot\|--all\|--group <group>> <player\|--bot <bot>\|x y z>` | Teleports bots. Sent to a player (or another bot), they face the way that player faces. Sent to x y z, they face south. |
| `/fb rtp <bot\|--all\|--group <group>> [world] [radius]` | Sends each bot to its own random safe spot: on top of the ground, never into water, lava, cactus or fire, within `rtp.radius` (1000) blocks of the world's spawn and inside its border. In the Nether it's under the roof; in the End, on end stone. No world: the one each bot is in. |
| `/fb look <bot\|--all\|--group <group>> <player\|--bot <bot>>` | Bots watch someone until you say `--stop`, or until that player leaves or dies. |
| `/fb look <…> <yaw> [pitch]` | Bots face the way you give, in degrees. See [Facing a direction](#facing-a-direction). |
| `/fb look <…> <north\|south\|east\|west\|up\|down\|same>` | Bots face a compass direction, or `same`: the way you're facing. |
| `/fb look <…> <x> <y> <z>` | Bots look at a spot. |
| `/fb look <…> --stop` | Ends it. `/fb stop` does too. |
| `/fb action <bot\|--all\|--group <group>> <action>` | The bot does what a player does with their keys and mouse. See [Actions](#actions). |

The `--` words go in any order, `--location` included (6.5.2): `/fb spawn --difficulty 3 --amount 10 --group red --location ~ ~ ~5`. `/fb save` takes them all too.

**Tab shows each step.** After `/fb spawn` it offers only the `--` words: `--amount`, `--name`, `--difficulty`, `--group` and `--location` (6.5.2). After each one it offers what goes there: a few counts, name ideas, the levels, your groups, or the spot you're looking at. A plain number isn't offered but still works (`/fb spawn 100`). `/fb save <slot>` takes the same words.

**Each word once (6.5.4).** A second `--difficulty`, `--amount`, `--name`, `--group` or `--location` in one command is refused with a message, instead of the last one quietly winning. For bots set up two ways, run `/fb spawn` once for each. Tab doesn't offer a word you've used, nor a player, bot or group you've already typed.

**A player or a bot? (6.4.4)** Wherever a command can take either, a plain name is a player and a bot goes after `--bot`, the way `/fb fight` has always worked: `/fb look Bob Nolan` watches the player Nolan, and `/fb look Bob --bot Guard1` watches the bot Guard1. It's the same for `/fb tp`, `/fb march`, `/fb surround`, `/fb protect` and a route's targets. Tab only offers players as plain names, and `--bot` (then the bots) after them; `orders.bots-in-player-names: true` brings the bots back. Groups are the other way round, since a group is mostly bots: `/fb groupadd red Bob` adds the bot Bob, and `/fb groupadd red --player Steve` adds the player Steve. The older ways still work, so command blocks and scripts don't need changing.

**Nicknames (6.4.5).** A player can be named by their nickname too (EssentialsX `/nick` and other nick plugins): `/fb fight Bob Nolan` works while Nolan is nicked, and so does every other command that takes a player. A real name always comes first, and a nickname two players share isn't used. Tab offers nicknames as well. Nicks that change the player's own name, the way Scripted Solutions' nicks do, work too (6.4.8). Before, the server still knew the player by their old name, so the nick found nobody.

A bot never takes a name that belongs to someone else:

- nobody who has played on your server (unless `identity.protect-real-names` is off)
- no AuthMe or nLogin account
- no banned name

Player data is safe either way, because bots have IDs of their own. If a real player joins using a bot's name, the bot steps aside.

### Actions

`/fb action <bot|--all|--group <group>> <action>` makes bots do one thing a player does:

| Action | What it does |
|---|---|
| `jump` | Jumps. |
| `crouch` | Crouches. Again to stand up. |
| `left-click` | A swing, hitting whatever it's looking at in reach. |
| `right-click` | Uses the block it's looking at (a door, button, lever or chest), or else the item in its hand: a pearl or snowball thrown, food eaten, a bow drawn and shot, a shield raised. |
| `walk [forward\|back\|left\|right] [seconds]` | Walks that way, relative to where it faces (forward if you don't say), until `stop`, or for that many seconds. |
| `sprint [seconds]` | Sprints forward. Sprinting only goes forward, as for a player; other directions walk. |
| `stop` | Stops walking or sprinting, and anything it's doing over and over. |
| `turn <left\|right\|around\|degrees>` | Turns it. Positive degrees turn right. In a boat, it steers the boat round. |
| `boat [seconds]` | In a boat (6.4.13): paddles straight ahead, until `stop` or for that many seconds. `turn` steers it. See [Boats](#boats). |

**Over and over (6.4.8):** add `repeat` on the end of `jump`, `crouch`, `left-click` or `right-click` and the bot keeps doing it: `/fb action Bob jump repeat` jumps every time it lands. Run the same command again to stop it, or `/fb action Bob stop`, or `/fb stop`. Each bot goes at a player's pace, never quite even, and a crowd doesn't jump as one. With `actions.repeat: true` in the config, those four always repeat, and `once` on the end does just one.

Walking and sprinting work like holding a key down: **nothing is automatic**. The bot doesn't step up blocks, stop at edges or go round anything. It bumps into walls and walks off ledges like a player would. Make it jump with `/fb action <bot> jump` while it moves, and a sprint plus a jump is a sprint-jump. Crouched, it crouch-walks; drawing a bow or eating slows it, like you. Speeds match a player's: about 4.3 blocks a second walking, 5.6 sprinting. `/fb look` or `turn` points it first, and `/fb stop` ends it.

### Facing a direction

`/fb look` points bots exactly where you want them, which makes lining up a shot for a video or a screenshot much easier.

| You type | They do |
|---|---|
| `/fb look Bob 90` | Face yaw 90 (west), looking level. |
| `/fb look Bob 90 -20` | Face yaw 90 and look 20 degrees up. |
| `/fb look --all north` | Face north. Also `south`, `east`, `west`, `north-east` and so on, `up` and `down`. |
| `/fb look --group army same` | Face the same way you're facing right now. |
| `/fb look Bob 100 64 -20` | Look at the spot x 100, y 64, z -20. `~` works for players: `~ ~ ~5`. |
| `/fb look Bob Nolan` | Watch a player. |
| `/fb look Bob --bot Guard1` | Watch another bot. |

- **The numbers are the ones F3 shows.** Yaw: `0` south, `90` west, `180` north, `-90` east. Pitch: `-90` straight up, `0` level, `90` straight down.
- A bot keeps looking where it was told until `--stop`, whatever else it's doing: standing, roaming, marching. In a fight it looks at who it's fighting, then looks back.
- To turn a bot a little from where it is now, there's also `/fb action <bot> turn <left|right|around|degrees>`.

### Marching and surrounding

| Command | What it does |
|---|---|
| `/fb march <bot\|--all\|--group <group>> [player] [player\|straight\|left\|right]` | Bots march in rows behind you, or the player you name. Add `straight` to look straight ahead, or `left` or `right` for "eyes left" or "eyes right". |
| `/fb march <bot\|--all\|--group <group>> here` | Rows where you stand, facing the way you face, held there. See [Holding a spot](#holding-a-spot). |
| `/fb march <bot\|--all\|--group <group>> --route <route> [stop\|loop\|back]` | Rows marching a route, point to point, with nobody leading (6.4.7). See [Marching a route](#marching-a-route). |
| `/fb march <bot\|--all\|--group <group>> --point <point>` | Rows marching to a point, then holding there (6.4.8). See [Points](#points-walking-and-marching-somewhere). |
| `/fb surround <bot\|--all\|--group <group>> [player\|here]` | Bots stand in a ring round you, the player you name, or (`here`) the spot you stand on. |
| `/fb formation` | A screen showing how a march lines up, with heads, where you set how wide or how long it is, or pick a shape drawn in the web editor. See [The formation screen](#the-formation-screen). |
| `/fb formation width <1-64>` | How many bots across each row (3 at first). Saved in the config; marches already going change at once. |
| `/fb formation length <0-64>` | Or how many rows long: the march is then as wide as it needs to be. `0` goes back to the width. |
| `/fb formation widen <on\|off>` | Whether a crowd marches wider (see below). |
| `/fb march <…> --stop` / `/fb surround <…> --stop` | Ends it. `/fb stop` does too. |
| `… spacing <blocks>` | On the end of a march or surround: how many blocks of gap between bots, 0 to 16. `/fb march --all spacing 2`. |
| `/fb charge <bot\|--all\|--group <group>> [radius] [players\|bots\|everyone]` | The bots leave their formation and attack everyone near them. See [Charge](#charge). |
| `/fb protect <bot\|--all\|--group <group>> [player] [behind\|front\|side]` | Bodyguards: bots keep close to you, or the player you name, and go after anyone who hurts them. See below. |

March, surround or protect? See [Following a player](#following-a-player).

**Marching:** behind you, the way you're walking, there's a gap (1 block), then the first row: one bot in the middle, one to its left and one to its right, shoulder to shoulder (`/fb formation width 5` makes it 5). The next row is straight behind it, and so on, so 7 bots make two full rows and one in the middle of a third. In a straight line the rows stay tight; when you turn, they swing round to their new places. Sprinting, the back rows trail a little (a bot can't go faster than you) and close up when you stop.

**Where they look:** marching bots look at you. Add `straight` and they look straight ahead, the way they're marching (6.4.8: `straight` used to mean at you). Add `left` or `right` and they turn their heads that way and a little up, like a parade's "eyes left", while they march straight on behind you: `/fb march --all Nolan left`. With no player named, you lead: `/fb march --all right`. `formation.march.look` (`player`, `straight`, `left` or `right`) sets what they do when you don't say. Bots in a ring always look at you.

**A big march:** a crowd marches wider, so it doesn't trail off behind you in a long thin line. Once the rows would be more than twice as deep as they're wide, they widen to keep it at that: 50 bots march 5 across, 200 march 10 across, 1000 march 23 across and 44 deep. `formation.march.widen: false` keeps every march `width` across, however long that makes it.

**A set length:** `/fb formation length 4` makes every march 4 rows long, as wide as it needs to be for its bots: 20 bots march 5 across, 40 march 10 across. Width and widening don't apply while a length is set. `/fb formation length 0`, or setting a width, goes back to the width.

#### The formation screen

`/fb formation` opens a screen that shows **how a march lines up**. Your head is at the top, walking up the screen, and the heads below stand where marching bots would: the front row first, the middle of each row first, then out to the left and right. Your spawned bots' own heads are used first, and plain heads fill in the rest.

- **How many across:** click the sign and type a number (1 to 64) on it. The heads move to match.
- **How many rows:** click the other sign and type how many rows long the march should be. It's then as wide as it needs to be. `0` goes back to the width.
- **Wider for crowds:** the switch for `formation.march.widen`.
- **Layout (6.4.10):** switches between plain rows and each shape you've drawn in the web editor. Click for the next one, right-click to go back. The heads show the shape. Width, length and widening don't apply while a shape is in use, and typing a width or a length goes back to plain rows.
- **Bots in this picture:** left-click for one more, right-click for one fewer, shift for ten at a time. It only changes the picture, so you can see how 50 or 500 bots would line up. It starts at the number of bots you have.
- **Back to the default:** 3 across, wider for crowds, no set length.

The middle 9 columns and the first 4 rows fit on the screen; the info item says how wide and deep the whole march is. Everything is saved in `config.yml` the moment you set it, and marches already going change at once. On 1.21.7 and newer you type the number in a dialog box. On older versions a sign goes up just over your head while you type, nobody else sees it, and the block goes back as it was afterwards; if there's no room for it, step somewhere with open space above you.

#### Shapes you draw (6.4.10)

Any shape you like, drawn in your browser: `/fb web`, then the **Formations** tab.

- **You're at the top of the grid**, walking up the screen. Every square below is a spot a bot can stand on.
- **Drag the bot from the tray onto a square** to add one. Drag bots about to move them, and drag one back to the tray to take it out. Clicking a square adds a bot or takes one out too, and the keyboard works the same way.
- **Bots stay together:** each one touches another (side by side or corner to corner) or has **one empty square** between them (6.4.11; before, they had to touch). The squares a bot could go on light up while you drag. The grid always keeps two empty squares round every edge, so a shape can grow any way, gaps and all.
- **The gaps:** each shape has its own gap between rows and between bots in a row (0 to 8 blocks), or uses `formation.march.row-gap` and `side-gap`. The squares on screen move apart to match.
- **Start again from** rows, a wedge, a square, a line, a column or a diamond, then change it.
- Give it a name and **Save**. **Use for marches** puts it in use (or back to plain rows). Save as many as you like.

Bots fill a shape front row first, the middle of each row first, the same order as plain rows. Fewer bots than spots fill it from the front; more bots than spots form rows behind it, as wide as its widest row. A march given its own width (`/fb march … width 5`) still uses plain rows. Shapes are kept in `plugins/FightBot/layouts.yml`, and `formation.march.layout` names the one in use.

**If you fly or jump:** the rows stay on the ground under you and follow from there.

**Surrounding:** an evenly spaced ring round you that follows you. With the radius left at `0`, the ring grows with the number of bots: 7 bots make a 2-block ring, 20 about 3 blocks.

- Bots get to their places the way they walk anywhere else: round trees and walls, up and down steps. Two bots squeezing through the same gap take turns. A place that falls inside a tree or a wall is swapped for a spot behind you.
- **Bots always walk to their place (6.4.8)**, however far behind they've fallen: on a laggy server, half a march used to teleport to a leader who'd got ahead. One whose place is in another world waits where it is. To have far-off bots brought there instead, set `formation.teleport-distance` to a number (16 or more): further than that from its place, a bot is moved, only ever onto open ground it can stand on.
- It's a job, like roaming: a busy bot has to be stopped first (unless `orders.must-stop-first` is off). Bots already marching or surrounding can be switched straight to another formation, player or direction. A bot that's hit fights back, then takes its place again. If the player leaves, the bots wait where they are.
- **They never fight back against the player they follow.** Turn round and hit your own marchers: they take it, and stay in line. Anyone else who hits them still gets a fight. `formation.ignore-leader: false` turns this off.

| Setting | Default | What it does |
|---|---|---|
| `formation.march.width` | `3` | Bots side by side in each row (1 to 64). `/fb formation width <number>` changes it in game. |
| `formation.march.widen` | `true` | A crowd marches wider than `width`: about half as wide as it is deep. `false`: always `width` across. |
| `formation.march.rows` | `0` | A march this many rows long (1 to 64), as wide as it needs to be. `0`: off, `width` decides. `/fb formation length <number>` changes it in game. |
| `formation.march.gap` | `1` | Empty blocks between you and the first row. |
| `formation.march.side-gap` | `0` | Empty blocks between bots in a row. `0` is shoulder to shoulder. |
| `formation.march.row-gap` | `0` | Empty blocks between one row and the next. |
| `formation.march.layout` | `""` | A shape drawn in the web editor that marches take (6.4.10). Empty: plain rows. See [Shapes you draw](#shapes-you-draw-6-4-10). |
| `formation.march.look` | `player` | Where marchers look when you don't say: `player` (at you), `straight` (straight ahead), `left` or `right`. On a route or to a point, with nobody leading, `player` is straight ahead. |
| `formation.march.look-angle` | `45` | Marching `left` or `right`: how far they turn their heads, in degrees (0 to 120). |
| `formation.march.look-up` | `10` | Marching `left` or `right`: how far up they look, in degrees (-45 to 45). |
| `formation.surround.radius` | `0` | `0`: the ring grows with the number of bots. Or a fixed radius, in blocks. |
| `formation.surround.spacing` | `1.0` | Blocks from one bot to the next round the ring (radius `0`). |
| `formation.surround.min-radius` | `2.0` | The smallest the ring gets (radius `0`). |
| `formation.teleport-distance` | `0` | `0`: bots always walk to their place (6.4.8). A number (16 or more): further than this from its place, a bot is brought there. On a march, this plus the place's own distance from you. Servers still on the old 48 are moved to 0. |
| `formation.ignore-leader` | `true` | Marching, surrounding or protecting bots never fight back against the player they follow. |

### Holding a spot

`/fb march --all here` puts the bots in rows **where you stand, facing the way you face, and they stay there**. You can walk or fly off and film them. The front row is the spot you stood on. `/fb surround --all here` is a ring round the spot instead, everyone looking in.

- **How wide:** `/fb formation width 10` makes every march 10 across (1 to 64; 3 at first). It's saved in the config as `formation.march.width`, so it stays after a restart, and marches already going change straight away. A big crowd still widens past it so it isn't a long thin line; `formation.march.widen: false` stops that. `/fb formation` opens [the formation screen](#the-formation-screen) to see it and change it there.
- **Where they look:** holding a spot, they face the way you faced. Add `left` or `right` for "eyes left" or "eyes right", or use [`/fb look`](#facing-a-direction) afterwards to point them anywhere.
- **Spacing:** add `spacing <blocks>` on the end for that many blocks of gap between bots, sideways and row to row: `/fb march --all here spacing 2`. `spacing 0` is shoulder to shoulder; up to 16. It works on `/fb surround` too, and a saved scene keeps it. Without it, spacing comes from `formation.march.*`: `side-gap` between bots side by side, `row-gap` between one row and the next.
- Everything else works as it does for marching: bots walk to their places, a bot that's hit fights back and then takes its place again, and `/fb stop` ends it.

### Marching a route

`/fb march --all --route parade` (6.4.7) marches the bots in rows **along a route**, the same routes roaming and patrolling use (`/fb roamingpointtool parade` makes one by walking it). Nobody leads: the front of the march walks the route itself, **point to point in straight lines**, at a steady marching pace.

- **Corners:** each row turns where the front turned, the way a real column goes round a corner, instead of the whole block swinging round like a gate.
- **Keeping together:** when the back rows fall behind (a tree, a crowd), the front waits for them. A few stuck bots don't hold the march up for long: after a few seconds it goes on at half pace.
- **At the end:** `stop` (the default) holds there, facing the way it came; `loop` goes round again from the first point; `back` turns round and marches back.
- **Where they look:** the way their own row is going. `left` or `right` on the end for eyes left or eyes right: `/fb march --group army --route parade loop left`.
- `spacing <blocks>` and `/fb formation width` work as for any march, and `--points` is the same as `--route`. `/fb stop` ends it.
- The route's points can be at any height: the march follows the ground between them.

### Points: walking and marching somewhere

A **point** (6.4.8) is one named place: the gate, the camp, where the survivors meet. A route is a line of points to walk along; a point is just somewhere to go.

| Command | What it does |
|---|---|
| `/fb point <name>` | Puts a point where you stand, facing the way you face. Run it again somewhere else to move it. |
| `/fb pointtool <name>` | The point tool for one point: right-click with the emerald where it goes, and that's it. Your hotbar comes back. On a point you already have, it moves it. (6.4.10: this was `/fb point tool`. With a route's name, it's that route's tool instead.) |
| `/fb point` | Every point. |
| `/fb point tp <name>` | Takes you there. |
| `/fb point rename <name> <new>` / `/fb point delete <name>` | |
| `/fb walk <bots> <point\|player\|here\|x y z>` | The bots walk there and stand about round it. |
| `/fb march <bots> --point <point>` | The bots march there in rows, and hold. |

**Walking there** (`/fb walk --all camp`): each bot walks its own way, at a walking pace, to a spot of its own round the point, so they end up standing about loosely, close but not touching, the way people gather after a fight. The ones nearest go in the middle. They don't all set off on the same tick. When they get there they turn to the middle, then stand about like any bot with nothing to do. A bot that can't get to its own spot (someone's on it, a wall's in the way) stops as near as it can. In a test, 12 bots all got there and stood within about 5 blocks of the point. `--stop` (or `/fb stop`) stops them. It takes a player (`/fb walk --all Nolan`), `here`, `--bot <bot>` or `x y z` too.

**Marching there** (`/fb march --group army --point camp`): rows form up where the bots are, then march to the point round anything a way can be found round, and hold there. `straight`, `left` or `right` on the end set where they look, and `spacing` and `/fb formation width` work as for any march.

The formation shapes from before 6.3.0 (`/fb formation --all wedge`, `square here`, `rows 20 10` and the rest) are gone, to keep it simple. Typing one now tells you what to use instead: a march, a surround, `march … here`, or `formation width`.

### Charge

`/fb charge --all` sends an army in. The bots drop what they're doing (marching behind you, holding a formation, standing about) and attack **everyone within 32 blocks of them**, each going for whoever is nearest to it.

- They never attack you, the player they were following, one another, or anyone in their own group (6.4.11).
- Give a radius, 4 to 128 blocks: `/fb charge --group army 64`.
- Add `players` or `bots` to attack only those: `/fb charge --all 48 players`. The default is `everyone`.
- If nobody is in range, nothing happens and the bots keep their formation.
- `/fb stop` ends it.

A typical scene: `/fb formation width 10`, `/fb march --group army`, walk the army where you want it, then `/fb charge --group army`.

### Recording and replaying

`/fb record <name>` **copies you exactly**: where you are, which way you look, crouching, sprinting and every swing of your arm, 20 times a second. Walk, run, turn, look round, then `/fb record stop` (or run `/fb record <name>` again). A red dot and a timer over your hotbar show it's recording.

`/fb replay <bot|--all|--group <group>> <name>` has bots **act it out**, the same way on every take. It reads as a person moving, not as something walking between points: use a recording for the shot, and a route for a patrol.

| You type | They do |
|---|---|
| `/fb replay Bob ambush` | Bob goes to where the recording starts and does exactly what you did, in the same place. |
| `/fb replay --group crowd ambush here` | Each bot does it **from where it stands**: the same moves, shifted to its own spot. Good for a crowd all doing one thing. |
| `/fb replay Bob ambush loop` | Over and over, until `/fb stop`. `here` and `loop` go together too. |
| `/fb replay Bob --stop` | Stops it. `/fb stop` does too. |
| `/fb record list` / `/fb record delete <name>` | The recordings you have, and deleting one. |

- A bot replaying walks its marks the way it walks anywhere, so blocks in the way stop it, and players can push it. One that falls too far behind is put straight back on its mark.
- A bot acting a recording out doesn't fight back when it's hit (`recording.fight-back: false`), so it stays on script. With `true` it fights back, then goes back to where it was in the recording.
- **At the end (6.4.4),** a bot walks back to where the recording starts, ready for the next take, and looks the way it did at the start. That's `recording.at-end: walk-back`. `teleport-back` puts it there at once, and `stay` leaves it where the recording ends, as before 6.4.4. A bot that can't walk back within 30 seconds is put there. A loop starts its next go from the start too.
- Recordings are kept in `plugins/FightBot/recordings/`, one file each, up to `recording.max-seconds` long (10 minutes). Changing world stops a recording, and so does leaving.

### Saved scenes

`/fb scene save <name>` writes down **every bot**, or `--group <group>` for just the bots in one or more groups (`--ally <ally>` for every group in an ally): where each stands and faces, its gear, skin, health, settings and group, the boat it's in (6.4.13), and what it's doing, such as a formation, a route, a replay or where it's looking. Fights aren't kept, because a scene is how things stand before the action starts.

A scene needs a name first: `/fb scene save --group red` without one says so and offers the command with a name, a click to run it (6.5.4).

`/fb scene load <name>` brings the scene back between takes. Bots of the scene still in the game are left as they are; the rest come back where they were and carry on with what they were doing.

| Command | What it does |
|---|---|
| `/fb scene save <name>` | Saves every bot as a scene. Saving under the same name again replaces it. |
| `/fb scene save <name> --group <group> [--group <group>…]` | Saves only those groups' bots. |
| `/fb scene load <name>` | Brings back the scene's bots that aren't in the game. |
| `/fb scene remove <name>` | Takes the scene's bots out of the game. The scene stays saved. |
| `/fb scene delete <name>` | Deletes the scene. Its bots stay. |
| `/fb scene list` | The scenes you have. |

Scenes are kept in `plugins/FightBot/scenes/`. Before 6.4.4 a scene saved the bots within a radius of you; that's gone, along with `scenes.radius`, since it was easy to leave someone out. A radius typed by an older script still works.

### Controlling a bot

`/fb control <bot>` lets you **play as a bot**, the way ControlPlayer lets you play as another player. `/fb control --stop` hands it back (`stop` without the dashes works too), and so does `/fb stop` while you're controlling one (`control.stop-hands-back`; typed again, it stops every bot).

- **Even mid-fight.** Take over a bot that's fighting and the fight goes on: whoever it was fighting keeps at it, against you now. Hand it back and the bot carries on the fight itself.

- **Nobody can see you.** You're hidden from everyone, nothing can hurt you, and mobs and bots leave you alone. You don't see the bot either: you're inside it.
- **You go by its name.** What you type in chat comes from the bot, and your own tab list shows you under the bot's name. If chat still shows your own name, a chat plugin or your proxy is sending it before FightBot sees it.
- **You carry its gear, and wear its skin.** Its armour, weapon and everything it carries are in your inventory, and you have its health and hunger. In third person (F5) and in your inventory screen you look like the bot (Paper and Purpur; on Spigot you still see your own skin there, but everyone else sees the bot either way). Your own things and your own skin come back when you hand it back.
- **It does everything you do**, 20 times a second: where you go and look, crouching, sprinting and every swing. It wears and holds what you do.
- **Your hits are its hits.** Whoever you hit is hit by the bot, so a bot you hit fights back against it, and kills go to the bot. On Paper your own attack is stopped before the game counts it, so combat-tag plugins like PvPManager never tag you for it (6.6.2). Arrows you shoot are its arrows too. What you type in chat, the bot says. Commands stay yours.
- **Crits, sprint hits and the mace work as your own do (6.6.0).** A hit while you're falling is a critical hit, a sprinting hit knocks back further, and a mace smash does its fall damage and Wind Burst bounces you. Your shield, gliding and swimming show on the bot too.
- **Your voice comes out of the bot (6.4.4).** With Simple Voice Chat, players near the bot hear what you say from the bot, not from where you're hidden, and whispering stays a whisper. In a voice chat group you're heard by your group as normal. `control.voice: false` turns it off.
- **What happens to it happens to you.** When it's hit, you lose the health, your screen jolts, and you're knocked back just as far as a player would be. Its armour wears down and its totems go off in your hands.
- **When it ends**, the gear goes back to the bot as it is by then, used up or worn down, and you get your own things, health, hunger and game mode back. You're put back where you were when you took it over (`control.go-back: false` leaves you where the bot is). It ends if the bot dies or is removed, or if you leave. Your own things are written to `plugins/FightBot/control/` first, so they come back the next time you join even if the server stops while you're controlling a bot.
- A bot being controlled doesn't fight back or do anything by itself, and orders for it are turned down until you hand it back. Its gear screen stays shut meanwhile.
- It needs the `fightbot.control` permission (ops have it).

### Protecting a player

`/fb protect --all Nolan` turns bots into bodyguards. They keep their places round the player the way marchers do, and **when anyone hurts that player, every bodyguard goes after them**. Leave out the player and they protect you.

- **Where they stand:** `behind` (the default, rows like a march), `front` (rows ahead, so they meet trouble first) or `side` (a line down each side): `/fb protect --group guards Nolan side`.
- **Where they look:** the way the player looks, watching the road. `formation.protect.look: leader` has them look at the player instead.
- **What sets them off:** a hit, an arrow or anything else from a player or a bot. Falling, fire and the like set off nothing, since there's no one to go after. Someone in the player's own group is left alone (with `groups.friendly-fire` off), so is anyone in creative or spectator, and so is one of the bodyguards catching the player by accident.
- **Afterwards:** once the attacker is dead, gone, or has left the player and the bodyguards alone for `formation.protect.forget-after` seconds, they go back to their places.
- If the player dies, the bodyguards come to them again when they respawn. If the player logs off, it ends, and whoever gave the order is told. `/fb stop` ends it too.

| Setting | Default | What it does |
|---|---|---|
| `formation.protect.mode` | `behind` | `behind`, `front` or `side`, when the command doesn't say. |
| `formation.protect.width` | `3` | Bots side by side in each row (1 to 9). |
| `formation.protect.gap` | `1` | Empty blocks between the player and the first row. |
| `formation.protect.look` | `outward` | `outward`: they look where the player looks. `leader`: they look at the player. |
| `formation.protect.retaliate` | `true` | `false`: they only stand guard. |
| `formation.protect.forget-after` | `10` | Seconds without a hit before they let the attacker go. |

### Bots that join by themselves

Off by default, so `/fb spawn` works exactly as before. Turn it on with `joining.enabled: true` and `/fb reload`: `/fb join` then sends bots in. For bots to also join by themselves, turn on `joining.on-their-own` too (off by default since 6.6.2). Every so often a bot joins the server the way a player does ("X joined the game"), at the world spawn or a spot you choose, and gets on with what it came for:

- **`hunt`** (the default): it goes after a player (the nearest, or a random one) and fights them.
- **`point`**: it walks to a point you set.
- **`both`**: it walks to the point, then goes after a player.

If a player hits it on its way to the point, it fights back and then carries on (`fight`), takes no notice (`ignore`), or runs from them (`run`). Once it's reached its point or got the player it went after, it wanders about there (`wander`), logs off like a player (`leave`), or goes after a player again until it dies (`hunt`). It joins facing where it's headed and looks the way it walks.

| Command | What it does |
|---|---|
| `/fb join <number>` | Sends that many bots in now (1 to 20). Where they join and what they do comes from the joining settings. Command blocks can use it too. |

| Setting | Default | What it does |
|---|---|---|
| `joining.enabled` | `false` | Turns it all on. Off, `/fb join` says so and nothing joins. |
| `joining.on-their-own` | `false` | Bots also join by themselves at random times. Off (the default since 6.6.2): only `/fb join` sends them in. |
| `joining.at` | `spawn` | Where they join: `spawn` (the main world's spawn), or `"x y z world"`. |
| `joining.spread` | `4` | How far round that spot they appear, in blocks. |
| `joining.every-min-seconds` / `every-max-seconds` | `30` / `120` | A bot joins after a random wait between these. |
| `joining.max-bots` | `10` | The most joined bots in the game at once. Bots you spawn don't count. |
| `joining.min-players` | `1` | Bots only join while at least this many real players are online. |
| `joining.group` | `""` | A group they're put in as they join (made if it isn't there). |
| `joining.save` | `0` | A save (its slot number) to join wearing, gear and settings. `0`: the usual gear. |
| `joining.objective` | `hunt` | `hunt`, `point` or `both`. |
| `joining.point` | `""` | The point for `point` and `both`: `"x y z world"` or `spawn`. Not set, they hunt instead. |
| `joining.hunt` | `nearest` | Who they go after: `nearest` or `random`. Only players in survival or adventure, never bots, and never someone in the bot's own group. |
| `joining.when-attacked` | `fight` | Hit on the way to the point: `fight`, `ignore` or `run`. |
| `joining.afterwards` | `wander` | Once done: `wander`, `leave` or `hunt`. |

- Bots that joined by themselves don't come back after a server restart. New ones join instead, like players logging in.
- `/fb stop` on a joined bot ends what it came for, and it stands where it is.

### The Player Cannon

The **Player Cannon** (6.4.8) brings bots in round you by ender pearl, like a group of players arriving. From 6.4.10 the pearls fall straight down out of the sky round you, and a bot arrives where each one lands.

1. `/fb cannon` opens a small screen. Pick **who comes**:
   - **New bots** (how many, and their gear: a sword or mace loadout each, one ready-made loadout, or one of your kits, and a group to join)
   - **A group** of yours
   - **Bots not in a group**
   - **Every bot**
2. Pick **what they do when they land**:
   - **Fight for you**: go for whoever you've been fighting, then guard you
   - **Fight everyone near**: everyone round you but you
   - **Fight you**
   - **Just stand**
3. Pick **how high the pearls fall from** (the feather, 10 to 60 blocks) and **how far round you they land** (the compass, 2 to 16 blocks). Left-click goes up, right-click goes down.
4. Click **Take a Player Cannon**. It's a fishing rod named "Player Cannon". It carries what you picked, so different rods can bring different bots.
5. Right-click it. Real ender pearls appear high above you and fall straight down in a ring round you, one after another over a second and a half (`cannon.arrive-seconds`). Where each one lands, a bot arrives: a new one appears there, and one of yours is there the moment its pearl comes down.

- **It looks like players arriving.** The rod is a plain fishing rod with a name, as if someone renamed it in an anvil. It has one use and breaks like any rod. Nothing is said in chat, and no sound plays that a pearl wouldn't make.
- **Bots of yours** stay where they are, doing what they were, until their pearls land; then they're there. A bot that was already fighting keeps fighting the same one after it lands.
- **Under a tree or an overhang** a pearl starts just below it. **Under a low roof** there's no room for one to fall, so the bots are simply there.
- **A big crowd** spreads a little wider than the spread you picked, so nobody lands on anyone.
- **One shot, one side.** Bots that came in on the same rod never fight each other, and with **Fight everyone near** they leave their own group alone too (6.4.11).
- **Who can use it:** anyone holding one (`fightbot.cannon.use`, everyone by default). Taking them from `/fb cannon` needs `fightbot.cannon` (ops). Someone without `fightbot.cannon.use` just has a fishing rod. `/fb cannon give <player> [how many] [protect|charge|attack|stand]` hands one out from the console.
- Scripted Solutions is getting a Player Cannon of its own, with teams of players and bots. This one may go once that's out. `cannon.enabled: false` turns it off.

| Setting | Default | What it does |
|---|---|---|
| `cannon.enabled` | `true` | `false`: rods do nothing, and `/fb cannon` says it's off. |
| `cannon.bots` | `5` | New bots a rod brings, as the screen starts. |
| `cannon.max-bots` | `30` | The most one rod can bring. |
| `cannon.gear` | `random` | `random` (a sword or mace loadout each, never crystals or TNT carts, which would blow up round you), a ready-made loadout's name, or a kit number. |
| `cannon.on-landing` | `protect` | `protect`, `charge`, `attack` or `stand`. |
| `cannon.height` | `30` | How high the pearls appear, in blocks (8 to 60). The rod's own height from the screen beats it. |
| `cannon.spread` | `4` | How far round you they land, in blocks (2 to 16). The rod's own spread beats it. |
| `cannon.arrive-seconds` | `1.5` | The pearls come down one after another over this long (0: all at once, up to 10). |

`cannon.from-distance` (how far off bots threw from, before 6.4.10) is gone.

### Spawning somewhere else

Add `--location` to a spawn command, before or after the other `--` words (6.5.5: before, `--name` couldn't come after it). It works the way `/tp` does:

| You type | Where the bot goes |
|---|---|
| `--location 100 64 -20` | Exactly there. A whole number puts it in the middle of the block, so this is 100.5 64 -19.5. |
| `--location ~ ~ ~5` | Where you are, 5 blocks further along z. `~` on its own means "the same as mine", and `~-2` means 2 less. |
| `--location ^ ^ ^3` | 3 blocks straight ahead of where you're looking. The three numbers are left, up and forward. |
| `--location 0 70 0 world_nether` | In another world. |
| `--location ~ ~ ~ 90 0` | Facing a direction: yaw, then pitch, like `/tp`. `~` keeps your own. |

The world, yaw and pitch are optional. Other `--` words can come before or after it (6.5.2), for example `/fb spawn --amount 10 --location ~ ~ ~10` or `/fb save 2 --location 0 64 0 --amount 5`. From the console, use plain numbers, or `~` counts from the main world's spawn.

### Command blocks

Command blocks and command minecarts can run FightBot commands, `/fb spawn` included (menus need a player). `~` counts from the command block itself.

To keep a server safe, FightBot stops a command block when it:

- spawns more than 200 bots within 20 ticks (one second), or
- would have more than 200 of its bots in the game at once.

A stopped command block can't spawn bots again until `/fb reload`. Ops are told which one it was and where it is.

### @b: bots in any command

`@b` (6.4.10) picks bots the way `@a` picks players, in the game's own commands and in other plugins' commands that take selectors:

| You type | It does |
|---|---|
| `/tp @b ~ ~ ~` | Brings every bot to you. |
| `/effect give @b[distance=..20] speed 30` | Speed for the bots within 20 blocks. |
| `/kill @b[limit=1,sort=nearest]` | Kills the nearest bot. |
| `/give @b[team=red] golden_apple 4` | Golden apples for the bots on a scoreboard team. |

- Every option `@a` takes works after it: `distance`, `limit`, `sort`, `name`, `team`, `tag`, `gamemode` and the rest. `@b` is turned into `@a[tag=fightbot]` just before the command runs, and every bot carries that tag.
- It works when you type it, from the console, from RCON and from command blocks. Datapack functions don't go through plugins, so they can't use it.
- Your game may show `@b` in red as you type it, because the game itself doesn't know it. The command still works.
- FightBot's own commands use `--distance` instead (see [One bot, a group or everyone](#one-bot-a-group-or-everyone)).
- `orders.bot-selector: false` turns it off.

### Quick actions

`/fb quick` (6.4.4) opens a screen of **commands you've saved, one click each**, so you don't have to type them out again. It's also on the bottom row of `/fb settings`.

An action is a name, an icon and up to 9 commands, run one after another. **Click one to run it.** Its commands run as whoever clicks it, with that person's own permissions, so an action can't do anything they couldn't type themselves.

A new server comes with five, to show how it works: ten mace bots, red against blue (two groups of five and a group fight), march behind me, stop every bot, and remove every bot. Change them or delete them as you like.

**Making one** (needs `fightbot.quick.edit`, which ops have):

1. Hold the item you want as its icon and click **Add an action**.
2. Click **Add a command** and type it, without the `/`. Or run the FightBot command first, then click **Add your last command** to save it without typing.
3. **Rename it** and **Run it now** to try it.

On an action's screen, click a command to change it, or right-click to take it out. **Change its icon** takes the item in your hand. **Delete this action** needs a shift-click. In the list, right-click an action to change it.

- `{player}` in a command becomes whoever clicks: `fb march --all {player}`.
- A line `wait 20` waits 20 ticks (a second) before the next command, for bots to finish spawning before they're grouped, say.
- `/fb quick run <name>` (or its number) runs one from the console or a command block, and `/fb quick list` lists them.
- They're kept in `plugins/FightBot/quick-actions.yml`, up to 45 of them. After editing that file, `/fb reload` reads it again (6.6.0; before, it took a restart).

## Fighting

| Command | What it does |
|---|---|
| `/fb fight <bot> <player...>` | One bot goes after one or more players. |
| `/fb fight <bot> --bot <bot>` | One bot goes after another bot. |
| `/fb fight <bot> --group <group>` | One bot goes after a whole group, bots and players. |
| `/fb fight --all <player\|--bot <bot>\|--group <group>>` | Every bot goes after them. |
| `/fb fight --group <group> <player\|--bot <bot>>` | A whole group goes after them. |
| `/fb fight --group <group> --group <group>` | Two groups fight each other, as one-on-one duels. |
| `/fb fight --ally <ally> <player\|--bot <bot>\|--group <group>\|--ally <ally>>` | An [ally](#allies) fights: against one target everyone goes for them; against another side, one-on-one duels (6.4.13). |
| `/fb hunt <bot\|--all\|--group <group>> [player]` | Bots hunt a player down, knowing only which way they are. No name: whoever is nearest. See [Hunting](#hunting). |

Who's fought is said the same way as who fights: **a player by name, a bot after `--bot`, a group after `--group`.** You can name several: `/fb fight Bot1 Steve --bot Bot2`. When you press Tab, only real players are offered as plain names, bots after `--bot` and groups after `--group`, so the list isn't full of bots. `orders.bots-in-player-names: true` offers bots with the players as well, the way it was before 6.4.0.

The older ways still work, so scripts don't need changing: a bot's name where a player goes (`/fb fight Bot1 Bot2`), and `/fb fight --group red blue` for group against group.

Tab never offers a player, bot or group you've already typed in the same command (6.5.4): after `/fb fight --group red Steve`, neither Steve nor red comes up again.

**Invisible sides (6.5.4):** bots fighting the same player or bot are on one side, however they came to be fighting them: one command or several, in a group or not. A side isn't a group. No command can name it or give it orders, and nothing in the game shows it. The debug log says when one forms, who joins and leaves it, and when it ends because the fight is over. For now, being on a side doesn't change how bots fight.

**Weapons (6.5.4):** in a fight, a bot holds its best melee weapon: a sword if it has one, else an axe, else a mace. A bot left holding a mace from a scene, a kit or a mace move gets its sword out. Mace moves, axe play on shields, bows, spears and tridents still take out what they need, and the bot goes back to its sword after.

| Command | What it does |
|---|---|
| `/fb stop` (or `/fb stop --all`) | Every bot stops, whether it's fighting, roaming, patrolling or hunting. While you're controlling a bot, it hands that bot back first. |
| `/fb stop <bot>` | One bot stops, whatever it's doing. |
| `/fb stop --group <group>` | Everyone in a group stops. |

`/fb fight`, a group fight, a charge, bodyguards or a patrol? See [Starting a fight](#starting-a-fight).

### Difficulty levels

Since 6.5.0 every bot fights at a **difficulty level** from 1 to 3. Every level plays by the same rules as a player, so a higher level gets **no extra damage, reach, speed or health**. Only how the bot fights changes, in every kind of fight: swords, axes, maces, crystals and carts.

| Level | How it fights |
|---|---|
| **1 Easy** | The way bots always have, with every combat setting as you've set it. This is the default, so nothing changes until you choose a level. |
| **2 Medium** | A decent player. It reacts faster, swings closer to full charge and lands more sprint hits. It keeps a better distance, eats during the fight and only runs off when it's very low. |
| **3 Hard** | A skilled PvP player. It swings on full charge and lands a sprint hit with most swings, letting go of sprint for a moment after each hit (a w-tap) so the next one counts too. It strafes while its weapon recharges, holds the edge of its reach, and steps back when it's too close (an s-tap). It jump-crits when the other player can't hit back, such as when they're stuck in a cobweb, eating, or have just swung. It eats golden apples mid-fight at a good moment, like just after knocking them back, instead of running away. |

| Command or button | What it does |
|---|---|
| `/fb spawn --difficulty <1-3> [--amount <count>]` | Spawns bots on a level. `/fb save <slot> --difficulty <1-3>` too (6.5.2). |
| `/fb difficulty <bots> <1-3\|easy\|medium\|hard>` | Changes the level of bots you already have, straight away, even mid-fight. |
| `/fb difficulty <bots>` | Says what level they fight at, and (one bot) its [fighting style](#fighting-styles). |
| `/fb difficulty <bots> default` | Puts them back on the server's level. |
| `/fb difficulty` | The server's level, and how to change it. |
| **Difficulty** in a bot's menu | Click: Easy, Medium, Hard. Right-click: back to the server's level. |
| **Every bot's difficulty** in every bot's switches | Changes the server's level. Shift-click puts every bot that has its own level back on it. |
| `difficulty` in config.yml | The level of every bot that hasn't been given one of its own (default `1`). |

- A bot with its own level keeps it when it's **cloned, renamed, saved** (`/fb savegear`), put in a **scene**, or brought back **after a restart**. A bot on the server's level follows the config when you change it.
- **What else changes with the level:** at Medium and Hard a bot re-totems faster, blocks a little more often, dodges mace dives better, and places crystals and TNT carts a little faster. A level never makes a bot slower than Easy: if you've made a setting quicker in the config, the quicker one stands.
- **Medium and Hard never pearl to their death.** A pearl costs 5 health when it lands, so very low on health they eat instead of throwing one.
- **Medium and Hard step out of spear charges (6.5.1).** Someone with a spear coming at them far faster than anyone runs (on a horse, or launched by a wind charge) on a line that would go through them: they see it and sidestep, about a person's reaction time later. Hard does most times, Medium about half the time, and sometimes it's too late.
- **Medium and Hard eat at the right moments (6.5.1).** They don't eat on a timer: they wait until the last golden apple's extra hearts are gone, unless it's getting serious, and Hard waits until the other player can't hit it (out of reach, or stuck in a cobweb). Before, a Hard bot stuck in a cobweb ate four apples in a row while it was being hit.
- **Medium and Hard cut out of cobwebs sooner (6.5.1),** and Hard cuts its way out between swings even with someone in reach.
- **Medium and Hard restock from shulker boxes (6.5.2).** See [Shulker boxes](#shulker-boxes).
- **Totems and shields (6.5.2):** Easy holds a totem whenever it has one; Medium and Hard keep blocking with their shield until their health is low. See [Keeping its gear like a player](#keeping-its-gear-like-a-player).
- **How they compare:** in test duels on Paper 1.21.4, with both bots in the same kit, Hard beat Easy in all 8 duels on the release build, Hard beat Medium in 6 of 7, and Medium beat Easy in 7 of 9.
- The debug log shows each bot's level when it spawns, and how many of its swings in a fight were sprint hits and crits.

### Fighting styles

Since 6.5.1 **every bot fights with its own habits**, the way people do. Some rush in close and some keep back a little, some sprint-jump at people from far off, some go for crits more, some strafe and circle more, some have quicker hands or a snappier aim, and some eat a little sooner. Each bot's mix is picked at random when it first spawns and stays with it through restarts, renames and scenes. A clone gets a mix of its own.

On average every level is just as strong as before: the habits spread bots out around their level instead of changing it. A crowd of 200 bots used to move as one, with their speed, sprinting and jumping differing by only a few percent between bots.

- A bot's menu shows its style on the **Difficulty** button, and `/fb difficulty <bot>` says it too, for example "rushes in close, sprint-jumps a lot".
- `personality: false` in config.yml makes every bot fight the same, as before 6.5.1.
- The debug log shows each bot's style when it spawns.

### Hunting

`/fb hunt <bot|--all|--group <group>> [player]` sends bots to **hunt a player down**, the way a player would with the locator bar: they know **which way** the player is, not where. Leave out the player and each bot hunts **whoever is nearest** in its world.

- A hunting bot runs a stretch the way its prey is, then looks again, every few seconds. Once it **sees them** (within 24 blocks, nothing in the way) it fights them as usual.
- **After a kill it goes on hunting:** the same player once they're back, or whoever is nearest now. It goes back to tracking anyone who gets more than 48 blocks away mid-fight.
- **Who it can't track:** anyone in another world, in creative or spectator, hidden from it by a vanish plugin, in its own group, or with the `fightbot.hunt.exempt` permission. And, as on the locator bar, anyone **invisible, crouching or wearing a carved pumpkin or a mob head**. It waits where it is until there's someone it can track.
- **A target that flies off (6.6.0):** a hunting bot runs after someone gliding away on an elytra, towards where they're heading, instead of standing underneath, and shoots at anyone above it with a bow or crossbow if it has one. More than 48 blocks away, it goes back to tracking them.
- `/fb hunt <bots> --stop` or `/fb stop` ends it.
- Players can hunt the bots too: turn `performance.locator-bar` on (or **On the locator bar** for one bot in its menu) and bots show on players' locator bars (1.21.6+).

### How bots swing

Bots fight like a person, not a machine:

- **A moment to react.** Someone stepping into reach gets hit after a few ticks, not the very tick they arrive (`combat.reaction.min-ticks` and `max-ticks`).
- **Not like clockwork.** Swings come a little early or late (`combat.swing-jitter-ticks`), and now and then one misses, mostly at the edge of reach (`combat.miss-chance`).
- **Real critical hits only.** A bot jumps and swings on the way down, and the game decides if it's a crit. It never crits walking along, and its reach is a player's, whatever weapon you hold.
- **A charged swing.** It waits for its weapon to charge up (the attack bar a player sees) before it swings, and times its crit jumps to come down just as it fills (`combat.wait-for-charge`). That matters most for slow weapons: a half-charged axe hit does far less.
- **Not every swing full (6.5.3).** Players don't wait for a full bar every time, so each swing waits for a charge of its own, around its level's average (`combat.hit-charge`: Easy 82%, Medium 89%, Hard 95%). A jump for a critical still waits for the charge a critical needs (over 90%). `100` for all three: always a full bar. The debug log says how charged each swing was.
- **Hit them straight away.** A bot can be hit the moment it joins, teleports, pearls or changes world, like a player.
- **A turn, not a snap (6.4.7).** Its aim is as quick and sure as ever, but its head turns over a tick or two instead of jumping right round in one frame, and it doesn't swing at someone more than 70 degrees off to its side. `head-movement.natural: true` is slower and more human still.
- **One at a time (6.4.7).** With several on it, it keeps at the one it's fighting, the way a person does, and moves on when that one's out of reach and someone else is close. It used to turn to whoever was nearest that moment, and in a crowd its head never stopped swinging.
- **Getting its breath back (6.4.7).** Low on health, it backs off away from everyone fighting it - not just the nearest - and keeps going that way. Running to heal, it turns and runs, looking where it's going with a glance back now and then. Surrounded on every side, it stands its ground and eats where it stands.
- **Open ground, not a wall (6.5.3).** The way it backs off is away from them *and* open, so in a walled arena it runs along the wall or out past them, instead of into the wall where it used to get stuck and hit. Cornered, with a wall at its back and its attacker in front, it pearls out over them to open ground; with no pearl, or too low on health for a pearl's damage, it stands and fights, eating where it stands. The same goes for getting clear to restock, and for backing off with its shield knocked out.

### Ender pearls

Bots throw pearls to chase someone who runs, to get out of a pit, and to get away: low on health, or from a mace coming down.

- **How far they pearl away** (`combat.pearl-away-distance`): `0` (the default) is a full-strength throw, the way it always was. Low on health that can fly 30 blocks or more. **6.5.3:** it goes the way that's open and away from everyone after it, never at a wall within 12 blocks; with walls close all round, it aims for open ground on its own side of them instead. A number (4 to 35) makes a bot aim for ground about that many blocks off, away from whoever it's fighting, and never over a wall to get there. `8` keeps it in most arenas. It sets the pearl away from a mace too (normally about 10 blocks).
- **Never over a wall to get away (6.5.3).** A pearl thrown to get away (low on health, from a mace, or to restock) never aims at a spot past a wall, set distance or not, and goes over whoever's in the way rather than into them.
- **Never through a wall.** A pearl that hits a wall used to put the bot right where it hit, half inside the wall, and on a wall one block thick it could come out on the far side, out of an arena. Its landing is now moved back out of the wall, the way the pearl came. With no room to stand there, the bot stays where it was. This is always on.
- `combat.use-pearls: false` turns pearls off, and `combat.pearl-cooldown-seconds` is the least time between throws.

### Moving like a player

- **Sprint-jumping** (`movement.sprint-jump`): when the player it's fighting or hunting is 12 blocks or more away on open ground, or is running from it, a bot sprint-jumps like a player, which is faster than running. Coming in on someone, it may jump once at the end to come down on them. Otherwise it runs (6.4.6: before, it hopped from 4 blocks out whatever you did). Marching, guarding and roaming bots never sprint-jump. Coming down from a jump, it lands critical hits. **6.5.4:** however far off its target is, it sprint-jumps the whole way in (it stopped past 40 blocks), and steering round trees and buildings too, as long as the next few blocks are clear and level. Someone far below or above it doesn't stop it from far off. In a crowd, each bot waits a moment on landing now and then, so a group running in doesn't hop in step.
- **Steps (6.4.6):** a bot goes by each block's real height, like the game does for a player. Anything a player steps up without jumping (a dirt path next to grass, a slab, a stair, a thin layer of snow) it walks up; a full block it jumps; anything taller is a wall. So bots marching along a path don't hop up and down any more.
- **Gaps** (`movement.jump-gaps`): it jumps gaps up to 3 blocks wide, onto the same level or one block up, instead of placing blocks.
- **A single missing block** in otherwise solid ground is walked round, not jumped. Trenches across its path are still jumped.
- **Ledges:** a bot won't walk off a drop of 3 blocks or more unless its target is below it. In a fight, with its target level with it or higher on the far side of a dip, it waits about a second and a half for a way round, then hops down if the fall won't cost it much (4 blocks or less, or deeper while it would still have 5 hearts left), and comes up the other side. It never drops onto lava, fire, magma or cactus.
- **Holes:** a bot that falls into a hole it can't jump out of, with no way worked out to its target, places a block or two under itself and climbs out (Pillaring must be on). With pearls, it may pearl out instead.
- **Wider gaps** (`movement.gap-blocks`): chasing someone (or on a route that allows building), a bot crosses gaps of 4 to 12 blocks by placing blocks. Over 4, it sprint-jumps and puts a block down at the far end mid-jump to land on. Like a player, now and then it misses. On anything wider, it bridges out one block at a time until 3 are left, then jumps the rest. A bot roaming with no target never places blocks over gaps.
- **Deadly drops (6.4.5):** a bot never steps, drifts or is pushed off an edge where the fall would kill it: the void, 24 blocks or more, or more than its health can take. Bots shoving each other in a crowd, a jump for a critical hit and flowing water all stop at the edge. A gap over a deadly drop is never jumped, however short: with bridging on it's bridged all the way across, crouched; otherwise the bot goes round. Ten bots can bridge side by side over the End void.
- **Sprinting (6.4.5):** a bot running at full speed sprints, as a player holding the sprint key does, so its first hit carries sprint knockback. It lets go to block, eat, heal, shoot, jump for a crit, swim, bridge or pillar, when it's hungry, and for a moment after each swing.
- **Standing about:** bots with nothing to do only shove each other when they're actually touching (6.4.5), so a row of bots stays a row.
- **Only forward is a sprint (6.4.7).** Backing off, stepping sideways, or looking one way and going another, a bot walks, as a player has to. Eating slows it right down, as it does a player.
- **Looking where it's going (6.4.7):** after someone a long way off, going round something on the way, it looks where it's walking, not at them through the hill.
- **A long way off (6.4.7):** a bot after someone more than 40 blocks away works out as much of the way as it can and looks again from there, so a crowd follows a narrow path or a bridge across the void. Before, it walked straight at them and stopped at the edge.
- **Turning to aim (6.4.8):** a bot turns its head to someone at a quick player's pace, never in one frame. It won't hit someone more than 55° to its side. `head-movement.natural: true` is slower and more human still. **6.5.0:** at most 28 degrees a tick (560 a second), a quick player's flick. It could turn half again as fast before.
- **Head turns like a person's (6.5.3, `head-movement.smooth-turns`):** a turn speeds up over a tick or two and slows down at the end, instead of going at full speed from its first tick; each turn has its own top speed, and a big one can flick a little past `turn-speed`. In recorded fights, bots' heads sat at exactly their top speed 38 times as often as players'.
- **A steadier aim (6.5.3, `head-movement.steady-aim`, 4 degrees):** in a fight, while its target is about where it's looking, a bot holds its aim still for a few ticks before putting it back on them, and moves its head up and down less. Players' heads were still nearly half the time in those recordings; bots followed every move, every tick. `0` turns it off.
- **Up close (6.5.3, Medium and Hard):** a bot that hasn't jumped for a while hops now and then as it strafes, as players do (`movement.close-jumps`, about 24 a minute), and walks while its swing charges, sprinting only into the hit (`movement.close-walk`).
- **Sprinting when it runs off (6.5.0):** a bot running away to eat sprints, as a player does. Before, it ran at a sprint's pace without the game ever seeing it sprint.
- **Digging through (6.4.8):** a bot with a pickaxe that has no way to walk to its target digs one, as a player would: a hole two blocks high through the wall, then through it. See [Building](#building).
- **Tools come out first (6.5.3, `hands.*`):** a pickaxe, blocks, a water bucket or a shulker box come out into its hand a moment before it uses them, a little different each time (10, 7 and 4 ticks for Easy, Medium and Hard), so you see them: mining, pillaring and bridging, the block for a gap jump, washing out a cobweb, picking the water back up. Before, it built with nothing in its hand. Mining takes the game's time for that block with that pickaxe, the bot swinging at it with the cracks showing and its eyes on it; it stops if whoever it's after comes right up to it, or it has to back off and heal (`hands.real-mining-time: false` brings back instant breaking). Close to whoever it's after, with only a thin wall between and a long way round, it digs straight through and walks out of the hole it made; once they're in sight it fights instead of finishing the hole. Behind a short wall it walks round. Pearls, golden apples and weapon swaps in a fight are as quick as ever.
- **Ladders (6.4.13):** working out its way, a bot climbs up and down ladders, vines, scaffolding and cave vines, the way a player does. It no longer takes a ladder for a drop.

### Mace

Mace combat is **on by default** from 6.0.0 (`mace.enabled`). A config from before 6.0.0 is switched on once, when it updates; turn it off after that and it stays off. One bot can be changed with **Mace** in its settings menu. The bot uses the game's own mace, wind charges, elytra and fireworks, so damage, Density, Breach and Wind Burst all work as they do for you.

- **Wind jump** (mace + wind charges): close in, it throws a wind charge at its feet, flies up and smashes you on the way down. With Wind Burst it can bounce up and smash again (`mace.wind-chain-max`).
- **Elytra dive** (mace + elytra + firework rockets; the elytra can be worn or anywhere in its inventory): from further away (up to 72 blocks), it takes off, climbs and flies over you, swaps the elytra for its chestplate and drops onto you from about `mace.dive-height` blocks. It aims for where you'll be when it gets there, not where you were.
- **Elytra combo** (the dive, with a **Wind Burst** mace): the first hit is the full flight - up, round and down. After every smash that lands, Wind Burst throws it up; at the top it puts the elytra on and fires a rocket **straight back down** at you, swapping to its chestplate at the last moment to smash again. That repeats until one misses. After a miss, it does the full flight again, until the rockets run out. `mace.elytra-combo: false` turns this off.
- **Pearl launch** (mace + ender pearls + wind charges): from further off than a wind jump (about 7 to 22 blocks), it throws a pearl that lands right next to you, then wind-jumps from there and smashes down. Nothing but the game's own moves: the pearl takes it where it lands, like yours does. Turn it off with `mace.pearl-launch: false`.
- **Wind hops (6.5.4)** (mace + wind charges, no elytra or no rockets left): too far off for a wind jump (up to about 34 blocks), it hops toward you on wind charges, a charge behind its feet each time, about 6 blocks a hop, then wind-jumps and smashes. Coming down from a hop right on top of you, it smashes then and there. It only starts with a charge for every hop and one kept for the smash, and checks again every time it lands: if you've run off and it can't afford the rest, it runs in and keeps its charges. `mace.wind-hops: false` turns it off.
- **No wasted wind jumps (6.5.4):** if you've got out of reach by the time it would throw the wind charge for a wind jump, it doesn't throw it.
- **Trident mace (6.6.3)** (mace + a trident with **Riptide**): it holds the trident back for half a second, launches itself steeply up and over you, swaps to the mace on the way up and smashes on the way down. Riptide III takes it about 38 blocks up. See [Trident mace](#trident-mace).
- **After a miss** with no rockets left, it saves itself the way you would: a wind charge just before it lands, a water bucket, or the elytra again.
- **Against you** (`combat.mace-defence`, on by default): when you come down on a bot with a mace (a wind jump, a dive, a pearl in), it does something about it, but not every time, like a person. It gets its shield up in time, gets out from under you and stays clear until you land (then comes for you), or pearls away. Getting out of the way, it either turns and runs, or, with time to spare, steps aside watching you - one way, kept to (6.4.7). Now and then it doesn't react at all. It sees a mace on your hotbar too, so swapping to it at the last moment doesn't hide it.
- **How hard they try** (`combat.mace-dodge`, `100`): above 100 a bot sees a dive coming from further off to the side, reacts sooner, all but never just stands there, and runs further clear; below 100, the other way (0 to 400). The shield is left as it is: `combat.shield-use` is still how often it blocks. Each dive is decided on its own, so a string of smashes gets a reaction every time, and a bot that's in the air when it sees one decides the moment it lands. Getting out of the way works best against a wind-charge jump, which can hardly steer once it's in the air. FightBot's own elytra divers aim where you're going to be, so against them the shield (or `combat.mace-shield-swap`) is what really stops the hit.
- **Totem in the offhand** (`combat.mace-shield-swap`, off by default): a bot holding a totem can't hold a shield. With this on, a bot that has a shield in its pack swaps it into its offhand when you dive at it with a mace, blocks, and puts the totem back once you've landed. While the shield is out the totem can't save it, which is why it's off unless you turn it on.
- **While you're in the air:** bots near you watch you all the way down. Bots further off (more than 8 blocks) look across at you and glance up now and then, each in its own time, instead of a whole army tipping its heads back at once. A jump, wind charge or mace leap doesn't count as "out of reach" either: bots wait for you to come down instead of pearling and building up after you.

`mace.wind-jump`, `mace.elytra`, `mace.elytra-combo` and `mace.pearl-launch` turn each move off, and `mace.cooldown-seconds` is the least time between mace attacks. `mace.how-often` sets how keen bots are on these moves: `100` is normal, `50` half as often, `200` twice as often (10 to 400). Normal pearl throws go by `combat.pearl-cooldown-seconds` instead.

### Trident mace

New in 6.6.3. A bot with a mace and a Riptide trident does what players call trident macing. All of it is the game's own: the hold, the launch, the spin, the trident's wear and the mace's fall damage.

- **It has to be wet.** Riptide only works in rain, in water, or while standing in water. When it's dry, a bot with a water bucket pours water at its feet, launches out of it, and goes back for the water afterwards (`trident.use-water-bucket`). It can't in the Nether, where water boils off.
- **When it launches.** From about 3 to 26 blocks away, with open sky above both of you, and only with something to land safely with: a wind charge, a water bucket (a second one, if the first was poured to launch from) or an elytra. `mace.how-often` and `mace.cooldown-seconds` count for it too.
- **The spin.** For a second after a launch the game counts every hit as the trident's, not the mace's. The bot waits that out before it smashes.
- **Launching again.** In the rain, if you get out from under it, it launches again in mid-air and comes down on where you went, up to 4 launches. The fall so far still counts, so the smash gets harder.
- **Landing.** After a miss it breaks its fall with a wind charge at the ground, or water where it's about to come down.
- A trident without Riptide is never used for this. `/fb save trident-mace` spawns a bot with everything it needs.

| Setting | Default | What it does |
|---|---|---|
| `trident.mace` | `true` | Trident mace at all. A bot's own **Mace** switch turns it off as well. |
| `trident.use-water-bucket` | `true` | Launching from its own water when it's dry. `false`: rain or water only. |
| `trident.chase-flyers` | `true` | Chasing flyers on the trident in the rain. See [Elytra: chasing and air fights](#elytra-chasing-and-air-fights). |

### Cart PvP

Give a bot **TNT minecarts, rails, cobwebs, arrows and a bow or crossbow**, plus **flint and steel** unless the bow has Flame (a crossbow can't have Flame, so it always needs flint and steel). Any rail works: plain, powered, detector or activator. Put them in the bot's **inventory**, not its hand. Close to its target (about 3 to 5 blocks), it does what a cart player does, quickly:

1. A **cobweb** on them, so they're stuck.
2. A **rail** right beside them, on its side, and a **TNT minecart** on the rail.
3. With no Flame, **fire** on the ground just before the cart.
4. A step back, then a **burning arrow** into the cart: a Flame bow lights its own arrow, otherwise the arrow catches fire going through the fire. The cart goes off.

- A **crossbow** is kept loaded. It loads as the fight starts and again straight after each shot, so firing is a single click.
- Every step is the game's own: the rail, cart and fire are placed by using the item on the block, the arrow comes from the real bow, and the game's explosion does the damage. A cart blast is big, for the bot too, so give it **totems** and good armour.
- **Up close:** with its target right next to it, it cobwebs them where they stand, steps back to about 3 to 4 blocks, and goes from there. With no cobwebs it can't hold them, so it waits for a gap.
- **Rain** puts a burning arrow out, as for anyone, so bots don't try carts in the rain.
- It misses now and then, like a player, and has another go with a bow while the cart's still there.
- `cart.enabled` turns it off, `cart.cooldown` (`3`) is the least time between carts in seconds, and **Cart PvP** in a bot's settings switches it for one bot.

### Crystal PvP

Give a bot **end crystals** and **obsidian** (it uses obsidian or bedrock that's already there too). Within `crystal.range` (5 blocks) of its target, it fights the way a crystal player does:

- It puts obsidian down beside its target, places a crystal on top and hits it. Then the next one, several times a second.
- Everything is the game's own: real placements, real hits and the game's real explosion, so armour, Blast Protection and totems all count.
- Before each crystal it works out, the way the game does, how hard the blast would hit its target and itself: how far, and how much of each body the blast can see, after armour and enchantments. It picks the spot that hurts its target most for the least to itself.
- It never sets one off that would kill it without a totem in its hand, or that would cost it more than `crystal.max-self-damage` health (unless that would finish its target). Low on health itself, it only takes crystals that cost it little, and eats a golden apple when it can.
- It only places a crystal where it can also hit it (a player can place further than they can hit). If two in a row can't be set off, say because its target was knocked up out of the blast, it stops placing for a second instead of filling the ground with crystals.
- Made for **fast-crystal servers**, where a crystal can be hit the moment it's placed: a place and a hit take two ticks. `crystal.per-second` (`8`) sets how fast it goes (1 to 20).
- Give it **armour and totems**. Crystals hurt both sides, and a bot with no armour won't crystal at all, as nothing it could place would be worth it.
- `crystal.enabled` turns it off, and **Crystal PvP** in a bot's settings switches it for one bot. A config from before 6.0.11 had crystals switched off while they were reworked; it's switched on once, when it updates.

### Shulker boxes

Since 6.5.2 bots use shulker boxes the way PvP players do.

**Restocking (Medium and Hard).** A bot that runs low on something with a shulker box of it in its pack restocks: totems, golden apples, ender pearls, end crystals, obsidian, TNT minecarts, rails, arrows, XP bottles, wind charges, rockets or cobwebs. "Low" is 3 totems or fewer (`shulkers.low-totems`, the one in its hand counts), 4 golden apples, 16 crystals or obsidian, and so on. In a fight:

1. It gets clear: an ender pearl away if it has one and isn't too low for the pearl's damage, then running until whoever it's fighting is well back. Hemmed in, it fights instead.
2. It puts the box down beside it, looks at it and opens it. The lid opens as it does for a player.
3. It takes what it's short of, a stack at a time, as fast as a person shift-clicks. It counts what it still has and only fills up to the most it has carried since it got its gear, and leaves the rest in the box (6.6.3; before, it took every stack that fitted). A bot that never had much fills up to a sensible amount instead: a stack of XP bottles, crystals, obsidian or arrows, 16 pearls, golden apples, rails or cobwebs, 32 wind charges or rockets, 6 totems or TNT minecarts. When its pack is full it puts a stack of junk (dirt, cobblestone, gravel, netherrack, rotten flesh...) in the box to make room, then puts the rest of its junk away too. One stack of blocks stays, for building up and across.
4. It closes the box, breaks it with its best pickaxe and picks it back up. If it's attacked and has no time to break it, it leaves the box and comes back for it: when they're off it, or once the fight is over (6.6.3).

Out of a fight it does it where it stands. **6.5.3:** a few seconds after a fight it tops up whatever the fight used up, not just what's nearly gone (a quarter or more of the most it's carried), if there's room beside it. Packed in among other bots, it leaves it. It holds the box in its hand while its head turns down onto the spot, puts it down only once it's looking right at it, has a look over what's in it, then takes things out at a person's pace, one stack at a time, quicker the better the bot and slower out of a fight. It doesn't start with a pack too full for anything in the box (TNT minecarts don't stack, so each needs a square), and never leaves its own box on the ground over a full pack: the box waits on it till there's room. Hit while it's in the box, or with someone close enough to hit it, it closes up and breaks the box if that's quick, or leaves it and fights. A whole restock takes a couple of seconds. It does it at most once every `shulkers.restock-every-seconds` (45). The ready-made **Crystal** loadout carries a shulker box of totems, and **Cart** one of TNT minecarts, rails and arrows. Give your own kits and saves a box of what they use.

**Taking from shulker boxes (every level).** In a fight, a box someone has just put down, like the other player's re-gear, that a bot gets within reach of: it opens it and takes what it can use, the best first (totems, golden apples, pearls, crystals, good armour and weapons...), and leaves junk behind. Medium and Hard stop to fight when they're hit; Easy keeps grabbing. Pushed back by people walking into it, it keeps at an open box out to 8 blocks, as the game lets a player (6.5.3). It never takes from:

- a box put down more than `shulkers.steal-minutes` (5) ago, so the storage in people's bases is left alone
- its own box, or one put down by someone on its own side (its group or ally)
- a box put down by anyone it isn't fighting (6.5.3): bots all fighting the same players used to go for one of their own number's box
- a box behind a wall, or any box while it isn't fighting

`shulkers.steal: false` and `shulkers.restock: false` turn them off. The debug log says each time, with what was taken.

### Fighting back

Bots fight back:

- **Players:** when a player hits a bot, it hits back. This works whether the bot is standing about, roaming or patrolling. It never chases players in creative or spectator.
- **Bots:** when another bot hits it **on purpose**, it hits back. A stray sword sweep meant for someone else doesn't count, so a crowd of bots stays on its target.
- **Mobs:** when a mob attacks a bot that isn't fighting anyone (a zombie, a skeleton's arrow, an endermite from a pearl), the bot turns to it and hits it until it's dead, gone, or has left the bot alone for 10 seconds. A bot holding a place in a formation swings from where it stands; a free bot steps up to the mob. Players and bots always come first: the moment it has one of those to fight, it forgets the mob. It leaves the ender dragon, wither and warden alone.

**Caught off guard** (`combat.first-hit-cap`, `50`): a bot that isn't fighting anyone, and hasn't been hit for 15 seconds, can't lose more than half its health to the hit that starts a fight, a mace smash from the sky included. So it lives to fight back. Every hit after that is normal. Set the % it may lose (1 to 100); `100` turns this off.

**How hard bots hit** (`combat.damage-percent`, `100`): a bot's hit does what the same hit from a player does: the weapon, its enchantments, a critical, Strength and the target's armour all count, exactly as for you. Bots feel strong mostly because of what they carry, such as Strength II potions and Thorns III armour in the ready-made loadouts, and because they crit often. If they're too much for your players, lower this: `75` is three quarters (10 to 200). `mace.damage-percent` does the same for mace hits only, on top of it.

**One-hit players** (`combat.one-hit-players`, empty): player names listed here are killed by any hit from a bot, whatever the weapon. A bit of fun for a server's own players. Leave it empty for normal fights.

Once that fight is over, the bot goes back to what it was doing. Turn any of them off in the config (`combat.fight-back.players`, `combat.fight-back.bots` and `combat.fight-back.mobs`), or for one bot in its settings menu. For practice dummies that just take hits, turn off `players`.

A bot does one job at a time: fighting, roaming or patrolling. To give a busy bot a new job, or to open its gear, stop it first. FightBot tells you when, and what it's busy with, for example "Rd1 is fighting Blu".

Rather have new orders just take over? Set `orders.must-stop-first: false`. Then a busy bot drops what it was doing and starts the new job. (Opening its gear still needs it stopped.)

### When a fight ends

A fight is over when there's nobody left in it, and the bot is free again straight away:

- In a group fight, a bot moves on to the next opponent until the other side is beaten.
- **A target who dies is out of the fight (6.6.3).** Once everyone the bot was told to fight has died, the fight's over and it goes back to what it was doing. Before 6.6.3 it went after players again as they respawned: `combat.stop-after-kill: false` brings that back. `/fb hunt` keeps hunting either way, since that's what it's for.
- A target who leaves the server or is removed is dropped.
- A target who goes to another world, through a portal say, gets 30 seconds to come back. After that the bot gives up on them.

### Hardcore: dead bots stay as spectators

Normally a bot that dies leaves the game. With hardcore on, it **stays in the game as a spectator where it fell**, the way a player does in a hardcore world. It's still in the tab list, so you can see who has been knocked out of an event or a video.

- **Turn it on** for every bot with `death.hardcore: true`, or for one bot with its **Hardcore** switch in `/fb settings <bot>`. It's off by default.
- **A dead bot is out for good.** It can't be given orders or fought, and other bots ignore it. It still drops its items when it dies, as usual.
- `/fb list` shows who is dead. `/fb remove <bot>` takes one out, `/fb remove --dead` takes out all the dead ones, and `/fb remove --all` removes everyone.
- Spawning a new bot with a dead bot's name replaces the dead one.
- Dead bots leave when the server stops or FightBot reloads. A bot that joined by itself still counts towards `joining.max-bots` while it spectates.

### When hits don't land

If a bot keeps swinging but can't hurt anyone, FightBot tells you why, in chat and in the console:

- **PvP is off in that world.** On 1.21.9 and newer, run `/gamerule pvp true` in that world. On older versions, set `pvp=true` in `server.properties` and restart. FightBot's message tells you which.
- **The target is in creative or spectator.**
- **Another plugin is blocking the hits**, such as a no-PvP area, spawn protection or a login plugin. FightBot names the plugin it suspects.
- **Something else**, such as a scoreboard team with friendly fire off, god mode, spawn protection, or AuthMe holding a player who hasn't logged in.

It says so once, then waits longer and longer before repeating itself, so chat doesn't fill up.

### Shields

A bot with a shield in its offhand raises it when you're close, facing it and ready to swing, or falling on it with a mace. Once you've swung, it drops the shield to hit back.

The shield works exactly like a player's:
- It only blocks from the front.
- It only blocks once it's been up for a quarter of a second.
- An axe knocks it out for 5 seconds, so axes and stun slams work on bots.

Like a person, it reacts a moment late, and now and then it misses one. While it holds the shield up, it moves slowly and can't attack.

**How often** (`combat.shield-use`, `75`): the chance, in %, that it puts the shield up between its own swings. A hit it sees coming, it blocks a little more often still. `100` blocks at every chance, `0` only against a mace. Before 6.1.0 this was fixed at 55.

It gets the shield up **in time**: about half a second before your swing is charged, since a shield takes a quarter of a second to start working. It drops it the moment its own swing is ready, and can jump for a crit with the shield still up.

### Potions

A bot splashes potions at its own feet, the way a player does (6.4.9):

- **Healing** when it's low: below `potions.health-threshold` (`80`, as a % of its health). Before 6.4.9, FightBot couldn't tell what was in a potion on Paper 1.20.5 and newer, so bots threw healing potions at full health.
- **A buff** (speed, strength, fire resistance, regeneration...) when it hasn't got that effect on already. A side starting a fight doesn't all throw on the same tick.
- **Not with an enemy next to it (6.6.2).** A buff splashes everyone close by, so it waits until nobody off its side is within `potions.keep-clear` (`5`) blocks, for example on its way into a fight. `0` throws whoever's there. Healing potions only ever heal the bot.
- **Never a harmful one** at its own feet: harming, poison, slowness, weakness and the rest.

A **Potion of Freezing** goes at an enemy instead. See [Freezing](#freezing).

One bot throws at most one potion every `potions.cooldown-seconds` (`2`). `potions.enabled: false`, or the bot's own **Potions** switch, stops it. The debug log says which potion a bot threw and why.

### Freezing

New in 6.6.2, for Minecraft 26.4 and up (Deep Freeze). Potions and Arrows of Freezing slow whoever they hit, and hurt them once they're frozen through, like powder snow. On a server before 26.4 there's no Freezing and none of this happens.

- **Potions of Freezing.** A bot with a splash or lingering Potion of Freezing throws it at someone it's after who is **running off**, or who is **out of its reach**. It's lobbed as a player throws, with its own run behind it, so it goes about 6 to 10 blocks. It's never thrown where it would catch the bot itself or its own side, and never at someone frozen already. A splash one is used first, and a lingering one leaves a cloud.
- **Arrows of Freezing.** A bot picks its arrows: a harmful tipped arrow (Freezing first, then Slowness, Poison...) at someone who hasn't got that on yet, plain arrows otherwise. An arrow that helps (Strength, Healing...) is never shot at an enemy. `freezing.arrows: false` keeps it to plain arrows.
- **In a cloud of Freezing,** it gets out of it at a run, looking where it's going.
- **Frozen for a good while** (8 seconds or more left) **with milk**, it drinks the milk. Milk clears every effect, its own buffs too, as for a player.
- **Frozen through, with whoever froze it keeping their distance,** it backs off rather than standing slowed in the open.
- **Frostbites.** A bot hit by a Frostbite's ice balls fights back, as it does any mob that attacks it ([fighting back](#fighting-back)), from up to 22 blocks off.

| Setting | Default | What it does |
|---|---|---|
| `freezing.enabled` | `true` | All of it. |
| `freezing.throw-potions` | `true` | Throwing Potions of Freezing at enemies. |
| `freezing.arrows` | `true` | Harmful tipped arrows at enemies, Freezing first. `false`: plain arrows only. |
| `freezing.leave-clouds` | `true` | Getting out of a cloud of Freezing. |
| `freezing.drink-milk` | `true` | Drinking milk when frozen for a while. |
| `freezing.take-cover` | `true` | Backing off when frozen through by someone far off. |

### Axe fighting

- **Your shield goes up:** after a moment, the bot gets out its axe (from anywhere in its inventory, if it isn't already holding one) and hits your shield. That knocks it out for 5 seconds.
- **Then it punishes:** its sword comes back out for fast hits while your shield is down. A bot whose weapon is an axe gets a sword out of its inventory for this, if it has one (`combat.axe.punish-with-sword`). When your shield is back, the axe goes away again.
- **Crits with an axe:** axe players crit nearly every hit, because there's time to jump while the axe charges. Bots do too (`combat.axe.crit-chance`, 0.80).
- **Its own shield knocked out:** most of the time it backs off until it's back, still facing you, and hits you if you come after it (`combat.axe.back-off`).
- `combat.use-axe-swap` (or **Shield breaking** in a bot's settings) turns shield breaking on or off.

### Spears

**Off for now:** turn it on with `spear.enabled: true` (or for one bot, with **Spear fighting** in its settings). Then a bot holding a **spear** (1.21.11 and up) fights like a spear player:

- It keeps **2 to 4 blocks** off and **jabs**, since a spear can't hit anything closer than 2 blocks. Too close, and it steps back.
- A spear never crits, so it doesn't jump for them.
- Now and then, with you a few blocks off, it **lowers the spear and charges**. The faster you're closing when the tip meets you, the harder it hits.
- The jab, the charge and **Lunge** are all the game's own, so every spear and enchantment works as it does for you.
- `spear.charge: false` turns charging off, and keeps the jabs.
- **Lunge on foot.** With **Lunge** on the spear, a bot jabs at nothing to dash in at you from just out of reach, a few blocks off. When it's losing it dashes out again. Pearls are for further than that: a pearl in, then a lunge for the last few blocks. It's the game's own Lunge, so the rules are the game's: not gliding or in water, and not when it's too hungry. `spear.lunge: false` turns it off.

**Spear charges from the elytra.** With an **elytra and firework rockets** too, and [elytra flying](#elytra-chasing-and-air-fights) switched on, a spear bot charges from the air:

- **You're on the ground:** it takes off, flies out and turns, then comes back in low and fast with the spear lowered. Then it pulls up and comes round for another pass, until its rockets run out (`elytra.max-rockets`), and lands beside you.
- **You're flying:** it goes straight at you in the air with the spear lowered.
- The damage comes from how fast it's going when the tip reaches you, so at elytra speed one hit can **pop a totem**, even through armour.
- A bot with a **mace** dives with that instead. `spear.elytra-charge: false` turns spear charges from the elytra off.

### Elytra: chasing and air fights

**On since 6.6.2** for new configs. A server that had FightBot before keeps its setting: turn it on with `elytra.enabled: true`. Each bot also has **Elytra flying** in its settings. Give a bot an **elytra and firework rockets** (anywhere in its inventory):

- **Someone gets far away** (more than 24 blocks): it puts the elytra on, takes off, crosses to them on rockets, and glides down to land beside them. Its chestplate goes back on, and it fights on foot.
- **Someone flies off on an elytra:** it goes after them in the air, out to 256 blocks, leading where they're going, and hits them mid-flight with its weapon. A bot with a spear charges them with it. See [Spears](#spears). Mid-jump when they took off, it goes the moment it lands (6.6.2).
- **Bots without an elytra** run along underneath someone flying off, at a sprint, the whole way. From 6.6.3 they can also get up there:
- **On a trident, in the rain** (a Riptide trident, and something to land with): launch after launch, faster than you fly, hitting you as it goes by, until you land, it stops raining, or you're 200 blocks away (`trident.chase-flyers`).
- **On a wind charge:** when you fly over it 3 to 8 blocks up, it jumps up at you on a wind charge and hits you on the way past (`elytra.wind-leaps`).
- It levels off before the ground, so it lands without fall damage.
- **Won the fight in the air** (or told to stop)? It glides back down to where the fight was, circling down round the spot, and lands there with its chestplate back on, instead of drifting off. Stuck against a tree or a wall, it drops out of the glide and lands.
- A **mace** bot dives on you from the elytra instead. See [Mace](#mace). A **spear** bot makes spear runs at you. See [Spears](#spears).

| Setting | Default | What it does |
|---|---|---|
| `elytra.enabled` | `true` | Elytra flying at all (`false` before 6.6.2). Also **Elytra flying** in a bot's settings. |
| `elytra.chase` | `true` | Flying after players who get far away. |
| `elytra.chase-distance` | `24` | How far off someone has to be before it flies (12 to 200). |
| `elytra.air-fights` | `true` | Chasing and hitting players who are flying. |
| `elytra.max-rockets` | `8` | Rockets it may use on one flight. |
| `elytra.wind-leaps` | `true` | With no elytra: up at someone flying low over it, on a wind charge (6.6.3). |

### Bows and crossbows

Give a bot a **bow or crossbow and some arrows** (anywhere in its inventory). It shoots at players it can't hit with its weapon: further off than 8 blocks, or somewhere it can't walk to.

- It **draws**, then **aims ahead** of someone running and **high enough** for the arrow's drop, and lets go. The game does the shot, so Power, Punch, Flame, Infinity, Piercing, Multishot, Quick Charge and tipped or spectral arrows all work.
- **It picks its arrows (6.6.2):** a harmful tipped arrow (Freezing, Slowness, Poison...) at someone who hasn't got that on yet, plain ones otherwise, and never one that helps them. See [Freezing](#freezing).
- A **crossbow** loads first, then fires when it has a clear shot. It keeps a loaded crossbow loaded for next time.
- It moves slowly while it draws, like you. When you come close, its weapon comes back out.
- Its aim isn't perfect: it misjudges your speed a little and its hand isn't quite steady (`ranged.aim-error`).
- Arrows it walks over go back in its inventory.
- A bot carrying a [cart PvP](#cart-pvp) kit keeps its bow or crossbow for the carts.

| Setting | Default | What it does |
|---|---|---|
| `ranged.enabled` | `true` | Bows and crossbows. Also **Bow & crossbow** in a bot's settings. |
| `ranged.min-distance` | `8` | Closer than this, it fights hand to hand. |
| `ranged.max-distance` | `40` | Further than this, it doesn't shoot. |
| `ranged.aim-error` | `1.0` | How unsteady its aim is, in degrees. `0` never misses a still target. |

### Cobwebs

Bots handle cobwebs like players do:

- **Stuck in one**, a bot creeps at a quarter of its pace and can't jump out. Its water bucket washes out a web at its feet.
- **No hitting through a cobweb.** A player's swing stops at the first block outline in the way: a cobweb, even one round your own head. Bots are the same. With a web in the way it **cuts it first**: about half a second with a sword or shears (it gets one out of its inventory if it has one), much longer by hand. Then it hits.
- **Using them in a fight.** Give a bot cobwebs and it uses them now and then, like a good player (raise `cobwebs.how-often` for more):
  - **Feet trap:** someone close (1 to 4 blocks) gets a cobweb at their feet. Stuck, they're slow and easy to hit.
  - **Head trap:** straight after, one on top, round their head. They can't hit back until they cut it.
  - **Ahead of runners:** one in the path of someone running off.
  - **While healing:** one on someone chasing it while it backs off to heal.
  - **Cutting itself free:** stuck in a cobweb with its target out of reach, it cuts its way out with a sword or shears. Any web holding it counts, even one only at its edge (6.5.3).

| Setting | Default | What it does |
|---|---|---|
| `cobwebs.how-often` | `100` | How keen bots are on cobwebs (10 to 400). `100` is now and then, `50` half as often. Above `100` a bot doesn't hold on to its webs: at `200` someone close gets webbed within about 2 seconds. |
| `cobwebs.cooldown-seconds` | `2` | The least time between one cobweb and the next, at `how-often: 100`. |
| `cobwebs.trap-feet` | `true` | Cobwebs at the feet of someone close. |
| `cobwebs.trap-head` | `true` | Then one on their head. |
| `cobwebs.ahead-of-runners` | `true` | Cobwebs in the way of someone running off. |
| `cobwebs.while-healing` | `true` | Cobwebs on someone chasing it while it heals. |
| `cobwebs.cut-own` | `true` | Cutting its way out of a cobweb it's stuck in. |

The **Cobwebs** switch in each bot's settings turns all of this off for that bot.

### Knockback

Bots take knockback exactly like players. They fly the same distance, and sprint hits, Knockback enchantments and knockback resistance (netherite armour) all count. A bot knocked into the air can only steer a little, just like you.

### Water and rivers

Bots swim. A bot going after someone across a river swims over and climbs out on the far side.

- Like a player, a swimming bot can only climb out where the land is level with the water. It swims along the bank to a place where it can.
- A path, a bridge or a low spot a few blocks along beats a long swim, so bots take it.
- Shallow water is waded through.
- A drop into water is only jumped when the water is deep enough to land in safely. A shallow stream at the bottom of a drop is treated like any other drop.
- A target right beside the water, close enough to hit, is fought from the bank.
- Free roamers stay on dry land. One that ends up in the water anyway, knocked in say, swims to the nearest place it can get out.
- **A bot with nothing to do, out of its depth (6.5.0),** swims to the nearest dry land within 24 blocks and stands there. With no land that close, it treads water at the surface. Before, it sank to the bottom, came up for air when it ran low and sank again, all night.
- With building on, a bot may put a block down to climb out of a river with steep banks. It only does this when it's after a target, or on a route it's allowed to build along.
- **Water pouring off a ledge isn't a landing** (6.4.5). The drop under the waterfall counts, so bots bridge or go round instead of walking off. A bot standing in shallow water at an edge isn't swimming, so it can still jump or bridge out.

**Water buckets (6.4.5).** A bot that places water (to wash out a cobweb, or to land a big fall) goes back and picks it up, in a fight or not, while it's within 16 blocks. A bot that dies or is removed takes its water with it, so big fights don't leave water everywhere.

### Boats

Bots ride boats (6.4.13). Made for scenes on the water: a crew crossing the sea in boats to fight someone on a shipwreck.

- **Getting in:** push a bot into a boat and it gets in, the way mobs do. Two fit in a boat. Only a bot that's doing nothing gets in, so a bot fighting, walking a route or doing an action stays out.
- **Going somewhere:** give a bot in a boat an order (fight, march, protect, walk to a point, roam or patrol) and it paddles there. It works out a way across the water round islands and shores, and slows down for turns. A bot roaming freely paddles about on the water.
- **Getting out:** where its way goes on over land, at a dock, a beach or the side of a ship, it gets out and leaves the boat floating there. A boat that ends up on land, it gets out of. The bot riding along gets out with it, unless it has a job of its own somewhere else, when it gets out by itself.
- **Climbing aboard:** at a ship's side, a bot swims round to a ladder if there is one and climbs it. With no ladder, it places blocks against the hull and builds up (`building.pillar`).
- **Fighting from a boat** (`boats.fight-from-boat`): `smart` (the default) fights someone in another boat from its own boat, and gets out to go after someone on land, a dock or a ship. `stay` always fights from the boat; `get-out` always gets out and fights on foot.
- **Its own boat** (`boats.place-own`): a bot carrying a boat, with water between it and who it's after, puts the boat down, paddles across and leaves it on the far side. Bots only use boats they carry.
- **Steering it yourself:** `/fb action <bot> boat [seconds]` paddles straight ahead, `turn` steers, `stop` stops. Only the one in front steers.
- **Kept:** a saved scene brings bots back in their boats, a recording made in a boat is acted out in one, and after a restart or a reload bots are back in their boats.
- **Turning it off:** `boats.ride: false`, the **Rides boats** switch in `/fb settings`, or **Rides boats** in one bot's menu.

| Setting | Default | What it does |
|---|---|---|
| `boats.ride` | `true` | Bots get into boats they're pushed into. Also **Rides boats** in a bot's settings. |
| `boats.fight-from-boat` | `smart` | `smart`, `stay` or `get-out`, as above. |
| `boats.place-own` | `true` | A bot carrying a boat uses it to cross water to who it's after. |

## The settings screens

`/fb settings` (or `/fb edit`) on its own opens **every setting in `config.yml` as screens**. Since 6.4.4 the first screen is laid out so a new server owner isn't faced with everything at once:

- **Popular settings** comes first: the 23 settings most people change, on one screen. Difficulty (6.5.0), personality (6.5.1), health, damage, pearls, shields, maces, crystals, carts, drops, hardcore, skins, names, march width, bridging, whether a busy bot has to be stopped first, how many bots players see, staff notices, what a bot does after a replay, keeping bots over a restart, and (6.4.8) idle glancing about, where marchers look, and mining.
- **Every bot's switches** and **One bot's settings** sit beside it (below).
- **The twelve groups** the config is in are underneath, for everything else: Fighting; Weapons and PvP styles; Orders and groups; Marching and formations; Walking, building and mining; Roaming and patrolling; Who the bots are; Bots that join, and the Player Cannon; Filming; Voice and AI; Performance; The server (6.4.8: there were eight, and building was hidden under marching). Each one opens its sections, and each section its settings, with what each one does, what it is now and its default. A setting you've changed is yellow.
- **Quick actions** and the **Web editor** are along the bottom.
- **Every setting says what it does (6.4.5).** A choice lists each option with what it means, the one it's on marked in yellow: `building.only-own-blocks` shows what kit, true and false each do. Settings whose key says little have a plain name, like "Build only with blocks it carries" or "Bridge across gaps". The web editor shows the same.
- **Click a setting to change it.** A switch flips, a choice moves on to the next (shift-click: the one before), and anything else you type: a number, a name, a list (commas between), a key. **Right-click** puts it back to its default. A secret such as `identity.skin-api-key` is never shown; shift-right-click clears it. (The AI key is only ever set in `config.yml`, from 6.6.0.)
- **Typing it:** on 1.21.7 and newer a **dialog box** opens, with what the setting does, a box to type in, and Save and Cancel. On older versions a **sign** goes up over your head (nobody else sees it, and the block goes back afterwards): a number goes on the first line, and longer text, like a list or a command, can run across all four. Something too long for a sign, like a key, says to use `/fb web` or `config.yml` instead. Nothing is typed in chat any more.
- **It's saved at once:** written into `config.yml` with its comments kept, and the config is read again, as `/fb reload` would. Health, speed and damage only apply to bots spawned after. Staff are told what was changed, and by whom.
- **Every bot's switches:** the same switches as in a bot's own menu (pearls, shield, mace, hardcore...), for every bot at once. `/fb settings global` goes straight there. A bot whose switch you changed in its own menu keeps its own, and the screen says how many have. **Every bot's difficulty** (6.5.0) is there too: it changes the server's level, and shift-click puts every bot on it.
- **One bot's settings:** pick a bot, for its own menu (below).
- Changing anything needs the `fightbot.settings` permission (ops have it). Without it, `/fb settings` opens the bots to pick from, as before.
- **Turning the screens off (6.6.0).** In `config.yml`, `in-game-editor.enabled: false` turns these screens off, `in-game-editor.bot-settings: false` turns off every bot's own settings menu and switches, and `in-game-editor.settings.<group>: false` locks one of the twelve groups, so it can be looked at but not changed. Who can use which command is still up to permissions (LuckPerms).
- **Settings only `config.yml` can change (6.6.0):** who may use the screens and the web editor (`in-game-editor.*`, `web.*`), extensions (`extensions.*`), the AI key and where AI requests go (`ai.api-key`, `ai.base-url`), and the network link (`network.*`). Neither the screens nor the web editor can change these, so whoever has the server's files decides.

## The bot settings menu

Every bot has its own menu. Open it with `/fb settings <bot>` or `/fb edit <bot>`, or from **One bot's settings** in `/fb settings`.

Hover over the head at the top to see the bot's health, group, what it's doing and how many settings you've changed.

| Button | What it does |
|---|---|
| **Bring here** | Teleports the bot to you, facing the way you are. |
| **Go to bot** | Teleports you to the bot. |
| **Rename** | A dialog box (1.21.7 and newer) or a sign asks for the new name. Type `random` for a made-up one; leave it as it is, or Cancel, to keep the name. |
| **Clone** | A copy with a random name, the same gear and the same settings. Stays open, so you can keep clicking. |
| **Change group** | Moves it to another group, or **No group**. |
| **Open gear** | Its inventory. Stop it first if it's busy. |
| **Stop** | Stops whatever it's doing. |
| **Heal** | Back to full health. |
| **Update skin** | One of its group's skins, a different one each click, or its own skin back if it's out of a group. See [Group skins](#group-skins). |
| **Difficulty** | How well it fights: click for Easy, Medium, Hard; right-click puts it back on the server's level. It also shows the bot's [fighting style](#fighting-styles). See [Difficulty levels](#difficulty-levels) (6.5.0). |
| **Roam** / **Patrol** | Sets it roaming or patrolling. |
| **Reset settings** | Every switch goes back to the server's settings. |
| **Remove bot** | **Shift-click** to remove it, so it can't happen by accident. |

Renaming keeps everything: skin, gear, health, settings, group and fight. Minecraft doesn't let a player change their name while they're in the world, so behind the scenes the bot is swapped for an identical one with the new name. That's why you see it "join the game".

### Per-bot switches

Your `config.yml` sets how every bot behaves. These switches let one bot be different from the rest.

| Switch | What it controls |
|---|---|
| Ender pearls | Throwing pearls to chase and to escape. |
| Cobwebs | Placing cobwebs to trap and slow players. |
| Shield | Raising its shield to block hits. |
| Shield breaking | Switching to an axe to break a raised shield. |
| Water bucket | Washing out cobwebs and clutching big falls. |
| Potions | Splashing potions for the buff. |
| Mace combat | Pearling up and diving in with a mace. |
| Fights back: players | Hitting back when a player hits it. |
| Fights back: bots | Hitting back when another bot hits it on purpose. |
| Fights back: mobs | Hitting back at a mob that attacks it, when it isn't fighting anyone. |
| Pillaring | Going straight up when you're above it. |
| Bridging | Crossing gaps and water when there's no way round. |
| Mining | Breaking blocks in its way with a pickaxe. |
| Realistic ping | A wandering ping in the tab list. |
| Bow & crossbow | Shooting players out of reach. |
| Spear fighting | Jabbing and charging with a spear. |
| Elytra flying | Flying after far-off players, and fighting in the air. |
| Cart PvP | Cobwebbing players and blowing them up with a TNT minecart. |
| Crystal PvP | Placing end crystals by players and setting them off. |
| Hardcore | Staying in the game as a spectator when it dies, instead of leaving. |
| On the locator bar | Showing on players' locator bar (1.21.6+), so they can hunt it down. Off unless `performance.locator-bar` is on. |
| Rides boats (6.4.13) | Getting into a boat it's pushed into. See [Boats](#boats). |
| Drops items (6.4.4) | Dropping its gear when it dies. It starts out following `death.drop-items` and the world's keepInventory. Off, it drops nothing at all: everything it had just goes. |
| Leaves when idle (6.6.1) | Logging out by itself after a while with nothing to do. It starts out following `idle-despawn.enabled` (off). Off keeps this bot when idle bots leave; on lets this one go even with the server setting off. See [Idle bots leave](#idle-bots-leave). |

- **Glowing means on.** Click to flip a switch.
- **Right-click** hands a switch back to the server, so it follows `config.yml` again.
- Changes apply the moment you click. There's no save button.

A bot's settings belong to that bot. They're gone when it dies (after a restart, a bot comes back with them). To keep a setup, put it in a **save** (below).

## Equipment

Right-click a bot **in creative mode**, or use **Open gear** in its menu.

It's laid out like your own inventory:

| Where | What |
|---|---|
| Top row, slots 1 to 4 | Helmet, chestplate, leggings, boots |
| Top row, slot 6 | Offhand: a totem or shield |
| Top row, slot 8 | Main hand: its weapon |
| Second row | Panes, between its armour and what it carries |
| Rows 3 to 6 | Anything else (row 3 is where a player's hotbar would be) |

**Shift-click** things from your own inventory and they go where they belong: armour on, a shield or totem in the offhand, a weapon in its hand, the rest below. Armour slots only take the armour worn there. Saves and kits made before 5.17.3 are moved into this layout by themselves.

Only armour, the offhand and the weapon have fixed slots. Everything else can go **anywhere**, and the bot finds and uses what it carries:

- an axe
- food: eaten like a player eats it. Food fills its hunger, and the health comes back from that (fast while it's full up), so a hurt bot that isn't hungry heals by itself. In a fight it eats a golden apple first, for its effects; standing about, it saves them and eats ordinary food when it's hungry.
- cobwebs
- ender pearls
- a water bucket
- a mace and wind charges
- an elytra, and firework rockets
- a pickaxe
- bottles o' enchanting, to mend Mending gear
- a bow or crossbow, and arrows
- a spear (it can be the weapon too)
- TNT minecarts, rails and flint and steel, for [cart PvP](#cart-pvp)
- end crystals and obsidian, for [crystal PvP](#crystal-pvp)

### Wear and mending

Bot gear wears out and breaks like yours: the game wears it down the same way, a point for each hit taken on armour and each hit with a weapon. Before 6.4.9 FightBot wore it down a second time on top, so it broke sooner than yours would. `gear.durability: false` stops a bot's gear wearing at all. When something breaks, the bot puts on the best spare in its pack (`gear.replace-broken`). A bot wearing **Mending** gear, with **bottles o' enchanting** anywhere in its inventory, mends like a player: it throws the bottles down in front of itself and picks up the XP. The repair is the game's own, so a worn-out netherite set takes over a hundred bottles.

- `gear.mending-throw-speed` (`0.5`): how hard it throws each bottle.
- `gear.mending-throw-angle` (`45`): how far down it throws. `0` is straight ahead, `90` is at its feet.
- `gear.repair-after-fight-seconds` (`30`): a bot standing about gets its gear back to full this long after its last fight. A bot that never fought, like a practice dummy, always has full gear.

A bot mends until its Mending gear is back above 60%, or it runs out of bottles (20 seconds at most), backing off from you while it does. Hurt, it eats a gapple first, then goes back to the bottles. Bottles come in bursts with a short pause (`gear.mending-burst`).

### Keeping its gear like a player

Since 6.5.2 a bot looks after its gear in a fight, one piece at a time and about a second apart, the way a person right-clicks a piece on from their hotbar:

- **The best armour it carries goes on** (`gear.wear-best-armour`). Protection counts as well as what the armour's made of, so a Protection IV diamond chestplate beats a plain netherite one. An empty armour slot is filled from its pack too.
- **Nearly broken gear is saved** (`gear.save-durability`, 20). A piece of armour or a weapon without Mending that's this close to breaking is swapped for a spare of the same kind it carries, and kept for later. Gear with Mending stays on: the bot mends it with XP bottles. `0` lets each piece wear out.
- **Totems and shields** (`gear.totem-swap`). With a shield in its offhand and a totem in its pack: `auto` (the default) has Easy bots always hold the totem, while Medium and Hard keep blocking with the shield, swap to the totem when their health drops to `gear.totem-swap-health` (50%) and swap back once it's well up again. `always` has every bot hold the totem, `low-health` has every bot swap like Medium and Hard, and `off` never swaps by itself.

## Kits and saves

`/fb kits` opens one screen, with **Kits** on one side and **Saves** on the other. `/fb loads` goes straight to the kits and `/fb saves` straight to the saves, each with a door (Back) to the screen with both; Esc closes it. Everything in them survives restarts.

**Pages (6.6.2).** Each screen shows 7 at a time, with arrows in its top corners to go between pages. It always opens on page 1, and a new page only turns up once every slot before it is filled, up to 14 pages: 98 kits and 98 saves. The slots are numbered across the pages, 1 to 7 on page 1, 8 to 14 on page 2 and so on, so `/fb kit Bob 9` gives Bob the second kit on page 2. A command can use any slot on the pages there are; a slot further on says it isn't open yet. `kits-and-saves.max-pages` (14) sets the most pages. Lowering it never hides a page that already has something on it.

**Names (6.6.2).** Under each kit and save are **Delete** and, under that, **Rename**. Rename asks for a name of up to 32 characters, in a dialog box on 1.21.7 and newer or on a sign before that. The name goes on its book, and in messages: "Bob is now carrying kit 8 (Mace PvP)". A `-` on its own takes the name away. Commands still use the slot's number. Filling a slot again keeps its name; deleting it drops the name.

A kit changes the gear on bots you already have; a save spawns new bots with gear and settings together. More in [Which one should I use?](#gear-a-kit-a-save-or-a-ready-made-loadout)

### Ready-made loadouts

Six loadouts come with FightBot, on the bottom row of the kits and saves screens, on every page. Click one in **Kits** and pick the bots to give it to; click one in **Saves** and a new bot spawns wearing it. Nothing to fill in first.

| Name | Fights with |
|---|---|
| `diamond-sword` | Diamond sword and axe, shield, cobwebs, pearls, gapples, strength potions, a diamond pickaxe. Diamond armour with Protection II, Feather Falling II on the boots and Respiration I on the helmet (6.5.0). |
| `netherite-sword` | Netherite sword, cobwebs, pearls, gapples, lots of strength potions. Netherite armour with Protection IV, leggings too (6.5.3: they had Blast Protection). |
| `mace` | Mace with Wind Burst, an elytra and firework rockets, wind charges, pearls, cobwebs, totems. Netherite armour with Thorns. |
| `crystal` | End crystals and obsidian, XP bottles, lots of totems and a shulker box of 27 more for [restocking](#shulker-boxes) (6.5.2). Netherite armour, Blast Protection IV on the leggings. |
| `cart` | TNT minecarts and rails, a crossbow, flint and steel, totems, and a shulker box of TNT minecarts, a stack of rails and a stack of arrows (6.5.2). Netherite armour, Blast Protection IV on the leggings and (6.5.3) the boots. |
| `trident-mace` | A Riptide III trident and a Wind Burst mace for [trident mace](#trident-mace), two water buckets, wind charges, pearls, cobwebs, totems and strength potions. Netherite armour with Thorns (6.6.3). |

All the armour has Mending and Unbreaking III, and none of them put potion effects on a bot. The Netherite kits' enchantments are at their normal maximum, and each carries a Netherite pickaxe with Efficiency V. The commands take their names too: `/fb kit Bob mace`, `/fb save crystal`, `/fb kit --all cart`. They can't be changed or deleted. Anything a Minecraft version doesn't have is left out.

### Kits: re-gear bots you already have

| Command | What it does |
|---|---|
| `/fb saveload <bot> [slot]` | Stores a bot's gear as a kit. Leave out the number to use the first free slot (a new page's first, once the others are full). |
| `/fb kit <bot> <slot\|ready-made>` (or `load`) | Gives one bot the kit, replacing what it carries. |
| `/fb kit --all <slot\|ready-made>` | Gives every bot the kit. Busy bots are skipped, and FightBot tells you how many. |
| `/fb kit --group <group> <slot\|ready-made>` | Gives a whole group the kit. |
| `/fb delload <slot>` | Deletes a kit. |

In the screen, click a kit, then click as many bots as you like. Each one drops off the list once it has the kit. Close the screen when you're finished.

### Saves: spawn new bots already set up

| Command | What it does |
|---|---|
| `/fb savegear <bot> [slot]` | Stores a bot's gear **and settings**. Leave out the number to use the first free slot. |
| `/fb save <slot\|ready-made> [--amount <count>\|--name <name>]` | Spawns bots from a save, or wearing a ready-made loadout: `/fb save mace --amount 10`, or `/fb save mace --name Steve` for one with that name. It takes every `--` word `/fb spawn` does (6.5.2): `/fb save crystal --amount 5 --difficulty 3 --group red --location 0 64 0`. A level given here wins over the one in the save. |
| `/fb delsave <slot>` | Deletes a save. |

A save only remembers the settings you changed on that bot, so later config changes still reach everything else. Hover over a save to see which settings its bots spawn with.

**Potion effects:** saves and kits keep the bot's potion effects too, so a bot saved while invisible comes out invisible. Give the effect first, then save: `/effect give <bot> invisibility infinite 0 true` (`true` hides the particles), then `/fb savegear <bot> 1`. Effects keep their level and time left (or last forever, given with `infinite`). Bots also keep their effects over a restart or reload.

## Groups

Bots **and players** can be in a group, one group at a time; adding one that's in another group moves it.

**Teams.** Players in a group are on the team with its bots. In a group fight, the other side goes after them too, so 3 against 300 works: all 300 go after the 3. With `groups.friendly-fire: false` (the default), a bot never fights back against someone in its own group, player or bot, and won't use a crystal or a TNT cart that would blow up a teammate. `true` lets teammates fight back.

**When a bot dies** it leaves its group. With `groups.keep-after-death: true` (off by default) it keeps its place: spawn a bot of that name again (`/fb spawn --name <name>`, or `/fb scene load`) and it's straight back in the group. With [hardcore](#hardcore-dead-bots-stay-as-spectators) on, a dead bot spectating stays listed in its group. `/fb grouplist <group>` marks members who are dead or not in the game. `/fb remove` and `/fb groupremove` still take a bot out.

**Adding a bot to a group that's busy:** a free bot joins in with whatever the group is doing together: roaming, patrolling or a fight. A busy bot keeps at its own job and goes with the group's next order once it's free. With `orders.must-stop-first: false` it drops its job and joins in straight away. A bot can't join a group that the route it patrols is hunting.

| Command | What it does |
|---|---|
| `/fb groups` | Opens the groups screen. |
| `/fb groupcreate <name>` | Makes a group. |
| `/fb groupadd <group> <bot\|--player <player>>` | Puts a bot, or an online player, in it. A plain name is a bot; a player goes after `--player` (6.4.4). |
| `/fb groupadd <group> --all` | Puts in every bot that isn't in a group yet. Bots already in a group stay where they are. |
| `/fb groupadd <group> --group <other>` | Moves everyone in another group, bots and players, into this one. The other group stays, empty. |
| `/fb groupremove <group> <bot\|--player <player>>` | Takes a bot or a player out. |
| `/fb groupdel <group>` | Deletes a group. Its bots are freed. |
| `/fb grouplist [group]` | Lists groups, or one group's members, marking any that are dead or not in the game. In game, this opens the screen. |
| `/fb groupcheck <bot>` | Which group a bot is in. |
| `/fb groupchange <group> <new name>` | Renames a group. Its skins folder is renamed with it. |
| `/fb spawn [count] --group <group>` | Spawns bots straight into the group, wearing its skins (6.4.14). |
| `/fb updateskin <bots>` | Puts on one of the group's skins now, or a bot's own skin back if it's out of a group (6.4.14). |

Groups keep their names across restarts. Bots that come back after a restart are back in their group, and players stay in theirs until they're taken out.

**In the groups screen,** click a group, then **Add a bot**. Click bots one by one, or add lots at once:

- **Add every free bot:** every bot that isn't in a group yet (the same as `groupadd <group> --all`).
- **Add every bot:** every bot that isn't in this group, taken out of any other group.
- **Move another group in:** pick a group, and everyone in it, bots and players, moves to this one (the same as `groupadd <group> --group <other>`).

Each one joins in with whatever the group is doing together, as if added by itself.

### Group skins

New in 6.4.14. Every group has a skins folder of its own, `plugins/FightBot/skins/groups/<group>/`, made when the group is. Put either or both in it, then run `/fb reload`:

- **Skin images:** 64×64 `.png` files. They're signed in the background, a few seconds each, whatever `identity.skin-source` is set to.
- **`names.txt`:** Minecraft account names, one a line. The bots wear those players' skins.

A bot wears one of its group's skins when it **spawns in the group**: `/fb spawn 5 --group red`, a name kept in its group, or a bot coming back in the group after a restart, a reload or a scene. Bots already in the game change when you update their skin:

| Way | What it does |
|---|---|
| **Update skin**, in a bot's menu | A bot in a group with skins puts on another of them, a different one each click. A bot out of a group goes back to the skin it had before. |
| **Update every bot's skin**, in every bot's switches | The same for every bot. |
| `/fb updateskin <bots>` | The same, from a command. |

The bot doesn't leave the game for this: it changes where it stands, carrying on with whatever it was doing.

| Setting | Default | What it does |
|---|---|---|
| `groups.skins.change-on-join` | `false` | A bot added to a group with skins puts one on straight away, rather than at its next spawn. |
| `groups.skins.restore-on-leave` | `false` | A bot taken out of its group (or whose group is deleted) goes back to the skin it had before, rather than keeping the group's. |

A group with an empty folder uses `identity.skin-source` like any other bot, and the skins folder itself works just as before. `/fb skins` shows how many of each group's skins are ready.

### Group fights

| Command | What it does |
|---|---|
| `/fb groupfight <group> <group>` | Two groups fight as one-on-one duels. Each bot takes one opponent until one falls, then picks the next. |
| `/fb groupstop <group> [group]` | Stops one group, or both sides of a fight. |

A group going after a player or a bot is `/fb fight --group <group> <player>` or `/fb fight --group <group> --bot <bot>`. (`/fb groupfight <group> <player>` still works, for older scripts.)

## Allies

An **ally** (6.4.13) is a group of groups: groups on one side, given orders with one command. Say one group of yours walks a route and another wanders about: put both in an ally, and `/fb allyfight navy pirates` sends them all in at once.

- **One side.** Groups in an ally never fight each other (with `groups.friendly-fire` off, the default), and a roaming or patrolling bot that's attacked gets help from the other groups in its ally nearby, as well as its own (`allies.help-each-other`, on at first).
- **`--ally <ally>` works wherever `--group` does.** `/fb roamingfree --ally navy`, `/fb march --ally navy`, `/fb stop --ally navy`. Each group in the ally carries it out on its own, so two groups sent roaming roam as two squads.
- **Only groups go in an ally,** one ally at a time: adding a group to another ally moves it. Players come in through their groups.
- **Patrols can hunt an ally:** a route's target can be a whole ally (`/fb patrollingtargetadd <route> --ally <ally>`). A group can't join an ally that a route it patrols is hunting.
- Allies are kept with your groups, across restarts. Renaming or deleting a group changes its ally to match.

| Command | What it does |
|---|---|
| `/fb allies` | Opens the allies screen. The groups screen has an **Allies** button too. |
| `/fb allycreate <ally>` | Makes an ally. |
| `/fb allyadd <ally> <group>` | Puts a group in it. |
| `/fb allyremove <ally> <group>` | Takes a group out. |
| `/fb allydel <ally>` | Deletes an ally. Its groups stay, on their own. |
| `/fb allylist [ally]` | Lists allies, or one ally's groups. In game, this opens the screen. |
| `/fb allycheck <group\|bot\|player>` | Which ally a group is in (or a bot's or player's group). |
| `/fb allychange <ally> <new name>` | Renames an ally. |
| `/fb allyfight <ally> <ally\|group\|player\|--bot <bot>>` | Against another ally or a group: one-on-one duels, like a group fight. Against a player or a bot: everyone goes after them. |
| `/fb allystop <ally> [ally]` | Stops everything the ally's bots are doing, or both sides of a fight. |

**In the allies screen,** click an ally for its groups. From there, **Add a group**, **Stop the ally**, **Roam** or **Patrol**, each group on its own. A group's own screen has an **Ally** button to put it in one, move it, or take it out.

| Setting | Default | What it does |
|---|---|---|
| `allies.help-each-other` | `true` | A roaming or patrolling bot that's attacked gets help from the other groups in its ally nearby. `false`: only its own group. |

## Roaming and patrolling

Bots can walk a **route**, or wander about **freely**, when they aren't fighting. Routes are shared between roaming and patrolling. The route and point commands work with either prefix (`roaming…` or `patrolling…`).

A route, free roaming, a patrol or a recording? See [Moving bots about](#moving-bots-about).

### Making a route

1. `/fb roamingroutecreate park` makes a route called `park`.
2. Stand on each spot and run `/fb roamingpointset park`. Each run adds the next point.
3. To move a point to where you're standing, use `/fb roamingpointset park <number>`. To delete one, use `/fb roamingpointdel park <number>`.

**Or make it by walking it:** `/fb roamingpointtool park` makes the route if it's new and lends you four things in your hotbar. Once a route exists, `/fb pointtool park` gives you its tool too (6.4.10: `/fb pointtool` with a name that isn't a route makes a single point instead - see [Points](#points-walking-and-marching-somewhere)).

| Item | Right-click |
|---|---|
| Emerald | A point where you stand. |
| Red dye | Takes the last point back. |
| Lime dye | Done. Your hotbar comes back. |
| Barrier | Cancel. The points you put down this time are taken back too. |

While you work, the route is drawn in the air for you only: a spark at each point (the first one blue) and a line on to the next. The tools can't be dropped, moved or placed. Your hotbar also comes back if you leave or die. The point tool and the point commands make the same routes, so you can mix them.

`/fb roaming` or `/fb patrolling` opens the same things as screens.

### Roaming

| Command | What it does |
|---|---|
| `/fb roamingstart <bot\|--all\|--group <group>> <route> [loop\|back\|stop]` | Walks the route. At the end it loops, walks back, or stops. |
| `/fb roamingfree <bot\|--all\|--group <group>>` | Wanders about near where it is, pausing now and then. |
| `/fb roamingfree --group <group> apart` | Every bot in the group wanders its own way, in random directions, instead of together as a squad. |
| `/fb roamingfree --group <group> together` | Together as a squad, even with `roaming.free-apart: true`. |
| `/fb roamingstop <bot\|--all\|--group <group>>` | Stops roaming. |

A group sent on a route walks it together, as a squad. A group sent free roaming does too, behind a leader, unless you add `apart`. With `roaming.free-apart: true` (6.4.8, off at first), a group sent free roaming always spreads out, each its own way, so you can put every bot in one big group and still have them wander about at random. If a roaming bot is attacked, it fights back, then goes back to its walk.

**Free roaming (6.4.8):** roamers pick spots out in the open that they can walk to in a straight line, so they don't stand walking into walls. If there's no way to the spot they picked, they pick another. A crowd roaming in one place spreads out over more ground (200 bots over about 64 blocks), instead of all bumping into each other in a small circle. A roamer that no player is near enough to see stands about until someone comes (`performance.unseen-roamers-rest`). That costs the server almost nothing.

Free roamers now and then stop to look at a bit of grass. With Mining on, ones carrying a pickaxe sometimes pull it up. They don't go swimming. In the config:
- `roaming.free-radius` sets how far a free roamer strays.
- `pause-min-seconds` and `pause-max-seconds` set how long it stands about between strolls.
- `point-pause-seconds` sets how long a route walker waits at each point.
- `stop-at-points: false` (6.4.4) walks a route straight on through each point, turning as it goes, without stopping or waiting. It reads as someone walking a path rather than going from mark to mark. The end of the route still loops, turns back or stops as you said. 6.4.8: it no longer slows almost to a stop at each point (stop, go, stop, go along points close together). It turns for the next one the moment it gets there.

### Patrolling

A patrol walks a route and goes after **that route's targets**, and only those. After the fight it goes back to its route. Targets who are gone (logged off, removed, or a group that was deleted or emptied) come off the route once nobody is patrolling it. While a patrol runs, it keeps them, and goes after them again when they're back.

| Command | What it does |
|---|---|
| `/fb patrollingtargetadd <route> <player\|--bot <bot>\|--group <group>\|--ally <ally>>` | Gives the route's patrols a target. A plain name is a player (6.4.4). An ally is every group in it (6.4.13). |
| `/fb patrollingtargetdel <route> <name>` | Removes a target. |
| `/fb patrollingtargetlist <route>` | Who the route's patrols hunt. |
| `/fb patrollingstart <bot\|--all\|--group <group>> <route> [loop\|back\|stop]` | Patrols the route. Started from a group's or a bot's menu on a route that has no targets yet, the route's targets screen opens straight after, so you can pick who they patrol for (6.4.8). |
| `/fb patrollingstop <bot\|--all\|--group <group>>` | Stops patrolling. |

`patrolling.spot-range` sets how close, and in sight, a target has to be before it's spotted. `patrolling.give-up-seconds` sets how long a target can stay out of reach before the patrol goes back to its route.

## Skins

Choose where skins come from with `identity.skin-source` in `config.yml`, then run `/fb reload`:

| Setting | What bots wear |
|---|---|
| `random` | **The default.** FightBot's own skins: about 970 that come in the jar already signed (ready at once, nothing to download), a few looked up from Mojang, and real names with their own skins that it finds by itself. There's nothing else to do. See [Names with their own skins](#names-with-their-own-skins). |
| `folder` | Your own skin images. Put skin `.png` files (64×64, or old-style 64×32) in `plugins/FightBot/skins/`. |
| `mojang` | The skins of real accounts. List their usernames under `identity.skin-names`. |
| `none` | Plain Steve and Alex. |

`random` is the default from 6.0.1. A config still on `none`, the old default, is switched to `random` once when it updates. Set it back to `none` and it stays.

**Type `/fb skins` in game at any time.** It shows your current setting, how many skins are ready, what's still in progress, and anything that went wrong.

**Skins for a group:** a group can have skins of its own, in `plugins/FightBot/skins/groups/<group>/`. See [Group skins](#group-skins).

Skins work the same on both builds. On Spigot and CraftBukkit, the bot heads in the menus show each bot's skin too.

### About signing (the "wait" messages)

Minecraft only shows a skin that Mojang has signed. In `folder` mode, FightBot sends each image to a free signing service (MineSkin) the first time it sees it. It keeps the result, so each image is only ever signed once.

The free service takes a few images at a time. **When the console says the service asked FightBot to wait, that's normal.** Nothing is broken and there's nothing to do. FightBot waits for as long as it's asked, then carries on by itself until every image is signed, with a line like `Signed skin 4 of 12` for each one. If the service stays busy for a very long time, FightBot takes a break and signs the rest on the next restart or `/fb reload`.

- Until the first image is signed, new bots look like Steve or Alex. After that, each new bot wears one of the images signed so far.
- A bot keeps the skin it spawned with. One that comes back after a restart gets a new skin if its old one isn't from the current `skin-source`.
- Want it faster? Get a free API key at [mineskin.org](https://mineskin.org) and put it in `identity.skin-api-key`.
- If an image can't be signed, FightBot names it and says why. The usual reason is that it isn't a real 64×64 skin. Fix or remove the image, then `/fb reload`.
- Added images while the server is running? Run `/fb reload`.

Already have signed skin data? Save it as a small `.yml` file in the skins folder, with a `value:` line and a `signature:` line. The `README.txt` in that folder explains how.

### Names with their own skins

With `skin-source: random`, FightBot finds more skins by itself. **While nobody is on your server** (bots don't count), every 10 seconds it:

1. Makes up a few names, the same way it makes up bot names (`jake2011`, `SleepyPanda`...).
2. Asks Mojang which of them are real accounts, and what they wear.
3. **No account, no skin, or one of the game's default skins** (Steve, Alex and the other seven)? It skips the name. A skin worn by lots of accounts is skipped too.
4. **A skin of its own?** It keeps the name and its skin.

Then, with `name-source: random` (the default), **new bots get those names, each wearing its own skin**. Bots named another way (from `botnames.yml`, or numbered) keep their names and wear one of the skins instead. A name you type yourself is different: see below.

- It keeps at most one name each time, so up to 360 an hour. Fewer when the names it tries have no skin of their own.
- Everything it finds is kept in `skins/cache/names.txt`, so no name is checked twice. Delete the file to start over.
- Until some are found, new bots get a made-up name and one of the built-in skins.
- Names found by 5.20.3 and older came from the old Minecraft-themed made-up names (`BlockBuddy22`, `CreeperKidYT`). Bots don't get those names any more, but their skins are still worn. They don't count towards `max`, and they make room for new ones once it's reached.
- **The console says when it finds some:** the first one straight away, then one line every 10 minutes at most (*"Found 8 more names with their own skin (42 in all)."*).
- `/fb skins` shows how many it has found, how many are new since the server started, and what it's doing. If it's waiting for players to leave, it says who's on.
- These are real people's names and skins. If the real owner joins your server, the bot steps aside, the same as with any other name.
- Rather not see a certain skin? Add it to `identity.skip-skins`: the long code at the end of its `textures.minecraft.net` address, or the whole address.
- **`/fb skins names`** lists every name it found, with a click-to-copy button (Paper build), and saves them all to `skins/found-names.txt`.

| Setting | Default | What it does |
|---|---|---|
| `identity.find-skins.enabled` | `true` | Finding more skins. |
| `identity.find-skins.every-seconds` | `10` | How often it looks (5 to 3600). |
| `identity.find-skins.only-when-empty` | `true` | Only while nobody's on. `false`: it keeps looking while players are on too. |
| `identity.find-skins.max` | `5000` | It stops once it has found this many (up to 50000). |

`skin-source: name` from 5.18.0 is now part of `random`. An old config is switched over by itself, and the names it found are kept.

### A name you type

`/fb spawn --name Dream` (or `/fb save 1 --name Dream`): when the name you type is a real Minecraft account, the bot wears **that account's skin**, and its cape if it has one. Spawn a bot with your own name from an alt account and it looks just like you. This is `identity.skin-from-name`, on at first, and it works with any `skin-source` except `none`.

- The first time, FightBot asks Mojang, which takes a second or so (never more than 4; after that the bot spawns with a skin as usual). The skin is then kept in `skins/cache/`, so the next bot with that name is instant.
- **Scripts don't wait.** From the console, a command block or another plugin, the bot spawns straight away (so `/fb spawn --name Guard1` followed by `/fb kit Guard1 mace` keeps working), and the skin is looked up behind it: the next `Guard1` wears it. Only a player typing the command waits for the skin.
- A name with no account behind it gets a skin like any other bot, and isn't asked about again for half an hour.
- Random names (`--random`, a number) are left to `skin-source`.
- `identity.protect-real-names` still refuses the name of someone who has played on your server.
- Some people would rather not see their name and skin on a bot: `identity.skin-from-name: false` turns it off, and typed names get a skin like any other bot.

### Capes

Minecraft only shows real capes, ones Mojang gave an account, so a cape can't be made from a picture. Bots wear capes that **come with a borrowed skin**: built-in skins, found names (`random`) and `skin-names` accounts (`mojang`) that had a cape on.

- `identity.capes.enabled` (`true`): capes at all.
- `identity.capes.chance` (`30`): how many bots in 100 wear one, as near as the skins it has allow.
- `/fb skins` shows how many found names have a cape.

`mojang` and `random` mode download skins in the background the same way. The first bots after a fresh start may look plain for a moment. Mojang also asks for a short wait sometimes, and that's normal too.

## Names

Choose how `--random` names are made with `identity.name-source`:

| Setting | Names |
|---|---|
| `random` | Made-up names that look like real players' names, like `jake2011`, `SleepyPanda`, `itz_ava` or `NoahPlays`. Never a short "rare" name. This is the default. |
| `file` | Picked from `botnames.yml`. |
| `numbers` | Numbered names, from `identity.number-format`. |

Number patterns use `%<digits>n` for one random character from those digits, and you can chain them. For example, `Bot%01n%01n` gives `Bot00`, `Bot01`, `Bot10` or `Bot11`. Watch how many names a pattern can make: `%01n` only has two, so a third bot gets a made-up name instead, and FightBot tells you why. The older style also works: `%03d` gives a random number padded to three digits, like `042` or `517`.

With `file`, if `botnames.yml` is empty or every name in it is taken, bots get made-up names, and FightBot says so in chat.

`identity.protect-real-names` (on by default) stops bots taking the name of anyone who has played on your server. Turn it off to let bots use those names too, for example on a scripted server. Online players, AuthMe and nLogin accounts, and banned names are still off-limits.

### Names for a group

New in 6.6.0. A group can have names of its own: put a `botnames.txt` in its folder, `plugins/FightBot/skins/groups/<group>/`, one name a line (3 to 16 letters, numbers and `_`). `/fb spawn 5 --group red` then names the bots from it, in a random order. When every name in it is taken, the rest get the usual names, and FightBot says so in chat. Names that aren't allowed are skipped, and the console says which.

### Returning players

Every bot joins as a newcomer at first, so plugins that greet first-time players or send them to a first-join spawn world treat it as one every time. Turn on `identity.returning-players` (6.4.10, off at first) and **a bot whose name has been on your server before joins as a returning player**: ArenaBot spawned again is a player coming back, not a new one. Multiverse's first-spawn, EssentialsSpawn's newbie spawn and "welcome to the server" messages then leave it alone.

- Its gear, position and the rest still start fresh: only "has played before" changes.
- The names that have joined are kept in `plugins/FightBot/returning.yml`. Take one out to have it join as new again. Names from before 6.4.10 are found in the server's own list of who has joined.

## Kicks and bans

Bots are players, so they can be kicked and banned like players.

- **`/kick <bot>`** removes the bot, the same as `/fb remove`.
- **`/ban <bot>`** removes it, and the name can't be spawned again until you run **`/pardon <bot>`**. FightBot tells you this if you try.
- Bans from plugins that keep their own ban list, like LiteBans, still remove the bot. Only the server's own list stops the name being spawned again.
- **Ban plugins** work too. This includes death-ban plugins like the Unstable SMP ones, which kick and then ban a player who dies. The bot is removed, and its name stays banned until it's pardoned.
- Random names skip banned names.

Some kicks are ignored for bots, because they can only be about a real player's game:

- flying, lag and odd packets
- idling
- turning down the resource pack
- the whitelist (bots skip it)
- IP bans (every bot shares one address, so one IP ban would take them all)

FightBot notes this in the console the first time it happens.

## Other plugins

FightBot checks what's installed at startup and says, in the console, anything that affects bots.

- **AuthMe:** bots can't type a password, so FightBot logs its own bots in as they join. It only does this for bots, and no AuthMe accounts are made. A name that has an AuthMe account belongs to a real player, so it can't be used for a bot.
- **nLogin:** nLogin sets each player up while they connect, and a bot never connects the way a player does, so nLogin can't log it in. Instead, as each bot joins, FightBot puts its name on nLogin's list of names that skip the login (`limbo.unrestricted.nicknames`, which nLogin has for plugins that make players). The name is only in nLogin's memory, never written to its config, and it comes off the list when the bot leaves. Nothing goes into nLogin's accounts. A name that already has an nLogin account belongs to a real player, so it's never used for a bot. Tested with nLogin 2.0.24.
- **SimpleLogin:** bots can't type a password, so FightBot marks its own bots logged in as they join, and takes off the blindness and frozen walking speed SimpleLogin puts on new players. Nothing goes into SimpleLogin's accounts. SimpleLogin keeps accounts by player ID, and a bot's ID is FightBot's own, so a bot can never use a real player's account.
- **Other login plugins** (LoginSecurity, LibreLogin and others): these hold players who haven't logged in, and bots can't log in. If bots won't fight, that's why.
- **PacketEvents** (on its own or inside GrimAC): it tries to kick players whose connection it can't hook, and bots have none. FightBot stops that kick, for bots only.
- **ViaVersion:** its "Could not find UserConnection" warning when a bot joins is harmless.
- **ProtocolLib** and other plugins that hook every player's connection (StaffPlusPlus, MTVehicles, FastLoginPlus): from 6.5.4, a bot's connection looks like a player's to them, with the same named parts and the address `127.0.0.1`, so they work with bots instead of throwing errors as each bot joins. Tested with bots joining and fighting alongside ProtocolLib, MTVehicles, FastLoginPlus, LuckPerms, Vault, WorldGuard, FastAsyncWorldEdit, PacketEvents, GrimAC, EssentialsX, TAB, PlaceholderAPI, Geyser and Floodgate. See [Troubleshooting](troubleshooting.html) if one still does.
- **Anticheats:** they judge players by what their game sends, and bots have no game. Some flag a bot for packets "out of order" or missing whenever it fights. So when an anticheat is installed, bots carry the **NPC tag**, the one Citizens and other NPC plugins use, which tells anticheats and other plugins that follow it to leave that player alone (`anticheat.npc-tag`: `auto`, `true` or `false`). If one still kicks a bot, FightBot says why.
- **Plugins that test a player's game as they join** (xAntiFreecam's JoinGuard, FreecamGuard, ClientGuard and the like): they ask the game a question and kick whoever doesn't answer, and a bot has no game to answer with. From 6.6.3 FightBot knows these and gives bots the NPC tag there too, already on when the bot joins. If yours still kicks bots, set `anticheat.npc-tag: true`, give bots its bypass permission through [LuckPerms](#luckperms), or ask its author to use [the bot API](#for-developers).
- **PvP turned off** in a world: FightBot warns at startup and when a bot's hits don't land.
- **WorldGuard** and **PvPManager** (`combat.avoid-no-pvp`, off by default): with it on, a bot in a fight doesn't follow anyone into a WorldGuard region with PvP denied. It waits at the edge until they come out, and doesn't pearl in. A bot in a fight (or in one in the last 15 seconds) can't get into such a region at all, the way PvPManager walls in a player in combat: not walking, running away, knocked back, or by a pearl (the pearl lands, the bot stays where it was). It also leaves alone a player PvPManager protects (PvP switched off, a newbie, just respawned). Off, bots go after their target wherever it is, as before, and their hits there come to nothing.
- **Vanish plugins** (EssentialsX, SuperVanish, PremiumVanish and others): bots are players to them. If a player can't see a bot that's right next to them, and FightBot didn't hide it, FightBot says so in the console (and to staff), naming the bot and whether a vanish plugin marked it vanished. Tested with EssentialsX and SuperVanish, which leave bots alone.
- **PvPManager** gives every new player newbie protection, and every bot is a new player, so bots couldn't hurt anyone or be hurt for their first 10 minutes. FightBot takes newbie protection off its own bots as they join, and switches their PvP on.
- **LuckPerms:** see [LuckPerms](#luckperms) below.
- **Simple Voice Chat:** bots can talk, and answer you with AI. See [Voice lines](#voice-lines-simple-voice-chat) and [AI voice chat](#ai-voice-chat).
- **Emotecraft** and **Customizable Player Models:** emotes and models on bots. See [Emotes and player models](#emotes-and-player-models).
- **PlugManX** and `/reload`: see [Reloading FightBot](#reloading-fightbot-plugmanx-reload) below.

### LuckPerms

With LuckPerms on the server, each bot gets its LuckPerms data as it joins, just like a player:

- **Groups, permissions, prefix and suffix.** Tab list, name tag and chat plugins show a bot's prefix like anyone else's.
- **Permission checks.** LuckPerms answers every permission check on a bot. If a bot isn't allowed to do something, it can't do it.
- **`/lp user <bot>` works.** Give a bot a rank with `/lp user <bot> parent add vip`, and every bot with that name has it from then on.

Settings:

- `luckperms.group` puts every bot in a LuckPerms group while it's here, on top of its own groups. Use it for a `[Bot]` prefix, or for permissions only bots should have. Make the group first with `/lp creategroup bot`. It's kept in memory only, never saved.
- `luckperms.wait-for-data` (6.5.4, `2`): seconds a bot waits for LuckPerms to load its data before it joins, as a player's login does, so plugins that ask LuckPerms about a player as they join (WorldGuard, through Vault) get an answer for a bot too. It usually takes a few milliseconds. If the console says LuckPerms took longer, raise it. `0` doesn't wait.
- `luckperms.enabled: false` turns all of this off.

If a bot is spawned with the name of someone LuckPerms already knows, `/lp user <name>` still means that player, not the bot.

**Selling longer AI chats:** chats with bots have no limit by default. Give `fightbot.ai.limited` to the players who should get `ai.limited-replies` answers (2), and take it off a rank you sell:

```
/lp group default permission set fightbot.ai.limited true
/lp group vip permission set fightbot.ai.limited false
```

## Voice lines (Simple Voice Chat)

With the **Simple Voice Chat** plugin on the server, bots show up in voice chat like players, and they talk. Players hear them with the voice chat mod, coming from the bot, and can turn bots up or down with the **FightBot** slider in voice chat's volume settings. Without Simple Voice Chat, nothing changes. `/fb vc` shows whether it's working.

**How bots show up.** Each bot gets one of these when it joins, like real players (`voice.presence` sets the chances):

| | In voice chat | Says lines? |
|---|---|---|
| `talks` | Connected | Yes |
| `deafened` | Voice chat turned off (the crossed-out speaker) | No |
| `no-mod` | Doesn't have the mod (the disconnected icon) | No |

Change one bot with `/fb vc presence <bot> <talks|deafened|no-mod>`. A deafened bot, or one without the mod, stays quiet like a player would, even when you tell it to say something. (Voice Chat has no muted-microphone icon it can show above other players, so a quiet bot shows as deafened.) A bot wearing a CPM model always shows as connected and stays quiet - see [Player models](#player-models).

**FightBot's own lines.** These come in the jar, and bots say them by themselves. Anyone can also play them with `/fb vc <name>`:

| Line | When a bot says it by itself |
|---|---|
| `hello` | As it joins: 1 in 50 bots |
| `am_i_muted` | As it joins, the rare one: 1 in 200 |
| `grass` | When it pulls up grass while roaming: 1 in 100 times |

More come with updates. Each bot speaks in one voice, so it always sounds like the same person. `voice.triggers` sets how often (a % of those odds) and a cooldown for each moment, and `voice.min-gap-seconds` and `voice.max-talking` stop bots talking over each other. Rather bots only talk when you say so? `voice.on-their-own: false`.

**Your own lines.** Put `.mp3` or `.wav` files in `plugins/FightBot/voice/`, then `/fb vc reload`. The file's name is the line's name: `plotvoiceline.mp3` is `/fb vc plotvoiceline`. Lines are cut off after `voice.custom.max-seconds` (15 by default). You can also add them in the [web editor](#the-web-editor), which converts other kinds of sound file, like a phone's `.m4a`, for you.

**Nobody can pass off a file as FightBot's.** A file added to a server is **never** said by a bot on its own, only when someone types `/fb vc <name>` (that needs `fightbot.voice.custom`, which ops have). Everyone near the bot sees a note in chat that it's *a sound file added by this server*, and who played it (`voice.custom.show-who-played: false` hides the note). Every play, and every file added through the web editor, is written to `voice/plays.log` with the file's fingerprint (SHA-256).

| Setting | Default | What it does |
|---|---|---|
| `voice.enabled` | `true` | Bots in voice chat at all. |
| `voice.on-their-own` | `true` | Bots say FightBot's lines by themselves. `false`: only when played with `/fb vc`. |
| `voice.presence.talks` / `deafened` / `no-mod` | `50` / `20` / `30` | How bots show up, as chances. (`muted` from 6.0.0's test builds moves over by itself.) |
| `voice.distance` | `0` | How far away bots are heard, in blocks. 0 is voice chat's own distance. |
| `voice.volume` | `1.0` | How loud bots are (0.5 = half, 2.0 = twice). Every line is evened out to the same loudness first, so loud recordings don't blare. Players also get a FightBot slider in voice chat. |
| `voice.triggers.<what>` | | `enabled`, `chance` (a % of each line's own odds: 100 = as set, 200 = twice as often) and `cooldown` (seconds) for each moment a bot talks about. |
| `voice.custom.enabled` | `true` | Whether files added to the server can be played at all. |
| `voice.custom.show-who-played` | `true` | The chat note saying which file a bot is playing and who played it. `false`: no note, and everyone near the bot hears the file. Every play is still written to `voice/plays.log`. |

## AI voice chat

Talk to a bot in Simple Voice Chat and it answers out loud, in its own voice. Out of the box it answers greetings and short questions in a word or two ("Hi", "Good"), then gets back to fighting. Give it **lore** and longer answers (6.5.2) and it knows your server's story and its own past, and holds a real conversation. It uses your own key with an AI company: **Groq** (the default - it has a free plan), **Google Gemini** or **OpenAI**. A ChatGPT Plus or Claude Pro plan doesn't come with a key: a company's API is paid for separately, on its developer site.

**Setting it up (Groq):**

1. Make a key at **console.groq.com** (API Keys > Create API Key).
2. In `config.yml`: `ai.enabled: true`, `ai.provider: groq`, and the key in `ai.api-key`. The key only goes in `config.yml`: neither editor can set or see it (6.6.0). The other settings can be changed in the web editor too.
3. `/fb reload`, then `/fb ai`: it should say **listening**.

**Talking to a bot:** stand within 8 blocks (`ai.range`), look at it and say something. Only bots that talk in voice chat answer (`/fb vc presence <bot> talks`). With CPM on the server, bots stay quiet and don't answer (see [Player models](#player-models)). The first time a player is near one, they're told that what they say to it goes to the AI company. Nothing else they say is used. A bot remembers the last few things said in a chat (`ai.memory`), so it can follow a conversation; after `ai.chat-again-minutes` a new chat starts fresh. Asked whether it's a bot or an AI, it says yes, in its own way.

**`/fb ai ask <bot> <words>`** (6.5.2) tries a bot by typing instead of talking - handy for testing lore without a microphone. It answers in chat, and out loud too if it can.

### AI lore

What bots know goes in `plugins/FightBot/ai-lore/` (6.5.2), as plain text, as long as you like. Bots use a change straight away: there's nothing to reload.

| File | Who knows it |
|---|---|
| `server.txt` | Every bot: your server, its world, its story so far. |
| `groups/<group>.txt` | Every bot in that group: its side, its plans, its enemies. |
| `bots/<name>.txt` | One bot, by name: who it is, how it acts, what it remembers. A bot spawned with that name knows it straight away. |

`.md` files work too. A file can start with settings, one a line, then the lore:

```
voice: troy
personality: grumpy
length: medium
---
Bob123 is the miller of the river village. The raiders burned his mill last week
and stole his diamond sword. He remembers every one of their faces...
```

A bot's own file wins over its group's. **`/fb ai lore <bot>`** shows what a bot knows. The web editor's **AI lore** tab writes, uploads and edits these files, and the [AI lore maker](tools.html#lore) on the Tools page turns one long document into a file for each bot, group and the server.

All of a bot's lore goes to the AI company with every answer, so long lore costs more, and free plans run out sooner. `ai.lore-limit` (16,000 characters) caps how much goes: a bot's own lore first, then its group's, then the server's.

### Voices, personalities and answer length

Every bot has its own **voice** and **personality** (6.5.2), picked from its name, so different bots sound and talk differently and a bot always keeps its own. They're kept by name: a bot removed and spawned again with the same name sounds and talks the same (`ai-lore/voices.yml` holds the ones changed by hand). A renamed bot keeps its own. Nothing else about a bot is kept this way.

- **Personalities:** friendly, cocky, chill, shy, grumpy, funny, tryhard, polite, hyper, mysterious and sarcastic, or `none` (only its lore says how it talks). With Groq and OpenAI the bot says it in that tone of voice too.
- **Voices:** Groq has autumn, diana, hannah, austin, daniel and troy; OpenAI has 13 (alloy, ash, nova, onyx and more); Gemini 30 (Kore, Puck, Zephyr and more).
- **Answer length:** `short` (a few words: `ai.words`), `medium` (a sentence or two) or `long` (as long as the answer needs; `ai.long-limit` caps it). Long answers are said in pieces: Groq's talking model takes 200 characters a go, so one long answer can use several of its free plan's requests.

| Command or button | What it does |
|---|---|
| `/fb ai voice <bots> [voice\|random\|default]` | A bot's voice. No voice: lists them. `default`: back to its own. |
| `/fb ai personality <bots> [personality\|random\|default]` | How a bot talks. |
| `/fb ai length <bots> [short\|medium\|long\|default]` | How long its answers are. |
| **AI voice and personality** in a bot's menu | The note block: click to change its voice, personality and answer length. |
| The web editor's **AI lore** tab | The same, for every bot at once. |

| Setting | Default | What it does |
|---|---|---|
| `ai.enabled` | `false` | AI chat at all. |
| `ai.provider` | `groq` | `groq`, `gemini` or `openai`. |
| `ai.api-key` | | Your key from that company. Only set in `config.yml`, and never shown in either editor. |
| `ai.length` | `short` | How long answers are: `short`, `medium` or `long` (6.5.2). |
| `ai.words` | `3` | Short answers: the most words (1-12). |
| `ai.long-limit` | `0` | Long answers: the most characters (`0`: no limit). |
| `ai.memory` | `6` | How much of a chat a bot remembers (0-20). |
| `ai.lore-limit` | `16000` | The most lore sent with each answer, in characters (`0`: no limit). |
| `ai.voice` | blank | Blank: each bot its own voice. A voice's name: every bot uses it. |
| `ai.voices` | blank | The voices bots get their own from (blank: all the company has). |
| `ai.personality` | blank | Blank: each bot its own. One of the personalities: every bot. |
| `ai.model`, `ai.listen-model`, `ai.speak-model` | blank | Blank: FightBot's defaults. Groq: `openai/gpt-oss-20b` thinks, `whisper-large-v3-turbo` listens, `canopylabs/orpheus-v1-english` talks. |
| `ai.range` | `8` | How close you stand, facing the bot (2-32 blocks). |
| `ai.replies` | `0` | Answers per chat. `0`: no limit. |
| `ai.limited-replies` | `2` | For players with `fightbot.ai.limited` (see [LuckPerms](#luckperms)). |
| `ai.chat-again-minutes` | `5` | After this long, a new chat starts, and what was said is forgotten. |
| `ai.max-per-hour` | `120` | Answers a server gives an hour at most (`0`: no limit). |

When the key hits its limit, bots just stop answering and fight; FightBot pauses and tries again later. **`/fb ai`** shows whether it's listening, how long answers are, how much lore there is, which bots can answer, the last thing it heard and the last answer. **`/fb ai watch`** shows each step live in your chat while you test - *hearing you*, what the AI heard, what the bot says, or why nothing happened. With debug on, every step goes in the debug log too.

## Emotes and player models

Two mods that change how players look. Each needs its plugin on the server **and** the mod in the player's game - players without the mod see an ordinary bot.

### Emotes

With **Emotecraft** on the server, bots play emotes when you tell them to:

| Command | What it does |
|---|---|
| `/fb emote` | Every emote bots can play. |
| `/fb emote <bot\|--all\|--group <group>> <emote>` | Plays an emote. |
| `/fb emote <bot\|--all\|--group <group>> --stop` | Stops it. |

Put emote files (`.json` or `.emotecraft`) in `plugins/FightBot/emotes/` and `/fb reload`, or upload them in the web editor. An emote is named after its file. A bot told to fight stops its emote. `emotes.enabled: false` turns this off.

### Player models

With **Customizable Player Models** (CPM) on the server, each new bot wears one of the models in `plugins/FightBot/models/` at random. Put `.cpmmodel` files there and `/fb reload`, or upload them in the web editor.

- `identity.models.enabled` (`true`) and `identity.models.chance` (`100`, how many bots in 100 wear one).
- **A `.cpmproject` isn't a model.** It's the CPM editor's save file, which is how a lot of models are shared. Open it in the CPM editor (in game: **Open Skin Editor**), then File > Export with **Export mode: Model**, and use the `.cpmmodel` it makes.
- **With CPM on the server, bots show no voice chat icon and stay quiet, by themselves.** Right now the Simple Voice Chat and CPM mods crash some players' games (Minecraft 26.3) when Voice Chat draws an icon above someone: any bot, wearing a model or not. So while CPM is on the server, every bot shows as connected to voice chat (no icon) and never speaks: no voice lines and no AI answers. `/fb vc` and `/fb ai` say so. Once both mods have fixed it, `identity.models.voice-safe: false` turns this off; each bot's own voice chat setting was kept for then.
- Turning models off with `/fb reload` takes them off the bots already wearing one.

## The web editor

Change FightBot from your browser instead of the server files. Type `/fb web` in game (or the console) and click the link - it takes about 5 seconds to make (up to 30 on a slow connection). The editor at fightmc.xyz lets you:

- **change any setting**, with each one explained, and saves and reloads it for you
- **see the bots that are on**, with their health, what they're doing, their group and where, and stop or remove them
- **run the bots**: make them fight, roam or patrol, groups, kits, and each bot's own settings (new bots are only spawned in game)
- **upload skins**, **voice lines**, **emotes** and **player models**, and play emotes on bots
- **write AI lore** (6.5.2): make, edit, upload and delete lore files (only `.txt` and `.md`, and only into the lore folder), and pick each bot's voice, personality and answer length
- **draw march shapes** by dragging bots onto a grid (6.4.10), and pick which one marches use
- put bots **and players** in groups, or every bot at once
- **read the debug logs**, follow one live, or download it, or **report a bug** with it (6.5.2): the report page opens with the log attached
- **see your extensions** and turn each on or off (6.6.0)

**On a network** (Velocity or BungeeCord), each server still has its own editor with `/fb web`. Or type **`/fbp web` on the proxy** for one link that covers every server: the editor shows a server picker at the top, and each server's own editor opens from there. Anyone with that link can change FightBot on every server, so it's only given to people with `fightbot.proxy`. `/fbp web stop` closes all of it.

How it stays safe:

- **The link is the key.** Anyone with it can change FightBot on your server, so don't share it. It stops working after `web.idle-minutes` unused (30), after `web.max-hours` (4), or when you type `/fb web stop`. `/fb web new` makes a fresh one.
- **Nothing to open up on your server.** Your server and the page both connect out to a relay, and everything between them is encrypted with a key that's only in your link. The relay can't read any of it.
- **Only FightBot's own things.** The editor can't run commands or touch other files, and every change is checked like a config edit. Everyone with `fightbot.use` is told in chat what was changed from the web, and by whose link.
- **Slow from far away?** When the link opens, FightBot times the relay. Over 700 ms a message, it tells you in game, and the console always says how fast it was.
- `web.read-only: true` lets the editor look at everything but change nothing. `web.enabled: false` turns it off. It needs the `fightbot.web` permission (ops have it).
- **Turning parts of it off (6.6.0).** `web.tabs.<tab>: false` hides one tab of the editor (settings, bots, groups, kits, formations, skins, emotes, models, voice, ai, debug or extensions), and `web.settings.<group>: false` lets its Settings tab show one of the twelve groups but not change it. The server refuses anything from a tab that's off, whatever the page sends. These, and the rest of `web.*`, can only be changed in `config.yml`.
- **Where links go.** If `web.page` or `web.relay` in your config points anywhere but fightmc.xyz, the console says so each time FightBot starts (6.6.0), in case you copied a config that set it. `auto` puts it back.

## Extensions

New in 6.6.0. Extensions are small add-ons that give bots new things to do. To add one, put its `.jar` in `plugins/FightBot/extensions/`, then run `/fb extensions reload` (or restart).

| Command | What it does |
|---|---|
| `/fb extensions` | Lists your extensions. In game, it opens a screen with a switch for each. |
| `/fb extensions on <id>` / `off <id>` | Turns one on or off. It stays that way after a restart. |
| `/fb extensions info <id>` | What it is, who made it, what it can do and its commands, or why it was refused. |
| `/fb extensions reload` | Reads the folder again and starts every extension afresh, checking each jar again. |

**What an extension can do:** control bots, add its own `/fb` commands, show menus, particles, sounds and harmless fireworks, react when players join, chat or hit a bot, run timers, and keep a few values of its own.

**What it can't:** reach the internet, read or write files, change FightBot's config, skins or models, download or install anything, or touch other plugins or the server. FightBot checks every class in a jar before any of it runs and refuses one that tries; the console says what it used. Each extension also runs in a space of its own, can spawn at most `extensions.max-bots-each` bots (50), and is turned off if it has 20 errors in a minute.

**The watchdog (6.6.2).** An extension that holds up the server's main thread for `extensions.watchdog.hold-ms` (`200`) or more in one go is named in the console and to staff, with what it was doing. Doing it `strikes` (`3`) times within `within-minutes` (`5`) turns it off, and it stays off, restarts included, until `/fb extensions on <id>`. `strikes: 0` only ever names it.

- Using an extension's commands needs `fightbot.extension.<id>` (or `fightbot.extensions` for all of them). Turning extensions on and off needs `fightbot.extensions`. Ops have both.
- `extensions.enabled: false` turns every extension off.
- The web editor's Extensions tab lists them too, with a switch for each. Nothing is ever downloaded for you: an extension only gets onto your server when you put it in that folder.
- **Making one:** see [Making an extension](#making-an-extension), with every tool an extension can use and two examples: Dance Party, and the Example Extension, which uses every tool (`/fb example`).
- **Bots aren't players to an extension** (6.6.1). An extension is told when a real player joins, leaves or dies, never a bot. When a bot dies, it hears about that separately, whoever killed it.

## Networks: Velocity and BungeeCord

### New to proxies?

A proxy (Velocity or BungeeCord) is the **front door** of a network. Players connect to it, and it sends them on to the servers behind it, like a lobby and an arena. The proxy has no worlds and no bots of its own. The bots live on the servers.

- **Which servers need FightBot?** Only the ones where you want bots. Servers without it just show as "not linked" in `/fbp list`, and nothing breaks. Bots can only be sent to servers that have FightBot.
- **Two kinds of config.** The proxy has its own (`velocity.toml` on Velocity, `config.yml` on BungeeCord) for your server list and forwarding. FightBot on the proxy has a small `config.yml` of its own in its folder (see [the proxy's settings](#setting-it-up)). Each server keeps its full FightBot `config.yml`, same as without a proxy.

### What it does

Got a proxy in front of your servers? **Put the FightBot jar (the Paper build) in the proxy's `plugins` folder too.** It works on Velocity and BungeeCord, and their forks (like Waterfall). The servers link up to it by themselves. Then:

- **Bots count as players** in the server list's player count, and show up in its hover list of names, alongside real players.
- **Tab list** (Velocity only): bots on the other servers can show in everyone's tab list. Turn this on with `tab-list: true` in the proxy's FightBot config, if your network shows everyone in tab.
- **`/fbp` on the proxy** runs FightBot commands on any server. See below.
- **Bots can move between servers.** `/fb send <bot> <server>` takes a bot to another server with its gear, health, skin and settings, like a player switching servers. It arrives at that server's spawn, or next to a player you name.
- **Kits and saves can be shared.** Turn on `network.share-kits` and `network.share-saves` on the servers that should share them. A kit saved on one is the same on all of them, and deleting one deletes it everywhere. Whatever a server had before is kept in its `old-kits/` folder first.
- **Skins and voice lines can be shared.** Turn on `network.share-skins` and `network.share-voice`. A skin image or voice line added on one server goes to all the others that share them, and a deleted one goes from all of them. Each server checks what arrives the same way as a web editor upload (skins must be real 64×64 skins, voice lines must play), and keeps anything replaced or deleted in its `old-files/` folder. A skin is only ever signed once: the signed copy is shared too.
- **One web editor link for the whole network.** `/fbp web` on the proxy gives you one link with a server picker at the top. See [The web editor](#the-web-editor).

`/fb network` on a server shows whether it's linked, and the bots on every server.

**Updating:** the proxy updates itself too (5.18.1 and up). It looks on Modrinth when it starts and twice a day, downloads a new version, checks it, and puts it in place when the proxy stops, so the next start runs it. `/fbp update` looks right away. On Windows the running jar can't be replaced, so FightBot leaves the new one in its `update` folder and says to copy it in. If your proxy has 5.18.0, copy 5.18.1 in yourself once.

### Proxy commands

On the proxy, with the `fightbot.proxy` permission (or from the proxy console):

| Command | What it does |
|---|---|
| `/fbp list` | Every server, whether it's linked, and its bots. |
| `/fbp <server> <command>` | Runs a FightBot command on that server, like `/fbp arena spawn 5 --random --location 0 64 0`. The answer comes back to you. |
| `/fbp all <command>` | Runs it on every linked server. |
| `/fbp send <bot> <server> [player]` | Moves a bot to another server. |
| `/fbp web` | One web editor link for every server, with a server picker. `/fbp web stop` closes it. |
| `/fbp update` | Looks for a newer FightBot for the proxy now. |
| `/fbp status` | How the link is doing, and whether an update is waiting. |

### Setting it up

**Velocity with modern forwarding:** nothing to do. The servers already share Velocity's forwarding secret, and FightBot uses it.

**BungeeCord, or Velocity without modern forwarding:** start the proxy once, open `plugins/FightBot/link-secret.txt` on it (`plugins/fightbot/` on Velocity), and paste what's inside into `network.secret` in each server's FightBot `config.yml`. Then `/fb reload` on each server.

The link is encrypted, and both ends prove they know the secret before anything is sent. The servers connect out to the proxy on port **25599**, so nothing new is opened on the servers.

**Servers on another machine, or in containers** (like a hosting panel): set `network.proxy` on each server to the proxy's address and port, like `"10.0.0.5:25599"`, and make sure that port is open to them. Once a player has joined a server through the proxy, the proxy tells it its address too.

The proxy's own settings are in `config.yml` in its FightBot folder:

| Setting | Default | What it does |
|---|---|---|
| `link-port` | `25599` | The port the servers connect to. |
| `link-bind` | `0.0.0.0` | Which address to listen on. `127.0.0.1` if every server is on the same machine. |
| `count-bots` | `true` | Bots count in the player count. |
| `hover-list` | `true` | Bots show in the server list's hover list. |
| `tab-list` | `false` | Velocity only: bots on other servers show in the tab list. |
| `update-check` / `update-download` / `update-betas` | `true` / `true` / `false` | The proxy's own updates, as above. |

## Reloading FightBot (PlugManX, /reload)

You can reload FightBot while the server keeps running, with PlugManX (`/plugman reload FightBot`) or `/reload`. Turning it off and on again with `/plugman disable` and `/plugman enable` works too.

- Every bot is written down first and comes straight back afterwards, in the same place, with the same skin, gear, health, settings and group.
- Bots carry on with what they were doing: roaming, patrolling, fighting and group fights.
- Any bot body an older copy of FightBot left behind is removed first, so its name is free again.
- `reload.keep-bots: false` removes the bots on a reload instead.

### Server restarts

Bots come back after a server restart too, and after a FightBot update, since that needs a restart.

- As the server stops, every bot is written down. As it starts, they come back where they stood, **in the world they were in**, with the same inventory, skin, health, settings and group. This works on Spigot too from 6.4.3; before, a Spigot server brought none back.
- **A world that loads late:** a world plugin (Multiverse, or one that resets a world) may load its worlds a moment after FightBot starts. A bot in one of those waits, and comes back there the moment it loads. After `restart.wait-for-world` seconds (120) without it, it comes back at the main world's spawn instead (`restart.missing-world: remove` leaves it out). `restart.missing-world: wait` (6.4.4) keeps it waiting however long it takes, for worlds that only load when someone goes there. The console says which bots are waiting, and for which world.
- **A world plugin that empties a world as the server stops** (Multiverse and others can) used to send the bots to the main world just before they were written down, so they came back there. Since 6.4.4 FightBot writes down where they really were, and the console names the plugin that moved them.
- **A plugin that sends new players to spawn** (EssentialsX's spawn on join, Multiverse's first spawn, lobby plugins) sees every bot coming back as a new player, and used to move it there a moment later. Since 6.4.4, for `restart.hold-in-place-seconds` (10) after it's brought back, a bot stays where FightBot put it, and the console names the plugin, once. Since 6.6.0 that's every move another plugin makes in those seconds, wherever it sends the bot, including EssentialsX's `/setspawn` spot and lobby spawns. Bots you spawn yourself are held for `restart.stay-where-spawned-seconds` (3) after they join: a plugin sending one to the world spawn, or moving it a moment after it joins the way spawn-on-join plugins do, is stopped, and it stays where you spawned it (6.5.5, and 6.6.0 for the moment-after moves). A plugin moving a bot straight away on purpose, like Skript or an arena plugin, still can. `0` turns each of these off.
- **A world that was reset** while the server was down: if a bot's spot is inside blocks now, in lava or over nothing, it comes back on top of the ground there (or at the world's spawn).
- **After a crash:** the bots are also written down every `restart.save-every-seconds` (60), so a server that crashes, or is killed without a proper stop, still brings them back from the last time. Since 6.4.9 this is done a few bots a tick and the file is written in the background, so it no longer pauses the server.
- They **don't** carry on with what they were doing. Fights and routes start afresh.
- They come back **a few at a time** (`restart.per-second`, 10), so a big army doesn't hold the startup up.
- At most **`restart.max-bots`** come back (100; `0` means all of them). Lower it if your server struggles with lots of bots.
- **Crash-safe:** if the server goes down while bringing them back, the next start doesn't try again. It says so, and keeps them in `restart-bots-failed.yml`.
- `restart.keep-bots: false` starts every restart with no bots, as before.

### Idle bots leave

New in 6.6.1, and off by default. Bots left with nothing to do can log out by themselves after a while, like a player gone AFK, so forgotten bots don't pile up.

- **Turn it on in `config.yml`:** `idle-despawn.enabled: true`. Only the file turns it on or off, not a command or the editors.
- **How long:** `idle-despawn.after-ticks`, in ticks (20 ticks is a second). The default, `12000`, is 10 minutes. 200 (10 seconds) up to 1728000 (a day).
- **A warning first:** staff (anyone with `fightbot.use`) and the console are told before a bot leaves, `idle-despawn.warning-ticks` before (600, 30 seconds), so there's time to give it something to do. `idle-despawn.warning: false` turns the warning off.
- **Only bots with nothing at all to do leave.** These are always kept:
  - bots in a group, and so in an ally
  - bots on a scoreboard team
  - bots fighting, roaming, patrolling, walking somewhere, hunting, guarding, marching or surrounding someone, on an errand, doing an emote, being controlled or replaying
  - bots riding something, and bots in spectator mode
- A hit starts the count again, and so does anything that gives the bot something to do.
- **One bot:** its **Leaves when idle** switch, in its settings menu (`/fb settings <bot>`). Off keeps it however long it's idle. On lets just that one go, even with `idle-despawn.enabled: false`.
- A bot that leaves is removed like `/fb remove`, so it doesn't come back after a restart. The console says who left, and why.

## Updates

When the server starts, and twice a day after, FightBot looks on Modrinth for the newest release made for your Minecraft version.

- A newer one is downloaded into the server's update folder (`plugins/update`). FightBot checks it against Modrinth's checksum and makes sure it really is FightBot.
- **It picks the right build for your server:** the Paper build on Paper and Purpur, FightBot for Spigot on Spigot and CraftBukkit. If the wrong build is installed, the right one is downloaded and swapped in at the next restart.
- It goes in by itself the next time the server starts, or when FightBot is reloaded. Nothing changes while the server is running.
- Admins (anyone with `fightbot.use`) are told in chat when they join, and the console says so too.
- `/fb update` looks right away.
- A release that's taken back down on Modrinth is removed from the update folder again, if FightBot downloaded it.

Settings:

| Setting | Default | What it does |
|---|---|---|
| `updates.check` | `true` | `false`: FightBot never looks by itself. `/fb update` still looks when you ask. |
| `updates.download` | `true` | `false`: only tell admins, and download it yourself. |
| `updates.betas` | `false` | `true`: beta versions count as updates too. |

## The config

FightBot keeps its files in `plugins/FightBot/`:

| File or folder | What's in it |
|---|---|
| `config.yml` | Everything you can change: health, speed, damage, combat, building, mining, skins, names, ping and more. Every option is explained inside, in eight groups (see below). |
| `botnames.yml` | The name list, for `name-source: file`. |
| `data.yml` | Your saves, kits, groups and routes. Keep it when you update. |
| `skins/` | Your skin images, and a cache of signed and downloaded skins. |
| `voice/` | Your own voice lines (`.mp3`, `.wav`), and `plays.log`. |
| `debug/` | Debug logs, if you turn them on. |
| `reload-bots.yml` | The bots, written down during a plugin reload. It's gone again once they're all back. |
| `old-configs/` | Backups made when your config was updated. |

Edit the config, then run `/fb reload`, or change it in your browser with `/fb web`. Health, speed and damage only apply to bots spawned after the reload.

From 6.3.0 the settings are in eight groups, listed at the top of the file. Search for a group's name to jump to it:

| Group | What's in it |
|---|---|
| 1. Fighting | Bot stats (health, speed, damage, crits), `combat`, `retreat`, `head-movement`, `potions`, `water`, `cobwebs` |
| 2. Weapons and PvP styles | `gear`, `mace`, `elytra`, `spear`, `ranged`, `crystal`, `cart` |
| 3. Orders, groups and moving about | `orders`, `groups`, `formation`, `movement`, `building`, `mining`, `roaming`, `patrolling` |
| 4. Who the bots are | `identity` (names, skins, capes, models), `ping`, `death`, `luckperms`, `anticheat` |
| 5. Bots that join by themselves | `joining` |
| 6. Filming | `recording`, `scenes`, `emotes` |
| 7. Voice and AI | `voice`, `ai` |
| 8. The server | `performance`, `messages`, `web`, `network`, `updates`, `reload`, `restart`, `debug` |

Every setting kept its name, so nothing in an older config is lost: the next update moves your settings into the new layout by itself. A switch you've changed on one bot in its menu beats the config for that bot.

### Updating

Don't delete your config when you update. FightBot notices it came from an older version and builds a fresh one with any new options. It carries across every setting that still exists, and keeps the old file in `old-configs/`. The console says how many settings it kept, and lists new options and any it left out.

### Handy settings

| Setting | Default | What it does |
|---|---|---|
| `difficulty` | `1` | How well bots fight: 1 easy, 2 medium, 3 hard. See [Difficulty levels](#difficulty-levels) (6.5.0). |
| `personality` | `true` | Each bot fights with its own habits. `false`: every bot fights the same. See [Fighting styles](#fighting-styles) (6.5.1). |
| `max-health` | `20.0` | Bot health in HP. 20 is a real player's 10 hearts. |
| `max-move-speed` | `0.28` | Top speed. |
| `crit-chance` | `0.30` | Chance of a critical hit. |
| `combat.fight-back.players` / `.bots` / `.mobs` | `true` | Fighting back, as above. |
| `combat.stop-after-kill` | `true` | A fight you start ends once everyone in it has died (6.6.3). `false`: bots go after players again as they respawn. See [When a fight ends](#when-a-fight-ends). |
| `combat.shield-use` | `75` | How often a bot puts its shield up between its own swings, in % (0 to 100). See [Shields](#shields). |
| `combat.mace-shield-swap` | `false` | A totem in its offhand and a shield in its pack: the shield comes out for a mace dive. See [Mace](#mace). |
| `combat.mace-dodge` | `100` | How hard bots try to get out from under a mace dive, in % (0 to 400). The shield is left as it is. See [Mace](#mace). |
| `identity.skin-from-name` | `true` | A bot you name after a real account wears that account's skin. See [A name you type](#a-name-you-type). |
| `performance.mob-spawning` | `false` | Mobs spawning round a bot on its own. See [Performance](#performance). |
| `performance.view-distance` / `simulation-distance` | `4` / `3` | Chunks kept loaded, and kept running, round each bot. `server`: the same as players. |
| `performance.locator-bar` | `false` | Bots on players' locator bars (1.21.6+), so players can hunt them. One bot: **On the locator bar** in its menu. |
| `rtp.radius` | `1000` | How far from a world's spawn `/fb rtp` sends bots, in blocks. See [Spawning and managing bots](#spawning-and-managing-bots). |
| `control.go-back` / `stop-hands-back` | `true` / `true` | After `/fb control`, you go back to your spot; `/fb stop` hands a bot you control back. See [Controlling a bot](#controlling-a-bot). |
| `control.voice` | `true` | With Simple Voice Chat, your voice comes out of the bot you're controlling. |
| `restart.wait-for-world` / `missing-world` / `save-every-seconds` | `120` / `spawn` / `60` | After a restart: how long a bot waits for its world to load, what then (`spawn`, `remove` or `wait`), and how often the bots are written down meanwhile. See [Server restarts](#server-restarts). |
| `restart.hold-in-place-seconds` | `10` | After a restart, how long a bot that's been brought back stays where FightBot put it, whatever other plugins do. `0`: off. |
| `restart.stay-where-spawned-seconds` | `3` | How long after a bot joins a plugin sending it to the world spawn is stopped, so it stays where you spawned it (6.5.5). `0`: off. |
| `messages.bot-join-leave` | `true` | "X joined the game" and "X left the game" for bots. `false`: bots come and go quietly. Real players' messages are never changed (6.6.0). |
| `performance.rest-when-idle` | `true` | A bot with nothing to do is checked twice a second instead of twenty times. |
| `performance.quiet-steps` | `true` | A bot no player is within 24 blocks of makes no footstep sounds, and in a crowd the 16 bots nearest each player make them. |
| `performance.unseen-roamers-rest` | `true` | A free roamer no player can see stands about until someone comes (6.4.8). |
| `performance.max-visible-bots` | `0` | The most bots each player is sent, nearest first. `0`: all of them. For players whose game slows down in a crowd. See [Performance](#performance). |
| `performance.max-bots` | `0` | The bot limit: the most bots there can be at once, every kind counted (6.6.2). `0`: no limit. See [The bot limit](#the-bot-limit). |
| `kits-and-saves.max-pages` | `14` | The most pages of kits and of saves, 7 a page (1 to 14) (6.6.2). See [Kits and saves](#kits-and-saves). |
| `combat.use-pearls`, `use-cobwebs`, `use-shield`, `use-axe-swap`, `use-water-bucket` | `true` | Which tricks bots use. Each is also a switch in a bot's own settings. |
| `combat.pearl-away-distance` | `0` | How far a bot pearls to get away, in blocks (4 to 35), never over a wall. `0`: a full-strength throw. See [Ender pearls](#ender-pearls). |
| `orders.bots-in-player-names` | `false` | Tab offers only real players as plain names (in `/fb fight`, `look`, `tp`, `march` and the rest); bots come after `--bot`. `true`: bots with the players too. |
| `orders.spawn-apart` | `false` | `/fb spawn` puts a bot exactly where you stand. `true`: a new bot, or batch, spreads out round the bots already there (how it was before 6.4.5). |
| `orders.bot-selector` | `true` | `@b` means every bot in the game's own commands (6.4.10). `false`: it's left as typed. See [@b](#b-bots-in-any-command). |
| `identity.returning-players` | `false` | A bot whose name has been on the server before joins as a returning player (6.4.10). See [Returning players](#returning-players). |
| `messages.staff-notices` | `true` | FightBot tells staff in chat when something happens by itself (a bot kicked, an update out...). `false`: console only, for scripted or recorded servers. |
| `messages.author-notice` | `true` | When Funnyfam14, FightBot's author, joins, he's told privately that the server runs FightBot: the version, how many bots there are and any update waiting. Nobody else sees it, it gives no permissions and nothing leaves the server. `false` to turn it off. |
| `combat.wait-for-charge` | `true` | Bots wait for their weapon to charge before they swing. |
| `combat.hit-charge.easy` / `medium` / `hard` | `82` / `89` / `95` | How charged a swing is, on average, in % (6.5.3). `100`: always a full bar. See [How bots swing](#how-bots-swing). |
| `combat.axe.crit-chance` | `0.80` | How often a bot jumps for a crit with an axe. |
| `combat.miss-chance` | `0.08` | How often a swing misses, mostly at the edge of reach. |
| `combat.reaction.min-ticks` / `max-ticks` | `3` / `7` | How long a bot takes to react to someone stepping into reach. |
| `mace.enabled` | `true` | Mace combat: wind jumps, pearl launches and elytra dives. See [Mace](#mace). |
| `combat.first-hit-cap` | `50` | The hit that starts a fight takes at most this % of a bot's health. `100`: off. See [Fighting back](#fighting-back). |
| `combat.damage-percent` | `100` | How hard bots hit, as a % of the same hit from a player (10 to 200). See [Fighting back](#fighting-back). |
| `mace.damage-percent` | `100` | The same for mace hits only, on top of `combat.damage-percent`. |
| `recording.max-seconds` / `fight-back` | `600` / `false` | The longest recording, and whether a bot acting one out fights back. See [Recording and replaying](#recording-and-replaying). |
| `recording.at-end` | `walk-back` | After a replay: `walk-back` to where it starts, `teleport-back`, or `stay` where it ends. |
| `anticheat.npc-tag` | `auto` | The NPC tag on bots: `auto` when an anticheat is installed, `true` always, `false` never. See [Other plugins](#other-plugins). |
| `combat.one-hit-players` | `[]` | Player names any bot kills in one hit, whatever the weapon. See [Fighting back](#fighting-back). |
| `combat.mace-defence` | `true` | Bots do something about a mace coming down on them: a shield, out of the way, or a pearl away. See [Mace](#mace). |
| `mace.how-often` | `100` | How keen bots are on the mace moves. `50` is half as often, `200` twice (10 to 400). |
| `mace.elytra-combo` | `true` | After a Wind Burst smash: the elytra back on, a rocket, and another dive. See [Mace](#mace). |
| `spear.lunge` | `true` | With Lunge on the spear: dashing in from a few blocks off, and out when losing. See [Spears](#spears). |
| `spear.elytra-charge` | `true` | Spear charges from the elytra (needs `elytra.enabled` too). See [Spears](#spears). |
| `movement.sprint-jump` | `true` | Sprint-jumping to close a gap to someone it's fighting or hunting (12 blocks or more, or running from it), and crits off the jump. See [Moving like a player](#moving-like-a-player). |
| `movement.jump-gaps` | `true` | Jumping gaps up to 3 blocks wide instead of placing blocks. |
| `movement.gap-blocks` | `true` | Crossing gaps of 4 to 12 blocks by placing blocks, while after a target. |
| `movement.close-jumps` / `close-walk` | `24` / `true` | Up close (Medium and Hard, 6.5.3): hops a minute while strafing, and walking while the swing charges. See [Moving like a player](#moving-like-a-player). |
| `cart.enabled` / `cooldown` | `true` / `3` | Cart PvP, and the least seconds between carts. See [Cart PvP](#cart-pvp). |
| `crystal.enabled` | `true` | Crystal PvP. See [Crystal PvP](#crystal-pvp). |
| `crystal.per-second` | `8` | Crystals placed and set off a second (1 to 20). Fast-crystal servers suit 8 and up. |
| `crystal.range` | `5` | How close its target must be for crystals (3 to 8). |
| `crystal.max-self-damage` | `10` | The most health one crystal may cost the bot (after armour), unless it would finish its target. |
| `formation.march.width` / `gap` | `3` / `1` | Marching rows: bots across (`/fb formation width` in game), and the gap behind you. See [Marching and surrounding](#marching-and-surrounding). |
| `formation.march.widen` | `true` | A crowd marches wider than `width`, so it isn't a long thin line. |
| `formation.surround.radius` | `0` | `0`: the ring grows with the bots. Or a fixed radius. |
| `roaming.stop-at-points` | `true` | Route walkers stop at each point. `false`: straight on through, turning as they go. |
| `orders.must-stop-first` | `true` | A busy bot turns down a new order until it's stopped. `false`: new orders take over. |
| `gear.mending-throw-speed` / `mending-throw-angle` | `0.5` / `45` | How hard and how far down bots throw XP bottles. See [Wear and mending](#wear-and-mending). |
| `gear.repair-after-fight-seconds` | `30` | How long after a fight a bot standing about gets its gear back to full. |
| `gear.durability` | `true` | Bots' gear wears down like a player's. `false`: it never wears (6.4.9: the game's own wear is stopped too). |
| `potions.health-threshold` / `cooldown-seconds` | `80` / `2` | Below this % of its health a bot splashes healing; the least time between two of its potions. See [Potions](#potions). |
| `potions.keep-clear` | `5` | A buff potion waits until no enemy is this close (6.6.2). See [Potions](#potions). |
| `death.drop-items` | `auto` | What a bot drops when it dies: `auto` (like a player), `always` or `never`. One bot: **Drops items** in its menu. |
| `death.hardcore` | `false` | A bot that dies stays in the game as a spectator. See [Hardcore](#hardcore-dead-bots-stay-as-spectators). |
| `voice.enabled` | `true` | Bots in voice chat, when Simple Voice Chat is on the server. |
| `web.enabled` | `true` | The web editor (`/fb web`). |
| `building.pillar` | `true` | Pillaring up to reach you. |
| `building.bridge` | `false` | Bridging gaps and water. |
| `building.only-own-blocks` | `kit` | Build only with blocks the bot carries. See [Building](#building). |
| `cobwebs.how-often` / `cooldown-seconds` | `100` / `2` | How much bots use cobwebs. See [Cobwebs](#cobwebs). |
| `formation.march.look-angle` / `look-up` | `45` / `10` | Marching eyes left or right: how far round and up. |
| `joining.enabled` | `false` | Bots join the server by themselves, like players. See [Bots that join by themselves](#bots-that-join-by-themselves). |
| `mining.enabled` | `false` | Breaking blocks in the way with a pickaxe. |
| `hands.ready-easy` / `-medium` / `-hard` | `10` / `7` / `4` | How long a pickaxe, blocks, a bucket or a shulker box is held before it's used, in ticks (6.5.3). `0`: no pause. |
| `hands.real-mining-time` | `true` | Mining takes the game's time for that block with that pickaxe, cracks showing (6.5.3). `false`: blocks go at once. |
| `head-movement.natural` | `false` | In a fight, `true` turns the head at a person's pace, with a little aim drift. `false` is the quick, sure aim: a quick player's turn, right round in about a third of a second (6.4.8), never a one-frame snap. Outside a fight bots always turn at a person's pace (6.4.6). |
| `debug.include.plugins` / `tps` | `true` / `true` | What a debug log records about your server besides the bots: your plugins, and your TPS and tick times, with what each freeze was spent on (6.4.9). `false` leaves them out (6.4.7). |
| `head-movement.smooth-turns` | `true` | Head turns speed up and slow down like a person's (6.5.3). See [Moving like a player](#moving-like-a-player). |
| `head-movement.steady-aim` | `4.0` | In a fight, holds its aim still while you're within this many degrees of it (6.5.3). `0`: off. |
| `head-movement.idle-glance` | `true` | A bot with nothing to do glances about now and then, or at someone close by. See [Where a bot looks](#where-a-bot-looks). |
| `head-movement.look-where-going` | `true` | On its way to someone it can't see, it looks where it's going (6.6.2). See [Where a bot looks](#where-a-bot-looks). |
| `ping.enabled` | `true` | A realistic, wandering ping in the tab list. |
| `death.leave-message` / `sound` | `true` | The "left the game" line when a bot dies (sent like a player's) and the death boom. |
| `reload.keep-bots` | `true` | Bots come back after a plugin reload, doing what they were. |
| `restart.keep-bots` / `max-bots` | `true` / `100` | Bots come back after a server restart, where they stood. See [Server restarts](#server-restarts). |
| `boats.ride` / `fight-from-boat` / `place-own` | `true` / `smart` / `true` | Bots in boats. See [Boats](#boats). |
| `allies.help-each-other` | `true` | Groups in an ally come to help each other. See [Allies](#allies). |
| `luckperms.enabled` / `group` | `true` / `""` | LuckPerms data for bots, and a group for every bot. |
| `updates.check` / `download` / `betas` | `true` / `true` / `false` | Update checks, as above. |
| `network.enabled` | `auto` | The link to FightBot on a Velocity or BungeeCord proxy. `auto` only runs behind a proxy. See [Networks](#networks-velocity-and-bungeecord). |
| `network.share-kits` / `share-saves` | `false` / `false` | The same kits and saves on every server that shares them. |
| `network.share-skins` / `share-voice` | `false` / `false` | The same skins and voice lines on every server that shares them. |

### Performance

To the server a bot is a real player, and the server does a lot for every player that a bot has no use for. From 6.1.0 FightBot switches those things off for bots, which is most of what a crowd of them used to cost. The `performance` section of the config sets each one, and `/fb reload` applies a change to the bots already in the game.

| Setting | Default | What it does |
|---|---|---|
| `performance.mob-spawning` | `false` | Mobs spawn round players, and every player lets more spawn. `false`: mobs don't spawn round a bot on its own, so fifty bots don't fill the caves under them with monsters. They still spawn round real players. |
| `performance.view-distance` | `4` | How far round each bot the world stays loaded, in chunks (2 to 32, or `server` for the same as players). A player needs this for what they see; a bot only needs the ground near it. Never more than the server's own. |
| `performance.simulation-distance` | `3` | How far round each bot the world keeps running: mobs moving, crops growing (2 to 32, or `server`). |
| `performance.locator-bar` | `false` | The locator bar (1.21.6 and newer) shows where other players are. The server works it out again for every player each time anyone moves, so a crowd of bots costs a lot. `false`: bots aren't on it. `true` shows them, at that cost. |
| `performance.rest-when-idle` | `true` | A bot with nothing to do (standing still, unhurt, no orders, in its place if it's in a formation) is checked twice a second instead of twenty times. It wakes the moment it's hit, pushed or given something to do, and a formation steps off together when its leader moves. |
| `performance.unseen-roamers-rest` | `true` | A bot roaming about freely that no player is near enough to see (the server's tracking range for players, at least 64 blocks) stands about until someone comes, and then rests like any idle bot (6.4.8). Roaming bots standing about where a player could see them rest too. Off: roamers wander about whether anyone's there or not. |
| `performance.quiet-steps` | `true` | A bot no player is within 24 blocks of makes no footstep sounds. For every step a player takes, the server goes through everyone online to see who should hear it, so an army walking together spent a lot of each tick on sounds nobody heard. With a crowd round a player, the 16 bots nearest them make the footsteps: a game can't play hundreds a second anyway. |
| `performance.max-visible-bots` | `0` | The most bots each player is sent: the ones nearest them (20 or more). `0`: all of them. See [Low FPS in a crowd](#low-fps-in-a-crowd). |
| `performance.max-bots` | `0` | The most bots there can be at once (6.6.2). `0`: no limit. See [The bot limit](#the-bot-limit). |

FightBot also does these for every bot, with no setting:
- Bots aren't sent what's around them (they have no screen), so the server doesn't work out and send every nearby entity's movement to them.
- Bots' player data isn't saved, so nothing is written to disk when one dies or leaves. FightBot cleared those files anyway.
- Bots don't count for sleeping, so they never stop real players skipping the night.

Mob spawning, view distance, simulation distance and "sent nothing" need Paper or Purpur. On Spigot the rest still apply.

**On our test servers** (the same test on 6.0.21 and 6.1.0):

| Test | 6.0.21 | 6.1.0 |
|---|---|---|
| 50 bots fighting, 26.2 | 8.1 ms a tick | 5.0 ms |
| 100 bots standing idle, 26.2 | 5.6 ms | 2.9 ms |
| 50 bots fighting, 1.21.4 | 7.0 ms | 5.5 ms |
| 100 bots standing idle, 1.21.4 | 5.4 ms | 2.8 ms |
| 50 idle bots on a survival world at night (view distance 10), 26.2 | 8.1 ms, 1016 chunks loaded | 5.4 ms, 421 chunks loaded |

A tick has 50 ms before the server drops below 20 TPS. Your numbers depend on your machine, your world and your other plugins.

**Roaming crowds (6.4.8).** A bot walking about costs about the same as a player walking about. Most of that is the game moving it (collisions, physics, telling the players near it), not FightBot. On our test server 200 bots roaming round a player took about 12 ms a tick, so TPS stays at 20. Roamers nobody can see now cost almost nothing, roamers standing about rest, and a big crowd spreads out instead of piling into each other. Your server's numbers depend on its CPU: a debug log (`/fb debug on`, then `/fb debug off`) shows FightBot's share of each tick against the whole tick.

**Big fights (6.4.9).** In a 125-against-125 group fight on our test server, an average tick went from 57 ms on 6.4.8 to 49 ms, and the slowest one in ten from 100 to 75 ms. Most of what's left is the game itself moving the bots and working out their hits, the same work it does for players. Bots now read their potions properly, play each hurt sound once, wear their gear down once, and look through their packs less often. Writing the bots down for a restart (`restart.save-every-seconds`) no longer pauses the server every minute.

**A very big crowd.** A thousand bots work, but a thousand in one place cost more than a thousand spread out. For every player the server looks at every other player near it, each tick, to decide who can see whom and what should stay awake. That work grows with the square of the crowd, it is the server's own, and no plugin can switch it off. On our test server 1000 bots standing together took about 40 ms a tick and 1000 marching about 75 ms (about 86 ms before 6.1.1), where 300 marching took 7 ms. If a crowd that size lags, split it: two armies of 500 a few hundred blocks apart cost less than one of 1000.

### The bot limit

`performance.max-bots` (6.6.2) caps how many bots there can be at once. Every bot counts the same: spawned with `/fb spawn`, from a save or a scene, a clone, one coming back after a restart, one that joined by itself, the Player Cannon's and an extension's. Once there are that many, a new one is turned away with a message saying so, and the rest of a big `/fb spawn` is left out: `/fb spawn 50` with room for 20 spawns 20. After a restart, the bots that don't fit stay out, and the console says how many. Renaming a bot still works at the limit, since it's the same bot. It's `0` at first, which means no limit. Change it in `/fb settings`, the web editor or config.yml. The other limits (`restart.max-bots`, `joining.max-bots`, `cannon.max-bots` and `extensions.max-bots-each`) still apply as well.

### Low FPS in a crowd

How fast the server runs (TPS) and how fast a player's game draws (FPS) are two different things. A player's game has to draw every bot it's sent, with its armour, what it holds and its name tag, so a few hundred bots on screen slow that game down however fast the server is. A few hundred real players would do the same. Three things help:

- **`performance.max-visible-bots`** (off by default). Each player is only sent the bots nearest them, and the rest as they come closer. With `150`, a player in a crowd of 1000 gets 150. The other bots still fight, march and count; that player just isn't sent them, and they're off that player's tab list until they're near. On our test server a player beside 200 fighting bots was sent about 9,200 packets a second with every bot shown, and about 3,400 with a limit of 50. Leave it at `0` when you're filming a big army and want every bot in the shot.
- **The player's own Video Settings:** Entity Distance down, Entity Shadows off, Particles on Minimal.
- **Performance mods in the player's game** help too: Sodium, Entity Culling and ImmediatelyFast.

We can measure what a player's game is sent, not the frame rate on your players' machines, so try a limit and see what it does for them.

A slow moment when a lot of bots spawn is the same thing: every new bot is a player the game has to set up. From 6.1.1 a big spawn arrives a few bots each tick, which spreads it out.

### Building

Building is always a last resort. A bot looks for stairs, slopes and ways round first.

- **Pillaring** (on by default): when you're above it and there's no way up, it crouches, jumps and places blocks under itself until it's level with you.
- **Stuck down a pit or below a ledge:** it gets out the way you would. It throws an ender pearl up onto your level (landing on top of a block, not against the side), throws a wind charge under its feet, or walks to the side nearest you and builds up against it.
- **Under an overhang (6.4.5):** a bot below a ledge it can't jump up walks out from under the roof to open sky, then builds up from there, instead of jumping into the ceiling.
- **After a teleport (6.4.5)** a bot forgets where it was stuck, so steps right in front of it are walked up, not pillared.
- **Bridging** (off by default): when there's a gap or water in the way and no way round, it bridges across the way a player does: it turns round, crouches, looks down behind it and backs out over the edge, placing blocks. On the far side it stands up and turns back round. Each bridge is a little different, like a player's: its own slightly-off angle, eased head turns and an uneven pace (6.4.5).
- **Gaps while chasing** (`movement.gap-blocks`, on): see [Moving like a player](#moving-like-a-player).

**Only its own blocks** (`building.only-own-blocks`): a player can only build with blocks they're carrying, and bots can be the same. They use up the blocks they carry, and with none, they don't pillar, bridge or build over gaps; they go round or wait. Blocks given with `/give` (or by another plugin) go into its pack and count (6.4.7). Any full solid block works (not obsidian, TNT, or sand and gravel, which fall).

| Value | What it does |
|---|---|
| `kit` (default) | Once a bot has been given anything (a kit, gear), it only builds with blocks it carries. A bot with an empty inventory builds as it always has. |
| `true` | Always. A bot carrying nothing builds nothing. |
| `false` | Never. Bots build without carrying blocks. |

`building.blocks` lists what they build with (or prefer, carrying several). Each bot picks one when it spawns.

## For developers

There are two ways to build on FightBot. This page has the basics for both, and what a bot is underneath.

| You want to... | Use |
|---|---|
| Have your own plugin control bots: move them, fill their packs, start and stop fights | [The plugin API](#the-plugin-api) |
| Make an add-on for bots that any server can drop in safely | [An extension](#making-an-extension) |
| Only tell bots from players (an anticheat, stats, an economy) | `FightBotAPI.isBot(player)`, below |

| | Plugin API | Extension |
|---|---|---|
| **Goes in** | `plugins/` | `plugins/FightBot/extensions/` |
| **Can use** | Everything a plugin can | Only FightBot's tools and safe Java |
| **Bots' items** | Read and change them | Put on kits |
| **Internet and files** | Yes | No |
| **Checked by FightBot before it runs** | No | Yes, every class |
| **Since** | 6.6.3 | 6.6.0 |

### Is this player a bot?

A bot is a real server-side player: `Bukkit.getOnlinePlayers()` has it, and it joins, dies and leaves with the normal events. To tell one from a person, any of these work:

| Way | Needs FightBot's classes? | Right from |
|---|---|---|
| `FightBotAPI.isBot(player)` | Yes | Before the join event (6.6.3) |
| Its UUID | No | Before the join event (every version) |
| The `fightbot` scoreboard tag | No | Before the join event (6.6.3; just after it in older versions) |
| The `NPC` metadata | No | Before the join event (6.6.3), when `anticheat.npc-tag` puts it on |

**The API** (6.6.3). Add `softdepend: [FightBot]` to your plugin.yml. It can be called from any thread:

```
import com.example.fightbot.FightBotAPI;

if (Bukkit.getPluginManager().isPluginEnabled("FightBot") && FightBotAPI.isBot(player)) {
    return;   // one of FightBot's bots
}
```

- `isBot(Player)` is all most plugins need.
- `isBot(UUID)` knows every bot that has joined since the server started.
- `isBot(UUID, String name)` works it out from the two alone, for a bot on another server.

**Without the API**, the UUID says it for certain:

```
UUID bot = UUID.nameUUIDFromBytes(("FightBot:" + player.getName().toLowerCase(Locale.ROOT))
        .getBytes(StandardCharsets.UTF_8));
boolean isBot = player.getUniqueId().equals(bot);
```

Nobody can pass for a bot with this. Mojang accounts have version 4 UUIDs, cracked players get theirs from `OfflinePlayer:<name>`, and Bedrock players get Floodgate's. So an anticheat can skip bots without letting any player through.

### What a bot has, and hasn't

- **No client.** Nothing answers packets: no client brand, plugin channels, keep-alive or sign and anvil replies. A check that waits for an answer has to skip bots.
- **The address `127.0.0.1`** on every bot.
- **Real gameplay events.** Hits, projectiles, deaths and drops fire the usual events with the bot as the player.
- **`/fb control`.** While someone plays as a bot, they're hidden and the bot does what they do. Their hits, arrows, wind charges that hit someone and TNT they light count as the bot's, so `getKiller()` is the bot (wind charges and TNT from 6.6.3). On Paper the driver's own attack is cancelled in `PrePlayerAttackEntityEvent`, before there's a damage event at all.

## The plugin API

New in 6.6.3. A Java API for ordinary Paper and Spigot plugins: read and change what a bot carries, move it, start and stop fights, and get told when something happens. It's local, so there's no key and nothing to sign up for.

Your plugin decides what a bot does with its day; FightBot does the fighting, with exactly the items the bot has. The [full example](#a-full-example-plugin) further down does just that.

### Setting it up

In your `build.gradle.kts`. FightBot is `compileOnly`, because the server already has it:

```
repositories {
    maven("https://repo.papermc.io/repository/maven-public/")
    maven("https://api.modrinth.com/maven")
}
dependencies {
    compileOnly("io.papermc.paper:paper-api:1.21.4-R0.1-SNAPSHOT")
    compileOnly("maven.modrinth:paper-fight-bot:6.6.3")
    // or a jar you downloaded: compileOnly(files("libs/FightBot-6.6.3.jar"))
}
```

In your `plugin.yml`, one of these:

```
depend: [FightBot]        # yours needs FightBot
softdepend: [FightBot]    # yours works without it: check isPluginEnabled("FightBot") first
```

Then:

```
import com.example.fightbot.*;

BotHandle bot = FightBotAPI.getBot(player);        // null for a real player
if (bot != null) {
    bot.give(new ItemStack(Material.DIAMOND_SWORD));
    bot.walkTo(home);
    bot.fight(enemy);
}
```

> **Use it on the main thread.** Everything but `isBot` throws an `IllegalStateException` anywhere else. From another thread, wrap it in `Bukkit.getScheduler().runTask(plugin, () -> ...)`.

### Finding and spawning bots

| `FightBotAPI.` | What it does |
|---|---|
| `isBot(player)`, `isBot(uuid)`, `isBot(uuid, name)` | Is it a bot? From any thread, and right from before the join event |
| `getBot(player)`, `getBot(name)` | The bot, or null |
| `getBots()` | Every bot in the game now |
| `spawn(name, location)` | A new bot. `null` as the name picks one. Gives null if it couldn't: the name's taken, the server's full, or `performance.max-bots` is reached |
| `isReady()`, `getVersion()`, `API_VERSION` | FightBot is on; its version; a number that goes up when the API gets something new |

A `BotHandle` is safe to keep. Once its bot has gone, `isAlive()` is false and the rest do nothing. After `/fb rename`, get a new one.

| About a bot | What it gives |
|---|---|
| `getName()`, `getPlayer()` | Its name, and the server's own `Player`, for everything Bukkit can do with one |
| `isAlive()`, `getGroup()`, `getActivity()` | In the game; its group, or null; what it's busy with in words, or null |
| `isControlled()` | Someone is playing as it (`/fb control`). It takes no orders until they stop |
| `remove()` | Takes it out of the game |

### Its items

A bot's things are kept by FightBot. `player.getInventory()` only has what it holds and wears, so use these. Items you get are copies: change them, then put them back.

| Method | What it does |
|---|---|
| `getItems()` | Everything in its pack |
| `getPack()`, `setPack(items)` | The pack as 36 squares, null where empty |
| `getItem(square)`, `setItem(square, item)` | One square, 0 to 35 |
| `give(items...)` | Into the pack, topping up stacks. What didn't fit comes back to you, and nothing is dropped |
| `take(material, amount)` | Takes up to that many, from its pack and then its hands. Gives how many it took |
| `count(material)` | How many it has, in its pack and its hands |
| `getEquipment(slot)`, `setEquipment(slot, item)` | What it wears and holds: `HEAD`, `CHEST`, `LEGS`, `FEET`, `HAND`, `OFF_HAND` |
| `hold(material)` | Takes it out of the pack into its main hand. What it held goes in the pack |
| `applyKit(name)` | A kit's number, or a ready-made one like `"mace"`. Replaces everything it has |

- **Crafting** is `take` the ingredients and `give` the result.
- **It picks up drops by itself** when it walks over them.
- **It uses what it finds.** In a fight it takes out its best melee weapon, puts on better armor (`gear.wear-best-armour`), eats golden apples, throws its pearls, and so on.
- `/give` and `player.getInventory().addItem(...)` work too: FightBot moves those items into the pack within a second.

### Moving it

| Method | What it does |
|---|---|
| `walkTo(location)` | Finds its own way there, then stands. `BotWalkEndEvent` says when it's done. False if it's busy or that's another world |
| `isWalking()` | On its way somewhere |
| `move(direction, sprint, ticks)` | Holds a movement key down: `FORWARD`, `BACK`, `LEFT`, `RIGHT`. Nothing is avoided for it |
| `jump()`, `sneak(on)` | As a player does |
| `look(yaw, pitch)`, `lookAt(location)` | Turns it there at once |
| `teleport(location)` | Straight there |

FightBot runs gravity and collisions for a bot, because it has no client to do it. If you move the body yourself with `setVelocity`, that works too, but `walkTo` and `move` look more like a player.

### Its hands

| Method | What it does |
|---|---|
| `mine(block, done)` | Mines it like a player: its best tool out, the time the game says, the usual `BlockBreakEvent` and drops, and wear on the tool. `done` is told whether it broke. Stand within about 4.5 blocks |
| `isMining()` | Busy with a block |
| `leftClick()`, `rightClick()` | A click at whatever it's looking at: hit, open a door, use what it holds |

`mine` says false for blocks bots leave alone: chests, furnaces, beds, bedrock, and crops and other things without a solid shape. For those there's Bukkit's `bot.getPlayer().breakBlock(block)`.

### Fighting

| Method | What it does |
|---|---|
| `fight(player...)` | Fights them (players or bots) until they're dead or you stop it. It drops what it was doing. False if they're all in creative or spectator |
| `attack(entity)` | Fights a mob or an animal within 12 blocks |
| `hunt(player)` | Hunts a real player down from anywhere in the world, and goes on after each kill. False for a bot |
| `stop()` | Stops everything: fighting, walking, mining, hunting. It leaves whoever it was fighting alone for a few seconds, even if they keep hitting |
| `isFighting()`, `getOpponents()`, `getMobTarget()` | Is it fighting, and who |
| `getDifficulty()`, `setDifficulty(level)` | 1 Easy, 2 Medium, 3 Hard; 0 for the server's default |
| `getSwitch(key)`, `setSwitch(key, on)` | A switch from its settings menu, for this bot only. `BotHandle.getSwitches()` lists the keys: `pearls`, `shield`, `mace`, `mining`, `fightback-players`, `fightback-mobs` and so on |

You don't have to start every fight. With the `fightback-` switches on, a bot hits back by itself, and you're told with an event.

### Events

Ordinary Bukkit events, on the main thread, a tick after it happens. None can be cancelled.

| Event | When |
|---|---|
| `BotFightStartEvent` | A bot started fighting: told to, or fighting back. `getOpponents()`, or `getMob()` |
| `BotFightEndEvent` | The fight's over and it's free again |
| `BotWalkEndEvent` | A `walkTo` is over. `hasArrived()` is false if it couldn't get nearer or something else came up |

A bot joins, gets hurt, dies and leaves with the game's own events: `PlayerJoinEvent`, `EntityDamageEvent`, `PlayerDeathEvent`, `PlayerQuitEvent`. A dead bot is gone for good, and gets no `BotFightEndEvent`.

### Sharing a bot with FightBot

If your plugin gives a bot its own life (farming, building, trading), this is what works:

- **Do your work while it isn't fighting.** On `BotFightStartEvent` stop giving it orders, and carry on at `BotFightEndEvent`.
- **Ask before you order.** `walkTo` says false while a bot is busy with a patrol, a formation or a fight. `getActivity()` says with what, and `stop()` frees it.
- **Keep its things in the pack.** If you have your own list of what a bot farmed, FightBot can't fight with it.
- **Worn armor gets fixed for free** while a bot stands about: 30 seconds after a fight (`gear.repair-after-fight-seconds`, up to 3600). Weapons and tools aren't.
- **Idle bots can leave.** If the server uses `idle-despawn`, a bot in a group stays, and so does one with `setSwitch("idle-leave", false)`.

### A full example plugin

A small survival plugin, complete. Its bots find logs, walk to them, mine them, pick up the drops and craft a sword. Hit one, and FightBot fights you with that sword; after the fight it goes back to work.

[Download it](assets/downloads/fightbot-plugin-example.zip)

{{source assets/downloads/fightbot-plugin-example.zip}}

## Making an extension

New in 6.6.0. An extension is a small jar that gives bots something new to do. FightBot loads it itself, from `plugins/FightBot/extensions/`, and checks every class in it first, so server owners can try one without having to trust it like a plugin.

This page has how they work, every tool they can use, and a [complete example](#example-extension) that uses all of them. If you're making an ordinary plugin instead, you want [the plugin API](#the-plugin-api).

### How it works

1. The server starts, or someone types `/fb extensions reload`.
2. FightBot reads each jar's `extension.yml`, then every class in it. If any class uses something that isn't allowed, the jar is refused and nothing in it runs.
3. It loads the jar in a space of its own, where it can only see its own classes, FightBot's tools and the safe parts of Java.
4. It makes your main class and calls `onEnable(api)`. That `api` is the way to everything: bots, players, commands, menus, effects, timers, events and storage.
5. From then on FightBot calls you: when someone types your command, clicks your menu, a timer is due, or something happens on the server.
6. When it turns off, FightBot calls `onDisable()`, then removes its commands, timers, menus and the bots it spawned.

### What an extension can do

An extension can:

- spawn bots and tell them what to do: walk, fight, stop, roam, look, chat, emote, put on a kit, sneak, jump and swing
- add its own commands under `/fightbot`, such as `/fightbot party`
- show chest menus, particles, sounds, titles, lightning and fireworks that hurt nobody
- react when players join, leave, chat or die, and when a bot is hit or dies
- run things later or on a timer, and keep a few values of its own between restarts

Because an extension runs on someone else's server, it can't:

- reach the internet, so no data ever leaves the server
- read or write files, apart from its own small list of values
- change FightBot's config, skins or models
- download or install anything
- touch other plugins, the server itself, or Java's internals
- start threads or run anything off the server's main thread

FightBot checks every class in a jar before any of it runs, and refuses a jar that uses anything outside the tools on this page. It also runs each extension in a space of its own, where it can see only its own classes, FightBot's extension tools and the safe parts of Java.

### Adding one to a server

- Put the extension's `.jar` in `plugins/FightBot/extensions/`.
- Run `/fightbot extensions reload`, or restart the server.
- `/fightbot extensions` lists them, with a switch for each. The web editor has an Extensions tab that does the same.
- The console says what each extension can do when it turns on, or why it was refused.

Using an extension's commands needs `fightbot.extension.<id>`, or `fightbot.extensions` for all of them. Turning extensions on and off needs `fightbot.extensions`. Both are for ops by default. To turn extensions off altogether, set `extensions.enabled: false` in FightBot's config.

FightBot never downloads extensions for you. One gets onto a server only when its owner puts the jar in that folder.

### Your first extension

You need Java 17 or newer and the FightBot jar (6.6.0 or later), which has the extension tools in it. An extension is one class that implements `Extension`, plus an `extension.yml`. This one adds `/fightbot wave`, and every bot waves at whoever typed it:

```
package com.yourname.wave;

import com.example.fightbot.api.*;

public final class Wave implements Extension {
    @Override
    public void onEnable(FightBotApi api) {
        api.commands().register("wave", "every bot waves at you", call -> {
            PlayerRef player = call.player();
            if (player == null) { call.reply("&7Only players can be waved at."); return; }
            for (Bot bot : api.bots().all()) {
                bot.lookAt(player);
                bot.swing();
            }
            call.reply("&a" + api.bots().all().size() + " bots waved.");
        });
    }
}
```

`onEnable` runs when the extension turns on. Register your commands, events and timers there. `onDisable` is optional: when an extension turns off, FightBot removes its commands, timers, menus and the bots it spawned by itself.

Everything FightBot calls in your extension runs on the server's main thread, one thing at a time, so you never need locks. Keep each call quick: a slow extension slows the whole server.

### extension.yml

Put this at the top of the jar, next to your package folder:

```
id: wave                         # 2-32 small letters, numbers and -
name: Wave
version: 1.0.0
main: com.yourname.wave.Wave     # the class that implements Extension
author: YourName
description: "/fb wave - every bot waves at you"
fightbot: 6.6.0                  # the oldest FightBot it works with
```

The id names its permission, `fightbot.extension.wave`, and the file its values are kept in. A jar may hold only classes, `extension.yml`, `META-INF` and `.txt` or `.md` files, such as a readme or licence.

### FightBot's extension tools

They're all in `com.example.fightbot.api`, reached from the `FightBotApi` your `onEnable` is given. Text you send players can use `&` colour codes, like `&a` for green.

#### FightBotApi

| Method | What it does |
|---|---|
| `id()`, `version()` | Your extension's id and version, from extension.yml |
| `fightBotVersion()` | The FightBot version it's running on |
| `log(text)` | A line in the server console, marked with your extension's name |
| `bots()`, `players()`, `commands()`, `menus()`, `effects()`, `timers()`, `events()`, `storage()` | The tools below |

#### Bots and Bot

| Method | What it does |
|---|---|
| `bots().all()` | Every bot on the server |
| `bots().mine()` | The bots your extension spawned |
| `bots().get(name)` | One bot by name, or null |
| `bots().spawn(pos)`, `spawn(name, pos)` | A new bot, with a random name or the one you give. It's removed when your extension turns off |
| `name()`, `alive()`, `pos()`, `health()`, `maxHealth()`, `group()`, `fighting()` | About the bot |
| `walkTo(pos)`, `teleport(pos)` | Send it somewhere |
| `fight(player)`, `fight(bot)`, `stop()`, `roam()` | Fight someone, stop what it's doing, or wander |
| `lookAt(player)`, `lookAt(pos)`, `stopLooking()` | Where it looks |
| `say(text)` | Says it in chat, as the bot. Up to 200 characters, and never a command |
| `emote(name)`, `kit(name)` | Play an Emotecraft emote, or put on one of the server's kits. False if there isn't one by that name |
| `sneak(on)`, `jump()`, `swing()` | Small movements |
| `remove()` | Takes the bot off the server |

#### Players and PlayerRef

| Method | What it does |
|---|---|
| `players().online()`, `players().get(name)` | The real players online (never bots) |
| `name()`, `id()`, `online()`, `pos()`, `health()`, `gameMode()` | About the player |
| `hasPermission(name)` | Whether they have a permission |
| `message(text)`, `actionBar(text)`, `title(title, subtitle, fadeIn, stay, fadeOut)` | Show them text |
| `sound(name, volume, pitch)` | A sound only they hear, like `entity.player.levelup` |

An extension can't see a player's inventory, address or anything they haven't shown everyone.

#### Commands

| Method | What it does |
|---|---|
| `commands().register(name, description, run)` | Adds `/fightbot <name>`. False if FightBot or another extension already has that name |
| `register(name, description, run, tab)` | The same, with Tab suggestions: given the words typed so far, return the choices |
| `call.args()`, `call.player()`, `call.senderName()`, `call.reply(text)` | Inside your command: what was typed, who typed it (null from the console), and answering them |

#### Menus

| Method | What it does |
|---|---|
| `menus().create(title, rows)` | A chest menu of 1 to 6 rows |
| `menu.item(slot, item, name, lore, onClick)` | Puts an item in a slot, such as `"DIAMOND_SWORD"`. Clicking it calls onClick; nobody can take items out |
| `menu.open(player)`, `menu.close()` | Show it, or close it for everyone looking |
| `click.player()`, `slot()`, `rightClick()`, `shiftClick()` | About a click |

#### Effects

| Method | What it does |
|---|---|
| `effects().particle(pos, particle, count, spread)` | Particles, like `"NOTE"` or `"HEART"` |
| `effects().sound(pos, sound, volume, pitch)` | A sound everyone nearby hears |
| `effects().lightning(pos)` | Lightning that only looks like it: no damage, no fire |
| `effects().firework(pos, colours...)` | A firework burst in colours like `"#FF55FF"`. It hurts nobody |

#### Timers

| Method | What it does |
|---|---|
| `timers().later(ticks, run)` | Runs once after that many ticks (20 ticks is a second) |
| `timers().every(ticks, run)` | Runs again and again, every that many ticks |
| `timer.cancel()`, `timer.running()` | Stop it, or check it's still going |

#### Events

| Method | Called when |
|---|---|
| `events().onJoin(player -> ...)`, `onQuit(...)` | A real player joins or leaves |
| `events().onChat((player, text) -> ...)` | A real player chats |
| `events().onDeath(player -> ...)` | A real player dies (a bot dying is `onBotDeath`) |
| `events().onBotHit((bot, player) -> ...)` | A player hits a bot |
| `events().onBotDeath(bot -> ...)` | A bot dies |

#### Storage

| Method | What it does |
|---|---|
| `storage().get(key)`, `get(key, otherwise)` | A value you kept, or null (or `otherwise`) |
| `storage().set(key, value)` | Keeps a value between restarts. `null` forgets it. False if you're over the limit. A key is 1 to 64 letters, numbers, `_` or `-` |
| `storage().keys()` | Every key you've kept |

#### Pos

A place: `new Pos(world, x, y, z)`, or with a yaw and pitch to face. It has `add(dx, dy, dz)`, `facing(yaw, pitch)` and `distance(other)`.

### The Java you can use

Write ordinary modern Java: classes, records, enums, lambdas, streams, switch patterns and text blocks all work. What your code can use is:

- **java.lang:** strings, numbers, `Math`, the usual exceptions, and from `System` only the clock (`currentTimeMillis`, `nanoTime`) and `arraycopy`
- **java.util:** lists, maps, sets, `Random`, `UUID`, `Optional` and the rest of the collections
- **java.util.function, java.util.stream, java.util.regex, java.util.concurrent.atomic**
- **java.time, java.text, java.math**

Anything else is refused: files (`java.io`, `java.nio`), the network (`java.net`), reflection, threads, `System.exit`, system properties, Bukkit, Paper and FightBot's own classes. Parallel streams are refused too, because they run on other threads.

### Limits

| Each extension can have | Up to |
|---|---|
| Bots it spawned, at once | 50 (the server owner sets this: `extensions.max-bots-each`) |
| Timers at once | 64 |
| Menus at once | 32 |
| Fireworks | 20 a second |
| Stored values | 500 keys, each up to 1,000 characters |
| The jar | 4 MB, 500 classes |

An error in your extension doesn't reach the server or other extensions: the console says what went wrong, and FightBot carries on. If one has 20 errors in a minute, FightBot turns it off; `/fightbot extensions on <id>` turns it back on.

### Building the jar

Compile against the FightBot jar, then put your classes and `extension.yml` in a jar:

```
javac --release 17 -cp FightBot-6.6.3.jar -d out $(find src -name '*.java')
cp extension.yml out/
jar cf wave.jar -C out .
```

With Gradle, the FightBot jar is a `compileOnly` dependency, because the server already has it:

```
dependencies {
    compileOnly files('libs/FightBot-6.6.3.jar')
}
java { toolchain { languageVersion = JavaLanguageVersion.of(17) } }
```

Don't put FightBot's classes in your jar. Then copy it to a test server's `plugins/FightBot/extensions/` and run `/fightbot extensions reload`.

### When a jar is refused

The console names each class and what it used, for example:

```
Extension wave.jar was refused, and nothing in it runs:
com.yourname.wave.Wave uses java.net.URL - the internet isn't allowed
```

Take that part out and build it again. A library you added to your jar is checked the same way, so a library that reads files or uses the network is refused too. `/fightbot extensions info <id>` shows what an extension uses, and why it was refused.

### The examples

Two examples to start from. Each zip has the code, its `extension.yml` and a script that builds it.

#### Example Extension

Like an example mod: it doesn't do anything useful, it just uses every tool on this page, one class for each, with comments saying what every line does. Copy it to start your own. `/fightbot example` opens a menu of demos: spawn a bot, make it fight you, effects, a countdown on a timer, what an extension knows about you, and values kept between restarts. `/fightbot example help` lists the rest.

[Download it](assets/downloads/example-extension.zip), or read the whole thing here:

{{source assets/downloads/example-extension.zip}}

#### Dance Party

`/fightbot party` sets the bots near you dancing, with note block music, notes over their heads and fireworks. `/fightbot party music` opens a menu to choose the instrument, which it remembers. A small, finished extension, to see how the pieces fit together.

[Download it](assets/downloads/dance-party-example.zip), or read it here:

{{source assets/downloads/dance-party-example.zip}}

Sharing extensions on this site, the way skin packs are shared, is on the way. Every one will be checked before anyone can download it.

## Problems and answers

**Bots lag my server.**
Update to the newest version: 6.1.0 made bots cost a fifth to a third less in a fight, about half as much standing idle, and keep far less of a survival world loaded, and 6.4.9 took another seventh off big fights (see [Performance](#performance)). If you changed the `performance` settings, put them back to the defaults. Then check the rest:
- **Debug logging** (`/fb debug off`) should be off unless you're recording a log for us.
- **Mobs:** a bot is a player to them, and they attack it. With `performance.mob-spawning: false` they don't spawn round bots, but they still spawn round you.
- **How many bots are fighting at once** matters most. A bot standing in a formation costs a fraction of one in a fight.
- **Slow to spawn?** Every bot is a real player, so plugins that do something when a player joins do it for every bot too: a skin plugin looking the name up online, a join message, a database. From 6.4.5 the console says once when that makes spawning slow. A [debug log](#still-stuck-send-a-debug-log) lists every plugin with code that runs on join and how long the last spawn took, and from 6.4.9 every freeze names the plugin the server was busy in. The console says it too, once for each plugin. If the same freezes happen when a real player joins with no bots on, the plugin is slow for everyone; the bots just join more often. Scenes also load a few bots a tick now, so a big one doesn't freeze the server.
- **Freezes?** From 6.4.9 a [debug log](#still-stuck-send-a-debug-log) names what the server was busy with in every freeze, plugin by plugin, and a TIME line each minute shares out its time between the server, the bots, FightBot and each of your plugins.
- Still slow? Run `/spark profiler start`, play for a minute, `/spark profiler stop`, and send us the link with a [debug log](#still-stuck-send-a-debug-log).

**My FPS drops when there are lots of bots.**
That's your game drawing them, not the server. Set `performance.max-visible-bots` (try `150`), and in your own game turn Entity Distance down, Entity Shadows off and Particles to Minimal. See [Low FPS in a crowd](#low-fps-in-a-crowd).

**My game crashes when a bot is near (with CPM on the server).**
That's the Simple Voice Chat and Customizable Player Models mods together (Minecraft 26.3): Voice Chat crashes drawing its icon above someone. From 6.0.1, with CPM on the server, bots never show an icon and stay quiet (`identity.models.voice-safe`), so update FightBot. A real player can still set it off; that's for the mods to fix.

**Bots stopped talking and answering.**
CPM is on your server, so bots stay quiet: that keeps the Voice Chat and CPM mods from crashing players' games. `/fb vc` says so. Once both mods have fixed it, set `identity.models.voice-safe: false`.

**A bot doesn't answer when I talk to it.**
Type `/fb ai watch`, then talk to it again. No *hearing you* at all: voice chat isn't sending your voice, so check your microphone in Voice Chat's settings. Otherwise it says why: not facing a bot that can answer, the bot is deafened, CPM is on the server (bots stay quiet), the chat's over, or an error from the AI company. `/fb ai` shows whether it's listening at all.

**The AI says Groq wants the terms accepted.**
On console.groq.com, open the Playground, pick `canopylabs/orpheus-v1-english` and accept its terms. FightBot tries again by itself every 2 minutes.

**My `.cpmproject` file does nothing.**
It's the CPM editor's save file, not a model. Export it as a model first. See [Player models](#player-models).

**Emotes or models don't show.**
You need the mod in your own game, as well as the plugin on the server. If the console says *"Client doesn't support emotes"* when you join, Emotecraft in your game didn't connect - usually your game is on a different Minecraft version than the server.

**The skin signing service is "busy", or asked FightBot to wait.**
That's normal. FightBot waits and carries on by itself. `/fb skins` shows progress. See [About signing](#about-signing-the-wait-messages).

**"Found names" isn't going up, or nothing shows in the console.**
- It only looks **while nobody is on the server** (bots don't count). `/fb skins` says who it's waiting for. To keep looking with players on, set `identity.find-skins.only-when-empty: false`.
- It's slow on purpose, to stay inside Mojang's limits: at most one name every 10 seconds, so give it a few minutes.
- Hiding the player count in the server list ("???") doesn't affect it.

**Bot names look weird or fake.**
Fixed in 5.20.4: made-up names look like real players' names (`jake2011`, `SleepyPanda`, `itz_ava`). Want your own? Set `identity.name-source: file` and list them in `botnames.yml`.

**"No skin for 'TongZesu': no Minecraft account has that name."**
Fixed in 5.20.3. TongZesu was one of FightBot's built-in skins, and that account no longer exists. Nothing was wrong with your config.

**Bots look like Steve.**
Type `/fb skins`. It tells you what's missing. The usual causes:
- `skin-source` is `none`
- the skins folder is empty
- `skin-names` is empty
- the skins are still signing

**A bot never uses crystals.**
It needs end crystals, obsidian (or obsidian or bedrock nearby) and a target within `crystal.range`. It also only places a crystal that hurts its target more than itself: with no armour, every crystal would cost it too much, so it doesn't crystal. Give it armour (Blast Protection helps) and totems. Check **Crystal PvP** in its settings and `crystal.enabled`.

**A bot never uses carts.**
It needs TNT minecarts, rails, arrows, and a bow or crossbow, plus flint and steel unless the bow has Flame (cobwebs help). It starts from about 3 to 5 blocks off, with room for a rail beside its target. It doesn't try in the rain, since rain puts burning arrows out. Check **Cart PvP** in its settings and `cart.enabled`.

**Bots spawned near the world spawn instead of where I said (1.20.5 to 1.21.x).**
Fixed in 6.0.10: bots appear exactly where they're spawned.

**A server won't link to the proxy.**
Type `/fb network` on that server. It says why. The usual causes:
- FightBot isn't in the proxy's `plugins` folder yet
- BungeeCord: `network.secret` isn't set (see [Setting it up](#setting-it-up))
- the proxy is on another machine: set `network.proxy`
- the proxy can't tell which server it is: set `network.server-name` to its name in the proxy's config

**A command block stopped spawning bots.**
FightBot stopped it for spawning too many bots too fast. Ops were told which one. Run `/fb reload` to let it spawn again. See [Command blocks](#command-blocks).

**I can't hit a bot right after it teleports or pearls.**
Fixed in 5.17.2: bots can be hit the moment they arrive, like players.

**Bots crit me while walking, or hit me the instant I'm in reach.**
Fixed in 5.17.2: bots only crit when they jump and fall, like you, and take a moment to react. See [How bots swing](#how-bots-swing).

**A dead bot didn't drop its armour.**
Fixed in 5.17.2: bots drop everything they had, like a player, unless the world keeps inventories (`death.drop-items` changes that).

**A bot fighting me stopped at the edge of a drop.**
Fixed in 5.17.4: when you're on a lower step, past a 3-block drop, the bot jumps down after you. From 6.1.0 it also crosses a dip when you're level with it or higher on the far side: it waits a moment, hops down if the fall is safe, and climbs up to you. If one still stops, turn on `/fb debug on` and send the log from `plugins/FightBot/debug/`.

**Bots fall into the void while bridging, or push each other off.**
Update to 6.4.5. A bot no longer steps, drifts or gets pushed off an edge where the fall would kill it, and it bridges all the way across a gap over the void instead of jumping. Bots also bridge over water pouring off a ledge instead of walking off into it.

**A bot is stuck under a ledge, jumping and crouching.**
Update to 6.4.5: it walks out from under the overhang to open sky and builds up from there. A bot you teleport also forgets where it was stuck, so it walks up steps instead of pillaring.

**`/fb fight` says a player isn't online, but they are.**
They're probably nicked. From 6.4.5 every command finds a player by their nickname too, as long as no other player has the same one. From 6.4.8 that includes nicks that change the player's own name, like Scripted Solutions' nicks.

**Bots spawn a block or two away from where I'm standing.**
From 6.4.5 `/fb spawn` puts each bot exactly where you stand. Before, a new bot moved away from bots already there. Want that back? `orders.spawn-apart: true`.

**Bots leave their water behind.**
Update to 6.4.5: a bot goes back for its water within 16 blocks, and a bot that dies or is removed takes its water with it.

**Bots hop up and down when they march along a path.**
Update to 6.4.6. A dirt path sits a pixel lower than grass, and bots took the next path block for a step to jump. Now they walk it, like a player.

**Bots sprint-jump the whole time.**
Update to 6.4.6: they only sprint-jump to close a gap to someone they're fighting or hunting: 12 blocks or more, or someone running from them, plus the odd jump in for a crit. Marching, guarding and roaming bots never do. `movement.sprint-jump: false` turns it off.

**Bots won't bridge across the void.**
Update to 6.4.7, and check two things: `building.bridge: true` (it's off at first), and blocks to build with. A bot that's been given a kit only builds with blocks it carries; from 6.4.7 blocks you give it with `/give` count too. `/fb debug on` says why a bot at the edge isn't bridging.

**Bots stop at the edge of a path or bridge across the void.**
Update to 6.4.7. A bot after someone more than 40 blocks away never worked out a route, and walked straight at them; now it follows the path. Orders to a lot of bots also used to leave most of them without a route.

**A bot fighting a crowd spins round and walks backwards.**
Update to 6.4.7. It backs off away from all of them now and keeps going that way, keeps at one enemy instead of turning to whoever's nearest, and runs forwards. Surrounded, it stands its ground.

**Idle bots move their heads.**
That's the glance from 6.4.6, so a crowd doesn't stand like statues. Bots always come back the way they were placed. `head-movement.idle-glance: false` keeps them still, and so does `/fb look`.

**Marching or surrounding bots teleport to me.**
Fixed in 6.4.8. They always walk to their place now, however far behind they are. On a laggy server, half a march used to jump to a leader who had got ahead. To have far-off bots brought to you again, set `formation.teleport-distance` to a number (16 or more).

**Bots with pickaxes stand stuck behind a wall.**
From 6.4.8 a bot carrying a pickaxe digs through to whoever it's after when there's no way to walk there, and mining is on by default. From 6.5.3 it also digs through a thin wall when they're close and the way round is long. Check `mining.enabled` and the bot's own **Mining** switch, and that a protection plugin isn't stopping it (the debug log says so).

**Free roamers walk into walls, or a crowd of roamers lags.**
Better in 6.4.8. Roamers pick open spots they can walk to, a crowd spreads out over more ground, and roamers nobody can see stand still and cost almost nothing (`performance.unseen-roamers-rest`). See [Roaming](#roaming).

**A group I send free roaming follows one leader.**
That's a squad. Add `apart` (`/fb roamingfree --group army apart`), or set `roaming.free-apart: true` so a group always spreads out (6.4.8).

**Bots on a route go stop, go, stop, go.**
Fixed in 6.4.8, with `roaming.stop-at-points: false`. A bot now turns for the next point the moment it reaches one.

**A patrol from the groups menu doesn't go after anyone.**
Its route had no targets. From 6.4.8 the route's targets screen opens straight after, so you can pick who they patrol for.

**A bot is stuck in a hole.**
From 6.1.0 a bot in a hole it can't jump out of builds a block or two under itself and climbs out, or pearls out. It needs **Pillaring** on (`building.pillar`, and the switch in its settings menu) and, with `building.only-own-blocks` on, blocks in its pack.

**Bots following me wander off.**
Fixed in 6.1.0. Marching bots keeping pace behind a walking player were wrongly counted as stuck every two seconds and sent round by another way.

**A big march trails off in a long thin line, and bots jump about when I turn.**
Fixed in 6.1.1. A crowd now marches wider (1000 bots: 23 across instead of 3), and a bot at the back walks round a turn instead of being moved to its new place. See [Marching and surrounding](#marching-and-surrounding).

**Bots following me suffocated in a wall.**
Fixed in 6.1.1. A bot brought to its place is put in the middle of a block of open ground, never against the side of a hill, and one that does end up inside a block steps straight out of it.

**Bots pile up on me, or fall out of the sky, when I fly.**
Fixed in 6.1.1. With the player they follow in the air, bots keep their places on the ground underneath.

**Mobs kill my bots while they stand there.**
From 6.1.0 bots hit back at mobs that attack them (`combat.fight-back.mobs`), and mobs no longer spawn round a bot on its own (`performance.mob-spawning`).

**Bots don't talk.**
Type `/fb vc`. Simple Voice Chat has to be on the server, and only bots that "talk" say anything. FightBot's own lines come with updates; your own files only play when someone types `/fb vc <name>`.

**Bots won't hurt anyone.**
FightBot tells you why in chat, and how to fix it on your version. Usually PvP is off, you're in creative, or a plugin such as WorldGuard blocks PvP there.

**"X left the game" shows twice (or more) when a bot dies.**
Fixed in 5.20.2: a bot that dies leaves once, the way a player does. You get one "left the game", or none with `death.leave-message: false`, and plugins that change or hide leave messages treat it like a player's. This includes servers with a plugin that kicks players when they die.

**Bots stop at a river.**
Fixed in 5.16.8: bots going after someone swim across. Free roamers stay on dry land on purpose.

**After a plugin reload, bots stood about doing nothing, or "name is already taken".**
Fixed in 5.16.8: see [Reloading FightBot](#reloading-fightbot-plugmanx-reload).

**A bot disappeared.**
It was killed, kicked or banned, and FightBot says which in chat. A name banned with `/ban` can't be spawned until `/pardon <name>`. If the console says it *left with nothing to do (idle-despawn)*, idle bots leave on your server: see [Idle bots leave](#idle-bots-leave) to keep it, or set `idle-despawn.enabled: false`.

**I can't see a bot, but it's there (mobs go for it).**
Update to 6.3.2 or newer: before that, an invisibility potion on a bot never wore off. If it still happens, look in the console: from 6.4.3 FightBot says when a player can't see a bot right beside them because another plugin hid it, and names any vanish plugin that marked the bot vanished.

**A bot died "falling from a high place" when it was teleported.**
Fixed in 6.4.3. A bot teleported a long way down, from a tower to the ground or out of the Nether to a lower spot, was hurt as if it had fallen all that way. A teleport now starts its fall afresh, as it does for a player.

**On Spigot, a bot teleported far away was "not in the game" a moment later.**
Fixed in 6.4.3. The ground under it could unload, and Spigot counts a bot there as gone, so orders said "None of them are in the game." Its ground now goes with it when it's teleported.

**After a restart, bots didn't come back in the world they were in, or came back in the main world.**
Update to 6.4.4. In 6.4.3: on Spigot they didn't come back at all, and a bot in a world that a plugin loads a moment late (Multiverse, a world that resets) was left out; now it waits for that world. In 6.4.4: two kinds of plugin still moved them to the main world. One empties a world as the server stops; the other sends new players to spawn (EssentialsX, Multiverse's first spawn, a lobby plugin). FightBot now works round both, and the console names the plugin that tried. See [Server restarts](#server-restarts). Still happening? Run `/fb debug on`, restart, and send the [debug log](#still-stuck-send-a-debug-log).

**"'Name' is banned on this server."**
That name was banned, perhaps by a death-ban plugin. Run `/pardon <name>`, or use another name.

**The plugin loads, but bots won't spawn.**
Check the console at startup. FightBot says whether your server can run bots and, if not, why. You need Paper 1.20.5 or newer with the Paper build, or Spigot or CraftBukkit 26.1 or newer with FightBot for Spigot.

**A bot just stands there.**
It hasn't been told to fight anyone. Try `/fb fight <bot> <you>`, or hit it. If it's chasing but stuck, it can't reach you. Pillaring gets it up to you. For gaps and water, turn on bridging.

**Bots fight each other when I don't want them to.**
Set `combat.fight-back.bots: false`, or switch **Fights back: bots** off in a bot's menu.

**A bot's settings went back to normal.**
Settings belong to the bot, so they're lost when it dies or the server restarts. Put the setup in a save.

**Config changes did nothing.**
Run `/fb reload`. Health, speed and damage only apply to bots spawned after that. Also check the bot's own menu, because a changed switch there beats the config.

**A bot dropped its mace (or another item) in a fight, with drops off.**
Update to 6.4.4. With a full pack, swapping weapons mid-fight dropped the extra item. Now it waits on the bot and goes back in its pack when there's room. To have one bot drop nothing at all when it dies, turn off **Drops items** in its menu.

**Bots don't show on the locator bar.**
Update to 6.4.4; before, `performance.locator-bar: true` didn't actually put them on it. The locator bar needs 1.21.6 or newer.

### Still stuck? Send a debug log

```
/fb debug on
```

Make the problem happen, then run `/fb debug off`. That's all: it tells you which file to send, in `plugins/FightBot/debug/`. From 6.5.4 each day has a folder of its own, and each log is named by the time it started: `plugins/FightBot/debug/2026-12-08/04-15-55.log`. (`/fb debug` on its own shows whether it's on.) It only writes a file; nothing is sent anywhere.

The log has three parts (6.4.6):
- **At the start:** how your server stands as you turn it on: your FightBot, server and Java versions, TPS, every plugin, every world, every bot and what it's doing, and `config.yml` with keys, secrets and passwords hidden.
- **In between:** what each bot saw, chose and did, and why. Also every FightBot command, settings changed in `/fb settings`, bots changing world and who moved them, worlds loading, what's saved and brought back over a restart, scenes, and voice chat while you control a bot. Once a minute there's a line on the server's TPS and its longest pause, and a note whenever the server freezes for 300 ms or more. From 6.4.9 each freeze says what the server was busy with, by plugin, and what that plugin was doing (writing a file, waiting for the network, the database...). A **TIME** line each minute shares out the server's busy time: the server itself, the bots' bodies (the game's own movement and hits), FightBot's thinking, and each other plugin.
- **At the end:** the same snapshot again as you turn it off, how long the last spawn took, and everything FightBot said in the console while it was on. The end is written when the server stops, too.

**What it says about your server.** Besides the bots, the log has your plugin list and your TPS. Some servers keep those private: `debug.include.plugins: false` and `debug.include.tps: false` leave them out (6.4.7), and the top of the log says so. Read a log through before you send it anywhere.

`/fb debug report` from 6.4.4 and 6.4.5 is gone: it's all in the one log now. A `/fb reload` along the way doesn't stop the log (6.4.6); only changing `debug.enabled` in the config does.

More at [fightmc.xyz](https://www.fightmc.xyz)
