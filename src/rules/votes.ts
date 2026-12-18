import { choice, integer, invalid, result, review, rule, scope } from '../engine.ts'
export const third = (count: number) => Math.ceil(count / 3)
export const twoThirds = (count: number) => Math.ceil((2 * count) / 3)
export const majority = (count: number) => Math.floor(count / 2) + 1
const area = '公法'
const seats = integer('当該議院の総議員数', '人', 1, 10000)
const present = integer('出席議員数', '人', 0, 10000)
const quorum = rule({
  id: 'quorum',
  area,
  name: '国会の定足数',
  primary: 'constitution.56.1',
  question: '議院の定足数を満たす？',
  scope:
    '各議院で総議員数を確定した後の出席数だけを検査します。欠員の取扱い、議事の内容や可否同数の議決等は対象外です。',
  fields: { seats, present },
  run({ seats, present }, step) {
    if (present > seats) return invalid('総議員数を超える出席議員数です。', 'present', 'seats')
    const needed = third(seats),
      met = present >= needed
    step(
      '総議員の3分の1以上',
      seats + '人 ÷ 3 の端数を切り上げると' + needed + '人です。',
      'constitution.56.1',
    )
    return result(
      met ? 'met' : 'unmet',
      met ? '定足数を満たします' : needed - present + '人不足しています',
      '出席' + present + '人、必要な出席は' + needed + '人です。',
      { needed, met: Number(met) },
    )
  },
})
const repass = rule({
  id: 'repass',
  area,
  name: '衆議院の再可決',
  primary: 'constitution.59.2',
  question: '法律案の再可決に必要な出席・賛成数を満たす？',
  scope:
    '衆議院可決後に参議院が異なる議決をした法律案を想定します。みなし否決の手続、両院協議会や法律の成立自体は扱いません。',
  fields: { seats, present, yes: integer('再議決の賛成数', '人', 0, 10000) },
  run({ seats, present, yes }, step) {
    if (yes > present)
      return invalid('賛成' + yes + '人が出席' + present + '人を上回っています。', 'yes', 'present')
    if (present > seats)
      return invalid('出席' + present + '人が総議員' + seats + '人を上回っています。', 'present', 'seats')
    const minimum = third(seats),
      needed = twoThirds(present)
    const met = present >= minimum && yes >= needed
    step('定足数', '総議員の3分の1以上、' + minimum + '人の出席が必要です。', 'constitution.56.1')
    step('出席議員の3分の2以上', present + '人の3分の2以上は' + needed + '人以上です。', 'constitution.59.2')
    return result(
      met ? 'met' : 'unmet',
      present < minimum
        ? '定足数が不足しています'
        : met
          ? '再可決の人数要件を満たします'
          : '賛成数が不足しています',
      '議員総数で定足数を、出席議員数で賛成数を計算しました。',
      { minimum, needed, met: Number(met) },
    )
  },
})
const amendment = rule({
  id: 'amendment',
  area,
  name: '憲法改正の発議',
  primary: 'constitution.96.1',
  question: '衆参それぞれで発議の賛成数を満たす？',
  scope:
    '各議院の総議員数に対する賛成者数だけを検査します。国民投票での承認や改正手続全体の成否は判定しません。',
  fields: {
    lower: integer('衆議院の総議員数', '人', 1, 10000),
    lowerYes: integer('衆議院の賛成数', '人', 0, 10000),
    upper: integer('参議院の総議員数', '人', 1, 10000),
    upperYes: integer('参議院の賛成数', '人', 0, 10000),
  },
  run({ lower, lowerYes, upper, upperYes }, step) {
    if (lowerYes > lower) return invalid('衆議院の賛成数が総議員数を超えています。', 'lowerYes', 'lower')
    if (upperYes > upper) return invalid('参議院の賛成数が総議員数を超えています。', 'upperYes', 'upper')
    const lowerMin = twoThirds(lower),
      upperMin = twoThirds(upper)
    const met = lowerYes >= lowerMin && upperYes >= upperMin
    step(
      '衆議院の必要数',
      lower + '人の3分の2以上で' + lowerMin + '人以上。賛成' + lowerYes + '人。',
      'constitution.96.1',
    )
    step(
      '参議院の必要数',
      upper + '人の3分の2以上で' + upperMin + '人以上。賛成' + upperYes + '人。',
      'constitution.96.1',
    )
    return result(
      met ? 'met' : 'unmet',
      met ? '両院で人数要件を満たします' : '両院の人数要件がそろっていません',
      '両院の合算ではなく、院ごとに賛成数を比較します。',
      { lowerMin, upperMin, met: Number(met) },
    )
  },
})
const stock = rule({
  id: 'stock',
  area: '会社',
  name: '株主総会の決議',
  primary: 'company.309.1',
  question: '株主総会の普通決議・特別決議の議決権数は足りる？',
  scope:
    '会社法第309条第1項・第2項の原則を、株主数ではなく議決権数で評価します。定款の変更要件、役員選任等の特則、特殊決議や決議の有効性は対象外です。',
  fields: {
    kind: choice('決議の種類', { ordinary: '普通決議（第1項）', special: '特別決議（第2項）' }),
    total: integer('行使可能な議決権総数', '個', 1, 1e12),
    attending: integer('出席株主の議決権数', '個', 0, 1e12),
    votes: integer('賛成の議決権数', '個', 0, 1e12),
    applicability: scope('定款・決議の前提', '定款の別段の定め・特則なし', '定款や議案に特則・不明点がある'),
  },
  inputRefs: ({ kind }) =>
    kind ? [kind === 'special' ? 'company.309.2' : 'company.309.1'] : ['company.309.1', 'company.309.2'],
  run({ kind, total, attending, votes, applicability }, step) {
    if (attending > total)
      return invalid('出席した議決権数が行使可能な総数を上回っています。', 'attending', 'total')
    if (votes > attending)
      return invalid('賛成した議決権数が出席した議決権数を上回っています。', 'votes', 'attending')
    if (applicability === 'review') {
      step(
        '要件の特則',
        '定款の割合、特殊決議の要件等を確認します。',
        'company.309.1',
        'company.309.2',
        'company.309.3',
        'company.309.4',
      )
      return review('議案の種類と定款の定めにより、出席・賛成の要件が変わります。')
    }
    const ref = kind === 'ordinary' ? 'company.309.1' : 'company.309.2'
    const minimum = majority(total),
      needed = kind === 'ordinary' ? majority(attending) : twoThirds(attending)
    const met = attending >= minimum && votes >= needed
    step('定足数の確認', '行使可能な' + total + '個の過半数は' + minimum + '個以上です。', ref)
    step(
      '賛成数の確認',
      '出席' +
        attending +
        '個の' +
        (kind === 'ordinary' ? '過半数' : '3分の2以上') +
        'は' +
        needed +
        '個以上です。',
      ref,
    )
    return result(
      met ? 'met' : 'unmet',
      attending < minimum ? '定足数に届きません' : met ? '議決権数の要件を満たします' : '賛成数に届きません',
      '議決権総数で出席要件を、出席した議決権数で賛成要件を確認しました。',
      { minimum, needed, met: Number(met) },
    )
  },
})
export const voteRules = [quorum, repass, amendment, stock]
