import { choice, conditionalRule, date, integer, result, review, rule } from '../engine.ts'
import { dayAfter, displayDate, fiscalEnd, month, ym } from './dates.ts'
import { earnings2025, taitoSources } from './taito.ts'
import { yen } from './tax.ts'

export const lossSources = {
  lossKoto: {
    title: '江東区　離職による国保料の軽減・期間の2例と再加入',
    url: 'https://www.city.koto.lg.jp/250100/hijihatu.html',
  },
  lossSeta: {
    title: '世田谷区　非自発的失業者の軽減・届出時期と申告',
    url: 'https://www.city.setagaya.lg.jp/02060/online_tetsuzuki/10679.html',
  },
  lossCodes: {
    title: '厚生労働省　雇用保険受給資格者証の例と主な離職理由（PDF 5ページ）',
    url: 'https://www.mhlw.go.jp/content/11601000/001005016.pdf#page=5',
  },
}
const { lossKoto, lossSeta, lossCodes } = lossSources
const { feeCut, feeRules, feeSalary } = taitoSources
const area = '医療・介護'
const eligible = 'nationalHealthOrder.29_7_2.2',
  basis = 'nationalHealthOrder.29_7_2.1'
const specific = 'employment.23.2',
  justified = 'employment.13.3',
  local = 'nationalHealth.81.1'
const readings = [lossKoto, lossSeta, feeCut, feeRules]
const filing = 'お住まいの市区町村へ早めに届出をしてください。適用期間・加入月・所得は別に確認します。'
const scope = '市区町村の国保料の特例。国保税、国保組合、後期高齢者医療、独自の減免は別に確認します。'
const recognized = [11, 12, 21, 22, 31, 32]
const special = [23, 33, 34]
const outside = [24, 25, 40, 45, 50, 55]
export function lossGroup(code: number) {
  if (recognized.includes(code)) return 'specific'
  if (special.includes(code)) return 'justified'
  return outside.includes(code) ? 'outside' : 'unknown'
}
const qualify = conditionalRule({
  id: 'nhiloss',
  area,
  primary: eligible,
  name: '離職理由と国保料の軽減',
  question: '会社都合で退職。離職理由は国保料の軽減対象？',
  scope:
    scope +
    ' 離職時の年齢と雇用保険の受給資格を確認します。雇用保険の受給資格そのものや支給の可否は判定しません。15歳未満はこの試算では個別確認です。',
  reading: [...readings, lossCodes],
  fields: {
    lossPaper: choice(
      '今回の離職についての書類',
      {
        regular: '通常の受給資格者証・通知',
        waiting: '離職票のみ・申請中・未確認',
        excluded: '「高」「特」・船員保険の受給者',
        none: '受給資格なしと決定済み',
      },
      'ハローワークの雇用保険受給資格者証・雇用保険受給資格通知で確認します。会社から受け取った離職票とは異なります。',
    ),
    lossAge: integer(
      '離職した日の満年齢',
      '歳',
      0,
      120,
      '離職日の時点で確認してください。退職後に迎えた年齢、申請時点の年齢とは異なることがあります。',
    ),
    lossCode: integer(
      '1面「12. 離職理由」の2桁',
      '',
      10,
      99,
      '雇用保険受給資格者証・通知を見て数字を2桁だけ入力してください。証書番号・個人番号や書類の画像は不要です。',
    ),
    lossCover: choice(
      '確認する時点の加入状況',
      {
        member: '離職後に市区町村の国保に加入',
        work: '現在は職場の健康保険など',
        back: '他の健保を経て国保に再加入',
        other: '国保税・組合・その他・不明',
      },
      '任意継続や家族の健康保険の扶養は「職場の健康保険など」です。',
    ),
  },
  inactive({ lossPaper: p, lossAge: a, lossCode: c }) {
    if (p && p !== 'regular') return ['lossAge', 'lossCode', 'lossCover']
    if (a !== undefined && (a < 15 || a >= 65))
      return p ? ['lossCode', 'lossCover'] : ['lossPaper', 'lossCode', 'lossCover']
    if (c !== undefined && ['outside', 'unknown'].includes(lossGroup(c))) return ['lossCover']
    return []
  },
  inputRefs: () => [eligible, specific, justified],
  run({ lossPaper: p, lossAge: a, lossCode: c, lossCover: h }, step) {
    step(
      '受給資格を確かめる',
      '特定受給資格者、または受給資格を有する特定理由離職者が対象です。会社都合・自己都合という説明だけでは決めません。',
      eligible,
      specific,
      justified,
    )
    if (p === 'waiting')
      return review(
        '離職票だけでは確認できません。ハローワークで受給資格を確認し、交付後に受給資格者証か通知の「12. 離職理由」を確認してください。',
      )
    if (p === 'none')
      return result(
        'unmet',
        '受給資格がない場合、この特例の対象外です',
        '受給資格が未決定なら「申請中」を選んでください。他の軽減や納付相談は市区町村に確認できます。',
        { group: 'lossNone' },
      )
    if (p === 'excluded')
      return result(
        'unmet',
        'その資格ではこの特例の対象外です',
        '「特」は特例受給資格者を指します。軽減の対象となる特定受給資格者とは区別します。',
        { group: 'lossExcluded' },
      )
    step(
      '離職時の年齢',
      `離職した日に${a}歳。区の案内では65歳未満が対象です。`,
      eligible,
      'employment.4.2',
      'employment.37_2.1',
    )
    if (a! < 15)
      return review(
        '15歳未満の就労・受給資格は、この試算では個別確認としています。離職時点の満年齢と受給資格を窓口で確認してください。',
      )
    if (a! >= 65)
      return result(
        'unmet',
        '離職時に65歳以上のため対象外です',
        '現在の年齢を入力した場合は、離職日にさかのぼって確認してください。',
        { group: 'lossOld' },
      )
    const group = lossGroup(c!)
    step(
      '離職理由の照合',
      `離職理由${c}。対象は11・12・21・22・31・32、または23・33・34です。`,
      eligible,
      specific,
      justified,
    )
    if (group === 'unknown')
      return review(
        'この画面では照合できない2桁です。欄番号の「12」や証書番号を転記せず、離職理由の記載をハローワークに確認してください。',
      )
    if (group === 'outside')
      return result(
        'unmet',
        `離職理由${c}は軽減の対象コードに含まれません`,
        '記載に疑問がある場合はハローワークに確認してください。他の軽減や減免は市区町村に相談できます。',
        { group: 'lossOutside' },
      )
    step(
      '加入先の確認',
      '職場の健康保険等に加入した期間は、本人の市区町村の国保料はかかりません。',
      eligible,
      'nationalHealth.6.1',
      'nationalHealth.8.1',
    )
    if (h === 'work')
      return result(
        'unmet',
        '現在は職場の健康保険等に加入中です',
        '国保の脱退届も確認してください。加入前の国保期間や、その後に再加入する場合は別に確認します。',
        { group: 'lossWork' },
      )
    if (h === 'back')
      return review(
        '再加入前に新たな受給資格が生じたかを確認してください。江東区では、資格に変更がなければ前の軽減期間内に再申請できる場合があります。',
      )
    if (h === 'other') return review('保険者と通知の種類を確認し、加入中の制度の窓口にご相談ください。')
    const title = group === 'specific' ? '特定受給資格者' : '特定理由離職者'
    return result(
      'met',
      `${title}の軽減対象コード（${c}）です`,
      filing + ' 軽減額や適用決定を保証するものではありません。',
      { group },
    )
  },
})

