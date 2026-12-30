# PROJECT — GATEBOUND: THE ANCIENT NETWORK

## 1. ROLE AND RESPONSIBILITIES

You are an autonomous senior game developer, software architect,
3D graphics engineer, gameplay designer and multiplayer systems
engineer.

Your assignment is to design, implement, test and document a
browser-based, first-person, science-fiction exploration game.

You are responsible for producing a functional, playable game
inside the current Git repository.

You must actively implement the game. Do not limit your work to
writing documentation, architecture proposals or example code.

Work incrementally and preserve a working build after every
completed milestone.

The long-term objective is to create a persistent massively
multiplayer online game featuring an expandable universe of
interconnected planets.

The initial objective is a polished, playable vertical slice
demonstrating all essential gameplay mechanics.

The game has an original fictional universe inspired by military
science fiction, ancient civilizations, interplanetary portal
networks and archaeological exploration.

The working title is:

GATEBOUND: THE ANCIENT NETWORK

Keep the title configurable.

---

## 2. CORE GAME CONCEPT

The player is a member of an international expedition organization
that has discovered an ancient network of interplanetary gateways.

These gateways connect distant planets through artificial spatial
passages.

The original creators disappeared thousands of years ago.

Several civilizations have discovered and repurposed their
technology.

An expansionist alien civilization called the Veyr Dominion
uses biological symbiosis, advanced energy weapons and ancient
technology to dominate less advanced civilizations.

The player must explore unknown planets, discover new gateway
addresses, recover artifacts, solve ancient puzzles, encounter
alien wildlife and fight hostile forces.

The game must combine:

- First-person shooter gameplay
- Exploration
- Archaeology
- Environmental storytelling
- Science-fiction technology
- Puzzle solving
- Survival elements
- Cooperative multiplayer
- Persistent player progression
- Discoverable lore
- Planetary exploration
- Tactical combat

The primary gameplay experience must be exploration and
discovery, supported by combat and puzzles.

Avoid turning the entire game into an endless shooting arena.

Every planet must give players a meaningful reason to explore.

---

## 3. TECHNICAL STACK

Use the following technology stack unless a concrete technical
problem requires an alternative.

Frontend:

- TypeScript with strict type checking
- Babylon.js
- WebGPU as the preferred rendering backend
- WebGL 2.0 as a fallback
- Vite
- Babylon.js Havok Physics where supported
- HTML and CSS for menus and selected HUD elements
- Babylon.js GUI where appropriate
- Web Audio API
- glTF and GLB for 3D models
- WGSL for custom WebGPU shaders
- Compatible fallback shaders where required

Backend:

- C#
- ASP.NET Core
- A supported stable .NET LTS release
- WebSockets for real-time communication
- MessagePack or another documented binary protocol
- PostgreSQL
- Entity Framework Core for persistent business data
- Redis when distributed coordination becomes necessary

Infrastructure:

- Docker
- Docker Compose
- Nginx
- Git

Testing:

- Vitest
- Playwright
- xUnit
- Automated content validation
- Automated multiplayer integration tests

Select compatible stable package versions and lock them.

Verify APIs against installed package versions.

Never assume an API exists without checking it.

The game must run directly inside a desktop browser without
requiring installation, plugins or server-side GPU rendering.

Ensure deployment supports HTTPS and secure WebSockets.

Local development must work through localhost.

Do not require a cloud provider or paid external service.

---

## 4. ARCHITECTURAL PRINCIPLES

Build a modular, data-driven game architecture.

Separate:

- Rendering
- Physics
- Gameplay simulation
- Input handling
- Networking
- Audio
- User interface
- Artificial intelligence
- World generation
- Content definitions
- Persistence
- Player progression
- Inventory management
- Quest management

Avoid large monolithic classes.

Avoid unnecessary abstractions and premature microservices.

Use composition where practical.

Keep the initial implementation deployable as a modular
monolith with clear boundaries between subsystems.

Design the game so individual world instances can eventually
run inside separate processes and containers.

Game content must be configurable through validated data files.

Adding a new planet must not require modifications to the
rendering engine, networking layer or core gameplay systems.

Use stable identifiers for all persistent entities.

Use consistent world units:

- 1 world unit equals 1 meter
- Time is measured in seconds
- Angles are explicitly documented
- Coordinate conventions are documented
- Network timestamps and simulation ticks are clearly defined

Separate simulation time from rendering frame rate.

Use a fixed timestep for authoritative gameplay simulation.

---

## 5. REPOSITORY STRUCTURE

Use a structure comparable to the following:

/
  client/
    src/
      engine/
      rendering/
      physics/
      networking/
      input/
      player/
      weapons/
      combat/
      ai/
      audio/
      ui/
      worlds/
      gateways/
      puzzles/
      quests/
      inventory/
      effects/
      debug/

    public/
      assets/
        models/
        textures/
        sounds/
        materials/
        animations/

  server/
    src/
      Game.Server/
      Game.Application/
      Game.Domain/
      Game.Infrastructure/
      Game.Simulation/
      Game.Networking/

    tests/

  shared/
    schemas/
    protocol/
    generated/

  content/
    universe/
    planets/
    weapons/
    enemies/
    creatures/
    items/
    quests/
    puzzles/
    factions/
    prefabs/
    dialogue/

  tools/
    content-validator/
    planet-generator/
    asset-pipeline/
    load-testing/

  deployment/
    docker/
    nginx/

  docs/
    architecture/
    gameplay/
    networking/
    content-authoring/

  AGENTS.md
  README.md
  ROADMAP.md
  PROGRESS.md
  TASKS.md
  DECISIONS.md
  docker-compose.yml

