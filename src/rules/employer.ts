import {
  choice,
  conditionalRule,
  date,
  integer,
  invalid,
  result,
  review,
  rule,
  type StepFn,
} from '../engine.ts'
import { afterMonth, civilRange, dayAfter, displayDate as show, weekday } from './dates.ts'
import { holidayOn } from './holidays.ts'

export const employerSources = {
  procedures: {
    title: '厚生労働省　雇用保険の届出先・期間・確認書類',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/koyouhoken/tetsuduki_ichiran01.html',
  },
  kura: {
    title: 'ハローワーク倉敷中央　雇用保険の取得届と行政機関の休日',
    url: 'https://jsite.mhlw.go.jp/okayama-roudoukyoku/news_topics/_70188/33030_00010.html',
  },
  naga: {
    title: '長崎労働局　離職日と雇用保険の資格喪失届の数え方',
    url: 'https://jsite.mhlw.go.jp/nagasaki-roudoukyoku/content/contents/no50-25122201.pdf#page=2',
  },
  sai: {
    title: '埼玉労働局　離職時の添付書類と59歳の区分',
    url: 'https://jsite.mhlw.go.jp/saitama-roudoukyoku/content/contents/002510667.pdf#page=7',
  },
  aichi: {
    title: 'ハローワーク名古屋中　離職票が届かないときの確認先',
    url: 'https://jsite.mhlw.go.jp/aichi-hellowork/list/naka/faq.html',
  },
  acquire: {
    title: '日本年金機構　就職時の健康保険・厚生年金の資格取得届',
    url: 'https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha1/20150422.html',
  },
  loss: {
    title: '日本年金機構　退職等の資格喪失日と届出',
    url: 'https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha1/20150407-02.html',
  },
}
const s = employerSources
const job = '雇用保険'
const employer = 'employment.7.1'
const start = 'employmentRules.6.1',
  end = 'employmentRules.7.1',
  move = 'employmentRules.13.1'
const exception = 'employmentRules.7.3',
  later = 'employmentRules.16.1',
  issue = 'employmentRules.17.1'
const askOffice = '処理状況や特例を管轄のハローワークに確認してください。'
const calendarLimit = '期限に当たる日の休日は2022〜2027年しか照合できません。' + askOffice
const scopeNote =
  '事業主が管轄のハローワークに行う通常の届出です。日雇・特例・遡及処理や加入の可否、個々の受理日は扱いません。'
const special = '日雇・特例・加入の有無や日付が不明'
const jobHold = (ref: string) => ({
  detail: askOffice,
  reason: '届出の前提を確認',
  refs: [employer, ref] as [string, string],
})

