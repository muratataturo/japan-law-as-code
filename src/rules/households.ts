import { choice, conditionalRule, date, invalid, result, review, rule, scope } from '../engine.ts'
import { gate } from './applicability.ts'
import { afterMonth, dayAfter, displayDate as show, fiscalEnd, lastDay, month, ym } from './dates.ts'
import { medicalGuides } from './medical.ts'

export const householdSources = {
  care: {
    title: 'さいたま市　65歳の誕生日の例と介護保険料の算定開始月',
    url: 'https://www.city.saitama.lg.jp/002/003/003/001/001/p117539.html',
  },
  april: {
    title: '高島市　4月1日に65歳を迎える人の3月分と4月分',
    url: 'https://www.city.takashima.lg.jp/soshiki/kenkofukushibu/chojukaigoka/1/1/1444.html',
  },
  join: {
    title: '中野区　職場の資格喪失日や扶養削除日と国保の届出',
    url: 'https://www.city.tokyo-nakano.lg.jp/kurashi/hoken/tetsuduki/kanyu.html',
  },
  leave: {
    title: '波佐見町　勤務先の保険の資格取得日以降の受診（問13）',
    url: 'https://www.town.hasami.lg.jp/kiji0031242/index.html',
  },
  return: {
    title: '横浜市　国民健康保険の給付費を返還する場合',
    url: 'https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/kokuho/sonota4/henkan.html',
  },
  end: {
    title: '協会けんぽ　任意継続の満了・再就職と資格喪失',
    url: 'https://www.kyoukaikenpo.or.jp/faq/voluntary_continuation/009/',
  },
  request: {
    title: '協会けんぽ岩手支部　資格喪失を申し出た場合の例',
    url: 'https://www.kyoukaikenpo.or.jp/shibu/iwate/public_relations/013/',
  },
  increase: {
    title: '太宰府市　第2子以降の出生の額改定請求と15日以内の扱い',
    url: 'https://www.city.dazaifu.lg.jp/site/navi/1700.html',
  },
  second: {
    title: '文京区　第2子以降の出生による額改定の申請',
    url: 'https://www.city.bunkyo.lg.jp/b022/p001470.html',
  },
  support: {
    title: '萩市　就職・進学と多子加算の認定',
    url: 'https://www.city.hagi.lg.jp/soshiki/35/h69692.html',
  },
  change: {
    title: '静岡市　監護や生計費の負担状況に変更があったとき',
    url: 'https://www.city.shizuoka.lg.jp/s2873/s009123.html',
  },
} as const
const g = householdSources
const health = '医療・介護',
  child = '子育て'
const range =
  'この試算は2024年以降の出来事を現在の規定に当てはめます。過去の取扱いや将来の制度は窓口で確認してください。'
