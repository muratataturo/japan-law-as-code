import { choice, integer, rule, review, invalid, result, type StepFn } from '../engine.ts'

export const equalitySources = {
  preg: {
    title: '厚生労働省　妊産婦の保健指導・健康診査を受ける時間の確保',
    url: 'https://www.bosei-navi.mhlw.go.jp/glossary/base03.html',
  },
  dismiss: {
    title: '厚生労働省　妊娠・出産等を理由とする不利益取扱い',
    url: 'https://www.bosei-navi.mhlw.go.jp/faq/faq06.html',
  },
  sex: {
    title: '鳥取労働局　性別による差別の禁止',
    url: 'https://jsite.mhlw.go.jp/tottori-roudoukyoku/hourei_seido_tetsuzuki/roudoukijun_keiyaku/_85811/rodojyoken_ruru/seibetu_sabetu_kinshi.html',
  },
  sexguide: {
    title: '大阪労働局　男女雇用機会均等法',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/hourei_seido_tetsuzuki/koyou_kintou/hourei_seido/danjo_kintou.html',
  },
  power: {
    title: '厚生労働省　職場のパワーハラスメントの3要素',
    url: 'https://www.no-harassment.mhlw.go.jp/foundation/harassment_list/power-hara/',
  },
  customercheck: {
    title: '厚生労働省　カスタマーハラスメントの3要素',
    url: 'https://www.no-harassment.mhlw.go.jp/foundation/harassment_list/customer-hara/',
  },
  customerstudy: {
    title: '厚生労働省　カスタマーハラスメント対策の新ルール',
    url: 'https://www.mhlw.go.jp/web_magazine/series/20260820.html',
  },
  customerhelp: {
    title: '厚生労働省　カスハラと求職者等セクハラ対策の義務化',
    url: 'https://www.mhlw.go.jp/roudou-navi/data/column/02.html',
  },
  reprisal: {
    title: '厚生労働省　パワハラ相談等を理由にする不利益取扱いの禁止',
    url: 'https://www.no-harassment.mhlw.go.jp/foreign_workers/foreign_workers_jp/1power/',
  },
  part: {
    title: '厚生労働省　待遇の違いについての説明義務',
    url: 'https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/pato/q5.html',
  },
  partEqual: {
    title: '厚生労働省　パート・有期の待遇と正社員の処遇の比較',
    url: 'https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/pato/q2.html',
  },
  union: {
    title: '厚生労働省　争議行為と同盟罷業の決定',
    url: 'https://www.mhlw.go.jp/stf/sougikouinituite.html',
  },
  order1: {
    title: '中央労働委員会　団体交渉の開催拒否に関する大阪府労委令和7年（不）第45号',
    url: 'https://www.mhlw.go.jp/churoi/meirei_db/mei/m12727.html',
  },
  order2: {
    title: '中央労働委員会　出張業務と組合加入に関する愛知県労委令和元年（不）第9号',
    url: 'https://www.mhlw.go.jp/churoi/meirei_db/mei/m12277.html',
  },
}
const source = equalitySources
const area = '労働'
const unsure = '分からない・ほかの事情がある'
const times = 'equality.17.1',
  interval = 'equalityRules.2_5.1'
const shield = 'equality.9.4',
  maternity = 'equality.9.3'
const opportunities = 'equality.5.1',
  treatment = 'equality.6.1'
const power = 'employmentMeasures.31.1',
  client = 'employmentMeasures.33.1'
const equal = 'partTime.9.1',
  balance = 'partTime.8.1'
const explanations = 'partTime.14.2',
  retaliate = 'partTime.14.3',
  start = 'partTime.14.1'
const unfair = 'union.7.1',
  remedies = 'union.27.1',
  vote = 'union.5.2'

function hold(step: StepFn, message: string, first: string, ...refs: string[]) {
  step('確認したい事情', message, first, ...refs)
  return review(message)
}

