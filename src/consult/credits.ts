import { recordPurpose, creditText } from '../router/credits.ts'
import type { Facts } from '../engine.ts'
import { carryInactive, noticeInactive } from '../rules/credits.ts'
import { roadQuestion } from '../router/velocity.ts'
import { quantityWords, smallNumbers } from './numbers.ts'

export const creditReplies: Record<string, Record<string, string[]>> = {
  'pointcarry.creditGoal': {
    guide: ['説明', '条件', '仕組み', '一般論', '一般的な条件'],
    prior: ['前回', '前回の点数', '加算されるか', '自分の場合', '自分の条件'],
    pair: ['合計', '2件', '二件', '試算', '2件の試算', '2件で計算'],
  },
  'pointcarry.creditScope': {
    simple: ['単独', '通常の違反', 'ずっと有効で単独', '免許は有効で単独の違反', '有効で単独'],
    break: ['免停', '停止', '取消', '取り消し', '講習', '失効', '処分あり', '免停あり', '違反者講習'],
    special: ['事故', '同時', '事故あり', '同時違反', 'その他', '不明'],
  },
  'pointcarry.creditAfter': {
    early: ['3か月未満', '3ヶ月未満', '3か月たっていない', '直後'],
    middle: ['3か月以上1年未満', '3ヶ月以上1年未満', '半年', '半年間'],
    year: ['1年以上', '一年以上', '12か月以上', '丸一年', '1年経過'],
    unknown: ['不明', '境目が分からない'],
  },
  'pointcarry.creditBefore': {
    clear: ['はい', '2年以上無事故無違反', '無事故無違反で2年以上', '2年以上無事故無違反無処分'],
    short: ['いいえ', '2年未満', '違反あり', '免許取得から2年未満', '2年未満です'],
    unknown: ['不明'],
  },
  'pointdoc.creditRecord': {
    current: ['いま', '今の点数', '累積点数', '今の累積点数', '現在', '現在の点数', '点数'],
    history: ['違反歴', '運転記録', '行政処分', '過去の記録', '事故歴', '過去の違反歴', '履歴'],
    both: ['両方', 'どちらも', '二つとも', '点数と履歴'],
    clear: ['無事故', '無違反', '無事故無違反', '無事故の期間'],
    returned: ['返納', '返納した', '自主返納後', '返納済み'],
    other: ['別の記録', 'その他', '不明'],
  },
  'pointnotice.creditNotice': {
    letter: ['届いた', 'はがき', 'ハガキ', '対応', '届きました', 'どうすればいい'],
    list: ['一覧', '通知の条件', '基準', '対象の点数', '表'],
    case: ['確認', '自分の条件', '対象か', '前歴と点数', '対象になるか'],
    unsure: ['名称不明', '不明', 'その他'],
  },
  'pointnotice.creditHistory': {
    none: ['なし', '無し', 'ない', '0', '0回', 'ゼロ', '前歴なし', '前歴0回'],
    once: ['1', '1回', '一回', '前歴1回', '前歴一回'],
    more: ['2回以上', '複数', '前歴2回以上'],
    unknown: ['不明'],
  },
}
function normalize(text: string) {
  // Only strip comma groups attached to an explicit yen amount. A comma
  // between point candidates remains ambiguous.
  return quantityWords(
    roadQuestion(text).replace(/\d{1,3}(?:,\d{3})+(?=万|億|円)/g, (s) => s.replaceAll(',', '')),
  )
    .replace(/[一二三四五六七八九十]+(?=点)/g, (s) => smallNumbers(s))
    .replace(/(?:ヶ|カ|箇|ケ|ヵ)月/g, 'か月')
}
// Whole elapsed months supplied by the user. No rounding from days, no
// conversion of dates, no assumption that "3か月以上" stops before 1 year.
function period(n: number) {
  return n >= 12 ? 'year' : n >= 3 ? 'middle' : 'early'
}
export function creditReply(key: string, raw: string) {
  const s = normalize(raw).replace(/(?:です|でした|経ちました|たちました|経過しました)$/, '')
  if (key === 'creditAfter') {
    const t = /^(?:丸|満)?(?:(\d{1,2})年(?:と)?)?(?:(\d{1,2})か月)?(?:間)?$/.exec(s)
    if (t && (t[1] || t[2])) return period(Number(t[1] ?? 0) * 12 + Number(t[2] ?? 0))
  }
  if (key === 'creditHistory') {
    const m = /^(?:行政処分の)?(?:前歴は?)?(\d{1,2})回$/.exec(s)
    if (m) return Number(m[1]) > 1 ? 'more' : Number(m[1]) === 1 ? 'once' : 'none'
  }
}
function pointScore(q: string, pattern: RegExp, max: number) {
  const values = Array.from(q.matchAll(pattern), (m) => Number(m[1]))
  if (new Set(values).size === 1 && values[0] > 0 && values[0] <= max) return values[0]
}
const dubious =
  /(?:\d点|\d回|か月|年)(?:くらい|位|ほど|程度|ぐらい|未満|以上か|前後|近く|[~〜]|から\d|ではなく|じゃなく|とか|か\d|かも)|約\d|たぶん|多分|よく覚えて|はっきり|不明|わから|分から|仮に|たしか|確か\d|\d[.・/、,]\d|\d+点(?:か|又は|または|or)\d|\d+点台/
