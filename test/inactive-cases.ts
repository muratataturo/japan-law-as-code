import type { Facts, Status } from '../src/engine.ts'

// These raw records intentionally keep old answers after a branch changes.
// Pin both outcomes. A fresh Ask session must never collect the stale values.
type Expected = { hidden: string[]; status: Status; values: Facts }
export const unreachableInputs = new Map<string, Expected>([
  [
    'speedfine-stale-over',
    {
      hidden: ['paceLimit'],
      status: 'calculated',
      values: { excess: 20, streetYen: 15000, streetPoints: 2 },
    },
  ],
  [
    'speedfine-stale-pair',
    { hidden: ['paceOver'], status: 'calculated', values: { excess: 20, streetYen: 15000, streetPoints: 2 } },
  ],
  ['speedfine-stale-zero', { hidden: ['paceRoad', 'paceCar'], status: 'unmet', values: { excess: 0 } }],
  ['speedfine-stale-list', { hidden: ['paceOver'], status: 'calculated', values: { streetFrom: 30 } }],
  ['speedfine-stale-aged', { hidden: ['paceCar'], status: 'review', values: {} }],
  ['speedfine-stale-road', { hidden: ['paceCar'], status: 'review', values: {} }],
  ['speedfine-stale-mode', { hidden: ['paceOver'], status: 'review', values: {} }],
  ['highgap-old-road', { hidden: ['gapSurface'], status: 'review', values: {} }],
  ['highgap-old-speed', { hidden: ['gapTyres'], status: 'review', values: {} }],
  ['highgap-old-tyre', { hidden: ['gapTyres'], status: 'review', values: {} }],
  ['tramstop-old-zone', { hidden: ['tramZone'], status: 'review', values: {} }],
  ['tramstop-old-people', { hidden: ['tramPeople'], status: 'calculated', values: { action: 'slow' } }],
  ['tramstop-old-gap', { hidden: ['tramGap'], status: 'calculated', values: { action: 'stop' } }],
  ['busstart-old-signal', { hidden: ['busSignal'], status: 'review', values: {} }],
  ['busstart-old-brake', { hidden: ['busAbrupt'], status: 'calculated', values: { departure: 'signal' } }],
  ['passcut-old-state', { hidden: ['queueState'], status: 'review', values: {} }],
  ['passcut-old-move', { hidden: ['queueMove'], status: 'review', values: {} }],
  ['passgain-old-slower', { hidden: ['rearSlower'], status: 'unmet', values: { banAccel: 1 } }],
  ['yieldpass-old-room', { hidden: ['yieldRoom'], status: 'calculated', values: { yield: 'bands' } }],
  ['yieldpass-old-max', { hidden: ['rearMaximum'], status: 'calculated', values: { yield: 'room' } }],
  ['yieldpass-old-slower', { hidden: ['rearSlower'], status: 'calculated', values: { yield: 'left' } }],
  ['passzone-old-target', { hidden: ['passTarget'], status: 'review', values: {} }],
  ['passzone-old-small', { hidden: ['passDistance'], status: 'calculated', values: { zone: 'small' } }],
  ['passzone-old-distance', { hidden: ['passDistance'], status: 'unmet', values: { zone: 'tunnel' } }],
  ['passzone-old-rail', { hidden: ['passPriority'], status: 'unmet', values: { zone: 'rail' } }],
  ['passzone-old-priority', { hidden: ['passPriority'], status: 'calculated', values: { zone: 'far' } }],
  ['passzone-old-bands', { hidden: ['tunnelBands'], status: 'unmet', values: { zone: 'junction' } }],
  ['passcentre-old-width', { hidden: ['leftWidth'], status: 'unmet', values: { centre: 'mark' } }],
  ['passcentre-old-view', { hidden: ['passView'], status: 'unmet', values: { centre: 'width' } }],
  ['passcentre-old-risk', { hidden: ['passConflict'], status: 'unmet', values: { centre: 'view' } }],
  ['passkeep-old-start', { hidden: ['bandAction'], status: 'review', values: {} }],
  ['passkeep-old-slow', { hidden: ['slowBlock'], status: 'calculated', values: { band: 'next' } }],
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
