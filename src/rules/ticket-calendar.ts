import { choice, conditionalRule, date, result, review, type StepFn } from '../engine.ts'
import { dayAfter, displayDate } from './dates.ts'
import { ticketSources } from './ticket.ts'

const area = '道路交通'
const person = 'traffic.125.2',
  told = 'traffic.126.1',
  patrol = 'traffic.126.4'
const first = 'traffic.127.1',
  changed = 'traffic.127.2',
  actual = 'traffic.128.1',
  final = 'traffic.128.2'
const prior = 'traffic.129.1',
  counted = 'traffic.129.3',
  limit = 'traffic.130.1'
const stamped = 'trafficOrder.47.2',
  delivery = 'trafficOrder.48.1',
  reason = 'trafficOrder.51.1'
const form = 'trafficOrder.52.1',
  fresh = 'trafficOrder.52.2',
  methods = 'trafficOrder.52.3',
  single = 'trafficOrder.52.4',
  again = 'trafficOrder.52.5',
  also = 'trafficOrder.52.6'
export const paySources = {
  tokyo: {
    title: '警視庁　反則金の納付と納付書の再交付',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/nofu.html',
  },
  provisional: {
    title: '大阪府警　仮納付書の紛失と期間が過ぎた場合',
    url: 'https://www.police.pref.osaka.lg.jp/tetsuduki/kotsuihan/4977.html',
  },
  postal: {
    title: '大阪府警　通告書と本納付書、期限後の問い合わせ',
    url: 'https://www.police.pref.osaka.lg.jp/tetsuduki/kotsuihan/4976.html',
  },
  papers: {
    title: '千葉県警　仮納付と本納付の違い',
    url: 'https://www.police.pref.chiba.jp/kotsushidoka/hansoku-03.html',
  },
  instalments: {
    title: '福岡県警　反則金の分割と納付手続',
    url: 'https://www.police.pref.fukuoka.jp/kotsu/koshi/001.html',
  },
}
const check = '書面の種類、記載された納付期限、交付・送付の経緯を通告センター等に確認してください。'
const windowNote =
  '休日や窓口の扱いは調整していません。実際の期限は書面で確認し、食い違いがあればすぐに発行元に連絡してください。'
const scope = '運転者の交通反則金についての手続です。放置違反金や刑事罰の罰金は含みません。'
const sheet = choice(
  '手元の書面と受け取り方',
  {
    blue: '告知書（青切符）と仮納付書',
    direct: '納付通告書を窓口等で直接受け取った',
    mail: '納付通告書が郵送で届いた',
    unknown: 'まだ届いていない・書面や手続に疑問がある',
  },
  '仮納付済みで通告による扱いを知りたい場合は「仮納付の返還条件」を選んでください。',
)
const correction = choice(
  '元の種別の反則者ではない旨の通知',
  {
    no: 'その通知は受けていない',
    yes: '法127条2項前段の通知を受けた',
    unsure: '届いた書面の意味が分からない',
  },
  '「通知」と、納付を求める「通告」は別です。',
)
const hardship = choice(
  'やむを得ない理由による期限の特例',
  {
    regular: '通常の期間を確認したい',
    accepted: '特例が認められ、理由はすでに解消した',
    ongoing: '事情が続いている・認定は未確認',
  },
  '災害による交通の途絶など、警察本部長の認める事情で通常の期間に納付できなかった場合の特例です。本人の判断では決まりません。',
)
function notKnown(step: StepFn) {
  step(
    '手続を確認',
    '仮納付の告知と、正式な納付の通告とでは、基準となる日と日数が異なります。',
    prior,
    actual,
  )
  return review(check)
}
const inRange = (d: string) => d >= '2026-04-01' && d <= '2199-12-21'
const rangeNote =
  '現在の規定で、2026年4月1日から2199年12月21日までの入力日を例示します。過去や将来の施行状況は推定しません。'
