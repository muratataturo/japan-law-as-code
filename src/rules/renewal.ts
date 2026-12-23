import { choice, conditionalRule, date, result, review, rule, validDate } from '../engine.ts'
import { civilRange, dayAfter, weekday, displayDate } from './dates.ts'

import { holidayOn } from './holidays.ts'

export const renewalSources = {
  renew: {
    title: '警察庁　国内での運転免許の更新と手続',
    url: 'https://www.npa.go.jp/policies/application/license_renewal/japan.html',
  },
  mynaroute: {
    title: '警察庁　マイナ免許証の経由申請（1ページ）',
    url: 'https://www.npa.go.jp/bureau/traffic/FAQ08.pdf#page=1',
  },
  age: {
    title: '千葉県警察　運転免許証の色、種類・有効期限',
    url: 'https://www.police.pref.chiba.jp/menkyoka/licence_update-about.html',
  },
  outside: {
    title: '警視庁　住所地以外の公安委員会を経由する更新',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/koshin/koshin09.html',
  },
  early: {
    title: '警視庁　海外旅行・出産等による期間前更新',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/koshin/koshin06.html',
  },
  over75: {
    title: '大阪府警察　75歳以上の免許更新',
    url: 'https://www.police.pref.osaka.lg.jp/tetsuduki/untenmenkyo/over70/3716.html',
  },
  over70: {
    title: '大阪府警察　70歳から74歳の免許更新',
    url: 'https://www.police.pref.osaka.lg.jp/tetsuduki/untenmenkyo/over70/3721.html',
  },
  brain: {
    title: '警察庁　認知機能検査',
    url: 'https://www.npa.go.jp/policies/application/license_renewal/ninchi.html',
  },
  skills: {
    title: '警察庁　運転技能検査',
    url: 'https://www.npa.go.jp/policies/application/license_renewal/ginoukensa.html',
  },
  lapse: {
    title: '警視庁　運転免許の有効期限を過ぎた方へ',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/',
  },
  card: {
    title: '警視庁　マイナ免許証に関する質問',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/faq/koutuanzen/mynumber.html',
  },
}
const g = renewalSources
const area = '道路交通'
const term = 'traffic.95_6.1'
const holiday = 'traffic.95_6.3'
const period = 'traffic.101.1'
const leap = 'traffic.101.2'
const letter = 'traffic.101.3'
const pair = 'traffic.101.7'
const advance = 'traffic.101_2.1'
const via = 'traffic.101_2_2.1'
const firstHalf = 'traffic.101_2_2.2'
const rewrite = 'traffic.101_2_2.3'
const senior = 'traffic.101_4.1'
const mind = 'traffic.101_4.2'
const skill = 'traffic.101_4.3'
const skillResult = 'traffic.101_4.4'
const courseException = 'trafficOrder.37_6_2.1'
const mindException = 'trafficRules.29_2_3.1'
const skillCriteria = 'trafficOrder.37_6_3.1'
const expiry = 'traffic.105.1'
const special = 'trafficOrder.37_5.1'
const unknown = '分からない・別の状況'
const office = '住所地の運転免許センターに確認してください。'
const validOnly = '仮免許を除く日本の運転免許が対象です。'
const normal = validOnly + '通常の更新を扱い、期間前更新・期限切れ後の手続は対象外です。'
const periods = [g.renew, g.mynaroute, g.outside]
const dateNote =
  '開庁日、受付時間、予約、必要書類は窓口ごとに異なります。期間内でも手続できるとは限りません。'
const six = '更新期間満了日前の6か月以内が対象です。特例更新や個別の通知がある場合は窓口に確認してください。'
const deadlineAge = choice(
  '更新期間の満了日の年齢',
  {
    young: '69歳以下',
    senior: '70〜74歳',
    elder: '75歳以上',
    unclear: '満了日の年齢が不明',
  },
  '今回の免許の更新期限に達する日の満年齢です。今日の年齢や窓口へ行く日の年齢と区別します。',
)

