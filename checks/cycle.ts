import type { Suite } from './scenarios.ts'

import { sheet } from './travel.ts'

const yes = { required: 1 },
  no = { required: 0 }
export const cycleSuites: Suite[] = [
  {
    rule: 'cyclefit',
    method: '寸法を長さ190cm・幅60cmの内側と外側に分け、構造・けん引と組み合わせる。端数は無効。',
    generate(check) {
      const inside = Array.from({ length: 190 }, (_, i) => i + 1)
      const ordinaryWidths = Array.from({ length: 60 }, (_, i) => i + 1)
      for (const longCm of [...inside, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 9999]) {
        for (const wideCm of [...ordinaryWidths, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 9999]) {
          const ok = inside.includes(longCm) && ordinaryWidths.includes(wideCm)
          for (const structure of ['standard', 'body', 'tow', 'review']) {
            const facts = { longCm, wideCm, structure }
            if (ok && structure === 'review') check(facts, 'review')
            else check(facts, 'calculated', { ordinary: Number(ok && structure === 'standard') })
          }
        }
      }
    },
  },
  sheet(
    'cyclebrake',
    '前後輪と規定の停止性能を別に確認。どちらか不適合で基準から外れる。',
    'braking',
    'performance',
    ['within', 'far', 'uneven', 'review'],
    { both: 'YNN.', front: 'NNNN', rear: 'NNNN', none: 'NNNN', review: '.NN.' },
    { Y: { meets: 1 }, N: { meets: 0 } },
  ),
  sheet(
    'cyclelamp',
    '夜間のトンネル照明の例外と、昼間の視界50m以下の暗い場所。',
    'phase',
    'sight',
    ['open', 'poor', 'lit', 'tunnel', 'review'],
    { night: 'YYNY.', day: 'NYNN.', review: '.YN..' },
    { Y: yes, N: no },
  ),
  sheet(
    'cyclerear',
    '夜間等で尾灯を点灯しない場合だけ反射光の色と性能を確認。',
    'rearUse',
    'reflector',
    ['red', 'orange', 'other', 'weak', 'absent', 'review'],
    { on: 'EEEEEE', off: 'YYNNN.', day: 'EEEEEE', review: '......' },
    { E: { required: 0, banned: 0 }, Y: { required: 1, banned: 0 }, N: { required: 1, banned: 1 } },
  ),
  sheet(
    'cyclepath',
    '自転車道と普通自転車専用通行帯を分離。横断・やむを得ない場合を除く。',
    'way',
    'reason',
    ['normal', 'cross', 'necessary', 'review'],
    { path: 'YNN.', none: 'NNNN', lane: 'NNNN', review: '....' },
    { Y: yes, N: no },
  ),
  sheet(
    'cyclecross',
    '横断帯の経路と歩行者・車両等の通行を妨げるおそれを独立に判定。',
    'band',
    'interference',
    ['pedestrian', 'vehicle', 'clear', 'review'],
    { near: 'AAB.', junction: 'AAB.', zebra: 'CCD.', review: '....' },
    {
      A: { designated: 1, blocked: 1 },
      B: { designated: 1, blocked: 0 },
      C: { designated: 0, blocked: 1 },
      D: { designated: 0, blocked: 0 },
    },
  ),
  sheet(
    'cycleturn',
    '横断帯の義務を優先。なければ左折と二段階右折を区別し、信号を確認。',
    'direction',
    'corner',
    ['open', 'signal', 'band', 'review'],
    { right: 'RSB.', left: 'LLB.', review: '....' },
    {
      R: { band: 0, twoStage: 1, signalAgain: 0 },
      S: { band: 0, twoStage: 1, signalAgain: 1 },
      B: { band: 1, twoStage: 0, signalAgain: 0 },
      L: { band: 0, twoStage: 0, signalAgain: 0 },
    },
  ),
]
