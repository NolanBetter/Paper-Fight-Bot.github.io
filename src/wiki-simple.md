<!-- group: Start here -->
<!-- topic: requirements -->
<!-- about: Which servers and versions FightBot runs on, and what's optional. -->
## What you need

FightBot adds PvP bots to your Minecraft server. They look, move and fight like real players.

- **Paper or Purpur:** Minecraft 1.20.5 or newer.
- **Spigot or CraftBukkit:** Minecraft 26.1 or newer, with the **FightBot for Spigot** download.
- No other plugins needed.

Folia doesn't work.

<!-- topic: quick-start -->
<!-- about: From the jar to your first fight in a few minutes. -->
## Quick start

1. Put the FightBot jar in your `plugins` folder and start the server.
2. Type `/fb spawn`. A bot appears where you're standing.
3. Hit it. It hits back!

Now try these:

| Type this | What happens |
|---|---|
| `/fb save mace --amount 5` | 5 bots with maces and full armour |
| `/fb fight --all YourName` | Every bot fights you |
| `/fb stop` | Every bot stops |
| `/fb remove --all` | Every bot is gone |

You need to be OP. Stuck? `/fb guide` in the game walks you through everything.

<!-- topic: which-one-should-i-use -->
<!-- about: The command for what you want to do. -->
## Which command do I use?

| I want to... | Use |
|---|---|
| Add bots | `/fb spawn 10` |
| Add bots that already have gear | `/fb save mace --amount 10` |
| Change the gear of bots I have | `/fb kit --all mace` |
| Make bots fight someone | `/fb fight --all Steve` |
| Make two teams fight | `/fb groupfight red blue` |
| Get bodyguards | `/fb protect --all` |
| Have an army follow me | `/fb march --all` |
| Make a town look busy | `/fb roamingfree --all` |
| Play as a bot | `/fb control BotName` |
| Make everything stop | `/fb stop` |

<!-- group: Bots -->
<!-- topic: spawning-and-managing-bots -->
<!-- about: Spawn one bot or a hundred, move them, and get rid of them. -->
## Adding and removing bots

| Type this | What it does |
|---|---|
| `/fb spawn` | One bot with a random name |
| `/fb spawn 10` | 10 bots (up to 200 at once) |
| `/fb spawn --name Dream` | A bot with that name. A real player's name gets that player's skin. |
| `/fb list` | See every bot. Click one to open its menu. |
| `/fb remove BotName` | Remove one bot |
| `/fb remove --all` | Remove them all |
| `/fb tp BotName YourName` | Bring a bot to you |

Bots come back after a restart. Want a limit on how many there can be? Set `performance.max-bots` in `/fb settings`.

**Filming?** `/fb scene save movie` remembers every bot and where it stands. `/fb scene load movie` brings them back.

<!-- topic: the-bot-settings-menu -->
<!-- about: Change one bot with buttons: how it fights, what it wears, what it does. -->
## A bot's own menu

Type `/fb settings BotName`, or click its head in `/fb list`.

From there you can:

- open its gear, heal it, rename it or copy it
- choose how well it fights: Easy, Medium or Hard
- switch things on and off, like pearls, shield, mace or elytra

Glowing switches are on. A switch here only changes that one bot.

<!-- topic: equipment -->
<!-- about: Armor, weapons and items, by command or by hand. -->
## Giving a bot gear

**The quick way:** `/fb kit BotName mace` gives it a full set.

**By hand:** in Creative mode, right-click the bot and put things in its inventory. Shift-click works.

- The top row is armour, offhand and weapon.
- Everything else goes below. The bot finds and uses it by itself: food, pearls, cobwebs, potions, bows and more.

If it won't open, the bot is busy. Type `/fb stop` first.

<!-- topic: kits-and-saves -->
<!-- about: Ready-made gear sets, and saving your own. -->
## Kits and saves

- A **kit** changes the gear of a bot you already have.
- A **save** makes a brand new bot with that gear.

Six come ready-made: `diamond-sword`, `netherite-sword`, `mace`, `crystal`, `cart` and `trident-mace`.

