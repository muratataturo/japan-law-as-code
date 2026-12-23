import type { Facts } from '../engine.ts'
import { fixtureCrash, incidentIds } from '../router/incident.ts'

const reported = {
  yes: ['届出済み', '届け出ました', '警察に届けた', '警察に届け出た', '警察に届出済み'],
  no: ['届出なし', '届け出ていない', '警察に届けてない', '未届'],
}
export const incidentReplies: Record<string, Record<string, string[]>> = {
  'crashcase.traffic': {
    vehicle: ['自転車', '自動車', '原付', 'バイク', '乗用車', '路面電車'],
    walk: ['歩行者同士だけ', '歩行者だけ'],
  },
  'crashcase.loss': {
    injury: ['けがだけ', '人身のみ'],
    property: ['物損', '物損だけ', '物件事故'],
    both: ['両方', 'けがと物損'],
    none: ['被害なし確認済み'],
  },
  'crashcase.cause': {
    direct: ['接触が原因', '衝突が原因'],
    indirect: ['回避のため転倒した', 'よけたのが原因'],
    disputed: ['争いがある'],
  },
  'crashaid.rider': {
    driver: ['運転者', '運転手', '自転車の運転者'],
    passenger: ['同乗者', '乗客', '助手席の友人'],
    crew: ['ほかの乗務員', '車掌'],
    outside: ['目撃者', '通行人'],
  },
  'crashaid.victim': {
    injury: ['けが人あり', '負傷者あり', 'けが人がいる'],
    property: ['物損のみ確認済み'],
    unclear: ['まだ確認できない'],
  },
  'crashreport.operator': {
    able: ['本人が報告できる', '運転者が報告できる', '運転者本人が可能'],
    unable: ['負傷でやむを得ず乗務員が代わる'],
  },
  'crashreport.police': {
    there: ['いる', 'います', '現場にいる', '警察官がいる'],
    absent: ['いない', 'いません', 'まだ来てない', 'まだ来ていない', '現場にいない'],
  },
  'crashwait.party': {
    report: ['報告した運転者'],
    crew: ['別の乗務員'],
    passenger: ['一般の同乗者', '乗客'],
  },
  'crashresume.duty': {
    rescue: ['緊急自動車'],
    patient: ['傷病者の運搬中'],
    bus: ['乗合バスの業務中'],
    rail: ['路面電車の業務中'],
  },
  'crashresume.engaged': { necessary: ['業務上必要', '継続が必要'], waiting: ['続ける必要はない'] },
  'crashresume.substitute': {
    aid: ['ほかの乗務員が救護'],
    call: ['別の乗務員が報告'],
    passenger: ['乗客に任せた'],
    no: ['ほかの乗務員がいない'],
  },
  'crashride.onboard': {
    passenger: ['乗客', '同乗者', '助手席の知人'],
    crew: ['運転手', '乗務員'],
    outside: ['通行人', '乗っていなかった'],
  },
  'crashride.obstruct': { aid: ['救護を妨げた'], call: ['警察への報告を妨害'], none: ['妨害なし'] },
  'crashcert.applicant': {
    driver: ['加害者'],
    victim: ['被害者'],
    interest: ['正当な利益確認済み'],
    unclear: ['利益は未確認'],
  },
  'crashcert.delegate': {
    own: ['本人', '自分で'],
    letter: ['委任状あり', '本人の委任状がある'],
    no: ['任意代理人で委任状なし'],
  },
  'crashcert.filed': reported,
  'crashyears.accidentType': {
    injury: ['人身', '人身扱い'],
    property: ['物損', '物損事故', '物件事故', '物件扱い'],
  },
  'crashyears.elapsed': {
    under3: ['3年未満'],
    mid: ['3年以上5年未満'],
    expired: ['5年以上'],
    boundary: ['境目'],
  },
  'crashnet.requester': {
    party: ['当事者本人', '当事者自身'],
    proxy: ['代理人', '委任された人'],
    other: ['当事者本人以外'],
  },
  'crashnet.filed': reported,
  'crashnet.delivery': {
    same: ['同じ', '同じ住所', 'そのまま住んでいる'],
    changed: ['転居済み', '別の住所に住んでいる'],
  },
}