const days = conditionalRule({
  id: 'ticketdays',
  area,
  name: '交通反則金の仮納付と本納付の日数',
  question: '青切符の仮納付や、反則金の通告後の納付はいつから何日以内？',
  scope:
    scope + '手元に有効な書面があり、まだ納付していない場合の暦日上の目安です。' + rangeNote + windowNote,
  primary: actual,
  reading: [paySources.papers, paySources.tokyo, paySources.postal],
  fields: {
    paper: sheet,
    correction,
    hardship,
    toldOn: date('告知を受けた日', '違反日や出頭日ではなく、告知を受けた日です。'),
    stated: date('通告書に記載された通告の日', '発送日や印刷された納付期限とは別です。'),
    received: date('実際に納付通告書を受け取った日', '仮納付の告知書ではなく、正式な通告書を確認します。'),
    ended: date('やむを得ない事情がやんだ日', '特例が認められた場合に限ります。'),
  },
  inactive: ({ paper, correction: notice, hardship: why }) => {
    const blue = paper === 'blue',
      full = paper === 'mail' || paper === 'direct'
    const valid = full && why !== 'ongoing'
    const hidden: ('correction' | 'hardship' | 'toldOn' | 'stated' | 'received' | 'ended')[] = []
    if (!blue) hidden.push('correction')
    if (!full) hidden.push('hardship')
    if (!blue || (notice && notice !== 'no')) hidden.push('toldOn')
    if (!valid || paper !== 'mail') hidden.push('stated')
    if (!valid) hidden.push('received')
    if (!valid || why !== 'accepted') hidden.push('ended')
    return hidden
  },
  inputRefs: ({ paper }) =>
    paper === 'blue' ? [prior, changed] : paper === 'mail' ? [actual, delivery, stamped] : [actual, prior],
  run({ paper, correction: notice, hardship: why, toldOn, stated, received, ended }, step) {
    if (!paper || paper === 'unknown') return notKnown(step)
    const isBlue = paper === 'blue'
    let effective: string
    if (isBlue) {
      step(
        '仮納付できる前提',
        '元の種別の反則者でない旨の通知を受けた後は、元の仮納付はできません。',
        told,
        patrol,
        prior,
        changed,
      )
      if (notice === 'yes')
        return result(
          'unmet',
          '通知後は元の種別で仮納付できません',
          '別の種別の納付通告を受けたときは、新しい書面で確認してください。',
          { covers: 0 },
        )
      if (notice !== 'no' || !toldOn) return review(check)
      if (!inRange(toldOn)) return review(rangeNote)
      effective = toldOn
    } else {
      if (why === 'ongoing') {
        step(
          'やむを得ない理由',
          '災害による交通の途絶などと、それにより期間内に納められない事情について、住所地を管轄する警察本部長の認定が必要です。',
          actual,
          reason,
        )
        return review(
          '認定と事情の解消日が確定するまで、特例の期間を計算できません。すぐに通告センター等へ相談してください。',
        )
      }
      if (!received || !why || (paper === 'mail' && !stated)) return review(check)
      if (!inRange(received) || (paper === 'mail' && stated && !inRange(stated))) return review(rangeNote)
      effective = paper === 'mail' && stated && stated > received ? stated : received
      if (paper === 'mail' && stated) {
        step(
          '送付による通告の効力',
          '記載の通告日は' +
            displayDate(stated) +
            '、受取日は' +
            displayDate(received) +
            '。' +
            (stated === received
              ? '両日が一致します。'
              : '遅い方の' + displayDate(effective) + 'に効力が生じます。'),
          first,
          changed,
          stamped,
          delivery,
        )
        if (received > stated)
          step(
            '記載の納付期限より後に納める場合',
            '通告日より遅く届いたために記載の納付期限後に納める場合、住所地を管轄する警察本部長から納付書の交付を受ける必要があります。',
            fresh,
          )
      } else step('直接受けた通告', '通告書を受け取った日を使います。', first, changed, actual)
    }
    const special = !isBlue && why === 'accepted'
    if (special) {
      if (!ended || !inRange(ended)) return review(rangeNote)
      if (ended < effective)
        return {
          ...result(
            'invalid',
            '事情がやんだ日を確認してください',
            '通告の効力が生じる日より前の日付です。書面と特例の該当をもう一度確認してください。',
          ),
          fieldsToCheck: ['ended'],
        }
      step(
        '特例の起算',
        '通常の期間に納付できず特例が認められた場合、事情がやんだ日の翌日から10日以内です。住所地を管轄する警察本部長から納付書の交付を受けてください。',
        actual,
        reason,
        fresh,
      )
    }
    const base = special && ended ? ended : effective
    const span = isBlue ? 7 : 10
    const start = dayAfter(base),
      last = dayAfter(base, span)
    step(
      '暦日での数え方',
      displayDate(base) + 'の翌日、' + displayDate(start) + 'を1日目として数えます。' + windowNote,
      isBlue ? prior : actual,
    )
    return result(
      'calculated',
      (isBlue ? '仮納付' : special ? '納付の特例' : '本納付') +
        'の' +
        span +
        '日目は' +
        displayDate(last) +
        'です',
      displayDate(start) + 'から数えた暦日上の目安です。' + windowNote,
      { effective, base, start, span, last },
    )
  },
})

