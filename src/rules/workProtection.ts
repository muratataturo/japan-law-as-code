import { choice, integer, rule, review, invalid, result, type StepFn } from '../engine.ts'

const area = '労働'
const unsure = '分からない・ほかの事情がある'
const yen = (n: number) => n.toLocaleString('ja-JP') + '円'
export const workProtectionSources = {
  penalty: {
    title: '厚生労働省　不良品ごとの定額賠償と実際の損害',
    url: 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/koyou/q6.html',
  },
  offset: {
    title: '厚生労働省　損害賠償と賃金控除の例外',
    url: 'https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/koyou/q8.html',
  },
  limit: {
    title: '大阪労働局　賃金・退職金・賞与関係 Q7　減給の制裁',
    url: 'https://jsite.mhlw.go.jp/osaka-roudoukyoku/yokuaru_goshitsumon/shurouchu/tingin.html',
  },
  single: {
    title: '山梨労働局　減給の制裁と上限',
    url: 'https://jsite.mhlw.go.jp/yamanashi-roudoukyoku/kantoku/roudoukijun/29.html',
  },
  pay: {
    title: '厚生労働省「賃金の額と支払方法」',
    url: 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/chingin/q7.html',
  },
  dates: {
    title: '厚生労働省　賃金支払いの五つの原則と例外',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudouseisaku/chushoukigyou/joken_kankyou_rule.html',
  },
  dues: {
    title: '埼玉県　賃金からの天引き',
    url: 'https://www.pref.saitama.lg.jp/a0816/rodo/912-2009-1207-160.html',
  },
  certificate: {
    title: '厚生労働省　退職時の証明と記載事項',
    url: 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/kaiko/q9.html',
  },
  dismissal: {
    title: '厚生労働省　解雇予告を受けた場合の理由の証明',
    url: 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/kaiko/q5.html',
  },
}
const source = workProtectionSources
const pre = 'labor.16.1',
  pay = 'labor.24.1',
  terms = 'labor.24.2',
  exceptions = 'workrules.8.1'
const proof = 'labor.22.1',
  reason = 'labor.22.2',
  extra = 'labor.22.3'
const sanction = 'labor.91.1',
  grounds = 'contract.15.1'
function hold(step: StepFn, message: string, first: string, ...refs: string[]) {
  step('確認が必要な前提', message, first, ...refs)
  return review(message)
}
const cutScope =
  '就業規則に基づく減給の制裁で、同じ賃金支払期の各事案と合計を把握している場合の金額だけを比較します。平均賃金は労基法12条により別途確定した整数円に限定します。'
const otherCut =
  '欠勤で働かなかった時間の賃金、降格・賃金改定、損害の弁償は扱いが異なります。制裁の根拠や複数回に分けた同一事案も個別に確認してください。'
