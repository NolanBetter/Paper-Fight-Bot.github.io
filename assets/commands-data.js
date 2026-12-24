/* Every FightBot command, for the Commands page (6.5.2).

   c   how it's typed            w   what it does
   eg  examples                  k   other words people use for it, for the search
   Placeholders in c (<bot>, <1-3>...) are explained in ARGS, which the search
   also uses to say what can come next while someone is typing a command. */

export const BOTS = "a bot's name, --all (every bot), --free (every bot not in a group), --group <group>, or --ally <ally>. Add --distance <blocks> for only the bots that close to you.";

export const ARGS = {
  "<bot>": { say: BOTS, opts: ["--all", "--free", "--group", "--ally", "--distance"] },
  "<bots>": { say: BOTS, opts: ["--all", "--free", "--group", "--ally", "--distance"] },
  "<player>": { say: "a player's name (a nickname works too). A bot goes after --bot." },
  "<group>": { say: "a group's name (/fb grouplist shows them)." },
  "<ally>": { say: "an ally's name (/fb allylist shows them)." },
  "<route>": { say: "a route's name (/fb roamingroutelist shows them)." },
  "<point>": { say: "a point's name (/fb point lists them)." },
  "<1-3>": { say: "1 easy, 2 medium or 3 hard - or the word.", opts: ["1", "2", "3", "easy", "medium", "hard", "default"] },
  "<slot>": { say: "a kit or save slot: 1 to 7 are page 1 of its screen, 8 to 14 page 2, and so on.", opts: ["1", "2", "3", "4", "5", "6", "7"] },
  "<ready-made>": { say: "one of the ready-made loadouts.", opts: ["diamond-sword", "netherite-sword", "mace", "crystal", "cart", "trident-mace"] },
  "<action>": { say: "what a player's keys do.", opts: ["jump", "crouch", "left-click", "right-click", "walk", "sprint", "turn", "stop", "boat"] },
  "<personality>": { say: "how the bot talks.", opts: ["friendly", "cocky", "chill", "shy", "grumpy", "funny", "tryhard", "polite", "hyper", "mysterious", "sarcastic", "none", "random", "default"] },
  "<voice>": { say: "one of your AI company's voices. Groq: autumn, diana, hannah, austin, daniel, troy. OpenAI: alloy, ash, ballad, coral, echo, fable, nova, onyx, sage, shimmer, verse, marin, cedar. Gemini: Kore, Puck, Zephyr and 27 more.", opts: ["random", "default"] },
  "<length>": { say: "how long its answers are.", opts: ["short", "medium", "long", "default"] },
  "<presence>": { say: "how it shows in voice chat.", opts: ["talks", "deafened", "no-mod"] },
  "<line>": { say: "a voice line's name (/fb vc list shows them): FightBot's own are hello, grass and am_i_muted." },
  "<name>": { say: "a name you choose." },
  "<count>": { say: "how many, up to 200.", opts: ["5", "10", "25", "50", "100", "200"] },
  "<x> <y> <z>": { say: "a spot, like /tp: numbers, ~ for where you stand, ^ ^ ^3 for 3 blocks ahead." },
  "<server>": { say: "a server's name on your Velocity or BungeeCord network." },
  "<emote>": { say: "an emote's name (/fb emote lists them)." },
  "<words>": { say: "what you'd say to the bot, typed." },
  "<on|off>": { say: "on or off.", opts: ["on", "off"] }
};

