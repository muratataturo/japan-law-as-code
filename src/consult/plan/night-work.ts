// The employee may be asking about the night supplement, without saying
// that every hour worked was at night. Never infer the worker's wage band.
const supplement =
  /深夜(?:に)?(?:仕事を?し|労働|勤務|働[いく])[^。!?;]{0,14}(?:時給|時間単価|時間給|賃金|給料)(?:が|は|も)?(?:変わらな|上がらな|同じ|増えな)|深夜(?:労働|勤務|の勤務|に働く場合|に働いた分|帯|の時間帯|の分|の部分|分)?(?:は|が|に|の|も|で|って|には|だと)?(?:給料|時給|賃金)?(?:は|が|に|の)?割り?増し?|深夜手当|夜勤(?:の|は|にも|で|って)?(?:時給|賃金)?(?:は|が)?割り?増し?/
const employment =
  /労働|勤め|勤務|夜勤|仕事を?し|働[いくかきけ]|バイト|パート(?:タイム)?(?!ナー)|社員|給与|給料|時給|賃金|深夜手当|シフト|残業|雇用|労基/
const other =
  /タクシー|割増料金|配送料|運賃|通行料|高速道路|ホテル|宿泊|診療|レンタル|飲食代|カラオケ|電気代|駐車|乗車賃|深夜料金|深夜バス|タクシー代|深夜便|配達料|サービス料|カプセル|特急料金|料金の割増|電車賃|バス代|鉄道|運行|加算点数|料金表|出前|宅配料|海外|外国の|業務委託|フリーランス|請負契約/
// A time-based surcharge is not necessarily paid to an employee.
export const nonWagePremium = (s: string) => {
  if (!other.test(s)) return false
  const hits = s.split(/[。!?;]|それから|それと|次に|別件/).filter((q) => /割り?増|残業代|深夜手当/.test(q))
  return hits.length > 0 && hits.every((q) => other.test(q) && !/時給|給与|給料|賃金|労基法|残業代/.test(q))
}
const money = /何円|金額|計算式|いくら|手取り|算定基礎|未払|固定残業|請求|税務|確定申告|時効|消滅|労災/
function nightClause(s: string) {
  const clauses = s
    .normalize('NFKC')
    .replace(/\s+/g, '')
    .split(/[。!?;]|別件|それから|それと|次に/)
  const hits = clauses.filter((q) => supplement.test(q))
  if (hits.length !== 1) return
  const hit = hits[0]
  if (other.test(hit) || money.test(hit)) return
  const context = clauses[clauses.indexOf(hit) - 1] ?? ''
  if (employment.test(hit) || (!other.test(context) && employment.test(context))) return hit
}
export const asksNightPay = (s: string) => !!nightClause(s)
export function proposesNight(s: string) {
  const q = nightClause(s)
  return (
    !!q &&
    (!/\d+(?:時(?!間)|:\d{2})/.test(s) || !!nightWindow(s)) &&
    /深夜/.test(q) &&
    !/昼|日中|以外|除く|ではない|じゃない|わから|分から|かどうか|または|それとも|比較|違い|それぞれ|どちら|例外|日勤|早朝|全時間|丸ごと|[夜日]勤|全部|仮に|訂正/.test(
      q,
    ) &&
    (q.match(/深夜/g) ?? []).length === 1 &&
    !/深夜.{0,6}(?:と|や|または)(?:残業|法定休日|時間外|休日出勤)|(?:休日|残業|時間外)(?:・|と|や|、)深夜/.test(
      q,
    )
  )
}

const shiftTime = /(?<![\d:.午前後+])(\d{1,2})(?:時(?!間)(?:(半)|(\d{1,2})分)?|:(\d{2}))(?![\d.:分秒])/g
export function nightWindow(s: string) {
  const q = s.normalize('NFKC').replace(/\s/g, '')
  if (
    !asksNightPay(q) ||
    /(?:^|[^\d])[-−+]\d{1,2}(?:時|:)|かもしれ|勤務予定は未定|シフト例|訂正|休憩|夜勤明け|場合分け|ころ|ごろ|頃|だいたい|ぐらい|およそ|約\d|くらい|午前|午後|もしくは|あるいは|例えば|たとえば|または|深夜以外|深夜ではな|深夜にならな|じつは|休み時間|過去の例/.test(
      q,
    )
  )
    return
  const times = Array.from(q.matchAll(shiftTime))
  if (times.length !== 2) return
  const [a, b] = times
  const between = q.slice(a.index! + a[0].length, b.index)
  const clause = q.split(/[。!?;]|別件|それから|それと/).find((x) => x.includes(a[0] + between + b[0]))
  if (
    !clause ||
    !/労働|勤務|バイト|パート(?!ナー)|シフト|働[いかくきけ]|夜勤|勤め|残業/.test(clause) ||
    /通勤|営業時間|予約|運行時間|移動時間|シフト希望|面接|登校|終電|勉強|深夜割増の対象時間|割増になるのは|開店|閉店/.test(
      clause,
    ) ||
    other.test(clause) ||
    !/^(?:から|~|〜|-|–|‐)(?:翌日?|次の日の)?$/.test(between)
  )
    return
  const local = times.map((x) => ({ h: Number(x[1]), m: x[2] ? 30 : Number(x[3] ?? x[4] ?? 0) }))
  if (local.some((x) => x.h >= 24 || x.m >= 60)) return
  const [from, to] = local.map((x) => x.h * 60 + x.m)
  const end = to + (/翌|次/.test(between) ? 1440 : 0)
  if (end <= from || end - from > 24 * 60) return
  // Only one connected night interval is shown. Do not convert
  // a schedule into hours actually worked, or assume when breaks fell.
  const overlap = [
    [-120, 300],
    [1320, 1740],
  ]
    .map(([start, stop]) => [Math.max(start, from), Math.min(stop, end)])
    .filter(([l, r]) => l < r)
  if (overlap.length !== 1) return
  const [l, r] = overlap[0]
  return { from, end, nightStart: l, nightEnd: r }
}