const cut = rule({
  id: 'wagecut',
  area,
  name: '懲戒による減給の上限',
  question: '懲戒での減給は1件と支払期の上限を超える？',
  primary: sanction,
  scope: cutScope,
  reading: [source.limit, source.single],
  fields: {
    cutScope: choice(
      '減給の前提',
      { discipline: '就業規則の制裁で各事案の額が確定', other: '欠勤控除・降格・弁償など', review: unsure },
      '同じ事案を複数の支払期に分けた場合や平均賃金に銭単位がある場合は、個別の確認へ。',
    ),
    avgDaily: integer(
      '確定した1日分の平均賃金',
      '円',
      1,
      100000000,
      '通常の日給や手取りとは異なります。銭単位を切り捨てて入力しないでください。',
    ),
    grossPeriod: integer(
      '当該支払期の賃金総額',
      '円',
      1,
      1000000000,
      '制裁による減給前の総額です。振込額や年収ではありません。',
    ),
    largestCut: integer(
      '1件あたりで最大の減給額',
      '円',
      0,
      1000000000,
      '1つの事案ごとの金額で、最も大きいものを選びます。',
    ),
    allCuts: integer(
      '同じ支払期の減給合計',
      '円',
      0,
      1000000000,
      '上記の減給を含めた制裁の合計です。1件だけなら同額です。',
    ),
  },
  inputRefs: () => [sanction, 'labor.12.1', grounds],
  incompleteReview({ cutScope }) {
    if (cutScope && cutScope !== 'discipline')
      return {
        reason: '第91条で比較できる制裁額が確定していません。',
        detail: otherCut,
        refs: [sanction, grounds],
      }
  },
  run({ cutScope, avgDaily, grossPeriod, largestCut, allCuts }, step) {
    if (cutScope !== 'discipline') return hold(step, otherCut, sanction, grounds)
    if (largestCut > allCuts || (largestCut === 0 && allCuts !== 0))
      return invalid(
        '最大の1件と合計を同じ支払期で確認します。最大額は合計以下で、最大額が0円なら合計も0円です。',
        'largestCut',
        'allCuts',
      )
    // Cross multiply first. The displayed integer limits are for whole-yen payments.
    const byEvent = largestCut * 2 <= avgDaily,
      byPeriod = allCuts * 10 <= grossPeriod
    const singleLimit = Math.floor(avgDaily / 2),
      totalLimit = Math.floor(grossPeriod / 10)
    step(
      '1件ごとの限度',
      `最大の1件 ${yen(largestCut)} × 2 ${byEvent ? '≤' : '>'} 平均賃金 ${yen(avgDaily)}。整数円での上限は${yen(singleLimit)}です。`,
      sanction,
      'labor.12.1',
    )
    step(
      '支払期ごとの限度',
      `合計 ${yen(allCuts)} × 10 ${byPeriod ? '≤' : '>'} 賃金総額 ${yen(grossPeriod)}。整数円での上限は${yen(totalLimit)}です。`,
      sanction,
    )
    step(
      '懲戒の根拠',
      '就業規則の定めや、理由の合理性・処分の相当性も別に確認します。',
      grounds,
      'labor.89.1',
    )
    const ok = byEvent && byPeriod
    const headline = ok
      ? '1件・支払期ともに金額の上限以内です'
      : !byEvent && !byPeriod
        ? '1件と支払期の両方で上限を超えます'
        : byPeriod
          ? '1件あたりの上限を超えます'
          : '支払期の合計上限を超えます'
    return result(
      ok ? 'met' : 'unmet',
      headline,
      `1件につき${yen(singleLimit)}まで、支払期の合計で${yen(totalLimit)}までです。これだけで懲戒の有効性は決まりません。`,
      {
        singleLimit,
        totalLimit,
        singleOver: Math.max(0, largestCut - singleLimit),
        totalOver: Math.max(0, allCuts - totalLimit),
      },
    )
  },
})
const damages = rule({
  id: 'workpenalty',
  area,
  name: '労働契約の違約金と賠償予定',
  question: '仕事のミスに備えて会社が罰金や損害賠償額を決めてよい？',
  primary: pre,
  scope:
    '労働契約の不履行を理由とする違約金や損害賠償額の予定の禁止だけを確認します。実際の賠償責任や請求額、研修費用の返還、懲戒の有効性は対象外です。',
  reading: [source.penalty, source.offset],
  fields: {
    breach: choice('対象となる約束', {
      labor: '労働契約の不履行に対する金銭負担',
      separate: '研修費・貸付金・業務委託など別の契約',
      review: unsure,
    }),
    damageTerm: choice('金額を決めた時期と方法', {
      fine: '違反時の違約金を事前に約束',
      set: '損害賠償額を事前に固定',
      actual: '発生後に具体的な実損だけを請求',
      review: unsure,
    }),
  },
  inputRefs: () => [pre, pay],
  run({ breach, damageTerm }, step) {
    if (breach !== 'labor' || damageTerm === 'review')
      return hold(
        step,
        '契約の性質と、違反の前に賠償額等を定めたかを確認します。費用の貸付や研修契約の実質は個別の検討が必要です。',
        pre,
      )
    const prohibited = damageTerm !== 'actual'
    step(
      '事前の定め',
      prohibited
        ? damageTerm === 'fine'
          ? '違約金を事前に定めています。'
          : '損害賠償の金額をあらかじめ約束しています。'
        : '事前の取決めはなく、発生した損害についての請求です。',
      pre,
    )
    step('賃金からの控除', '賠償請求の有無と給与から一方的に差し引けるかは別に確認します。', pay)
    return result(
      'calculated',
      prohibited ? '労働基準法16条で禁止される事前の定めです' : '実損の請求は、賠償額の予定とは別です',
      prohibited
        ? '違約金を定めたり、損害賠償額をあらかじめ決めておく契約は禁止されています。'
        : '事後の請求がそのまま認められるわけではありません。過失や損害、因果関係、負担の範囲を個別に確認してください。',
      { prohibited: Number(prohibited) },
    )
  },
})

