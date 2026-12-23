import type { Facts } from '../engine.ts'
import { occupationIds } from '../router/occupation.ts'
import { smallNumbers } from './numbers.ts'
const place = {
  office: ['事務所', 'オフィス', '事務作業が中心'],
  floor: ['事務所以外', '事務所以外の現場', '事務所以外の作業場', '工場の現場', '製造現場'],
  review: ['用途不明', '勤務場所が不明'],
}
export const occupationReplies: Record<string, Record<string, string[]>> = {
  'examtime.exam': {
    regular: ['普通の定期健診', '通常の定期健診', '通常の業務で常時使用', '一般の定期健康診断'],
    night: ['特定業務に常時従事', '深夜業を含む業務に常時従事', '特定業務従事者健診'],
    dental: ['歯に有害な業務に常時従事', '有害業務の歯科健診'],
    review: ['区分不明', '業務が不明'],
  },
  'examentry.prior': {
    none: ['受診なし', '前の健診なし', '受けていない'],
    old: ['3か月経過', '3か月以上経過', '4か月前'],
    missing: ['3か月未満で書面なし'],
    all: ['3か月未満で全項目を提出'],
    some: ['3か月未満で一部だけ提出'],
    review: ['項目が分からない'],
  },
  'exampart.job': {
    ordinary: ['通常業務', '日勤で通常業務', '特定業務以外', '通常の業務'],
    night: ['特定業務に常時従事', '深夜業に常時従事'],
    review: ['派遣', '比較できない'],
  },
  'exampart.term': {
    open: ['無期', '無期契約', '期間の定めなし', '無期限'],
    year: ['1年以上', '契約期間は1年', '1年契約', '更新予定で1年以上'],
    half: ['最長で半年', '最長6か月', '最長11か月', '最長が6か月以上1年未満'],
    short: ['すべて6か月未満', '最長5か月', 'すべて半年未満'],
    review: ['更新が不明', '更新見込みが不明'],
  },
  'examreport.kind': {
    period: ['一般の定期健康診断', '定期健康診断', '定期健診', '特定業務の定期健診'],
    dental: ['有害業務の定期歯科健診', '48条の定期歯科健診'],
    entry: ['雇入れ時だけ', '配置替え時だけ', '雇入時健診だけ'],
    review: ['特殊健診', '特殊健康診断', '人数が不明'],
  },
  'examrecord.route': {
    company: ['会社の一般健診', '会社で受けた定期健診', '会社の定期健康診断'],
    substitute: ['別の医師の同等の健診で書面提出', '同等の健診の書面を提出済み'],
    self: ['深夜業の自発的健診で期間内に提出'],
    review: ['会社に未提出', '特殊健診', '特殊健康診断'],
  },
  'restspace.place': {
    office: place.office,
    ordinary: ['通常の作業場', '事務所以外の通常の現場', '通常の現場'],
    harmful: ['有害なガス', '有害な粉じん', '著しく暑い作業場', '著しい暑熱'],
    pit: ['坑内でやむを得ない事情あり'],
    review: place.review,
  },
  'liespace.place': place,
  'napspace.place': place,
  'standseat.place': place,
  'napspace.chance': {
    night: ['夜間の睡眠が必要', '夜に寝る必要あり'],
    nap: ['仮眠できる', '仮眠の機会あり', '就業中に仮眠できる'],
    both: ['両方', '両方ある'],
    neither: ['どちらもない', '両方なし'],
    review: ['夜勤だが分からない'],
  },
  'standseat.standing': {
    often: ['持続的な立業でしばしば座れる', 'ずっと立ち仕事でよく座れる機会がある'],
    none: ['立ち仕事で座れる機会はない'],
    mixed: ['持続的な立ち仕事ではない'],
    review: ['頻度不明'],
  },
}
// A company total, attendees, headcount on duty and a statutory threshold
// are not the workforce at this place. Never infer a missing complement.
function headcount(q: string) {
  const numbers = [...q.matchAll(/([0-9]+)(?:人|名)(?!分|ごと|ずつ|当たり|あたり)/g)]
  const result: Facts = {}
  if (
    /支店.*支店|ほかの事業場|別(?:会社|の事業場)|と合わせ|増員|減員|訂正|変更|以前|去年|昨年|来年|将来|予定|約|およそ|ほど|おおむね|概ね|くらい|ぐらい|以上|以下|未満|超え|以内|前後|程度|から\d|[0-9]人(?:から|[〜~→])|だった|ではな|じゃな|(?:人か|または|かも|らしい|人でしょう)[?。]|[−+\-.,]\d/.test(
      q,
    )
  )
    return result
  for (const m of numbers) {
    const n = Number(m[1]),
      a = q.slice(0, m.index),
      b = q.slice(m.index! + m[0].length)
    if (
      !Number.isSafeInteger(n) ||
      n > 1_000_000 ||
      /^0\d/.test(m[1]) ||
      /^(?:目|分|のうち何|に対して|に対し|だと|なら|でも|必要|を除|以外|多|少)/.test(b)
    )
      return {}
    if (/(?:女性|女子)(?:は|が|:|の人数は?|の労働者(?:が|は)?)?$/.test(a)) {
      if (result.women !== undefined) return {}
      result.women = n
    } else if (
      /(?:(?:事業場|事務所|オフィス)(?:の労働者|の従業員)?(?:で|は|に)?(?:常時)?|常時(?:使用(?:する)?(?:労働者)?|の労働者|の従業員)?|全員で|総数|職場(?:には?|では?|の従業員)|合計)(?:は|が|:)?$/.test(
        a,
      ) &&
      !/女性|女子|全社|会社全体|企業全体|受診|参加|夜勤|男性|バイト|パート|社員だけ|出勤|最大|同時/.test(
        a.slice(-13),
      )
    ) {
      if (result.workers !== undefined || n === 0) return {}
      result.workers = n
    } else return {}
  }
  if (
    typeof result.workers !== 'number' ||
    (typeof result.women === 'number' && result.women > result.workers)
  )
    return {}
  return result
}
function partHours(q: string) {
  const r: Facts = {}
  if (
    /毎月|月給|月平均|1日|日あたり|日当たり|残業|超勤|変更|以[上下]|未満|超え|[0-9]時間(?:半|余|弱|強|程|くらい|ぐらい|前後)|[〜~→]|[−+\-.,]\d|およそ|約|予定|だった|週\d+日|ではな|じゃな/.test(
      q,
    )
  )
    return r
  const hits = [...q.matchAll(/週(?:に|の所定)?(\d+)時間(?:(\d+)分)?/g)]
  if (hits.length !== [...q.matchAll(/時間/g)].length) return r
  for (const h of hits) {
    const end = q.slice(h.index! + h[0].length),
      before = q.slice(0, h.index)
    if (/^[0-9]|^(?:半|未満|以上|以下|程度|[〜~～]|まで|から|なら|かも|か\d)/.test(end) || Number(h[2]) >= 60)
      return {}
    const n = Number(h[1]) * 60 + Number(h[2] ?? 0)
    if (n <= 0 || n > 10080) return {}
    if (
      /(?:通常の労働者|同種の正社員|比較相手|通常の社員|正社員)(?:の所定(?:労働)?時間)?(?:は|が|の|だと|なら|:)?$/.test(
        before,
      )
    ) {
      if (r.usual !== undefined) return {}
      r.usual = n
    } else if (
      /(?:私|本人|パート|アルバイト|自分|バイト|契約社員)(?:の所定(?:労働)?時間)?(?:は|が|の|で|:)?$/.test(
        before,
      ) ||
      /^(?:勤務)?の?(?:パート|バイト|アルバイト|契約社員)/.test(end)
    ) {
      if (r.weekly !== undefined) return {}
      r.weekly = n
    } else return {}
  }
  return r
}
export function occupationFacts(id: string, question: string): Facts | undefined {
  if (!occupationIds.has(id)) return
  const q = smallNumbers(question.normalize('NFKC').replace(/\s/g, ''))
  if (
    /ではな|じゃな|とは限ら|かもしれ|かどうか|本当に|誤り|違った|分からない|不明ですか|わからな|誤記|訂正|実は|変更|予定|その後|または|あるいは|場合分け|\d+人と\d+人/.test(
      q,
    )
  )
    return {}
  const r: Facts = {}
  if (id === 'exampart') {
    if (
      /配偶者|妻|夫の|子供|息子|娘の|前職|別会社|他社|別の会社|別の社員|別の従業員|特定業務か|業務が不明|派遣会社|派遣元/.test(
        q,
      )
    )
      return {}
    if (
      /(?:無期(?:雇用|契約|のパート|のアルバイト)|期間の定め(?:がない|なし))/.test(q) &&
      !/有期|固定期間|元は|以前|転換|なったら|なら|だった/.test(q)
    )
      r.term = 'open'
    if (/普通の業務|通常業務|特定業務以外/.test(q) && !/深夜|夜勤|有害|特殊/.test(q)) r.job = 'ordinary'
    return { ...r, ...partHours(q) }
  }
  if (id === 'examreport') {
    if (/有害業務の定期歯科健診|安衛則48条の定期歯科健診/.test(q) && !/定期健(?:康診断|診)/.test(q))
      return { kind: 'dental' }
    if (/定期健(?:康診断|診)|定期の一般健診/.test(q) && !/特殊|歯|雇入|雇い入|配置替|じん肺/.test(q)) {
      const { workers } = headcount(q)
      return workers === undefined ? { kind: 'period' } : { kind: 'period', workers }
    }
    return r
  }
  if (
    id === 'examrecord' &&
    /(?:会社|事業場|勤務先|職場)(?:で受けた|の|で実施した)(?:定期健(?:診|康診断)|一般健(?:診|康診断))/.test(
      q,
    ) &&
    !/指定外|代用|別の病院|自分で|自発的|他院/.test(q)
  )
    return { route: 'company' }
  if (
    id === 'examtime' &&
    /特定業務従事者(?:の)?健(?:康診断|診)|深夜業に常時従事/.test(q) &&
    !/特定業務以外|歯科|特殊健診/.test(q)
  )
    return { exam: 'night' }
  if (!['restspace', 'standseat', 'liespace', 'napspace'].includes(id)) return r
  const office =
    /事務所|オフィス/.test(q) &&
    !/事務所以外|オフィス以外|食堂|厨房|炊事場|事務所と|オフィスと|事務所か|事務所の外|事務所内の工場|事務所等|監督署|労働基準監督|事務所衛生|事務所則/.test(
      q,
    )
  const floor = /製造現場|事務所以外|工場の現場|事務所以外の現場/.test(q)
  if (office && !floor && !/有害|暑熱|粉じん|寒冷|坑内|ガス/.test(q)) r.place = 'office'
  if (floor && !office && id !== 'restspace') r.place = 'floor'
  if (id === 'liespace') {
    const { workers, women } = headcount(q)
    if (typeof workers === 'number') {
      r.workers = workers
      if (workers >= 30 && workers < 50 && women !== undefined) r.women = women
    }
  }
  return r
}
