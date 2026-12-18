import { validDate } from '../../engine.ts'
import { unambiguousText } from '../../router/inputs.ts'
import { quantityWords } from '../numbers.ts'

// Distinguish the civil calculation from the special court holiday rule.
// Recognise requests about deadlines only. Dates of employment or transactions
// do not by themselves constitute a request to compute a legal period.
const datedLength =
  /(?:\d{1,2}月\d{1,2}日|\d{4}[-/]\d{1,2}[-/]\d{1,2}|今日|本日|昨日|明日)から(?:[0-9]{1,3}|[一二三四五六七八九十百]+)(?:(?:か|ヶ|カ|箇)月|日|週間|年)(?:間)?(?=後|の|です|で|なら|は|が|を|[。、,!?]|$)/
const deadline =
  /いつ(?:まで|に|です|[?。]|$)|期限|締め?切り?|締め日|末日|何日(?:に|まで|です|[?。]|$)|満了|初日|期間の数え方|提出する期間/
const writtenTerm =
  /(?:契約|取引)(?:で指定された|で定めた|上の|の期間は)([0-9]{1,3}|[一二三四五六七八九十百]+)(日|週間|(?:か|ヶ|カ|箇)月|年)(?:間)?の(?:期限|満了|末日)/

function lengthUnit(u: string) {
  return u === '日' ? 'days' : u === '週間' ? 'weeks' : u === '年' ? 'years' : 'months'
}

// A single contract term specifies a length, never the date or the hour
// at which the period starts. A second term requires clarification.
export function contractTerm(text: string) {
  const valid = unambiguousText(comparisonWording(text))
  if (
    !valid ||
    specific.test(valid) ||
    /営業日|希望|予定|別の|他の|前の|昨年|去年|変更|延長|更新|から|半月|半日/.test(valid)
  )
    return
  const s = quantityWords(valid)
  const m = writtenTerm.exec(s)
  if (
    !m ||
    Number(m[1]) < 1 ||
    Number(m[1]) > 100 ||
    /[0-9一二三四五六七八九十百]+(?:日|年|週間|(?:か|ヶ|カ|箇)月)/.test(s.replace(m[0], ''))
  )
    return
  return { amount: Number(m[1]), unit: lengthUnit(m[2]) }
}

const courtRule = /民事(?:裁判|訴訟)|民訴|裁判所?|訴訟(?:の|手続の)(?:期限|期間|締め?切り?|末日)/
const specific =
  /審査請求|不服申立|出訴期間|取消訴訟|行政訴訟|行政処分|出生届|死亡届|解雇|有休|年休|有給|産後|クーリング|通販|借地|借家|雇用契約|労働契約|無期転換|確定申告/
export const calendarNotice =
  'まず、開始時刻と期間の長さから末日を確認します。民法上の休日の扱いは取引慣習によります。民事訴訟では、休日を繰り延べる前の末日から別に確認してください。'

export function calendarTopics(
  s: string,
  topics: Map<string, string>,
  add: (id: string, token: string) => void,
  notices: string[],
) {
  const timed = s.match(datedLength)?.[0]
  const court = s.match(courtRule)?.[0]
  const civil =
    s.match(writtenTerm)?.[0] ??
    s.match(/民法の?(?:期間|初日|期限)|(?:契約|取引)(?:上)?の?(?:期間の)?(?:締め?切り?|満了|期限|末日)/)?.[0]
  const statedDay = s.match(/(?:契約|取引)(?:上)?の期日/)?.[0]
  const compare = /(?:違い|違う|同じ|比べ|比較|両方|それぞれ|も確認)/.test(s)
  const daysOff = /祝日|休日|土日|日曜|土曜|休み|年末年始/.test(s)
  if (
    statedDay &&
    court &&
    daysOff &&
    !specific.test(s) &&
    /訴訟の期限|民事(?:訴訟|裁判)の(?:書類)?提出期限/.test(s)
  ) {
    add('period', statedDay)
    notices.push('契約の期日は期間の末日か確認してください。日付だけを指定した契約の扱いは判断できません。')
  }
  if (civil && (daysOff || compare || timed) && !specific.test(s)) add('period', civil)
  if (
    timed &&
    deadline.test(s) &&
    (!specific.test(s) || /民法/.test(s)) &&
    !/生まれ|誕生日|妊娠|病院|給料|給与|出勤|シフト|勤務|入社|旅行|営業日|刑事/.test(s)
  )
    add('period', timed)
  if (
    court &&
    !/(?:裁判|訴訟|弁論|調停)の?期日|出廷日/.test(s) &&
    topics.has('period') &&
    (daysOff || compare || (timed && deadline.test(s))) &&
    !/刑事|訴訟費用|印紙|行政処分|不服申立|取消訴訟|出訴期間|審査請求/.test(s)
  )
    add('court-day', court)
}

// “どう違う？” asks for a comparison. Retain ambiguity guards for corrections
// (“先ほどの開始日は違う”) and for competing dates or lengths.
export function comparisonWording(text: string) {
  return text.replace(/(?:どう|何が)違う(?=の?ですか|の?[?？。]|$)/g, '比較')
}

// A missing year does not justify assuming the current year. Keep an
// unambiguous duration and ask for the year, with a full-date override.
export function incompleteStart(text: string) {
  const s = unambiguousText(comparisonWording(text))
  if (
    !s ||
    /昨年|去年|来年|前年|今年|本年|令和|昭和|平成|[0-9]年[0-9]|今日|明日|昨日|翌日|来月|今月|先月|別の|他の|営業日|午前|午後|隔月|(?:実働|勤務|勤続|年休|有給|有休|入社)/.test(
      s,
    )
  )
    return
  const t = quantityWords(s)
  const match =
    /(?<![\d月年./-])(\d{1,2})月(\d{1,2})日から(\d{1,3})(日|週間|(?:か|ヶ|カ|箇)月|年)(?:間)?(?=$|後|の|です|で|なら|を|[。、!?])/.exec(
      t,
    )
  if (!match) return
  const rest = t.replace(match[0], '')
  if (/\d+(?:日|月|年|週間|(?:か|ヶ|カ|箇)月|[/-]\d)|[一二三四五六七八九十]+月/.test(rest)) return
  const [, m, d, n, u] = match
  const suffix = '-' + m.padStart(2, '0') + '-' + d.padStart(2, '0')
  if (!validDate('2000' + suffix) || Number(n) < 1 || Number(n) > 100) return
  const unit = lengthUnit(u)
  return {
    suffix,
    prompt: '期間が始まる' + Number(m) + '月' + Number(d) + '日は何年ですか？',
    facts: { amount: Number(n), unit },
  }
}

export function yearOptions(suffix: string, today: string) {
  const year = Number(today.slice(0, 4))
  // A leap day has no suggested answer in a non-leap year.
  return [year, year - 1, year + 1].flatMap((y) => {
    const value = String(y) + suffix
    return validDate(value) ? [{ label: String(y) + '年', value }] : []
  })
}

export function yearReply(suffix: string, raw: string) {
  const m = /^(\d{4})年?(?:です)?[。!]*$/.exec(raw.normalize('NFKC').trim())
  return m ? m[1] + suffix : raw
}
