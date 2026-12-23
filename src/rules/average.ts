import {
  choice,
  integer,
  date,
  scope,
  conditionalRule,
  rule,
  result,
  invalid,
  review,
  type StepFn,
  type Outcome,
} from '../engine.ts'
import { dayAfter, displayDate, civilRange } from './dates.ts'
import { noticeDays } from './labor.ts'

export const averageSources = {
  examples: {
    title: '神奈川労働局　平均賃金と休業手当・解雇予告手当の計算例',
    url: 'https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/hourei_seido_tetsuzuki/saiteichingin_chinginseido/heikinchi.html',
  },
  period: {
    title: '千葉労働局　平均賃金の計算方法',
    url: 'https://jsite.mhlw.go.jp/chiba-roudoukyoku/content/contents/heikinchingin.pdf#page=1',
  },
  emergency: {
    title: '兵庫労働局　賃金の非常時払',
    url: 'https://jsite.mhlw.go.jp/hyogo-roudoukyoku/hourei_seido_tetsuzuki/roudoukijun_keiyaku/_79870/chingin.html',
  },
} as const
const area = '労働'
const g = averageSources
const base = 'labor.12.1',
  cutoff = 'labor.12.2',
  skip = 'labor.12.3',
  temporary = 'labor.12.4'
const off = 'labor.26.1',
  fire = 'labor.20.1',
  credit = 'labor.20.2'
const advance = 'labor.25.1',
  family = 'workrules.9.1'
const uncertain = '分からない・その他'
const special =
  '雇入れから3か月未満なら雇入れ後の期間を使います。日雇いや通常の方法で計算できない場合は別の扱いです。'
const excluded =
  '業務上の傷病による療養休業、法定の産前産後休業、会社側の責任による休業、法定の育児・介護休業、試用期間は、日数とその間の賃金をともに除きます。'
const checked =
  '通常の算定期間と除外項目を確認した、税・保険料を引く前の賃金で計算します。端数処理に特約がある場合、日雇い、特殊な賃金制度、算定期間の全てが除外される場合などは対象外です。'
const amount = (n: number) => n.toLocaleString('ja-JP') + '円'
export function salaryText(sen: number) {
  return amount(Math.floor(sen / 100)) + (sen % 100 ? String(sen % 100).padStart(2, '0') + '銭' : '')
}
const localDate = (year: number, month: number, d: number) =>
  new Date(Date.UTC(year, month - 1, d)).toISOString().slice(0, 10)
