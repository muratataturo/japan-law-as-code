import type { Facts } from '../src/engine.ts'
import type { Suite } from './scenarios.ts'

// Rows follow the NPA comparison chart and its two transitional notes.
// Columns correspond to no extra licence, motorcycle, trailer, and both.
const categoryTable: Record<string, string[]> = {
  car: ['B', 'AB', 'BE', 'ABE'],
  medium: ['BCD', 'ABCD', 'BCDE', 'ABCDE'],
  eight: ['B', 'AB', 'BE', 'ABE'],
  five: ['B', 'AB', 'BE', 'ABE'],
}
const extras = ['none', 'bike', 'tow', 'both']
const source = 'checks/international.ts'
const provided = (values: Record<string, string | undefined>): Facts =>
  Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined)) as Facts
const issuing: Suite = {
  rule: 'idpissue',
  source,
  method: '警察庁の対比表と経過措置から行列を作り、停止・失効・追加免許・未回答を含む全組合せを検査',
  generate(p) {
    for (const c of [undefined, 'excluded', 'special', 'other', 'bike', ...Object.keys(categoryTable)])
      for (const s of [undefined, 'valid', 'soon', 'lost', 'stopped', 'review'])
        for (const a of [undefined, 'review', ...extras]) {
          const f = provided({ domesticClass: c, domesticState: s, alsoDrive: a })
          if (['special', 'excluded'].includes(c ?? '') || ['stopped', 'lost'].includes(s ?? ''))
            p(f, 'unmet', { covers: 0 })
          else if (c === 'other' || s === 'review') p(f, 'review')
          else if (!c || !s) p(f, 'missing')
          else if (c === 'bike') p(f, 'met', { category: 'A' })
          else if (!a) p(f, 'missing')
          else if (a === 'review') p(f, 'review')
          else p(f, 'met', { category: categoryTable[c][extras.indexOf(a)] })
        }
  },
}
const duties: Suite = {
  rule: 'idpreturn',
  source,
  method:
    '事由、発生時の所在、停止期間内の帰国有無を未回答も含めて列挙。返納・提出・返還の請求と各起点の対応表で照合',
  generate(p) {
    const domestic: Record<string, [string, string]> = {
      expiry: ['return', '満了時'],
      lapse: ['return', '失効時'],
      stop: ['submit', '停止時'],
    }
    for (const e of [undefined, 'claim', 'other', 'expiry', 'lapse', 'stop'])
      for (const l of [undefined, 'japan', 'abroad', 'unknown'])
        for (const b of [undefined, 'yes', 'no', 'unknown']) {
          const f = provided({ permitEvent: e, atEvent: l, backDuring: b })
          if (!e) p(f, 'missing')
          else if (e === 'claim') p(f, 'calculated', { action: 'claim' })
          else if (e === 'other' || l === 'unknown') p(f, 'review')
          else if (!l) p(f, 'missing')
          else if (l === 'japan') {
            const [action, start] = domestic[e]
            p(f, 'calculated', { action, start })
          } else if (e !== 'stop') p(f, 'calculated', { action: 'return', start: '帰国時' })
          else if (b === 'yes') p(f, 'calculated', { action: 'submit', start: '停止中の帰国時' })
          else p(f, b ? 'review' : 'missing')
        }
  },
}
const images: Suite = {
  rule: 'idpphoto',
  source,
  method:
    '縦横各1〜500mmの全対を走査。境界・未回答・撮影時期・正面と背景・裏面の記入の組合せは不適合条件を優先して照合',
  generate(p) {
    const ok = { photoPeriod: 'recent', photoFace: 'ok', photoBack: 'written' }
    for (let h = 1; h <= 500; h++)
      for (let w = 1; w <= 500; w++) {
        const f = { ...ok, photoHeight: h, photoWidth: w }
        if (h === 45 && w === 35) p(f, 'met', { photos: 1 })
        else p(f, 'unmet', { covers: 0 })
      }
    for (const photoPeriod of [undefined, 'recent', 'old', 'unknown'])
      for (const photoFace of [undefined, 'ok', 'no', 'check'])
        for (const photoBack of [undefined, 'written', 'empty', 'unknown'])
          for (const h of [undefined, 44, 45, 46])
            for (const w of [undefined, 34, 35, 36]) {
              const f = provided({ photoPeriod, photoFace, photoBack })
              if (h) f.photoHeight = h
              if (w) f.photoWidth = w
              const answers = Object.values(f)
              if ([44, 46, 34, 36, 'old', 'no', 'empty'].some((v) => answers.includes(v)))
                p(f, 'unmet', { covers: 0 })
              else if (answers.includes('unknown') || answers.includes('check')) p(f, 'review')
              else if (answers.length !== 5) p(f, 'missing')
            }
  },
}
export const internationalSuites = [issuing, duties, images]