export const CATEGORIES = [
  {
    id: "start", title: "Getting started", about: "Help in the game, and the screens that do most of it for you.",
    cmds: [
      { c: "/fb guide [page]", w: "A step-by-step walkthrough of setting FightBot up, page by page.", eg: ["/fb guide", "/fb guide skins"], k: "tutorial walkthrough setup start begin new learn how to help pages" },
      { c: "/fb help [topic|command]", w: "The commands by topic, each with an example. Click a line in game to put it in your chat box. `/fb help all` lists every command.", eg: ["/fb help", "/fb help fight", "/fb help all"], k: "commands list explain usage manual what does" },
      { c: "/fb settings", w: "Every setting in config.yml as screens, popular ones first, plus every bot's switches. Saved at once. `/fb configure` works too.", eg: ["/fb settings"], k: "config configure options menu gui change setting edit configuration" },
      { c: "/fb settings <bot>", w: "One bot's menu: gear, switches, rename, clone, heal, stop, update skin, difficulty, AI voice.", eg: ["/fb settings Steve"], k: "bot menu gui inventory options one bot edit" },
      { c: "/fb list", w: "Every bot, as heads. Click one for its menu.", eg: ["/fb list"], k: "show all bots who online how many see" },
      { c: "/fb quick", w: "Commands you've saved, one click each. `/fb quick run <name>` runs one from a command block.", eg: ["/fb quick", "/fb quick run arena"], k: "quick actions shortcuts saved commands buttons macro hotkey" }
    ]
  },
  {
    id: "bots", title: "Bots", about: "Spawning, moving and changing bots.",
    cmds: [
      { c: "/fb spawn [--amount <count>]", w: "Bots appear where you stand, with random names - up to 200 at once. A plain number works too: `/fb spawn 10`.", eg: ["/fb spawn", "/fb spawn --amount 10", "/fb spawn 10"], k: "make create add summon new bot npc fake player get bots generate how many amount count number" },
      { c: "/fb spawn --name <name>", w: "One bot with the name you choose. A real Minecraft account's name wears its skin.", eg: ["/fb spawn --name Steve", "/fb spawn --name Dream"], k: "name named specific bot skin of player clone myself" },
      { c: "/fb spawn [--amount <count>] --location <x> <y> <z> [world]", w: "Bots appear somewhere else. Works like /tp: ~ is where you are, ^ ^ ^3 is 3 blocks ahead.", eg: ["/fb spawn --amount 5 --location 100 64 -20", "/fb spawn --location ~ ~ ~5"], k: "coordinates position place spot somewhere command block" },
      { c: "/fb spawn --difficulty <1-3> [--amount <count>]", w: "Bots that fight on a level: 1 easy, 2 medium, 3 hard (a skilled PvP player).", eg: ["/fb spawn --difficulty 3 --amount 5", "/fb spawn --name Boss --difficulty hard"], k: "hard harder tough strong skill level good pvp easy medium better smarter" },
      { c: "/fb spawn --group <group> [--amount <count>]", w: "Bots spawn straight into a group, wearing its skins.", eg: ["/fb spawn --group red --amount 5"], k: "team side skins group spawn" },
      { c: "/fb remove <bots>", w: "Takes bots out of the game. `/kick` and `/ban` work on bots too. `--dead`: only the dead ones.", eg: ["/fb remove Steve", "/fb remove --all", "/fb remove --dead"], k: "delete despawn kill clear get rid remove all kick destroy erase" },
      { c: "/fb edit clone <bot> --name <name>", w: "Copies a bot, gear and settings included. `--random 5` makes five copies.", eg: ["/fb edit clone Steve --name Steve2", "/fb edit clone Steve --random 5"], k: "copy duplicate clone more of the same" },
      { c: "/fb edit change <bot> --name <name>", w: "Renames a bot. It keeps its skin, gear, group, fight and AI voice.", eg: ["/fb edit change Steve --name Alex", "/fb edit change Steve --random"], k: "rename name change new name" },
      { c: "/fb tp <bots> <player|--bot <bot>|x y z>", w: "Teleports bots to a player, a bot or a spot.", eg: ["/fb tp --all Nolan", "/fb tp Steve 0 64 0"], k: "teleport bring move send to me here" },
      { c: "/fb rtp <bots> [world] [radius]", w: "Each bot to its own random safe spot in a world.", eg: ["/fb rtp --all", "/fb rtp --all world_nether 500"], k: "random teleport scatter spread around world" },
      { c: "/fb look <bots> <player|--bot <bot>|direction|x y z>", w: "Bots turn to look at someone, a direction or a spot. `--stop` ends it.", eg: ["/fb look --all Nolan", "/fb look Steve north"], k: "face watch stare head turn look at rotate" },
      { c: "/fb action <bots> <action> [repeat]", w: "A bot does what a player's keys do: jump, crouch, left-click, right-click, walk, sprint, turn, stop. `repeat`: over and over.", eg: ["/fb action Steve jump", "/fb action --all jump repeat", "/fb action Steve walk forward 3"], k: "jump crouch sneak click walk sprint key press move manually emote animation" }
    ]
  },
  {
    id: "fighting", title: "Fighting", about: "Fights, hunts, bodyguards and how well bots fight.",
    cmds: [
      { c: "/fb fight <bots> <player>", w: "Bots attack a player.", eg: ["/fb fight Steve Nolan", "/fb fight --all Nolan"], k: "attack kill hit pvp target duel combat go after battle" },
      { c: "/fb fight <bots> --bot <bot>", w: "Bots attack another bot.", eg: ["/fb fight Steve --bot Alex"], k: "bot vs bot fight each other duel" },
      { c: "/fb fight <bots> --group <group>", w: "Bots attack a whole group.", eg: ["/fb fight --group red --group blue"], k: "group vs group team battle war" },
      { c: "/fb groupfight <group> <group>", w: "Two groups fight as one-on-one duels.", eg: ["/fb groupfight red blue"], k: "war battle teams duels sides group battle army" },
      { c: "/fb charge <bots> [radius]", w: "Bots attack everyone near them, except you and their own side.", eg: ["/fb charge --all", "/fb charge --all 20"], k: "attack everyone nearby rush ffa free for all berserk" },
      { c: "/fb protect <bots> [player]", w: "Bodyguards: they go after anyone who hurts the player.", eg: ["/fb protect --all Nolan"], k: "guard bodyguard defend escort follow me protect me" },
      { c: "/fb hunt <bots> [player|--stop]", w: "Bots hunt a player down, knowing only which way they are. No name: whoever is nearest.", eg: ["/fb hunt --all Nolan", "/fb hunt --all --stop"], k: "track find chase seek manhunt locate search" },
      { c: "/fb stop [bots]", w: "Bots stop what they're doing. No name: every bot, and a spawn still going ends there.", eg: ["/fb stop", "/fb stop Steve"], k: "stop cancel halt calm peace end fight quit" },
      { c: "/fb difficulty <bots> <1-3|default>", w: "How well bots fight: 1 easy (as they always have), 2 medium, 3 hard. No level: says theirs and a bot's fighting style.", eg: ["/fb difficulty --all 3", "/fb difficulty Steve"], k: "level skill hard harder easy medium tough smart pvp better style" }
    ]
  },
  {
    id: "armies", title: "Armies and places", about: "Marching, gathering and standing about.",
    cmds: [
      { c: "/fb march <bots> [player|here]", w: "Rows marching behind a player. `here`: they hold the spot you stand on.", eg: ["/fb march --all", "/fb march --all here"], k: "army rows follow me formation parade troops line walk behind" },
      { c: "/fb march <bots> --route <route> [loop|back]", w: "Rows marching a route, point to point.", eg: ["/fb march --all --route parade loop"], k: "parade route path march army" },
      { c: "/fb march <bots> --point <point>", w: "Rows marching to a point, then holding there.", eg: ["/fb march --all --point camp"], k: "go to place army march somewhere" },
      { c: "/fb point <name>", w: "A named place where you stand. Also `tp`, `rename`, `delete`; no name lists them.", eg: ["/fb point camp", "/fb point tp camp"], k: "waypoint location place marker spot save position" },
      { c: "/fb pointtool <point|route>", w: "One right-click puts a point there. A route's name: walk it, and the emerald drops each point.", eg: ["/fb pointtool gate", "/fb pointtool town"], k: "tool wand emerald click place route points make path" },
      { c: "/fb walk <bots> <point|player|here>", w: "Bots walk there and stand about round it, like survivors gathering.", eg: ["/fb walk --all camp"], k: "go to gather walk somewhere meet crowd" },
      { c: "/fb surround <bots> [player|here]", w: "A ring of bots round a player or a spot.", eg: ["/fb surround --all", "/fb surround --all here"], k: "circle ring around encircle" },
      { c: "/fb formation", w: "A screen with heads showing how a march lines up: set how wide or long, or pick a shape drawn in the web editor.", eg: ["/fb formation"], k: "rows width layout shape formation screen" },
      { c: "/fb formation width|length <number>", w: "How many bots across each row (3 at first), or how many rows long.", eg: ["/fb formation width 10", "/fb formation length 4"], k: "wider narrower rows across size" }
    ]
  },
  {
    id: "gear", title: "Gear", about: "Kits re-gear bots you have; saves spawn new bots, gear and settings together.",
    cmds: [
      { c: "/fb kits", w: "Kits and saves side by side, 7 a page with arrows at the top - a new page opens once one is full. Rename under each gives it a name. `/fb loads` or `/fb saves` for just one.", eg: ["/fb kits"], k: "gear armor armour weapons items inventory equipment loadout menu pages more slots rename name" },
      { c: "/fb kit <bots> <slot|ready-made>", w: "Gives bots a kit, replacing what they carry.", eg: ["/fb kit --all mace", "/fb kit Steve 1"], k: "give gear armor armour sword weapons equip load loadout netherite diamond crystal mace cart trident riptide" },
      { c: "/fb saveload <bot> [slot]", w: "Stores a bot's gear as a kit.", eg: ["/fb saveload Steve 1"], k: "save kit store gear keep" },
      { c: "/fb delload <slot>", w: "Deletes a kit.", eg: ["/fb delload 1"], k: "delete kit remove" },
      { c: "/fb save <slot|ready-made> [--amount <count>|--name <name>] [--difficulty <1-3>] [--group <group>] [--location <x> <y> <z>]", w: "Spawns bots from a save, or wearing a ready-made loadout - with the same `--` words as spawn.", eg: ["/fb save crystal", "/fb save mace --amount 10 --difficulty 3", "/fb save 1 --name Steve --group red"], k: "spawn geared ready made loadout bots with gear difficulty hard amount" },
      { c: "/fb savegear <bot> [slot]", w: "Stores a bot's gear and settings as a save.", eg: ["/fb savegear Steve 2"], k: "save store keep settings gear" },
      { c: "/fb delsave <slot>", w: "Deletes a save.", eg: ["/fb delsave 2"], k: "delete save remove" }
    ]
  },
  {
    id: "groups", title: "Groups", about: "Teams of bots (and players) that never fight each other.",
    cmds: [
      { c: "/fb groups", w: "The groups screen.", eg: ["/fb groups"], k: "teams menu screen" },
      { c: "/fb groupcreate <group>", w: "Makes a group. `/fb groupdel <group>` deletes one.", eg: ["/fb groupcreate red", "/fb groupdel red"], k: "make team create group new team delete team" },
      { c: "/fb groupadd <group> <bot|--player <player>|--free|--group <group>>", w: "Puts someone in a group. `--free`: every bot without one; `--group`: a whole group.", eg: ["/fb groupadd red Steve", "/fb groupadd red --free", "/fb groupadd red --player Nolan"], k: "add join team put in group assign" },
      { c: "/fb groupremove <group> <bot|--player <player>>", w: "Takes someone out of a group.", eg: ["/fb groupremove red Steve"], k: "remove kick leave team" },
      { c: "/fb grouplist [group]", w: "Your groups, or who's in one. `/fb groupcheck <bot>` finds a bot's group; `/fb groupchange <group> <name>` renames one.", eg: ["/fb grouplist", "/fb grouplist red", "/fb groupcheck Steve"], k: "list teams members who which group rename" },
      { c: "/fb groupstop <group> [group]", w: "Stops a group, or both sides of a fight.", eg: ["/fb groupstop red blue"], k: "stop team fight end war" },
      { c: "/fb updateskin <bots>", w: "Puts on one of the group's skins now, or the bot's own back out of a group. Skins go in plugins/FightBot/skins/groups/<group>/.", eg: ["/fb updateskin --group red"], k: "skin skins team uniform look change skin" }
    ]
  },
  {
    id: "allies", title: "Allies", about: "Groups on one side: they never attack each other and come to help.",
    cmds: [
      { c: "/fb allies", w: "The allies screen (also a button on /fb groups).", eg: ["/fb allies"], k: "alliance teams sides menu" },
      { c: "/fb allycreate <ally>", w: "Makes an ally. `/fb allydel <ally>` deletes one; its groups stay.", eg: ["/fb allycreate navy"], k: "alliance create side faction" },
      { c: "/fb allyadd <ally> <group>", w: "Puts a group in an ally (one ally per group). `/fb allyremove` takes it out.", eg: ["/fb allyadd navy sailors"], k: "add group alliance join faction" },
      { c: "/fb allylist [ally]", w: "Lists allies. `/fb allycheck <group>` finds a group's ally; `/fb allychange <ally> <name>` renames one.", eg: ["/fb allylist", "/fb allycheck sailors"], k: "list alliances which faction" },
      { c: "/fb allyfight <ally> <ally|group|player>", w: "An ally fights another side as one-on-one duels, or all of it goes after one target.", eg: ["/fb allyfight navy pirates"], k: "war alliance battle faction fight" },
      { c: "/fb allystop <ally> [ally]", w: "Stops an ally, or both sides of a fight.", eg: ["/fb allystop navy"], k: "stop alliance war end" }
    ]
  },
  {
    id: "routes", title: "Roaming and patrolling", about: "Bots walking about when they aren't fighting, or guarding a route.",
    cmds: [
      { c: "/fb roaming", w: "The roaming screens. `/fb patrolling` for patrols.", eg: ["/fb roaming", "/fb patrolling"], k: "wander menu routes screen" },
      { c: "/fb roamingfree <bots>", w: "Bots wander about near where they are, like players.", eg: ["/fb roamingfree --all"], k: "wander walk around idle alive busy town lived in random walk" },
      { c: "/fb roamingstart <bots> <route> [loop|back]", w: "Bots walk a route.", eg: ["/fb roamingstart --all town loop"], k: "walk route path follow path" },
      { c: "/fb roamingstop <bots>", w: "Stops roaming.", eg: ["/fb roamingstop --all"], k: "stop wandering" },
      { c: "/fb roamingroutecreate <route>", w: "Makes a route. Also `roamingroutedel`, `roamingroutechange` (rename) and `roamingroutelist`.", eg: ["/fb roamingroutecreate town", "/fb roamingroutelist"], k: "make route path create delete rename list" },
      { c: "/fb roamingpointset <route> [number]", w: "Adds a point where you stand, or moves one. `/fb roamingpointdel <route> <number>` deletes one.", eg: ["/fb roamingpointset town", "/fb roamingpointdel town 3"], k: "add point route waypoint" },
      { c: "/fb patrollingstart <bots> <route>", w: "Bots walk a route and attack its targets. `/fb patrollingstop` stops them.", eg: ["/fb patrollingstart --group guards town"], k: "patrol guard area security watch route attack intruders" },
      { c: "/fb patrollingtargetadd <route> <player|--bot <bot>|--group <group>>", w: "Who a route's patrols attack. Also `patrollingtargetdel` and `patrollingtargetlist`.", eg: ["/fb patrollingtargetadd town Nolan"], k: "patrol target enemy who to attack" }
    ]
  },
  {
    id: "filming", title: "Filming", about: "Recordings, replays, scenes, playing as a bot and showpieces.",
    cmds: [
      { c: "/fb record <name>", w: "Copies everything you do, tick by tick, until `/fb record stop`. `list` and `delete <name>` too.", eg: ["/fb record jump1", "/fb record stop"], k: "record film video copy me capture movement recording" },
      { c: "/fb replay <bots> <recording> [here] [loop]", w: "Bots act a recording out, then walk back to the start.", eg: ["/fb replay Steve jump1", "/fb replay --all jump1 loop"], k: "play recording act out repeat movie" },
      { c: "/fb scene save <name> [--group <group>|--ally <ally>]", w: "Saves every bot (or some groups): where it stands, gear, skin, settings and boats.", eg: ["/fb scene save arena"], k: "save scene setup snapshot positions" },
      { c: "/fb scene load <name>", w: "Brings a saved scene's bots back, just as they were. Also `remove`, `delete` and `list`.", eg: ["/fb scene load arena", "/fb scene list"], k: "load scene restore positions reset take" },
      { c: "/fb control <bot>", w: "Play as a bot, even mid-fight: it does everything you do, and your voice chat comes out of it. `/fb control --stop` hands it back.", eg: ["/fb control Steve", "/fb control --stop"], k: "possess play as be the bot puppet control drive" },
      { c: "/fb emote <bots> <emote>", w: "Plays an emote (needs Emotecraft). No emote: lists them.", eg: ["/fb emote Steve wave"], k: "dance emote animation wave emotecraft" },
      { c: "/fb cannon", w: "The Player Cannon: a fishing rod. Ender pearls fall from the sky round you and a bot lands with each. `give <player>` hands one out.", eg: ["/fb cannon", "/fb cannon give Nolan 10"], k: "pearl rod fishing rod drop in arrive reinforcements summon cannon" }
    ]
  },
  {
    id: "ai", title: "Voice and AI", about: "Bots that talk in Simple Voice Chat, and answer you with AI.",
    cmds: [
      { c: "/fb vc <line> [bots]", w: "A bot says a voice line (needs Simple Voice Chat). No bot: the nearest.", eg: ["/fb vc hello Steve", "/fb vc hello --all"], k: "voice talk say speak sound line audio" },
      { c: "/fb vc list", w: "Every voice line. Also `stop`, `reload` and `play <line>`.", eg: ["/fb vc list", "/fb vc stop"], k: "voice lines list sounds" },
      { c: "/fb vc presence <bots> <presence>", w: "How a bot shows in voice chat: talks, deafened or no-mod.", eg: ["/fb vc presence --all deafened"], k: "mute deafen voice icon microphone" },
      { c: "/fb ai [watch]", w: "AI voice chat: is it listening, how long answers are, what lore there is. `watch` shows each step live while you test.", eg: ["/fb ai", "/fb ai watch"], k: "ai chat gpt openai groq gemini talk answer voice status" },
      { c: "/fb ai ask <bot> <words>", w: "Typed instead of said: try a bot's lore and personality without a microphone. It answers out loud if it can, and in chat.", eg: ["/fb ai ask Bob who are you", "/fb ai ask Bob what happened to the mill"], k: "test ai talk type question chat lore try" },
      { c: "/fb ai voice <bots> [voice]", w: "A bot's voice. No voice: lists them. `random`, or `default` for its own. Kept by its name.", eg: ["/fb ai voice Bob troy", "/fb ai voice --all random"], k: "voice sound tts how it sounds accent ai voice change" },
      { c: "/fb ai personality <bots> [personality]", w: "How a bot talks: friendly, cocky, chill, shy, grumpy, funny, tryhard, polite, hyper, mysterious, sarcastic or none. Kept by its name.", eg: ["/fb ai personality Bob grumpy", "/fb ai personality --all random"], k: "personality attitude mood character behaviour behavior talk style rude nice" },
      { c: "/fb ai length <bots> [length]", w: "How long its answers are: short (a few words), medium (a sentence or two) or long (no limit).", eg: ["/fb ai length Bob long", "/fb ai length --all medium"], k: "answer length long short sentences talk more less words unlimited" },
      { c: "/fb ai lore [bot]", w: "What a bot knows from plugins/FightBot/ai-lore/ - the server's story, its group's and its own - or every lore file.", eg: ["/fb ai lore", "/fb ai lore Bob"], k: "lore story backstory memory history knowledge roleplay script character background" }
    ]
  },
  {
    id: "server", title: "Server and setup", about: "The web editor, networks, updates and fixing problems.",
    cmds: [
      { c: "/fb web", w: "A private link to change FightBot in your browser: settings, skins, AI lore, voice lines, debug logs. Also `new` and `stop`.", eg: ["/fb web", "/fb web stop"], k: "browser website editor online panel link dashboard" },
      { c: "/fb extensions", w: "Your extensions, with a switch for each. Also `on <id>`, `off <id>`, `info <id>` and `reload`. Add one by putting its jar in plugins/FightBot/extensions (6.6.0).", eg: ["/fb extensions", "/fb extensions info dance-party", "/fb extensions reload"], k: "extensions addons add-ons plugins modules expansions install" },
      { c: "/fb skins", w: "How your skins are doing. `/fb skins names` lists the real names FightBot found.", eg: ["/fb skins", "/fb skins names"], k: "skins appearance look textures names" },
      { c: "/fb join <number>", w: "Bots join like players and go after someone (off by default: joining.enabled).", eg: ["/fb join 5"], k: "join log in fake players server busy populate online count" },
      { c: "/fb network", w: "On a Velocity or BungeeCord network: is this server linked. `/fbp` runs FightBot from the proxy.", eg: ["/fb network"], k: "velocity bungeecord proxy network servers" },
      { c: "/fb send <bot> <server> [player]", w: "Moves a bot to another server on the network, gear and all.", eg: ["/fb send Steve lobby"], k: "move bot server transfer network" },
      { c: "/fb reload", w: "Reads config.yml again.", eg: ["/fb reload"], k: "reload config apply changes refresh" },
      { c: "/fb update", w: "Looks for a newer FightBot now (it also updates itself on restart).", eg: ["/fb update"], k: "update new version upgrade download" },
      { c: "/fb debug <on|off>", w: "Something wrong? Turn it on, make it happen, turn it off - and send the file it names with a bug report.", eg: ["/fb debug on", "/fb debug off"], k: "bug problem broken log report error issue not working" },
      { c: "/kick <bot>", w: "Removes a bot, like /fb remove. `/ban <bot>` stops its name being spawned again until /pardon.", eg: ["/kick Steve", "/ban Steve"], k: "kick ban remove" }
    ]
  }
];

