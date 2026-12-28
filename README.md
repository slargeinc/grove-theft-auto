# Grove Theft Auto

A fan-made 3D open-world game set in a 1:1 model of Coal Grove, Ohio. Runs in the browser; live multiplayer through Supabase Realtime.

Streets and mapped buildings © OpenStreetMap contributors (ODbL). Terrain from USGS 3DEP 1 m lidar (public domain). Built with three.js and supabase-js.

## Working on the code

The game's code is in `src/`. `game.js` is built from it, so change `src/`, not `game.js`.

```
npm install      # once
npm run build    # src/ -> game.js, the file the site loads
npm run check    # looks for undefined names, unused code and similar mistakes
npm run format   # tidies the spacing
```

- `src/order.mjs` lists the files in load order. They are joined into one file and share one scope, so there are no imports.
- A function can be called from any file. Anything that runs right away has to come after what it uses.
- A new file must be added to `src/order.mjs`; the build stops if one is missing.
- `src/dev/test-hooks.js` is only in the test build (`npm run dev`).

## Where things are

### src/audio

- `title-theme.js`: The title-screen music
- `mission-music.js`: Mission music
- `ambience.js`: Other players' engines and outdoor sound
- `radio.js`: Car radio stations

### src/characters

- `jenny.js`: Jenny and her mobility scooter
- `dan-harmon.js`: Dan Harmon's special gear
- `realist-kingpin.js`: David McGuire, and Kingpin with his drug deals

### src/combat

- `overlay.js`: Fists, hurt flash, punch and block buttons
- `enemies.js`: Enemies, weapons, punching and getting knocked out
- `gear.js`: Melee weapons and body armor from Family Dollar
- `pvp.js`: Player versus player
- `stamina.js`: Stamina, batons and pipes

### src/core

- `engine.js`: Shared helpers, the geometry builder, materials, renderer, scene, camera and sky
- `places.js`: Every building you can walk into: names, menus, interior styles
- `state.js`: World state and the player (S), saving, ground height and collision
- `audio.js`: Audio context, engine sound and beeps
- `input.js`: Keyboard, mouse and touch
- `graphics.js`: Tone mapping, sky, ambient occlusion and quality settings
- `gamepad.js`: Xbox and PlayStation controllers
- `main.js`: The main loop and starting the game

### src/crew

- `enemy-sync.js`: Heist-setup enemies shared between crew members
- `ride-along.js`: Riding in another player's car
- `crew.js`: Crews: invites, shared heist progress, the shared van
- `clock-and-police.js`: Shared time of day and shared cop cars
- `aiding.js`: Getaway drivers and aiding a fugitive

### src/gangs

- `stash-houses.js`: Stash houses and gang houses
- `street-actions.js`: What you can do on foot near gangs and trucks

### src/heists

- `train.js`: The freight train robbery
- `registers.js`: Holding up the store registers
- `armored-truck.js`: The armored truck on US 52
- `village-hall.js`: The Village Hall heist
- `vertiv.js`: Vertiv: stealing the work van
- `work-zone.js`: The US 52 work zone and its drill

### src/heists/barge

- `barge.js`: The towboat, barges and deckhands
- `setups.js`: The barge job's setups and planning board
- `final-night.js`: The barge job: starting it, the alarm and the Coast Guard
- `crew-sync.js`: The barge job: deckhands and boats shared with the crew
- `actions.js`: The barge job: quiet runs, bombs, towing, getting paid
- `loud-and-inside.js`: The barge job: the wheel, and the inside-man crane
- `tie-up.js`: The loud barge job's ending: tying up at the coal dock, and the gangplank

### src/heists/desco

- `bank.js`: DESCO: the building and its interior
- `robbery.js`: DESCO: the hold-up, guards, cameras, vault and crew-wide failure
- `job.js`: DESCO: Jeremy's setups, the planning board and the armored sedan
- `impound.js`: The Coal Grove impound lot and its officer
- `gadgets.js`: The alarm-line hack, automatic masks and spike strips
- `getaway.js`: The Interceptor, the 4-star chase, the bag drop and the cargo plane