export const visitBands = [
  { period: '23週まで', weeks: 4 },
  { period: '24〜35週', weeks: 2 },
  { period: '36週から', weeks: 1 },
] as const
export function visitBand(gestation: number) {
  return visitBands[gestation <= 23 ? 0 : gestation <= 35 ? 1 : 2]
}
const clinic = rule({
  id: 'visitweeks',
  area,
  name: '妊婦健診のための通院時間',
  question: '妊娠中に職場で妊婦健診のための時間を確保できる頻度は？',
  primary: times,
  scope:
    '一般の事業所で雇用される女性が母子保健法上の健診・保健指導に行くために必要な時間です。時間数や賃金の扱い、医療上の受診の要否は判定しません。出産後1年以内は医師・助産師の指示を確認します。',
  reading: [source.preg],
  fields: {
    visitAdvice: choice('健診のために時間を確保する条件', {
      regular: '妊娠中で、医師・助産師の別の指示なし',
      directed: '医師・助産師から別の指示がある',
      after: '出産後1年以内',
      review: unsure,
    }),
    gestation: integer(
      '現在の妊娠週数',
      '週',
      0,
      45,
      '満週で入力します。出産予定日までの残り週数や、産後の週数は使いません。',
    ),
  },
  inputRefs: () => [times, interval, 'equality.18.1'],
  incompleteReview({ visitAdvice }) {
    if (visitAdvice && visitAdvice !== 'regular')
      return {
        reason: '妊娠中の通常の間隔表によらない場合です。',
        detail: visitMessage(visitAdvice),
        refs: [times, interval, 'equality.18.1'],
      }
  },
  run({ visitAdvice, gestation }, step) {
    if (visitAdvice !== 'regular')
      return hold(step, visitMessage(visitAdvice), times, interval, 'equality.18.1')
    const { weeks } = visitBand(gestation)
    step(
      '確保する時間',
      '妊娠中の健診・保健指導に必要な時間を確保できるよう、事業主に求める規定です。',
      times,
    )
    step(
      '妊娠週数の表',
      '妊娠' +
        gestation +
        '週は' +
        (weeks === 4 ? '23週まで' : weeks === 2 ? '24週から35週' : '36週から出産まで') +
        'の区分で、' +
        weeks +
        '週間以内ごとに1回です。',
      interval,
    )
    return result(
      'calculated',
      weeks + '週間以内ごとに1回、必要な時間を確保',
      '医師・助産師から異なる指示がある場合は、その指示に従います。賃金の扱いは勤務先の規程を確認してください。',
      { weeks },
    )
  },
})
function visitMessage(kind: string) {
  return kind === 'directed'
    ? '医師・助産師の指示に従って、健診等に必要な時間を確保します。通常の週数表は適用しません。'
    : kind === 'after'
      ? '出産後1年以内は、医師・助産師が健診等を受けるよう指示した場合に、その指示に従って必要な時間を確保します。'
      : '妊娠中か出産後か、医師・助産師から指示があるかを確認します。'
}
const pregnantDismissal = rule({
  id: 'pregend',
  area,
  name: '妊娠中・出産後の解雇の特則',
  question: '妊娠中や出産後の解雇に、均等法の無効の特則はある？',
  primary: shield,
  scope:
    '民間で雇用されている女性労働者への解雇を対象に、男女雇用機会均等法9条4項だけを確認します。雇止めや退職勧奨、解雇の最終的な効力、証拠の評価は対象外です。',
  reading: [source.dismiss, source.sexguide],
  fields: {
    maternityStage: choice('解雇の時点', {
      pregnant: '妊娠中',
      recent: '出産後1年を経過する前',
      later: '出産後1年以上',
      review: unsure,
    }),
    otherProof: choice(
      '妊娠・出産等が理由でないことの証明',
      {
        absent: '事業主による証明はない',
        claim: '別の理由と述べただけで証明はない',
        proved: '事業主が別の理由であることを証明済み',
        review: unsure,
      },
      '証明の成否に争いがある場合は個別確認を選びます。',
    ),
  },
  inputRefs: () => [shield, maternity, 'labor.19.1', 'contract.16.1'],
  run({ maternityStage, otherProof }, step) {
    if (maternityStage === 'review' || otherProof === 'review')
      return hold(
        step,
        '解雇時点と、妊娠・出産等が理由でないことについての事業主の証明を確認してください。',
        shield,
        maternity,
      )
    const within = maternityStage !== 'later',
      special = within && otherProof !== 'proved'
    step(
      '特則の期間',
      within ? '妊娠中または出産後1年を経過する前です。' : '出産から1年以上経っており、4項の期間外です。',
      shield,
    )
    if (within)
      step(
        '事業主の証明',
        special
          ? '妊娠・出産等が理由ではないとの証明がない前提です。'
          : '妊娠・出産等が理由でないことを事業主が証明したという前提です。',
        shield,
      )
    step(
      '別に確認する規定',
      '妊娠・出産等を理由とする不利益取扱い、休業中とその後の解雇制限、解雇権の濫用も別に確認します。',
      maternity,
      'labor.19.1',
      'contract.16.1',
    )
    return result(
      'calculated',
      special ? 'この前提では、均等法9条4項により解雇は無効です' : '均等法9条4項だけで無効とはなりません',
      '4項が適用されない場合でも、解雇が有効とは限りません。解雇の時期、理由の説明と資料を持って労働局などへ相談してください。',
      { special: Number(special) },
    )
  },
})

