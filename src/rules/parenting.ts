import { choice, date, integer, invalid, result, review, rule, scope, type StepFn } from '../engine.ts'
import { gate } from './applicability.ts'
import { civilRange, dayAfter, displayDate as show, lastDay } from './dates.ts'
const rangeNote = '日付の計算範囲は1800年から2200年です。'
export const parentingGuides = {
  info: {
    title: '厚生労働省「介護両立支援制度等の個別の周知・意向確認、早期の情報提供」',
    url: 'https://www.mhlw.go.jp/content/11900000/001407488.pdf#page=16',
  },
  leave: {
    title: '厚生労働省「育児休業」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/childcare/',
  },
  both: {
    title: '厚生労働省「パパ・ママ育休プラス」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/plus/',
  },
  short: {
    title: '厚生労働省「育児短時間勤務制度」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/shortworking/',
  },
  flex: {
    title: '厚生労働省「柔軟な働き方を実現するための措置」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/flexiblework/',
  },
  extra: {
    title: '厚生労働省「育児のための所定外労働の制限」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/unscheduled/',
  },
  overtime: {
    title: '厚生労働省「育児のための時間外労働の制限」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/overtimework/',
  },
  night: {
    title: '厚生労働省「育児のための深夜業の制限」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/midnightwork/',
  },
  careOvertime: {
    title: '厚生労働省「介護のための時間外労働の制限」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/overtimework/',
  },
  careNight: {
    title: '厚生労働省「介護のための深夜業の制限」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/midnightwork/',
  },
  disclose: {
    title: '厚生労働省「育児・介護休業法の改正について」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/law-amendment/',
  },
  nursing: {
    title: '厚生労働省「子の看護等休暇」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/nursing/',
  },
  adultcare: {
    title: '厚生労働省「介護のための短時間勤務の制度等」',
    url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/shortworking/',
  },
  newcare: {
    title: '厚生労働省「育児・介護休業法のあらまし｜介護に直面する前の情報提供（施行規則第69条の13）」',
    url: 'https://www.mhlw.go.jp/content/11909000/000355354.pdf#page=207',
  },
  age: {
    title: '文部科学省「就学義務・学校の学年と生年月日」',
    url: 'https://www.mext.go.jp/a_menu/shotou/shugaku/detail/1422233.htm',
  },
}
const g = parentingGuides
const area = '労働'
const bornField = () => date('子の生年月日')
const birthRefs = ['age.body.1', 'age.body.2', 'civil.143.1', 'civil.143.2'] as const
const fiscalEnd = (d: string) => Number(d.slice(0, 4)) + (d.slice(5) > '03-31' ? 1 : 0) + '-03-31'
const schoolstart = rule({
  id: 'schoolstart',
  area: '暮らし',
  name: '小中学校の入学年度と義務教育の終期',
  question: '生年月日から、小学校と中学校の就学開始日はいつ？',
  primary: 'school.17.1',
  reading: [g.age],
  scope:
    '日本の学年暦で小学校を標準の6年で修了する場合の就学義務。入学式の日時、就学猶予・免除や海外での就学等は扱いません。',
  fields: { born: bornField() },
  run({ born }, step) {
    if (!civilRange(born)) return review(rangeNote)
    const six = lastDay(born, 72)
    const elementary = dayAfter(fiscalEnd(six))
    const middle = dayAfter(fiscalEnd(lastDay(born, 144)))
    const end = fiscalEnd(lastDay(born, 180))
    step(
      '満6歳に達する日',
      show(six) + 'の翌日以後に初めて来る4月1日が就学の始期です。',
      ...birthRefs,
      'school.17.1',
      'schoolRule.59.1',
    )
    step(
      '小学校の修了と中学校の始まり',
      '満12歳に達する学年の3月末に修了し、翌4月1日から中学校に進む標準経路。',
      'school.17.1',
      'school.17.2',
      'schoolRule.59.1',
      'schoolRule.79.1',
    )
    step(
      '義務教育の終期',
      '満15歳に達した日の属する学年の末日です。',
      'school.17.2',
      'schoolRule.59.1',
      'schoolRule.79.1',
    )
    return result(
      'calculated',
      '小学校は' + show(elementary) + 'から',
      '中学校は' + show(middle) + 'から。標準の就学義務は' + show(end) + 'までです。',
      { elementary, middle, end },
    )
  },
})
const nurseage = rule({
  id: 'nurseage',
  area,
  name: '子の看護等休暇の年齢上限',
  question: '子の看護等休暇は生年月日からいつまで使える？',
  primary: 'familycare.16_2.1',
  reading: [g.nursing, g.age],
  scope: '2025年4月からの年齢条件のみ。対象事由・年度の残日数・労使協定による除外は別に確認します。',
  fields: { born: bornField() },
  run({ born }, step) {
    if (!civilRange(born)) return review(rangeNote)
    const ninth = lastDay(born, 108)
    const end = fiscalEnd(ninth)
    step('満9歳に達する日', show(ninth) + 'の終了時に満9歳です。', ...birthRefs)
    step('年齢要件の最終日', '9歳に達した日以後、最初の3月31日までが対象です。', 'familycare.16_2.1')
    if (end < '2025-04-01')
      return review(
        'この生年月日では、対象を小学校3年生まで広げた2025年4月より前に上限を過ぎています。当時の制度を確認してください。',
      )
    return result(
      'calculated',
      show(end) + 'まで',
      'その日を含みます。ほかの要件を満たせば、子が小学校3年生を修了する時期まで使えます。',
      { ninth, end },
    )
  },
})
const reasons = {
  illness: '病気やけがの世話',
  vaccine: '予防接種',
  checkup: '健康診断',
  closure: '感染症による学級閉鎖・休校等で世話',
  suspended: '感染症による出席停止で世話',
  ceremony: '入園・卒園・入学の式典',
  event: '授業参観・運動会だけ',
  storm: '台風や大雪による休校だけ',
  other: 'その他・詳細不明',
}
const nursecause = rule({
  id: 'nursecause',
  area,
  name: '子の看護等休暇を取る理由',
  question: '学級閉鎖や入学式は子の看護等休暇の対象？',
  primary: 'familycare.16_2.1',
  reading: [g.nursing],
  scope:
    '2025年4月以降の取得事由だけを確認します。年齢・残日数・労使協定は別に確認し、会社独自の休暇は含めません。',
  fields: {
    cause: choice(
      '子の世話や行事の内容',
      reasons,
      '感染症の予防による臨時休業と、荒天による休校は区別します。',
    ),
  },
  run({ cause }, step) {
    const refs = [
      'familycare.16_2.1',
      'childcareRule.32.1',
      'childcareRule.33.1',
      'childcareRule.33_2.1',
      'schoolhealth.19.1',
      'schoolhealth.20.1',
    ] as const
    step(
      '法律と省令にある事由',
      '病気・けが、予防接種・健診、感染症に伴う臨時休業や出席停止等の世話、入園・卒園・入学等の式典を照合。',
      ...refs,
    )
    if (cause === 'other')
      return review('同等の式典や施設の休業に当たるか、施設からのお知らせや開催理由を確認してください。')
    const ok = cause !== 'event' && cause !== 'storm'
    const detail =
      cause === 'closure'
        ? '本人が感染していなくても、感染予防のための臨時休業等で世話をする場合を含みます。'
        : ok
          ? '法定の取得事由に含まれます。'
          : 'その理由だけでは法定の取得事由に含まれません。勤務先の独自制度も確認してください。'
    step('今回の理由', reasons[cause] + '。' + detail, ...refs)
    return result(ok ? 'met' : 'unmet', ok ? '対象の理由です' : 'この理由だけでは対象外です', detail, {
      covered: Number(ok),
    })
  },
})

