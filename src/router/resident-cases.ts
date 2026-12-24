import { residentExplanationsFor } from './resident-explanations.ts'
import { residentLetters } from './resident-letters.ts'
import { localTaxName, taxNotice, moveInquiry, leavingPayroll } from './resident-notice.ts'

// A tax year, a bill or a payroll deduction can describe the situation and
// is not, by itself, a request to calculate a year's pay or a filing duty.
const payroll = /給与|給料|勤務先|会社員|会社から|勤め先|職場|新卒|就職|入社|社会人/
const deductions = /天引|特別徴収|差し?引|引き?去|控除され|引かれ|引いて|引くように/
const report =
  /(?:どの|どんな|何の|どういう|どのような)(?:ような)?(?:資料|情報|書類|データ)|何を(?:基|もと|根拠)|なぜ分か|どうやって.{0,8}(?:把握|分か|わか|決め|わかる)/
const job = /就職|新社会人|勤め始め|入社|働き始め|卒業|会社員にな|新卒|社会人/
const second = /(?:[2二]年目|翌年|翌年度|次の年|初めて.{0,9}(?:[6六]月|引かれ|天引))/
const change =
  /手取り.{0,7}(?:減|少な)|なぜ|なんで|どうして|理由|急に|突然|ようにな|いつから|引かれた|引かれてい|引かれ始|始ま/
const spouse = /(?:私の|自分の|うちの)?(?:妻|夫|配偶者|嫁|旦那|主人)/
const form =
  /申告.{0,25}(?:どうやって|どうすれ|どのよう|方法|やり方|電子|オンライン|郵送|仕方)|(?:どうやって|どのよう).{0,12}申告/
const household = /扶養(?:の|され|親族|内|家族|に入|範囲|中)|控除対象配偶者/
const noIncome =
  /(?:所得|収入)(?:が|は|も)?(?:全く|まったく|一切)?(?:ゼロ|0円|なかった|ありません|無かった|ない|無い)|無収入|無所得/
const filing =
  /申告(?:の|は|が|を)?(?:必要|不要|しな|すべ|いる|しない|義務|要否|要る|いらな|しなく|が必要|するの)|申告.{0,8}(?:必要|不要|いる[?]|いらない)/
const benefits =
  /失業(?:手当|給付(?:金)?|保険(?:の)?(?:手当|給付金)?)|(?:遺族|障害)(?:基礎|厚生)?年金|雇用保険の基本手当/
const paymentTax =
  /税(?:金)?(?:は|も|が|って|を)?(?:かか|掛か|払|納め|引か)|課税(?:所得(?:に|と|です|[?。]|$)|対象|され|です|になる)|非課税(?:か|です|なの|になる)|税金(?:の扱い|は[?]?$)/
const nonPersonal =
  /法人住民税|法人(?:の|用の)?(?:住民税|[市区町村都道府県]民税)|法人税|法人事業|紛失|再発行|不服申立|行政不服|課税処分|事業主として|送付先を|死亡退職/
const taxable = /税負担|税金|所得税|住民税|[市区町村都道府県]民税/
const limit = /夫婦で合算|相続|死亡|失踪|税理士|租税条約|海外|国外|扶養されていな|扶養ではな|扶養を外れ|離婚/
const ownAnnual =
  /(?:自分|[私僕]|本人|自分自身)の(?:給与|額面|年収|年俸)|(?:年収|年俸|給与収入|額面)[はがの:]*[\d〇零一二三四五六七八九十百千万億]|課税所得|給与の税金|税の内訳|手取り(?:は|が)?(?:いくら|何円|計算|試算)|手取りを(?:知|教|試算|計算)|税額を(?:試算|計算)/
const other = /別の人|別の相談|別件|ところで|また別に|一方で|他の質問|話は変わ|次の質問/

export function filingHistory(s: string) {
  return /申告(?:を)?(?:し|やっ)た(?:こと|事)(?:が|は|も)?(?:ありま[せ]|な[いか]|無い)|(?:今まで|これまで|ずっと|一度も|1度も).{0,12}申告(?:を)?し(?:てい|て|たことが)?(?:な|ませ|いませ)/.test(
    s,
  )
}

