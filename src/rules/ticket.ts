import { choice, conditionalRule, integer, result, review, rule, type Facts } from '../engine.ts'

// All decisions concern the legal steps after a specific act, not an
// officer's observation or a forecast of an administrative sanction.
const area = '道路交通'
const act = 'traffic.125.1',
  who = 'traffic.125.2',
  notice = 'traffic.126.1',
  same = 'traffic.127.1',
  changed = 'traffic.127.2',
  temporary = 'traffic.129.1'
const kinds = 'trafficOrder.45.1',
  licence = 'traffic.85.1',
  foreign = 'traffic.107_2.1'
const common = '個々の違反の認定、実際の取締りや免許の点数はここでは判定しません。'
const noDriving = '酒気を帯びての運転は禁止です。飲酒したら運転しないでください。'
export const ticketSources = {
  ineligible: {
    title: '裁判所　免許停止中の違反で仮納付と公示があった例（1ページ）',
    url: 'https://www.courts.go.jp/assets/hanrei/hanrei-pdf-22415.pdf#page=1',
  },
  mistaken: {
    title: '裁判所　車種に必要な免許が後で問題となった事案（2〜3ページ）',
    url: 'https://www.courts.go.jp/assets/hanrei/hanrei-pdf-22973.pdf#page=2',
  },
  flow: {
    title: '警察庁　交通反則通告制度の概要',
    url: 'https://www.npa.go.jp/bureau/traffic/shidou/hansokutuukokuseidogaiyou.pdf#page=1',
  },
  procedure: {
    title: '警視庁　交通反則通告制度の流れ',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/tetsuzuki/tsukoku.html',
  },
  kinds: {
    title: '警視庁　反則行為の種別及び反則金一覧表',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html',
  },
  drink: {
    title: '警察庁　酒酔いと酒気帯び、飲酒運転の禁止',
    url: 'https://www.npa.go.jp/bureau/traffic/insyu/info.html',
  },
}
const sources = ticketSources
const category = choice(
  '運転した車両',
  {
    cycle: '自転車',
    small: '特定小型原付',
    car: '自動車・自動二輪・一般原付',
    light: '自転車以外の軽車両',
    other: 'その他・車両区分が不明',
  },
  '特定小型原付は基準を満たすと確認できた車両に限ります。電動の車両は見た目だけで判断しません。',
)
const permission = choice(
  'この車両を運転する資格',
  {
    valid: '有効な免許があり、この車両を運転できる',
    none: 'この車両に必要な免許を受けていない',
    suspended: '必要な免許の効力が停止中',
    international: '国際免許等でこの車両を運転できると確認済み',
    restricted: '法85条5〜10項の運転制限に該当',
    unsure: 'この車両を運転できるか未確認',
  },
  '免許証を携帯し忘れたことと無免許は別です。国際免許等の有効性や緊急自動車などの運転制限は書類で確認してください。',
)
const condition = choice(
  '行為時の運転者の状態',
  {
    clear: '以下のどの状態にも該当しない',
    drunk: '酒に酔った状態と確認済み',
    alcohol: '政令の酒気帯び基準以上で酒酔い・薬物の状態なし',
    drugs: '法117条の2第1項3号の薬物等の影響あり',
    unsure: '飲酒の程度・薬物等の影響を未確認',
  },
  '運転時について確認された事実を選びます。酒酔いは数値だけで決まりません。' + noDriving,
)
const cause = choice('違反行為と交通事故の関係', {
  none: '事故は起きていない',
  caused: 'その行為によって交通事故を起こした',
  separate: '事故はあったがその行為とは無関係',
  unsure: '事故との関係が未確認',
})
const basis = choice(
  '調べている運転行為',
  {
    listed: '法125条1項の反則行為と確認済み',
    outside: '反則行為に該当しないと確認済み',
    unsure: '違反の種別や事実関係が未確認',
  },
  '違反名だけでなく、車種や違反の態様を一覧表や書面と照合してください。未確認なら結論を保留できます。',
)
const references = ['traffic.117_2.1', 'traffic.117_2_2.1', 'trafficOrder.44_3.1', 'traffic.65.1'] as const
const drivingLimits = [
  'traffic.85.5',
  'traffic.85.6',
  'traffic.85.7',
  'traffic.85.8',
  'traffic.85.9',
  'traffic.85.10',
] as const
const danger = ['traffic.66.1', 'traffic.117_2.1'] as const