const entryCheck = gate(
  '雇用継続の実態と労使協定の対象を確認します。日々雇用や雇止めの判断は個別に確認してください。',
  'familycare.2.1',
  'familycare.5.1',
  'familycare.6.1',
  'childcareRule.8.1',
)
const parententry = rule({
  id: 'parententry',
  area,
  name: '有期契約と育休の対象',
  question: '契約社員・パートでも通常の育児休業を申し出られる？',
  primary: 'familycare.5.1',
  reading: [g.leave],
  scope: '1歳未満の子を育てる日々雇用以外の労働者。契約期間と有効な労使協定による除外だけを確認します。',
  fields: {
    contractEnd: choice(
      '雇用契約の見通し',
      {
        open: '無期契約',
        continuing: '有期・終了が明らかではない',
        ending: '有期・1歳6か月到達日までの終了が明らか',
      },
      '更新後の契約も含み、申出時点の実態で判断します。',
    ),
    agreement: choice(
      '労使協定による除外',
      { none: '除外に該当しない', excluded: '有効な協定による除外に該当' },
      '継続雇用1年未満、申出から1年内の雇用終了が明らか、週2日以下のいずれかで、実際に協定で除外している場合です。',
    ),
    applicability: scope(
      '対象者と契約の確認',
      '1歳未満・日々雇用ではなく契約と協定を確認済み',
      '対象・更新の実態・協定が不明',
    ),
  },
  incompleteReview: entryCheck.hold,
  run({ contractEnd, agreement, applicability }, step) {
    if (applicability === 'review') return entryCheck.stop(step)
    const fixedOut = contractEnd === 'ending'
    const excluded = agreement === 'excluded'
    step(
      '雇用期間',
      fixedOut
        ? '更新後も含め1歳6か月到達日までに雇用が終了することが明らかです。'
        : '有期契約でも期間中の雇用終了が明らかでなければ、この条件を満たします。',
      'familycare.5.1',
    )
    step(
      '労使協定',
      excluded
        ? '協定で除外された対象者として事業主が拒める場合です。'
        : '法定の除外対象に当たる協定は適用されていません。',
      'familycare.6.1',
      'childcareRule.8.1',
    )
    const ok = !fixedOut && !excluded
    return result(
      ok ? 'met' : 'unmet',
      fixedOut
        ? '契約期間の条件を満たしません'
        : excluded
          ? '労使協定により会社が拒める場合です'
          : '雇用条件を満たします',
      '契約と協定についての結果です。申出日、取得回数、給付の要件は別に確認します。',
      { periodPass: Number(!fixedOut), agreementPass: Number(!excluded) },
    )
  },
})
const partsCheck = gate(
  '例外的な再取得、1歳以降の延長、撤回による回数算入や更新に伴う再申出は別に確認してください。',
  'familycare.5.2',
  'familycare.5.7',
  'familycare.8.2',
  'childcareRule.5.1',
)
const parentparts = rule({
  id: 'parentparts',
  area,
  name: '通常の育休の分割回数',
  question: '子が1歳になるまでの育休は何回に分けられる？',
  primary: 'familycare.5.2',
  reading: [g.leave],
  scope: '子1人について本人の1歳までの通常育休を数えます。産後パパ育休の回数は別枠です。',
  fields: {
    parts: integer(
      '取得済みと予定を合わせた回数',
      '回',
      1,
      100,
      '同じ子について本人が取得する通常の育児休業です。',
    ),
    applicability: scope(
      '数え方の確認',
      '通常の育休だけ・撤回や特別事情なし',
      '特別な再取得、撤回、延長など',
    ),
  },
  incompleteReview: partsCheck.hold,
  run({ parts, applicability }, step) {
    if (applicability === 'review') return partsCheck.stop(step)
    const ok = parts <= 2
    step(
      '1人ずつ回数を比較',
      '1歳までの通常育休は原則2回まで。産後パパ育休は別の制度です。',
      'familycare.5.1',
      'familycare.5.2',
      'familycare.9_2.1',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '原則2回の範囲内です' : '原則2回を超えます',
      '本人の予定は計' + parts + '回です。配偶者と合算しません。',
      { limit: 2, remaining: Math.max(0, 2 - parts) },
    )
  },
})
const endCheck = gate(
  '入所できない等の特別な事情や到達日時点の育休、開始日等を確認してください。自動的には延長されません。',
  'familycare.5.3',
  'familycare.5.4',
  'childcareRule.6.1',
  'childcareRule.6_2.1',
)
const stages = { ordinary: '通常の育休', first: '1歳からの延長', second: '1歳6か月からの再延長' }
const parentend = rule({
  id: 'parentend',
  area,
  name: '育児休業の年齢別の最終日',
  question: '通常の育休や保育所に入れない場合の延長はいつまで？',
  primary: 'familycare.9.2',
  reading: [g.leave],
  scope:
    '各段階の要件を満たす場合の年齢による上限です。早期終了・両親の特例・給付期間や、延長の可否は含めません。',
  fields: {
    born: bornField(),
    stage: choice('どの段階の上限か', stages),
    applicability: scope(
      '取得条件の確認',
      '通常の上限を確認、または延長要件を確認済み',
      '延長できるか未確認・他の特例あり',
    ),
  },
  incompleteReview: endCheck.hold,
  run({ born, stage, applicability }, step) {
    if (applicability === 'review') return endCheck.stop(step)
    if (!civilRange(born)) return review(rangeNote)
    const months = stage === 'ordinary' ? 12 : stage === 'first' ? 18 : 24
    const end = lastDay(born, months)
    step(
      '年齢ごとの上限',
      stages[stage] + 'は子が生後' + months + 'か月に達する日までです。',
      'familycare.5.1',
      'familycare.5.3',
      'familycare.5.4',
      'familycare.9.2',
    )
    step(
      '年齢の到達日',
      show(born) + 'から暦で数え、対応日の前日、対応日がない場合は月末とします。',
      ...birthRefs,
    )
    return result(
      'calculated',
      show(end) + 'まで',
      stages[stage] + 'についての年齢上限です。延長は各段階で要件と申出が必要です。',
      { months, end },
    )
  },
})

