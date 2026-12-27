import type { Facts } from '../engine.ts'
import { offenceById, offenceIds } from '../rules/offences.ts'
import { roadQuestion } from '../router/velocity.ts'
import { tariffContext, jointCharge, tariffSubject, separateGap } from '../router/offences.ts'
import { vehicleCandidate, roadCandidate, useCandidate, speedReplies } from './velocity.ts'

const comparison = {
  compare: ['比較', '比較する', '一覧', '一覧表', '比べる', '全部', 'すべて', '全て', '全区分'],
  other: ['区分不明', '不明', 'わからない', '分からない'],
}
export const offenceReplies: Record<string, Record<string, string[]>> = {
  'sigrate.rateScene': {
    ...comparison,
    compare: [...comparison.compare, '両方', 'どちらも'],
    red: ['赤', '赤色', '赤色等', '赤信号', '黄色', '黄色信号', '黄信号', '点灯', '灯火'],
    flash: ['赤の点滅', '赤点滅', '赤色点滅', '点滅', '点滅信号', '赤の点滅信号', '黄色点滅', '黄の点滅'],
  },
  'stoprate.rateScene': {
    ...comparison,
    sign: ['止まれ', '一時停止の標識', '標識', '標示', '指定場所', '指定場所一時不停止等'],
    rail: ['踏切', '踏切不停止', '踏切不停止等', '踏み切り', '踏切の手前', '踏切で止まらなかった'],
    gate: ['遮断踏切立入り', '遮断機', '遮断中', '警報中', '遮断機が下りていた', '警報機が鳴っていた'],
  },
  'gaprate.rateScene': speedReplies['speedfine.paceRoad'],
  'winkrate.rateScene': {
    ...comparison,
    compare: [...comparison.compare, '両方', 'どちらも'],
    omitted: [
      '出し忘れ',
      '出し忘れた',
      '合図なし',
      '合図しなかった',
      '合図不履行',
      '不履行',
      '出さなかった',
      'つけ忘れた',
    ],
    misused: ['出しっぱなし', '消し忘れ', '消し忘れた', '合図制限違反', '制限違反', '動作なしで出した'],
  },
}
for (const id of offenceIds) {
  offenceReplies[id + '.rateCar'] = speedReplies['speedfine.paceCar']
  offenceReplies[id + '.rateUse'] = speedReplies['speedfine.paceUse']
}

export function offencePrompt(id: string, key: string) {
  if (!offenceIds.has(id)) return
  if (key === 'rateUse') return '通常の単独の違反として表を確認しますか？'
  if (key === 'rateCar') return '違反をした側の車両はどの区分ですか？'
  if (key === 'rateScene')
    return {
      sigrate: 'どの信号に対する違反ですか？',
      stoprate: 'どの場所・状況での違反ですか？',
      gaprate: '一般道路と高速道路のどちらですか？',
      winkrate: 'どの合図の違反を調べますか？',
    }[id]
}
function scene(id: string, q: string) {
  if (
    /(?:赤|黄|点滅|踏切|遮断機|標識|止まれ|指定場所|不履行|制限違反)(?:信号|の点滅)?(?:ではな|以外|じゃな|か不明|か分から|かわから|らしい|でない)/.test(
      q,
    )
  )
    return
  if (/(?:区分|違反|場合|種類|反則金)(?:別|の)?(?:すべて|全て|一覧|早見表)|全区分|全部の区分/.test(q))
    return 'compare'
  const both = /比較|両方|それぞれ|比べ|どちらも|の違い|どう違/.test(q)
  if (id === 'sigrate') {
    const flash = /点滅/.test(q)
    const solid = /(?:赤|黄)(?:色)?(?:の)?(?:点灯|灯火|信号(?!の?点滅))|赤色等|点灯信号/.test(q)
    if (flash && solid) return both || /信号と|点滅と/.test(q) ? 'compare' : undefined
    if (flash) return 'flash'
    if (solid) return 'red'
  }
  if (id === 'stoprate') {
    const sign = /指定場所|止まれ|とまれ|一時停止の?(?:標識|標示)|(?:標識|標示)(?:で|の)?一時停止/.test(q)
    const rail = /踏み?切り?/.test(q)
    const gate = /遮断|警報機|警報中|警報が/.test(q)
    if (sign && (rail || gate))
      return both && gate && rail && /不停止|踏み?切り?.{0,4}一時停止違反/.test(q) ? 'compare' : undefined
    if (sign) return 'sign'
    if (gate)
      return /(?:ない|鳴ってな|下りてな|前に|開いて|上がって|上がった|上がり)/.test(q) ? undefined : 'gate'
    if (rail) return 'rail'
  }
  if (id === 'winkrate') {
    const omitted =
      /不履行|出し忘|出さな|出さず|出していな|出してな|しなかった|しません|出しわす|出し遅|つけな|付けな|ウ[ィイ]?ンカー?(?:なし|無し|忘れ)|合図を怠/.test(
        q,
      )
    const misused = /合図制限|出しっぱなし|消し忘|出し続け/.test(q)
    if (omitted && misused) return both || /不履行と/.test(q) ? 'compare' : undefined
    if (misused) return 'misused'
    if (omitted) return 'omitted'
  }
  if (id === 'gaprate') {
    if (
      /(?:一般道|下道).{0,16}と(?:高速|自専道|自動車専用)|(?:高速|自専道|自動車専用).{0,16}と(?:下道|一般道)/.test(
        q,
      ) &&
      !/ではなく|じゃなく|以外|かも/.test(q)
    )
      return 'compare'
    return roadCandidate(q)
  }
}
export function offenceFacts(id: string, text: string): Facts {
  const q = roadQuestion(text)
  const facts: Facts = {}
  const use = useCandidate(tariffContext(q, id))
  if (jointCharge(q)) return { rateUse: 'combined' }
  if (use && use !== 'plain') return { rateUse: use }
  if (use) facts.rateUse = use
  const subject = tariffSubject(id === 'gaprate' ? (separateGap(q)?.speed ?? q) : q, id)
  const v = vehicleCandidate(subject)
  if (
    v &&
    !/(?:車|原付|バイク)(?:に|を|が)(?:譲|乗った人に|急に|突っ込|割り?込|発進)|自転車(?:横断帯|通行帯|に乗った人|を追い?|が渡|に道を)|二輪車を追|対向車|相手は|相手の|後ろの車は|前の車は/.test(
      q,
    )
  )
    facts.rateCar = v
  if ((offenceById.get(id)?.rows.length ?? 0) > 1) {
    const s = scene(id, subject)
    if (s) facts.rateScene = s
  }
  return facts
}