// A filing by the employer to a national employment office. Weekends during the
// interval count. Only roll its last day. Do not use this for an insurer.
function file(nominal: string, step: StepFn, office: string, values: Record<string, string>) {
  let deadline = nominal
  for (;;) {
    const holiday = holidayOn(deadline)
    if (holiday === undefined) return review(calendarLimit)
    const md = deadline.slice(-5)
    if (!holiday && weekday(deadline) % 6 !== 0 && md > '01-03' && md < '12-29') break
    deadline = dayAfter(deadline)
  }
  step(
    '末日の休日',
    deadline === nominal
      ? '末日は行政機関の休日ではありません。'
      : '期間中の休日を含めて数え、末日だけを土日、祝日法上の休日、12月29日〜1月3日が明ける' +
          show(deadline) +
          'に繰り越します。',
    'adminHoliday.1.1',
    'adminHoliday.2.1',
    'holiday.2.1',
    'holiday.3.1',
    'holiday.3.2',
    'holiday.3.3',
  )
  return result(
    'calculated',
    '通常の届出期限は' + show(deadline),
    office + '。提出が遅れた場合も早めに手続を相談してください。',
    { ...values, nominal, deadline },
  )
}
const office = '事業所を管轄するハローワークに提出します'
const jobenter = rule({
  id: 'jobenter',
  area: job,
  name: '雇用保険の資格取得届の期限',
  question: '入社した社員の雇用保険の資格取得届はいつまでに出す？',
  primary: start,
  scope: scopeNote,
  reading: [s.procedures, s.kura],
  fields: {
    basis: choice(
      '取得の状況',
      { normal: '雇用保険の資格取得日を確認した', review: special },
      '初出勤日や給与の支払日と一致するとは限りません。',
    ),
    eventDay: date('雇用保険の資格取得日'),
  },
  incompleteReview: (f) => (f.basis === 'review' ? jobHold(start) : undefined),
  run(f, step) {
    if (f.basis === 'review') return review(askOffice)
    if (!civilRange(f.eventDay)) return review(calendarLimit)
    const nominal = dayAfter(afterMonth(f.eventDay), 9)
    step(
      '取得月の翌月',
      show(f.eventDay) + 'が属する月の翌月10日、' + show(nominal) + 'が休日調整前の期限です。',
      employer,
      start,
    )
    return file(nominal, step, office, { acquired: f.eventDay })
  },
})
const jobexit = rule({
  id: 'jobexit',
  area: job,
  name: '雇用保険の資格喪失届の期限',
  question: '退職に伴う雇用保険の資格喪失届はいつまで？',
  primary: end,
  scope: '通常の退職か、資格を喪失した日が確定した場合。' + scopeNote,
  reading: [s.procedures, s.naga, s.sai],
  fields: {
    basis: choice(
      '日付の意味',
      {
        leaving: '通常の退職日から数える',
        lost: '確認済みの雇用保険の資格喪失日から数える',
        review: special,
      },
      '通常の退職では退職日の翌日が資格喪失日です。',
    ),
    eventDay: date('選んだ退職日または雇用保険の資格喪失日', '最後に出勤した日とは限りません。'),
  },
  incompleteReview: (f) => (f.basis === 'review' ? jobHold(end) : undefined),
  run(f, step) {
    if (f.basis === 'review') return review(askOffice)
    if (!civilRange(f.eventDay)) return review(calendarLimit)
    const lost = f.basis === 'leaving' ? dayAfter(f.eventDay) : f.eventDay
    const firstDay = dayAfter(lost),
      nominal = dayAfter(lost, 10)
    step(
      '被保険者でなくなった日',
      f.basis === 'leaving'
        ? show(f.eventDay) + 'の退職により、その翌日の' + show(lost) + 'に資格を失います。'
        : show(lost) + 'を確認済みの資格喪失日として使います。',
      employer,
      'employment.4.1',
      'employment.4.2',
      end,
    )
    step(
      '10日間',
      show(firstDay) +
        'を1日目とし、' +
        show(nominal) +
        'が10日目です。離職票が本人に届くまでの期間とは異なります。',
      end,
    )
    return file(nominal, step, office, { lost, firstDay })
  },
})
const jobshift = conditionalRule({
  id: 'jobshift',
  area: job,
  name: '雇用保険の転勤届の期限と提出先',
  question: '支店に転勤したときの雇用保険の転勤届はいつまでにどこへ出す？',
  primary: move,
  scope: '同じ事業主の下で雇用保険の事業所を移ったとき。' + scopeNote,
  reading: [s.procedures],
  fields: {
    basis: choice('移動の内容', {
      other: '同一の事業主の別の雇用保険適用事業所に転勤',
      same: '同じ適用事業所の中での配置換え',
      review: '転籍・出向・所属先が不明など',
    }),
    eventDay: date('転勤の事実があった日', '辞令を受け取った日と区別します。'),
  },
  inactive: (f) => (f.basis === 'same' ? ['eventDay'] : []),
  incompleteReview: (f) => (f.basis === 'review' ? jobHold(move) : undefined),
  run(f, step) {
    if (f.basis === 'review') return review(askOffice)
    if (f.basis === 'same' && f.eventDay !== undefined)
      return invalid('同一事業所内の異動に転勤日の指定は不要です。', 'basis', 'eventDay')
    step(
      '転勤先',
      f.basis === 'other'
        ? '同じ事業主の一つの適用事業所から別の適用事業所に移ります。'
        : '同じ適用事業所内での配置換えです。',
      move,
    )
    if (f.basis === 'same')
      return result(
        'unmet',
        '事業所間の転勤届の対象にはなりません',
        '部署名だけでなく、雇用保険上の適用事業所が同じことを確認してください。',
        { transfer: 0 },
      )
    if (f.eventDay === undefined || !civilRange(f.eventDay)) return review(calendarLimit)
    const firstDay = dayAfter(f.eventDay),
      nominal = dayAfter(f.eventDay, 10)
    step(
      '転勤日の翌日から10日',
      show(firstDay) +
        'から数えて10日目は' +
        show(nominal) +
        'です。転勤後の事業所の所在地で提出先が決まります。',
      employer,
      move,
    )
    return file(nominal, step, '転勤後の' + office, { firstDay })
  },
})
const jobletter = conditionalRule({
  id: 'jobletter',
  area: job,
  name: '離職票のための離職証明書の添付と後日の請求',
  question: '本人が離職票はいらないと言っています。離職証明書を省けますか？',
  primary: end,
  scope:
    '通常の離職に伴う雇用保険の資格喪失届と、本人からの後日の求め。特別な添付省略・遡及処理や再交付、労基法上の退職証明書は扱いません。',
  reading: [s.sai, s.procedures, s.aichi],
  fields: {
    request: choice(
      '本人の希望と手続の段階',
      {
        want: '資格喪失届を出す段階で交付を希望',
        silent: '不要という申し出はない',
        decline: '本人が離職票は不要と明示',
        after: '添付せず届けた後、本人が離職票のため証明書を請求',
        filed: '離職証明書を提出済みで本人が改めて請求',
        review: '特別な添付省略・再交付・事情が不明',
      },
      '会社が作成するのは離職証明書です。離職票を交付するのはハローワークです。',
    ),
    age: integer(
      '離職の日の年齢',
      '歳',
      0,
      130,
      '離職票を希望しない場合だけ使います。現在の年齢と区別してください。',
    ),
  },
  inputRefs: () => [end, exception, later, issue],
  inactive: (f) => (f.request === 'decline' ? [] : ['age']),
  run(f, step) {
    if (f.request !== 'decline' && f.age !== undefined)
      return invalid('年齢は交付を希望しない場合だけ指定してください。', 'request', 'age')
    if (f.request === 'review') {
      step(
        '特則の確認',
        '遡及処理や添付書類の省略については別の定めがあります。',
        'employmentRules.7.5',
        'employmentRules.7.6',
      )
      return review(askOffice)
    }
    if (f.request === 'filed' || f.request === 'after') {
      step(
        '離職後の請求',
        '本人が離職票を請求するために元の事業主へ離職証明書を求めた場合の扱いを確認します。',
        'employment.76.3',
        later,
        issue,
      )
      return f.request === 'after'
        ? result(
            'calculated',
            '元の事業主が本人に離職証明書を交付します',
            '本人は証明書を添えてハローワークに離職票を請求します。交付を希望しなかった後でも請求できます。',
            { provide: 1 },
          )
        : result(
            'calculated',
            '提出済みの離職証明書を重ねて交付する義務はありません',
            'この条文の再度の交付義務は除かれます。離職票の処理状況は事業主やハローワークに確認してください。',
            { provide: 0 },
          )
    }
    step(
      '離職証明書の添付',
      '離職による資格喪失届には、原則として離職証明書と賃金額を示す書類などを添えます。',
      employer,
      end,
    )
    const no = f.request === 'decline'
    const omit = no && f.age !== undefined && f.age < 59
    step(
      '不要の申出と年齢',
      no
        ? '離職日に' + f.age + '歳です。本人が希望しない場合でも、59歳以上にはこの省略規定を使えません。'
        : '本人から不要と明示されていないため、希望しないときの省略規定は使いません。',
      exception,
    )
    if (omit)
      return result(
        'calculated',
        'この場合、離職証明書の添付を省けます',
        '資格喪失届自体は必要です。本人が後で証明書を求めた場合は別に対応します。',
        { attach: 0 },
      )
    step(
      '離職票の交付',
      '離職票はハローワークが資格喪失を確認して交付します。事業主を通じて渡す方法もあります。',
      issue,
      'employmentRules.17.2',
    )
    return result(
      'calculated',
      '資格喪失届に離職証明書を添付します',
      '離職理由などによってほかの書類も必要です。本人に離職票が届く日を示す判定ではありません。',
      { attach: 1 },
    )
  },
})
const medical = '社会保険'
const socialNote =
  '適用事業所の通常の被用者に関する健康保険・厚生年金の届出を扱います。該当する制度の資格と届出義務を確認済みとし、船員、任意継続、同日得喪、年齢到達や特例を除きます。'