const plusCheck = gate(
  '配偶者の取得実績、本人の出産・育休の日数や分割、労使協定を確認してください。',
  'familycare.9_6.1',
  'familycare.9_6.2',
)
const parentplus = rule({
  id: 'parentplus',
  area,
  name: 'パパ・ママ育休プラスの最終日',
  question: '両親で取得する育休の特例でいつまで休める？',
  primary: 'familycare.9_6.1',
  reading: [g.both],
  scope:
    '配偶者の取得初日と本人の開始日を照合し、本人の既取得日数と年齢の両方で上限を計算します。分割可否、他の延長、支給額は別です。',
  fields: {
    born: bornField(),
    partner: date('配偶者が育休を取った初日', '産後パパ育休を含みます。産後休業だけの期間は除きます。'),
    planned: date('本人の育休開始予定日'),
    usedDays: integer(
      '本人がすでに休んだ対象日数',
      '日',
      0,
      366,
      '出生した日以後の本人の産前産後休業・通常育休・産後パパ育休の暦日数を合計します。',
    ),
    applicability: scope(
      '特例の前提',
      '配偶者の育休あり・本人の既取得分や分割等を確認済み',
      '配偶者の取得や本人の日数・対象条件が不明',
    ),
  },
  incompleteReview: plusCheck.hold,
  run({ born, partner, planned, usedDays, applicability }, step) {
    if (applicability === 'review') return plusCheck.stop(step)
    if (![born, partner, planned].every(civilRange)) return review(rangeNote)
    if (partner < born) return invalid('配偶者の育休初日は出生以降で入力してください。', 'partner', 'born')
    if (planned < born) return invalid('本人の開始日は出生以降で入力してください。', 'planned', 'born')
    if (usedDays > (Date.parse(planned) - Date.parse(born)) / 86_400_000)
      return invalid(
        '本人の取得済み日数が、出生から開始前日までの日数を超えています。',
        'usedDays',
        'planned',
        'born',
      )
    const one = lastDay(born, 12)
    const ageEnd = lastDay(born, 14)
    const days = 1 + (Date.parse(one) - Date.parse(born)) / 86_400_000
    if (usedDays > days)
      return invalid('出生から1歳到達日までの日数を超えています。既取得分を確認してください。', 'usedDays')
    const remaining = days - usedDays
    step(
      '特例の開始条件',
      '配偶者は' +
        show(one) +
        'までに取得。本人はその初日以降かつ' +
        show(dayAfter(one)) +
        'までに開始します。',
      'familycare.9_6.1',
      'familycare.9_6.2',
      ...birthRefs,
    )
    step(
      '本人に残る上限',
      '出生から1歳到達日までの' + days + '日から、本人の取得済み' + usedDays + '日を引きます。',
      'familycare.9_6.1',
    )
    if (partner > one || planned < partner || planned > dayAfter(one) || remaining === 0) {
      const why =
        partner > one
          ? '配偶者の取得初日が1歳到達日より後です。'
          : planned < partner
            ? '本人の開始が配偶者の取得初日より前です。'
            : planned > dayAfter(one)
              ? '本人の開始が1歳到達日の翌日を過ぎています。'
              : '本人の上限日数を使い切っています。'
      return result('unmet', 'この日程では特例を使えません', why + '通常の育休等は別に確認します。', {
        remaining,
      })
    }
    const personalEnd = dayAfter(planned, remaining - 1)
    const end = personalEnd < ageEnd ? personalEnd : ageEnd
    step(
      '2つの最終日を比較',
      '1歳2か月到達日の' +
        show(ageEnd) +
        'と、残日数を連続して使った場合の' +
        show(personalEnd) +
        'の早い方です。',
      'familycare.9_6.1',
      'familycare.9.2',
      ...birthRefs,
    )
    return result(
      'met',
      show(end) + 'まで',
      '連続して取得する場合の上限です。' +
        (end === ageEnd ? '子の年齢が上限になります。' : '本人の取得可能日数が上限になります。'),
      { remaining, ageEnd, personalEnd, end },
    )
  },
})
const noticeCheck = gate(
  '撤回後や開始日変更、到達日を過ぎての申出、特別の事由が不明なときは個別に確認してください。',
  'familycare.6.3',
  'familycare.7.1',
  'childcareRule.10.1',
)
const parentnotice = rule({
  id: 'parentnotice',
  area,
  name: '育休の申出日と開始予定日',
  question: '育休を申し出るとき、開始日を会社が指定できる期間にかかる？',
  primary: 'familycare.6.3',
  reading: [g.leave],
  scope:
    '通常の新規申出、各年齢到達日までに行う延長申出または法定の繰上げ事由がある新規申出を対象とします。申出の失効や給付期限の判定は含みません。',
  fields: {
    applied: date('会社に育休を申し出た日'),
    planned: date('本人の育休開始予定日'),
    kind: choice(
      '申出の種類',
      {
        ordinary: '通常の新規申出',
        extend: '延長・該当の年齢到達日までに申出',
        urgent: '予定日前の出生など法定の特例',
      },
      '特例は申出日までに繰上げ事由が生じた場合です。',
    ),
    applicability: scope(
      '申出の前提',
      '選んだ区分の要件を確認済み・変更なし',
      '開始日の変更、到達日後の延長申出など',
    ),
  },
  incompleteReview: noticeCheck.hold,
  run({ applied, planned, kind, applicability }, step) {
    if (applicability === 'review') return noticeCheck.stop(step)
    if (![applied, planned].every(civilRange)) return review(rangeNote)
    if (planned < applied) return invalid('申出日より前を開始日にはできません。', 'planned', 'applied')
    const base = kind === 'extend' ? dayAfter(applied, 14) : lastDay(dayAfter(applied), 1)
    const latest = kind === 'urgent' ? dayAfter(applied, 7) : base
    step(
      '申出日の翌日から数える',
      kind === 'extend'
        ? '到達日までの延長申出では2週間です。'
        : kind === 'urgent'
          ? '原則1か月の経過前でも、法定の特例では指定できる上限を1週間に短縮します。'
          : '通常の申出は暦で1か月です。',
      'familycare.6.3',
      'childcareRule.10.1',
      'childcareRule.11.1',
      'civil.143.1',
      'civil.143.2',
    )
    const ok = planned >= latest
    step(
      '申出からの期間',
      show(planned) + 'の開始予定と' + show(latest) + 'を比べます。',
      'familycare.6.3',
      'childcareRule.11.1',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? 'この日程での繰下げはありません' : show(latest) + 'まで会社が指定できる場合です',
      ok
        ? '申出時期を理由に開始予定日を遅く指定される期間には入りません。'
        : '申出は無効になりません。会社が開始日を指定しない場合は予定日から開始できます。',
      { latest },
    )
  },
})