### src/missions

- `realist-progress.js`: How far you are with The Realist
- `river-deal.js`: Mission 2: the boss's drug deal by the river
- `street-rep.js`: Rep levels, titles and unlocks; `did()` is called wherever something counts
- `daily-jobs.js`: The three daily jobs and the streak
- `the-rat.js`: Mission 3: The Rat
- `evidence-locker.js`: Mission 4: Evidence Locker, and lockpicking
- `hold-the-corner.js`: Mission 5: Hold the Corner

### src/online

- `accounts.js`: Cloud saves and signing in
- `multiplayer.js`: Presence, chat and other players
- `other-players.js`: How other players look: weapons, punches, health bars, indoors
- `visiting.js`: Visiting other players' houses and lockups

### src/police

- `sheriff.js`: Wanted level, pursuit, roadblocks, arrests
- `investigation.js`: Blue stars after a quiet Village Hall job

### src/property

- `homes.js`: The taser, and the houses you can buy
- `mansion-interior.js`: Inside the mansion
- `stash.js`: The cash stash, planning board, bar and bed
- `upstairs.js`: Upstairs in the big house, the bong and booze
- `lockups.js`: Drug lockups: production, upgrades and raids

### src/shops

- `marion-pike-lot.js`: The Marion Pike car lot, car wash and your garage
- `yes-automotive.js`: Yes Automotive of Ironton
- `buy-car.js`: Buying a car and picking its color
- `scratch-offs.js`: Scratch-off tickets, and the drugs you can carry
- `car-wash.js`: Car wash repairs
- `grove-motorsports.js`: Grove Motorsports and its bikes
- `wades.js`: Wade's Boots & Apparel, outfits and the car trunk

### src/ui

- `interiors.js`: Generic shop interiors: walking in and out
- `hud.js`: Toasts, dialogs, food orders, deliveries, the action button
- `maps.js`: Minimap and the big map
- `inventory.js`: Inventory, controls list and The Realist's menu
- `admin.js`: Owner-only testing tools
- `objective.js`: The Objective box beside the map and the menu
- `map-marker.js`: Your own map marker

### src/vehicles

- `cars.js`: Vehicle types (KINDS), car models, traffic, pedestrians and the train
- `hellbird.js`: Competitor GRT Hellbird
- `ridgeback.js`: Boone Ridgeback HD
- `pamborini.js`: Pamborini Leventador
- `rugatti.js`: Rugatti Telron
- `damage.js`: Car health, wrecks, smoke, and how cops steer around things
- `drifting.js`: Handbrake drifting
- `collisions.js`: The truck's silent alarm, and car-to-car collisions
- `bnw-l30.js`: BNW L30
- `gorche-611.js`: Gorche 611
- `exhaust-pops.js`: Gorche 611 exhaust pops
- `boats.js`: The river lot, docks and boats

### src/world

- `town.js`: Builds the town from town.json: houses, buildings, trees, fields, the cemetery
- `hillside-house.js`: The hillside house off Town Hwy 262
- `mansion.js`: The mansion on Valley View Drive (outside)
- `daylight.js`: Sun, night and fog colors
- `swimming.js`: Swimming, and the drown timer
- `roundabouts.js`: The US 52 ramp roundabouts
- `high-street-house.js`: The big house on High Street
- `zoar-church.js`: Zoar Baptist Church and Jeremy
- `monitor-school.js`: The abandoned Monitor School
- `weather.js`: Rain, snow and storms
- `ramp-and-bridges.js`: The ramp truck and the rail bridges
- `paul-porter-park.js`: Paul Porter Park

## Adding a car

A new car has to be added in two places, or it won't save:

1. In the game: `KINDS`, its model, and where it's sold.
2. On the server: its name and price in the `gta_car_price` function in Supabase. The server turns down cars that aren't listed there and refunds them.
