import { choice, date, integer, invalid, result, review, rule, scope } from '../engine.ts'
import { civilRange, dayAfter, displayDate, lastDay, weekday } from './dates.ts'
import { successionGuides } from './succession.ts'
import { holiday, holidayOn } from './holidays.ts'

const area = '暮らし'
export const adultReading = {
  title: '法務省｜成年年齢改正 Q&A（問2）',
  url: 'https://www.moj.go.jp/MINJI/minji07_00238.html',
}
export const electionReading = {
  title: '新潟市｜選挙クイズ（問題6）',
  url: 'https://www.city.niigata.lg.jp/shisei/senkyo/keihatsu/quiz.html',
}
const rangeMessage = '日付の計算範囲は1800年から2200年です。'
export const adulthood = rule({
  id: 'adult',
  name: '成年年齢',
  area,
  question: 'その日の午前0時に、18歳に達している？',
  primary: 'civil.4.1',
  scope:
    '2022年4月1日以降の日の開始時点で、民法第4条の年齢だけを確認します。過去の成年擬制、契約能力や個別の資格は判定しません。',
  fields: { born: date('生年月日'), on: date('確認する日', '日本時間の午前0時時点です。') },
  reading: [adultReading],
  run({ born, on }, step) {
    if (born > on) return invalid('確認日が出生より前です。', 'born', 'on')
    if (!civilRange(born) || !civilRange(on)) return review(rangeMessage)
    if (on < '2022-04-01') return review('成年年齢の引下げ前の取扱いは収録していません。')
    const end = lastDay(born, 18 * 12)
    const threshold = dayAfter(end)
    const adult = on >= threshold
    step('年齢の起算日', displayDate(born) + 'の出生の日から年齢を数えます。', 'age.body.1', 'age.body.2')
    step(
      '18年の満了',
      displayDate(end) + 'の終了をもって18年が満了します。',
      'civil.143.1',
      'civil.143.2',
      'civil.141.1',
    )
    step(
      '基準日時点を比較',
      displayDate(on) + 'の開始時点で18歳' + (adult ? '以上です。' : '未満です。'),
      'civil.4.1',
    )
    return result(
      adult ? 'met' : 'unmet',
      adult ? '成年年齢に達しています' : '成年年齢に達していません',
      '18年の満了後、最初の午前0時は' +
        displayDate(threshold) +
        'です。改正前に成年となった日を推定するものではありません。',
      { adult: Number(adult), threshold },
    )
  },
})

const ages = { voter: 18, lower: 25, upper: 30, governor: 30, mayor: 25, prefecture: 25, council: 25 }
export const electionAge = rule({
  id: 'election',
  area: '公法',
  name: '選挙の年齢要件',
  question: '投票日を基準に、投票・立候補の年齢を満たす？',
  primary: 'election.10.2',
  scope:
    '日本国民の選挙期日当日の年齢だけを扱います。選挙人名簿、住所、欠格事由、地方議員の選挙権要件、期日前投票等は対象外です。',
  fields: {
    born: date('生年月日'),
    on: date('選挙期日'),
    post: choice('対象', {
      voter: '国政選挙での投票',
      lower: '衆議院議員',
      upper: '参議院議員',
      governor: '都道府県知事',
      mayor: '市町村長',
      prefecture: '都道府県議会議員',
      council: '市町村議会議員',
    }),
  },
  reading: [electionReading],
  inputRefs: ({ post }) =>
    post === 'voter' ? ['election.9.1'] : post ? ['election.10.2'] : ['election.9.1', 'election.10.2'],
  run({ born, on, post }, step) {
    if (born > on) return invalid('選挙期日が出生より前です。', 'born', 'on')
    if (!civilRange(born) || !civilRange(on)) return review(rangeMessage)
    if (on < '2022-01-01') return review('この検証では2022年以降の選挙期日を扱います。')
    const minimum = ages[post]
    const reached = lastDay(born, minimum * 12)
    const met = on >= reached
    step(
      '必要な年齢',
      'この区分では満' + minimum + '歳以上が条件です。',
      post === 'voter' ? 'election.9.1' : 'election.10.1',
    )
    step(
      '年齢に達する日',
      displayDate(reached) + 'の終了で満' + minimum + '歳に達します。',
      'age.body.1',
      'age.body.2',
      'civil.143.2',
    )
    step(
      '選挙期日との比較',
      '選挙期日中に達する場合も含めます。' + on + (met ? ' ≥ ' : ' < ') + reached,
      post === 'voter' ? 'election.9.1' : 'election.10.2',
    )
    return result(
      met ? 'met' : 'unmet',
      met ? '年齢要件を満たします' : '年齢要件に届きません',
      '投票や立候補の可否には年齢以外の要件があります。',
      { minimum, reached, met: Number(met) },
    )
  },
})