const shiftCheck = gate(
  '育児休業中、対象年齢外、労使協定での除外、業務の性質による代替措置や変則勤務は個別に確認します。',
  'familycare.23.1',
  'familycare.23.2',
  'childcareRule.72.1',
)
const shortshift = rule({
  id: 'shortshift',
  area,
  name: '育児短時間勤務と所定労働時間',
  question: '子が3歳になる前の時短勤務は何時間が基準？',
  primary: 'familycare.23.1',
  reading: [g.short],
  scope:
    '3歳未満の子を養育する労働者の1日の所定労働時間だけを比較します。賃金・給付金や会社独自の制度を除きます。',
  fields: {
    scheduledMinutes: integer(
      '1日の所定労働時間',
      '分',
      1,
      1440,
      '休憩は引き、勤務日ごとの時間が一定の場合です。7時間30分なら450分です。',
    ),
    applicability: scope(
      '短時間勤務の前提',
      '子は3歳未満・育休中ではなく協定除外なし',
      '年齢や変則勤務、協定について確認が必要',
    ),
  },
  incompleteReview: shiftCheck.hold,
  run({ scheduledMinutes, applicability }, step) {
    if (applicability === 'review') return shiftCheck.stop(step)
    const ok = scheduledMinutes > 360
    step(
      '所定時間の条件',
      scheduledMinutes + '分と、すでに短い労働者の境目である6時間（360分）を比較。',
      'familycare.23.1',
      'childcareRule.72.1',
    )
    step('制度の内容', '1日の所定労働時間を原則6時間とする措置を含む必要があります。', 'childcareRule.73.1')
    return result(
      ok ? 'met' : 'unmet',
      ok ? '短時間勤務の対象です' : '所定時間がすでに6時間以下です',
      ok ? '原則1日6時間の措置を含む制度の対象です。' : 'この規定で制度を設ける義務の対象から外れます。',
      { standardMinutes: 360, over: Math.max(0, scheduledMinutes - 360) },
    )
  },
})
const flexible = gate(
  '対象年齢、除外協定や勤務日数、所定時間を変えない利用や時間単位の利用など、数以外の条件を確認してください。',
  'familycare.23_3.1',
  'familycare.23_3.2',
  'familycare.23_3.3',
  'childcareRule.75_3.1',
  'childcareRule.75_3.4',
  'childcareRule.75_6.1',
)
const flexwork = rule({
  id: 'flexwork',
  area,
  name: '育児と両立できる働き方の選択肢',
  question: '3歳から就学前の柔軟な働き方の措置はいくつ必要？',
  primary: 'familycare.23_3.1',
  reading: [g.flex],
  scope:
    '2025年10月以降。会社の整備する措置の種類数を確認します。個別の対象判定、意見聴取や周知の履行は含みません。',
  fields: {
    measures: integer(
      '会社で導入した法定の種類',
      '種類',
      0,
      5,
      '始業時刻の変更等、テレワーク等、保育施設等、養育両立支援休暇、短時間勤務の5分類です。',
    ),
    applicability: scope(
      '数え方の確認',
      '3歳から就学前の子・制度要件を満たす種類だけを集計',
      '年齢や各制度が要件を満たすか不明',
    ),
  },
  incompleteReview: flexible.hold,
  run({ measures, applicability }, step) {
    if (applicability === 'review') return flexible.stop(step)
    const ok = measures >= 2
    step(
      '5分類を確認',
      '同じ分類内で複数の方法があっても1種類として数えます。',
      'familycare.23_3.1',
      'childcareRule.75_2.1',
      'childcareRule.75_3.1',
      'childcareRule.75_3.4',
      'childcareRule.75_4.1',
    )
    step(
      '会社と本人の役割',
      '会社は5種類のうち2種類以上の措置を用意し、対象者はその中から1つを選んで使えます。',
      'familycare.23_3.1',
      'familycare.23_3.4',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '必要な2種類以上を整備しています' : 'あと' + (2 - measures) + '種類必要です',
      '対象者は会社が用意した中から1つを選択できます。',
      { minimum: 2, shortfall: Math.max(0, 2 - measures), select: 1 },
    )
  },
})
function dayCount(days: number, remote: boolean, step: StepFn) {
  const frequency = remote ? '1か月' : '1年'
  const ok = days >= 10
  step(
    '利用可能な日数',
    frequency + 'あたり' + days + '労働日を、最低10労働日と比較します。',
    'familycare.23_3.1',
    remote ? 'childcareRule.75_3.1' : 'childcareRule.75_3.4',
  )
  return result(
    ok ? 'met' : 'unmet',
    ok ? '日数の基準を満たします' : 'あと' + (10 - days) + '日必要です',
    frequency + 'に10労働日以上、所定労働時間を変えずに利用できる制度が必要です。',
    { minimum: 10, shortfall: Math.max(0, 10 - days) },
  )
}
const flexremote = rule({
  id: 'flexremote',
  area,
  name: '育児のテレワーク措置の日数',
  question: '柔軟な働き方にテレワークを選ぶと月何日必要？',
  primary: 'childcareRule.75_3.1',
  reading: [g.flex],
  scope:
    '3歳から就学前の子がいる労働者向けの5種類のうち、会社が在宅勤務等を選んだ場合。週5日勤務の月日数だけを確認します。',
  fields: {
    remoteDays: integer('月に利用できるテレワークの日数', '日', 0, 31),
    applicability: scope(
      '利用の前提',
      '対象の子・週5日勤務・所定時間を変えず時間単位で利用可',
      '週5日以外・その他の条件が未確認',
    ),
  },
  incompleteReview: flexible.hold,
  run({ remoteDays, applicability }, step) {
    if (applicability === 'review') return flexible.stop(step)
    return dayCount(remoteDays, true, step)
  },
})
const flexdays = rule({
  id: 'flexdays',
  area,
  name: '養育両立支援休暇の年日数',
  question: '養育両立支援休暇は年何日必要？',
  primary: 'childcareRule.75_3.4',
  reading: [g.flex],
  scope:
    '3歳から就学前向けの柔軟な働き方にこの措置を選んだ場合の年日数。年休・看護休暇・介護休暇との合算はできません。',
  fields: {
    supportDays: integer('年に利用できる養育両立支援休暇', '日', 0, 366),
    applicability: scope(
      '利用の前提',
      '対象の子・所定時間を変えずに利用可能で他の要件も確認済み',
      '既存の年休等を含む・対象や制度の内容が不明',
    ),
  },
  incompleteReview: flexible.hold,
  run({ supportDays, applicability }, step) {
    if (applicability === 'review') return flexible.stop(step)
    return dayCount(supportDays, false, step)
  },
})

