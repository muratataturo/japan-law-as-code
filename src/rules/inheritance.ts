import { choice, integer, result, review, rule, scope } from '../engine.ts'
import type { StepFn } from '../engine.ts'

export const inheritanceReading = {
  title: '国税庁 No.4132｜相続人の範囲と法定相続分',
  url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4132.htm',
}
export const familyFields = {
  spouse: choice('法律上の配偶者', { yes: 'いる', no: 'いない' }),
  children: integer('相続する子', '人', 0, 100, '先に亡くなった子は含めません。'),
  grandchildren: integer(
    '亡くなった子1人を代襲する孫',
    '人',
    0,
    100,
    '代襲する孫がいなければ0人。複数の系統は個別確認です。',
  ),
  ancestors: integer('最も親等が近い直系尊属', '人', 0, 100, '父母がいる場合は、祖父母を数えません。'),
  full: integer('父母の双方が同じ兄弟姉妹', '人', 0, 100),
  half: integer('父母の一方のみが同じ兄弟姉妹', '人', 0, 100),
}
type Family = {
  spouse: string
  children: number
  grandchildren: number
  ancestors: number
  full: number
  half: number
}
export type Portion = { key: keyof Family; label: string; count: number; num: number; den: number }
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}
export function fraction(num: number, den: number) {
  const divisor = gcd(num, den)
  return den === divisor ? String(num / divisor) : num / divisor + '/' + den / divisor
}
// Each entry stores the exact share of one person. A deceased child's branch is divided once more.
export function allocate(f: Family, step: StepFn) {
  const spouse = f.spouse === 'yes'
  const branches = f.children + Number(f.grandchildren > 0)
  const siblings = f.full * 2 + f.half
  const portions: Portion[] = []
  const add = (key: keyof Family, label: string, count: number, num: number, den: number) => {
    if (count) portions.push({ key, label, count, num, den })
  }
  step(
    '相続する人の順位',
    branches
      ? '子の系統が第1順位です。'
      : f.ancestors
        ? '最も親等が近い直系尊属が第2順位です。'
        : siblings
          ? '兄弟姉妹が第3順位です。'
          : '配偶者以外に入力された相続人はいません。',
    'civil.887.1',
    'civil.889.1',
  )
  const denominator = branches ? 2 : f.ancestors ? 3 : siblings ? 4 : 1
  if (spouse) {
    add('spouse', '配偶者', 1, denominator === 1 ? 1 : denominator - 1, denominator)
    step(
      '配偶者の取り分',
      '配偶者は同順位で相続し、取り分は' + fraction(portions[0].num, denominator) + 'です。',
      'civil.890.1',
      'civil.900.1',
    )
  }
  const rest = spouse ? denominator : 1
  if (branches) {
    add('children', '子', f.children, 1, rest * branches)
    add('grandchildren', '孫', f.grandchildren, 1, rest * branches * f.grandchildren)
    if (f.grandchildren)
      step(
        '代襲相続',
        '亡くなった子1人の取り分を、代襲する孫' + f.grandchildren + '人で分けます。',
        'civil.887.2',
        'civil.901.1',
      )
  } else if (f.ancestors) add('ancestors', '直系尊属', f.ancestors, 1, rest * f.ancestors)
  else if (siblings) {
    add('full', '両親が同じ兄弟姉妹', f.full, 2, rest * siblings)
    add('half', '片親が同じ兄弟姉妹', f.half, 1, rest * siblings)
    if (f.half && f.full)
      step('兄弟姉妹の配分', '両親が同じとき2、片親が同じとき1の比率で分けます。', 'civil.900.1')
  }
  return portions
}
export function shareSummary(portions: Portion[]) {
  return portions
    .map((p) => p.label + (p.count > 1 ? '（各人）' : '') + ' ' + fraction(p.num, p.den))
    .join('、')
}
export const inheritance = rule({
  id: 'inheritance',
  area: '相続',
  name: '法定相続分',
  question: '配偶者、子、親、兄弟姉妹の取り分は？',
  primary: 'civil.900.1',
  scope:
    '単純な家族構成と、先に亡くなった子1人を孫が代襲する場合を扱います。遺言・協議、特別受益、寄与分、債務、実際の分割額は扱いません。',
  reading: [inheritanceReading],
  fields: {
    ...familyFields,
    applicability: scope(
      '相続関係',
      '記載の範囲で確定・放棄等なし',
      '相続放棄・複数の代襲・欠格・不明点等がある',
    ),
  },
  run(f, step) {
    if (f.applicability === 'review') {
      step(
        '相続人の確定',
        '放棄や欠格、代襲の系統を整理する必要があります。',
        'civil.939.1',
        'civil.887.2',
        'civil.887.3',
        'civil.889.2',
      )
      return review(
        '放棄は初めから相続人でなかったものと扱います。放棄者の子が当然に代襲するわけではありません。',
      )
    }
    const portions = allocate(f, step)
    if (!portions.length)
      return review('相続人の存在が確認できません。相続人不存在の場合の手続は対象外です。')
    const summary = shareSummary(portions)
    step('1人あたりの法定相続分', summary, 'civil.900.1')
    return result(
      'calculated',
      summary,
      '各人の割合です。遺産分割の具体的な合意内容を決めるものではありません。',
      Object.fromEntries(portions.map((p) => [p.key, fraction(p.num, p.den)])),
    )
  },
})
