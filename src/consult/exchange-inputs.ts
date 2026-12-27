import type { Facts } from '../engine.ts'
import { swapIssuers } from '../rules/exchange.ts'
import { exchangeIds, exchangeText } from '../router/exchange.ts'
const aliases: Record<string, string[]> = Object.fromEntries(
  Object.entries(swapIssuers).map(([k, v]) => [k, [v]]),
)
aliases.gb.push('英国', 'イギリス発給')
aliases.kr.push('大韓民国')
aliases.tw.push('中華民国')
aliases.other.push(
  '一覧外',
  '対象国以外',
  'カリフォルニア州',
  'ニューヨーク州',
  'テキサス州',
  '中国',
  'ベトナム',
  'インド',
  'フィリピン',
  'ブラジル',
  'タイ',
  'インドネシア',
  'ネパール',
  'マレーシア',
  'シンガポール',
  '南アフリカ',
  'メキシコ',
  'トルコ',
  '香港',
  'フロリダ州',
  'ワシントンDC',
)
aliases.unknown.push('発給元不明', '州がわからない')
export const exchangeReplies: Record<string, Record<string, string[]>> = {
  'swapstay.swapPermit': {
    domestic: ['本免許', '現地の本免許', '有効な現地免許', '本免許が有効', '現地の免許が有効'],
    provisional: ['単独で運転できる暫定免許', '単独運転可能な試験免許'],
    nine: ['附属書9', '付属書9'],
    ten: ['附属書10のみ', '附属書10だけ'],
    learner: ['指導者の同乗が必要', '練習免許のみ', '仮免許だけ', '仮免のみ'],
    expired: ['失効した', '期限切れ', '失効のみ'],
    unknown: ['有効性不明', '効力不明'],
  },
  'swapstay.swapClass': {
    first: ['相当する第一種', '相当する第1種', '第一種で車種も同じ', '同じ車種の第一種'],
    second: ['第二種', '第2種', '仮免許'],
    different: ['運転できない車種', '車種が対応しない'],
    unknown: ['対応が不明', '限定が不明'],
  },
  'swapstay.stayBasis': {
    count: ['通算日数を入力', '日数で確認', '日数', '神奈川県警の目安'],
    enough: ['3か月以上証明できる', '3か月以上の証明がある', '3か月以上', '証明あり'],
    short: ['3か月未満', '足りない', '3ヶ月未満'],
    unclear: ['証明できない', '記録がない', '期間不明'],
  },
  'swapcheck.swapIssuer': aliases,
  'swapcheck.swapSpecial': {
    general: ['特例なし', '初回で特例なし', '該当なし', '日本の免許歴なし、特例なし'],
    previous: ['以前日本の免許があった', '免許歴あり'],
    retry: ['再申請', '技能確認を再度受ける'],
    special: ['特例あり', '在日米軍許可証'],
    unknown: ['特例が不明'],
  },
  'swapmarks.swapPart': {
    knowledge: ['知識確認', '知識だけ', '知識', '筆記のみ'],
    skill: ['技能確認', '実技', '実技のみ', '技能'],
    both: ['両方', 'どちらも', '知識と技能', '知識と実技'],
  },
}
function pick(s: string, choices: Record<string, RegExp>) {
  const hit = Object.keys(choices).filter((k) => choices[k].test(s))
  return hit.length === 1 ? hit[0] : undefined
}
function issuer(q: string) {
  const hit = new Set<string>()
  for (const [key, names] of Object.entries(aliases)) {
    for (const name of names) {
      if (!q.includes(name)) continue
      const prefix = '(?:^|[^ァ-ヶ])' + name
      const attached =
        '(?:(?:の|で(?:取得した|取った|発行された|発給された)|(?:発給|発行|交付)(?:の)?|の有効な|の普通|の現地の)){0,2}(?:運転)?免許|(?:が|での|で)?(?:発給|発行|交付)(?:の免許|。|、)|の外免切'
      if (
        new RegExp(prefix + '(?:' + attached + ')').test(q) ||
        new RegExp(
          '(?:発給(?:元|国|州)|発行(?:元|国|州)|交付(?:元|国|州)|発給国・地域)(?:は|が|:)' +
            name +
            '(?![ァ-ヶ州])',
        ).test(q)
      )
        hit.add(key)
    }
  }
  if (
    hit.size !== 1 ||
    /(?:[ァ-ヶ]{2,}(?:州)?|韓国|台湾|中国)(?:と|または|か|や|、または|及び)(?:[ァ-ヶ]{2,}(?:州)?|韓国|台湾|中国)(?:の)?(?:運転)?免許|訂正|比較|実は|それぞれ免除|[A-Za-z]+州と|州か州|違う国|別の国|どちらの州/.test(
      q,
    ) ||
    /免許.{0,6}(?:ではな|でなく|じゃな|かもしれ|か不明|だったら|であれば)|発給(?:国|元|州)が不明|二つの免許|複数の免許/.test(
      q,
    )
  )
    return
  // Do not silently select the last issuer in a comparison.
  if (
    /(?:と|または|か|や|及び|かそれとも)(?:[ァ-ヶ]{2,}(?:州)?|韓国|台湾|中国)(?:の)?(?:運転)?免許/.test(q) &&
    Object.values(aliases)
      .flat()
      .filter((n) => q.includes(n)).length > 1
  )
    return
  return [...hit][0]
}
function unique(q: string, pattern: RegExp, max: number) {
  const hits = [...q.matchAll(pattern)]
  if (
    !hits.length ||
    hits.some((m) =>
      /^(?:前|後|目|分の|以上|以下|以内|未満|超|くらい|ぐらい|ほど|程度|ではな|でなく|じゃな|を超|に満た|だとしたら|違う|かもしれ|不足|の減点)/.test(
        q.slice(m.index + m[0].length),
      ),
    )
  )
    return
  const nums = hits.map((m) => Number(m[1]))
  if (nums.some((n) => n !== nums[0] || n > max)) return
  return nums[0]
}
const margin =
  /(?:約|およそ|だいたい|たぶん|多分|不明|未確認|仮に|未定|分から|わから|何日か|[0-9][.〜~～]|[〜~～±+-][0-9]|[0-9]+(?:問|点|日)(?:から|〜|～|~|か|または|もしくは|と|や)[0-9]+(?:問|点|日))/