// Record every established reason, even if some independent facts are
// still unknown. Never conclude eligibility from a partial submission.
export function ticketExclusions(f: Readonly<Facts>) {
  const reasons: { number: number; detail: string; refs: string[] }[] = []
  function add(number: number, detail: string, ...refs: string[]) {
    reasons.push({ number, detail, refs })
  }
  if (f.basis === 'outside') add(0, '前提の反則行為に該当しません。', act, kinds)
  if (f.vehicle === 'car') {
    if (f.permit === 'none') add(1, 'この車両に必要な運転免許を受けていません。', licence, foreign)
    if (f.permit === 'suspended') add(1, '必要な免許の効力が停止されています。', licence, foreign)
    if (f.permit === 'restricted')
      add(1, '免許があっても、法85条5〜10項の運転制限に該当します。', ...drivingLimits)
  }
  if (f.condition === 'drunk') add(2, '酒に酔った状態での運転に当たります。', ...references)
  if (f.condition === 'drugs') add(2, '法117条の2第1項3号の薬物等による状態です。', ...danger)
  if (f.condition === 'alcohol' && ['cycle', 'small', 'car'].includes(String(f.vehicle)))
    add(2, '政令で定める以上のアルコールを保有する状態です。', ...references)
  if (f.cause === 'caused') add(3, 'この行為によって交通事故を起こしています。')
  if (typeof f.age === 'number' && f.age < 16) add(4, `行為時${f.age}歳で16歳未満です。`)
  return reasons
}
const subject = conditionalRule({
  id: 'ticketperson',
  area,
  name: '青切符の対象から外れる条件',
  question: '青切符の対象から外れるのはどんな場合？',
  primary: who,
  reading: [sources.kinds, sources.procedure, sources.drink, sources.ineligible],
  scope:
    '基準日時点の道路交通法125条の「反則者」に当たるかを調べます。車両と行為の種別は確認された区分を使います。' +
    common,
  fields: {
    age: integer('行為時の運転者の年齢', '歳', 0, 125, '誕生日や氏名の入力は不要です。'),
    vehicle: category,
    permit: permission,
    condition,
    cause,
    basis,
  },
  inactive: ({ vehicle }) => (vehicle === 'car' ? [] : ['permit']),
  inputRefs: () => [who, act, kinds],
  excludeCoverage: (f) => {
    const exclusions = ticketExclusions(f)
    if (!exclusions.length) return
    const detail = exclusions
      .map((r) => (r.number ? '第' + r.number + '号　' : '第1項　') + r.detail)
      .join(' ')
    return {
      headline: '確認した条件では、青切符の対象から外れます',
      detail:
        detail +
        ' 違反がなかった、または責任がないという意味ではありません。' +
        (f.condition === 'alcohol' || f.condition === 'drunk' ? noDriving : ''),
      refs: [who, ...new Set(exclusions.flatMap((r) => r.refs))],
    }
  },
  run({ age, vehicle, permit, condition: state, cause: accident, basis: action }, step) {
    if (age === undefined || !vehicle || !state || !accident || !action || (vehicle === 'car' && !permit))
      return review('必要な条件を確認してください。')
    const open: string[] = []
    if (action === 'unsure') open.push('違反の種別と反則行為への該当')
    if (vehicle === 'other') open.push('車両の区分')
    if (vehicle === 'car' && permit === 'unsure') open.push('運転資格')
    if (state === 'unsure') open.push('運転者の状態')
    if (accident === 'unsure') open.push('事故と行為の関係')
    step('反則行為の確認', basis.choices[action] + '。', act, kinds)
    if (vehicle === 'car' && permit)
      step('第1号　運転資格', permission.choices[permit] + '。', who, licence, foreign, ...drivingLimits)
    else
      step(
        '第1号　車両の種類',
        vehicle === 'other'
          ? '車両区分を確認できません。'
          : '特定小型原付と軽車両は、この号の無免許による除外には当たりません。',
        who,
        'traffic.18.1',
      )
    step(
      '第2号　運転時の状態',
      state === 'alcohol' && vehicle === 'light'
        ? '自転車以外の軽車両は、この号の酒気帯びの数値による除外から外れます。酒酔い等の場合は別です。'
        : state === 'clear'
          ? '酒酔い・特定の薬物等による状態・政令の酒気帯び基準にはいずれも当たりません。'
          : condition.choices[state] + '。',
      who,
      ...references,
      'traffic.66.1',
    )
    step('第3号　事故との関係', cause.choices[accident] + '。', who)
    step('第4号　年齢', `行為時${age}歳で、16歳以上です。`, who)
    if (open.length)
      return review(
        open.join('、') +
          'を確認してください。未確認の条件を「該当なし」として扱いません。' +
          (state === 'clear' ? '' : noDriving),
      )
    step(
      '告知は別に確認',
      '居所・氏名が明らかでない場合や逃亡のおそれがある場合などは、告知の扱いが変わります。',
      notice,
    )
    return result(
      'met',
      '入力した条件では、法125条の反則者に当たります',
      '反則行為に該当し、4つの除外条件に該当しません。' + common + (state === 'alcohol' ? noDriving : ''),
      { covers: 1 },
    )
  },
})