const sex = rule({
  id: 'sexbias',
  area,
  name: '募集・配置などの性別による差別',
  question: '募集や昇進で、性別を理由に差別してよい？',
  primary: opportunities,
  scope:
    '一般の民間事業主の募集・採用と、均等法6条が挙げる主な雇用上の扱いです。職務の性質上の例外、積極的改善措置、間接差別、賃金そのものや個別の違法性は別に確認します。',
  reading: [source.sex, source.sexguide],
  fields: {
    jobPhase: choice('待遇や機会の種類', {
      hire: '募集・採用',
      place: '配置・業務配分・昇進・降格・教育訓練',
      type: '職種や雇用形態の変更',
      end: '退職勧奨・定年・解雇・契約更新',
      other: '賃金・福利厚生など',
      review: unsure,
    }),
    jobGround: choice('性別との関係', {
      direct: '性別で直接差別し、例外や改善措置に当たらない',
      indirect: '身長など、表面上は性別以外の基準',
      positive: '格差の改善措置や職務上の例外かもしれない',
      review: unsure,
    }),
  },
  inputRefs: () => [opportunities, treatment, 'equality.7.1', 'equality.8.1'],
  run({ jobPhase, jobGround }, step) {
    if (jobPhase === 'other' || jobPhase === 'review' || jobGround !== 'direct')
      return hold(
        step,
        '賃金や省令上の福利厚生の範囲、間接差別、格差を改善する措置、職務上の例外を個別に確認します。',
        opportunities,
        treatment,
        'equality.7.1',
        'equality.8.1',
      )
    const hiring = jobPhase === 'hire'
    step(
      '性別を理由とした扱い',
      hiring
        ? '募集・採用では性別にかかわらず機会を均等にします。'
        : '第6条の対象となる待遇で、性別を理由とする差別的取扱いです。',
      hiring ? opportunities : treatment,
    )
    return result(
      'calculated',
      hiring
        ? '募集・採用では男女に均等な機会が必要です'
        : 'この待遇で性別を理由とする差別は禁止されています',
      '性別による直接の差別で、例外がないと確認した前提です。',
      { article: hiring ? 5 : 6 },
    )
  },
})

const confirmed = { yes: '当てはまる', no: '当てはまらない', review: 'まだ判断できない' }
const workplaceScope =
  '基準日時点の民間の職場で、事業主に雇用される労働者について、入力した3要素のそろい方を確認します。個々の発言の評価、法的責任や慰謝料の有無は個別に確認してください。'
