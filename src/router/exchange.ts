import type { InternationalGuide } from '../consult/international-guides.ts'
import { localIssuer } from './visitors.ts'

export const exchangeIds = new Set(['swapstay', 'swapcheck', 'swapmarks'])
const change =
  /(?:切(?:り|リ)?[替換変]|書(?:き|キ)?[換替]|切りかえ|きりかえ|交換|転換|コンバート|変更したい|に変更|にしたい)/
const domestic = /(?:日本|国内|日本国内)(?:の)?(?:普通|日本)?(?:運転)?免許(?:証)?/
const target =
  /(?:外国|海外|現地)(?:で(?:取った|とった|取得した|交付された|発給された)|の|での)?(?:現地の|普通)?(?:運転)?免許|国際(?:運転)?免許/
const direct =
  /外免(?!許)(?:の)?(?:切|書き?換|きりかえ|変換|交換)|(?:海外|外国)(?:の)?(?:運転)?免許(?:証)?(?:の|を)?(?:切[替り換]|書き?換)/
const refuse =
  /国際免許状|小型船舶|航空|漁業|操縦|医師|教員|翻訳の?仕事|美容師|在外投票|刑罰|罰則|罰金|偽造|手数料だけ|費用だけ/
const swapAsk = /(?:知識|技能|実技|筆記|学科)(?:の)?(?:確認|試験|テスト|検査)|免除|特例|対象国|特例国|州で/
const scores =
  /(?:[0-9]+|何)(?:問|点)(?!検|天)|基準点|合格ライン|合格点|何割|正解数|正答数|何点|何問|得点|採点|スコア|基準に届/
const duration =
  /滞在|通算|[0-9三](?:か|ヶ|ケ|ヵ|カ|箇)月|[0-9]+日|何か月|何日|日数|合算|発給国にいた|何ヶ月|現地にいた|取得後/
const who =
  /切(?:り?[替換])え?.{0,8}(?:条件|要件|でき|可能|資格)|仮免|暫定免許|練習免許|試験的免許|指導者|第二種|二種免許|相当する|有効期限切れ|失効した|3か月以上/