const support = () =>
  choice('請求の目的', { child: '就学前の子の育児', family: '要介護状態の対象家族の介護' })
const monthsField = () =>
  integer('1回分の請求期間', 'か月', 1, 120, '月単位の例です。開始予定日の1か月前までに請求します。')
const exemptionCheck = gate(
  '年齢や対象家族、労使協定、業務への影響、他の制限期間との重なりを確認してください。',
  'familycare.16_8.1',
  'familycare.16_8.2',
  'familycare.16_9.1',
  'childcareRule.44.1',
  'childcareRule.48.1',
)
const familyexempt = rule({
  id: 'familyexempt',
  area,
  name: '育児・介護の残業免除の期間',
  question: '育児や介護のための所定外労働の制限は何か月請求できる？',
  primary: 'familycare.16_8.2',
  reading: [g.extra, g.disclose],
  scope:
    '所定外労働の制限を請求する期間を月単位で比較します。法定時間外の上限とは別で、同じ期間に重ねて請求できません。',
  fields: {
    support: support(),
    spanMonths: monthsField(),
    applicability: scope(
      '請求の条件',
      '除外協定・事業運営の支障・時間外制限の重複なし、期限内',
      '対象や協定、請求期限、他制度と重なる等で不明',
    ),
  },
  incompleteReview: exemptionCheck.hold,
  run({ support, spanMonths, applicability }, step) {
    if (applicability === 'review') return exemptionCheck.stop(step)
    const ok = spanMonths <= 12
    step(
      '請求1回ごとの範囲',
      (support === 'family' ? '介護' : '育児') +
        'では1か月から1年まで。開始の1か月前までに初日と末日を明らかにして請求します。',
      'familycare.16_8.1',
      'familycare.16_8.2',
      'familycare.16_9.1',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '1回の請求期間に収まります' : '1回の上限は12か月です',
      '所定の労働時間を超える勤務についての制限です。時間外労働の制限と期間は重ねられません。',
      { minimum: 1, limit: 12 },
    )
  },
})
const hoursCheck = gate(
  '勤続期間、週の勤務日数、対象家族、請求の期間・期限、業務への影響や残業免除との重複を確認してください。',
  'familycare.17.1',
  'familycare.17.2',
  'familycare.18.1',
  'childcareRule.52.1',
  'childcareRule.56.1',
)
const familyhours = rule({
  id: 'familyhours',
  area,
  name: '育児・介護中の時間外労働の制限',
  question: '育児・介護で時間外労働を制限したときの月・年の上限は？',
  primary: 'familycare.17.1',
  reading: [g.overtime, g.careOvertime],
  scope:
    '適法な請求に基づく制限期間中の法定時間外労働だけを比較します。期間をまたぐ按分、所定外の免除や36協定の適否は含みません。',
  fields: {
    support: support(),
    window: choice('制限期間内で比較する期間', { month: '1か月', year: '1年' }),
    extended: integer(
      '期間の法定時間外労働',
      '分',
      0,
      527040,
      '法定休日の労働を含めません。1時間は60分です。',
    ),
    applicability: scope(
      '請求の条件',
      '勤続1年以上・週3日以上・適法な請求済みで業務の支障なし',
      '請求の有効性や対象期間に不明点あり',
    ),
  },
  incompleteReview: hoursCheck.hold,
  run({ support, window, extended, applicability }, step) {
    if (applicability === 'review') return hoursCheck.stop(step)
    if (window === 'month' && extended > 44640)
      return invalid('1か月で31日分の時間を超えています。', 'window', 'extended')
    const limit = window === 'month' ? 1440 : 9000
    const ok = extended <= limit
    step(
      '通常の36協定に加わる制限',
      (support === 'child' ? '育児' : '介護') + 'の請求では月24時間、年150時間を超える延長はできません。',
      'familycare.17.1',
      'familycare.17.2',
      'familycare.18.1',
    )
    step('分で照合', extended + '分を' + limit + '分と比較します。', 'familycare.17.1', 'familycare.18.1')
    return result(
      ok ? 'met' : 'unmet',
      ok ? '選んだ期間の上限内です' : '上限を' + (extended - limit) + '分超えます',
      '1か月24時間・1年150時間の両方の制限があります。今回は' +
        (window === 'month' ? '月' : '年') +
        'だけを比較しました。',
      { limit, excess: Math.max(0, extended - limit) },
    )
  },
})
const nightCheck = gate(
  '勤続1年未満、週2日以下、全時間が深夜、夜間に保育・介護できる同居家族の有無、運営への支障などを確認してください。',
  'familycare.19.1',
  'familycare.19.2',
  'familycare.20.1',
  'childcareRule.60.1',
  'childcareRule.61.1',
  'childcareRule.65.1',
  'childcareRule.66.1',
)
const familynight = rule({
  id: 'familynight',
  area,
  name: '育児・介護の深夜業制限',
  question: '育児や介護のため夜勤を断る請求は何か月まで？',
  primary: 'familycare.19.2',
  reading: [g.night, g.careNight],
  scope:
    '22時から翌5時までの深夜業を制限する請求期間を月単位で確認します。深夜割増賃金の算定や勤務全体の免除は扱いません。',
  fields: {
    support: support(),
    spanMonths: monthsField(),
    applicability: choice(
      '深夜業の請求条件',
      {
        standard: '対象・同居家族・請求期限を確認済み、業務の支障なし',
        review: '同居家族の状況や対象条件等が不明',
      },
      '勤続1年以上・週3日以上・全時間が深夜ではなく、法定の条件で夜間に保育や介護ができる16歳以上の同居家族がいない場合です。',
    ),
  },
  incompleteReview: nightCheck.hold,
  run({ support, spanMonths, applicability }, step) {
    if (applicability === 'review') return nightCheck.stop(step)
    const ok = spanMonths <= 6
    step(
      '深夜の範囲と期間',
      (support === 'family' ? '介護' : '育児') +
        'のための22時〜翌5時の制限は1回につき1か月から6か月。開始の1か月前までに請求します。',
      'familycare.19.1',
      'familycare.19.2',
      'familycare.20.1',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '1回の請求期間に収まります' : '1回の上限は6か月です',
      '対象時間は22時から翌5時までです。',
      { minimum: 1, limit: 6 },
    )
  },
})