const avgspan = conditionalRule({
  id: 'avgspan',
  area,
  primary: base,
  name: '平均賃金を計算する3か月間',
  question: 'どの締め日から、何日分の給与を使う？',
  scope:
    '雇入れ前の日を含まず、除外期間のない通常の3か月を扱います。締め日は月末、毎月同じ1〜28日、または締め日なしに対応します。支給日とは別です。',
  reading: [g.period, g.examples],
  fields: {
    event: date('計算の基準になる日', '解雇予告手当なら解雇の通告日、休業手当なら休業の初日です。'),
    closing: choice(
      '賃金の締め日',
      { end: '毎月末日', fixed: '毎月同じ日（1〜28日）', none: '締め日なし', other: uncertain },
      '給料が振り込まれる日とは限りません。',
    ),
    cutDay: integer('毎月の締め日', '日', 1, 28),
    history: choice(
      '3か月の勤務状況',
      {
        full: '雇入れ後の期間だけで、除く期間はない',
        short: '入社3か月未満・対象期間の途中で入社',
        skip: '試用・育休など除外期間がある',
        other: uncertain,
      },
      excluded,
    ),
  },
  inactive: (f) => (f.closing === 'fixed' ? [] : ['cutDay']),
  inputRefs: () => [base, cutoff, skip, 'labor.12.6'],
  run({ event, closing, cutDay, history }, step) {
    if (!event || !civilRange(event)) return invalid('基準日は1800〜2200年で入力してください。', 'event')
    step('計算の基準日', displayDate(event) + '自体は含めず、直前からさかのぼります。', base, cutoff)
    if (history !== 'full') {
      step(
        '算定対象の例外',
        history === 'skip' ? excluded : special,
        skip,
        'labor.12.6',
        'labor.12.7',
        'labor.12.8',
      )
      return review(
        (history === 'skip' ? excluded : special) + ' 雇入日・休業期間・締め日を賃金台帳で照合してください。',
      )
    }
    if (!closing || closing === 'other')
      return review(
        '月に複数回の締め日、29日・30日締めなどは個別に直前の締め日と3か月の範囲を確認してください。',
      )
    const [y, m, d] = event.split('-').map(Number)
    let start: string, through: string
    if (closing === 'none') {
      through = dayAfter(event, -1)
      start = localDate(y, m - 3, d)
      if (Number(start.slice(-2)) !== d)
        return review('3か月前に同じ日付がありません。締め日のない場合の月末の扱いを個別に確認してください。')
      step('締め日なし', '発生日の前日までの暦の3か月を使います。', base, 'civil.143.1')
    } else {
      if (closing === 'fixed' && cutDay === undefined) return review('締め日の確認が必要です。')
      const c = closing === 'end' ? 0 : cutDay!
      const month = m - (d <= c ? 1 : 0)
      through = localDate(y, month, c)
      start = dayAfter(localDate(y, month - 3, c))
      step(
        '直前の締め日',
        displayDate(through) + 'まで。発生日が締め日と重なっても、その前の締め日で区切ります。',
        base,
        cutoff,
        'civil.140.1',
        'civil.143.1',
      )
    }
    const spanDays = (Date.parse(through) - Date.parse(start)) / 86400000 + 1
    step(
      '暦日を数える',
      displayDate(start) + 'から' + displayDate(through) + 'まで、休日も含めて' + spanDays + '日間です。',
      base,
      skip,
    )
    return result(
      'calculated',
      spanDays + '日間の賃金を使います',
      displayDate(start) +
        ' 〜 ' +
        displayDate(through) +
        '。この期間に対応する賃金の総額を確認してください。',
      { start, through, spanDays },
    )
  },
})

const wageitem = rule({
  id: 'wageitem',
  area,
  primary: base,
  name: '平均賃金に含めるもの',
  question: '賞与や通勤手当、休業期間を平均賃金に含める？',
  reading: [g.period, g.examples],
  scope:
    '労基法上の賃金であること、対象期間への帰属、除外期間との重複を確認した1項目を扱います。名称だけで実費弁償や臨時の賃金に当たるかは決めません。',
  fields: {
    item: choice(
      '確認したい賃金や期間',
      {
        monthly: '基本給・残業代など通常の賃金',
        commute: '月ごとの通勤手当（賃金）',
        quarter: '定期的に3か月ごとに算定・支給する賃金',
        bonus: '3か月を超える期間ごとに支給する賃金',
        temporary: '臨時に支払われた賃金',
        injury: '業務上の傷病の療養休業',
        maternity: '法定の産前産後休業',
        employer: '使用者の責めに帰すべき休業',
        care: '法定の育児・介護休業',
        trial: '試用期間',
        kind: '現物支給',
        other: uncertain,
      },
      '賞与は支給間隔と実態を確認します。期間を選んだときは日数と賃金を併せて扱います。',
    ),
  },
  inputRefs: () => [base, skip, temporary, 'labor.11.1'],
  run({ item }, step) {
    if (item === 'kind' || item === 'other') {
      step(
        '賃金に当たるか',
        '支払いの実態、現物給付の範囲・評価などの確認が必要です。',
        'labor.11.1',
        temporary,
        'labor.12.5',
      )
      return review(
        '賃金規程・給与明細を確認してください。私傷病や欠勤の日を一律に除外することもできません。',
      )
    }
    if (['injury', 'maternity', 'employer', 'care', 'trial'].includes(item)) {
      step('除外する期間', excluded, skip)
      return result(
        'calculated',
        '日数とその間の賃金を除きます',
        '全期間が除外される場合は通常の方法で計算できません。',
        { include: 0, subtractDays: 1 },
      )
    }
    const omit = item === 'bonus' || item === 'temporary'
    step(
      '賃金の範囲',
      '労働の対価から、臨時に支払われる賃金や3か月を超える期間ごとの賃金などを除きます。',
      'labor.11.1',
      base,
      temporary,
    )
    return result(
      'calculated',
      omit ? '賃金総額から除きます' : '賃金総額に含めます',
      (item === 'quarter' ? 'ちょうど3か月ごとなら「3か月を超える」には該当しません。' : '') +
        'この項目だけでは暦日数は減りません。',
      { include: omit ? 0 : 1, subtractDays: 0 },
    )
  },
})

