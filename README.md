# Rubik's Cube solver — make.fun rubiks-cube-solver-01-run-20261129

Kociemba two-phase solver (cubejs 1.3.2, MIT — see `LICENSE`/`NOTICE`)
run with a fixed node budget per cube (30,000,000 nodes) so it keeps
searching after its first ≤22-move solution for shorter ones, instead of
stopping there like the house baseline.

- `main.ts` — entry point (Node 22, no dependencies, no network).
  Reads `/input/<id>/cube.txt`, writes `/output/<id>/solution.txt`.
- `cube.mjs`, `twophase.mjs` — the solver, unchanged from the kit's
  house baseline except it is driven with a node budget here.
- Deterministic: the search counts nodes, never the clock, so two runs on
  the same set write byte-identical outputs.
- Practice set (kit): average 19.4 moves, score ≈ 662,198 / 1,000,000
  (house baseline ≈ 564,960), ~15 s of the 60 s wall.