export function residentCases(q: string) {
  const add = new Set<string>()
  const skip = new Set<string>()
  const stop = new Set<string>()
  const show = (...ids: string[]) => ids.forEach((id) => add.add(id))
  const omit = (...ids: string[]) => ids.forEach((id) => skip.add(id))
  const { matched: letters, prevent } = residentLetters(q)
  for (const id of letters.keys()) show(id)
  for (const id of prevent) omit(id)
  const detail = residentExplanationsFor(q)
  for (const [id, view] of detail.chosen) {
    if (view !== 'standard' || !letters.has(id)) letters.set(id, view)
    show(id)
    skip.delete(id)
  }
  for (const id of detail.avoid) if (!letters.has(id)) omit(id)
  for (const id of detail.withhold) stop.add(id)
  const move = moveInquiry(q)
  if (move?.kind === 'duplicates') {
    show('resident-enquiry')
    omit('resident-location')
    stop.add('resplace')
  } else if (move?.kind === 'location') {
    show('resident-location')
    if (!/納付方法|支払い方|普通徴収|払い方|納付場所|どこで払|どこで納|コンビニ|郵便局|銀行/.test(q))
      omit('resident-direct')
  }
  if (leavingPayroll(q)) show('resident-retirement')
  const named = localTaxName.test(q)
  if (nonPersonal.test(q)) {
    if (
      /法人(?:の|用の)?(?:住民税|[市区町村都道府県]民税)/.test(q) &&
      !/個人(?:の)?(?:住民税|[市区町村都道府県]民税)/.test(q)
    ) {
      for (const id of ['resplace', 'resbill', 'respay', 'respension', 'resexit', 'townfile', 'salary'])
        stop.add(id)
    }
    return { add, skip, stop, letters }
  }
  // A self-contained estimate elsewhere in the question must survive.
  const own = ownAnnual.test(q)
  const explain = () => {
    if (!own) stop.add('salary')
  }
  if (
    letters.size &&
    !/(?:給与|給料)[0-9,万億円]+の税金|給料(?:の)?税金|給与(?:の)?税金|税の内訳|手取り|税額を?(?:計算|試算)/.test(
      q,
    )
  )
    explain()
  if (
    letters.get('resident-filing') === 'tax-return-office' &&
    !/副業|年金|申告(?:が|は)?必要な人|給与所得者|申告(?:は|を|が)?しなくて|万円/.test(q)
  ) {
    stop.add('townfile')
    stop.add('payfile')
  }
  const wage = payroll.test(q) && deductions.test(q)
  const linked = !other.test(q)
  if (named && linked && wage && !/年金|退職|失業|死亡|転職|再就職|会社の事務|雇用主/.test(q)) {
    if (
      job.test(q) &&
      second.test(q) &&
      change.test(q) &&
      !/計算式|勤続|毎月いくら|毎月何円|税率|異動届/.test(q)
    ) {
      show('tax-year-local', 'resident-salary')
      explain()
    }
    if (
      report.test(q) &&
      /決ま|算定|計算|決め|算出|わか|分か|把握|根拠/.test(q) &&
      !/証明書|年末調整の書き方|申告書の書き方/.test(q)
    ) {
      show('resident-filing', 'resident-salary')
      if (filingHistory(q) && !filing.test(q) && !/確定申告(?:の)?(?:期限|要件)|申告不要制度/.test(q))
        stop.add('payfile')
      explain()
    }
  }
  if (named && linked) {
    if (
      /家屋敷|事務所等|事務所.{0,6}事業所/.test(q) &&
      /[二2]重|[二2]回|[二2]通|両方|異なる市|[別他]の市/.test(q) &&
      !/所得割と均等割|均等割と所得割/.test(q)
    ) {
      show('resident-enquiry')
      omit('resident-parts')
    }
    if (
      form.test(q) &&
      !/所得税|確定申告|年末調整|医療費|控除|贈与|相続|譲渡|取り消|訂正|修正|株式|配当|申告書の書き方|申告期限|申告書.{0,10}もら|入手|ダウンロード|受け取|記入|書式|用紙|様式/.test(
        q,
      )
    ) {
      show('resident-return', 'resident-form')
    }
    if (
      /年金/.test(q) &&
      /(?:もら[いう]|貰[いう]|受け取[りる]?|受給|支給され).{0,6}(?:始め|始ま|ようにな|はじめ|開始)|(?:初めて|新たに).{0,8}年金|年金.{0,8}受給開始/.test(
        q,
      ) &&
      /手続|どうすれ|申告|何をすれば/.test(q) &&
      !/退職金|企業年金|個人年金|外国|障害年金|遺族年金|保険料|免除申請|源泉徴収票の/.test(q)
    ) {
      show('resident-pension', 'resident-filing')
    }
    if (
      noIncome.test(q) &&
      filing.test(q) &&
      !/年金|保険|副業|控除|寄附|ふるさと|給与収入|確定申告|未申告|学生/.test(q)
    ) {
      show('resident-filing')
      stop.add('townfile')
      if (!/年度|どの年|いつの|いつから|昨年は|退職|納税通知書/.test(q)) omit('tax-year-local')
    }
    if (
      /市町村|市区町村|自治体|住む(?:市|町|場所|所)|住んでいる|市や町|地域|市ごと/.test(q) &&
      /によって|ごとに|変わる|それぞれで|による|次第で|により/.test(q) &&
      /違[いうっ]|異な|変わ|同じ|差が/.test(q) &&
      !/納付|徴収|申告|申請|取扱い|手続|家屋敷|所得税|退職|証明|転居|課税地|ふるさと|控除|年金|条例の条文/.test(
        q,
      )
    ) {
      show('resident-parts')
      explain()
    }
    if (
      /退職(?:金|所得|手当)/.test(q) &&
      /翌年|次の年|翌年度|年明け|今年.{0,4}[6六]月/.test(q) &&
      taxNotice.test(q) &&
      /届|送|来た|くる|二重|なぜ/.test(q) &&
      !/死亡|遺族|相続|年金形式|家屋敷/.test(q)
    )
      show('resident-retirement-pay', 'tax-year-local')
  }
  if (
    !limit.test(q) &&
    linked &&
    !/健康保険|社会保険の扶養|家族手当|年金の扶養|申告書|源泉徴収票|会社の扶養|生活保護|住民税非課税世帯|寡婦|子ども|被扶養者認定|扶養義務/.test(
      q,
    )
  ) {
    const together =
      spouse.test(q) &&
      /(?:パート|アルバイト|給与|働).{0,20}(?:収入|勤|働|代|年収|に出|き始め)|(?:パート|アルバイト)で|パート収入|給与収入|給与年収|年収/.test(
        q,
      ) &&
      /私(?:自身)?の|自分の|僕の|(?:私|僕|自分)と(?:妻|夫|配偶者)|(?:妻|夫|配偶者)と(?:私|僕|自分)|夫婦(?:の|それぞれ)|両方の|双方の|夫と妻|二人の|[夫妻]の.{0,16}(?:夫|妻|配偶者)(?:の|自身)/.test(
        q,
      ) &&
      taxable.test(q) &&
      /変わ|影響|どうな|それぞれ|どうなる|増え|減る|控除|税金は[?。]|税額は[?。]/.test(q)
    if (
      together ||
      (named &&
        household.test(q) &&
        taxNotice.test(q) &&
        /なぜ|どうして|理由|はず|なのに|かかる|届いた|届き/.test(q))
    ) {
      show('resident-threshold')
      omit('resident-liability')
      if (together || !own) stop.add('salary')
    }
  }
  if (
    linked &&
    !named &&
    /退職(?:金|手当|所得)/.test(q) &&
    /(?:退職金|退職手当|退職所得)(?:から引かれる|にかかる|に掛かる|の|を受け取ったときの|にはどんな|にどんな|はどんな|には)(?:税金|税|諸税)/.test(
      q,
    ) &&
    !/障害|遺族|死亡|贈与|相続|年金|分割|手続|証明|申告書|源泉徴収票|退職所得控除|税理士|海外/.test(q)
  )
    show('resident-retirement-pay')
  if (
    benefits.test(q) &&
    paymentTax.test(q) &&
    !/(?:非課税|課税)世帯|相続|遺産|贈与|扶養|保険料|給与所得控除|所得制限|民間|個人年金|企業年金|生活保護|損害保険|退職金|労災|差押|老齢年金だけ/.test(
      q,
    ) &&
    linked
  ) {
    const both = /税金|諸税/.test(q) || (!named && !/所得税/.test(q))
    if (named || both) show('resident-exempt-income')
    if (/所得税/.test(q) || both) show('untaxed-income')
    if (
      (!own || (/課税所得(?:に|と|です)/.test(q) && !/課税所得(?:が|は)?[0-9]|給与年収|手取り/.test(q))) &&
      !/税率|税額|計算|いくら|所得控除|速算表|源泉徴収票/.test(q)
    ) {
      stop.add('income')
      explain()
    }
  }
  for (const id of detail.avoid) if (!letters.has(id)) omit(id)
  for (const id of detail.chosen.keys()) skip.delete(id)
  return { add, skip, stop, letters }
}