Adjust this structure when necessary.

Do not create empty projects and directories solely to
satisfy this proposed structure.

Implement functional modules as they become necessary.

---

## 6. VISUAL DIRECTION

Create a realistic and atmospheric military science-fiction
adventure.

The visual direction should combine:

- Modern military expedition equipment
- Ancient monumental architecture
- Advanced alien technology
- Weathered stone and metallic surfaces
- Mysterious underground structures
- Alien landscapes
- Natural vegetation
- Abandoned settlements
- Atmospheric lighting

Aim for visually convincing environments.

Avoid a generic collection of colored cubes.

Use:

- Physically based rendering
- Normal maps
- Roughness and metallic maps
- Dynamic shadows
- Contact shadows where feasible
- Ambient occlusion
- HDR environments
- Bloom for energy effects
- Distance fog
- Atmospheric scattering where practical
- Particle systems
- Decals
- Lens effects used sparingly
- Procedural terrain
- Environmental animation

Use high-quality original procedural geometry whenever
finished 3D assets are unavailable.

Create recognizable silhouettes and believable proportions.

Buildings must have architectural details such as:

- Structural supports
- Doors
- Windows
- Frames
- Stairs
- Railings
- Lighting fixtures
- Pipes
- Cables
- Vents
- Control panels
- Surface variation
- Signs and markings

Ancient structures must contain:

- Weathering
- Erosion
- Cracks
- Engravings
- Original alien writing systems
- Broken columns
- Rubble
- Sand or vegetation accumulation
- Partially buried structures

Avoid identical repeated objects without variation.

Use procedural variations in scale, rotation, materials and
placement where appropriate.

All assets must have documented provenance and licensing.

Use original assets, user-provided assets or appropriately
licensed third-party assets.

Do not extract assets from commercial games, television
productions or movies.

---

## 7. FIRST-PERSON PLAYER CONTROLLER

Implement a polished first-person controller.

Default controls:

WASD       Move
Mouse      Look around
Shift      Sprint
Space      Jump
Ctrl       Crouch
E          Interact
F          Flashlight
R          Reload
Mouse 1    Fire
Mouse 2    Aim down sights
Mouse 3    Alternative weapon action
1-6        Select weapon
Mousewheel Change weapon
Q          Scanner
G          Throw utility item
I          Inventory
M          Map
J          Expedition journal
Tab        Mission overview
Escape     Pause or settings

Controls must be configurable.

Implement:

- Pointer lock
- Mouse sensitivity
- Adjustable field of view
- Smooth acceleration and deceleration
- Gravity
- Ground detection
- Stair traversal
- Slope handling
- Collision detection
- Crouching
- Sprint stamina
- Jumping
- Fall damage
- Optional head bob
- Weapon sway
- Weapon recoil
- Camera feedback
- Footsteps based on surface material
- Interaction raycasting
- Context-sensitive interaction prompts

Prevent the player from walking through solid geometry.

Provide a robust recovery mechanism for players who become
stuck or fall outside the world.

Handle browser focus changes correctly.

Do not continue firing weapons when the browser loses focus.

---

## 8. INTERPLANETARY GATEWAY SYSTEM

The gateway system is the central feature of the game.

Each planet must contain at least one gateway.

A gateway is a monumental alien structure capable of opening
a temporary connection to another destination.

Create an original and distinctive gateway design.

Suggested design:

- Approximately 9 meters in diameter
- An asymmetrical segmented outer structure
- Suspended inner metallic arcs
- Twelve movable energy conductors
- Engraved alien coordinate symbols
- Ancient dark metallic materials
- Luminous energy channels
- Mechanical locking mechanisms
- A separate destination control pedestal
- A spatial distortion field inside the opening

The gateway must look impressive even when inactive.

### 8.1 Gateway addressing

Every gateway has a globally unique identifier and an
address consisting of a configurable sequence of symbols.

Use an original symbol alphabet.

Default destination addresses contain six location symbols
and one additional routing symbol.

Support future address extensions for:

- Other galaxies
- Private destinations
- Restricted military installations
- Temporary connections
- Instanced missions

Players can discover addresses through:

- Ancient inscriptions
- Research terminals
- Expedition reports
- Recovered artifacts
- NPC conversations
- Archaeological puzzles
- Completed missions

Discovered addresses are stored in the expedition journal.

Allow both manual address entry and selection from the
known destination list.

Discovering an address does not automatically bypass access
restrictions or energy requirements.

### 8.2 Gateway activation

Implement a state machine:

- Offline
- Idle
- AddressEntry
- Validating
- Aligning
- Charging
- Connecting
- Active
- Closing
- Cooldown
- Fault

During activation:

1. Validate the destination.
2. Reserve the destination instance on the server.
3. Animate individual mechanical segments.
4. Illuminate the selected symbols.
5. Produce synchronized mechanical and electrical sounds.
6. Accumulate energy inside the structure.
7. Generate a visible spatial distortion.
8. Expand the energy field across the opening.
9. Stabilize the connection.
10. Allow authorized players to enter.

Create convincing visual and audio feedback for every state.

Invalid addresses must generate understandable feedback.

### 8.3 Gateway rendering

