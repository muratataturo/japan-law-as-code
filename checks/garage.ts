import type { Probe, Suite } from './scenarios.ts'
const standard = { applicability: 'standard' }
function location(p: Probe) {
  const keys = ['offroad', 'access', 'whole', 'right']
  for (const metres of [
    0,
    1,
    25,
    100,
    800,
    1500,
    1999,
    2000,
    2001,
    2080,
    3000,
    3000000,
    -1,
    3000001,
    1.5,
    '2000',
    '2km',
    '',
  ]) {
    for (let code = 0; code < 256; code++) {
      const choices = keys.map((_, i) => ['yes', 'no', 'unknown', ''][(code >> (2 * i)) & 3])
      const input = { ...standard, metres, ...Object.fromEntries(keys.map((k, i) => [k, choices[i]])) }
      if (
        metres !== '' &&
        (typeof metres !== 'number' || !Number.isInteger(metres) || metres < 0 || metres > 3000000)
      )
        p(input, 'invalid')
      else if (choices.includes('unknown')) p(input, 'review')
      else if (metres === '' || choices.includes('')) p(input, 'missing')
      else {
        const close = Number(metres) < 2001
        const ok = code === 0 && close
        p(input, ok ? 'met' : 'unmet', { limit: 2000, distanceOk: +close, fits: +ok })
      }
    }
  }
  for (const k of keys) p({ [k]: 'other' }, 'invalid')
  p({ applicability: 'review' }, 'review')
  p({ applicability: 'review', metres: -1 }, 'invalid')
  p({}, 'missing')
}
// A proof is not the same act as a notice. A period is attached only to
// changing the location of a garage, not to beginning to use a light car.
function filing(p: Probe, light: boolean) {
  const cases = light ? ['start', 'changed', 'inward'] : ['new', 'base', 'transfer', 'parking', 'same']
  for (const applicability of ['standard', 'review', '', 'foreign'])
    for (const zone of ['inside', 'outside', 'unknown', '', 'city'])
      for (const event of [...cases, 'review', '', 'other']) {
        const facts = { applicability, event, zone }
        if (applicability === 'foreign' || zone === 'city' || event === 'other') p(facts, 'invalid')
        else if (applicability === 'review' || zone === 'unknown' || event === 'review') p(facts, 'review')
        else if (!applicability || !zone || !event) p(facts, 'missing')
        else if (zone === 'outside' && event === 'inward') p(facts, 'review')
        else if (zone === 'outside' || event === 'same') p(facts, 'unmet', { certificate: 0, notice: 0 })
        else if (['new', 'base', 'transfer'].includes(event)) p(facts, 'met', { certificate: 1, notice: 0 })
        else if (event === 'start') p(facts, 'met', { certificate: 0, notice: 1 })
        else p(facts, 'met', { certificate: 0, notice: 1, days: 15 })
      }
  p({}, 'missing')
  p({ event: light ? 'new' : 'start' }, 'invalid')
}
export const garageSuites: Suite[] = [
  {
    rule: 'garagefit',
    method: '距離18種と4条件の肯定・否定・不明・空欄を総当たりし、2,000mの前後と入力異常を照合。',
    generate: location,
  },
  {
    rule: 'garageproof',
    method:
      '登録車の手続区分に本拠の適用地域と適用範囲を掛け合わせ、証明・届出・不要・個別確認の分岐を検査。',
    generate: (p) => filing(p, false),
  },
  {
    rule: 'garagekei',
    method: '軽自動車の新規運行、既届出の変更、適用地域への転入を分け、15日を表示する条件を検査。',
    generate: (p) => filing(p, true),
  },
]