const stage = choice('どの納付書か', {
  pre: '告知と一緒に受け取った仮納付書',
  full: '納付通告の際に受け取った本納付書',
  unknown: '区別できない・その他',
})
const loss = choice(
  '納付書が使えない理由',
  {
    lost: '亡失・滅失（なくした、焼失した等）',
    broken: '汚損・破損で使えない',
    later: '通告の日より遅く届き、記載期限後に納付したい',
    relief: 'やむを得ない理由による特例が認められた',
    other: '期限が過ぎた・ほかの事情',
  },
  '郵便の遅れや特例で新しい納付書が必要なときは該当する理由を優先してください。',
)
const timing = choice('書面に記された期限', {
  in: 'まだ期限内',
  over: '期限を過ぎた・期限が分からない',
})
const slip = conditionalRule({
  id: 'ticketslip',
  area,
  name: '交通反則金の納付書の再交付',
  question: '反則金の納付書をなくしたら再交付を申請できる？',
  scope:
    scope +
    '施行令52条の交付・再交付と、仮納付の窓口案内を区別します。期限後の受理、郵送での対応は窓口に確認してください。',
  primary: again,
  reading: [paySources.tokyo, paySources.postal, paySources.provisional],
  fields: { stage, loss, timing },
  inactive: ({ stage: kind, loss: why }) =>
    kind === 'unknown' || !kind ? ['loss', 'timing'] : why === 'lost' || why === 'broken' ? [] : ['timing'],
  inputRefs: () => [form, fresh, again, also],
  run({ stage: kind, loss: why, timing: when }, step) {
    if (!kind || kind === 'unknown') return notKnown(step)
    const full = kind === 'full'
    step('元の納付書', stage.choices[kind] + '。仮納付には施行令52条1・3・4項が準用されます。', form, also)
    if (!why || why === 'other')
      return review('通常の期限後にどうするかは、手続の段階と取扱窓口によって異なります。' + check)
    if (why === 'later' || why === 'relief') {
      if (!full) return review('正式な通告後に納付書を受ける場合の規定です。仮納付書とは別です。' + check)
      step(
        '交付が必要な事情',
        loss.choices[why] + '。紛失などの再交付と区別します。',
        fresh,
        ...(why === 'later' ? [stamped, delivery] : [actual, reason]),
      )
      return result(
        'calculated',
        '住所地を管轄する警察本部長から納付書の交付を受けます',
        'この手続で納付できる日が無制限に延びることはありません。すぐに通告センター等に確認してください。',
        { newForm: 1, reissue: 0 },
      )
    }
    step(
      '納付書の状態',
      loss.choices[why] + '。' + (when ? timing.choices[when] : '期限を確認してください。'),
      again,
      also,
    )
    if (when !== 'in')
      return review(
        '期限が過ぎた書面での納付や再交付の可否は判断しません。すぐに取扱窓口へ連絡してください。',
      )
    if (!full)
      return review(
        '仮納付には施行令52条5項は準用されません。警視庁や大阪府警には期限内に再交付を受ける案内があります。告知書を用意し、取扱いを管轄の警察署等に確認してください。',
      )
    return result(
      'met',
      '本納付書の再交付を申請できます',
      '申請先は住所地を管轄する警察本部長です。期限内に対応できるよう、通告センター等に必要書類と受付場所を確認してください。',
      { newForm: 0, reissue: 1 },
    )
  },
})
const kind = choice('支払う対象', {
  pre: '青切符の仮納付',
  full: '納付通告後の反則金',
  both: '交通反則金の両方の段階を比較する',
  other: '刑事罰の罰金・放置違反金・その他',
})
const plan = choice('納め方', {
  all: '全額を1回で納付',
  parts: '複数回に分けて納付',
  part: '一部だけ先に納付し残りは後日',
})
const divide = conditionalRule({
  id: 'ticketpay',
  area,
  name: '交通反則金の分割納付',
  question: '交通反則金は仮納付でも本納付でも分割できますか？',
  scope: scope + '分割の可否だけを確認します。金融機関の取扱いや決済方法は発行元の案内を確認してください。',
  primary: single,
  reading: [paySources.instalments, paySources.papers],
  fields: { kind, plan },
  inactive: ({ kind: k }) => (!k || k === 'other' ? ['plan'] : []),
  inputRefs: () => [single, also],
  run({ kind: k, plan: how }, step) {
    if (!k || k === 'other' || !how)
      return review('反則金とは別の制度か、対象が不明です。手元の書面を確認し、発行元に相談してください。')
    if (k !== 'pre')
      step('納付通告後の反則金', '施行令52条4項で分割納付が禁止されています。', actual, methods, single)
    if (k !== 'full') step('仮納付', '告知後の仮納付にも分割禁止が適用されます。', prior, also, single)
    if (how === 'all')
      return result(
        'met',
        '全額を1回で納める場合は分割に当たりません',
        '支払方法と受付場所、金額や期限については、納付書や取扱窓口で確認してください。',
        { split: 0 },
      )
    return result(
      'unmet',
      k === 'both'
        ? '仮納付、本納付とも分割できません'
        : k === 'pre'
          ? '仮納付を分割できません'
          : '通告後の反則金は分割できません',
      '手元の納付書の額と期限をご確認ください。支払が難しい場合は期限を待たずに取扱窓口に相談してください。',
      { split: 0 },
    )
  },
})
const basis = choice(
  '手続の前提',
  {
    valid: '法125条の反則者で手続の前提に疑問はない',
    dispute: '誤認・是正がある、反則者かどうか等が不明',
  },
  '書類を渡された事実や入金だけで確定しません。個別の刑事事件は弁護士などに確認してください。',
)
const progress = choice(
  'その反則行為についての経過',
  {
    paid: '有効な通告について法128条1項に従い納付済み',
    credited: '仮納付後に同じ種別で有効な通告（公示を含む）',
    before: 'まだ納付通告を受けていない',
    open: '納付通告を受けて期間内で未納',
    past: '納付通告を受けて期間が経過し未納',
    unsure: 'どの段階か不明・別の経過',
  },
  '同じ違反・同じ種別だけを確認します。原則の期間と、やむを得ない理由による特例を区別してください。',
)
const failure = choice(
  '告知や通告をしなかった事情',
  {
    none: 'いずれの事情もない',
    exempt: '法126条1項各号の理由で告知が行われなかった',
    refusal: '受領を拒んだため告知または通告ができなかった',
    address: '居所不明のため告知または通告ができなかった',
    unknown: 'どれに当たるか分からない',
  },
  '書面に署名しないことと、受領拒否により告知・通告できないことは別です。',
)
const caseNote =
  '公訴の提起や家裁の審判が実際にあると決まるわけではありません。個別の事件は弁護士に確認してください。'