const deduction = rule({
  id: 'paydeduct',
  area,
  name: '賃金の全額払いと控除',
  question: '給料から共済掛金などを天引きする根拠がある？',
  primary: pay,
  scope:
    '通常の賃金の一部を控除する制度上の根拠だけを確認します。債権の存在、金額、実際の協定の効力、個別合意での相殺や差押えは判定しません。',
  reading: [source.dues, source.pay, source.offset],
  fields: {
    deductKind: choice('控除の種類', {
      part: '通常の賃金からの一部控除',
      other: '相殺・差押え・調整・制裁など',
      review: unsure,
    }),
    deductBasis: choice(
      '今回の項目を控除できる根拠',
      {
        law: '法令がこの控除を認めている',
        union: '過半数組合との書面協定がこの項目を含む',
        representative: '過半数組合がなく、過半数代表との書面協定に明記',
        outside: '書面協定の範囲外で法令の根拠もない',
        none: '慣行だけで、法令・書面協定ともにない',
        review: unsure,
      },
      '過半数は事業場ごとに確認します。協定の有効性や対象が不明なら個別確認へ。',
    ),
  },
  run({ deductKind, deductBasis }, step) {
    if (deductKind !== 'part' || deductBasis === 'review')
      return hold(step, '控除の名目、法令や協定、本人の意思、差押命令などを確認してください。', pay)
    const legal = deductBasis === 'law'
    const agreed = deductBasis === 'union' || deductBasis === 'representative'
    const covered = legal || agreed
    step('全額払いの原則', '労働者に対し賃金の全額を支払うのが原則です。', pay)
    step(
      '今回の項目の根拠',
      legal
        ? '法令に別段の定めがあります。'
        : agreed
          ? (deductBasis === 'union' ? '事業場の過半数組合' : '過半数組合がない事業場の過半数代表者') +
            'との書面協定で、この控除を定めています。'
          : deductBasis === 'outside'
            ? '協定があっても今回の項目は含まれず、法令の根拠もありません。'
            : '慣行だけでは法令・書面協定のいずれにも当たりません。',
      pay,
    )
    return result(
      'calculated',
      covered ? '賃金からの一部控除の例外に当たります' : '全額払いの例外となる根拠を満たしません',
      covered
        ? '項目の範囲と実際の金額も確認してください。協定だけで従業員に債務を生じさせることはできません。'
        : '法令の根拠も対象となる書面協定もない前提です。会社が一方的に差し引くことはできません。',
      { covered: Number(covered) },
    )
  },
})
const cycle = rule({
  id: 'paycycle',
  area,
  name: '賃金の毎月払いと一定期日',
  question: '給料の支払いは毎月1回以上・一定期日の条件を満たす？',
  primary: terms,
  scope:
    '毎月払いと一定期日払いの二つの原則を扱います。実際の遅れ、休日による支払日の繰上げ・繰下げ、退職時の清算と個別の契約違反は対象外です。',
  reading: [source.dates, source.pay],
  fields: {
    payNature: choice(
      '支払う賃金の種類',
      {
        ordinary: '通常の給与・賃金',
        bonus: '臨時の賃金・賞与と確認済み',
        award: '省令で定める賞与相当の手当と確認済み',
        review: unsure,
      },
      '省令の例は1か月を超える期間を対象とした一定の精勤手当・勤続手当などです。名前だけで判別できない場合は個別確認へ。',
    ),
    payPattern: choice('決められた支払い方', {
      fixed: '毎月25日や月末など、毎月1回以上の確定日',
      skip: '2か月ごとの末日など、支払いのない月がある',
      window: '毎月20〜25日の間など、幅のある日付',
      weekday: '毎月第4金曜日など、月により変わる日付',
      neither: '毎月の支払いがなく期日も決まっていない',
      review: unsure,
    }),
  },
  inputRefs: () => [terms, exceptions],
  run({ payNature, payPattern }, step) {
    if (payNature === 'review')
      return hold(step, '通常の賃金か、例外となる臨時の賃金等かを確認します。', terms, exceptions)
    if (payNature !== 'ordinary') {
      step(
        '臨時の賃金等',
        payNature === 'award'
          ? '省令で列挙された、賞与に準ずる手当に該当する前提です。'
          : '臨時に支払う賃金または賞与に該当する前提です。',
        terms,
        exceptions,
      )
      return result(
        'calculated',
        '毎月払い・一定期日払いの例外です',
        '契約や就業規則で決めた支払期日も確認します。通常の賃金にはこの例外を適用しません。',
        { applies: 0 },
      )
    }
    if (payPattern === 'review') return hold(step, '毎月の支払いの有無と、確定した期日を確認します。', terms)
    const monthly = payPattern !== 'neither' && payPattern !== 'skip'
    const fixed = payPattern === 'fixed' || payPattern === 'skip'
    step(
      '支払いの頻度',
      monthly ? '毎月、少なくとも1回です。' : '通常の賃金を支払わない月があります。',
      terms,
    )
    step(
      '期日の定め',
      fixed
        ? '支払いをする日が確定しています。'
        : payPattern === 'weekday'
          ? '毎月の第何曜日という定めでは日付が月により変わります。'
          : '支払日が1日に特定されていません。',
      terms,
    )
    return result(
      monthly && fixed ? 'met' : 'unmet',
      monthly && fixed
        ? '毎月払い・一定期日払いの条件を満たします'
        : !monthly && !fixed
          ? '毎月払いと一定期日払いの両方を満たしません'
          : monthly
            ? '一定期日払いの条件を満たしません'
            : '毎月払いの条件を満たしません',
      '通常の賃金は、毎月1回以上、一定の期日を決めて支払います。ほかの支払原則は別に確認してください。',
      { applies: 1, monthly: Number(monthly), fixed: Number(fixed) },
    )
  },
})
const exitItems = {
  length: '使用期間',
  duties: '業務の種類',
  position: '事業での地位',
  wages: '賃金',
  cause: '退職の事由（解雇の場合はその理由を含む）',
  other: '上の5項目以外',
  review: unsure,
}
const exit = rule({
  id: 'exitproof',
  area,
  name: '退職証明書に記載する事項',
  question: '退職証明書に本人が頼んでいない退職理由を書いていい？',
  primary: proof,
  scope:
    '労働者本人の請求による労基法22条1項の退職証明書について、1項目ずつ記載の義務・禁止を確認します。期限内であることを前提とし、離職票や源泉徴収票、在職証明書は扱いません。',
  reading: [source.certificate, source.dismissal],
  fields: {
    exitField: choice('証明書のどの項目を確認するか', exitItems, '複数ある場合は項目ごとに確認します。'),
    itemRequest: choice('本人がこの項目の証明を請求したか', {
      yes: 'この項目を請求した',
      no: 'ほかの項目だけを請求した',
      review: unsure,
    }),
  },
  inputRefs: () => [proof, extra],
  run({ exitField, itemRequest }, step) {
    if (itemRequest === 'review' || exitField === 'review')
      return hold(
        step,
        '請求した項目と、証明書に書こうとしている事項の両方を確認してください。',
        proof,
        extra,
      )
    const name = exitField === 'other' ? '法定の5項目以外の事項' : exitItems[exitField]
    step(
      '請求の範囲',
      name + 'は、本人が' + (itemRequest === 'yes' ? '請求した項目です。' : '請求していない項目です。'),
      proof,
      extra,
    )
    if (itemRequest === 'no') {
      step('記載の制限', '本人が請求しない事項を記入してはいけません。', extra)
      return result(
        'calculated',
        'この項目は記載してはいけません',
        '請求を受けたほかの項目についての交付義務は別に確認します。',
        { include: 0 },
      )
    }
    if (exitField === 'other')
      return hold(
        step,
        '法定の5項目には含まれません。この条文から個別の記載義務や可否を決めることはできません。',
        proof,
        extra,
      )
    step('交付の義務', '請求された法定の事項を証明し、遅滞なく交付する必要があります。', proof)
    return result(
      'calculated',
      'この項目を証明し、遅滞なく交付する必要があります',
      name + 'の証明を請求した場合です。ほかに請求されていない事項は記載できません。',
      { include: 1 },
    )
  },
})
const dismissal = rule({
  id: 'dismissproof',
  area,
  name: '解雇予告後の理由の証明',
  question: '解雇を予告されたとき、退職前に解雇理由証明書を請求できる？',
  primary: reason,
  scope:
    '労基法20条1項の解雇予告を受け、その予告日から退職日までの間に理由の証明を請求する場合です。解雇の効力、請求の時効、退職後の新規請求は別に確認します。',
  reading: [source.dismissal, source.certificate],
  fields: {
    proofTiming: choice('解雇理由の証明を求めた時期', {
      notice: '解雇予告の日から退職日までに請求',
      after: '退職した後で初めて請求',
      other: '予告前・解雇の予告なし',
      review: unsure,
    }),
    proofExit: choice('現在の状況', {
      pending: '予告後でまだ在職中',
      dismissed: '予告された解雇で退職した',
      different: '予告後に別の事由で退職した',
      review: unsure,
    }),
  },
  inputRefs: () => [reason, proof, extra, 'labor.20.1'],
  run({ proofTiming, proofExit }, step) {
    if (proofTiming === 'after' && proofExit === 'pending')
      return invalid(
        '退職後に初めて請求した場合、現在も在職中という回答とは両立しません。時点を確認してください。',
        'proofTiming',
        'proofExit',
      )
    if (proofTiming === 'after')
      return hold(
        step,
        '退職後の新規請求には、退職証明書で退職の事由を求める場合の規定を確認してください。',
        proof,
        reason,
      )
    if (proofTiming !== 'notice' || proofExit === 'review')
      return hold(
        step,
        '解雇予告の有無、請求した日と、ほかの事由ですでに退職したかを確認します。',
        reason,
        'labor.20.1',
      )
    step('請求の時期', '解雇の予告日から退職日までに理由の証明を求めた前提です。', reason, 'labor.20.1')
    const required = proofExit !== 'different'
    step(
      '予告後の経緯',
      required
        ? '予告された解雇とは別の事由による退職はありません。'
        : '別の事由で退職したため、その退職日以後はこの規定による交付義務はありません。',
      reason,
    )
    return result(
      'calculated',
      required
        ? '解雇理由の証明書を遅滞なく交付する必要があります'
        : '別の事由での退職日以後は、22条2項の交付義務はありません',
      required ? '請求されていない事項は記載できません。' : '退職証明書の交付請求は別に確認してください。',
      { required: Number(required) },
    )
  },
})
export const workProtectionRules = [cut, damages, deduction, cycle, exit, dismissal]