const types = {
  fixed: '月給・週給など固定部分のみ',
  variable: '時給・日給・出来高給のみ',
  mixed: '両方ある（例・時給と月額の通勤手当）',
  unclear: '内訳が分からない',
} as const
const payFields = {
  payKind: choice(
    '賃金の決め方',
    types,
    '固定部分と日数・時間・出来高に応じた部分の分け方を、賃金規程と照合してください。',
  ),
  check: scope(
    '期間・賃金の確認',
    '対象期間と除く日数・賃金を確認済み',
    '入社直後・日雇い・除く項目などを確認したい',
  ),
  spanDays: integer(
    '対象期間の暦日数',
    '日',
    1,
    92,
    '原則は直前3か月の休日込みの日数です。法定の除外期間を差し引いてください。',
  ),
  fixedPay: integer(
    '固定部分の総額',
    '円',
    1,
    100000000,
    '対象期間全体の月給などの合計です。1か月分や手取り額ではありません。',
  ),
  earnedPay: integer(
    '日給・時給・出来高部分の総額',
    '円',
    1,
    100000000,
    '対象期間のこの部分の総支給額です。時給の単価は入れません。',
  ),
  workDays: integer(
    '実際に働いた日数',
    '日',
    1,
    92,
    '対象期間に実際に労働した日数です。時間数・暦日数とは別です。',
  ),
}
const payoutFields = {
  ...payFields,
  payKind: choice(
    '平均賃金は分かっていますか？',
    {
      known: '確定済み（整数円）',
      fraction: '確定済み（銭まで）',
      ...types,
    },
    '未計算なら賃金の決め方を選んでください。普段の日給・時給と労基法上の平均賃金は異なります。',
  ),
  dailyYen: integer('確定した1日の平均賃金（円部分）', '円', 1, 100000000, '9,173円80銭なら「9173」です。'),
  dailySen: integer('同じ平均賃金の銭部分', '銭', 0, 99, '9,173円80銭なら「80」です。1円は100銭です。'),
}
type Pay = Readonly<
  Partial<{
    payKind: keyof typeof payoutFields.payKind.choices
    check: 'standard' | 'review'
    spanDays: number
    fixedPay: number
    earnedPay: number
    workDays: number
    dailyYen: number
    dailySen: number
  }>