const closed = 'trafficOrder.33_8.1'
const calendarRefs = ['holiday.2.1', 'holiday.3.1', 'holiday.3.2', 'holiday.3.3']
// Avoid JavaScript's implicit overflow from e.g. February 31 to March 3.
export function adjacentMonth(day: string, direction: -1 | 1) {
  const [year, month, d] = day.split('-').map(Number)
  const candidate = new Date(Date.UTC(year, month - 1 + direction, d))
  if (candidate.getUTCDate() === d) return candidate.toISOString().slice(0, 10)
}
export function licencePeriod(anniversary: string) {
  if (!validDate(anniversary) || !civilRange(anniversary)) return
  const first = adjacentMonth(anniversary, -1),
    base = adjacentMonth(anniversary, 1)
  if (!first || !base) return
  let last = base
  const skipped: string[] = []
  for (;;) {
    const info = holidayOn(last)
    if (info === undefined) return
    const weekend = [0, 6].includes(weekday(last))
    const yearEnd = last.slice(5) >= '12-29' || last.slice(5) <= '01-03'
    if (!info && !weekend && !yearEnd) break
    skipped.push(displayDate(last) + '（' + (info?.name ?? (yearEnd ? '年末年始' : '土日')) + '）')
    last = dayAfter(last)
  }
  return { first, base, last, skipped }
}

const renewwindow = rule({
  id: 'renewwindow',
  area,
  name: '運転免許の更新期間',
  primary: period,
  reading: periods,
  question: '運転免許の更新はいつからいつまで？誕生日と有効期限から確認したい。',
  scope:
    normal +
    '更新期間の始まりと終わりを暦日で確認します。経由申請は対象と確認済みの人に限ります。前後の月に同じ日があり、休日の照合に2022〜2027年の暦を使える場合に計算します。' +
    dateNote,
  inputRefs: () => [period, leap, term, holiday, closed, via, firstHalf, rewrite, ...calendarRefs],
  fields: {
    channel: choice(
      '今回の更新先と方法',
      {
        local: '住所地の都道府県で更新',
        paper: '経由申請で従来の免許証を更新',
        my: '経由地でマイナ免許証の書換えを申し出る',
        unclear: '経由申請の方法が未確認・その他',
      },
      '経由申請は住所地以外の都道府県で更新する方法です。2枚持ちでもマイナ免許証の書換えを申し出るか確認します。',
    ),
    anniversary: date(
      '今回の有効期限の直前に来る誕生日',
      '生まれた年は使いません。例えば2027年1月に期限が来て直前の誕生日が2026年12月15日なら、2026年12月15日を入力。2月29日生まれで対象年が平年なら2月28日です。',
    ),
  },
  run({ channel, anniversary }, step) {
    step(
      '更新期間の起算',
      '対象は有効期間満了の直前の誕生日です。2月29日生まれの方は平年に2月28日を用います。',
      period,
      leap,
    )
    if (channel === 'unclear')
      return review('経由申請での書換えの申出などによって期限が変わります。' + office)
    const info = licencePeriod(anniversary)
    if (!info)
      return review(
        '前後の月に同じ日がない場合や、休日の照合範囲を外れる場合は、免許証や更新通知の期間を確認してください。',
      )
    const { first, base, last, skipped } = info
    const end = channel === 'paper' ? anniversary : last
    if (channel !== 'paper') {
      step('免許の期限', '対象の誕生日から1か月後は' + displayDate(base) + 'です。', term, period)
      step(
        '期間の末日の休日',
        skipped.length
          ? skipped.join('、') + 'を順に送り、' + displayDate(last) + 'が末日です。'
          : '土日・祝日法の休日・12月29日から1月3日には当たりません。',
        holiday,
        closed,
        ...calendarRefs,
      )
    }
    if (channel !== 'local')
      step(
        '経由申請',
        channel === 'my'
          ? '経由地で免許情報記録の書換えを申し出る場合は記録の有効期限までです。'
          : '書換えの申出を伴わない経由申請は誕生日までです。誕生日が閉庁日ならそれより前の受付日を確認します。',
        via,
        firstHalf,
        rewrite,
      )
    return result(
      'calculated',
      displayDate(first) + 'から' + displayDate(end) + 'まで',
      '更新通知と免許の有効期限を照合してください。' + dateNote,
      { first, end },
    )
  },
})