const units = { days: '日', weeks: '週間', months: 'か月', years: '年' }
export const period = rule({
  id: 'period',
  area,
  name: '民法の期間計算',
  question: '初日と月末をどう数える？',
  primary: 'civil.140.1',
  scope:
    '民法の原則による暦日の計算です。法令や契約に別段の定めがある場合は、その規定を優先します。休日については選択した取引慣習を仮定します。',
  fields: {
    event: date('期間が始まる日'),
    start: choice('開始時刻', { later: '午前0時より後', midnight: '午前0時ちょうど' }),
    amount: integer('期間の長さ', '', 1, 100),
    unit: choice('期間の単位', units),
    custom: choice('休日に取引しない慣習', {
      none: 'なし',
      sun: '日曜と祝日法上の休日',
      weekend: '土日と祝日法上の休日',
      review: '慣習が不明・別段の定めがある',
    }),
  },
  run({ event, start, amount, unit, custom }, step) {
    if (!civilRange(event)) return review(rangeMessage)
    if (custom === 'review') {
      step('特則の優先', '取引慣習や契約上の期間の定めを確認します。', 'civil.138.1', 'civil.142.1')
      return review('初日算入や休日の繰延べに関して、別段の定めや慣習があるか確認してください。')
    }
    const first = start === 'midnight' ? event : dayAfter(event)
    step(
      '初日の扱い',
      (start === 'midnight' ? '午前0時開始のため当日' : '初日を除き翌日') +
        'の' +
        displayDate(first) +
        'を1日目にします。',
      'civil.140.1',
    )
    const end =
      unit === 'days' || unit === 'weeks'
        ? dayAfter(first, amount * (unit === 'days' ? 1 : 7) - 1)
        : lastDay(first, amount * (unit === 'months' ? 1 : 12))
    if (!civilRange(end)) return review(rangeMessage)
    step(
      '暦による計算',
      amount + units[unit] + 'の末日は' + displayDate(end) + 'です。',
      'civil.141.1',
      'civil.143.1',
      'civil.143.2',
    )
    let adjusted = end
    if (custom !== 'none') {
      while (true) {
        const hit = holidayOn(adjusted)
        if (hit === undefined) return review('休日調整は2022〜2027年の暦に限ります。')
        if (!hit && weekday(adjusted) !== 0 && !(custom === 'weekend' && weekday(adjusted) === 6)) break
        step(
          '休日の繰延べ',
          displayDate(adjusted) + 'は' + (hit?.name ?? '取引をしない曜日') + 'のため翌日に送ります。',
          'civil.142.1',
          ...(hit ? ['holiday.2.1', 'holiday.3.1', 'holiday.3.2', 'holiday.3.3'] : []),
        )
        adjusted = dayAfter(adjusted)
      }
    } else step('取引慣習', '休日に取引しない慣習がないため繰り延べません。', 'civil.142.1')
    return result(
      'calculated',
      displayDate(adjusted) + 'の終了時に満了',
      adjusted === end ? '末日の繰延べはありません。' : '休日調整前の末日は' + displayDate(end) + 'です。',
      { first, end, adjusted },
    )
  },
})

export const registryReading = {
  title: '法務省｜出生届',
  url: 'https://www.moj.go.jp/ONLINE/FAMILYREGISTER/5-1.html',
}
export const registration = rule({
  id: 'registry',
  area,
  name: '出生届・死亡届',
  question: '届出期間の最終日は、休日調整の前でいつ？',
  primary: 'registry.43.1',
  scope:
    '通常の届出期間を計算します。閉庁日の延長、国籍留保、在外公館への到達日などは含みません。届出先に早めに確認してください。',
  fields: {
    event: choice('届出の種類', { birth: '出生届', death: '死亡届' }),
    location: choice('出生・死亡の場所', { jp: '日本国内', abroad: '国外' }),
    on: date('出生の日／死亡を知った日', '死亡届は届出義務者が死亡の事実を知った日を使います。'),
  },
  reading: [
    registryReading,
    successionGuides.dead,
    { title: '外務省｜戸籍・国籍関係届', url: 'https://www.mofa.go.jp/mofaj/toko/todoke/koseki/' },
  ],
  run({ event, location, on }, step) {
    if (!civilRange(on)) return review(rangeMessage)
    const birth = event === 'birth',
      abroad = location === 'abroad'
    const days = birth ? 14 : 7
    const ref = birth ? 'registry.49.1' : 'registry.86.1'
    step(
      '初日を算入',
      (birth ? '出生日' : '死亡の事実を知った日') + 'の' + displayDate(on) + 'を含めます。',
      'registry.43.1',
      ref,
    )
    const end = abroad ? lastDay(on, 3) : dayAfter(on, days - 1)
    step(
      '届出期間',
      abroad ? '国外のため暦で3か月です。' : '国内のため' + days + '日です。',
      ref,
      ...(abroad ? ['civil.143.2'] : []),
    )
    return result(
      'calculated',
      '調整前の末日は' + displayDate(end),
      '実際の提出期限は、休日や届出先の取扱いを確認してください。',
      { end },
    )
  },
})

