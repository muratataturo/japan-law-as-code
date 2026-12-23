import type { Facts } from '../engine.ts'
import { garageIds, lightCar, openCar } from '../router/garage.ts'
const unknown = ['未確認', 'わからない', '分からない', '不明', '未確認です']
const check = { unknown }
const privateReg = ['自家用の登録車', '自家用登録車', '自家用普通車', '自家用の普通車', '自家用の登録自動車']
const privateLight = ['自家用軽四輪', '自家用の軽四輪', '自家用の四輪の軽自動車', '自家用の四輪軽自動車']
const extra = ['営業用', '運送事業用', 'バイク', '二輪車', 'その他', ...unknown]
const zone = {
  inside: ['適用地域内', '地域内', '適用内', '対象地域内'],
  outside: ['適用地域外', '地域外', '対象地域外', '適用外'],
  unknown,
}
export const garageReplies: Record<string, Record<string, string[]>> = {
  'garagefit.applicability': { standard: [...privateReg, ...privateLight], review: extra },
  'garagefit.right': { ...check, yes: ['権原あり', '使用権原あり'], no: ['権原なし', '使用権原なし'] },
  'garagefit.offroad': { ...check, yes: ['道路外', '道路以外'], no: ['道路上'] },
  'garagefit.access': { ...check, yes: ['出入りできる', '支障なく出入りできる'], no: ['出入りできない'] },
  'garagefit.whole': { ...check, yes: ['収まる', '車全体が収まる'], no: ['収まらない', 'はみ出る'] },
  'garageproof.applicability': { standard: privateReg, review: [...extra, '軽自動車', '軽四輪'] },
  'garagekei.applicability': { standard: privateLight, review: [...extra, '普通車', '登録車'] },
  'garageproof.zone': zone,
  'garagekei.zone': zone,
  'garageproof.event': {
    new: ['新規', '新規登録です'],
    base: ['本拠を変えて変更登録'],
    transfer: ['使用の本拠を変えて移転登録'],
    parking: ['証明済みの車庫だけ変更', '本拠は同じで車庫だけ変更'],
    same: ['本拠も車庫もそのままで移転登録'],
    review: ['その他', ...unknown],
  },
  'garagekei.event': {
    start: ['初めて運行', '新たに運行', '新規に運行'],
    changed: ['届出済みの保管場所を変更', '届出済みの車庫だけ変更'],
    inward: ['適用外から適用内に転入して車庫も変更'],
    review: ['その他', ...unknown],
  },
}