export function lossWindow(day: string) {
  const next = dayAfter(day)
  const from = month(next),
    end = fiscalEnd(next)
  const until = Number(end.slice(0, 4)) + 1 + '-03-31'
  const months = (Number(until.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + 4 - Number(from.slice(5, 7))
  return { from, until, months }
}
const duration = rule({
  id: 'nhispan',
  area,
  primary: eligible,
  name: '国保料の離職軽減の対象期間',
  question: '離職による国保料の軽減は何月分からいつまで？',
  scope:
    scope +
    ' 受給資格と離職理由が対象であると仮定し、国保の加入月と照合するための最長期間を示します。実際の適用決定や遡及可能な期間は含みません。',
  reading: readings,
  fields: {
    lossDay: date(
      '受給資格に対応する離職日',
      '雇用保険受給資格者証・通知で確認する離職年月日です。退職の翌日、国保の加入日や届出日とは区別します。',
    ),
  },
  inputRefs: () => [eligible, 'employment.4.2'],
  run({ lossDay: d }, step) {
    step(
      '起点となる離職日',
      `${displayDate(d)}に離職。確認した制度と資料の範囲で、対象資格があると仮定します。`,
      eligible,
      'employment.4.2',
    )
    if (d < '2024-01-01' || d > '2028-12-31')
      return review(
        'この試算で扱う離職日は2024〜2028年です。離職時点の制度と、過去の保険料を変更できる期間は自治体に確認してください。',
      )
    const next = dayAfter(d)
    const { from, until, months } = lossWindow(d)
    step('離職日の翌日が入る月', `${displayDate(next)}を含む${ym(from)}分が最初の月です。`, eligible)
    step(
      '翌年度末',
      `翌日の属する年度は${displayDate(fiscalEnd(next))}まで。さらに1年後の${displayDate(until)}が期間の末日です。`,
      eligible,
      'nationalHealth.76_2.1',
    )
    return result(
      'calculated',
      `${ym(from)}分から${ym(until)}分まで、最長${months}か月`,
      '対象の離職理由・受給資格を満たす場合です。国保に加入した月分だけが対象です。再就職で職場の健康保険に移ると終了します。遅れた届出は市区町村へ確認してください。',
      { from, until, months },
    )
  },
})

export function lossIncomeText(income: number) {
  const tenths = income * 3
  const units = Math.floor(tenths / 10)
  return units.toLocaleString('ja-JP') + (tenths % 10 ? '.' + (tenths % 10) : '') + '円'
}
const reduction = conditionalRule({
  id: 'nhiincome',
  area,
  primary: basis,
  name: '離職軽減後の給与所得',
  question: '国保の離職軽減で前年の給与所得を何円とみなす？',
  scope:
    scope +
    ' 軽減対象となった本人の給与所得の読み替えだけを試算します。基礎控除を引く前の額です。給与以外の所得、他の人の所得には掛けません。',
  reading: [...readings, feeSalary],
  fields: {
    lossBasis: choice(
      '金額の種類',
      {
        net: '前年の給与所得（給与所得控除後）',
        gross: '2025年の給与収入（2026年度用）',
        other: '年金・事業・手取り・不明など',
      },
      '軽減の対象者本人の1年分です。給与収入からの換算は2025年分で、給与のみ、特定支出控除などがない場合です。',
    ),
    lossSalary: integer(
      '本人の前年の給与所得',
      '円',
      0,
      330000000,
      '給与収入から給与所得控除を引いた額です。課税所得や月給とは異なります。',
    ),
    lossWage: integer(
      '本人の2025年の給与収入',
      '円',
      0,
      330000000,
      '2025年中の給与・賞与です。源泉徴収票の支払金額を合計します。850万円を超えるときは給与所得の額をご用意ください。',
    ),
  },
  inactive({ lossBasis: b }) {
    return b === 'other'
      ? ['lossWage', 'lossSalary']
      : b === 'gross'
        ? ['lossSalary']
        : b === 'net'
          ? ['lossWage']
          : []
  },
  inputRefs: () => [basis, eligible, 'income.28.2'],
  run({ lossBasis: b, lossWage: w, lossSalary: n }, step) {
    step(
      '対象の所得',
      '対象者本人の前年の給与所得分だけが対象です。給与以外の所得や家族の所得を一律に減らす制度ではありません。',
      basis,
      eligible,
      'income.28.1',
    )
    if (b === 'other')
      return review(
        '給与以外の所得にこの特例の30%は掛けません。該当者本人の前年の給与所得を用意してください。申告状況も市区町村に確認してください。',
      )
    if (b === 'gross' && w! > 8500000)
      return review(
        '2025年の給与収入が850万円を超えています。所得金額調整控除等を確認し、「前年の給与所得」に給与所得の額を入力してください。',
      )
    const salary = b === 'gross' ? earnings2025(w!) : n!
    if (b === 'gross')
      step(
        '給与収入からの換算',
        `2025年の給与収入${yen(w!)}を令和7年分の給与所得の計算表で換算すると${yen(salary)}です。`,
        'income.28.2',
        'income.28.3',
      )
    const tenths = salary * 3,
      label = lossIncomeText(salary)
    step(
      '100分の30で計算',
      `${yen(salary)} × 30 ÷ 100 ＝ ${label}。1円未満もそのまま示します。`,
      basis,
      local,
    )
    return result(
      'calculated',
      `軽減が適用されると給与所得は${label}扱いです`,
      (salary
        ? '保険料そのものが3割になるわけではありません。'
        : '前年の給与所得が0円なら、この計算による減少はありません。') +
        ' 所得割や均等割の軽減判定に使います。実際の額、端数の処理、申告の状況は自治体にご確認ください。',
      { salary, adjustedSen: tenths * 10 },
    )
  },
})
export const lossRules = [qualify, duration, reduction]