const parentpublish = rule({
  id: 'parentpublish',
  area,
  name: '育児休業の取得状況を公表する義務',
  question: '男性の育休取得状況の公表は従業員何人から？',
  primary: 'familycare.22_2.1',
  reading: [g.disclose],
  scope:
    '2025年4月以降に開始する事業年度で、常時雇用する人数を事業主単位で確認します。実際の取得率の計算や他法の義務は含みません。',
  fields: {
    employees: integer(
      '常時雇用する労働者の数',
      '人',
      0,
      10_000_000,
      '一つの事業所に限定せず、事業主全体で数えます。',
    ),
  },
  run({ employees }, step) {
    const required = employees > 300
    step('事業主全体の人数', employees + '人と、300人を超えるかという基準を比較します。', 'familycare.22_2.1')
    step(
      '該当する場合の公表',
      '毎年少なくとも1回、前事業年度の法定の割合をインターネット等の適切な方法で公表します。',
      'familycare.22_2.1',
      'childcareRule.71_5.1',
      'childcareRule.71_6.1',
    )
    return result(
      'calculated',
      required ? '年1回以上の公表が必要です' : 'この条文による公表義務はありません',
      '常時雇用が301人以上の事業主が対象です。',
      { required: Number(required), minimum: required ? 1 : 0 },
    )
  },
})
const careCheck = gate(
  '対象家族、勤務形態や協定を確認してください。介護サービスの費用助成等には2回以上という回数条件の例外があります。',
  'familycare.23.3',
  'childcareRule.74_2.1',
)
const careoptions = rule({
  id: 'careoptions',
  area,
  name: '介護のための短時間勤務等の期間と回数',
  question: '家族の介護のための時短勤務を何年・何回使える制度が必要？',
  primary: 'familycare.23.3',
  reading: [g.adultcare],
  scope:
    '要介護状態の対象家族1人ごとに、利用開始から連続して使える期間と利用回数を確認します。介護休業や費用助成等は別です。',
  fields: {
    careMonths: integer('利用開始から制度を使える連続期間', 'か月', 0, 1200),
    uses: integer('制度を利用できる回数', '回', 0, 1000),
    applicability: scope(
      '対象の制度',
      '対象者・介護休業中ではない・短時間勤務や時差出勤等',
      '費用助成、除外協定、対象不明など',
    ),
  },
  incompleteReview: careCheck.hold,
  run({ careMonths, uses, applicability }, step) {
    if (applicability === 'review') return careCheck.stop(step)
    const ok = careMonths >= 36 && uses >= 2
    step('連続する期間', careMonths + 'か月を3年（36か月）と比較。', 'familycare.23.3')
    step(
      '利用できる回数',
      uses + '回を最低2回と比較。介護サービスの費用助成等は別です。',
      'childcareRule.74_2.1',
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '期間と回数の基準を満たします' : '期間または回数が足りません',
      '介護休業とは別に、連続3年以上の期間に2回以上使える措置が必要です。',
      { monthsNeeded: Math.max(0, 36 - careMonths), usesNeeded: Math.max(0, 2 - uses) },
    )
  },
})