const renewterm = conditionalRule({
  id: 'renewterm',
  area,
  name: '更新後の運転免許の有効年数',
  primary: term,
  reading: [g.age, g.renew],
  question: '運転免許を更新すると何年有効？ ゴールドと一般、初回で違う？',
  scope:
    normal +
    '通常の更新時の区分と年齢で次回までの誕生日の回数を示します。免許証の色や違反歴の認定、期限の日付は計算しません。',
  fields: {
    category: choice(
      '今回の更新に適用される運転者区分',
      {
        excellent: '優良運転者',
        ordinary: '一般運転者',
        other: '違反運転者等（初回更新者を含む）',
        unknown: '通知を未確認・分からない',
      },
      '現在の免許証の色だけでは決まりません。高齢者講習の対象でも、今回の運転者区分を確認してください。',
    ),
    renewal: choice('手続の種類', {
      usual: '通常の更新期間内に更新',
      special: '期間前の特例更新・失効後の取得など',
      unclear: unknown,
    }),
    renewAge: choice(
      '今回の更新に関係する誕生日で何歳になるか',
      { through70: '70歳まで', at71: '71歳', over71: '72歳以上', unclear: unknown },
      '現在の免許の有効期限の直前に来る誕生日です。誕生日前に手続する場合も、当日に達する年齢を選びます。',
    ),
  },
  inactive: ({ category, renewal }) =>
    category === 'unknown'
      ? ['renewAge', 'renewal']
      : category === 'other' || (renewal && renewal !== 'usual')
        ? ['renewAge']
        : [],
  run({ renewAge, category, renewal }, step) {
    step(
      '年齢を判定する日',
      '通常の更新で誕生日当日かそれ以後に更新するときは、この表の年齢を誕生日の前日で見ます。誕生日前も同じ区分になるよう、今回の誕生日で達する年齢に換算しています。',
      term,
    )
    if (
      renewal !== 'usual' ||
      !category ||
      category === 'unknown' ||
      ((!renewAge || renewAge === 'unclear') && category !== 'other')
    )
      return review('通常の更新か、今回の運転者区分と基準になる年齢を確認してください。')
    const years = category === 'other' || renewAge === 'over71' ? 3 : renewAge === 'at71' ? 4 : 5
    step(
      '区分と有効期間',
      category === 'other'
        ? '違反運転者等は年齢にかかわらず3回目です。'
        : '優良・一般で、誕生日に70歳までなら5回目、71歳なら4回目、72歳からは3回目です。',
      term,
    )
    return result(
      'calculated',
      '通常の更新後は' + years + '年の区分です',
      '現在の有効期間満了後の' +
        years +
        '回目の誕生日から1か月を経過する日が基本です。新しい免許の記録で実際の期限を確認してください。',
      { years },
    )
  },
})

const renewsenior = conditionalRule({
  id: 'renewsenior',
  area,
  name: '免許更新時の高齢者講習',
  primary: senior,
  reading: [g.over70, g.over75],
  question: '運転免許の高齢者講習が必要なのは何歳から？',
  scope: normal + '高齢者講習の対象かを確認します。講習の予約、費用、運転の可否は判定しません。',
  fields: {
    deadlineAge,
    equivalent: choice(
      '高齢者講習を受ける必要がない例外',
      {
        no: '例外はなく、代わりになる講習は受けていない',
        yes: '法令上の例外に当たると公安委員会に確認済み',
        unclear: '別の講習を受けた・該当するか不明',
      },
      '認定された講習等を所定期間内に終えている場合などがあります。一般の安全講習で代用できるとは限りません。',
    ),
  },
  inactive: ({ deadlineAge: a }) => (a === 'young' || a === 'unclear' ? ['equivalent'] : []),
  inputRefs: () => [senior, courseException],
  run({ deadlineAge: a, equivalent }, step) {
    step('対象年齢', '満了日に70歳以上かを確認します。', senior)
    if (!a || a === 'unclear') return review('更新期間が満了する日の年齢を確認してください。')
    if (a === 'young')
      return result(
        'unmet',
        '免許更新時の高齢者講習は年齢要件の対象外です',
        '通常の更新時講習については通知で区分を確認してください。',
        { course: 0 },
      )
    step('法定の例外', '認定講習等による例外は公安委員会で確認します。', senior, courseException)
    if (!equivalent || equivalent === 'unclear')
      return review('代わりの講習が法定の条件を満たすかは個別に確認してください。')
    const yes = equivalent === 'no'
    return result(
      yes ? 'met' : 'unmet',
      yes ? '高齢者講習を受ける必要があります' : '確認済みの例外に当たります',
      yes ? six : '例外を確認した講習の証明書など、更新に必要な資料を確認してください。',
      { course: +yes },
    )
  },
})
const renewmind = conditionalRule({
  id: 'renewmind',
  area,
  name: '免許更新時の認知機能検査',
  primary: mind,
  reading: [g.brain, g.over75],
  question: '運転免許の更新で認知機能検査は必要？',
  scope:
    normal +
    '法定の検査対象に関する確認です。認知機能の評価、診断、検査結果の予想は行いません。診断名などは入力不要です。',
  fields: {
    deadlineAge,
    exempt: choice(
      '法令上の免除に当たるか',
      { none: '免除に当たる事情はない', reviewed: '公安委員会で法令上の免除を確認済み', unclear: unknown },
      '所定の期間内に法令で定める書類を提出した場合などがあります。書類を持っているだけで免除とは決まりません。',
    ),
  },
  inactive: ({ deadlineAge: a }) => (a && a !== 'elder' ? ['exempt'] : []),
  inputRefs: () => [mind, mindException],
  run({ deadlineAge: a, exempt }, step) {
    step('満了日の年齢', '免許更新に際しては75歳以上が対象です。二輪だけの場合も年齢を確認します。', mind)
    if (!a || a === 'unclear') return review('満了日の年齢を通知で確認してください。')
    if (a !== 'elder')
      return result(
        'unmet',
        '更新時の認知機能検査の年齢要件に当たりません',
        '高齢者講習の対象年齢は別です。',
        { cognitive: 0 },
      )
    step(
      '所定の例外',
      '個別の書類や検査について免除を確認した場合と、手元に資料があるだけの場合を区別します。',
      mind,
      mindException,
    )
    if (!exempt || exempt === 'unclear') return review('書類が要件を満たすかは公安委員会に確認してください。')
    const needed = exempt === 'none'
    return result(
      needed ? 'met' : 'unmet',
      needed ? '更新時の認知機能検査等が必要です' : '確認済みの免除の対象です',
      needed ? six : '高齢者講習や運転技能検査の対象かは別に確認します。',
      { cognitive: +needed },
    )
  },
})