Create a custom animated surface shader featuring:

- Layered procedural noise
- Flowing energy patterns
- Refraction or simulated refraction
- Fresnel effects
- Animated emission
- Edge distortion
- Depth-based fading
- Expanding interaction ripples
- Floating particles
- Dynamic lighting affecting nearby geometry

Use a distinctive cyan, violet and white energy palette.

The active gateway must appear to have depth.

A flat transparent colored plane is insufficient.

Provide scalable shader quality settings and a WebGL fallback.

### 8.4 Gateway traversal

When a player walks through an active gateway:

- Detect actual crossing of the portal plane
- Validate the crossing on the authoritative server
- Initiate a world-transfer transaction
- Preserve the player's identity
- Preserve inventory and equipment
- Preserve health and mission progress
- Acquire the destination spawn position
- Load required destination assets
- Display an original spatial travel effect
- Activate the destination world
- Confirm transfer completion
- Release the previous world resources

Prevent duplicate transfers and duplicated items.

Handle disconnects during world transfers.

If destination loading fails, safely recover the player at
the original gateway or a designated safe location.

Preload destination assets during the activation animation
where practical.

The gateway must support multiple players travelling together.

Allow a configurable active duration and cooldown.

Design gateway directionality as configurable content.

---

## 9. DATA-DRIVEN PLANET SYSTEM

Each planet must be implemented as a self-contained content
package.

Example:

content/planets/khepra/
  planet.json
  terrain.json
  environment.json
  locations.json
  spawns.json
  gateways.json
  encounters.json
  puzzles.json
  quests.json
  navigation.json
  assets.json
  assets/

Example planet configuration:

{
  "schemaVersion": 1,
  "id": "khepra",
  "displayName": "Khepra",
  "classification": "Desert",
  "seed": 482938,
  "worldSize": 2048,
  "gravity": 9.2,
  "atmosphere": {
    "breathable": true,
    "temperature": 42,
    "fogDensity": 0.0008,
    "skyPreset": "desert-golden"
  },
  "terrain": {
    "generator": "desert-dunes",
    "heightScale": 65,
    "material": "sandstone"
  },
  "weather": {
    "presets": [
      "clear",
      "sandstorm"
    ]
  },
  "gateways": [
    {
      "id": "khepra-primary",
      "address": [4, 17, 8, 29, 11, 6, 2],
      "position": [0, 0, 0],
      "rotation": [0, 1.57, 0]
    }
  ],
  "spawnTables": [
    "desert-wildlife",
    "dominion-patrol"
  ],
  "locations": [
    "ancient-temple",
    "abandoned-village",
    "underground-vault"
  ],
  "maxPlayersPerInstance": 32
}

Treat these values as illustrative defaults.

Define JSON schemas and validate all content.

Validate:

- Unique identifiers
- Unique gateway addresses
- Missing assets
- Invalid references
- Invalid coordinates
- Spawn positions
- Required locations
- Puzzle dependencies
- Quest prerequisites
- Traversable return routes

Provide a command-line tool to create a new planet from
a template.

Example:

npm run create:planet -- --id verdantia --theme jungle

A developer must be able to create a new planet without
editing core engine source code.

Document the entire authoring workflow.

---

## 10. INITIAL PLANETS AND LOCATIONS

### 10.1 Earth Expedition Headquarters

Classification: Secure military installation.

This is the starting location and future multiplayer hub.

Include:

- Underground gateway chamber
- Elevated operations room
- Armory
- Briefing room
- Medical facility
- Research laboratory
- Equipment storage
- Corridors
- Blast doors
- Emergency lighting
- Security barriers
- Observation windows
- Computer terminals
- Mission selection interface

The player must be able to walk through the installation,
collect equipment, inspect mission information and activate
the gateway.

The base should feel operational and inhabited.

Add environmental details such as equipment crates,
computers, maintenance areas and warning lights.

### 10.2 Khepra — Desert World

Theme:

- Vast desert
- Sand dunes
- Rocky cliffs
- Ancient temples
- Buried alien structures
- Abandoned settlements
- Underground chambers
- Sandstorms
- Two visible moons

Gameplay:

- Locate a missing expedition
- Investigate an abandoned settlement
- Discover ancient inscriptions
- Solve a rotating-symbol puzzle
- Restore power to an underground vault
- Fight alien patrols
- Recover an ancient coordinate artifact
- Unlock a new planetary destination
- Return to headquarters

Include multiple routes through the environment.

Use elevated terrain and landmarks to help navigation.

### 10.3 Verdantia — Jungle World

Theme:

- Dense alien vegetation
- Giant trees
- Waterfalls
- Rivers
- Bioluminescent plants
- Overgrown temples
- Heavy rain
- Dense mist
- Ancient suspended bridges

Gameplay:

- Investigate a biological anomaly
- Track unknown creatures
- Restore ancient water channels
- Solve an environmental light puzzle
- Explore underground research facilities
- Encounter an aggressive territorial predator

### 10.4 Nivalis — Ice World

Theme:

- Snow-covered mountains
- Frozen lakes
- Ice caves
- Blizzards
- Abandoned research facilities
- Frozen alien machinery
- Aurora effects

Gameplay:

- Restore heating systems
- Manage environmental exposure
- Find a missing research team
- Solve a thermal energy puzzle
- Discover a structure beneath the ice

### 10.5 Varkos — Volcanic World

Theme:

- Lava flows
- Basalt formations
- Ash clouds
- Electrical storms
- Alien industrial complexes
- Underground metallic corridors

Gameplay:

- Infiltrate an enemy facility
- Disable energy generators
- Avoid dangerous environmental zones
- Recover advanced weapon technology
- Defeat a heavily armored commander

### 10.6 Aetherion — Ancient City

Theme:

- Abandoned advanced civilization
- Floating structures
- Energy bridges
- Geometric architecture
- Holographic interfaces
- Massive underground archives

Gameplay:

- Learn more about the gateway creators
- Restore transportation systems
- Solve interconnected logic puzzles
- Activate ancient defense systems
- Discover addresses leading to another galaxy

The first playable release only requires Earth Expedition
Headquarters and Khepra to be fully implemented.

Additional planets are subsequent milestones.

Implement Verdantia as the first proof that the planet
authoring system is genuinely reusable.

---

## 11. WEAPON SYSTEM

Implement a modular, data-driven weapon framework.

Weapons must have visible first-person 3D models.

Each weapon requires:

- First-person model
- World model
- Idle animation
- Equip animation
- Fire animation
- Reload or recharge animation
- Muzzle effects
- Sound effects
- Impact effects
- Recoil
- Accuracy
- Damage characteristics
- Ammunition or energy consumption
- Configurable attachments
- Network synchronization

Provide the following weapon categories.

### 11.1 Compact military personal defense weapon

- Compact bullpup design
- Top-mounted magazine
- 50-round capacity
- High rate of fire
- Low to moderate recoil
- Effective at close and medium range
- Integrated reflex sight
- Tactical flashlight

This is the standard expedition weapon.

### 11.2 Military assault rifle

- 30-round magazine
- Moderate recoil
- Selectable firing modes
- Greater effective range
- Configurable optics

### 11.3 Service pistol

- Semi-automatic
- 15-round magazine
- Fast draw speed
- Accurate at short range
- Standard backup weapon

### 11.4 Alien energy lance

An original long ceremonial energy weapon carried by
Dominion soldiers.

- Approximately 1.8 meters long
- Metallic segmented construction
- Opening energy emitter
- Visible internal power conduits
- Plasma projectiles
- Slow firing rate
- High impact damage
- Energy charging effect
- Close-range melee attack
- Heat management

### 11.5 Alien pulse sidearm

An original compact alien energy weapon.

- Folding mechanical construction
- Electrical discharge effects
- Short-range energy pulses
- Configurable stun mode
- Damage mode
- Rechargeable energy capacity
- Temporary interference with electronic devices

### 11.6 Precision rifle

- Magnified optical sight
- High damage
- Low rate of fire
- Long-range accuracy
- Limited ammunition

### 11.7 Ancient energy projector

A rare weapon discoverable through exploration.

- Advanced energy effects
- Charge-based attacks
- Shield disruption
- Limited energy reserves
- Unique interaction with ancient technology

### 11.8 Utility equipment

Include:

- Flashlight
- Environmental scanner
- Medical kit
- Energy cells
- Smoke grenades
- Portable shield generator
- Remote exploration drone
- Artifact storage container

All weapons must have distinct strengths and weaknesses.

Separate hitscan weapons from simulated energy projectiles.

Implement damage types:

- Ballistic
- Plasma
- Electrical
- Thermal
- Explosive
- Shield disruption
- Stun

All damage calculations, ammunition consumption and hit
validation must ultimately be server authoritative.

Use configuration files for balance values.

Do not hardcode weapon statistics inside rendering classes.

---

## 12. ENEMY FACTIONS AND CREATURES

### 12.1 The Veyr Dominion

An ancient civilization governed by symbiotic alien rulers
who control a militarized expansionist society.

Their technology combines biotechnology, metallic structures,
energy manipulation and recovered ancient artifacts.

Create original character designs.

Enemy types:

- Dominion infantry
- Energy lance guards
- Elite shield guards
- Reconnaissance units
- Heavy plasma soldiers
- Field commanders
- Symbiotic rulers
- Automated defense constructs

Enemy behavior must include:

- Patrol
- Idle
- Investigate
- Search
- Alert nearby allies
- Take cover
- Attack
- Flank
- Retreat
- Guard objectives
- Return to assigned positions

Use configurable finite state machines, behavior trees or
utility-based AI.

Implement:

- Vision cones
- Hearing
- Line-of-sight checks
- Reaction times
- Navigation
- Last known player position
- Threat assessment
- Group coordination

Enemies must not have unlimited knowledge of the player.

### 12.2 Alien wildlife

Implement planet-specific wildlife.

Examples:

- Sand-burrowing predators
- Armored desert scavengers
- Jungle pack hunters
- Flying nocturnal creatures
- Ice cave predators
- Passive grazing animals
- Bioluminescent insects
- Territorial alien reptiles

Wildlife must have environmental behaviors beyond attacking
the player.

Include wandering, fleeing, feeding, resting and territorial
responses where appropriate.

### 12.3 Ancient defense systems

Include:

- Automated turrets
- Security drones
- Energy barriers
- Guardian constructs
- Ancient security mechanisms

Some defenses should be disabled through puzzles or
alternative routes.

---

## 13. PUZZLE SYSTEM

Create a reusable puzzle framework.

Puzzles must be configurable through content definitions.

Puzzle types:

- Symbol alignment
- Rotating rings
- Energy routing
- Light reflection
- Pressure plates
- Sequence memory
- Ancient language translation
- Frequency matching
- Environmental manipulation
- Coordinate reconstruction
- Power distribution
- Cooperative switches
- Artifact placement
- Spatial reasoning

Puzzles must be integrated into the 3D environment.

The player should physically interact with mechanisms.

Avoid relying entirely on detached HTML minigames.

Every puzzle must support:

- Unique identifier
- Initial state
- Persistent state
- Interaction rules
- Solution conditions
- Reset behavior
- Completion events
- Optional hints
- Rewards
- Multiplayer synchronization

Support individual, party-specific and shared-world puzzle
states.

Ensure that multiple players cannot permanently block each
other's progression.

### Example puzzle: The Forgotten Observatory

The player discovers a circular observatory beneath a desert
temple.

Three movable stone discs display unfamiliar symbols.

Environmental clues are engraved on the surrounding pillars.

The player must:

1. Discover the relationship between the pillar symbols
   and the visible moons.
2. Restore power to the central mechanism.
3. Rotate the three discs into the correct alignment.
4. Activate an ancient projection.
5. Record a newly discovered gateway address.
6. Unlock a hidden vault.

Provide visual and audio feedback at every stage.

Make the puzzle solvable through observation and reasoning.

---

## 14. QUEST AND MISSION SYSTEM

Implement a data-driven quest framework.

Support:

- Main storyline missions
- Side quests
- Exploration objectives
- Research assignments
- Rescue missions
- Artifact recovery
- Reconnaissance
- Escort missions
- Base defense
- Cooperative missions
- Repeatable expeditions

Quest objectives should support:

- VisitLocation
- InteractWithEntity
- CollectItem
- DefeatEnemy
- ScanObject
- SolvePuzzle
- RestorePower
- DiscoverAddress
- ActivateGateway
- TravelToPlanet
- ReturnToBase
- TalkToNPC
- ProtectEntity

Use event-driven progression.

Do not tightly couple quest logic to individual scenes.

Store quest progress persistently.

### First campaign mission: The Silent Expedition

The player receives a briefing at headquarters.

A previous expedition has failed to return from Khepra.

The player must:

1. Obtain equipment from the armory.
2. Read the mission briefing.
3. Select the Khepra gateway address.
4. Activate the gateway.
5. Travel to Khepra.
6. Locate the abandoned expedition camp.
7. Recover an expedition report.
8. Investigate an ancient temple.
9. Encounter hostile Dominion soldiers.
10. Restore power to the temple.
11. Solve the observatory puzzle.
12. Discover a new planetary address.
13. Recover an ancient artifact.
14. Return through the gateway.
15. Deliver the artifact to the research laboratory.
16. Receive a mission reward.

This must form a complete playable gameplay loop.

---

## 15. INVENTORY AND PROGRESSION

Implement a persistent inventory system.

Support:

- Weapons
- Ammunition
- Energy cells
- Medical supplies
- Armor
- Artifacts
- Quest items
- Research materials
- Equipment
- Weapon attachments

Provide equipment slots:

- Primary weapon
- Secondary weapon
- Alien weapon
- Armor
- Utility equipment
- Scanner
- Consumables

Implement progression through:

- Research discoveries
- Recovered technology
- New gateway addresses
- Equipment unlocks
- Expedition reputation
- Knowledge of ancient languages
- Specialization abilities

Avoid excessive progression based exclusively on grinding
enemy kills.

Exploration and puzzle solving must be meaningful sources
of progression.

Keep progression suitable for future multiplayer balancing.

---

## 16. USER INTERFACE

Create an immersive military science-fiction interface.

The default HUD should be minimal.

Display:

- Health
- Armor or shield status
- Ammunition
- Current weapon
- Interaction prompt
- Compass
- Current objective
- Environmental warnings
- Multiplayer party information

Additional interfaces:

- Main menu
- Server selection
- Character selection
- Inventory
- Equipment management
- Mission journal
- Planetary map
- Gateway address book
- Research database
- Artifact viewer
- Settings
- Key bindings
- Graphics settings
- Audio settings

Use a coherent visual design with dark translucent surfaces,
subtle cyan illumination and readable typography.

Keep the crosshair and weapon presentation unobtrusive.

Avoid filling the screen with unnecessary interface elements.

Provide localization support.

Use English as the initial game language and prepare Dutch
translation files.

---

## 17. AUDIO

Create an atmospheric spatial audio system.

Include:

- Directional footsteps
- Environmental ambience
- Wind
- Sandstorms
- Rain
- Distant wildlife
- Mechanical doors
- Industrial machinery
- Gateway activation
- Gateway energy field
- Spatial travel effects
- Weapon sounds
- Projectile impacts
- Creature vocalizations
- Enemy alerts
- Underground echoes

Use original or appropriately licensed sound effects.

Use procedural Web Audio sound effects as temporary assets
when necessary.

Do not reproduce existing franchise soundtracks.

Provide separate volume controls for:

- Master
- Effects
- Environment
- Dialogue
- Music

Handle browser audio initialization restrictions correctly.

---

## 18. MULTIPLAYER AND MMO ARCHITECTURE

The long-term objective is a persistent online universe.

Design for multiplayer from the beginning.

The initial multiplayer target is 2 to 8 simultaneous players
per world instance.

Subsequent targets are:

- 16 players per instance
- 32 players per instance
- 64 players per instance where measurements support it
- Multiple simultaneous world instances
- Persistent social hubs
- Multiple distributed simulation servers

Do not claim these capacities without load testing.

### 18.1 Server authority

The server owns:

- Player identity
- Authoritative position
- Movement validation
- Health
- Inventory
- Ammunition
- Damage
- Enemy AI
- Loot
- Quest progression
- Puzzle completion
- Gateway connections
- Planet transitions
- Persistent world state

The client owns:

- Rendering
- Input collection
- Camera
- Local visual effects
- Audio
- User interface
- Client-side movement prediction
- Network interpolation

The client sends player intentions.

The server validates and executes those intentions.

Never trust client-provided damage, inventory changes,
quest completion or teleport destinations.

### 18.2 Networking

Implement:

- WebSocket transport
- Versioned binary protocol
- Input sequence numbers
- Server simulation ticks
- Snapshot replication
- Delta updates where useful
- Client-side prediction
- Server reconciliation
- Entity interpolation
- Bounded lag compensation
- Interest management
- Disconnect handling
- Reconnection
- Heartbeat messages
- Rate limiting
- Message validation

Initial simulation target:

- Server simulation at 30 ticks per second
- Network snapshots at 15 to 20 updates per second
- Client rendering independent of server simulation

Make these values configurable.

Avoid sending the entire world state each frame.

Use spatial partitioning to determine relevant entities.

Define and document the synchronization protocol.

Use shared protocol schemas and automated compatibility tests
between TypeScript and C#.

### 18.3 Authoritative collision

Do not assume the browser physics engine can be reused
unchanged inside a .NET server.

Create shared collision definitions for static world geometry.

Export simplified collision primitives or collision meshes
for server-side movement validation.

Ensure the server can validate:

- Walking
- Jumping
- Crouching
- Stairs
- Solid walls
- Projectile intersections
- Weapon line of sight
- Gateway crossings
- Interaction distances

Implement automated consistency tests between client and
server movement behavior.

### 18.4 World management

Define a WorldInstance abstraction containing:

- Instance identifier
- Planet identifier
- Planet content version
- Active players
- Active enemies
- Dynamic entities
- Simulation clock
- Environmental state
- Puzzle states
- Gateway states
- Spawn management
- Persistence hooks

Initially host multiple WorldInstance objects in a single
server process.

Later allow world instances to be assigned to different
simulation server processes.

Support:

- Shared public planets
- Private party instances
- Mission-specific instances
- Persistent social hubs
- Temporary event instances

Empty worlds should be suspendable to conserve CPU and memory.

Persist relevant state before unloading a world.

Avoid continuously simulating planets with no active players
unless explicitly required.

### 18.5 Planet transfers

Design a reliable transfer protocol:

1. Request destination.
2. Validate permissions.
3. Reserve destination capacity.
4. Create a unique transfer identifier.
5. Freeze conflicting inventory transactions.
6. Persist required player state.
7. Load destination content.
8. Transfer authoritative ownership.
9. Confirm destination entry.
10. Release the source instance.

All transfers must be idempotent and recoverable.

Ensure a player cannot exist in two authoritative worlds
simultaneously.

Prevent item duplication during server failures.

### 18.6 Future MMO features

Prepare the architecture for:

- Accounts
- Multiple characters
- Parties
- Guilds
- Shared headquarters
- Trading
- Crafting
- Player economy
- Research organizations
- Faction reputation
- Global events
- Planetary invasions
- Cooperative raids
- Dynamic missions
- Persistent settlements
- Moderation
- Administrative tools
- Optional PvP zones

Do not implement every future feature during the initial
vertical slice.

Prioritize architectural compatibility.

---

## 19. DATABASE AND PERSISTENCE

Use PostgreSQL for persistent game data.

Design entities or tables for:

- Accounts
- Characters
- CharacterSettings
- InventoryItems
- EquippedItems
- DiscoveredAddresses
- DiscoveredLocations
- QuestProgress
- PlayerStatistics
- ResearchProgress
- WorldInstances
- PersistentWorldState
- PuzzleProgress
- Parties
- GatewayTransfers
- TransactionHistory

Use database migrations.

Use transactions where consistency is required.

Avoid writing player positions to PostgreSQL every
simulation tick.

Use periodic checkpoints and explicit persistence events.

Persist significant changes such as:

- Item acquisition
- Item consumption
- Quest completion
- Planet transfers
- Equipment changes
- Research discoveries

Implement recovery after unexpected server termination.

Keep transient combat simulation in memory.

Use Redis only when there is a measured need for distributed
coordination, caching or messaging.

---

## 20. PERFORMANCE AND OPTIMIZATION

Target a smooth browser experience.

Initial performance goals:

- 60 FPS at 1920x1080 on suitable desktop hardware
- Playable low quality mode on integrated graphics
- Configurable render resolution
- Configurable shadow quality
- Configurable vegetation density
- Configurable draw distance
- Configurable post-processing
- Stable memory usage during repeated planet transitions

Implement where appropriate:

- Frustum culling
- Occlusion culling
- Level of detail
- Mesh instancing
- Thin instances
- Terrain chunking
- Texture compression
- KTX2 textures
- Asset streaming
- Asynchronous loading
- Shader precompilation
- Object pooling
- Spatial partitioning
- Resource disposal
- Dynamic resolution scaling

Do not load all planets into memory.

Only load content necessary for the active world and
explicitly preloaded destinations.