const paper = 'trafficOrder.46.1'
const personal = '氏名・住所・番号の入力は不要です。警察官が反則者があると認めた後の扱いです。'
const identify = choice(
  '居所と氏名の確認',
  {
    both: '居所も氏名も明らか',
    place: '居所が明らかでない',
    name: '氏名が明らかでない',
    neither: 'どちらも明らかでない',
    unsure: '確認できたか不明',
  },
  '手元に身分証がないことだけで、居所や氏名が不明とは限りません。',
)
const risk = choice('逃亡のおそれ', { absent: 'なし', present: 'あり', unsure: '判断が分からない' })
const tell = rule({
  id: 'ticketnotice',
  area,
  name: '青切符を書面で告知する際の例外',
  question: '居所や氏名が不明のときも青切符を書面で告知する？',
  scope: personal + '交通巡視員による告知、書面の受領拒否やその後の手続は別に確認します。',
  primary: notice,
  reading: [sources.procedure],
  fields: { identity: identify, risk },
  inputRefs: () => [notice, paper, 'traffic.130.1'],
  excludeCoverage: ({ identity, risk }) => {
    const a =
      identity && ['place', 'name', 'neither'].includes(identity)
        ? identify.choices[identity] + 'ため、第1号に当たります。'
        : ''
    const b = risk === 'present' ? '逃亡のおそれがあり、第2号に当たります。' : ''
    if (!a && !b) return
    return {
      headline: '警察官が書面で告知する原則の例外です',
      detail:
        a +
        b +
        ' 違反の責任がなくなるわけではありません。告知をしなかったときは法130条ただし書にも注意が必要です。',
      refs: [notice, 'traffic.130.1'],
    }
  },
  run({ identity, risk: flight }, step) {
    step('第1号　本人の確認', identify.choices[identity] + '。', notice)
    step('第2号　逃亡のおそれ', risk.choices[flight] + '。', notice)
    if (identity === 'unsure' || flight === 'unsure')
      return review('居所と氏名の両方が明らかで、逃亡のおそれがないか確認してください。' + personal)
    step(
      '告知の内容',
      '事実の要旨と反則行為の種別などを書面で速やかに告知します。出頭の期日と場所は、必要がないと認められる場合に省かれます。',
      notice,
      'traffic.126.2',
      paper,
    )
    return result(
      'met',
      '警察官による書面の告知が原則です',
      '法126条1項の2つの例外には当たりません。出頭が必ず必要という意味ではありません。',
      { covers: 1 },
    )
  },
})
const sameKind = '告知と同じ種別の反則行為について納付の通告'
const otherKind = '元の種別に該当しない旨の通知と別の種別の通告'
const deny = '元の種別に該当しない旨の通知のみ'
const unconfirmed = '書面の種類や種別の関係が不明'
const paperCheck = '書面の「告知」「通告」「通知」を確認してください。氏名や番号は不要です。'
const origin = choice(
  '警察本部長の判断と書面',
  {
    same: sameKind,
    other: otherKind,
    none: deny,
    unsure: unconfirmed,
  },
  paperCheck,
)
const post = choice(
  '指定の出頭・仮納付',
  {
    attended: '指定の期日と場所に出頭した',
    prepaid: '元の反則金を仮納付した',
    neither: 'いずれもしていない',
    unsure: 'どちらもしたか分からない',
  },
  'どちらか一方で例外に当たります。出頭した場合は実際に指定の期日と場所だったか確認してください。',
)
const costs = 'trafficOrder.49.1',
  mail = 'trafficOrder.47.1',
  rejected = 'trafficOrder.50.1'