const socialAsk = '適用する保険、資格日や届出の特例を年金事務所や健康保険組合で確認してください。'
const socialHold = (h: string, p: string) => ({
  detail: socialAsk,
  reason: '対象と日付の確認',
  refs: [h, p] as [string, string],
})
const hIn = 'healthRules.24.1',
  pIn = 'employeeRules.15.1',
  hOut = 'healthRules.29.1',
  pOut = 'employeeRules.22.1'
// Keep the two civil counting conventions visible. We have no finding about
// when the legal period starts or a particular recipient's holiday practice.
function compare(event: string, h: string, p: string, step: StepFn) {
  if (!civilRange(event)) return review('この日付では期間を確認できません。' + socialAsk)
  const included = dayAfter(event, 4),
    excluded = dayAfter(event, 5)
  step(
    '事実発生から5日以内',
    show(event) + 'を資格の事実発生日として、該当する制度の事業主の届出期間を確認します。',
    'health.48.1',
    h,
    'employeePension.27.1',
    p,
  )
  step(
    '初日の扱い',
    '期間が午前0時から始まる場合の5日目は' +
      show(included) +
      'です。初日を数えない場合は' +
      show(excluded) +
      'です。勤務開始の時刻だけで区別することはできません。',
    'health.194.1',
    'employeePension.93.1',
    'civil.140.1',
    'civil.141.1',
  )
  step(
    '末日が休日の場合',
    '民法の規定では、その日に取引をしない慣習がある場合に限り翌日に満了します。提出先の取扱いを確認してください。',
    'civil.142.1',
  )
  return result(
    'calculated',
    '事実発生から5日以内。早い方の5日目は' + show(included),
    'どちらも休日調整前の暦日です。期限は未確定です。初日の扱いと受付日を提出先で確かめ、早めに届け出てください。',
    { event, included, excluded },
  )
}
const hirein = rule({
  id: 'hirein',
  area: medical,
  name: '健康保険・厚生年金の資格取得届の期間',
  question: '社会保険の資格取得届は入社から何日以内？',
  primary: hIn,
  scope: socialNote,
  reading: [s.acquire],
  fields: {
    basis: choice(
      '取得の状況',
      {
        normal: '通常の被用者で、対象の資格取得日を確認した',
        review: '資格、日付、年齢による特例などの確認が必要',
      },
      '採用通知日や初出勤日とは限りません。',
    ),
    eventDay: date('対象の健康保険または厚生年金の資格取得日'),
  },
  incompleteReview: (f) => (f.basis === 'review' ? socialHold(hIn, pIn) : undefined),
  run(f, step) {
    if (f.basis === 'review') return review(socialAsk)
    step(
      '資格取得日',
      '適用事業所に使用されるに至った日など、対象の制度で確認した資格取得日を使います。',
      'health.35.1',
      'employeePension.13.1',
    )
    return compare(f.eventDay, hIn, pIn, step)
  },
})
const hireout = rule({
  id: 'hireout',
  area: medical,
  name: '健康保険・厚生年金の資格喪失日と届出期間',
  question: '退職時の社会保険の資格喪失届はいつまで？',
  primary: hOut,
  scope: socialNote,
  reading: [s.loss],
  fields: {
    basis: choice(
      '日付の意味',
      {
        leaving: '通常の退職日から数える',
        lost: '確認済みの健康保険または厚生年金の資格喪失日から数える',
        review: '同日得喪・年齢到達・特殊な事情や不明点がある',
      },
      '退職日と資格喪失日を区別してください。',
    ),
    eventDay: date('選んだ退職日または社会保険の資格喪失日'),
  },
  incompleteReview: (f) => (f.basis === 'review' ? socialHold(hOut, pOut) : undefined),
  run(f, step) {
    if (f.basis === 'review') return review(socialAsk)
    if (!civilRange(f.eventDay)) return review('この日付では期間を確認できません。' + socialAsk)
    const day = f.basis === 'leaving' ? dayAfter(f.eventDay) : f.eventDay
    step(
      '資格喪失日',
      f.basis === 'leaving'
        ? show(f.eventDay) + 'の通常の退職では翌日の' + show(day) + 'が資格喪失日です。'
        : show(day) + 'を確認済みの資格喪失日として使います。',
      'health.36.1',
      'employeePension.14.1',
    )
    return compare(day, hOut, pOut, step)
  },
})
export const employerRules = [jobenter, jobexit, jobshift, jobletter, hirein, hireout]