const recent = (d: string) => d >= '2024-01-01' && d <= '2197-12-31'
const calendar = ['civil.143.1', 'civil.143.2'] as const
const aging = ['age.body.1', 'age.body.2', ...calendar] as const
const careGate = gate(
  '住所地特例、転出入、適用除外や資格の中断がある場合は、市区町村の介護保険担当に確認してください。',
  'nursingInsurance.9.1',
  'nursingInsurance.129.2',
)
const careturn = rule({
  id: 'careturn',
  area: health,
  name: '65歳の介護保険料の開始月',
  question: '65歳になると第1号の介護保険料は何月分から？',
  scope:
    '同じ市区町村に住み続け、年度末まで通常の第1号被保険者となる場合。さいたま市等の月割りの例で、最初の年度の算定月を数えます。納付回数や金額、年金天引きの開始は別です。',
  primary: 'nursingInsurance.9.1',
  reading: [g.care, g.april, medicalGuides.nurse],
  fields: {
    applicability: scope(
      '居住と保険の条件',
      '同じ市区町村に住み、通常の月割りで年度末まで加入',
      '転居・中断・住所地特例・未確認など',
    ),
    born: date('65歳を迎える人の生年月日', '本人を特定する情報は添えず、年月日だけで試算できます。'),
  },
  incompleteReview: careGate.hold,
  run({ applicability, born }, step) {
    if (applicability === 'review') return careGate.stop(step)
    if (born < '1959-01-01' || born > '2132-12-31') return review(range)
    const reached = lastDay(born, 65 * 12)
    if (!recent(reached)) return review(range)
    const start = month(reached),
      end = fiscalEnd(reached)
    const m = Number(start.slice(5, 7))
    const months = m <= 3 ? 4 - m : 16 - m
    step(
      '65歳に達する日',
      `${show(reached)}です。1日生まれは前の月の末日、うるう日生まれで応当日がない年は2月末日です。`,
      ...aging,
    )
    step(
      '第1号の保険料を数え始める月',
      `65歳に達する日の属する${ym(start)}分からです。具体的な保険料は市区町村の条例で決まります。`,
      'nursingInsurance.9.1',
      'nursingInsurance.10.1',
      'nursingInsurance.129.2',
    )
    step(
      '年度内の月数',
      `${ym(start)}から${ym(end)}まで${months}か月分。納付書の発送月や支払回数とは区別します。`,
      'nursingInsurance.129.2',
    )
    return result(
      'calculated',
      `第1号の介護保険料は${ym(start)}分からです`,
      `最初の年度は${ym(end)}までの${months}か月分です。納付方法や天引きの開始は市区町村の通知で確認してください。`,
      { reached, start, end, months },
    )
  },
})
const covers = ['nationalHealth.5.1', 'nationalHealth.6.1', 'nationalHealth.7.1'] as const
const joinGate = gate(
  '保険の資格喪失日と時刻、ほかの加入先、転居や適用除外の有無を確認してください。退職日しか分からないときは退職後の届出を選んでください。',
  ...covers,
)
const nhistart = rule({
  id: 'nhistart',
  area: health,
  name: '資格喪失日からの国保加入',
  question: '家族の扶養を抜けた日や健康保険の資格喪失日から国保の届出の14日目はいつ？',
  primary: 'nationalHealth.7.1',
  scope:
    '職場の保険や被扶養者の資格を午前0時に失い、同日から市町村国保に入る場合。資格を失った日を含めて数えます。窓口の休み、国保組合や遡及の扱いは個別に確認します。',
  reading: [medicalGuides.local, g.join, medicalGuides.nhi],
  fields: {
    applicability: scope(
      '前の資格と加入先',
      '午前0時に前の資格を失い、同日から市町村国保',
      '別の保険・転居・日中の変更・不明など',
    ),
    lostOn: date(
      '前の保険の資格喪失日',
      '資格喪失証明書の資格喪失日や扶養削除日です。退職日・証明書の発行日と取り違えないでください。',
    ),
  },
  incompleteReview: joinGate.hold,
  inputRefs: () => [...covers, 'nationalHealthRules.3.1'],
  run({ applicability, lostOn }, step) {
    if (applicability === 'review') return joinGate.stop(step)
    if (!recent(lostOn)) return review(range)
    const day14 = dayAfter(lostOn, 13)
    step(
      'ほかの医療保険の資格がなくなった日',
      `${show(lostOn)}から市町村国保の資格を取得します。資格喪失日からさらに1日進めません。`,
      ...covers,
    )
    step(
      '資格取得日を1日目とする',
      `午前0時の切り替えなので、${show(lostOn)}を含めて14日以内に、世帯主が住所地の市区町村に届け出ます。`,
      'nationalHealth.9.1',
      'nationalHealthRules.3.1',
      'civil.140.1',
    )
    return result(
      'calculated',
      `国保加入の届出の14日目は${show(day14)}です`,
      `国保の資格は${show(lostOn)}からです。休庁日などの扱いは早めに住所地へ確認してください。`,
      { start: lostOn, day14 },
    )
  },
})
const exitGate = gate(
  '勤務先の健康保険の資格取得日、給付の可否を確認してください。後期高齢者医療、転居、適用除外や他の制度への切り替えは個別に扱います。',
  'nationalHealth.6.1',
  'nationalHealth.8.1',
  'nationalHealth.56.1',
)
const nhiexit = rule({
  id: 'nhiexit',
  area: health,
  name: '就職時に国保で受診できる最終日',
  question: '就職で職場の健康保険に入ると国保で受診できるのはいつまで？',
  primary: 'nationalHealth.56.1',
  scope:
    '市町村国保から健康保険法の通常の被保険者・被扶養者となり、加入日から新しい保険の療養の給付を受けられる場合。転居、日雇特例、労災、給付の差額などは除きます。',
  reading: [g.leave, g.return, medicalGuides.nhi],
  fields: {
    applicability: scope(
      '新しい健康保険での給付',
      '通常の職場の健康保険で、本人か被扶養者として加入日から給付を受けられる',
      'ほかの制度・転居・給付の可否が不明など',
    ),
    joinedOn: date(
      '職場の健康保険の資格取得日',
      '資格情報に記載された日です。通知を受け取った日ではありません。',
    ),
  },
  incompleteReview: exitGate.hold,
  run({ applicability, joinedOn }, step) {
    if (applicability === 'review') return exitGate.stop(step)
    if (!recent(joinedOn)) return review(range)
    const lastUse = dayAfter(joinedOn, -1),
      statutoryLoss = dayAfter(joinedOn)
    step(
      '医療機関で使う保険',
      `${show(joinedOn)}から職場の健康保険を使います。その給付を受けられるとき、国保から重ねて療養の給付は受けられません。`,
      'nationalHealth.56.1',
    )
    step(
      '国保法8条の資格喪失との違い',
      `この条件で8条1項の「翌日」は${show(statutoryLoss)}です。国保で受診できるのは新しい保険の加入日前日までです。`,
      'nationalHealth.6.1',
      'nationalHealth.8.1',
      'nationalHealth.56.1',
    )
    step(
      '脱退の届出',
      '世帯主が原則14日以内に市区町村へ。資格取得日が分かる資料を用意し、加入後に国保で受診していれば伝えてください。',
      'nationalHealth.9.1',
      'nationalHealthRules.13.1',
    )
    return result(
      'calculated',
      `国保を使えるのは${show(lastUse)}までです`,
      `${show(joinedOn)}からは職場の健康保険です。脱退届も必要です。国保で受診済みなら医療機関と両方の保険者に相談してください。`,
      { lastUse, switchOn: joinedOn, statutoryLoss },
    )
  },
})