// Only convert distances representable as an exact integer number of metres.
export function garageMetres(raw: string) {
  const m = /^(?:直線(?:距離)?(?:は|が|で|:)?)(.+)$/.exec(raw)
  const parts = /^(\d{1,7}|\d{1,3}(?:,\d{3}){1,2})(?:\.(\d{1,3}))?(km|キロ(?:メートル)?|m|メートル)?$/i.exec(
    m?.[1] ?? raw,
  )
  if (!parts) return
  const n = Number(parts[1].replaceAll(',', ''))
  if (/^(km|キロ)/i.test(parts[3] ?? '')) return n * 1000 + Number((parts[2] ?? '').padEnd(3, '0'))
  if (!parts[2]) return n
}
function distance(q: string) {
  // Route lengths and approximate/multiple distances must not become facts.
  if (
    /道のり|走行|道順|概算|約|だいたい|大体|およそ|くらい|ぐらい|前後|程度|ほど|[~〜±]|以上|未満|以内|より|超え|不明|だった|じゃな|ではな|でなく|[+-]\d/.test(
      q,
    )
  )
    return
  const tokens = q.match(/[\d,.]+(?:km|キロ(?:メートル)?|m|メートル)/gi)
  if (tokens?.length !== 1) return
  const hit =
    /直線(?:距離)?(?:は|が|で|:|にして)?([\d,.]+(?:km|キロ(?:メートル)?|m|メートル))(?![a-z/0-9.])/i.exec(q)
  if (
    !hit ||
    tokens[0] !== hit[1] ||
    /^(?:ですか|かな|かも|という話|と仮定|だった|では|あるいは|としたら|から[0-9]|[~〜]|または|もしくは|を超)/.test(
      q.slice(hit.index + hit[0].length),
    )
  )
    return
  return garageMetres(hit[1])
}
function one(f: Facts, k: string, tests: Record<string, RegExp>, q: string) {
  const found = Object.keys(tests).filter((key) => tests[key].test(q))
  if (found.length === 1) f[k] = found[0]
}
// 両方不変と明示された譲渡だけ。「同居」や親子関係からは推測しない。
function unchangedTransfer(q: string) {
  const pair =
    /(?:使用の)?本拠(?:の位置|地)?\)?(?:も|と|及び|・)(?:保管場所|車庫|駐車場)(?:の位置)?(?:も|は|とも|ともに)(?:そのまま|同じ|変わら(?:ない|ず)|変更(?:が|は)?な(?:い|し|く))/
  return (
    pair.test(q) &&
    (/移転登録/.test(q) || (/名義(?:の)?変更/.test(q) && /譲り?受け|譲渡|譲り?渡|売買/.test(q))) &&
    !/新規登録|変更登録|引[っき]?越|転居|転出|住所変更|(?:車庫|保管場所|駐車場|本拠)(?:の位置)?(?:のみ|だけ|を|が|も)(?:を)?(?:変え|移|変更し|変わっ|変わる|変更予定)|不確か|かもしれ|別の車|別件|どちらか|予定はな|するかどうか|場合と|したいわけで/.test(
      q,
    )
  )
}
export function garageFacts(id: string, raw: string): Facts | undefined {
  if (!garageIds.has(id)) return
  if (/\d\s+\d/.test(raw.normalize('NFKC'))) return {}
  const q = raw.normalize('NFKC').replace(/\s/g, '')
  const f: Facts = {}
  if (!q) return f
  const multi = lightCar.test(q) && openCar.test(q)
  if (
    /事業用|営業用|使わない|使っていない|使いません|しない予定|ではなく|でなく|じゃなく|ではない|じゃない|かどうか|どちらか|未確認|不明|無関係|関係ない|[又ま]た?は.{0,9}(?:登録車|軽自動車)/.test(
      q,
    )
  )
    return f
  const privateCar = /自家用(?:の)?(?:登録(?:自動)?車|普通(?:自動)?車)/.test(q)
  const privateKei = /自家用(?:の)?(?:軽四輪|四輪(?:の)?軽自動車|軽自動車[（(]四輪[）)])/.test(q)
  if (!multi && ((id !== 'garageproof' && privateKei) || (id !== 'garagekei' && privateCar)))
    f.applicability = 'standard'
  if (id === 'garagefit') {
    const m = distance(q)
    if (!multi && m !== undefined) f.metres = m
    return f
  }
  if (multi) return {}
  one(
    f,
    'zone',
    {
      inside:
        /(?:使用の)?本拠(?:地)?(?:が|は|の位置は)(?:証明の|届出の)?(?:適用|対象)地域内(?!か|だろ|ですか|なの|では)/,
      outside:
        /(?:使用の)?本拠(?:地)?(?:が|は|の位置は)(?:証明の|届出の)?(?:適用|対象)地域外(?!か|だろ|ですか|なの|では)/,
    },
    q,
  )
  if (
    /適用地域内.*(?:適用地域外|対象地域外)|(?:適用地域外|対象地域外).*適用地域内|転出|転入前|変更前|前の本拠/.test(
      q,
    )
  )
    delete f.zone
  if (id === 'garageproof')
    one(
      f,
      'event',
      {
        new: /新規登録(?!しない|せず|をしない|以外|は不要|はしない|済|したことが)/,
        base: /本拠(?:の位置)?(?:を変え(?:て|る)|を変更し(?:て)?|が変わる|変更の)変更登録/,
        transfer: /本拠(?:の位置)?(?:を変え(?:て|る)|を変更し(?:て)?|が変わる|変更の)移転登録/,
        parking:
          /(?:証明済みの|証明を受けた)(?:保管場所|車庫)(?:だけ|のみ)を?(?:変更|変え)(?!しない|せず|はしない|ない)/,
        same: /本拠も(?:車庫|保管場所)も(?:変えず(?:に)?|そのままで)移転登録/,
      },
      q,
    )
  else
    one(
      f,
      'event',
      {
        start: /(?:新(?:た|規)に|初めて)運行(?:に(?:使|供す)|を始め|する|開始|し始め)/,
        changed:
          /届(?:出|け出)済みの(?:車庫|保管場所)(?:だけ|のみ)?を?(?:変更|変え)(?!しない|せず|はしない|ない)/,
        inward: /適用(?:地域)?外から適用(?:地域)?内に(?:転入|本拠を移)し(?:て)?[、,]?(?:車庫|保管場所)も変更/,
      },
      q,
    )
  if (id === 'garageproof' && !f.event && unchangedTransfer(q)) f.event = 'same'
  if (/しない|せず|しません|変えない|やめた|取消|取り消|登録した後|登録後|しなかった|変えていない/.test(q))
    delete f.event
  return f
}
