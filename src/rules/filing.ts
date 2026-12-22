import { choice, conditionalRule, integer, invalid, result, review, rule } from '../engine.ts'
import { yen } from './tax.ts'
import { taxPeriod } from './succession.ts'
import { displayDate } from './dates.ts'
export const filingSources = {
  tax: {
    title: '国税庁　給与所得者で確定申告が必要な人',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1900.htm',
  },
  pay: {
    title: '国税庁　給与所得者と税',
    url: 'https://www.nta.go.jp/publication/pamph/koho/kurashi/html/02_1.htm',
  },
  check: {
    title: '国税庁　令和8年分の確定申告が必要な方',
    url: 'https://www.nta.go.jp/taxes/shiraberu/shinkoku/tokushu/shinkoku-nagare/shinkoku-nagare.htm',
  },
  two: {
    title: '国税庁　2か所以上から給与をもらっている人の源泉徴収',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2520.htm',
  },
  ret: {
    title: '国税庁　確定申告',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2020.htm',
  },
  misc: {
    title: '国税庁　雑所得',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1500.htm',
  },
  sidecase: {
    title: '国税庁　ネットオークションなどの副収入',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1906.htm',
  },
  loss: {
    title: '国税庁　損益通算',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2250.htm',
  },
  adj: {
    title: '国税庁　年末調整の対象となる人',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2665.htm',
  },
  adjpay: {
    title: '国税庁　年末調整の対象となる給与',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/gensen/2668.htm',
  },
  one: {
    title: '国税庁　令和8年分のふるさと納税と手続',
    url: 'https://www.nta.go.jp/taxes/shiraberu/shinkoku/tokushu/keisubetsu/furusato.htm',
  },
  furutax: {
    title: '国税庁　ふるさと納税と寄附金控除',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1155.htm',
  },
  refund: {
    title: '国税庁　還付申告',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2030.htm',
  },
  pension: {
    title: '国税庁　公的年金等の課税関係',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1600.htm',
  },
  city: {
    title: 'さいたま市　副業の所得が20万円以下の場合の市民税・県民税の申告',
    url: 'https://www.city.saitama.lg.jp/001/153/004/002/001/002/p094059.html',
  },
  system: {
    title: '国税庁　所得税のしくみ',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1000.htm',
  },
}
const g = filingSources
const area = '税金',
  unsure = '分からない・ほかの事情がある'
const basic = 'income.120.1',
  payExempt = 'income.121.1',
  publicExempt = 'income.121.3'
const refund = 'income.122.1',
  local = 'localTax.317_2.1',
  deemed = 'localTax.317_3.1'
export const threshold = 200_000
export const salaryLimit = 20_000_000
export const pensionLimit = 4_000_000
export const lowIncomeBase = 1_500_000
export const municipalityLimit = 5
const localWarning = '住民税の申告は別に確認してください。'
const eligibleDetail =
  'この特例で所得税の申告を省ける場合でも、医療費控除などで確定申告をするなら、対象となる他の所得も含めます。' +
  localWarning
const needCheck =
  '通常の申告要件と税額を確認してください。特例から外れるだけで申告義務の有無や納付額までは決まりません。'
const money = (label: string, help: string, min = 0) => integer(label, '円', min, 10_000_000_000, help)