const renewskill = conditionalRule({
  id: 'renewskill',
  area,
  name: '免許更新時の運転技能検査',
  primary: skill,
  reading: [g.skills, g.over75],
  question: '免許更新で運転技能検査が必要な人は？違反歴と年齢の条件を知りたい。',
  scope:
    normal +
    '通常の免許更新に関する検査の対象を確認します。高齢者講習での実車指導や臨時検査とは別です。個々の違反の認定や合否は判定しません。',
  fields: {
    deadlineAge,
    vehicleClass: choice('普通自動車を運転できる免許', {
      vehicle: '普通・準中型・中型・大型免許などがある',
      narrow: '二輪・原付・大型特殊・小型特殊の免許だけ',
      unclear: unknown,
    }),
    trigger: choice(
      '所定の違反歴の基準',
      {
        yes: '公安委員会から運転技能検査の対象と通知された',
        no: '期間内に基準に該当する違反がないと確認済み',
        unclear: '違反の種類や時期、通知を確認していない',
      },
      '通常の更新では、対象の誕生日の160日前の日より前の3年間について確認します。違反があれば必ず対象になるわけではありません。',
    ),
  },
  inactive: ({ deadlineAge: a, vehicleClass: c }) =>
    a && a !== 'elder' ? ['vehicleClass', 'trigger'] : c && c !== 'vehicle' ? ['trigger'] : [],
  inputRefs: () => [skill, skillCriteria, skillResult],
  run({ deadlineAge: a, vehicleClass: c, trigger: t }, step) {
    step('年齢と免許の種類', '満了日で75歳以上で、普通自動車対応免許を現に受けていることが必要です。', skill)
    if (!a || a === 'unclear') return review('更新の期限の日における年齢を確認してください。')
    if (a !== 'elder' || c === 'narrow')
      return result(
        'unmet',
        '更新時の運転技能検査は対象外です',
        '高齢者講習や認知機能検査とは条件が異なります。',
        { practical: 0 },
      )
    if (c !== 'vehicle') return review('普通自動車を運転できる種類の免許があるか確認してください。')
    step(
      '所定の違反歴',
      '通常更新では誕生日の160日前の日より前の3年間における基準違反行為が対象です。対象者の通知等で確認します。',
      skill,
      skillCriteria,
    )
    if (!t || t === 'unclear') return review('違反の有無や点数だけで受検対象とは確定できません。' + office)
    if (t === 'no')
      return result(
        'unmet',
        '確認した違反歴では運転技能検査の対象外です',
        '講習と認知機能検査は別に確認してください。',
        { practical: 0 },
      )
    step(
      '更新への影響',
      '所定の基準に該当する結果が出た場合、公安委員会は更新しないことがあります。',
      skillResult,
    )
    return result(
      'met',
      '運転技能検査等が必要です',
      six + '対象の免許を更新するには検査への合格が必要です。',
      { practical: 1 },
    )
  },
})