const past = /旧制度|旧基準|改正前|以前の基準|[12][0-9]{3}年(?:当時|以前)/
// When amounts and durations for a second question are in another clause,
// do not read its days or scores as a stay or driving-test result.
export function exchangeText(s: string) {
  const clauses = s.split(/[。!?;]+/)
  if (clauses.length < 2) return s
  return clauses
    .map((part) =>
      /(?:国民年金|学生納付特例|年金保険料|国民健康保険|国保料|再就職|基本手当|失業|所定給付|離職|給与|年収|副業|日額|支給残|減点制度|反則金|納税|残業|有給休暇|育児休業|確定申告|相続税|贈与税|手取り|賃金|退職)/.test(
        part,
      ) && !/(?:外免|免許|技能確認|知識確認|実技|発給国|滞在|問正解)/.test(part)
        ? ''
        : part,
    )
    .join('。')
}
// Separate the two procedures only where we have both an explicit
// driving question and a distinct request for a Japanese licence.
export function drivingAndExchange(s: string) {
  if (!change.test(s)) return
  const parts = s.split(/[。!?;]+/).filter(Boolean)
  if (parts.length < 2) return
  const other: string[] = [],
    driving: string[] = []
  for (const part of parts) {
    if (
      change.test(part) ||
      /外免切|知識確認|技能確認|実技|免除|合格|滞在(?:期間|証明)|正解|点数|[0-9]+問/.test(part)
    ) {
      other.push(part)
    } else driving.push(part)
  }
  const q = driving.join('。')
  if (!/(?:国際|現地|外国|海外)(?:の)?(?:運転)?免許/.test(q) && !localIssuer.test(q)) return
  if (
    !/日本で|日本を|日本国内で|国内で|上陸|再入国|日本国内|日本の道路/.test(q) ||
    !/使|運転(?:したい|でき|する|出来|期間|可能)|いつまで|携帯|上陸|乗れ|走れ/.test(q)
  )
    return
  return { driving: q, other: other.join('。') }
}
export function exchangeRequest(input: string) {
  const q = exchangeText(input)
  if (!q || q.length > 420 || !change.test(q) || refuse.test(q) || past.test(q)) return
  const named = localIssuer.test(q)
  if (
    !direct.test(q) &&
    !(
      domestic.test(q) &&
      (target.test(q) || named || /(?:[ァ-ヶ]+州|[ァ-ヶ]+国)(?:の)?(?:運転)?免許/.test(q))
    )
  )
    return
  if (
    /(?:日本|国内)(?:の)?(?:運転)?免許(?:証)?(?:から|を)(?:外国|海外|国外|国際|現地|[ァ-ヶ]{2,})|(?:マイナ免許|マイナンバーカード)(?:証)?(?:へ|に)(?:の)?切|切り替えず|切替ではな/.test(
      q,
    )
  )
    return
  const rules = new Map<string, string>(),
    guides = new Set<InternationalGuide>()
  const answer = { rules, guides }
  if (/予約はいつ取れ|当日の空き|最短の予約|満点の問題|問題集|過去問/.test(q)) return answer
  const evidence =
    /(?:証明(?:書|方法|するには|したい|する方法|する書類|できな)|自動(?:化|式)ゲート|スタンプ|出入国(?:記録|印)|旅券|パスポート|経歴証明)/.test(
      q,
    )
  const address =
    /住民票|住民登録|住所(?:確認|[・、と])|滞在先|ホテル|短期滞在|旅行者|観光客|一時帰国|国外転出|在留カード/.test(
      q,
    )
  const booked = /予約|どこで(?:申請|手続|でき)|申請先|受付窓口|どこに(?:申請|行)|どこの窓口/.test(q)
  const after =
    /再受験|再申請|再挑戦|受け直|再度|やり直し|もう一度|不合格.{0,10}(?:後|なったら)|落ち(?:たら|て|た場合)/.test(
      q,
    )
  const details =
    /試験の内容|確認の内容|実施項目|二択|二者択一|マルバツ|選択式|〇×|○×|制限時間|試験時間|何分|旧制度|変わった|変更された|難易度/.test(
      q,
    )
  const points = details ? undefined : scores.exec(q)
  const tested = details ? undefined : swapAsk.exec(q)
  const needs =
    /(?:どこ|どの|何国|どんな).{0,6}(?:免除|特例)|免除|特例国|必要なの|確認は必要|実技はいる|確認の有無|対象の州/.test(
      q,
    )
  const idp = /国際(?:運転)?免許|[附付]属書/.test(q)
  const timing = duration.exec(q.replace(/(?:所定(?:給付)?(?:日数)?|支給残日数|残り)(?:は|が)?[0-9]+日/g, ''))
  const permit = who.exec(q)
  const docs = /書類|必要なもの|何がいる|提出物|何を用意|持ち物|持参するもの|何が必要|必要な物/.test(q)
  const photo = /写真|サイズ/.test(q)
  const translation = /訳文|翻訳|日本語訳|和訳|JAF|ジップラス/i.test(q)
  if (address) guides.add('swap-address')
  if (evidence) guides.add('swap-proof')
  if (translation) guides.add('swap-translation')
  if (photo) guides.add('swap-photo')
  if (docs && (!guides.size || /必要書類|持ち物|書類と/.test(q))) guides.add('swap-docs')
  if (booked) guides.add('swap-local')
  if (after) guides.add('swap-retry')
  if (idp) guides.add('swap-idp')
  if (details) guides.add('swap-steps')
  const explicitCount = /(?:通算|合計|[0-9]{1,5}日(?!付)|足り|合算|何か月|何ヶ月|何日|日数)/.test(q)
  if (
    (permit &&
      (!idp || /切替の条件/.test(q)) &&
      !address &&
      !evidence &&
      (!tested || /暫定免許|練習免許|仮免許|車種|第二種|失効した/.test(q))) ||
    /免許と滞在|滞在(?:期間)?の条件|切替(?:え)?の資格/.test(q) ||
    (timing && (explicitCount || (!evidence && !address && !docs && !photo && !booked && !after)))
  )
    rules.set('swapstay', timing?.[0] ?? permit?.[0] ?? '切替の資格')
  if (points && !after) rules.set('swapmarks', points[0])
  if (
    (tested || needs) &&
    !details &&
    (!points || /免除|確認の有無/.test(q)) &&
    !after &&
    !/流れ|試験の内容|確認の内容|試験とは|受け方|どんな試験|何をする|違いは/.test(q)
  )
    rules.set('swapcheck', tested?.[0] ?? '免除')
  if (
    !points &&
    !rules.has('swapcheck') &&
    !after &&
    /試験|流れ|テスト|知識確認|実技確認|技能確認|試験と確認/.test(q)
  )
    guides.add('swap-steps')
  if (
    !rules.size &&
    !guides.size &&
    !/費用|料金|手数料|いくら|紛失|再発行|予約日|違反|免停|初心者|初心運転者|何歳|罰|拒否|有効期限は|何日かか|所要時間|講習|再交付|申請期限|いつまで/.test(
      q,
    )
  )
    guides.add('swap-start')
  return answer
}