const careinfo = rule({
  id: 'careinfo',
  area,
  name: '40歳の介護制度の情報提供期間',
  question: '40歳の従業員に介護の制度を知らせる時期はいつ？',
  primary: 'childcareRule.69_13.1',
  reading: [g.info, g.newcare],
  scope:
    '2025年4月以降、継続雇用中の労働者の情報提供期間です。月初からの1年の事業年度を扱います。介護に直面した申出後の個別周知は別です。',
  fields: {
    workerBirth: date('従業員の生年月日'),
    yearStart: integer(
      '事業主の年度が始まる月',
      '月',
      1,
      12,
      '別段の定めがなければ4月です。月初から始まる年度を指定します。',
    ),
  },
  run({ workerBirth, yearStart }, step) {
    if (!civilRange(workerBirth)) return review(rangeNote)
    const at = lastDay(workerBirth, 480)
    const birthday = dayAfter(at)
    const first =
      Number(at.slice(0, 4)) -
      (Number(at.slice(5, 7)) < yearStart ? 1 : 0) +
      '-' +
      String(yearStart).padStart(2, '0') +
      '-01'
    const last = lastDay(first, 12),
      nextEnd = lastDay(birthday, 12)
    step('40歳に達する日', show(at) + 'の終了時です。', ...birthRefs)
    step(
      '会社が選べる2通り',
      '到達日の属する年度、または到達日の翌日から1年のうち一方で知らせます。',
      'familycare.21.5',
      'childcareRule.69_13.1',
      'childcareRule.69_14.1',
    )
    if (first < '2025-04-01')
      return review('制度の施行日前に始まる年度を含むため、経過措置を確認してください。')
    return result(
      'calculated',
      '2つの期間のどちらかで情報提供',
      '年度で行うなら' +
        show(first) +
        'から' +
        show(last) +
        'まで。個人ごとなら' +
        show(birthday) +
        'から' +
        show(nextEnd) +
        'までです。',
      { first, last, birthday, nextEnd },
    )
  },
})
export const parentingRules = [
  schoolstart,
  nurseage,
  nursecause,
  parententry,
  parentparts,
  parentend,
  parentplus,
  parentnotice,
  shortshift,
  flexwork,
  flexremote,
  flexdays,
  familyexempt,
  familyhours,
  familynight,
  parentpublish,
  careoptions,
  careinfo,
]
