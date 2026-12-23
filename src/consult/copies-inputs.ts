import type { Facts } from '../engine.ts'
import { copiesIds } from '../router/copies.ts'

const photo = {
  valid: ['運転免許証を提示できる', '有効な顔写真付き公的証明書を提示できる', '有効なパスポートあり'],
  none: ['顔写真付きがない', '証明書を提示できない'],
  review: ['書類が対象か不明'],
}
const household = ['同じ世帯', '同一世帯', '同一世帯員', '同じ世帯の人']
const himself = ['自分', '本人', '私自身']
const others = ['別の世帯の家族', '世帯が別の家族', '第三者', '別世帯の親族']
export const copiesReplies: Record<string, Record<string, string[]>> = {
  'copyrequest.record': {
    current: ['今の住民票', '現在の住民票', '住民票の写し'],
    former: ['転出した本人の除票', '改製原住民票', '転出で除票'],
    dead: ['死亡した人の除票', '死亡による除票'],
    review: ['確認が必要'],
  },
  'copyrequest.caller': {
    self: himself,
    house: household,
    agent: ['委任状のある代理人', '委任状ありの代理人'],
    other: others,
    review: ['関係が不明'],
  },
  'copyrequest.purpose': {
    right: ['権利行使に必要', '義務履行のため'],
    public: ['役所に出すため必要'],
    reason: ['ほかの正当な理由'],
    search: ['手紙を送りたいだけ', '人探しだけ'],
    review: ['理由が不明'],
  },
  'copyentry.channel': {
    ordinary: ['通常の本人請求', '本人が住所地で請求'],
    wide: ['広域交付', '広域住民票'],
    former: ['除票を本人が請求'],
    other: ['今の住民票を第三者が請求'],
    past: ['除票を第三者が請求', '死亡した家族の除票'],
    review: ['請求区分不明'],
  },
  'copyentry.mark': {
    relation: ['世帯主', '続柄', '世帯主と続柄'],
    domicile: ['本籍', '本籍地', '筆頭者'],
    number: ['個人番号', 'マイナンバー'],
    code: ['住民票コード'],
  },
  'copywide.paper': {
    current: ['現在の住民票で本籍不要', '本籍なしの住民票'],
    domicile: ['本籍付き', '本籍入り', '筆頭者の記載が欲しい'],
    removed: ['除票', '除票の写し'],
    extract: ['記載事項証明書'],
    review: ['その他'],
  },
  'copywide.who': {
    self: himself,
    house: household,
    agent: ['代理人', '委任状持参の代理人'],
    other: others,
    review: ['請求者不明'],
  },
  'copywide.photo': photo,
  'familywide.paper': {
    full: ['対応する戸籍謄本'],
    archive: ['対応する除籍謄本'],
    original: ['対応する改製原戸籍謄本'],
    extract: ['戸籍抄本', '抄本', '個人事項証明'],
    history: ['戸籍の附票', '戸籍の付票', '附票'],
    unsupported: ['広域交付に未対応'],
    review: ['対応が不明'],
  },
  'familywide.who': {
    self: himself,
    spouse: ['配偶者', '対象者の配偶者'],
    line: ['直系', '直系の親族', '直系卑属', '直系尊属'],
    other: ['兄弟姉妹の資格だけ'],
    agent: ['代理人', '委任状ありの代理人'],
    mail: ['郵送'],
    review: ['関係が不明'],
  },
  'familywide.photo': photo,
}
const both =
  /または|いずれ|どちら|どっち|違い|違う|比較|それぞれ|一方|と両方|ならば|じゃな|でなく|ではな|ない方|の有無|除く|以外の人|たぶん|多分|かもしれ|未確認|かどうか不明/
const unique = (q: string, choices: Record<string, RegExp>) => {
  const hits = Object.keys(choices).filter((k) => choices[k].test(q))
  if (hits.length === 1) return hits[0]
}
export function copiesFacts(id: string, text: string): Facts | undefined {
  if (!copiesIds.has(id)) return
  const f: Facts = {}
  const q = text.normalize('NFKC').replace(/\s/g, '')
  if (both.test(q)) return f
  const suggest = (k: string, choices: Record<string, RegExp>) => {
    const x = unique(q, choices)
    if (x) f[k] = x
  }
  const old = /除票|改製原住民票/.test(q)
  const death = /亡くなった|死亡した|死亡による|遺族/.test(q)
  const wide = /広域交付|広域住民票/.test(q)
  const hasBoth = /戸籍謄本|除籍謄本|戸籍証明|戸籍の附票/.test(q) && /住民票|除票/.test(q)
  if (id === 'copyentry') {
    suggest('mark', {
      relation: /続柄|世帯主の氏名/,
      domicile: /本籍(?!地?以外|不要|なし|を省)|筆頭者/,
      number: /個人番号(?!カード)|マイナンバー(?!カード)/,
      code: /住民票コード/,
    })
    if (/不要|省略|非表示|載せない|記載しない|なし|書かない|載らない/.test(q)) delete f.mark
    if (!hasBoth) {
      if (wide && !old && !death) f.channel = 'wide'
      if (!wide && old && death && !/自分の除票|本人の除票/.test(q)) f.channel = 'past'
      if (!wide && !old && /自分の住民票.{0,10}住所地で|住所地で自分の住民票/.test(q)) f.channel = 'ordinary'
    }
  }
  if (id === 'copyrequest') {
    if (old && !/現在の住民票|今の住民票|住民票と除票|除票と住民票/.test(q)) {
      if (death) f.record = 'dead'
      else if (/転出(?:による|した本人の|に伴う)|改製原住民票/.test(q)) f.record = 'former'
    } else if (!old && /現在の住民票|今の住民票/.test(q)) f.record = 'current'
    if (!hasBoth && !/家族|同居|委任|別世帯|第三者|親族|他人|別の世帯/.test(q)) {
      suggest('caller', {
        self: /自分(?:自身)?の(?:現在の)?(?:住民票|除票)|本人として私が/,
        house: /同一世帯員が請求|同じ世帯の人が請求/,
      })
      if (death && f.caller === 'self') delete f.caller
    }
  }
  if (id === 'copywide') {
    if (!hasBoth)
      suggest('paper', {
        domicile: /本籍(?:地)?(?:付|入|を[記載]|の記載)|筆頭者付き/,
        current: /本籍(?:の記載)?(?:不要|なし|を省略)の?住民票/,
        removed: /除票/,
        extract: /記載事項証明/,
      })
    if (!hasBoth && (f.paper === undefined || f.paper === 'current')) {
      if (!/同居|違う世帯|別世帯|別の世帯|親族|家族/.test(q))
        suggest('who', {
          self: /自分の住民票|本人として私が/,
          house: /同一世帯員が|同じ世帯の人が/,
          agent: /委任状を持つ代理人|代理人(?:が|として)/,
        })
    }
  }
  if (id === 'familywide' && !hasBoth) {
    // A document's title does not guarantee that the record is available in the network.
    suggest('paper', { extract: /戸籍抄本|個人事項証明書/, history: /戸籍の?[附付]票/ })
    if (!f.paper) suggest('who', { agent: /代理人(?:が|として)/, mail: /郵送で(?:請求|取得)/ })
  }
  return f
}