const payfile = conditionalRule({
  id: 'payfile',
  area,
  name: '給与所得者の確定申告不要制度',
  question: '給与のある会社員が、副業をしても所得税の確定申告を省ける条件は？',
  primary: payExempt,
  scope:
    '2026年分の日本の居住者について、所得税法121条1項の特例を確認します。勤務先の数と給与の源泉徴収を確認し、同族会社の役員等の例外、退職所得の精算、損失、申告分離課税等は別に扱います。実際の所得税額や申告義務の最終判断は対象外です。',
  reading: [g.tax, g.check, g.pay, g.two],
  fields: {
    filingPay: money(
      '年間の給与収入の合計',
      '源泉徴収票の支払金額を全勤務先分、賞与も含めて集計します。転職時の前職分の二重計上に注意してください。給与所得控除前で、業務委託の売上は含めません。',
      1,
    ),
    filingCase: choice(
      '給与の受け取り方と例外',
      {
        one: '1か所からの給与がすべて源泉徴収の対象で例外なし',
        many: '2か所以上で給与がすべて源泉徴収の対象で例外なし',
        special: '源泉徴収の対象外・同族会社の役員等の例外あり',
        review: unsure,
      },
      '源泉税が0円でも対象となる場合があります。同族会社の役員等が会社から利子や賃貸料を受けた場合、災害減免、損失などがあれば個別に確認します。',
    ),
    filingOther: money(
      '給与・退職所得以外の所得合計',
      '給与や退職金以外の所得の合計です。対象の雑所得は売上から必要経費を引いた後の額です。ほかに該当する所得がないときだけ0円とします。',
    ),
    secondPay: money(
      '年末調整されなかった給与収入',
      '年末調整されなかった従たる給与の合計。給与所得控除前の金額です。主な勤務先も年末調整していない、転職で集計が不明などの場合は個別に確認します。',
    ),
    filingCredits: money(
      '150万円判定で引ける所得控除の合計',
      '社会保険料、小規模企業共済等掛金、生命保険料、地震保険料、障害者、寡婦、ひとり親、勤労学生、配偶者、配偶者特別、扶養、特定親族特別の各控除。基礎・医療費・雑損・寄附金の各控除や給与所得控除は含めません。',
    ),
  },
  inputRefs: () => [payExempt, basic, 'income.183.1', 'income.190.1', 'income.195.1'],
  inactive({ filingPay: total, filingCase: mode, filingOther: other, secondPay: second }) {
    if (total !== undefined && total > salaryLimit)
      return ['filingCase', 'filingOther', 'secondPay', 'filingCredits']
    if (mode === 'review' || mode === 'special')
      return ['filingPay', 'filingOther', 'secondPay', 'filingCredits']
    if (
      mode !== 'many' ||
      other === undefined ||
      other > threshold ||
      total === undefined ||
      total <= lowIncomeBase
    )
      return ['secondPay', 'filingCredits']
    if (second === undefined || second + other <= threshold) return ['filingCredits']
    return []
  },
  run(
    { filingPay: total, filingCase: mode, filingOther: other, secondPay: second, filingCredits: deductions },
    step,
  ) {
    if (second !== undefined && total !== undefined && second > total)
      return invalid('年末調整されなかった給与が給与全体を上回っています。', 'secondPay', 'filingPay')
    if (mode === 'one' && second !== undefined && second > 0)
      return invalid(
        '1か所の給与として選んだ条件と、従たる給与の金額を確認してください。',
        'filingCase',
        'secondPay',
      )
    if (total !== undefined && total > salaryLimit) {
      step(
        '給与収入の上限',
        yen(total) + 'は2,000万円を超えています。所得控除を引く前に比べます。',
        payExempt,
        'income.28.1',
        basic,
      )
      return result(
        'calculated',
        '給与収入が2,000万円を超え、申告不要の特例は対象外',
        '国税庁が確定申告を必要とする条件に挙げています。通常の申告要件と税額を確認してください。',
        { eligible: 0 },
      )
    }
    if (mode !== 'one' && mode !== 'many') {
      step(
        '対象の確認',
        '源泉徴収の対象、勤務先の数、特例を使えない事情を確認します。',
        payExempt,
        'income.183.1',
        basic,
      )
      return review('給与の支払者、源泉徴収の対象、同族会社からの賃貸料や利子などを確認してください。')
    }
    if (total === undefined || other === undefined) throw Error('給与収入と他の所得が必要です。')
    step(
      '給与収入の上限',
      yen(total) +
        'は2,000万円以下。給与の支払者は' +
        (mode === 'one' ? '1か所' : '2か所以上') +
        'で、すべて源泉徴収の対象と確認しました。',
      payExempt,
      'income.183.1',
      'income.190.1',
    )
    step(
      '他の所得',
      '給与・退職所得以外の所得は' + yen(other) + 'です。売上や他社の給与収入とは分けます。',
      payExempt,
    )
    if (other > threshold) {
      return result('calculated', 'ほかの所得だけで20万円を超え、特例は対象外', needCheck, { eligible: 0 })
    }
    if (mode === 'one')
      return result('calculated', 'ほかの所得が20万円以下で、申告不要の特例に該当', eligibleDetail, {
        eligible: 1,
      })
    if (total <= lowIncomeBase) {
      step(
        '2か所以上の給与',
        '他の所得が20万円以下で、給与全体が指定の所得控除を引く前から150万円以下です。従たる給与との合計にかかわらず、いずれかの金額条件を満たします。',
        payExempt,
      )
      return result('calculated', '給与総額と他の所得から、申告不要の特例に該当', eligibleDetail, {
        eligible: 1,
      })
    }
    if (second === undefined) throw Error('従たる給与収入が必要です。')
    const combined = second + other
    step(
      '年末調整外の給与を加算',
      yen(second) + ' ＋ ' + yen(other) + ' ＝ ' + yen(combined) + '。20万円以下か比べます。',
      payExempt,
      'income.195.1',
    )
    if (combined <= threshold)
      return result('calculated', '従たる給与と他の所得の合計が20万円以下で特例に該当', eligibleDetail, {
        eligible: 1,
        combined,
      })
    if (deductions === undefined) throw Error('150万円判定用の所得控除が必要です。')
    const limit = lowIncomeBase + deductions,
      ok = total <= limit
    step(
      'もう一つの金額条件',
      '他の所得は20万円以下。給与全体の' +
        yen(total) +
        'を、150万円に指定の所得控除' +
        yen(deductions) +
        'を足した' +
        yen(limit) +
        'と比較します。',
      payExempt,
    )
    return result(
      'calculated',
      ok ? '指定の控除を含む金額条件で、申告不要の特例に該当' : 'どちらの金額条件にも当てはまりません',
      ok ? eligibleDetail : needCheck,
      { eligible: Number(ok), combined, limit },
    )
  },
})