const prosecution = conditionalRule({
  id: 'ticketcase',
  area,
  name: '交通反則金と公訴・家裁審判の制限',
  question: '反則金を納付したときや納付通告の前は、公訴の提起や家庭裁判所の審判が制限されますか？',
  scope:
    scope +
    '同じ反則行為に関する法128条2項と130条の制限だけを確認します。捜査、送致、免許の点数、別の犯罪や民事責任は判断しません。',
  primary: limit,
  reading: [ticketSources.flow, ticketSources.procedure, ticketSources.mistaken],
  fields: { basis, progress, failure },
  inactive: ({ basis: b, progress: p }) =>
    b !== 'valid' ? ['progress', 'failure'] : p === 'before' ? [] : ['failure'],
  inputRefs: () => [person, final, limit],
  run({ basis: b, progress: p, failure: f }, step) {
    step(
      '適用の前提',
      b === 'valid' ? '反則者と手続の前提を確認済みです。' : '反則者か、手続が有効かの確認が必要です。',
      person,
      final,
      limit,
    )
    if (b !== 'valid' || !p || p === 'unsure')
      return review('書面、通告や公示の内容と経過を確認してください。' + caseNote)
    if (p === 'credited' || p === 'paid') {
      if (p === 'credited')
        step(
          '仮納付の扱い',
          '同じ種別の通告があり、仮納付した人が法128条1項により納付した人とみなされます。',
          prior,
          first,
          counted,
        )
      step(
        '法128条による納付',
        'その通告の理由となった行為について公訴を提起されず、又は家裁の審判に付されません。',
        actual,
        final,
      )
      return result(
        'met',
        '納付により公訴・家裁審判が制限されます',
        'この通告の理由となった行為が対象です。免許の点数や別の違反には適用しません。',
        { bar: 1, temporary: 0 },
      )
    }
    if (p === 'before') {
      if (!f || f === 'unknown')
        return review('告知・通告をしなかった理由と、法130条ただし書の該当を確認してください。' + caseNote)
      step('通告前の例外', failure.choices[f] + '。', limit, told, patrol, first, changed)
      if (f !== 'none')
        return result(
          'unmet',
          '法130条の原則に例外があります',
          'この条件では、納付通告前でも同条による制限はありません。' + caseNote,
          { bar: 0, temporary: 0 },
        )
    }
    step(
      '通告と納付期間',
      progress.choices[p] + '。通告を受け、かつ納付期間が過ぎたかで区別します。',
      limit,
      actual,
    )
    if (p === 'past')
      return result('unmet', '法130条による制限期間を過ぎています', caseNote, { bar: 0, temporary: 0 })
    return result(
      'met',
      '現在は法130条による制限があります',
      '同じ反則行為について、納付通告を受け、かつ期間を過ぎるまでの制限です。法128条の納付後とは効果が異なります。',
      { bar: 1, temporary: 1 },
    )
  },
})
export const ticketCalendarRules = [days, slip, divide, prosecution]
