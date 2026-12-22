import type { Suite } from './scenarios.ts'

// Independent answer sheets. Rows are the first field, columns the second.
// Every dot is an explicit referral. Missing or invalid data is checked separately.
export function sheet(
  rule: string,
  method: string,
  x: string,
  y: string,
  columns: string[],
  rows: Record<string, string>,
  cells: Record<string, Record<string, number>>,
): Suite {
  return {
    rule,
    method,
    generate(probe) {
      for (const [label, line] of Object.entries(rows)) {
        if (line.length !== columns.length) throw Error(rule + ' の判定表の幅が一致しません。')
        columns.forEach((col, i) => {
          const facts = { [x]: label, [y]: col }
          if (line[i] === '.') probe(facts, 'review')
          else {
            if (!Object.hasOwn(cells, line[i])) throw Error('未知のセル ' + line[i])
            probe(facts, 'calculated', cells[line[i]])
          }
        })
      }
    },
  }
}
const no = { banned: 0 },
  yes = { banned: 1 }
export const travelSuites: Suite[] = [
  sheet(
    'lightphase',
    '施行令第2条の表。直進・横断開始の別と灯火・点滅・矢印、適用外の組合せ',
    'traveler',
    'lamp',
    [
      'red',
      'blinkRed',
      'amber',
      'near',
      'blinkAmber',
      'green',
      'ahead',
      'walkRed',
      'walkBlink',
      'walkGreen',
      'review',
    ],
    {
      car: 'BSBPCPP....',
      cycle: 'BSBPCPP....',
      walk: 'BCB.CP.BBP.',
      crossing: '.......BBP.',
      review: '...........',
    },
    {
      B: { blocked: 1, pause: 0, caution: 0 },
      S: { blocked: 0, pause: 1, caution: 0 },
      C: { blocked: 0, pause: 0, caution: 1 },
      P: { blocked: 0, pause: 0, caution: 0 },
    },
  ),
  {
    rule: 'speedlimit',
    method: '普通乗用車に適用する11通りの指定速度、指定なしの道路別上限、指定不明・適用外の全組合せ',
    generate(probe) {
      const limits = {
        local: 30,
        line: 60,
        divider: 60,
        motor: 60,
        motorway: 100,
        twoWay: 60,
        unknown: null,
        review: null,
      }
      for (const [zone, limit] of Object.entries(limits)) {
        for (const kph of [20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120]) {
          const facts = { zone, posted: 'k' + kph }
          if (zone === 'review') probe(facts, 'review')
          else probe(facts, 'calculated', { kph, posted: 1 })
        }
        probe({ zone, posted: 'review' }, 'review')
        if (limit === null) probe({ zone, posted: 'none' }, 'review')
        else probe({ zone, posted: 'none' }, 'calculated', { kph: limit, posted: 0 })
      }
    },
  },
  sheet(
    'seatbelt',
    '運転者・前後の同乗者の義務と、後退・疾病・健康上の理由・妊娠のみの相違',
    'seat',
    'beltCase',
    ['normal', 'backing', 'ill', 'health', 'pregnancy', 'review'],
    { driver: 'DdddD.', front: 'PPppP.', rear: 'PPppP.', review: '......' },
    {
      D: { required: 1, own: 1 },
      d: { required: 0, own: 1 },
      P: { required: 1, own: 0 },
      p: { required: 0, own: 0 },
    },
  ),
  sheet(
    'drivephone',
    '自動車・原付・自転車と停止時、通常通話・画面注視・緊急通話・保持のみ',
    'moving',
    'phoneUse',
    ['call', 'screen', 'emergency', 'carry', 'review'],
    { car: 'YYNN.', moped: 'YYNN.', cycle: 'YYNN.', stopped: 'NNNN.', review: '.....' },
    { Y: yes, N: no },
  ),
  {
    rule: 'drivealcohol',
    method: '第65条各項の主体と行為の照合、残酒不明時の保留',
    generate(p) {
      for (const [scene, paragraph] of Object.entries({ drive: 1, cycle: 1, lend: 2, serve: 3, ride: 4 }))
        p({ scene }, 'calculated', { paragraph, banned: 1 })
      p({ scene: 'morning' }, 'review')
      p({ scene: 'review' }, 'review')
    },
  },
  sheet(
    'hardbrake',
    '急停止・急減速・通常の減速と危険防止の必要性の全組合せ',
    'decel',
    'necessity',
    ['unavoidable', 'avoidable', 'review'],
    { stop: 'NY.', slow: 'NY.', ordinary: 'NNN', review: '...' },
    { Y: yes, N: no },
  ),
  sheet(
    'sidebyside',
    '第19条の原則と第63条の5の台数・自転車の種類・指定の例外。情報不足を一部含む',
    'formation',
    'permission',
    ['yes', 'no', 'review'],
    { pair: 'NY.', many: 'YYY', different: 'YYY', unknown: '.Y.', review: '...' },
    { Y: yes, N: no },
  ),
]