function workplaceCheck(
  step: StepFn,
  kind: 'power' | 'customer',
  relation: string,
  range: string,
  harm: string,
) {
  const boss = kind === 'power'
  const cite = boss ? power : client
  const name = boss ? '職場のパワハラ' : '職場のカスハラ'
  const rows = [
    [boss ? '優越的な関係が背景にある' : '顧客・取引先など事業に関係する人の言動である', relation],
    [boss ? '業務上必要かつ相当な範囲を超える' : '社会通念上許容される範囲を超える', range],
    ['労働者の就業環境が害されている', harm],
  ]
  for (const [label, v] of rows) step(label, confirmed[v as keyof typeof confirmed], cite)
  if (rows.some(([, v]) => v === 'review'))
    return hold(
      step,
      'まだ判断できない項目があります。要件を満たすか分からない段階でも相談できます。日時・場所・言動と仕事への影響を記録してください。',
      cite,
    )
  const count = rows.filter(([, v]) => v === 'yes').length
  const all = count === 3
  return result(
    'calculated',
    all ? name + 'の3要素がそろいます' : name + 'の3要素のうち' + count + '項目を確認',
    '入力した前提を整理した結果です。3要素がそろわない場合でも職場の相談窓口や労働局に相談できます。',
    { count, all: Number(all) },
  )
}
const powerTest = rule({
  id: 'powercheck',
  area,
  name: '職場のパワハラに当たる3要素',
  question: '上司の言動がパワハラに当たる条件は？',
  primary: power,
  scope: workplaceScope,
  reading: [source.power, source.reprisal],
  fields: {
    powerRelation: choice(
      '優越的な関係を背景とした言動',
      confirmed,
      '逆らいにくい関係かを確認します。上司だけでなく、専門知識のある同僚や集団の言動も対象になり得ます。',
    ),
    powerRange: choice(
      '業務上必要かつ相当な範囲を超える言動',
      confirmed,
      '目的、経緯、言い方や頻度などから確認します。適正な業務指導は含みません。',
    ),
    powerImpact: choice(
      '就業環境が害されている',
      confirmed,
      '苦痛により仕事に支障が生じるなど、平均的な労働者の感じ方も踏まえて確認します。',
    ),
  },
  inputRefs: () => [power, 'employmentMeasures.31.2'],
  run({ powerRelation, powerRange, powerImpact }, step) {
    return workplaceCheck(step, 'power', powerRelation, powerRange, powerImpact)
  },
})
const clientTest = rule({
  id: 'customercheck',
  area,
  name: '職場のカスハラに当たる3要素',
  question: '顧客の要求がカスタマーハラスメントに該当する条件は？',
  primary: client,
  scope: workplaceScope + '2026年10月1日施行の制度です。正当な申入れや合理的配慮の求めを一律に扱いません。',
  reading: [source.customercheck, source.customerstudy],
  fields: {
    clientRelation: choice(
      '顧客等による職場での言動',
      confirmed,
      '顧客・取引先・施設利用者など、事業主の事業に関係する人の言動かを確認します。',
    ),
    clientRange: choice(
      '社会通念上許容される範囲を超えた言動',
      confirmed,
      '業務の性質や経緯、要求の内容や方法を踏まえて確認します。苦情や配慮の求めだけでは判断できません。',
    ),
    clientImpact: choice(
      '就業環境が害されている',
      confirmed,
      '対応による苦痛や仕事への支障があるか、平均的な労働者の感じ方も踏まえて確認します。',
    ),
  },
  inputRefs: () => [client, 'employmentMeasures.33.2'],
  run({ clientRelation, clientRange, clientImpact }, step) {
    return workplaceCheck(step, 'customer', clientRelation, clientRange, clientImpact)
  },
})
const relief = {
  power: ['パワハラ', 'employmentMeasures.31.2', power],
  customer: ['カスハラ', 'employmentMeasures.33.2', client],
  sexual: ['職場のセクハラ', 'equality.11.2', 'equality.11.1'],
  job: ['求職活動等でのセクハラ', 'equality.13.2', 'equality.13.1'],
  pregnancy: ['職場の妊娠・出産等に関する言動', 'equality.15.2', 'equality.15.1'],
} as const
const response = rule({
  id: 'reportharm',
  area,
  name: 'ハラスメント相談・事実の説明と不利益取扱い',
  question: '職場のハラスメントを相談したり調査に協力したりしたことを理由に解雇できる？',
  primary: 'employmentMeasures.31.2',
  scope:
    '2026年10月1日以降の各制度による雇用中の労働者の保護を扱います。求職者本人の採否、社外機関への通報、事実認定や解雇の最終的な効力は別に確認します。',
  reading: [source.reprisal, source.customerhelp, source.sexguide],
  fields: {
    reportTopic: choice('どの相談への対応か', {
      power: 'パワハラ',
      customer: 'カスハラ',
      sexual: '職場のセクハラ',
      job: '求職活動等でのセクハラ',
      pregnancy: '職場の妊娠・出産等に関する言動',
      review: unsure,
    }),
    reportAction: choice('不利益の理由とされた行動', {
      report: '雇用されている労働者が事業主に相談した',
      witness: '労働者が事業主の相談対応に協力して事実を述べた',
      applicant: '求職者本人が相談した',
      review: unsure,
    }),
    reportConsequence: choice('事業主の対応と因果関係', {
      because: 'その行動を理由に解雇・降格など不利益な取扱い',
      timing: '時期が近いが理由は未確認',
      review: unsure,
    }),
  },
  inputRefs: ({ reportTopic }) =>
    reportTopic && reportTopic !== 'review'
      ? [relief[reportTopic][1], relief[reportTopic][2]]
      : [
          'employmentMeasures.31.2',
          'employmentMeasures.33.2',
          'equality.11.2',
          'equality.13.2',
          'equality.15.2',
        ],
  run({ reportTopic, reportAction, reportConsequence }, step) {
    if (reportTopic === 'review')
      return hold(
        step,
        '何について誰が相談に関わったかを確認します。',
        'employmentMeasures.31.2',
        'employmentMeasures.33.2',
        'equality.11.2',
        'equality.13.2',
        'equality.15.2',
      )
    const [name, ref, topic] = relief[reportTopic]
    step('相談の種類', name + 'の相談への対応です。', topic)
    if (
      reportAction === 'applicant' ||
      reportAction === 'review' ||
      (reportTopic === 'job' && reportAction === 'report')
    )
      return hold(
        step,
        '求職者本人の相談などは、雇用中の労働者による相談や事実の説明への保護と分けて確認します。求職活動等に関するこの規定では、対応に協力して事実を述べた労働者が対象です。',
        ref,
        topic,
      )
    if (reportConsequence !== 'because')
      return hold(
        step,
        '相談との時間的な前後だけでは判断できません。どのような扱いを受け、何が理由とされたかを確認します。',
        ref,
      )
    step(
      '不利益取扱いの理由',
      (reportAction === 'report' ? '事業主への相談' : '事業主の相談対応に協力して事実を述べたこと') +
        'を理由とした扱いです。',
      ref,
    )
    return result(
      'calculated',
      'この理由による解雇などの不利益取扱いは禁止です',
      '相談の記録や対応の経緯、事業主が示した理由を保管し、労働局などで具体的な事情を確認してください。',
      { banned: 1 },
    )
  },
})