const charge = conditionalRule({
  id: 'ticketsend',
  area,
  name: '反則金の通告書の送付費用',
  question: '反則金の通告を受けるとき、通告書の送付費用も納める？',
  scope:
    '道路交通法127条により、反則金と併せて通告する費用の要否を確認します。送付方法による金額や領収手数料は計算しません。',
  primary: same,
  reading: [sources.procedure, sources.flow],
  fields: { origin, appearance: post },
  inactive: ({ origin }) => (origin === 'same' ? [] : ['appearance']),
  inputRefs: () => [same, changed, costs],
  run({ origin: kind, appearance }, step) {
    if (!kind) return review(paperCheck)
    if (kind === 'unsure') return review(paperCheck)
    step(
      '告知された種別との関係',
      origin.choices[kind] + '。',
      same,
      changed,
      kind === 'same' ? mail : rejected,
    )
    if (kind !== 'same')
      return result(
        'unmet',
        '法127条1項後段の送付費用の通告には当たりません',
        kind === 'other'
          ? '別の種別の納付通告は同条2項後段です。元の反則金と混同せず、別の通告書の内容を確認してください。'
          : '元の種別で反則者と認められなかった旨の通知だけです。',
        { charge: 0 },
      )
    if (!appearance || appearance === 'unsure')
      return review('指定の期日と場所に出頭したか、仮納付したか確認してください。')
    const due = appearance === 'neither'
    step(
      '送付費用を併せて通告するか',
      post.choices[appearance] +
        '。' +
        (due ? '出頭・仮納付の例外に当たりません。' : '出頭または仮納付の例外に当たります。'),
      same,
      temporary,
      costs,
    )
    return result(
      due ? 'met' : 'unmet',
      due ? '通告書の送付費用も併せて通告されます' : '送付費用を併せて通告する対象から外れます',
      due
        ? '反則金本体に送付費用を加えます。金額は送付方法などで変わるため、通告書で確認してください。'
        : '送付費用と反則金本体は別です。反則金が不要になるとは限りません。',
      { charge: Number(due) },
    )
  },
})
const paid = 'traffic.129.3',
  refund = 'traffic.129.4'
const after = choice(
  '仮納付の後の書面や公示',
  {
    same: sameKind,
    other: otherKind,
    none: deny,
    waiting: 'まだ通告も通知も受けていない',
    disputed: '誤認や是正がある・手続の効力に疑問',
    unsure: unconfirmed,
  },
  '誤認・是正や免許停止中の行為など、手続自体の効力に疑問があるときはその選択肢を優先してください。公示で通告される場合もあります。',
)
const credit = rule({
  id: 'ticketcredit',
  area,
  name: '仮納付した反則金の充当と返還',
  question: '仮納付した反則金はいつ正式な納付になり、どんな場合に返還される？',
  scope:
    '法129条1項の仮納付が済み、手続が有効な場合に、元の仮納付額の扱いだけを確認します。放置違反金の仮納付、実際の入金日、口座は扱いません。',
  primary: paid,
  reading: [sources.procedure, sources.ineligible, sources.mistaken],
  fields: { after },
  inputRefs: () => [temporary, paid, refund],
  run({ after: event }, step) {
    if (event === 'disputed') {
      step(
        '反則者の要件と手続の効力',
        '反則者に当たらないことが後から分かった場合など、書面の交付や仮納付の事実だけで、通告の効力や返還を判断できません。',
        who,
        notice,
        same,
        paid,
        refund,
      )
      return review(
        '当初の資格や告知の誤り、是正措置、通告と通知の内容を区別し、関係書類を持って取扱窓口や弁護士に確認してください。',
      )
    }
    step(
      '仮納付後の経過',
      after.choices[event] + '。仮納付後は公示による通告もあります。',
      temporary,
      'traffic.129.2',
    )
    if (event === 'unsure' || event === 'waiting')
      return review(
        (event === 'waiting' ? '通告や通知が行われたか、引き続き公示も含めて確認してください。' : '') +
          paperCheck,
      )
    if (event === 'same') {
      step(
        '同じ種別の通告',
        '法127条1項前段の通告があると、元の仮納付をこの通告の反則金の納付とみなします。',
        same,
        paid,
        'traffic.128.1',
      )
      return result(
        'calculated',
        '元の仮納付が反則金の納付とみなされます',
        '同じ通告についてもう一度払う必要はありません。別件の反則金や免許の点数は別です。',
        { counts: 1, refund: 0, separate: 0 },
      )
    }
    step(
      '元の種別に該当しない旨の通知',
      '法127条2項前段の通知をしたとき、警察本部長は元の仮納付額を速やかに返還します。',
      changed,
      rejected,
      refund,
    )
    if (event === 'other')
      step(
        '別の種別の通告',
        '元の仮納付額が別の通告に自動で充てられるわけではありません。',
        changed,
        'traffic.128.1',
      )
    return result(
      'calculated',
      '元の仮納付額は速やかに返還されます',
      event === 'other'
        ? '別の種別については、改めて届いた納付通告と期限を確認してください。'
        : '返還の具体的な日付や手続は所管の窓口に確認してください。',
      { counts: 0, refund: 1, separate: Number(event === 'other') },
    )
  },
})

export const ticketRules = [subject, tell, charge, credit]