const renewaway = conditionalRule({
  id: 'renewaway',
  area,
  name: '住所地以外での免許の経由更新',
  primary: via,
  reading: periods,
  question: '運転免許は県外で更新できる？優良だけ？はがきがないときは？',
  scope:
    normal +
    '住所を移さずに他の都道府県を経由して申請する場合です。更新時の住所変更、保有形態の変更、予約の要否は窓口の運用も確認します。',
  fields: {
    notice: choice(
      '今回の更新通知で確認できる区分',
      {
        excellent: '優良運転者の通知',
        ordinary: '一般運転者の通知',
        other: '違反・初回など、優良と一般以外',
        missing: '更新通知がない・紛失した',
        unclear: unknown,
      },
      '今持っている免許証の色で判断せず、通知にある今回の区分を使います。',
    ),
    limit: choice(
      '経由申請に影響する事情',
      {
        none: '特別な条件や前回の失効再取得はない',
        physical: '身体の状態による制限で経由申請の対象外と確認済み',
        reinstated: '前回の免許の失効・再取得がある',
        unclear: unknown,
      },
      '眼鏡等、補聴器、特定後写鏡等を使う条件だけで除外とは限りません。該当が分からない場合は窓口で確認します。',
    ),
    operation: choice('更新と同時に行う手続', {
      plain: '更新のみ。免許証の持ち方も変えない',
      address: '住所・氏名などの記載事項を変更',
      reissue: '免許証の再交付申請もする',
      alter: '持ち方を変更するが、組み合わせは未定',
      unclear: unknown,
      retainMy: '2枚からマイナ免許証のみへ。従来の免許証を返す',
      retainPaper: '2枚から従来の免許証のみへ。免許情報を削除する',
      addCard: '1枚から2枚持ちへ。もう一方を取得する',
      relink: '紛失したカードの再交付後に免許情報を記録する',
    }),
  },
  inactive: ({ notice: n, limit: l }) =>
    n && n !== 'excellent' && n !== 'ordinary'
      ? ['limit', 'operation']
      : l && l !== 'none'
        ? ['operation']
        : [],
  inputRefs: () => [via, letter, 'trafficRules.29.6', 'trafficRules.29_2_2.1'],
  run({ notice: n, limit: l, operation: o }, step) {
    step(
      '対象者と通知',
      '今回の更新で優良または一般運転者に該当する旨を記載した書面の送付を受けた人が対象です。',
      via,
      letter,
    )
    if (n === 'other') return result('unmet', '経由申請の運転者区分に該当しません', office, { outside: 0 })
    if (!n || n === 'unclear' || n === 'missing')
      return review(
        '通知の送付と区分を確認します。住所地での通常更新と経由申請では、はがきの扱いが異なります。' + office,
      )
    step(
      '通知の例外',
      '免許に付いた条件や前回の失効・再取得によって特例の対象外となることがあります。',
      letter,
      'trafficRules.29.6',
    )
    if (l === 'physical')
      return result('unmet', '確認済みの条件では経由申請の対象外です', office, { outside: 0 })
    if (l !== 'none')
      return review('前回の免許の扱い、条件が経由申請に影響するかを確認してください。' + office)
    step(
      '同時手続',
      '警察の手続案内では、記載事項の変更や再交付を同時に行う場合は住所地での手続になります。経由申請には所定の申請書を使用します。',
      via,
      'trafficRules.29_2_2.1',
    )
    if (!o || o === 'unclear' || o === 'alter')
      return review(
        '保有状況の変更は組合せにより取扱いが異なります。住所地と申請先の両方に確認してください。',
      )
    if (o === 'retainMy') {
      step(
        '2枚からマイナ免許証だけに',
        '警察庁の経由申請の案内では、従来の免許証を返納し、マイナ免許証だけにできます。免許自体の自主返納とは異なります。',
        via,
        'traffic.95_2.7',
      )
      return result(
        'met',
        '経由申請でマイナ免許証だけにできます',
        '従来の免許証を返納する手続です。2枚とも持参し、住所地と申請先に受付期間や予約を確認してください。',
        { outside: 1 },
      )
    }
    if (o === 'retainPaper' || o === 'addCard' || o === 'relink') {
      const detail = {
        retainPaper: '2枚持ちからマイナ免許証の免許情報を削除して従来の免許証だけにする手続',
        addCard: '現在保有していないもう一方を新たに取得する手続',
        relink: '紛失で再交付されたマイナンバーカードへ免許情報を記録する手続',
      }[o]
      step(
        '経由先で扱わない手続',
        '警察庁の案内では、' + detail + 'は経由申請と同時にはできません。',
        via,
        'trafficRules.29_2_2.1',
      )
      return result(
        'unmet',
        'その変更は住所地の窓口で行います',
        detail +
          'について住所地の警察にご相談ください。' +
          (o === 'relink' ? '再交付されたカードだけで運転しないでください。' : ''),
        { outside: 0 },
      )
    }
    if (o !== 'plain')
      return result('unmet', 'その手続と一緒に行う場合は住所地で申請します', office, { outside: 0 })
    return result(
      'met',
      '経由更新の主な条件を満たします',
      '経由先の窓口、予約や必要書類を確認してください。更新方法によって申請期間が変わります。',
      { outside: 1 },
    )
  },
})