const shortKind = choice(
  '雇用契約の区分',
  {
    short: '短時間労働者に該当',
    fixed: '有期雇用労働者に該当',
    both: '短時間かつ有期',
    other: 'どちらでもない・適用除外',
    review: unsure,
  },
  '同じ事業所の通常の労働者より週の所定労働時間が短いか、期間の定めがある契約かを確認します。',
)
const partScope =
  'パートタイム・有期雇用労働法上の短時間・有期雇用労働者について確認します。公務員や船員、派遣先の比較、具体的な金額や契約の効力の判断は対象外です。'
const partRule = rule({
  id: 'equalpart',
  area,
  name: 'パート・有期の均等待遇',
  question: 'パートでも正社員と同じ仕事なら均等待遇の対象？',
  primary: equal,
  scope: partScope + '対比する通常の労働者が特定できている前提です。',
  reading: [source.partEqual, source.part],
  fields: {
    shortKind,
    sameDuties: choice('業務と責任の程度', {
      same: '業務内容も責任の程度も同じ',
      different: '業務内容か責任の程度に違いがある',
      review: unsure,
    }),
    sameRange: choice(
      '今後の職務・配置の変更範囲',
      {
        same: '雇用終了まで職務・配置の変更範囲も同じ見込み',
        different: '職務・配置の変更範囲に違いがある見込み',
        review: unsure,
      },
      '現在の勤務地の一致だけで判断せず、事業所の慣行や今後の転勤、異動などを確認します。',
    ),
  },
  inputRefs: () => [equal, balance, 'partTime.2.1', 'partTime.2.2', 'partTime.29.1'],
  run({ shortKind, sameDuties, sameRange }, step) {
    if (shortKind === 'other' || shortKind === 'review')
      return hold(
        step,
        '雇用区分と法律の適用範囲を先に確認します。',
        'partTime.2.1',
        'partTime.2.2',
        'partTime.29.1',
      )
    step('対象の労働者', '短時間または有期雇用の労働者として確認します。', 'partTime.2.1', 'partTime.2.2')
    if (sameDuties === 'review' || sameRange === 'review')
      return hold(
        step,
        '通常の労働者と比較して、仕事の内容、責任の程度、将来の職務や配置の変更範囲を確認します。',
        equal,
        balance,
      )
    const eligible = sameDuties === 'same' && sameRange === 'same'
    step(
      '業務・責任',
      sameDuties === 'same' ? '仕事内容と責任の程度が同じです。' : '仕事内容か責任の程度に相違があります。',
      balance,
      equal,
    )
    step(
      '変更の範囲',
      sameRange === 'same'
        ? '雇用終了まで職務・配置の変更範囲が同じ見込みです。'
        : '職務・配置の変更範囲が異なる見込みです。',
      equal,
    )
    if (!eligible)
      step(
        '均衡待遇',
        '待遇ごとに、その性質や目的、仕事の内容や配置の変更範囲などを考慮して、不合理な相違がないか確認します。',
        balance,
      )
    step('本人からの請求', '待遇差の内容や理由は事業主に説明を求められます。', explanations)
    return result(
      'calculated',
      eligible
        ? '通常の労働者と同視すべき条件を満たします'
        : '9条の条件はそろいません。次は8条の均衡待遇を確認します',
      eligible
        ? '短時間・有期であることを理由とする待遇ごとの差別は禁止です。個別の差の理由は説明を求められます。'
        : '待遇の差がそのまま認められるわけではありません。通常の労働者との違いや理由を聞けます。',
      { eligible: Number(eligible) },
    )
  },
})
const explaining = rule({
  id: 'explainpart',
  area,
  name: 'パート・有期の待遇差の説明',
  question: '有期社員は正社員との待遇差の理由を説明してもらえる？',
  primary: explanations,
  scope: partScope,
  reading: [source.part, source.partEqual],
  fields: {
    shortKind,
    explainWhen: choice('説明を求める場面', {
      hire: '雇入れ時の雇用管理上の措置',
      request: '本人が待遇差や決め方について説明を求めた',
      harm: '説明を求めたことを理由に不利益な取扱い',
      review: unsure,
    }),
  },
  inputRefs: () => [start, explanations, retaliate, 'partTime.2.1', 'partTime.2.2', 'partTime.29.1'],
  run({ shortKind, explainWhen }, step) {
    if (shortKind === 'other' || shortKind === 'review')
      return hold(
        step,
        '短時間・有期雇用労働者に該当するか、適用除外がないか確認します。',
        'partTime.2.1',
        'partTime.2.2',
        'partTime.29.1',
      )
    if (explainWhen === 'review')
      return hold(
        step,
        '雇い入れた時、説明を求めた時、その後の扱いを分けて確認します。',
        start,
        explanations,
        retaliate,
      )
    const onHiring = explainWhen === 'hire'
    const penalty = explainWhen === 'harm'
    const detail = penalty
      ? '待遇の違いなどの説明を求めたことを理由に、解雇などの不利益な取扱いをすることは禁止されています。'
      : onHiring
        ? '第8条から第13条の事項で講じる措置について、法定の除外事項を除き、事業主は速やかに内容を説明します。'
        : '待遇の相違の内容と理由、待遇決定時に考慮した事項について、事業主が本人の求めに応じて説明します。'
    step(
      onHiring ? '雇入れ時' : penalty ? '説明を求めた後' : '本人の求め',
      detail,
      onHiring ? start : penalty ? retaliate : explanations,
    )
    if (explainWhen === 'request')
      step('不利益取扱いの禁止', '説明を求めたことを理由に、不利益に扱うことは禁止されています。', retaliate)
    return result(
      'calculated',
      penalty
        ? '説明を求めたことによる不利益取扱いは禁止です'
        : onHiring
          ? '雇入れ時に措置の内容を説明する必要があります'
          : '待遇差やその理由などの説明を受けられます',
      detail,
      { paragraph: penalty ? 3 : onHiring ? 1 : 2 },
    )
  },
})

