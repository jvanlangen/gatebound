# Gatebound — Roadmap

Phases per GAME_DESIGN §25. Status updated as milestones complete.

- [x] **Phase 0 — Project foundation**: repo inspection, Vite+TS+Babylon client scaffold, Vitest, GitHub Pages deploy workflow, docs created.
- [~] **Phase 1 — First playable environment**: gateway chamber geometry, first-person controller, gateway model, interaction prompts, HUD, debug overlay, production build. Remaining: browser-verified play session, richer materials/lighting polish.
- [~] **Phase 2 — Interplanetary travel**: planet definitions (data-driven), content validation, world manager, Khepra desert, gateway addressing (symbol alphabet + address book), activation sequence, portal shader, procedural audio hooks, traversal to Khepra and return (walk-through verified headless), resource cleanup (6 round trips stable). Remaining: address journal UI, travel fade, Khepra points of interest, portal quality pass.
- [ ] **Phase 3 — Combat**: FPV weapons, firing/reload, health/damage, enemy soldiers, wildlife, patrol AI.
- [ ] **Phase 4 — Exploration and puzzles**: camp, temple, scanner, artifacts, puzzle framework, Forgotten Observatory, address discovery, journal.
- [ ] **Phase 5 — Complete first mission**: briefing, inventory, quest objectives, The Silent Expedition, rewards, persistent progress.
- [ ] **Phase 6 — Multiplayer foundation**: authoritative server (.NET + WebSockets), movement/combat sync, gateway transitions, persistent characters.
- [ ] **Phase 7 — Expand the universe**: planet creation tool, Verdantia.
- [ ] **Phase 8 — MMO preparation**: instance routing, parties, load testing, observability.

## Near-term priorities

1. Verify Phase 1 in a real browser (playwright smoke test).
2. Phase 2: Khepra planet content package + world manager + traversal.
3. Server scaffold when Phase 6 approaches (keep protocol boundaries documented now).