const endGate = gate(
  '任意継続の満了日、保険者が申出を受理した日、新しい資格の取得日のどれが基準か確認してください。保険料未納、75歳到達、死亡、複数の理由が重なる場合などはこの計算の対象外です。',
  'health.38.1',
)
const volend = conditionalRule({
  id: 'volend',
  area: health,
  name: '任意継続の最終日と資格喪失日',
  question: '任意継続は2年の満了、終了の申出、再就職でそれぞれいつまで使える？',
  primary: 'health.38.1',
  reading: [g.end, g.request, medicalGuides.extend],
  scope:
    '協会けんぽの任意継続で、選んだ理由だけで資格を失う場合。本人の申出は保険者の受理日、再就職は健康保険の資格取得日を使います。未納などの別の喪失事由は除きます。',
  fields: {
    applicability: choice('任意継続が終わる理由', {
      expires: '途中の変更がなく2年で満了',
      request: '本人がやめる申出をし、保険者が受理済み',
      employee: '再就職先の健康保険の資格を取得',
      review: '保険料の未納・75歳・理由が重なる・不明など',
    }),
    volFrom: date('任意継続の資格取得日', '任意継続そのものの開始日を確認します。'),
    acceptedOn: date('終了申出の受理日', '保険者が受理した日です。郵送した日とは限りません。'),
    joinedOn: date('再就職先の健康保険の資格取得日'),
  },
  inactive: ({ applicability }) =>
    applicability === 'expires'
      ? ['acceptedOn', 'joinedOn']
      : applicability === 'request'
        ? ['volFrom', 'joinedOn']
        : applicability === 'employee'
          ? ['volFrom', 'acceptedOn']
          : ['volFrom', 'acceptedOn', 'joinedOn'],
  incompleteReview: endGate.hold,
  run({ applicability, volFrom, acceptedOn, joinedOn }, step) {
    let lostOn: string
    if (applicability === 'expires' && volFrom) {
      if (!recent(volFrom)) return review(range)
      lostOn = dayAfter(lastDay(volFrom, 24))
      step(
        '2年間の満了',
        `${show(volFrom)}から暦で2年。満了日の翌日に資格を失います。`,
        'health.38.1',
        'civil.140.1',
        ...calendar,
      )
    } else if (applicability === 'request' && acceptedOn) {
      if (!recent(acceptedOn)) return review(range)
      lostOn = afterMonth(acceptedOn)
      step(
        '本人の申出',
        `保険者が受理した${show(acceptedOn)}の月末まで加入し、翌月1日に資格を失います。`,
        'health.38.1',
      )
    } else if (applicability === 'employee' && joinedOn) {
      if (!recent(joinedOn)) return review(range)
      lostOn = joinedOn
      step(
        '再就職で健康保険に加入',
        `新しい被保険者になった${show(joinedOn)}当日に任意継続の資格を失います。`,
        'health.38.1',
      )
    } else return endGate.stop(step)
    const lastUse = dayAfter(lostOn, -1)
    return result(
      'calculated',
      `任意継続は${show(lastUse)}までです`,
      `${show(lostOn)}が資格喪失日です。${applicability === 'employee' ? '再就職先の健康保険に切り替え、協会けんぽに資格喪失を申し出てください。' : '次に入る健康保険を確認し、国保に入るときは喪失日が分かる書類で届け出てください。'}`,
      { lastUse, lostOn },
    )
  },
})
const increaseGate = gate(
  '新規の認定請求、公務員、転居、施設入所、受給者の変更、休庁日調整などがあるときは、支給元に確認してください。',
  'childPay.9.1',
  'childPay.9.2',
  'childPay.8.3',
)
const childmore = conditionalRule({
  id: 'childmore',
  area: child,
  name: '第2子以降の児童手当の増額月',
  question: '児童手当を受給中に第2子が生まれた。額改定請求で何月分から増える？',
  primary: 'childPay.9.1',
  reading: [g.increase, g.second, medicalGuides.child],
  scope:
    '2024年10月以降、すでに受給している人が第2子以降の出生で増額の認定を請求する場合。通常の個人受給で資格が続き、自治体の15日特例の案内に沿い、休庁日等の調整を要しない例です。',
  fields: {
    applicability: choice('児童手当を受給中の人の額改定請求', {
      planning: '受給中に出生。これから通常の増額請求をする',
      standard: '受給中に出生。市区町村で通常の増額請求を受理済み',
      review: '新規・公務員・休日調整・その他や不明',
    }),
    born: date('今回生まれた子の出生日'),
    applied: date(
      '額改定請求を受理された日',
      '出生届を出した日とは限りません。市区町村が受け付けた増額の請求日です。',
    ),
  },
  inactive: ({ applicability }) => (applicability === 'standard' ? [] : ['applied']),
  incompleteReview: increaseGate.hold,
  inputRefs: () => ['childPay.9.1', 'childPay.9.2', 'childPay.8.3', 'childPayRules.2.1'],
  run({ applicability, born, applied }, step) {
    if (applicability === 'review' || !born) return increaseGate.stop(step)
    if (applicability === 'planning') {
      if (born < '2024-10-01' || !recent(born)) return review('2024年10月以降の通常の申請期限を扱います。')
      const fifteenth = dayAfter(born, 15)
      step(
        '出生に伴う額改定請求',
        'すでに受給している場合も、増額の認定を請求してください。',
        'childPay.9.1',
        'childPayRules.2.1',
      )
      step(
        '15日目の目安',
        `出生日の翌日、${show(dayAfter(born))}から数えます。出生の翌月に入っても、この日までの請求で出生の翌月分から増額される例です。`,
        'childPay.9.2',
        'childPay.8.3',
      )
      return result(
        'calculated',
        `出生日の翌日から15日目は${show(fifteenth)}です`,
        '早めに市区町村へ請求し、休日の扱いも確認してください。受理日が決まったら増額の開始月も確認できます。',
        { fifteenth },
      )
    }
    if (!applied) return increaseGate.stop(step)
    if (applied < born)
      return invalid(
        '額改定請求の日が今回の出生日より前です。申請の種類と日付を確かめてください。',
        'applied',
        'born',
      )
    if (born < '2024-10-01' || !recent(applied))
      return review(
        '2024年10月以降の出生で、通常の申請期間の例を扱います。過去の制度や特別な申請期限は市区町村に確認してください。',
      )
    const fifteenth = dayAfter(born, 15),
      normal = afterMonth(applied)
    const exception = month(born) !== month(applied) && applied <= fifteenth
    const first = exception ? afterMonth(born) : normal
    step(
      '受給中の人の額改定請求',
      `原則は請求を受け付けた${ym(applied)}の翌月、${ym(normal)}分からの増額です。`,
      'childPay.9.1',
      'childPayRules.2.1',
    )
    step(
      '月をまたぐときの15日特例',
      `出生日の翌日から15日目は${show(fifteenth)}です。${exception ? '翌月に入り、この日までに請求したので出生の翌月分からです。' : month(applied) === month(born) ? '出生日と同じ月の請求です。' : '15日目を過ぎたため、原則の月からです。'}`,
      'childPay.9.2',
      'childPay.8.3',
    )
    return result(
      'calculated',
      `児童手当の増額は${ym(first)}分からの見込みです`,
      `${exception ? '月をまたぐ15日特例を使います。' : '請求の翌月分からです。'}実際の振込日や初回の支払額は支給元の通知で確認してください。`,
      { fifteenth, exception: Number(exception), first },
    )
  },
})
const support = 'childPayRules.1_3_2.2'
const rankRefs = ['childPay.3.1', 'childPay.6.2', support] as const
const rankGate = gate(
  '国内の通常の個人受給に限ります。監護相当の状況や生計費の負担が不明な場合、施設・留学・月途中の変化などは市区町村等の支給元に確認してください。',
  ...rankRefs,
)
const rankEnd = (born: string, age: number) => fiscalEnd(lastDay(born, age * 12))
const stage = (born: string, coveredDay: string) => {
  const m = month(coveredDay)
  return m <= rankEnd(born, 18) ? 'child' : m <= rankEnd(born, 22) ? 'adult' : 'over'
}
const rankDetails = ['dailyCare', 'livingCosts'] as const
const unsure = 'unknown'
const childrank = conditionalRule({
  id: 'childrank',
  area: child,
  name: '児童手当で上の子を数える条件',
  question: '就職や進学をした上の子も、この月の児童手当の多子加算で数えられる？',
  primary: 'childPay.6.2',
  reading: [g.support, g.change, medicalGuides.child],
  scope:
    '2024年10月以降の国内の通常の個人受給。上の子1人について、18歳年度末までは認定済みの支給対象児童、それ以後は月を通じて生活状況が変わらない場合の順位を確認。手当額や増減の反映月、申請の受理は別です。',
  fields: {
    applicability: scope(
      '上の子と受給者の条件',
      '国内の通常の個人受給。支給年齢内なら認定済みで、月内の変化なし',
      '施設・留学・状況の変化・認定未確認など',
    ),
    born: date('上の子の生年月日', '下の子や受給者の生年月日とは分けてください。'),
    coveredDay: date('確認したい月に含まれる日', '対象月から1日選んでください。年と月を使います。'),
    dailyCare: choice('日常の世話と必要な保護', {
      yes: '受給者が監護に相当する世話と必要な保護をしている',
      no: 'していない',
      unknown: '判断が難しい',
    }),
    livingCosts: choice('生活を支える負担', {
      yes: '受給者の収入で生活の全部か一部をまかない、それがないと今の生活水準を保てない',
      no: '受給者の収入に頼らず生活水準を維持できる',
      unknown: '分からない・確認したい',
    }),
  },
  inputRefs: () => [...rankRefs, ...aging],
  inactive: ({ born, coveredDay, dailyCare }) =>
    !born ||
    !coveredDay ||
    born < '1800-01-01' ||
    born > coveredDay ||
    !recent(coveredDay) ||
    coveredDay < '2024-10-01' ||
    stage(born, coveredDay) !== 'adult'
      ? [...rankDetails]
      : dailyCare && dailyCare !== 'yes'
        ? ['livingCosts']
        : [],
  incompleteReview: rankGate.hold,
  run({ applicability, born, coveredDay, dailyCare, livingCosts }, step) {
    if (applicability === 'review' || !born || !coveredDay) return rankGate.stop(step)
    if (month(born) > month(coveredDay))
      return invalid('対象月が上の子の出生月より前です。日付を確認してください。', 'coveredDay', 'born')
    if (
      coveredDay < '2024-10-01' ||
      !recent(coveredDay) ||
      born < '1800-01-01' ||
      month(born) === month(coveredDay)
    )
      return review(
        '2024年10月以降の通常の月を扱います。出生月の申請や対象期間外の扱いは支給元に確認してください。',
      )
    const last = rankEnd(born, 18),
      siblingEnd = rankEnd(born, 22)
    step(
      '18歳と22歳の年度末',
      `本人分の年齢の区切りは${show(last)}、順位に含める年齢の上限は${show(siblingEnd)}です。`,
      ...rankRefs,
      ...aging,
    )
    const band = stage(born, coveredDay)
    if (band === 'adult') {
      if (!dailyCare || dailyCare === unsure) return rankGate.stop(step)
      step(
        '日常の世話と必要な保護',
        dailyCare === 'yes'
          ? '受給者が監護に相当する世話と保護をしています。'
          : '監護に相当する世話と保護の条件を欠くため、生計費を確認しても条件はそろいません。',
        'childPay.6.2',
        support,
      )
      if (dailyCare === 'yes') {
        if (!livingCosts || livingCosts === unsure) return rankGate.stop(step)
        step(
          '受給者の収入による生計費の負担',
          livingCosts === 'yes'
            ? '受給者の収入が今の生活水準の維持に必要と確認しました。'
            : '受給者の収入がなくても生活水準を維持できます。',
          'childPay.6.2',
          support,
        )
      }
    }
    const sibling = band === 'adult' && dailyCare === 'yes' && livingCosts === 'yes'
    const counted = band === 'child' || sibling
    const note =
      band === 'child'
        ? '認定済みの支給対象児童として数えます。「年長のきょうだい」に重ねて入れません。'
        : band === 'over'
          ? '22歳に達した後の最初の3月31日を過ぎています。'
          : sibling
            ? '「年長のきょうだい」1人分です。本人分の手当はありません。確認書を支給元に提出してください。'
            : '日常の世話と生計費の負担の両方が必要です。就職・進学だけでは決まりません。'
    return result(
      counted ? 'met' : 'unmet',
      `${ym(coveredDay)}分の順位に${counted ? '含められます' : '含めません'}`,
      note,
      {
        last,
        siblingEnd,
        counted: Number(counted),
        paidChild: Number(band === 'child'),
        sibling: Number(sibling),
      },
    )
  },
})
const dropGate = gate(
  '就職だけでは減額の有無を決められません。監護や生計費の負担を続けている場合、対象児童がいなくなる場合、年齢による変更や時期が不明な場合は支給元に確認してください。',
  'childPay.6.2',
  support,
  'childPay.9.3',
)
const childdrop = rule({
  id: 'childdrop',
  area: child,
  name: '生計費の負担等が終わった後の児童手当の減額月',
  question: '上の子が自立して多子加算の要件がなくなると、児童手当の減額は何月分から？',
  primary: 'childPay.9.3',
  reading: [g.change, g.support],
  scope:
    '2024年10月以降、年長の子への監護相当の世話や生計費の負担が終わり、額の減少とその事由の発生日を確認済みで、下の子の児童手当が続く場合。誕生日や年度末による変更を除きます。',
  fields: {
    applicability: scope(
      '減額とその理由',
      '年齢以外で上の子を数えなくなり、減額と理由の発生日を確認済み',
      '就職しただけ・年齢・受給終了・未確認など',
    ),
    changedOn: date('減額の理由が発生した日', '届出の日や就職日をそのまま使わず、支給元で確認してください。'),
  },
  incompleteReview: dropGate.hold,
  run({ applicability, changedOn }, step) {
    if (applicability === 'review') return dropGate.stop(step)
    if (changedOn < '2024-10-01' || !recent(changedOn))
      return review('2024年10月分からの制度を前提にしています。対象期間外の扱いは支給元に確認してください。')
    const first = afterMonth(changedOn)
    step(
      '上の子を数える条件',
      '就職や別居だけでは決まりません。監護相当の世話や生活を支える負担が終わり、実際に額が減ると確認した場合です。',
      'childPay.6.2',
      support,
    )
    step(
      '事由が生じた月の翌月',
      `${ym(changedOn)}に事由が発生したため、${ym(first)}分から減額されます。届出の翌月を基準にはしません。`,
      'childPay.9.3',
    )
    step(
      '支給元への届出',
      '年齢による変更とは異なり、速やかに市区町村に額改定の届出をしてください。',
      'childPayRules.3.1',
    )
    return result(
      'calculated',
      `${ym(first)}分から減額の見込みです`,
      '速やかに市区町村へ届け出てください。振込や過払いの精算は支給元の案内で確認します。',
      { first },
    )
  },
})
export const householdsRules = [careturn, nhistart, nhiexit, volend, childmore, childrank, childdrop]