const unionScope =
  '一般の民間企業と労働組合法上の労働組合を前提に、不当労働行為のうち指定した類型を確認します。争いのある事実、使用者性・組合資格や救済の可否は労働委員会などで確認してください。'
const unionHarm = rule({
  id: 'unionharm',
  area,
  name: '組合加入などを理由とする不利益取扱い',
  question: '労働組合に加入したことを理由に不利益に扱われたら？',
  primary: unfair,
  scope: unionScope,
  reading: [source.order2],
  fields: {
    unionActivity: choice('不利益の理由となった行動', {
      member: '組合員である・労組に加入した',
      organize: '労組への加入や結成を試みた',
      lawful: '労働組合の正当な行為をした',
      petition: '労働委員会に不当労働行為の救済を申し立てた',
      review: unsure,
    }),
    unionHarm: choice('扱いと理由', {
      because: 'そのことを理由に使用者から不利益な取扱いを受けた',
      timing: '時期は近いが理由は不明',
      other: '別の理由・不利益か不明',
      review: unsure,
    }),
  },
  inputRefs: () => [unfair, remedies, 'union.27.2'],
  run({ unionActivity, unionHarm }, step) {
    if (unionActivity === 'review' || unionHarm !== 'because')
      return hold(
        step,
        '労組に関するどんな行動があり、不利益とどう結び付いているかを確認します。時期だけでは決まりません。',
        unfair,
        remedies,
      )
    const item = unionActivity === 'petition' ? 4 : 1
    step(
      '不当労働行為の類型',
      item === 4
        ? '救済申立てを理由とする不利益取扱いです。'
        : '組合員であること、加入・結成の試み、正当な組合活動を理由とする不利益取扱いです。',
      unfair,
    )
    step(
      '救済の相談',
      '労働委員会への申立てには期間制限があります。行為の日、継続する行為なら終了日を記録し、早めに確認してください。',
      remedies,
      'union.27.2',
    )
    return result(
      'calculated',
      '労働組合法7条' + item + '号で禁止される不利益取扱いです',
      '不利益な扱いとその理由が確認できている前提です。使用者とのやり取り、変更前後の記録を保管してください。',
      { item },
    )
  },
})
const bargain = rule({
  id: 'bargain',
  area,
  name: '労働組合との団体交渉の拒否',
  question: '会社は労働組合の団体交渉を正当な理由なく断れる？',
  primary: unfair,
  scope: unionScope + '交渉の対象事項、拒否理由の正当性や不誠実な対応の事実認定はしません。',
  reading: [source.order1],
  fields: {
    bargainingParty: choice('交渉を求めた人', {
      representative: 'その使用者が雇用する労働者の代表者',
      individual: '個人として面談を求めた',
      review: unsure,
    }),
    bargainingReason: choice(
      '団体交渉への対応',
      {
        without: '正当な理由がない拒否と確認済み',
        with: '正当な理由がある拒否と確認済み',
        disputed: '理由の正当性に争いがある・日程調整中',
        review: unsure,
      },
      '会社が理由を述べただけで、正当な理由があると決めないでください。',
    ),
  },
  inputRefs: () => [unfair, remedies, 'union.27.2'],
  run({ bargainingParty, bargainingReason }, step) {
    if (bargainingParty !== 'representative' || !['with', 'without'].includes(bargainingReason))
      return hold(
        step,
        '雇用する労働者の代表者との団体交渉か、拒否の事実と理由がどう評価されるかを個別に確認します。',
        unfair,
        remedies,
      )
    const banned = bargainingReason === 'without'
    step(
      '団体交渉の拒否',
      banned
        ? '雇用する労働者の代表者との団体交渉を正当な理由なく拒む前提です。'
        : '団体交渉を拒む正当な理由が確認された前提です。',
      unfair,
    )
    return result(
      'calculated',
      banned ? '労働組合法7条2号で禁止される拒否です' : '正当な理由のない拒否には当たりません',
      '拒否の正当性についての判断は含みません。申入れと回答の記録を持って労働委員会などに相談できます。',
      { banned: Number(banned) },
    )
  },
})
const ballot = rule({
  id: 'strikevote',
  area,
  name: 'ストライキの直接無記名投票と過半数',
  question: 'ストライキの直接無記名投票では何人の賛成が必要？',
  primary: vote,
  scope:
    '労働組合法5条2項8号で規約に定める最低限の多数条件です。全員が投票し全票有効、規約が過半数と定めた場合に限ります。争議行為の適法性や手続全体の有効性は扱いません。',
  reading: [source.union],
  fields: {
    voteMethod: choice(
      '規約・投票の前提',
      {
        members: '組合員全員が直接無記名で投票',
        delegates: '直接無記名で選挙された代議員全員が直接無記名で投票',
        stricter: '規約で3分の2など別の要件がある',
        other: '挙手・記名・棄権・無効票などがある',
        review: unsure,
      },
      '上の2つは規約で過半数としており、全員が有効な票を投じた場合です。',
    ),
    voteMembers: integer(
      '投票した全員の人数',
      '人',
      1,
      10000000,
      '代議員による場合は、その代議員の人数です。',
    ),
    voteYes: integer('賛成した人数', '人', 0, 10000000),
  },
  inputRefs: () => [vote],
  incompleteReview({ voteMethod }) {
    if (voteMethod && voteMethod !== 'members' && voteMethod !== 'delegates')
      return {
        reason: '全員投票・全票有効で規約が過半数という前提を確認できません。',
        detail: voteMessage(voteMethod),
        refs: [vote],
      }
  },
  run({ voteMethod, voteMembers, voteYes }, step) {
    if (voteMethod !== 'members' && voteMethod !== 'delegates')
      return hold(step, voteMessage(voteMethod), vote)
    if (voteYes > voteMembers)
      return invalid('賛成した人数が投票者の総数より多くなっています。', 'voteMembers', 'voteYes')
    const minimum = Math.floor(voteMembers / 2) + 1,
      ok = voteYes >= minimum
    step(
      '規約の前提',
      (voteMethod === 'members' ? '組合員' : '直接無記名投票で選ばれた代議員') +
        'の全員が直接無記名で投票し、全票有効で規約は過半数と確認しました。',
      vote,
    )
    step(
      '過半数の人数',
      voteMembers.toLocaleString('ja-JP') +
        '人の半数を超える最少の整数は' +
        minimum.toLocaleString('ja-JP') +
        '人です。',
      vote,
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '賛成が過半数に達しています' : '賛成が過半数に達していません',
      '組合規約に記載すべき多数条件だけの比較です。手続やストライキ自体の適法性は別に確認してください。',
      { minimum, shortfall: Math.max(0, minimum - voteYes) },
    )
  },
})
function voteMessage(kind: string) {
  return kind === 'stricter'
    ? '過半数よりも厳しい要件などが規約にある場合は、規約に定めた要件で確認します。'
    : '直接無記名投票、代議員の選出方法、規約の要件と母数、棄権や無効票の有無を確認します。'
}
export const equalityRules = [
  clinic,
  pregnantDismissal,
  sex,
  powerTest,
  clientTest,
  response,
  partRule,
  explaining,
  unionHarm,
  bargain,
  ballot,
]