>
const partKeys = ['spanDays', 'fixedPay', 'earnedPay', 'workDays'] as const
const known = (f: Pay) => f.payKind === 'known' || f.payKind === 'fraction'
function skipParts(f: Pay): (keyof typeof payFields)[] {
  if (f.payKind === 'unclear' || known(f)) return ['check', ...partKeys]
  if (f.check === 'review') return [...partKeys]
  if (f.payKind === 'fixed') return ['earnedPay', 'workDays']
  return f.payKind === 'variable' ? ['fixedPay'] : []
}
function skipMoney(f: Pay, all: boolean): (keyof typeof payoutFields)[] {
  if (all) return Object.keys(payoutFields) as (keyof typeof payoutFields)[]
  const omit: (keyof typeof payoutFields)[] = skipParts(f)
  if (!known(f)) omit.push('dailyYen')
  if (f.payKind !== 'fraction') omit.push('dailySen')
  return omit
}
type Money = { averageSen: number; ordinarySen?: number; minimumSen?: number }
function money(f: Pay, step: StepFn): Outcome | Money {
  if (known(f)) {
    if (f.dailyYen === undefined || (f.payKind === 'fraction' && f.dailySen === undefined))
      return review('平均賃金を銭まで確認してください。')
    const averageSen = f.dailyYen * 100 + (f.payKind === 'fraction' ? f.dailySen! : 0)
    step('確定した平均賃金', salaryText(averageSen) + 'を1日分として使います。', base)
    return { averageSen }
  }
  if (!f.payKind || f.payKind === 'unclear' || f.check !== 'standard') {
    step('平均賃金の前提', excluded, base, skip, temporary, 'labor.12.6', 'labor.12.7', 'labor.12.8')
    return review(special + ' 月給部分と日給・時給等の内訳、除外日数と対応する賃金を確認してください。')
  }
  const span = f.spanDays
  const fixed = f.payKind === 'variable' ? 0 : f.fixedPay
  const variable = f.payKind === 'fixed' ? 0 : f.earnedPay
  if (!span || fixed === undefined || variable === undefined)
    return review('対象期間と賃金内訳を確認してください。')
  if (variable && f.workDays !== undefined && f.workDays > span)
    return invalid('実際に働いた日数は対象期間の暦日数以下です。', 'workDays', 'spanDays')
  const ordinarySen = Math.floor(((fixed + variable) * 100) / span)
  step(
    '原則の1日分',
    amount(fixed + variable) +
      ' ÷ ' +
      span +
      '暦日 → ' +
      salaryText(ordinarySen) +
      '。銭未満を切り捨てます。',
    base,
    skip,
    temporary,
  )
  if (!variable) return { ordinarySen, averageSen: ordinarySen }
  const work = f.workDays
  if (!work) return review('対象期間の実労働日数を確認してください。')
  // Both terms are kept rational until their sum. Bounds keep products below 2^53.
  const minimumSen = Math.floor((fixed * 100 * work + variable * 60 * span) / (span * work))
  step(
    '最低保障額',
    (fixed ? amount(fixed) + ' ÷ ' + span + '暦日 ＋ ' : '') +
      amount(variable) +
      ' ÷ ' +
      work +
      '労働日 × 60％ → ' +
      salaryText(minimumSen) +
      '。合計の銭未満を切り捨てます。',
    base,
  )
  const averageSen = Math.max(ordinarySen, minimumSen)
  step(
    '高い方を採用',
    (minimumSen > ordinarySen ? '最低保障額' : minimumSen === ordinarySen ? '両方とも同額' : '原則額') +
      'で、1日あたり' +
      salaryText(averageSen) +
      'です。',
    base,
  )
  return { averageSen, ordinarySen, minimumSen }
}
const avgwage = conditionalRule({
  id: 'avgwage',
  area,
  name: '1日分の平均賃金',
  question: '月給や時給から平均賃金と最低保障額を計算すると？',
  primary: base,
  scope: checked + ' 混合給の最低保障は固定部分と変動部分の合算後に銭未満を切り捨てます。',
  reading: [g.examples, g.period],
  fields: payFields,
  inactive: skipParts,
  inputRefs: () => [base, skip, temporary],
  run(f, step) {
    const a = money(f, step)
    if ('status' in a) return a
    return result(
      'calculated',
      '1日 ' + salaryText(a.averageSen),
      a.minimumSen === undefined
        ? '固定部分の総額を暦日数で割った値です。'
        : '原則の金額と最低保障額のうち、高い方です。',
      { ...a },
    )
  },
})
const offNote =
  '端数処理に特約がない場合の労基法上の下限の目安です。民事上の賃金請求、労災の休業補償や健康保険の傷病手当金は別に確認します。'