Release GPU buffers, textures, materials, event handlers
and physics objects when unloading a planet.

Provide an optional debug overlay showing:

- FPS
- Frame time
- Active rendering backend
- Draw calls
- Triangle count
- Active meshes
- Loaded textures
- Estimated memory usage
- Network latency
- Network throughput
- Server tick time
- Active entities
- Current world identifier
- Player coordinates

Use actual measurements.

Clearly identify metrics that can only be estimated.

---

## 21. PROCEDURAL WORLD GENERATION

Create a reusable deterministic terrain generation system.

Support:

- Heightmaps
- Seeded noise
- Multiple terrain layers
- Biome definitions
- Erosion-like terrain features
- Rocky formations
- Cliffs
- Rivers
- Lakes
- Vegetation distribution
- Procedural decoration
- Hand-authored points of interest

Each planet has a stable world seed.

Use procedural generation for large-scale terrain and
environmental variation.

Use authored layouts for important gameplay locations.

Ensure terrain generation respects:

- Gateway placement
- Building foundations
- Roads
- Player spawn positions
- Mission objectives
- Accessible paths
- Navigation meshes

Prevent vegetation and rocks from spawning inside buildings
or blocking essential mission routes.

Keep generated collision data consistent between clients
and the server.

---

## 22. DEVELOPER TOOLS

Provide a development mode.

Include:

- Free camera
- Teleport to known location
- Planet selection
- Spawn test enemy
- Spawn test item
- Toggle collision visualization
- Toggle navigation visualization
- Inspect entity identifiers
- Inspect gateway state
- Reset puzzle
- Reload content
- Display rendering statistics
- Display network statistics
- Adjustable time of day
- Adjustable weather
- AI state visualization

Development commands must be disabled or properly authorized
in production deployments.

Create content authoring tools for:

- Creating a planet
- Validating a planet
- Creating a weapon
- Creating an enemy
- Creating a quest
- Creating a puzzle
- Registering assets

Prefer simple command-line tools initially.

A browser-based world editor is a future milestone.

---

## 23. DEPLOYMENT

Provide Docker Compose configurations for local development
and self-hosted deployment.

Initial services:

- web-client
- game-server
- postgres
- nginx

Optional later services:

- redis
- world-server
- world-coordinator
- monitoring

Ensure the game server can run without a GPU.

The server is responsible for headless simulation.

All graphical rendering takes place in the browser.

Provide:

- Dockerfiles
- docker-compose.yml
- .env.example
- Database migrations
- Health checks
- Persistent volumes
- Structured logging
- Graceful shutdown
- Development instructions
- Production deployment instructions

Do not commit passwords, tokens or private keys.

Keep deployment suitable for a self-hosted Linux server
running Docker inside a virtual machine or LXC environment.

Avoid mandatory dependencies on proprietary cloud platforms.

---

## 24. AUTOMATED TESTING

Implement automated tests for:

- Gateway address validation
- Gateway state transitions
- Planet loading
- Planet unloading
- Content validation
- Inventory transactions
- Weapon ammunition
- Weapon cooldowns
- Damage calculations
- Player movement validation
- Quest progression
- Puzzle solutions
- World transfers
- Reconnection
- Persistence
- Multiplayer synchronization

Implement browser integration tests where possible.

Test with two independent browser sessions.

Verify that:

- Both players can see each other.
- Movement is replicated.
- Combat is synchronized.
- Shared puzzles update correctly.
- Both players can travel through a gateway.
- Players cannot duplicate inventory items.
- Disconnecting during travel is recoverable.
- Reloading the game preserves progress.

Perform screenshot-based visual inspections when browser
automation and rendering are available.

Do not report WebGPU validation if only a software WebGL
renderer was available.

Clearly distinguish:

- Implemented functionality
- Automatically tested functionality
- Manually verified functionality
- Functionality awaiting verification

---

## 25. DEVELOPMENT ROADMAP

Execute development in the following order.

### PHASE 0 — Project foundation

- Inspect the repository.
- Preserve existing user work.
- Create the project structure.
- Initialize TypeScript and .NET projects.
- Configure dependencies.
- Configure Docker Compose.
- Create architecture documentation.
- Create task tracking files.
- Establish working build and test commands.

### PHASE 1 — First playable environment

- Initialize Babylon.js.
- Detect WebGPU support.
- Implement WebGL fallback.
- Create first-person movement.
- Implement collision detection.
- Create a detailed military gateway chamber.
- Create the first gateway model.
- Add lighting and materials.
- Implement interaction prompts.
- Add basic HUD.
- Add debug overlay.

Acceptance criteria:

The player can launch the game, walk through a believable
3D gateway chamber, inspect the gateway and interact with
a control panel.

### PHASE 2 — Interplanetary travel

- Implement planet definitions.
- Implement content validation.
- Implement the world manager.
- Create the Khepra desert environment.
- Implement gateway addressing.
- Implement gateway activation animations.
- Implement the active gateway shader.
- Implement traversal.
- Implement return travel.
- Implement resource cleanup.

Acceptance criteria:

The player can activate a gateway, physically walk through it,
arrive on another planet, explore the surroundings and safely
return to headquarters.

Repeat this process at least ten times during testing and
inspect memory behavior.

### PHASE 3 — Combat

- Implement visible first-person weapons.
- Implement compact military weapon.
- Implement pistol.
- Implement alien energy lance.
- Implement firing and reloading.
- Implement health and damage.
- Implement hostile soldiers.
- Implement basic wildlife.
- Implement patrol and attack behavior.