| Type this | What it does |
|---|---|
| `/fb kits` | Opens the screen with all of them |
| `/fb kit --all mace` | Gives every bot the mace kit |
| `/fb save crystal --amount 5` | 5 new crystal PvP bots |
| `/fb saveload BotName` | Keeps that bot's gear as your own kit |
| `/fb savegear BotName` | Keeps its gear and settings as a save |

Each page holds 7. Fill a page and the next one opens. **Rename** gives a kit a name.

<!-- topic: skins -->
<!-- about: Give bots any skin, from a player's name or a file. -->
## Skins

You don't have to do anything: bots wear random skins that come with FightBot.

**Your own skins:** put the skin pictures (`.png`) in `plugins/FightBot/skins/`, set `identity.skin-source` to `folder` in `/fb settings`, then type `/fb reload`.

**Skins for one team:** put them in `plugins/FightBot/skins/groups/<group name>/`.

`/fb skins` shows if they're working.

<!-- topic: names -->
<!-- about: Pick names yourself, or let FightBot do it. -->
## Names

Bots get names that look like real players' names, like `SleepyPanda` or `itz_ava`.

**Your own names:** put them in `plugins/FightBot/botnames.yml` and set `identity.name-source` to `file` in `/fb settings`.

**One bot:** `/fb spawn --name Bob`, or rename it later in its menu.

<!-- topic: kicks-and-bans -->
<!-- about: What happens when you kick or ban a bot. -->
## Kicking and banning bots

- `/kick BotName` removes a bot, like `/fb remove`.
- `/ban BotName` removes it and blocks its name. `/pardon BotName` allows the name again.

<!-- group: Fighting -->
<!-- topic: fighting -->
<!-- about: Difficulty, weapons, and everything bots do in a fight. -->
## Fighting

| Type this | What it does |
|---|---|
| `/fb fight BotName Steve` | One bot fights Steve |
| `/fb fight --all Steve` | Every bot fights Steve |
| `/fb fight BotName --bot Other` | Two bots fight each other |
| `/fb hunt --all Steve` | They track Steve down, wherever he is, and keep hunting |
| `/fb protect --all` | They guard you |
| `/fb stop` | They all stop |

**When you win or lose:** once everyone they were told to fight is dead, bots stop and go back to what they were doing.

**Too easy or too hard?** `/fb difficulty --all 3`. 1 is easy, 2 is medium, 3 is hard.

**Bots use what you give them:**

| Give them | They do |
|---|---|
| A mace and wind charges | Jump up and smash down |
| A mace and a Riptide trident | Launch up on the trident, then smash. In the rain, or with a water bucket. |
| An elytra and rockets | Fly after you, and dive on you with a mace |
| End crystals and obsidian | Crystal PvP |
| TNT minecarts, rails and a bow | Cart PvP |
| A shulker box of supplies | Restock from it when they run low (Medium and Hard) |

Bots also hit back when someone hits them. For a punching bag that doesn't, turn off **Fights back: players** in its menu.

<!-- group: Teams and armies -->
<!-- topic: groups -->
<!-- about: Put bots on teams and give the whole team orders. -->
## Groups (teams)

A group is a team. Its members don't hurt each other.

1. `/fb groupcreate red`
2. `/fb groupadd red --free` puts in every bot that has no team yet.
3. Do the same with another team, like `blue`.
4. `/fb groupfight red blue`

Players can be in a group too: `/fb groupadd red --player Steve`. `/fb groups` has it all as a screen you can click.

<!-- topic: allies -->
<!-- about: Who bots won't fight, and who they protect. -->
## Allies

An ally is a team of teams. Put two groups in one ally and they help each other.

1. `/fb allycreate navy`
2. `/fb allyadd navy red`
3. `/fb allyadd navy blue`
4. `/fb allyfight navy Steve`: both groups go after Steve.

`/fb allies` opens the screen.

<!-- topic: roaming-and-patrolling -->
<!-- about: Bots that wander, guard a place or walk a route. -->
## Walking around and guarding

