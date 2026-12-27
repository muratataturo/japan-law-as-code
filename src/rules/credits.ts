import { choice, conditionalRule, integer, invalid, result, review, rule, type Facts } from '../engine.ts'
import { scheduleRefs } from '../traffic-grid.ts'

const sum = 'trafficOrder.33_2.3'
const penalty = 'trafficOrder.38.5'
const act = 'traffic.103.1'
const center = 'safetyCenter.29.1'
const writing = 'safetyCenterRules.8.1'
const history = 'safetyCenterRules.9.1'
export const pointReading = {
  principle: { title: '警視庁「点数計算の原則」', url: scheduleRefs.period },
  exclude: {
    title: '警視庁「点数計算の優遇」',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/gyosei17.html',
  },
  faq: {
    title: '自動車安全運転センター「よくある質問」',
    url: 'https://www.jsdc.or.jp/library/research/tabid/126/Default.aspx',
  },
  documents: {
    title: '自動車安全運転センター「運転経歴に係る証明書」',
    url: 'https://www.jsdc.or.jp/certificate/tabid/109/Default.aspx',
  },
}
export const pointOutline = {
  principle:
    '違反をした日を起算日として、原則、過去3年以内の点数を今回の点数に足します。持ち点から引く仕組みではありません。',
  year: '前回の後、免許が有効な期間で1年以上、無事故・無違反・無処分なら、それより前の点数は加算しません。',
  quarter:
    '前回までの2年以上が無事故・無違反・無処分で、前回が1〜3点。その後も免許が有効で3か月以上無事故・無違反なら、その点数は加算しません。',
  record: '加算されなくても違反歴は残ります。実際の点数は累積点数等証明書で確認できます。',
}
const scoreHelp =
  '別の日の違反1件につき、付いた点数が確定している場合だけ入力します。累積点数や残りの点数ではありません。'