function administrative(mode: 'appeal' | 'suit') {
  const appeal = mode === 'appeal'
  const art = appeal ? 'appeals.18.' : 'admin.14.'
  return rule({
    id: mode,
    area: '公法',
    name: appeal ? '審査請求の期間' : '取消訴訟の出訴期間',
    question: appeal ? '審査請求の二つの期間はいつまで？' : '取消訴訟の二つの期間はいつまで？',
    primary: art + '1',
    scope:
      '通常の処分について休日等の調整前の期間を比較します。実際の期限や提出の可否は判断しません。例外、送付方法、閉庁日、特別法などは窓口や専門家にご確認ください。',
    fields: {
      made: date('処分があった日'),
      learned: date('処分を知った日'),
      applicability: scope(
        '前提',
        appeal ? '再調査なし・特別法等の例外なし' : '審査請求なし・特別法等の例外なし',
        appeal ? '再調査・正当な理由・特例等がある' : '審査請求・正当な理由・特例等がある',
      ),
    },
    run({ made, learned, applicability }, step) {
      if (made > learned)
        return invalid('処分の日より前に処分を知った入力になっています。', 'made', 'learned')
      if (!civilRange(made) || !civilRange(learned)) return review(rangeMessage)
      if (applicability === 'review') {
        step(
          '例外の検討',
          appeal
            ? '再調査や正当な理由、送付日数等で取扱いが変わります。'
            : '審査請求や正当な理由等で取扱いが変わります。',
          art + '1',
          art + '2',
          art + '3',
        )
        return review(
          '起算日や適用期間が変わる可能性があります。速やかに処分通知と救済手続の教示を確認してください。',
        )
      }
      if (!appeal)
        step(
          '期間計算の準用',
          '行政事件訴訟法から民事訴訟法を経て、民法の期間計算を参照します。休日調整は含めません。',
          'admin.7.1',
          'procedure.95.1',
          'procedure.95.3',
        )
      const months = appeal ? 3 : 6
      const byKnowledge = lastDay(dayAfter(learned), months)
      const byAction = lastDay(dayAfter(made), 12)
      step(
        '処分を知った日から',
        '翌日から' + months + 'か月 → ' + displayDate(byKnowledge),
        art + '1',
        'civil.140.1',
        'civil.143.2',
      )
      step('処分の日から', '翌日から1年 → ' + displayDate(byAction), art + '2', 'civil.143.2')
      const end = byKnowledge < byAction ? byKnowledge : byAction
      return result(
        'calculated',
        '先に来る末日は' + displayDate(end),
        '休日等の調整前の暦日です。実際の期限は必ず別途確認してください。',
        { byKnowledge, byAction, end },
      )
    },
  })
}
export const courtDay = rule({
  id: 'court-day',
  area: '公法',
  name: '裁判の期間と休日',
  primary: 'procedure.95.3',
  question: '民事訴訟で期間の末日が休みなら、いつに繰り延べる？',
  scope:
    '民事訴訟法第95条第3項による休日調整だけを扱います。入力前の期間計算、裁判所が定めた期日や特別法の例外は別に確認してください。',
  fields: {
    end: date('調整前の期間の末日'),
    applicability: scope('対象', '第95条第3項が適用される期間', '期日・特別法等の確認が必要'),
  },
  run({ end, applicability }, step) {
    if (applicability === 'review')
      return review('期間の末日か、裁判所が指定した期日等かを確認してください。')
    let adjusted = end
    while (true) {
      const holiday = holidayOn(adjusted)
      if (holiday === undefined) return review('休日を確認できる2022〜2027年の範囲で計算してください。')
      const suffix = adjusted.slice(5)
      const reason =
        holiday?.name ??
        ([0, 6].includes(weekday(adjusted))
          ? '土日'
          : suffix <= '01-03' || suffix >= '12-29'
            ? '年末年始'
            : '')
      if (!reason) break
      step(
        '末日の繰延べ',
        displayDate(adjusted) + 'は' + reason + 'のため、翌日に繰り延べます。',
        'procedure.95.3',
        ...(holiday ? ['holiday.2.1', 'holiday.3.1', 'holiday.3.2', 'holiday.3.3'] : []),
      )
      adjusted = dayAfter(adjusted)
    }
    step('末日を確認', displayDate(adjusted) + 'は列挙された休日に当たりません。', 'procedure.95.3')
    return result(
      'calculated',
      '調整後は' + displayDate(adjusted),
      '入力した末日に休日の規定を適用した結果です。',
      { adjusted },
    )
  },
})
export const calendarRules = [
  holiday,
  adulthood,
  electionAge,
  period,
  registration,
  administrative('appeal'),
  administrative('suit'),
  courtDay,
]