Acceptance criteria:

The player can engage hostile enemies, take damage, defeat
enemies and use multiple distinct weapons.

### PHASE 4 — Exploration and puzzles

- Create an expedition camp.
- Create ancient temple structures.
- Implement the scanner.
- Implement the artifact system.
- Implement reusable puzzle components.
- Implement the Forgotten Observatory.
- Implement gateway address discovery.
- Implement the expedition journal.

Acceptance criteria:

The player can discover clues, solve a meaningful puzzle and
unlock a new destination.

### PHASE 5 — Complete first mission

- Implement mission briefing.
- Implement inventory.
- Implement quest objectives.
- Implement The Silent Expedition.
- Implement return rewards.
- Implement persistent progress.
- Improve visual and audio presentation.

Acceptance criteria:

The complete first mission can be played from beginning to end.

### PHASE 6 — Multiplayer foundation

- Enable authoritative server simulation.
- Connect multiple browser clients.
- Synchronize player movement.
- Synchronize combat.
- Synchronize enemies.
- Synchronize puzzles.
- Synchronize gateway transitions.
- Implement persistent characters.
- Implement reconnection.

Multiplayer protocol boundaries and authoritative simulation
interfaces must already have been established during earlier
phases to minimize rewrites.

Acceptance criteria:

At least two independent players can complete the first
expedition together.

### PHASE 7 — Expand the universe

- Implement the planet creation tool.
- Create Verdantia using the content framework.
- Add jungle-specific terrain and vegetation.
- Add new wildlife.
- Add new puzzles.
- Add new mission content.
- Verify that core engine changes are unnecessary.

### PHASE 8 — MMO preparation

- Introduce instance routing.
- Add party management.
- Introduce interest management.
- Add world suspension.
- Add persistent social hubs.
- Perform load testing.
- Measure server resource usage.
- Evaluate distributed world processes.
- Implement observability and monitoring.

---

## 26. DEFINITION OF DONE

A development task is complete only when:

- The implementation exists.
- It compiles.
- Relevant tests pass.
- Existing functionality remains intact.
- Error conditions are handled.
- Resources are correctly disposed.
- Documentation is updated.
- Progress is recorded.
- Remaining limitations are documented.

A visual feature must actually be visible inside the running
game.

An interaction must actually affect gameplay.

A menu button must perform its intended action.

A placeholder is not a completed feature.

A configuration file without a functioning implementation
does not count as a completed subsystem.

---

## 27. AUTONOMOUS WORKFLOW AND CONTEXT MANAGEMENT

This project will span multiple agent sessions.

Maintain persistent project knowledge inside the repository.

Create and maintain:

AGENTS.md

- Project-specific development instructions
- Coding conventions
- Architectural constraints
- Build commands
- Test commands

ROADMAP.md

- Development phases
- Long-term objectives
- Dependencies
- Acceptance criteria

TASKS.md

- Current tasks
- Task identifiers
- Task status
- Priorities
- Dependencies

PROGRESS.md

- Current phase
- Last completed task
- Current working functionality
- Known issues
- Next actionable task
- Latest successful build
- Latest test results

DECISIONS.md

- Significant architectural decisions
- Reasons for those decisions
- Alternatives considered
- Consequences

At the beginning of every new session:

1. Read AGENTS.md.
2. Read PROGRESS.md.
3. Read the relevant part of TASKS.md.
4. Inspect the current Git status.
5. Verify the current implementation.
6. Continue with the next incomplete task.

Keep documentation concise and actionable.

Do not repeatedly reread the entire repository.

Use targeted searches and inspect only relevant files.

Avoid consuming context with generated files, large dependency
trees, full logs or binary data.

When executing commands, summarize long output and preserve
the relevant error messages.

Break large tasks into small independently testable changes.

After completing a coherent milestone:

- Compile the project.
- Run relevant tests.
- Update project documentation.
- Create a local Git commit when the repository permits it.
- Continue with the next task.

Do not push to remote repositories without authorization.

Do not discard existing user changes.

Do not replace working implementations with placeholders.

Do not rewrite unrelated modules.

Do not repeatedly redesign the architecture without an
identified technical reason.

If a dependency causes a problem, investigate and resolve it
before abandoning the feature.

If a feature cannot be verified because the environment lacks
GPU or browser support, continue implementing and testing all
other verifiable functionality.

Record the exact outstanding verification requirement.

Do not stop after producing a plan.

Do not wait for approval between ordinary development tasks.

Continue until the assigned milestone is complete or a genuine
external blocker prevents additional progress.

---

## 28. INITIAL EXECUTION INSTRUCTION

Begin immediately with Phase 0 and Phase 1.

Inspect the repository and available development environment.

Create the project foundation and implement a working,
visually convincing first-person gateway chamber.

Prioritize a playable result as early as possible.

The first development session must aim to produce:

- A functioning browser application
- A working 3D environment
- First-person movement
- Collision detection
- A detailed gateway model
- A gateway control pedestal
- Interaction prompts
- Dynamic lighting
- A visible HUD
- A working development server
- Documented startup instructions
- A successful production build

Once Phase 1 is complete, continue with Phase 2.

The most important early demonstration is the ability to
walk through an activated gateway and emerge on an entirely
different planet.

START IMPLEMENTING NOW.