const fields = {
  creditGoal: choice('知りたいこと', {
    guide: '点数が加算されない条件を知る',
    prior: '前回の点数が次も加算されるか確認する',
    pair: '別の日の違反2件で試算する',
  }),
  creditScope: choice(
    '判定の前提',
    {
      simple: '免許は継続して有効で、単独の違反のみ',
      break: '失効・停止・処分・講習などがある',
      special: '事故、同時の違反、ほかの事情や不明点がある',
    },
    '国内の有効な運転免許で各回1〜5点。免停・取消しなどの処分歴、違反者講習、事故はありません。試算ではほかに加算される違反がないことも確認します。',
  ),
  creditAfter: choice(
    '前回の後の無事故・無違反の期間',
    {
      early: '3か月未満',
      middle: '3か月以上、1年未満',
      year: '1年以上',
      unknown: '期間や境目が分からない',
    },
    '前回の違反日の翌日から次の違反の前まで。次の違反がなければ、すでに経過した期間で見ます。期間の最後の日まで無事故・無違反が必要です。',
  ),
  creditOld: integer('前回の違反の点数', '点', 1, 5, scoreHelp),
  creditBefore: choice(
    '前回の違反の直前までの2年間',
    {
      clear: '有効な免許で2年以上、無事故・無違反・無処分',
      short: '免許を受けて2年未満、または途中に違反あり',
      unknown: '2年間の状況が分からない',
    },
    '前回の違反当日にさかのぼって確認します。免許を受けていた期間は過去3年以内のものに限ります。',
  ),
  creditNew: integer('今回の違反の点数', '点', 1, 5, scoreHelp),
}
type Key = keyof typeof fields
type Input = Readonly<Partial<Record<Key, string | number>>>
export function carryInactive(f: Input): Key[] {
  if (f.creditGoal === 'guide')
    return ['creditScope', 'creditAfter', 'creditOld', 'creditBefore', 'creditNew']
  if (f.creditScope === 'break' || f.creditScope === 'special')
    return ['creditAfter', 'creditOld', 'creditBefore', 'creditNew']
  if (f.creditAfter === 'unknown') return ['creditOld', 'creditBefore', 'creditNew']
  const hidden: Key[] = []
  const shortcut = f.creditAfter === 'early' || f.creditAfter === 'year'
  if (f.creditGoal === 'prior') {
    hidden.push('creditNew')
    if (shortcut) hidden.push('creditOld')
  }
  if (shortcut || Number(f.creditOld) > 3) hidden.push('creditBefore')
  if (f.creditBefore === 'unknown' && !hidden.includes('creditBefore')) hidden.push('creditNew')
  return hidden
}
const carry = conditionalRule({
  id: 'pointcarry',
  area: '道路交通',
  name: '違反点数の累積と加算しない条件',
  question: '免許の違反点数はいつリセットされますか？',
  primary: sum,
  reading: [pointReading.principle, pointReading.exclude, pointReading.faq],
  scope:
    '今回まで免許が有効な一般の運転者について、前回の違反の扱いを確認します。試算は別の日の2件だけです。実際の記録、免停、更新区分は判定しません。',
  fields,
  inactive: carryInactive,
  inputRefs: () => [sum, penalty, act],
  run(f, step) {
    const stale = carryInactive(f).find((k) => f[k] !== undefined)
    if (stale) return invalid('前提を変えて不要になった欄を外してください。', stale)
    step('累積の原則', pointOutline.principle, sum, penalty, act)
    if (f.creditGoal === 'guide') {
      step('1年の扱い', pointOutline.year, sum)
      step(
        '軽微な違反の扱い',
        pointOutline.quarter +
          ' 前回の時点で過去3年以内の免許期間を通算して2年、前回の後は通算3か月が必要です。',
        sum,
      )
      return result(
        'calculated',
        '原則は過去3年。加算しない場合があります',
        pointOutline.year + pointOutline.quarter + pointOutline.record,
        { carryReason: 'conditions' },
      )
    }
    if (f.creditScope !== 'simple') {
      step(
        '単純な加算を保留',
        '免許停止中は免許期間に含めません。処分や違反者講習を受けた場合にも、別の除外規定があります。',
        sum,
      )
      return review(
        '事故や処分の内容、免許の有効期間、講習歴を免許窓口で確認してください。' + pointOutline.record,
      )
    }
    const { creditAfter: after, creditBefore: before, creditOld: old, creditNew: next } = f
    if (!after || after === 'unknown')
      return review(
        '前回の翌日から無事故・無違反で経過した期間を確認してください。3か月、1年の境目を推測で補いません。',
      )
    const year = after === 'year'
    step(
      '前回の後の期間',
      year
        ? pointOutline.year
        : after === 'early'
          ? '3か月未満です。1年と3か月のいずれの条件にも届きません。'
          : '3か月以上1年未満です。前回の点数とそれ以前の経過を確認します。',
      sum,
    )
    if (after === 'middle') {
      if (old === undefined) return review(scoreHelp)
      step(
        '軽微な違反か',
        `前回は${old}点です。` +
          (old <= 3
            ? '3点以下なので、その前の2年間も確認します。'
            : '3点を超えるため、3か月の扱いは使えません。'),
        sum,
      )
      if (old <= 3) {
        if (!before || before === 'unknown')
          return review(
            '前回直前まで、免許期間が2年以上あり、無事故・無違反・無処分だったか確認してください。',
          )
        step(
          '前回までの2年',
          before === 'clear' ? pointOutline.quarter : '前回までの2年間の条件を満たしません。',
          sum,
        )
      }
    }
    const omit = year || (after === 'middle' && old !== undefined && old <= 3 && before === 'clear')
    const values: Facts = { carryReason: year ? 'year' : omit ? 'quarter' : 'add' }
    if (f.creditGoal === 'pair') {
      if (old === undefined || next === undefined) return review(scoreHelp)
      const used = omit ? 0 : old
      const total = used + next
      const formula =
        (omit ? `前回の${old}点は加えません。` : '') + `前回分 ${used}点 ＋ 今回 ${next}点 ＝ ${total}点。`
      step('別の日の2件', formula, sum)
      return result(
        'calculated',
        `この2件で ${total}点`,
        formula + '免停や処分の有無は判定しません。' + pointOutline.record,
        { ...values, creditedOld: used, creditTotal: total },
      )
    }
    return result(
      omit ? 'unmet' : 'met',
      omit ? '前回の点数は加算しません' : '前回の点数を加算します',
      '入力した期間の直後に次の違反があったと仮定します。' + pointOutline.record,
      values,
    )
  },
})

export const pointCertificates = {
  current: {
    name: '累積点数等証明書',
    purpose: '現在の点数と、それに係る違反行為や前歴の記録を確認します。',
  },
  history: {
    name: '運転記録証明書',
    purpose: '過去1年・3年・5年から選び、違反、事故、免許の行政処分の記録を確認します。',
  },
  clear: {
    name: '無事故・無違反証明書',
    purpose: '無事故・無違反で経過した期間を証明します。証明できる期間には限りがあります。',
  },
}
const doc = rule({
  id: 'pointdoc',
  area: '道路交通',
  name: '現在の点数と運転記録の調べ方',
  question: '自分の累積点数と過去の違反歴を調べる方法は？',
  primary: history,
  reading: [pointReading.documents, pointReading.faq],
  scope:
    '自動車安全運転センターで取り寄せる証明書の案内です。この画面で本人の点数、記録の反映日や交付の可否は照会できません。氏名、住所、免許番号は不要です。',
  fields: {
    creditRecord: choice('確認したい記録', {
      current: '今の累積点数',
      history: 'これまでの違反・事故・行政処分',
      both: '今の点数と過去の履歴の両方',
      clear: '無事故・無違反の期間',
      returned: 'すでに自主返納した後の記録',
      other: '別の記録・対象が分からない',
    }),
  },
  inputRefs: () => [center, history],
  run({ creditRecord: k }, step) {
    step(
      '記録を証明する書面',
      '申請により、自動車安全運転センターが記録に関する証明書を交付します。',
      center,
      history,
    )
    if (k === 'returned')
      return review(
        '自主返納で取り消された免許について、累積点数等・運転記録・無事故無違反の3証明書は発行できないとセンターが案内しています。取消免許の運転免許経歴証明書について窓口に確認してください。',
      )
    if (k === 'other')
      return review(
        '点数、一定期間の違反歴、免許の経歴は別々です。提出先や自動車安全運転センターで必要な記載を確認してください。',
      )
    const selection =
      k === 'both' ? [pointCertificates.current, pointCertificates.history] : [pointCertificates[k]]
    for (const item of selection) step(item.name, item.purpose, history)
    return result(
      'calculated',
      selection.map((x) => x.name).join(' と '),
      selection.map((x) => x.purpose).join('') +
        '自動車安全運転センターに申請します。ここでは本人の点数や違反歴を照会できません。',
      { pointCertificate: k },
    )
  },
})

