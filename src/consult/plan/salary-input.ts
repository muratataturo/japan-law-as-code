import { separateFeeYear } from '../taito-inputs.ts'
import { pensionPeriod } from '../../router/collection.ts'
import { employerAmount } from '../../router/tax-list.ts'
import { salarySubject } from './context-goals.ts'
import { partTimeEstimate, residentTax, separateTaxRequests } from './tax-questions.ts'
import { familyTransfer } from './family-transfer.ts'
import { yen } from '../../router/inputs.ts'
import type { Facts } from '../../engine.ts'
import { ceiling } from '../salary/tax.ts'
import { smallNumbers } from '../numbers.ts'

const annual =
  /年収|年俸|給与収入|給与年額|年間の?給与|額面年収|額面で年間|年間支給額|給与の支払金額|(?:給料|給与|額面)(?:は|が|の)?年(?:額)?(?=[\d一二三四五六七八九十百千])/
const specific = /住民税|区民税|市県民税|都民税|森林環境税/
const burden =
  /所得税|諸税|税金|諸々の税|各税|課税額|税負担|税額|税の(?:内訳|合計|種類|差|違い|増減)|課税所得|何税|何の税|税(?:は|が|って)?いくら|何が引かれ|何を引かれ|税別の内訳|税率|税引き?後|手取り|手元に(?:いくら|どれだけ)|引かれる税|いくら引かれ|いくら残る|税(?:と|や|も)(?:社保|社会保険)|確定申告|(?:国|自治体|市区町村|都道府県)に(?:納め|支払う)(?:る)?(?:税|額|分|金額)/
const outside =
  /税務署|納税証明|還付金|納付書|申告書の書き方|ふるさと納税(?:の)?(?:上限|限度)|法人(?:税|の売上)|世帯年収|合算年収/
export function salaryIntent(question: string) {
  const s = question.normalize('NFKC').replace(/\s/g, '')
  if (pensionPeriod(s)) return false
  if (
    employerAmount.test(s) &&
    !/(?:父|母|配偶者|親の|私の|自分の|本人の|私が|私も|勤め|働い|給与明細|会社員)/.test(s)
  )
    return false
  if (
    outside.test(s) &&
    !specific.test(s) &&
    !s.includes('所得税') &&
    !(annual.test(s) && /税金|手取り/.test(s) && !/世帯年収|合算年収|法人の売上/.test(s))
  )
    return false
  if (/住民税(?:の|が|を)?(?:滞納|支払方法|納付方法|納付期限|通知書|納税証明)/.test(s) && !annual.test(s))
    return false
  if (partTimeEstimate(s)) return true
  const context = annual.test(s) || /会社員|サラリーマン|月給|給与(?:明細|所得|額)?|給料/.test(s)
  if (
    specific.test(s) ||
    (residentTax.test(s) && !/法人/.test(s) && /いくら|何円|試算|計算|年収|年俸|内訳/.test(s))
  )
    return true
  if (
    annual.test(s) &&
    /(?:国(?:と|や)(?:自治体|都道府県|市区町村)|(?:自治体|都道府県|市区町村)(?:と|や)国)(?:に|へ)(?:それぞれ|各々)?(?:いくら|どのくらい|どれだけ)(?:払|支払|納め)/.test(
      s,
    )
  )
    return true
  if (
    /(?:バイト|(?<!ア)パート|時給|正社員)/.test(s) &&
    /(?:税金|所得税|税額|課税額)/.test(s) &&
    /手取り|手元に/.test(s) &&
    !/事業所得|売上|フリーランス/.test(s)
  )
    return true
  if (/日給・月給の時間換算|月給の換算/.test(s) && !annual.test(s)) return false
  if (!burden.test(s)) return false
  if (/(?:課税所得|所得控除後)(?:が|は|:)?[\d,]+万?円/.test(s) && !specific.test(s) && !annual.test(s))
    return false
  if (context) return true
  return (
    /(?:億|万)円?(?:の|で|なら|だったら|の場合の?)(?:それぞれの|各種の|各)?税金/.test(s) &&
    !/(?:所得|遺産|相続|贈与|不動産|売上|利益|退職|投資)/.test(s)
  )
}

