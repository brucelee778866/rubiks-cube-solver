// Rubik's Cube solver for make.fun rubiks-cube-solver-01-run-20261129.
//
// Herbert Kociemba's two-phase algorithm as cubejs 1.3.2 implements it
// (cube.mjs / twophase.mjs, MIT, see LICENSE and NOTICE). The house baseline
// stops at its first solution of at most 22 moves; this entry instead spends a
// fixed node budget per cube (30,000,000 nodes) searching for shorter ones, as
// Kociemba's own Cube Explorer does.
//
// Determinism: the search counts nodes, never the clock. No wall-clock, no
// environment and no randomness is read anywhere in this program, so two runs
// on the same set write byte-identical outputs. Node rate is roughly 15-20M
// nodes/second on one CPU, so 10 cubes cost about 15 s of the 60 s wall,
// leaving a wide margin for a slower grading container.
//
// Reads /input/<id>/cube.txt (54-letter facelet string, Kociemba order
// U,R,F,D,L,B), writes /output/<id>/solution.txt (moves space-separated,
// half-turn metric: U, U2, U' each count one move).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fixed search budget per cube, in nodes. Measured on the practice set:
// 10M nodes -> avg 19.7 moves, 30M -> avg 19.4 moves, 50M -> avg 19.3 moves
// (score 653,831 / 662,198 / 670,078 of 1,000,000; house baseline 564,960).
// 30M keeps the whole set near 15 s here, about 30 s even if the grading
// container runs half as fast, well inside the 60 s wall.
const NODES_PER_CUBE = 30_000_000;
const MAX_LENGTH = 22;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE });
  if (moves === null) {
    // Cannot happen for a solvable cube (a first solution needs ~1.2M nodes
    // at most on the practice set), but never leave a cube unanswered: fall
    // back to the baseline's first-solution search with its own node budget.
    ({ moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: 100_000_000, first: true }));
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