- **Just walk around:** `/fb roamingfree --all`
- **Follow a path:** `/fb roamingpointtool park`, then walk the path and right-click the emerald at each spot. Then `/fb roamingstart BotName park`.
- **Guard a path:** `/fb patrollingtargetadd park Steve`, then `/fb patrollingstart BotName park`. They attack Steve if they see him.
- **March behind you:** `/fb march --all`
- **Stop:** `/fb stop`

<!-- group: Voice and looks -->
<!-- topic: voice-lines-simple-voice-chat -->
<!-- about: Bots that say things out loud, with Simple Voice Chat. -->
## Voice chat

With the **Simple Voice Chat** plugin on your server, bots can talk.

- `/fb vc hello` makes the nearest bot say hello.
- **Your own sounds:** put an `.mp3` in `plugins/FightBot/voice/` and type `/fb vc` and the file's name.
- When you play as a bot with `/fb control`, your voice comes out of the bot.

<!-- topic: ai-voice-chat -->
<!-- about: Talk to a bot with your voice and it answers. -->
## Talking to bots (AI)

Bots can listen to you and answer out loud. You need Simple Voice Chat and an AI key.

1. Make a key at **console.groq.com**.
2. In `config.yml`, set `ai.enabled` to `true` and paste your key in `ai.api-key`. **Never show anyone your key.**
3. Type `/fb reload`.
4. Stand close to a bot, look at it and say hi!

The [AI setup guide](ai.html) shows every step.

<!-- topic: emotes-and-player-models -->
<!-- about: Waves, dances and custom player models. -->
## Emotes and player models

- **Emotes** need the Emotecraft plugin and mod. Put emote files in `plugins/FightBot/emotes/`, then `/fb emote` lists them and `/fb emote BotName <emote>` plays one.
- **Player models** need Customizable Player Models. Put `.cpmmodel` files in `plugins/FightBot/models/`.

Only players who have the mod can see them.

<!-- group: Your server -->
<!-- topic: the-settings-screens -->
<!-- about: Change FightBot's settings in game, with menus. -->
## Changing settings

Type `/fb settings`. Every setting is there, with what it does.

- **Popular settings** has the ones most people change.
- Click to change one. Right-click puts it back.
- It's saved right away.

<!-- topic: the-web-editor -->
<!-- about: Set up bots, kits and settings on a web page. -->
## Changing settings in your browser

Type `/fb web` and click the link. You can change settings, add skins and see your bots there.

**Don't share the link.** Anyone who has it can change FightBot on your server.

<!-- topic: extensions -->
<!-- about: Add new things to FightBot, and share skin packs and configs. -->
## Extensions (add-ons)

Extensions give bots new things to do, like dancing.

1. Put the extension's `.jar` in `plugins/FightBot/extensions/`.
2. Type `/fb extensions reload`.

`/fb extensions` turns them on and off. Only use ones from people you trust.

Want to make one yourself? See [Making an extension](#making-an-extension).

<!-- topic: other-plugins -->
<!-- about: What works with FightBot, and what to do about anticheats. -->
## Using other plugins

Bots work with most plugins, including AuthMe, LuckPerms, WorldGuard and EssentialsX.

**An anticheat kicks your bots?** Set `anticheat.npc-tag` to `true` in `/fb settings`, then restart the server.

**Bots can't hurt anyone?** Check that PvP is on in that world.

<!-- topic: updates -->
<!-- about: Getting a new version without losing anything. -->
## Updates

FightBot updates itself. It downloads the new version and uses it the next time your server restarts. Your settings are kept.

`/fb update` checks right now.

<!-- topic: problems-and-answers -->
<!-- about: The most common problems and their fixes. -->
## Something's wrong

| Problem | Try this |
|---|---|
| Bots won't fight | Is PvP on? Is a login plugin holding them? Type `/fb stop`, then give the order again. |
| Bots have the wrong skins | Type `/fb skins`. It tells you what's wrong. |
| "That bot is busy" | Type `/fb stop BotName` first. |
| The server is slow | Use fewer bots, or see [Performance](#performance). |
| Bots keep joining by themselves | Set `joining.on-their-own` to `false`. |

Still stuck? Type `/fb debug on`, make it happen again, type `/fb debug off`, and send the file with a [bug report](report.html). There's more on the [troubleshooting page](troubleshooting.html).