// Explicit units in original prose. Bare yen are allowed only in a dedicated reply.
export function yenAmount(input: string) {
  const s = input.normalize('NFKC').trim().replace(/円$/, '')
  const m = /^([1-9])([千百十])万$/.exec(s)
  if (m) return Number(m[1]) * ({ 千: 10000000, 百: 1000000, 十: 100000 } as Record<string, number>)[m[2]]
  return yen(smallNumbers(s))
}

const amount = String.raw`(?:[〇零一二三四五六七八九十百千万億\d]+(?:,[〇零一二三四五六七八九十百千万億\d]+)*)(?:円)?`
const labels = String.raw`(?:(?:(?<!ア)パート(?:タイマー)?|(?:アル)?バイト)(?:の)?(?:給与|給料|収入|代)(?:が|は|の)?年(?:間|額)?|額面年収|給与年収|額面で年間|年収|年俸|(?:給料|給与|額面)(?:は|が|の)?年(?:額)?|給与収入|年間の?給与(?:収入|額)?|給与年額|年間支給額|給与の支払金額)`
const insurance = String.raw`(?:(?:年間の?|年額)?(?:社会保険料(?:控除)?|社保(?:料|控除)?)(?:の)?(?:年額|年間|合計額|合計|総額|控除額)?)`
const glue = String.raw`(?:が|は|:|=|の|で|として)?(?:税込み?|額面|年額)?`
const lead =
  /(?:前の|以前の|仮の|去年の|希望|平均|世帯|合算|前年の|昨年の|手取り|月の|毎月の|月額の|別の|事業の|経費後の|控除後の|税引き?後の|除く|目標|年間ではなく|非)$/
const trail =
  /^(?:[0-9〇零一二三四五六七八九十百千万億.円半%]|[か,、やと]\d|台|強|弱|ずつ|に増|に減|前後|程度|ぐらい|くらいの|くらいで|以上|超|以下|未満|から|以外|を除|ではな|でな|じゃな|[よ]り|にしたい|を目指|と聞|かも|以内|ごと|\/|毎月|月額)/
function labelled(s: string, label: string, reverse = false) {
  const join = label === insurance ? glue + '(?:年間|年)?' : glue
  const match = new RegExp(
    reverse ? '(' + amount + ')(?:の|が)(' + label + ')' : '(' + label + ')' + join + '(' + amount + ')',
    'g',
  )
  const hits = [...s.matchAll(match)]
  if (hits.length !== 1) return
  const m = hits[0]
  const before = s.slice(0, m.index)
  const after = s.slice(m.index! + m[0].length)
  const raw = m[reverse ? 1 : 2]
  if (!/[万億円]$/.test(raw) || lead.test(before) || trail.test(after)) return
  if (reverse && /[\d.,\-+−〇零一二三四五六七八九十百千万億]/.test(before.slice(-1))) return
  const n = yenAmount(raw)
  if (n !== undefined && n <= 1_000_000_000_000) return n
}

// These questions name income outside the current salary-only illustration.
// Keep an unambiguous, labelled salary separate from proceeds and market values.
export const studentNotice =
  '学生の場合は、年齢や勤労学生控除などを別に確認してください。この給与の試算には反映できません。'
export const studentSource = 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1175.htm'
const investments =
  /ストック[・ー]?オプション|株式報酬|譲渡益|売却益|暗号資産|仮想通貨|投資信託|NISA|株(?:式)?(?:の)?(?:売買|売却|取引|投資|利益|損益|配当)|株(?:式)?で(?:[\d,〇零一二三四五六七八九十百千]+[万円億]|プラス|マイナス|儲|もうけ|損|利益|稼)|配当所得|譲渡所得|RSU(?![A-Za-z])/i
const rent = /家賃収入|賃貸収入|不動産収入|賃料収入|不動産所得/
// An amount can be used only for the year the tax calculator supports.
// Keep unrelated dates in other questions, e.g. dates of licence issue,
// distinct from income years. Guard insurance as well as gross salary.
const otherIncomeYear =
  /(?:19\d\d|20(?!26)\d\d|令和(?!0?8年|八年)(?:元|\d+|[一二三四五六七八九十]+)|平成(?:元|\d+))年(?!\d{1,2}月\d{1,2}日)/