function notice(q: string, f: Facts) {
  const h = [...q.matchAll(/前歴(?:が|は|の|:)?(なし|無し|ない|ゼロ|\d{1,2}回)/g)].map(
    (m) => Number.parseInt(m[1]) || 0,
  )
  const p = pointScore(
    q,
    /(?:累積|累計|合計)(?:違反)?(?:点数)?(?:は|で|が|:)?(\d{1,2})点(?!以|未|台|\d)/g,
    99,
  )
  const ask =
    /対象(?:です|に|か|なの)|通知(?:書)?(?:は|が)?(?:来(?!た|ました)|届(?!いた|きまし)|くる)|もらう|自分の場合|通知され|確認したい/.test(
      q,
    )
  const received =
    /届いた|届きました|きました|受け取|来た|どうす|どうした|何をす|何です|とは|無視して|必要(?:ですか|な手続)|対応/.test(
      q,
    )
  if (received && !ask) {
    f.creditNotice = 'letter'
    return
  }
  if (!ask && !h.length && !p) {
    f.creditNotice = 'list'
    return
  }
  f.creditNotice = 'case'
  if (dubious.test(q) || /場合分け|それぞれ|一覧|何点から|何点で|取り消し|取消/.test(q)) return
  if (new Set(h).size === 1) f.creditHistory = h[0] === 0 ? 'none' : h[0] === 1 ? 'once' : 'more'
  if (p) f.noticeTotal = p
  for (const k of noticeInactive(f)) delete f[k]
}
function carry(q: string, f: Facts) {
  const pair =
    /今回の違反の点数(?:は|で|が|:)?\d+点|2件の点数を合計|(?:2件|2回)(?:の違反|分|目)?(?:を|の|で)?(?:試算|合計|合算|計算)|(?:前回|前の違反|1回目).{0,28}点.{0,33}(?:今回|2回目|次の違反).{0,20}(?:点|加算|合計)|(?:今回|2回目).{0,24}点.{0,24}(?:前回|1回目).{0,10}点/.test(
      q,
    )
  const count =
    /(?:免停中|失効して|免許停止|人身事故|違反者講習|前回|前の違反|違反から|違反してから|前の点|その後|自分の場合|自分のケース|加算され(?!なくなる(?:条件|時期)|ない条件)|試算|合算され|違反した|\d点(?:の違反|つい|引かれ|取られ|でした|になり|です)|(?:違反|無視|不停止)(?:は|で|の|が)\d点|\dか月間?無事故|\d年(?:間)?無事故)/.test(
      q,
    )
  f.creditGoal = pair ? 'pair' : count ? 'prior' : 'guide'
  if (f.creditGoal === 'guide') return
  const risk = q.replace(
    /(?:無事故|無違反|無処分|免停(?:なし|はない)|事故(?:なし|はない|を起こしていない))/g,
    '',
  )
  if (
    /(?:免停|効力停止|免許停止|取消し?|取り消し|失効|違反者講習)(?:中|済|期間|した|になった|になり|の後|を受け|歴が|があ|あり|を終え|していた|していまし|したことが|でした)/.test(
      risk,
    )
  ) {
    f.creditScope = 'break'
    return
  }
  if (/同時(?:に違反|の違反)|(?:人身|物損)事故|事故を起こし|加算点数がある|付加点数あり/.test(risk)) {
    f.creditScope = 'special'
    return
  }
  if (dubious.test(q) || /(?:19|20)\d\d年|\d月\d日|\dか月と?\d日|\d年\dか月|\d年と\d/.test(q)) return
  const old = pointScore(
    q,
    /(?:前回|前の違反|1回目)(?:の違反(?:の点数)?|の点数|の違反点数)?(?:は|が|で|:)?(\d{1,2})点(?!以|未|台)/g,
    5,
  )
  const next = pointScore(
    q,
    /(?:今回|2回目|次の違反)(?:の違反(?:の点数)?|の点数|の違反点数)?(?:は|で|が|:)?(\d{1,2})点(?!以|未|台)/g,
    5,
  )
  if (old) f.creditOld = old
  if (next && pair) f.creditNew = next
  const spans = Array.from(
    q.matchAll(
      /(?:前回(?:の違反)?(?:から|の後|のあと)|違反(?:後|してから|から)|その後|そのあと|点の(?:後|あと))[、,にのは]?(?:丸|満)?(\d{1,2})(か月|年)(?:間)?(?:が|を)?(?:無事故|無違反|経過|経った|経ち|たった|たち|過ぎ)/g,
    ),
  )
  if (spans.length === 1) f.creditAfter = period(Number(spans[0][1]) * (spans[0][2] === '年' ? 12 : 1))
  for (const k of carryInactive(f)) delete f[k]
}

export function creditFacts(id: string, text: string): Facts {
  if (!text) return {}
  const q = normalize(creditText(text)),
    f: Facts = {}
  if (id === 'pointdoc') {
    const purpose = recordPurpose(q)
    if (purpose) f.creditRecord = purpose
  } else if (id === 'pointnotice') notice(q, f)
  else if (id === 'pointcarry') carry(q, f)
  return f
}