const pensionfile = conditionalRule({
  id: 'pensionfile',
  area,
  name: '公的年金等の確定申告不要制度',
  question: '公的年金を受けている人は、ほかに所得があっても確定申告が不要になる？',
  primary: publicExempt,
  scope:
    '2026年分の日本の居住者で公的年金等に係る雑所得がある場合の所得税法121条3項を扱います。遺族・障害年金などの非課税の給付、個人年金、損失などは別途確認してください。',
  reading: [g.pension, g.check, g.ret],
  fields: {
    pensionKind: choice(
      '公的年金等と源泉徴収の扱い',
      {
        source: '公的年金等がすべて源泉徴収の対象（法定の徴収不要分を含む）',
        abroad: '日本の源泉徴収対象外となる外国の公的年金等がある',
        unusual: '非課税の年金・個人年金などの区分が未整理',
        review: unsure,
      },
      '税額が0円かどうかと、源泉徴収の対象かは別です。所得税法203条の7により徴収不要のものは最初の選択肢に含めます。',
    ),
    filePension: money(
      '公的年金等の年間収入',
      '対象の公的年金等を、公的年金等控除前の金額で合計してください。',
      1,
    ),
    pensionOther: money(
      '公的年金等に係る雑所得以外の所得合計',
      'アルバイトの給与なら給与所得控除後の金額です。公的年金等に係る雑所得のほかに対象となる所得がない場合は0円とします。',
    ),
  },
  inputRefs: () => [publicExempt, 'income.35.2', 'income.35.3', 'income.203_2.1', 'income.203_7.1'],
  inactive({ pensionKind: kind, filePension: annual }) {
    if (kind && kind !== 'source') return ['filePension', 'pensionOther']
    return annual !== undefined && annual > pensionLimit ? ['pensionOther'] : []
  },
  run({ pensionKind: kind, filePension: annual, pensionOther: other }, step) {
    if (kind === 'review' || kind === 'unusual') {
      step('年金の区分', '公的年金等の範囲と源泉徴収の扱いを特定できません。', publicExempt, 'income.35.3')
      return review(
        '支払通知や源泉徴収票等で公的年金等の区分と源泉徴収の対象を確認してください。非課税の給付は収入に足しません。',
      )
    }
    step(
      '源泉徴収の確認',
      kind === 'abroad'
        ? '日本の源泉徴収の対象外になる外国の公的年金等を含みます。'
        : '公的年金等は法定の徴収不要分を除き、すべて源泉徴収の対象です。',
      publicExempt,
      'income.203_2.1',
      'income.203_7.1',
    )
    if (kind === 'abroad')
      return result('calculated', '源泉徴収の条件で、公的年金等の特例は対象外', needCheck, { eligible: 0 })
    if (annual === undefined) throw Error('年金収入が必要です。')
    step(
      '公的年金等の収入',
      yen(annual) + 'を400万円と比較します。年金の所得額に換算する前の収入です。',
      publicExempt,
      'income.35.2',
    )
    if (annual > pensionLimit)
      return result('calculated', '年金収入が400万円を超え、特例は対象外', needCheck, { eligible: 0 })
    if (other === undefined) throw Error('ほかの所得が必要です。')
    step(
      '公的年金等に係る雑所得以外',
      yen(other) + 'を20万円と比較します。給与があれば給与所得控除後の所得を使います。',
      publicExempt,
      'income.28.2',
    )
    const ok = other <= threshold
    return result(
      'calculated',
      ok ? '公的年金等の確定申告不要制度に該当' : 'ほかの所得が20万円を超え、年金の特例は対象外',
      ok ? eligibleDetail : needCheck,
      { eligible: Number(ok) },
    )
  },
})
const townfile = conditionalRule({
  id: 'townfile',
  area,
  name: '給与や副業がある人の住民税申告',
  question: '副業の所得が20万円以下でも住民税の申告は必要？',
  primary: local,
  reading: [g.city, g.tax, g.pension],
  scope:
    '2026年中の所得について、2027年1月1日の住所地で課税される一般の個人を想定します。申告済み内容に追加の控除等はなく、条例で申告が免除される人、政令の例外、分離課税や損失などは別に確認します。',
  fields: {
    localReturn: choice(
      '所得税の申告と住民税の手続',
      {
        sent: '対象の所得・必要事項を含めて所得税の確定申告済み',
        none: '確定申告はせず、住民税もまだ申告していない',
        exception: '条例の例外・控除の追加・申告内容の訂正などがある',
        review: unsure,
      },
      '住所地の市区町村へ個人住民税の申告が別に必要かを確認します。所得税の確定申告を省けるかは別の判定です。',
    ),
    localIncome: choice(
      '前年の所得と支払報告',
      {
        onlypay: '給与だけで全勤務先の支払報告あり',
        onlypension: '公的年金等だけで支払報告あり・追加の控除なし',
        side: '本業のほかに課税対象の副業所得がある（給与以外）',
        various: '給与所得と公的年金等の雑所得の両方がある',
        unreported: '支払報告がない・1月1日には受け取っていない',
        review: unsure,
      },
      '上の2つは、1月1日にも報告義務のある支払者から受給し、ほかの所得がない例です。前年にバイト先から受けた給与を副業の雑所得には入れません。',
    ),
  },
  inputRefs: () => [local, deemed, 'localTax.45_2.1', 'localTax.45_3.1'],
  inactive: ({ localReturn }) => (localReturn === 'none' ? [] : ['localIncome']),
  run({ localReturn: route, localIncome: kind }, step) {
    if (route === 'sent') {
      step(
        '所得税の申告と住民税',
        '所得税の確定申告書を提出した日に、住民税の申告書も提出したものとみなす規定です。',
        deemed,
        'localTax.45_3.1',
      )
      return result(
        'calculated',
        '原則として住民税を別に申告する必要はありません',
        '確定申告の内容が正しく、追加や訂正がない場合です。市区町村から届く通知も確認してください。',
        { separate: 0 },
      )
    }
    if (route !== 'none' || kind === 'review' || kind === 'unreported') {
      step(
        '個別に確かめる点',
        '支払報告の提出、所得や控除の内訳、市区町村の条例を確認します。',
        local,
        deemed,
        'localTax.317_6.1',
        'localTax.317_6.4',
      )
      return review('1月1日の住所地へ、源泉徴収票などを用意して申告の要否を確認してください。')
    }
    const report = kind === 'onlypay' || kind === 'onlypension'
    step(
      '所得と支払報告',
      report
        ? '給与のみ、または公的年金等のみで、1月1日に報告義務のある支払者から受給し、追加の控除などはありません。'
        : '課税対象の副業所得などがあるため、給与だけ・公的年金等だけの場合の例外には該当しません。',
      local,
      'localTax.45_2.1',
      'localTax.317_6.1',
      'localTax.317_6.4',
    )
    if (report)
      return result(
        'calculated',
        '支払報告の条件から、原則として別の申告は不要',
        '支払報告に漏れがないか、控除の追加などがないかも確認してください。',
        { separate: 0 },
      )
    step(
      '所得税との違い',
      '所得税の20万円の特例を住民税の申告に当てはめません。',
      local,
      payExempt,
      publicExempt,
    )
    return result(
      'calculated',
      '原則として住民税の申告が必要です',
      '所得税の確定申告をしない場合は、1月1日の住所地の市区町村で原則3月15日までに申告します。条例による取扱いは市区町村で確認してください。',
      { separate: 1 },
    )
  },
})
const adjust = 'income.190.1'
const yearadjust = conditionalRule({
  id: 'yearadjust',
  area,
  name: '12月の年末調整の対象',
  question: '会社員は給与収入がいくらまで年末調整を受けられる？',
  primary: adjust,
  reading: [g.adj, g.adjpay, g.tax],
  scope:
    '2026年の12月に、居住者の主たる給与について行う通常の年末調整です。年の中途の調整、転職時の確認書類、国外への転勤、災害減免などは個別に確認します。',
  fields: {
    adjustPay: money(
      '年末調整の対象となる給与収入',
      '主な給与支払者がその年に支払うことが確定した給与と賞与の合計。対象となる前職分を含め、同時に勤める他社の従たる給与は除きます。',
      1,
    ),
    adjustSituation: choice('年末の勤務状況', {
      year: '主な勤務先で年末まで勤務・例外なし',
      joined: '再就職後も年末まで勤務・対象の前職分は確認済み',
      separate: '同時に勤める副業先の従たる給与について',
      retired: '退職済み・出国・前職分の確認が未了',
      disaster: '災害減免による源泉税の徴収猶予や還付あり',
      review: unsure,
    }),
    adjustForm: choice(
      '扶養控除等申告書',
      {
        filed: '年末調整を行う日までに提出',
        missing: '年末調整を行う日までに未提出',
        review: unsure,
      },
      '扶養する人がいない場合も、主な勤務先への提出を確認します。',
    ),
  },
  inputRefs: () => [adjust, 'income.194.1', 'income.195.1'],
  inactive({ adjustPay: total, adjustSituation: kind }) {
    if (total !== undefined && total > salaryLimit) return ['adjustSituation', 'adjustForm']
    if (kind && kind !== 'year' && kind !== 'joined') return ['adjustPay', 'adjustForm']
    return []
  },
  run({ adjustPay: total, adjustSituation: kind, adjustForm: form }, step) {
    if (total !== undefined && total > salaryLimit) {
      step('給与の上限', yen(total) + 'が2,000万円を超えています。', adjust)
      return result(
        'calculated',
        '給与の上限を超え、年末調整の対象外',
        '給与全体について所得税の確定申告も確認してください。',
        { eligible: 0 },
      )
    }
    if (kind === 'separate') {
      step(
        '主な給与と従たる給与',
        '同時に勤務する先からの従たる給与は原則として年末調整の対象外です。',
        adjust,
        'income.194.1',
        'income.195.1',
      )
      return result(
        'calculated',
        '副業先の従たる給与は原則として対象外',
        '2か所以上から給与を受ける人の確定申告の条件も確認してください。',
        { eligible: 0 },
      )
    }
    if ((kind !== 'year' && kind !== 'joined') || form === 'review') {
      step(
        '年末調整の前提',
        '年末の勤務先、前職分の証明、災害減免、書類の提出時点などを確認します。',
        adjust,
        'income.194.1',
      )
      return review(
        '年の中途で年末調整する場合、災害減免がある場合などは別の扱いです。主な勤務先と確認してください。',
      )
    }
    const ok = form === 'filed'
    if (total === undefined) throw Error('調整対象の給与が必要です。')
    step(
      '年間給与',
      '主な勤務先が調整する給与は' +
        yen(total) +
        'で、2,000万円以下です。' +
        (kind === 'joined' ? '対象の前職の給与も含めます。' : ''),
      adjust,
    )
    step(
      '扶養控除等申告書',
      ok ? '年末調整を行う日までに提出済みです。' : '年末調整を行う日までに提出していません。',
      adjust,
      'income.194.1',
    )
    return result(
      'calculated',
      ok ? '12月の年末調整の対象です' : '申告書が未提出のため、通常の年末調整の対象外です',
      '年末調整を受けても、副業などの状況によって確定申告が必要な場合があります。',
      { eligible: Number(ok) },
    )
  },
})