function datedElsewhere(s: string) {
  if (!otherIncomeYear.test(s)) return false
  const cleaned = s.replace(/(?:2027|令和(?:9|九))年度の(?:個人)?住民税/g, '翌年度の地域の税')
  return otherIncomeYear.test(cleaned)
}
const otherYear =
  /(?:来年|翌年|昨年|前年|去年)(?:度)?(?:に|は|の)?(?:年収)?[\d,〇零一二三四五六七八九十百千]+[万億円]/
// Do not merge another person's contribution, a monthly alternative or an
// unrelated year with the selected salary. Who paid it needs confirmation.
const uncertainInsurance =
  /(?:夫|妻|父|母|両親|配偶者|家族|親族|子ども|子供|他人|別の人|会社|昨年|去年|前年|来年)(?:が払った|が負担した|の|分の|負担の)(?:年額の?|年間の?)?(?:社保|社会保険料)|(?:社保|社会保険料)[^。、!?]{0,24}(?:[万億円]か月|(?:夫|妻|父|母|両親|配偶者|家族|会社)(?:分|負担))|(?:社保|社会保険料)(?:は|が)?(?:昨年|去年|前年|来年)/
// A separate question about the definition of a non-taxable household
// does not turn an explicitly labelled personal salary into joint income.
function salaryContext(text: string) {
  const s = salarySubject(separateFeeYear(text)).replace(
    /([万億円])([、,])(?=(?:2026年|令和(?:8|八)年)(?:分)?(?:の|にかかる)?(?:税金|所得税|住民税|税額))/,
    '$1。',
  )
  if (!/給与年収|給与収入|給与年額|年間の?給与|(?:私|本人|自分)の年収/.test(s)) return s
  return s
    .split(/([。!?;])/)
    .map((part) =>
      /住民税の?非課税世帯/.test(part) &&
      /基準|いつの所得|どの時点|どの年|何年|判定|定義|とは|条件/.test(part) &&
      !/年収|収入|合算|給与|夫婦|夫の|妻の|社保|保険料|[万億円]/.test(part)
        ? part.replace(/住民税の?非課税世帯/g, '住民税の制度')
        : part,
    )
    .join('')
}
export function salaryScopeWarnings(text: string) {
  const s = salaryContext(text.normalize('NFKC').replace(/\s/g, ''))
  const notices: string[] = []
  // A dated licence in a separate sentence is not the salary year.
  // Preserve all actual tax-year references, including links to that date.
  const salaryYear = /同年|当時|その年|その時|当年/.test(s)
    ? s
    : s.replace(
        /((?:国際|国外)(?:運転)?免許(?:証)?の(?:発給日|発行日)(?:は|が|:)?)(?:19|20)\d{2}年\d{1,2}月\d{1,2}日(?=(?:です)?(?:[。!?;]|$))/g,
        '$1',
      )
  if (
    /(?:19|20)(?!26)\d{2}年|令和(?!0?8年|八年)(?:元|[0-9一二三四五六七八九十]+)年|平成|昨年|去年|来年|翌年|前年|前年度/.test(
      salaryYear,
    )
  )
    notices.push(
      '年の指定を確認してください。選べるのは2026年の給与と、それに対応する2027年度の地域の税です。',
    )
  if (
    (!/相続|遺産|贈与|亡くな/.test(s) &&
      /(?:子供|子ども|こども|子|娘|息子)(?:は|が|の)?(?:[1-9一二三四五六七八九十][\d一二三四五六七八九十]*人|いる|います|あり)|(?:妻|夫)(?:は|が|と)(?!いない|なし|無し)(?:いる|います|子|扶養|専業|パート|無職)/.test(
        s,
      )) ||
    /個人事業|事業所得|フリーランス|副業|副収入|複数の収入|配当(?!所得)|年金収入|退職金|海外居住|非居住者|売上|世帯|夫婦|扶養(?!親族?(?:は|が)?(?:なし|無し|いな)|(?:は|が)?(?:なし|無し|いな))|配偶者(?!(?:は|が)?(?:なし|無し|いな))|住宅ローン|ふるさと納税|医療費控除|生命保険料控除/.test(
      s,
    )
  )
    notices.push(
      '給与以外の所得・家族構成・追加の控除などはこの試算に反映できません。条件が異なる場合は個別確認を選んでください。',
    )
  if (
    /勤労学生|学生(?:の)?(?:アルバイト|バイト)|(?:自分|本人|私)(?:が|は)(?:大学生|高校生|学生)|大学生(?:です|で、|の給与)|高校生(?:です|で、|の給与)/.test(
      s,
    )
  )
    notices.push(studentNotice)
  if (uncertainInsurance.test(s))
    notices.push(
      '社会保険料の負担者や期間を確認してください。本人がその年に負担した控除対象の合計額を使います。',
    )
  if (/(?:年金|配当|家賃|不動産|事業)(?:収入|所得)?(?:の|は|が)?額面で年間/.test(s))
    notices.push('給与以外の額面は給与年収には使えません。給与の支払金額を別に確認してください。')
  if (investments.test(s))
    notices.push(
      '株式報酬・資産の売却や運用などの課税は対象外です。これらを含む年収からは試算できません。給与だけの条件で確認してください。',
    )
  if (rent.test(s)) notices.push('家賃収入や不動産所得は計算に含められません。給与だけの試算に限ります。')
  if (/(?:賞与|ボーナス)(?:が|は|分|を)?[0-9一二三四五六七八九十百千]|[万億]円?の?(?:賞与|ボーナス)/.test(s))
    notices.push('給与年収と賞与は自動で合算しません。賞与を含んだ年額を確認してください。')
  if (
    !/台東区/.test(s) &&
    /(?:市県民税|[市町村県府道]民税|[市区町村県府都道]に住|在住|住まい|住所は|居住地|引っ越|[市区町村]の住民税|住民税(?:は|が|も|を)?[一-龥]{1,10}[区市町村])/.test(
      s,
    )
  )
    notices.push(
      '地域の税額を試算できるのは東京都台東区の例です。ほかの自治体は「地域の税額は保留する」を選べます。',
    )
  return notices
}
// A pair is a proposed comparison, never two facts about a single person.
// Both amounts need their own units. Do not guess ranges, take-home pay, or extra amounts.
export function salaryPair(text: string): [number, number] | undefined {
  const original = text.normalize('NFKC')
  if (original.length > 300 || /\d\s+\d/.test(original)) return
  const s = original.replace(/\s/g, '')
  if (
    salaryScopeWarnings(s).length ||
    !/(?:比べ|比較|それぞれ|変わ|差|どれだけ|増え|減る|違い|→|どっち|どちら|vs|[万億円]の税負担(?:を|と|は))/i.test(
      s,
    )
  )
    return
  if (
    /手取り(?:の|で)?年収|税引き?後(?:の)?(?:年収|給与)|控除後|賞与|希望|合算|目標|予定|見込|[+~〜−]|-\d|または|ではなく|じゃなく|以下|以上|未満|およそ|約\d|月収|月給|(?:社保|保険料)[^、。?]{0,12}[万億円]/.test(
      s,
    )
  )
    return
  const hit = new RegExp(
    labels + glue + '(' + amount + ')(?:と|vs|から|→)(?:' + labels + glue + ')?(' + amount + ')',
    'i',
  ).exec(s)
  if (!hit || !/[万億円]$/.test(hit[1]) || !/[万億円]$/.test(hit[2])) return
  const prefix = s.slice(0, hit.index)
  const suffix = s.slice(hit.index + hit[0].length)
  if (
    lead.test(prefix) ||
    /^を.{0,10}から(?:もら|貰|受け取|贈与)|^の贈与/.test(suffix) ||
    /^(?:[.円半%]|台|強|弱|ずつ|前後|程度|ぐらい|くらいの|から|以外|を除|ではな|でな|じゃな|かも|以内|ごと|\/|毎月|月額)/.test(
      suffix,
    )
  )
    return
  // Only strip an independently labelled transfer. A third unexplained amount
  // or an overlapping amount ("年収500万と600万を親から…") still blocks the pair.
  const transfer = familyTransfer(s)
  if (
    transfer &&
    transfer.index < hit.index + hit[0].length &&
    transfer.index + transfer.text.length > hit.index
  )
    return
  const extra = prefix + ' ' + suffix
  const rest = (transfer ? extra.replace(transfer.text, '') : extra).replace(/2026年|令和(?:8|八)年/g, '')
  if (/[\d〇零一二三四五六七八九十百千万億]/.test(rest) || new RegExp(labels).test(rest)) return
  const a = yenAmount(hit[1]),
    b = yenAmount(hit[2])
  if (a === undefined || b === undefined || a === b || Math.max(a, b) > ceiling) return
  return [a, b]
}
function multipleAmounts(text: string) {
  // A different, explicitly labelled amount may precede the salary, including
  // when the comma is entered as a western comma on a Japanese keyboard.
  const s = text.replace(
    /(?:課税所得|課税遺産総額|一般贈与|特例贈与|社会保険料(?:控除)?)(?:は|が|:)?[\d,億万]+(?:円|億|万)(?=[、,と]年収)/g,
    '別項目',
  )
  return /[万億円](?:から|か|と|や|、|,|→|vs|[-~〜])(?:年収)?(?!一般)[0-9〇零一二三四五六七八九十百千]/i.test(
    s,
  )
}