const renewearly = conditionalRule({
  id: 'renewearly',
  area,
  name: '運転免許の期間前更新',
  primary: advance,
  reading: [g.renew, g.early],
  question: '海外赴任や入院の予定があります。免許の更新期間より前に手続できる？',
  scope:
    validOnly +
    '期間前の特例申請で確認する理由と適性検査の困難さを扱います。証明書類や個別事情を認めるのは申請先です。',
  fields: {
    reason: choice('期間前更新を希望する理由', {
      abroad: '海外旅行・海外赴任などのため国外に滞在',
      care: '病気や負傷の療養',
      detained: '法令による身体の自由の拘束',
      obligation: '社会慣習上・業務上やむを得ない用務と確認済み',
      nature: '積雪や高波などの自然現象で交通が困難',
      other: '上記のいずれにも当たらないと確認済み',
      unclear: unknown,
    }),
    difficult: choice(
      '通常の更新期間に適性検査を受けられるか',
      { yes: 'この理由で期間中の受検が困難と予想される', no: '期間中に受検できる', unclear: unknown },
      '特定の1日だけ予定がある場合と、更新期間を通じて受けるのが難しい場合を区別します。',
    ),
  },
  inactive: ({ reason: r }) => (r === 'unclear' || r === 'other' ? ['difficult'] : []),
  inputRefs: () => [advance, special, 'trafficRules.29_2.2'],
  run({ reason: r, difficult: d }, step) {
    step(
      '法令上の理由',
      '海外旅行と、療養、身体の拘束、やむを得ない用務、自然現象による交通困難を確認します。',
      advance,
      special,
    )
    if (!r || r === 'unclear')
      return review(
        '出産、仕事の都合などは、予定と期間、持参する書類を事前に窓口へ確認してください。' + office,
      )
    if (r === 'other') return result('unmet', '確認した理由は特例の条件に含まれません', office, { early: 0 })
    if (!d || d === 'unclear') return review('通常の更新期間に適性検査を受けられるかを確認してください。')
    const ok = d === 'yes'
    step(
      '受検と申請先',
      '更新期間に適性検査を受けるのが困難と予想される場合、期間前に住所地の公安委員会へ申請できます。',
      advance,
      'trafficRules.29_2.2',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '期間前更新の申請条件に当たります' : '通常の期間に受検できるため特例の条件に当たりません',
      ok
        ? '理由を示す資料や申請方法を住所地で確認してください。更新後の有効期間が通常より短くなることがあります。'
        : office,
      { early: +ok },
    )
  },
})

