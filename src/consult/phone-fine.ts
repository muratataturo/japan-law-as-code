import type { Facts } from '../engine.ts'
import { phoneInactive } from '../rules/phone-fine.ts'
import { jointCharge, tariffSubject, tariffContext } from '../router/offences.ts'
import { phoneRequest } from '../router/phone-fine.ts'
import { roadQuestion } from '../router/velocity.ts'
import { speedReplies, useCandidate, vehicleCandidate } from './velocity.ts'
export const phoneReplies: Record<string, Record<string, string[]>> = {
  'phonefine.mobileUse': speedReplies['speedfine.paceUse'],
  'phonefine.mobileCar': speedReplies['speedfine.paceCar'],
  'phonefine.mobileKind': {
    holding: ['保持', '保持違反', '携帯電話使用等（保持）', '携帯電話使用等(保持)', '手持ち通話で危険なし'],
    danger: [
      '交通の危険',
      '交通の危険あり',
      '交通の危険を生じさせた',
      '携帯電話使用等（交通の危険）',
      '携帯電話使用等(交通の危険)',
    ],
    compare: ['比較', '両方', 'どちらも', '両方比較', '違い', '両方見たい', '2つの違い', '保持と交通の危険'],
    fixed: ['固定で危険なし', '固定した画面だけで危険なし', '固定画面の注視のみで危険なし'],
    other: ['分からない', 'わからない', 'どれか分からない', '不明', '手に持っただけ'],
  },
}
function kind(q: string) {
  if (
    /かもしれ|かどうか|どちらか|らしい|か不明|分から|わから|どっちか|じゃない|ではな|とは限ら|に該当するか/.test(
      q,
    )
  )
    return
  const holding =
    /(?:携帯(?:電話)?(?:等)?(?:の)?使用(?:等)?(?:違反)?|違反名は?|切符に|スマホ(?:運転)?(?:違反)?|区分は?|手元の紙に)(?:の|で|は|[、:])?(?:\(|「|【)?保持(?:」|\)|】|の|で|違反|と|は|の?場合|区分)/.test(
      q,
    )
  const risk =
    /(?:携帯(?:電話)?(?:等)?(?:の)?使用(?:等)?(?:違反)?|違反名は?|切符に|スマホ(?:運転)?(?:違反)?|区分は?|手元の紙に)(?:の|で|は|[、:])?(?:\(|「|【)?交通の危険(?:」|\)|】|の|で|違反|は|場合|区分)|交通の危険(?:を生じさせた|を生じさせての違反|が生じた違反)/.test(
      q,
    )
  if (
    /保持.{0,9}交通の危険|交通の危険.{0,9}保持/.test(q) &&
    /比較|違[いう]|両方|それぞれ|比べ|各々|どちらも/.test(q)
  )
    return 'compare'
  if (
    /手に?持っただけ|手で持っただけ|何秒|保持し|交通の危険(?:が|は|を|の)?(?:な|無|あり|有|生じ(?:な|ていな|させな))|停止中|ハンズフリー|信号待ち|緊急|救護|か[、]?交通の危険|か[、]?保持/.test(
      q,
    )
  )
    return
  if (holding !== risk) {
    if (holding && !/(?:固定|カーナビ|注視していない|見ていない)/.test(q)) return 'holding'
    if (risk) return 'danger'
  }
}
export function phoneFacts(text: string): Facts {
  const clean = roadQuestion(text)
  const parts = clean.split(/[。!?；;]|それと|それから|別件(?:で|ですが)?|次に/).filter(Boolean)
  const found = parts.filter((p) => phoneRequest(p))
  const local = found.length === 1 ? found[0] : clean
  const q = tariffSubject(local, 'phonefine')
  if (jointCharge(clean)) return { mobileUse: 'combined' }
  const f: Facts = {}
  const use = useCandidate(tariffContext(local, 'phonefine'))
  if (use) f.mobileUse = use
  const k = kind(q)
  if (k) f.mobileKind = k
  const vehicle = vehicleCandidate(q)
  if (vehicle) f.mobileCar = vehicle
  for (const key of phoneInactive({ mobileUse: use, mobileKind: k })) delete f[key]
  return f
}