// 「年収500万円。年収にかかる税金を…」 repeats the topic, not
// the amount. Preserve competing values, corrections and third parties.
function salaryMentions(s: string) {
  const facts = s.replace(
    /(^|[。!?、,])年収に(?:かかる|掛かる|対する)(?:税金|所得税|住民税|税額)(?![0-9])/g,
    '$1税金',
  )
  return (facts.match(new RegExp(labels, 'g')) ?? []).length
}

export function salaryWarnings(text: string) {
  const s = separateFeeYear(text.normalize('NFKC').replace(/\s/g, '')).replace(
    /([万億円])([、,])(?=(?:2026年|令和(?:8|八)年)(?:分)?(?:の|にかかる)?(?:税金|所得税|住民税|税額))/,
    '$1。',
  )
  const notices = salaryScopeWarnings(text)
  if (/ふるさと納税/.test(s)) notices.push('ふるさと納税の上限額や寄附による控除額は計算できません。')
  if (salaryPair(text) === undefined && (salaryMentions(s) > 1 || multipleAmounts(s)))
    notices.push('年収に複数の候補があります。まず一つの年収を選び、結果から別の年収とも比較できます。')
  if (/月給|月収|毎月[0-9,千百万]|月々[0-9,千百万]|月額[0-9,千百万]/.test(s) && !annual.test(s))
    notices.push('月額を12倍せず、賞与などを含めた年間の支払金額を確認します。')
  const insuranceText = s.replaceAll(/国民健康保険(?:の?保険料|料)?|国保の保険料/g, '国保料')
  const paperOnly =
    /(?:資格)?(?:取得|喪失|転勤|加入)届|離職証明書/.test(s) &&
    !/保険料|社保料|社会保険(?:は|の|を|も)?(?:金額|いくら|試算|計算|内訳|負担)|天引|手取り/.test(s)
  if (
    !paperOnly &&
    /社会保険(?:料)?(?!料?控除)|社保(?!料?控除)|保険料(?:は|も|を|と)?(?:いくら|計算|教え)|年金保険料|健康保険|厚生年金|介護保険|雇用保険|社保(?:料)?(?:は|も|を)?いくら/.test(
      insuranceText,
    )
  )
    notices.push('給与の試算では保険料そのものの算出は対象外です。負担した額を所得控除として入力できます。')
  if (/手取り|差し引き|税引き?後|いくら残る|手元に(?:いくら|どれだけ)/.test(s))
    notices.push(
      '同じ給与に対応する税額と入力した社会保険料を引いた年間の参考額まで計算できます。月々の振込額は扱いません。',
    )
  return notices
}