const request = 'localTax.root_7.8',
  condition = 'localTax.root_7.9',
  failed = 'localTax.root_7.13'
const onestop = conditionalRule({
  id: 'onestop',
  area,
  name: 'ふるさと納税のワンストップ特例',
  question: 'ふるさと納税は何自治体までワンストップ特例を使える？ 確定申告もする場合は？',
  primary: request,
  reading: [g.one, g.furutax],
  scope:
    '2026年中の特例控除対象のふるさと納税について、申告の有無、寄附先の自治体の数、各団体への申請と翌年1月1日の住所を確認します。上限額、自己負担額、個別の申請の到着、寄附先の指定は確認しません。',
  fields: {
    filingRoute: choice('確定申告と住民税申告', {
      none: '確定申告不要制度の対象で、どちらの申告もしない',
      income: '所得税の確定申告をする（医療費控除・還付申告なども含む）',
      local: '個人住民税の申告書を提出する',
      must: '確定申告が必要・申告不要制度の対象外',
      review: unsure,
    }),
    recipients: integer(
      '寄附先の自治体数',
      '団体',
      1,
      2500,
      '同じ自治体に何度寄附しても1団体です。都道府県と市区町村を合わせて数えます。',
    ),
    noticeState: choice(
      '寄附先ごとの申請と住所',
      {
        all: '各寄附について申請・必要な変更手続が全て完了',
        missing: '未申請、または受付・手続に未確認の点がある',
        mismatch: '通知先に1月1日の住所地と異なる市区町村がある',
        review: unsure,
      },
      '全ての申請が期限内に受理され、必要な住所変更なども反映されたかを確かめます。',
    ),
  },
  inputRefs: () => [request, condition, failed, 'localTax.root_7.6'],
  inactive({ filingRoute: route, recipients: n }) {
    if (route && route !== 'none') return ['recipients', 'noticeState']
    return n !== undefined && n > municipalityLimit ? ['noticeState'] : []
  },
  run({ filingRoute: route, recipients: n, noticeState: state }, step) {
    if (route === 'review') {
      step('申告の予定', '確定申告が必要か、控除を受けるために申告するかを確認します。', request, failed)
      return review('申告不要制度に該当し、所得税や個人住民税の申告書を提出しないか確認してください。')
    }
    const recalc = '寄附金の控除を受けるには、申請済み分も含め、対象の寄附をすべて申告に含めてください。'
    if (route !== 'none') {
      step(
        '申告との関係',
        route === 'income'
          ? '所得税の確定申告により、申請済みのワンストップ特例も無効になります。'
          : route === 'local'
            ? '住民税の申告書を提出する場合も特例の求めはなかったものと扱われます。'
            : '確定申告不要制度の適用を受ける人のための特例です。',
        request,
        failed,
        'localTax.root_7.6',
        deemed,
      )
      return result('calculated', '申告する場合などはワンストップ特例を使えません', recalc, { eligible: 0 })
    }
    if (n === undefined) throw Error('寄附先の数が必要です。')
    step(
      '寄附先の数',
      n + '団体。寄附の回数ではなく、異なる自治体の数を5団体と比較します。',
      request,
      condition,
      failed,
      'localTax.root_7.2',
      'localTax.root_7.6',
    )
    if (n > municipalityLimit)
      return result('calculated', '寄附先が5団体を超え、ワンストップ特例は対象外', recalc, { eligible: 0 })
    step(
      '申請と住所',
      '寄附ごとの申請と、翌年1月1日の住所地に通知されるかを確認します。',
      'localTax.root_7.10',
      'localTax.root_7.11',
      'localTax.root_7.12',
      failed,
    )
    if (state !== 'all')
      return review(
        state === 'mismatch'
          ? '実際の住所地と通知先が違うと、その通知に係る特例の求めはなかったものとされます。寄附先と住所地に申請・変更の状況を確認してください。'
          : '申請していない分や、受付が未確認の分があります。寄附先に確認し、確定申告をする場合は寄附全件を含めてください。',
      )
    return result(
      'calculated',
      'ワンストップ特例の条件に当てはまります',
      '後から確定申告や個人住民税の申告をする場合は、申請した寄附も含めて申告してください。',
      { eligible: 1 },
    )
  },
})

