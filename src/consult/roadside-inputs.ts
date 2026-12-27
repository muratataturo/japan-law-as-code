import type { Facts } from '../engine.ts'
import { historical } from '../rules/garage-districts.ts'
import { roadsideIds } from '../router/roadside.ts'
const unknown = ['わからない', '不明', '分からない', '未確認']
export const roadsideReplies: Record<string, Record<string, string[]>> = {
  'garagearea.district': {
    ward: ['特別区', '東京23区', '東京都の特別区'],
    town: ['町', '町の区域'],
    otherCity: ['別表第二にない市', '別表第二に載っていない市'],
    otherVillage: ['別表第一にない村', '別表第一に載っていない村'],
    unknown,
  },
  'roadtime.applicability': {
    standard: ['道路上の普通車', '道路上の軽自動車', '道路上の自動車'],
    review: ['二輪車', 'その他', ...unknown],
  },
  'roadtime.zone': {
    inside: ['地域内', '対象地域内', '適用内'],
    outside: ['地域外', '対象地域外', '適用外'],
    unknown,
  },
  'roadtime.exception': {
    none: ['ない', 'ありません', 'なし', '該当しません', 'いいえ'],
    review: ['はい', '災害対応', 'あり', '可能性あり', ...unknown],
  },
  'roadtime.substitute': {
    yes: ['使う', '車庫代わりです', '使います'],
    no: ['使わない', '使用しない', '使いません'],
    unknown,
  },
}
const old = /(?:2000年|平成(?:12|十二)年)(?:6|六)月(?:1|一)日(?:当時|時点|当時の|現在)?/
function district(q: string) {
  if (
    !old.test(q) ||
    /現在は|今の|今は|から|以外|違い|現市域|今の市域|または|もしくは|ではな|かどうか|でしょうか|不明|未確認|合併後|市外|村外|区域外|市域外|区域内外|[のに]隣|編入|としている|他の|別の|実際は|おらず|いない|ません|だろう|かもしれ|思う|だったか|[分わ]から|確認でき/.test(
      q,
    )
  )
    return
  const named = [...historical.keys()].filter((p) => q.includes(p))
  if (named.length !== 1 || q.split(old).length !== 2) return
  const place = named[0]
  const after = q.slice(q.indexOf(place) + place.length)
  // A modern address or a question about which historical area it was is not a confirmation.
  if (
    !/^(?:の(?:区域|市域|村域))?(?:です(?!か|よね)|でした(?!か)|の(?:場合|適用|車庫|登録車|軽自動車|保管場所)|(?:[はで]|では)(?:軽|登録車|車庫|保管場所|普通|証明|対象|適用)|[、。?!,]|$)/.test(
      after,
    )
  )
    return
  const before = q.slice(0, q.indexOf(place))
  if (!old.test(before) || !/(?:[1一]日|当時|時点|現在)(?:で|の|では|に|[、,]){0,2}$/.test(before)) return
  return place
}
function duration(q: string) {
  if (
    /(?:約|およそ|おおむね|くらい|ほど|以上|未満|程度|超え|合計|[+~-]|〜|別々|[0-9]\.[0-9]|以下|片方|途中|不明|以内|台|[0-9]日間|しません|しない|じゃな|ではない|せず|分割|休憩|止めていな|停めていな|しません|[分わ]からな|していな|じゃなく|もしか|いない|ません|[×÷]|を[0-9]+回|ずつ|基準|上限|下限|[0-9]+時[0-9]+分|[0-9]+日目)/.test(
      q,
    )
  )
    return
  const self = [...q.matchAll(/(?:[0-9]+時間(?:半|[0-9]+分)?|[0-9]+分)/g)]
  if (!self.length || self.length > 2) return
  const f: Facts = {}
  for (const match of self) {
    const before = q.slice(0, match.index),
      after = q.slice(match.index + match[0].length)
    const night =
      /(?:夜間|日没から日出まで)(?:だけ|分|の駐車時間|の時間|の間)?(?:は|が|に|の|で)?(?:連続|続けて|連続して)?$/.test(
        before,
      )
    const full =
      /(?:連続|連続して|引き続き|続けて|同じ場所で|同一場所で|同じ場所に|同一場所に|同じ場所で連続して駐車する時間は|全体は|全体で|駐車時間は)$/.test(
        before,
      )
    const k = night ? 'night' : 'minutes'
    if (
      (!night && !full) ||
      f[k] !== undefined ||
      !/^(?:$|[、。?!,]|(?!間隔)(?:間)?(?:連続(?:で|して)?(?:駐車|路駐|路上駐車)|駐車|路駐|路上駐車|停め|止め|車を|同じ場所|置い|です(?!か)|でした(?!か)|の駐車|のうち|うち|で違反|なら|[をに]駐車))/.test(
        after,
      )
    )
      return
    const n = /^(?:(\d+)時間)?(?:(\d+)分|(半))?$/.exec(match[0])
    if (!n || (n[1] && Number(n[2]) >= 60)) return
    const minutes = Number(n[1] ?? 0) * 60 + (n[3] ? 30 : Number(n[2] ?? 0))
    if (!Number.isSafeInteger(minutes) || minutes > (night ? 1440 : 525600)) return
    f[k] = minutes
  }
  if (typeof f.minutes === 'number' && typeof f.night === 'number' && f.night > f.minutes) return
  return f
}
export function roadsideFacts(id: string, text: string): Facts | undefined {
  if (!roadsideIds.has(id)) return
  if (/\d\s+\d/.test(text.normalize('NFKC'))) return {}
  const q = text.normalize('NFKC').replace(/\s/g, '')
  if (id === 'garagearea') {
    const area = district(q)
    return area ? { district: area } : {}
  }
  const f: Facts = {}
  if (
    /車庫代わりに(?:す|し|使)|道路を車庫に(?:す|し|使)|道路上を保管場所として(?:使用|使う)/.test(q) &&
    !/しない|せず|使わな|ではない|ません|ならな|していない|かどうか|否定|したことはない|使っていな|したくない|やめ|ないよう|いけないかどうか|禁止する看板|じゃない|それとも|ではな|するかは/.test(
      q,
    )
  )
    f.substitute = 'yes'
  if (/車庫代わりに(?:使わない|しない)|車庫代わりではない/.test(q) && !f.substitute) f.substitute = 'no'
  return f.substitute === 'yes' ? f : { ...f, ...duration(q) }
}