export const noticeText = {
  criteria:
    '行政処分の前歴なしなら累積4点・5点、前歴1回なら2点・3点が対象です。前歴は単なる違反回数ではありません。',
  action:
    '「累積点数通知書」は安全運転を促すはがきです。このはがきだけで必要な手続きはありません。出頭や講習など別の通知は、記載された期限と連絡先を確認してください。',
}
const noticeFields = {
  creditNotice: choice('はがきについて知りたいこと', {
    letter: '累積点数通知書が届いたときの対応',
    list: '通知の対象になる点数',
    case: '前歴と累積点数で対象を確認する',
    unsure: '通知の名前を確認できない',
  }),
  creditHistory: choice(
    '行政処分の前歴',
    {
      none: 'なし',
      once: '1回',
      more: '2回以上',
      unknown: '前歴が分からない',
    },
    '道路交通法施行令別表第三の備考に基づき確認された前歴。違反をした回数ではありません。',
  ),
  noticeTotal: integer(
    '違反で達した累積点数',
    '点',
    1,
    99,
    '今回付いた点数だけでなく、加算しない点数を除いた確認済みの合計を使います。',
  ),
}
type NoticeInput = Readonly<Partial<Record<keyof typeof noticeFields, string | number>>>
export function noticeInactive(f: NoticeInput): (keyof typeof noticeFields)[] {
  if (f.creditNotice && f.creditNotice !== 'case') return ['creditHistory', 'noticeTotal']
  if (f.creditHistory === 'unknown' || f.creditHistory === 'more') return ['noticeTotal']
  return []
}
const notice = conditionalRule({
  id: 'pointnotice',
  area: '道路交通',
  name: '累積点数通知書の対象と対応',
  question: '前歴なしで累積4点。点数通知のはがきは対象ですか？',
  primary: writing,
  reading: [pointReading.faq],
  scope:
    '自動車安全運転センターの累積点数通知書について、通知の対象になるかを確認します。到着の保証、免停、出頭、違反者講習や反則金の通知は対象外です。',
  fields: noticeFields,
  inactive: noticeInactive,
  inputRefs: () => [center, writing, sum],
  run(f, step) {
    const stale = noticeInactive(f).find((k) => f[k] !== undefined)
    if (stale) return invalid('今の質問で使わない値を外してください。', stale)
    step(
      '書面の種類',
      '違反によって所定の累積点数に達したとき、自動車安全運転センターが書面で本人に知らせます。',
      center,
      writing,
    )
    if (f.creditNotice === 'unsure')
      return review(
        '書面の正式名称を確認してください。出頭、納付や講習の期限がある場合は放置せず、発行元に確認してください。',
      )
    step('前歴ごとの通知の対象', noticeText.criteria, writing, sum)
    if (f.creditNotice === 'letter' || f.creditNotice === 'list')
      return result(
        'calculated',
        f.creditNotice === 'letter'
          ? 'このはがきだけで必要な手続きはありません'
          : '前歴で通知の対象点数が変わります',
        f.creditNotice === 'letter' ? noticeText.action : noticeText.criteria,
        { noticeBasis: f.creditNotice },
      )
    const { creditHistory: h, noticeTotal: total } = f
    if (!h || h === 'unknown')
      return review('行政処分の前歴を確認してください。過去の違反回数からは決められません。')
    if (h === 'more')
      return result(
        'unmet',
        '前歴2回以上はこの通知表の対象外です',
        '通知表に記載されているのは、前歴なしと前歴1回の区分です。免停や別の通知の有無は判断しません。',
        { noticeBasis: 'outside' },
      )
    if (total === undefined) return review('加算されない分を除いた累積点数を確認してください。')
    const start = h === 'none' ? 4 : 2
    const match = total === start || total === start + 1
    step(
      '対象点数との照合',
      `前歴${h === 'none' ? 'なし' : '1回'}の対象は${start}点と${start + 1}点です。確認した累積は${total}点です。`,
      writing,
    )
    return result(
      match ? 'met' : 'unmet',
      match ? '累積点数通知書の対象です' : 'この累積点数は通知の対象外です',
      'この表で到着時期や免停の有無は決まりません。' + noticeText.criteria,
      { noticeBasis: h, noticeFrom: start, noticeTo: start + 1 },
    )
  },
})
export const creditsRules = [carry, doc, notice]