const misc = 'income.35.2',
  expense = 'income.37.1'
const sideprofit = conditionalRule({
  id: 'sideprofit',
  area,
  name: '副業の雑所得と必要経費',
  question: '副業が雑所得なら売上から経費を引くと所得はいくら？',
  primary: misc,
  reading: [g.misc, g.sidecase, g.loss],
  scope:
    '2026年の総合課税の雑所得のうち、公的年金等以外を一括します。すでに判定した総収入金額と算入できる必要経費を使用します。所得区分、個別の経費性、家事按分、特別な計算や税額は別に確認します。',
  fields: {
    sideKind: choice('副業などの所得区分', {
      ordinary: '年金以外で総合課税の雑所得・経費の範囲も確認済み',
      payroll: 'アルバイトなどの給与所得',
      business: '事業所得・不動産所得',
      mixed: '複数の区分・申告分離課税・経費の範囲が不明',
      review: unsure,
    }),
    sideSales: money(
      '副業等の総収入金額',
      '公的年金等を除く対象の雑所得の年間総収入金額。手取りではなく、必要経費を引く前の金額です。',
    ),
    sideCosts: money(
      '副業等の必要経費',
      '対象の年間総収入に対して経費に算入できる金額を入力します。家事費などは含めません。',
    ),
  },
  inputRefs: () => [misc, 'income.36.1', expense, 'income.69.1'],
  inactive: ({ sideKind }) => (sideKind && sideKind !== 'ordinary' ? ['sideSales', 'sideCosts'] : []),
  run({ sideKind: kind, sideSales: sales, sideCosts: costs }, step) {
    if (kind !== 'ordinary') {
      step(
        '所得区分の確認',
        '給与・事業・申告分離課税等では計算方法や集計の仕方が異なります。',
        misc,
        'income.28.2',
        expense,
      )
      return review(
        '雑所得に該当する収入と、算入できる必要経費の範囲を確認してください。アルバイトの給与にはこの引き算を使いません。',
      )
    }
    if (sales === undefined || costs === undefined) throw Error('収入と経費が必要です。')
    const amount = sales - costs
    step(
      '公的年金等以外の雑所得',
      yen(sales) + ' − ' + yen(costs) + ' ＝ ' + yen(amount) + '。',
      misc,
      'income.36.1',
      expense,
    )
    if (amount < 0) {
      step('損失の扱い', 'この赤字を給与所得などの他の所得区分から差し引くことはできません。', 'income.69.1')
      return result(
        'calculated',
        '雑所得のうち年金以外の部分は' + yen(-amount) + 'の赤字',
        '給与など他の区分との損益通算はできません。年金等の雑所得がある場合の区分内の計算は別に確認してください。',
        { amount },
      )
    }
    return result(
      'calculated',
      '年金以外の雑所得は' + yen(amount),
      '確定申告の20万円判定は、給与・退職所得以外のほかの所得や、他社の給与にも注意してください。' +
        localWarning,
      { amount },
    )
  },
})

