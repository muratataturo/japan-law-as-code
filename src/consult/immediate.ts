import { paymentWarning } from '../router/consumer-safety.ts'

// Emergency information must be usable before we ask for facts about work,
// accident coverage, wages, photographs or a particular article.
const collision =
  /交通事故|車両事故|ひき逃げ|(?:自転車|チャリ|バイク|単車|原付|自動車|バス|トラック|タクシー|(?<!救急|消防|電|列|駐|洗|下|乗|停)車(?!いす|庫|内|掌)|運転中|走行中|歩行者|交差点|歩道|車道|路上|道路).{0,22}(?:事故|接触|ぶつか|ぶつけ|衝突|はね[たら]|跳ね[たら]|轢|ひかれ)|(?:衝突|接触事故|事故現場).{0,14}(?:車|歩行者|バイク)|事故(?:直後|現場|を起こした|に[あ遭]った)?.{0,12}(?:自転車|自動車|車道|歩行者|原付|車との|バイク|トラック)|人を(?:はね|轢い|ひい)/
const help =
  /救急車(?:を|が|は|の|に)?(?:呼ぶ|呼んで|呼びた|来ない|呼ぼ|必要|お願い|どう|頼|手配|来て|要る|呼べ|呼び方|番号|何番)|(?:119|一一九)番?(?:に|へ|で|を)?(?:かけ|掛け|通報し|連絡し|電話し|したい|したら|[?]|$)|(?:人|本人|誰か|同僚|子供|子ども|相手)(?:が|に|の)?(?:倒れている|倒れています|倒れた[!。、]|動かな|意識がない|反応がない)|(?:けが|ケガ|怪我)人(?:が|は)?(?:いる|いま|出た|出て|あり)|意識(?:が)?(?:ない|なし|ありません)|意識不明|出血が止まらない/
const now =
  /たった今|今(?!年|月|日|週|後|回|度|まで|春|冬|秋|夏|朝|晩)(?:さっき|しがた|まさに|、|ちょうど)?(?:.{0,10}(?:衝突|事故|はね|ひかれ|ぶつか|大けが|負傷|けが人|目の前|転倒))|(?:相手|車|運転手)が(?:逃げた|逃走した|逃げていった)|事故直後(?!の(?:法|義務|違反|費用|責任))|目の前で|今どうす|今すぐ/
const later =
  /通報済|通報した後|救急車(?:で|を呼んだ(?:後|とき|時|場合)|を呼んで(?:から|もらっ|くれた))|搬送(?:後|され|済|にかか|費)|救急搬送|手続済|既に入院|退院|受診済|既に受診|昨[日夜]|先月|去年|昨年|何年[も]?前|[0-9一二三四五六七八九十]+(?:年|か月|日)前|通報(?:の)?記録|通話料|いたずら|虚偽通報/

export function afterTransport(q: string) {
  return later.test(q) && !/今も|いまも|今は|今から/.test(q) && !now.test(q)
}

export function emergency(question: string) {
  return physicalEmergency(question) ?? paymentWarning(question)
}
function physicalEmergency(question: string) {
  const q = question.normalize('NFKC').replace(/\s/g, '')
  if (!q || question.length > 300 || /海外で|国外で|米国で|外国で|日本国外/.test(q)) return
  const current = now.test(q)
  const active =
    help.test(q) ||
    (current &&
      /救急車|救急要請|119番|大けが|大怪我|負傷|倒れた/.test(q) &&
      !/救急車(?:の通行|が近|が来た|に道|に譲|の進路)|緊急車両/.test(q))
  if (afterTransport(q)) return
  if (
    !current &&
    /(?:救急車|119番).{0,14}(?:費用|有料|料金|請求額|台数|統計|違反|罪|罰|回数|件数|運転手|免許|資格|ゲーム|アプリ|画像|作文)/.test(
      q,
    )
  )
    return
  const road = collision.test(q)
  if (road && (active || current)) return 'road-accident'
  if (active && /救急車|119|一一九|救急要請|けが|ケガ|怪我|事故|意識|反応がない|倒れてい|出血/.test(q))
    return 'emergency-119'
}