const renewpair = conditionalRule({
  id: 'renewpair',
  area,
  name: '免許証の2枚持ちと同時更新',
  primary: pair,
  reading: [g.card, g.renew],
  question: 'マイナ免許証と従来の免許証の2枚持ち。両方更新？ 別の日に手続できる？',
  scope:
    '日本の通常免許で、既に有効な従来の免許証とマイナ免許証の双方を持っている場合です。新たな一体化やマイナンバーカードそのものの更新は含みません。',
  fields: {
    requested: choice('2枚のうちどれを更新するか', {
      both: '従来の免許証とマイナ免許証の両方',
      card: 'マイナ免許証だけ',
      paper: '従来の免許証だけ',
      unclear: '2枚持ちではない・未定・不明',
    }),
    timing: choice(
      '両方の更新を申し込む時期',
      { same: '2枚を同時に申請する', split: '別々に申請する', unclear: unknown },
      '更新後の受取日ではなく、申請が同時かどうかで確認します。',
    ),
  },
  inactive: ({ requested }) => (requested && requested !== 'both' ? ['timing'] : []),
  inputRefs: () => [pair, 'trafficRules.29.10', 'traffic.101_2.5'],
  run({ requested: r, timing: t }, step) {
    step(
      '2枚持ちの選択',
      '今すでに両方を持つ人は、片方だけの更新も両方の更新もできます。',
      pair,
      'trafficRules.29.10',
    )
    if (!r || r === 'unclear') return review('現在2枚を持っているか、何を更新するかを確認してください。')
    if (r !== 'both')
      return result(
        'met',
        '片方だけの更新を選べます',
        '残す免許証等の種類と、更新しない側の返納や記録の扱いを窓口で確認してください。',
        { concurrent: 1 },
      )
    if (!t || t === 'unclear') return review('両方を更新したい場合、同時に申請する必要があります。')
    const together = t === 'same'
    step('両方を更新する場合', '2枚とも更新するときは同時に申請します。', pair)
    return result(
      together ? 'met' : 'unmet',
      together ? '2枚の同時申請の条件に合います' : '2枚とも更新する場合は同時に申請します',
      '期間内なら別々に申請できるという扱いではありません。交付の時期は窓口で確認してください。',
      { concurrent: +together },
    )
  },
})

const renewexpire = conditionalRule({
  id: 'renewexpire',
  area,
  name: '更新しなかった運転免許の失効',
  primary: expiry,
  reading: [g.lapse, g.card],
  question: '運転免許の期限が過ぎた。更新しなかったら運転できる？ 片方だけ更新済みなら？',
  scope:
    '有効期間がすでに満了した日本の通常免許について、更新を受けなかったことによる失効だけを確認します。停止や取消し、カードの有効期限、再取得の可否や運転の許可は判定しません。',
  fields: {
    held: choice(
      '期限の直前まで保有していたもの',
      {
        paper: '従来の免許証だけ',
        my: 'マイナ免許証だけ',
        both: '2枚持ち',
        unclear: '免許の期限を過ぎたか不明・その他',
      },
      'マイナンバーカードや電子証明書の期限と、記録された運転免許の期限は別です。',
    ),
    completed: choice('免許の期限までに更新を受けたもの', {
      none: 'どれも更新を受けていない',
      paper: '従来の免許証を更新',
      my: 'マイナ免許証の免許情報を更新',
      both: '両方を更新',
      unclear: '手続中・保有方法を変更した・分からない',
    }),
  },
  inactive: ({ held }) => (held === 'unclear' ? ['completed'] : []),
  inputRefs: () => [expiry, pair],
  run({ held: h, completed: c }, step) {
    step(
      '期限切れの注意',
      '免許そのものが失効している間は運転できません。免許の有効性が不明なときも運転せずに確認してください。',
      expiry,
      'traffic.64.1',
    )
    if (!h || h === 'unclear' || !c || c === 'unclear')
      return review('免許の有効性を確認できるまで運転せず、' + office)
    if (h !== 'both' && c !== 'none' && h !== c)
      return review(
        '保有の種類が変わった可能性があります。更新の結果と免許の有効性を確認するまで運転しないでください。',
      )
    const lapsed = c === 'none'
    step(
      '更新の有無',
      h === 'both'
        ? '2枚持ちではどちらの更新も受けなかった場合が対象です。'
        : '免許証等の更新を受けなければ、有効期間が過ぎると免許は効力を失います。',
      expiry,
      pair,
    )
    return result(
      lapsed ? 'met' : 'unmet',
      lapsed ? '免許は失効しています。運転できません' : '更新しなかったことによる失効には当たりません',
      lapsed
        ? '再取得や試験の一部免除が可能かは失効期間や理由で変わります。運転せず、すぐに' + office
        : '有効な免許の種類、更新後の期限、停止等がないことを別に確認してください。',
      { lapsed: +lapsed },
    )
  },
})

export const renewalRules = [
  renewwindow,
  renewterm,
  renewsenior,
  renewmind,
  renewskill,
  renewaway,
  renewearly,
  renewpair,
  renewexpire,
]