const offamount = conditionalRule({
  id: 'offamount',
  area,
  name: '休業手当の支払額',
  question: '会社都合で何日か休業したら手当はいくら？',
  primary: off,
  scope: '使用者の責めに帰すべき事由で所定労働日に終日休業し、同じ平均賃金で一括払いする場合です。' + checked,
  reading: [g.examples, g.period],
  fields: {
    offScope: choice(
      '休業の事情',
      {
        full: '使用者の責めに帰すべき終日休業',
        partial: '一部だけ休業・その日に賃金あり',
        other: '天災・私傷病・責任が不明など',
      },
      '会社都合という表現だけで使用者の責任が確定するとは限りません。',
    ),
    offDays: integer(
      '終日休業した所定労働日',
      '日',
      1,
      366,
      'もともとの休日を除き、同じ支払で精算する日だけを数えます。',
    ),
    ...payoutFields,
  },
  inactive: (f) =>
    f.offScope && f.offScope !== 'full' ? ['offDays', ...skipMoney(f, true)] : skipMoney(f, false),
  inputRefs: () => [off, base],
  run(f, step) {
    step('対象になる休業', '使用者の責めに帰すべき事由による休業では、平均賃金の60％以上が原則です。', off)
    if (f.offScope !== 'full' || !f.offDays)
      return review(
        (f.offScope === 'partial'
          ? 'その日の労働に対する賃金と平均賃金の60％との差額を確認してください。'
          : '発生原因や休業回避の可能性、労働義務の有無を確認してください。') + offNote,
      )
    const a = money(f, step)
    if ('status' in a) return a
    const payment = Math.floor((a.averageSen * 3 * f.offDays + 250) / 500)
    step(
      'まとめて支払う額',
      salaryText(a.averageSen) +
        ' × 60％ × ' +
        f.offDays +
        '日 → ' +
        amount(payment) +
        '。総額の50銭未満を切り捨て、50銭以上を切り上げます。',
      off,
      base,
    )
    return result('calculated', f.offDays + '日分で ' + amount(payment) + '以上', offNote, {
      ...a,
      payment,
      days: f.offDays,
    })
  },
})
const fireNote =
  '端数処理に特約がなく、解雇予告の期間だけを補う場合です。手当の支払いで解雇の有効性が決まるわけではありません。'
const fireamount = conditionalRule({
  id: 'fireamount',
  area,
  name: '解雇予告手当の支払額',
  question: '予告が短い場合の解雇予告手当はいくら？',
  primary: fire,
  scope: '解雇予告の原則が適用され、同じ平均賃金で一括払いする場合です。' + checked,
  reading: [g.examples, g.period],
  fields: {
    applicability: scope(
      '解雇の前提',
      '解雇制限・適用除外・例外なし',
      '試用期間、解雇制限、除外認定等を確認したい',
    ),
    notice: integer('予告から解雇まで', '日', 0, 3650, '予告の翌日から解雇日までの暦日数。即日なら0日です。'),
    ...payoutFields,
  },
  inactive: (f) =>
    f.applicability === 'review'
      ? ['notice', ...skipMoney(f, true)]
      : skipMoney(f, f.notice !== undefined && f.notice >= 30),
  inputRefs: () => [fire, credit, base],
  run(f, step) {
    if (f.applicability !== 'standard' || f.notice === undefined) {
      step('対象範囲', '解雇制限や予告の適用除外を確認します。', 'labor.19.1', 'labor.20.3', 'labor.21.1')
      return review('試用の日数、契約期間、労災や産休中の制限、除外認定などを確認してください。')
    }
    const days = noticeDays(f.notice)
    step('不足する予告日数', '原則30日、予告期間' + f.notice + '日 → 不足' + days + '日。', fire, credit)
    if (!days) return result('calculated', '予告日数の不足はありません', fireNote, { days, payment: 0 })
    const a = money(f, step)
    if ('status' in a) return a
    const payment = Math.floor((a.averageSen * days + 50) / 100)
    step(
      '不足日数に対応する額',
      salaryText(a.averageSen) +
        ' × ' +
        days +
        '日 → ' +
        amount(payment) +
        '。総額の50銭未満を切り捨て、50銭以上を切り上げます。',
      fire,
      credit,
      base,
    )
    return result('calculated', days + '日分で ' + amount(payment) + '以上', fireNote, {
      ...a,
      days,
      payment,
    })
  },
})