// A date on a separate question about the local tax cycle need not date a
// labelled salary. Preserve the year warning and never strip an amount,
// a premium, a separate earner, or a cue about the requested salary itself.
function salaryYearContext(s: string) {
  if (!/昨年|去年|前年/.test(s) || !residentTax.test(s)) return s
  return separateTaxRequests(s)
    .split(/([。;!?]|それから|それと)/)
    .map((part) =>
      residentTax.test(part) &&
      /(?:昨年|去年|前年).{0,6}退職|(?:昨年|前年|去年)の所得/.test(part) &&
      /課され|かかる|いつ|納税|課税年度|通知書|基準日/.test(part) &&
      !/年収|給与|収入|給料|年俸|賞与|保険|社保|税金|所得税|手取り|いくら|試算|計算|[万億円]|\d/.test(part)
        ? part.replace(/昨年|去年|前年/g, '過去の年')
        : part,
    )
    .join('')
}

export function salaryFacts(text: string): Facts {
  if (text.length > 300 || employerAmount.test(text.normalize('NFKC').replace(/\s/g, ''))) return {}
  const normalized = text.normalize('NFKC')
  if (/\d\s+\d/.test(normalized)) return {}
  // A worker's preference about the separation slip does not qualify
  // the salary. Keep the guard for 希望年収 and other hypothetical values.
  const s = salaryContext(
    normalized
      .replace(/\s/g, '')
      // A range of named weekdays in a second question is not a salary range.
      .replace(
        /([月火水木金土日](?:曜日?)?)[~〜-](?=[月火水木金土日](?:曜日?)?(?:まで|毎日|各日|各|は|が|に|:|実働|[0-9]+時間))/g,
        '$1から',
      )
      // This estimate refers to a different payment, not a projected salary.
      .replace(/((?:還付|返金|充当)(?:額|金)?(?:の)?)見込(?:み)?(?=と|[、。!?]|も|を|は|$)/g, '$1概算')
      .replace(/(離職票(?:の交付|の発行)?を)希望(?=し|する|せ)/g, '$1要望'),
  )
  if (
    /(?:違って|ではなく|じゃなく|でなく|もしくは|又は|または|あるいは|かどうか|らしい|たぶん|およそ|約\d|希望|見込|予定|目標|世帯|夫婦|合算|[~〜−+]|-\d|(?:賞与|ボーナス)(?:が|は|を)?[0-9一二三四五六七八九]|[万億円](?:から|か|と|や|、|,)\d|[万億円][～〜~-])/.test(
      s,
    )
  )
    return {}
  if (datedElsewhere(s) || multipleAmounts(s) || salaryPair(text)) return {}
  const facts: Facts = {}
  if (
    !/(?:娘|息子|子供|子ども|父|母|夫|妻|配偶者|彼女|友人)の(?:パート|(?:アル)?バイト)/.test(s) &&
    !rent.test(s) &&
    (!s.includes('額面で年間') ||
      (/給与|給料|会社員|サラリーマン|勤務先|パート|アルバイト/.test(s) &&
        !/年金|事業|不動産|家賃|配当|株|贈与/.test(s))) &&
    !otherYear.test(s) &&
    !/(?:20(?!26)\d{2}年|令和(?!0?8年|八年)(?:元|\d+|[一二三四五六七八九十]+)年)(?:分|中)?(?:の|は|に)?(?:給与年収|給与収入|額面年収|年間給与|年収|年俸)|(?:給与年収|給与収入|額面年収|年間給与|年収|年俸)(?:は|が|の)?(?:20(?!26)\d{2}年|令和(?!0?8年|八年)(?:元|\d+|[一二三四五六七八九十]+)年)/.test(
      s,
    ) &&
    salaryMentions(s) === 1 &&
    !/昨年|去年|前年/.test(salaryYearContext(s)) &&
    !/手取り(?:の|で)?年収|税引き?後(?:の)?(?:年収|給与)|手取り(?:額)?(?:が|は)?[\d,]+万|副業|副収入|売上|事業所得|個人事業|フリーランス|非居住者|年金収入/.test(
      s,
    )
  ) {
    const value = labelled(s, labels) ?? labelled(s, labels, true)
    if (value !== undefined) facts.gross = value
  }
  if (
    !uncertainInsurance.test(s) &&
    !/毎月|月額|月々|見積|健康保険|介護保険|厚生年金|雇用保険|手取り年収/.test(s) &&
    (s.match(/社会保険料|社保/g) ?? []).length === 1
  ) {
    const value = labelled(s, insurance)
    if (value !== undefined && value <= 330_000_000) facts.insurance = value
  }
  return facts
}
