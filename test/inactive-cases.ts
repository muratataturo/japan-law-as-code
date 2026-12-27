import type { Facts, Status } from '../src/engine.ts'

// These raw records intentionally keep old answers after a branch changes.
// Pin both outcomes. A fresh Ask session must never collect the stale values.
type Expected = { hidden: string[]; status: Status; values: Facts }
export const unreachableInputs = new Map<string, Expected>([
  ['lanechange-old-purpose', { hidden: ['laneDanger'], status: 'unmet', values: { reason: 'idle' } }],
  [
    'lanechange-old-line',
    { hidden: ['laneLine', 'laneException'], status: 'unmet', values: { reason: 'danger' } },
  ],
  [
    'lanechange-old-exception',
    { hidden: ['laneException'], status: 'calculated', values: { reason: 'clear' } },
  ],
  [
    'turnpath-old-street',
    { hidden: ['turnStreet'], status: 'calculated', values: { approach: 'left', path: 'edge' } },
  ],
  [
    'turnpath-old-arrows',
    { hidden: ['turnArrows'], status: 'calculated', values: { approach: 'right', path: 'exit' } },
  ],
  [
    'turnpath-old-mark',
    { hidden: ['turnStreet'], status: 'calculated', values: { approach: 'marked', path: 'marked' } },
  ],
  ['laneassist-old-sign', { hidden: ['followSign'], status: 'calculated', values: { duty: 'ordinary' } }],
  ['laneassist-old-operation', { hidden: ['followAbrupt'], status: 'calculated', values: { duty: 'none' } }],
])