const advancepay = conditionalRule({
  id: 'advancepay',
  area,
  name: '非常時の賃金の前払い',
  question: '病気や出産で給料日前に働いた分を請求できる？',
  primary: advance,
  scope:
    '支払期日前に労働者が請求する場合の労基法25条の要件を確認します。支払い済みの額、死亡時の受取人や退職後の金品の返還、任意の貸付制度は別に確認してください。',
  reading: [g.emergency],
  fields: {
    wages: choice('支払いを求める範囲', {
      earned: 'すでに働いた分の未払賃金',
      future: 'これから働く予定の分だけ',
      other: uncertain,
    }),
    purpose: choice(
      'お金を使う理由',
      {
        birth: '出産',
        illness: '病気',
        disaster: '災害',
        marriage: '結婚',
        death: '死亡',
        return: 'やむを得ない理由での帰郷',
        living: '上記に関係しない通常の生活費',
        other: uncertain,
      },
      '請求する賃金をそのための費用に充てる場合です。',
    ),
    person: choice(
      'その事情がある人',
      {
        self: '労働者本人',
        supported: 'その労働者の収入で生計を維持する人',
        outside: 'そのどちらでもない人',
        other: uncertain,
      },
      '親族かどうかだけで判断しません。',
    ),
    returnDays: integer('帰郷する期間', '日', 1, 3650),
  },
  inactive: (f) => {
    if (f.wages && f.wages !== 'earned') return ['purpose', 'person', 'returnDays']
    if (f.purpose === 'living' || f.purpose === 'other') return ['person', 'returnDays']
    return f.purpose === 'return' && f.person !== 'outside' && f.person !== 'other' ? [] : ['returnDays']
  },
  inputRefs: () => [advance, family],
  run({ wages, purpose, person, returnDays }, step) {
    const no = (detail: string) =>
      result('unmet', '非常時払いの要件を満たしません', detail + ' 会社独自の制度は別に確認してください。', {
        eligible: 0,
      })
    step(
      '給料日より前に請求できる範囲',
      '対象はすでに働いた分の賃金です。将来分の貸付けは含みません。',
      advance,
    )
    if (wages === 'future') return no('これから働く分だけの前借りは対象外です。')
    if (wages !== 'earned') return review('すでに働いた分の未払賃金と、それ以外の請求を分けてください。')
    step(
      '非常の費用に使う事情',
      '本人やその収入で生計を維持する人の出産・病気・災害・結婚・死亡、やむを得ない1週間以上の帰郷を確認します。',
      advance,
      family,
    )
    if (purpose === 'living') return no('列挙された事情と無関係の通常の生活費だけでは対象外です。')
    if (!purpose || purpose === 'other') return review('どの事情の費用に充てるか確認してください。')
    if (person === 'outside') return no('本人またはその収入で生計を維持する人に関する費用が対象です。')
    if (!person || person === 'other' || (purpose === 'death' && person === 'self'))
      return review(
        '本人との生計関係や請求できる人を確認してください。死亡退職に伴う金品の返還は別に確認します。',
      )
    if (purpose === 'return') {
      if (returnDays === undefined) return review('帰郷の期間を確認してください。')
      step('帰郷期間', returnDays + '日間を1週間（7日間）と比較します。', family)
      if (returnDays < 7) return no('やむを得ない帰郷でも、1週間未満です。')
    }
    return result(
      'met',
      '働いた分を給料日前に請求できます',
      '該当する費用に充てるため労働者が請求すると、使用者には支払義務があります。',
      { eligible: 1 },
    )
  },
})
export const averageRules = [avgspan, wageitem, avgwage, offamount, fireamount, advancepay]