const fileday = rule({
  id: 'fileday',
  area,
  name: '所得税の確定申告期間と納期限',
  question: '2026年分の所得税の確定申告はいつからいつまで？',
  primary: basic,
  reading: [g.system, g.ret, g.refund],
  scope:
    '居住者の通常の所得税の確定申告期間と申告による納付期限を2022〜2026年分について計算します。還付のみの申告、振替納税の引落日、延長、準確定申告、出国などは対象外です。',
  fields: {
    returnKind: choice('申告の種類', {
      ordinary: '国内の通常の確定申告・納付で特別な延長なし',
      refund: '申告義務がなく還付を受けるための申告',
      special: '準確定申告・出国・災害等の特例・振替日',
      review: unsure,
    }),
    incomeYear: integer(
      '所得が生じた年',
      '年分',
      2022,
      2026,
      '申告書を出す年ではなく、対象の所得が生じた年を西暦で指定します。',
    ),
  },
  inputRefs: () => [basic, 'income.128.1', 'tax.10.2', 'taxOrder.2.2', refund],
  incompleteReview({ returnKind }) {
    if (returnKind && returnKind !== 'ordinary')
      return {
        reason: '通常の申告期限を適用できない場合があります。',
        detail: periodNote(returnKind),
        refs: [basic, refund],
      }
  },
  run({ incomeYear: y, returnKind: kind }, step) {
    if (kind !== 'ordinary') {
      step('申告の種類', '通常の申告期限を適用できない場合があります。', basic, refund)
      return review(periodNote(kind))
    }
    const first = y + 1 + '-02-16',
      end = y + 1 + '-03-15'
    step(
      '原則の期間',
      y +
        '年分の申告期間は' +
        displayDate(first) +
        'から' +
        displayDate(end) +
        'までです。申告して納める所得税の通常の納期限も末日です。',
      basic,
      'income.128.1',
    )
    const d = taxPeriod(first, end, step, y + '年分の確定申告と納付')
    return d.status === 'calculated'
      ? { ...d, headline: displayDate(first) + 'から' + displayDate(String(d.values.adjusted)) + 'まで' }
      : d
  },
})
function periodNote(kind: string) {
  return kind === 'refund'
    ? '申告義務がなく還付を受ける場合は原則として翌年1月1日から5年間、通常の申告期間の前にも提出できます。課税関係や個別の期限は税務署で確認してください。'
    : '出国や死亡、災害などの場合や口座からの振替日は、通常の申告・納付期限とは分けて確認してください。'
}

export const filingRules = [payfile, pensionfile, townfile, yearadjust, onestop, sideprofit, fileday]