function marks(q: string) {
  const f: Facts = {}
  const know = /(?:知識|学科|筆記)(?:の)?(?:確認|試験|テスト)?|[0-9]+問|正解|正答/.test(q)
  const skill = /(?:技能|実技)(?:の)?(?:確認|試験|テスト)?/.test(q)
  const typed = /知識と(?:技能|実技)|(?:実技|技能)と知識|両方を確認/.test(q)
  const variety = /(?:知識|学科|筆記).{0,6}(?:だけ|のみ)|(?:実技|技能).{0,6}(?:だけ|のみ)/.test(q)
  if ((know && skill && !variety) || typed) f.swapPart = 'both'
  else if (know && !skill) f.swapPart = 'knowledge'
  else if (skill && !know) f.swapPart = 'skill'
  if (
    margin.test(q) ||
    /合格(?:には|は)|基準は[0-9]|合格点は|減点|間違|誤答|取り消|正解じゃ|正解では|正解でな|正解が必要|正解なら合格|合格条件|だと聞|訂正|誤り|正解した場合|正解すれ|正解で合格|最低|点が必要|問が必要|何点満点/.test(
      q,
    )
  )
    return f
  if (
    know &&
    !/問中(?!(?:の)?(?:正解|正答)数(?:は|が|:)?\d+問|\d+問)|(?:[0-9]+)(?:%|パーセント|割)(?:正解|正答)/.test(
      q,
    )
  ) {
    const n = unique(q, /(?:^|[^0-9.])([0-9]{1,3})問(?:に|を)?(?:正解|正答)/g, 50)
    const m = unique(q, /(?:正解|正答)(?:は|が|数は|数が)?([0-9]{1,3})問/g, 50)
    const any = n ?? m
    if (
      any !== undefined &&
      (m === undefined || n === undefined || m === n) &&
      !/(?:[0-9]{1,2})問中/.test(q.replaceAll('50問中', ''))
    )
      f.swapCorrect = any
  }
  if (skill) {
    const v = unique(
      q,
      /(?:技能|実技)(?:の)?(?:確認|試験|テスト)?(?:の)?(?:結果|得点|点数)?(?:は|が|で|:|、)?(?:100点(?:満点)?中)?([0-9]{1,3})点(?!満点|中)/g,
      100,
    )
    if (
      v !== undefined &&
      !/点(?:でなく|じゃなく|ではなく)|技能.{0,9}[0-9]+点.{0,8}(?:実技|技能).{0,5}[0-9]+点/.test(q)
    )
      f.swapScore = v
  }
  if (f.swapPart === 'both' && typeof f.swapCorrect === 'number' && f.swapCorrect < 45) delete f.swapScore
  return f
}
function stay(q: string) {
  const f: Facts = {}
  if (/(?:分から|不明|わから|又は|複数|仮に|違いは|ではな|でなく|じゃな)/.test(q)) return f
  const permit = pick(q, {
    domestic:
      /(?:有効な|有効の)(?:現地|外国|海外)(?:の)?(?:本免許|運転免許)(?:証)?|現地の本免許(?:証)?(?:は|が)有効/,
    expired: /(?:現地|外国)(?:の)?(?:本|運転)?免許(?:証)?(?:は|が)?(?:失効|期限切れ)(?:のみ|だけ|です)/,
    provisional: /単独(?:で)?運転(?:できる|可能な)有効な(?:暫定|試験的)免許/,
    learner: /(?:仮免許|仮免|練習免許)(?:証)?(?:だけ|しか|のみ)|指導者の同乗が必要な(?:免許|仮免)/,
    nine: /[附付]属書9の有効な免許/,
    ten: /[附付]属書10の国際(?:運転)?免許(?:証)?(?:だけ|のみ)/,
  })
  if (permit) f.swapPermit = permit
  if (permit && ['expired', 'ten', 'learner'].includes(permit)) return f
  const category = pick(q, {
    first: /(?:同じ車種の|相当する|対応する|車種の合う)第[1一]種/,
    second: /第[2二]種(?:免許)?(?:だけ|のみ)(?:を)?希望/,
    different: /対応しない車種を希望/,
  })
  if (category) f.swapClass = category
  if ((category && category !== 'first') || margin.test(q)) return f
  // A recorded total can populate the days field. The user still chooses
  // the evidence and the 90-day comparison before it is used.
  const recorded =
    /(?:証明|立証)できる(?:免許)?(?:発給|発行)(?:国|地域)(?:で|における)?(?:の)?(?:滞在の)?(?:通算|合計)(?:滞在)?日数(?:は|が|:)?([0-9]{1,5})日(?:間)?(?:です|でした)?(?:[。!?]|$)/.exec(
      q,
    )
  if (
    recorded &&
    q.match(/[0-9]+日/g)?.length === 1 &&
    !/取得前|前も|前を含|有効期間外|不足|証明できない|でな|訂正|仮定|かもしれ/.test(q) &&
    Number(recorded[1]) <= 40000
  ) {
    f.stayDays = Number(recorded[1])
  }
  const qualified =
    /(?:免許(?:取得|交付)後|免許を取った後|取得後)(?:、|の)?(?:に|で)?(?:免許の)?(?:有効期間(?:内|中)(?:に|の|、)?|有効な間に)?(?:免許)?(?:発給|発行|交付)(?:国|地域)(?:に|で|の)(?:の)?(?:滞在(?:期間|日数)?(?:は|が)?)?(?:合計|通算)?/.exec(
      q,
    )
  if (
    !qualified ||
    /滞在.{0,10}(?:前も|前を含|を含む)|取得前|有効期間外|現在も確認中|証明(?:が|は)?(?:不足|できない|できません)|日本に[0-9]+日/.test(
      q,
    )
  )
    return f
  const proof = /(?:証明|立証)(?:が)?(?:できる|済|可|あり|できた|できます)|証明書あり|記録あり/.test(q)
  if (!proof) return f
  const phrase = q.slice(qualified.index + qualified[0].length)
  if (/^[3三](?:か|ケ|ヶ|カ|箇)月以上/.test(phrase)) f.stayBasis = 'enough'
  else if (/^[3三](?:か|ケ|ヶ|カ|箇)月未満/.test(phrase)) f.stayBasis = 'short'
  else if (
    /^[0-9]{1,5}日/.test(phrase) &&
    /(?:有効期間(?:中|内)|有効な間に)/.test(qualified[0]) &&
    q.match(/[0-9]+日/g)?.length === 1
  ) {
    const n = unique(phrase, /^([0-9]{1,5})日/g, 40000)
    if (n !== undefined) {
      f.stayDays = n
      if (/神奈川県警|神奈川(?:県)?で|90日の目安で/.test(q)) f.stayBasis = 'count'
    }
  }
  return f
}
export function exchangeFacts(id: string, input: string): Facts | undefined {
  if (!exchangeIds.has(id)) return
  if (/[0-9０-９]\s+[0-9０-９]/.test(input)) return {}
  const q = exchangeText(input.normalize('NFKC').replace(/\s/g, ''))
  if (id === 'swapstay') return stay(q)
  if (id === 'swapmarks') return marks(q)
  const f: Facts = {}
  const issuing = issuer(q)
  if (issuing) f.swapIssuer = issuing
  if (issuing === 'other' || issuing === 'in') {
    const special = pick(q, {
      general: /特例なし|初回の一般申請/,
      previous: /過去に日本の免許|以前の日本の免許を再び希望/,
      retry: /技能(?:確認)?を再申請|再受験/,
    })
    if (special) f.swapSpecial = special
  }
  return f
}