function band(years: number) {
  return years < 3 ? 'under3' : years < 5 ? 'mid' : 'expired'
}
export function certificatePeriod(s: string) {
  const hit = /^(?:発生から|事故から)?(0|[1-9][0-9]?)年(?:前|経過|経った|たった|経ちました|間)?$/.exec(s)
  if (hit && !/^[35]年前$/.test(s)) return band(Number(hit[1]))
}
const uncertain =
  /別件|もう[一1]件|[2-9]件|別の事故|以前の事故.{0,15}今回|どちら|それぞれ|勘違い|取り違|なかったことに|ではな|じゃな|でな[いく]|違い|かも|かどう|らしい|不明|予定|仮定|くらい|程度|およそ|大体|だいたい|ごろ|よく覚えていな|前後|違った|訂正|正しくは|間違|という例/
export function incidentFacts(id: string, text: string): Facts | undefined {
  if (!incidentIds.has(id)) return
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const f: Facts = {}
  if (uncertain.test(q)) return f
  // Do not infer the absence of injury from property damage alone.
  if (
    id === 'crashaid' &&
    fixtureCrash(q) &&
    /(?:けが|ケガ|怪我)人(?:は|が)?(?:なし|ゼロ|0人|いません|いない)/.test(q) &&
    !/人身|負傷|けがを|怪我を|痛[みい]|救急|かもしれ|と思|あとから|後から|後で|はず|だったら|なら|の場合|不明/.test(
      q,
    )
  )
    f.victim = 'property'
  if (id === 'crashyears') {
    const injury = /人身(?:事故|扱い)/.test(q)
    const property = /物[件損](?:事故|扱い)/.test(q)
    if (injury !== property && !/変更|切り?替|変更前|へ移行|として扱|にでき|転換|訂正/.test(q))
      f.accidentType = injury ? 'injury' : 'property'
    const years = [...q.matchAll(/([0-9]+)年/g)]
    if (
      years.length === 1 &&
      !/何年(?:前|経過)|[0-9]年半|[0-9]年[0-9]|[0-9]年以上|以来|[数十百]年|未満|先週|先月|[ヶか]月前|勤務|免許更新|時効|保険契約|申請して|申請から/.test(
        q,
      )
    ) {
      const elapsed = q.match(
        /(?:交通|物[件損]|人身|自転車|車の)?事故(?:の発生|発生)?(?:から|で)([1-9][0-9]?)年(?:間)?(?:経過|経ち|経っ|たった|が経過|が経っ|がたった|が過ぎ)|(?<![0-9])([1-9][0-9]?)年前(?:に起きた|に遭った|に発生した|の)(?:交通|物[件損]|人身|自転車|車の)?事故/,
      )
      if (
        elapsed &&
        !/^[35]$/.test(elapsed[2] ?? '') &&
        !/年(?:が)?(?:経過|経っ|経ち).{0,3}(?:ていない|てない|たか|ておらず|ておりま|ません|てな|ていま[せ])|経っていな/.test(
          q,
        )
      )
        f.elapsed = band(Number(elapsed[1] ?? elapsed[2]))
    }
  }
  if (id === 'crashnet' || id === 'crashcert') {
    const yes =
      /警察(?:署|官)?(?:に|へ|への)?(?:事故を)?(?:届け?出(?:は|け)?済み|届け出た|届出済み|届け出ました|届け済み|届け出てある|届出をし(?:た|ました))/.test(
        q,
      )
    const no =
      /警察(?:署|官)?(?:に|へ|への)?(?:は)?(?:届け出ていな|届けていな|届けてな|未届|届(?:け)?出(?:は)?(?:なし|していない))/.test(
        q,
      )
    if (yes !== no && !/とき|場合|届出済みか|していませんか|のに届/.test(q)) f.filed = yes ? 'yes' : 'no'
    const party =
      /事故の?(?:当事者|被害者|加害者)本人(?:です|が申請|がネット|として|で申請)|私は(?:事故の)?(?:当事者|被害者|加害者)です/.test(
        q,
      )
    if (!/親族|家族|友人|代理|同僚|同乗者|依頼|子ども|相手|保険会社|委任/.test(q) && party) {
      if (id === 'crashnet') f.requester = 'party'
      else if (/被害者/.test(q) !== /加害者/.test(q)) f.applicant = /被害者/.test(q) ? 'victim' : 'driver'
    }
  }
  if (id === 'crashreport') {
    const yes = /現場に(?:は)?警察官(?:が|は)(?:います|いる[。、「])|警察官が現場にいます/.test(q)
    const no = /現場に(?:は)?警察官(?:が|は)(?:いません|いな[いく])|警察官が現場にいません/.test(q)
    if (
      yes !== no &&
      !/い(?:る|な[いく]|ません|ます)(?:とき|時|がい|と|場合|か|なら|のか|はず|そう)|いたら|いなかったら/.test(
        q,
      )
    )
      f.police = yes ? 'there' : 'absent'
  }
  return f
}
