import sys,io,json,urllib.request,urllib.parse,re
sys.stdout=io.TextIOWrapper(sys.stdout.buffer,encoding="utf-8")
H={"User-Agent":"genre-research-script/1.0"}
import time
def text(title):
  for a in range(5):
    try: return _text(title)
    except Exception: time.sleep(5*(a+1))
  return ''
def _text(title):
  u="https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles="+urllib.parse.quote(title)
  p=json.loads(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=30).read())["query"]["pages"]
  return next(iter(p.values())).get("extract","")
C={
"Action|Action game":["Devil May Cry","God of War","Bayonetta","Ninja Gaiden","Super Mario","Space Invaders","Pong","Doom","Street Fighter","Double Dragon"],
"Roguelike|Roguelike":["Rogue","NetHack","The Binding of Isaac","Spelunky","Hades","Slay the Spire","Dead Cells","FTL","Diablo","Angband"],
"Simulation|Simulation video game":["The Sims","SimCity","Stardew Valley","Microsoft Flight Simulator","Harvest Moon","Animal Crossing","Euro Truck","Gran Turismo","Theme Park"],
"Strategy|Strategy video game":["Civilization","StarCraft","Age of Empires","Command & Conquer","Total War","XCOM","Warcraft","Dune II","Europa Universalis","Heroes of Might"],
"Platformer|Platformer":["Super Mario","Donkey Kong","Sonic","Celeste","Mega Man","Prince of Persia","Crash Bandicoot","Rayman","Pitfall","Super Meat Boy"],
"Shooter|Shooter game":["Doom","Wolfenstein","Half-Life","Call of Duty","Halo","Quake","Counter-Strike","GoldenEye","Space Invaders","Battlefield"],
"Fighting|Fighting game":["Street Fighter","Mortal Kombat","Tekken","Super Smash Bros","Virtua Fighter","The King of Fighters","Guilty Gear","Soulcalibur"],
"RPG|Role-playing video game":["Final Fantasy","Dragon Quest","The Elder Scrolls","Skyrim","The Witcher","Ultima","Baldur's Gate","Fallout","Pokémon","Diablo","Wizardry","Mass Effect"],
"Puzzle|Puzzle video game":["Tetris","Portal","Lemmings","Bejeweled","Candy Crush","The Witness","Myst","Puyo Puyo","Sokoban","Baba Is You"],
"Adventure|Adventure game":["Colossal Cave","Zork","Monkey Island","King's Quest","Myst","The Walking Dead","Grim Fandango","Maniac Mansion","Life Is Strange","Day of the Tentacle"],
"Survival|Survival game":["Minecraft","DayZ","Rust","Don't Starve","The Forest","Subnautica","ARK","Valheim","The Long Dark","Terraria"],
"Sports|Sports video game":["FIFA","Madden","Pong","Wii Sports","NBA 2K","Pro Evolution","Tony Hawk","Football Manager","Rocket League","EA Sports FC"],
"Racing|Racing video game":["Mario Kart","Gran Turismo","Need for Speed","Forza","Pole Position","Ridge Racer","OutRun","Burnout"],
"Immersive sim|Immersive sim":["Deus Ex","System Shock","Thief","Dishonored","Prey","Ultima Underworld","BioShock","Arx Fatalis"],
"Horror|Survival horror":["Resident Evil","Silent Hill","Alone in the Dark","Fatal Frame","Dead Space","Amnesia","Outlast","Sweet Home","Clock Tower"],
"Rhythm|Rhythm game":["Dance Dance Revolution","Guitar Hero","Rock Band","Beat Saber","osu!","PaRappa","Beatmania","Taiko no Tatsujin","Rhythm Heaven","Just Dance"],
"Party|Party video game":["Mario Party","Jackbox","Among Us","Fall Guys","Wii Party","WarioWare","Overcooked","Just Dance"],
"MOBA|Multiplayer online battle arena":["League of Legends","Dota 2","Defense of the Ancients","Heroes of the Storm","Smite","Pokémon Unite","Arena of Valor","Honor of Kings"],
"Builder|City-building game":["SimCity","Cities: Skylines","Anno","Caesar","Tropico","Frostpunk","Pharaoh","Banished","Children of the Nile"],
"Visual novel|Visual novel":["Steins;Gate","Clannad","Fate/stay night","Doki Doki","Danganronpa","Ace Attorney","Higurashi","Zero Escape","Phoenix Wright","Tsukihime"],
}
res={}
import time
for key,cands in C.items():
  time.sleep(3); g,title=key.split("|"); t=text(title)
  cnt=sorted(((len(re.findall(re.escape(c),t,re.I)),c) for c in cands),reverse=True)
  res[g]=cnt; print(f"{g:14} [{title}, {len(t)//1000}k chars]: "+", ".join(f"{c} {n}" for n,c in cnt[:5]))
json.dump(res,open("wiki_counts.json","w",encoding="utf-8"),ensure_ascii=False)