/* Plain words for what people search, mapped onto the words commands use.
   "kill" is someone wanting a fight, "delete" someone wanting a bot gone. */
export const SYNONYMS = {
  attack: "fight", kill: "fight", hit: "fight", pvp: "fight", battle: "fight", combat: "fight", duel: "fight", war: "fight", murder: "fight",
  teleport: "tp", bring: "tp", move: "tp", summon: "spawn", make: "spawn", create: "spawn", add: "spawn", generate: "spawn", npc: "spawn",
  delete: "remove", despawn: "remove", clear: "remove", erase: "remove",
  armor: "gear", armour: "gear", weapon: "gear", weapons: "gear", items: "gear", equipment: "gear", inventory: "gear", loadout: "kit",
  team: "group", teams: "group", faction: "ally", alliance: "ally", army: "march", troops: "march", follow: "march", parade: "march",
  guard: "protect", bodyguard: "protect", defend: "protect", wander: "roamingfree", patrol: "patrollingstart",
  film: "record", video: "record", movie: "record", possess: "control", puppet: "control",
  talk: "voice", speak: "voice", sound: "voice", story: "lore", backstory: "lore", history: "lore", memory: "lore", memories: "lore", roleplay: "lore",
  harder: "difficulty", hard: "difficulty", easy: "difficulty", skill: "difficulty", level: "difficulty", smarter: "difficulty",
  browser: "web", website: "web", panel: "web", bug: "debug", broken: "debug", error: "debug",
  shulker: "shulkers", shulkers: "shulkers", totem: "totem", totems: "totem"
};

/* Words that carry no meaning in a question - "how do I make bots attack me". */
export const STOP = new Set(("how do i can you a an the to my me of for with in on at is are it its they them "
  + "get got want wanna would should could please way bots bot fb fightbot command commands make let lets so that "
  + "what when where which who will be all some turn off on disable enable toggle switch").split(" "));

/* Words that say someone wants a setting changed - "turn off pillaring" - so settings come first. */
export const SETTING_WORDS = new Set("turn off disable enable toggle switch setting settings config configure option change default".split(" "));
