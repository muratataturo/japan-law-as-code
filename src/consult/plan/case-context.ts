// A legal term can identify the people or documents involved without
// identifying the question. Narrow the procedure only if the user did
// not also ask for the corresponding calculation, in either order.
export const adoption = /養子縁組|養子(?:に|と)(?:する|したい|なる)|養子の縁組/
export const limited =
  /限定承認|(?:相続|遺産|財産).{0,13}(?:得た|取得した|受けた|受け取った|相続した)(?:財産|遺産)?(?:の)?(?:限度|範囲)(?:で|内)/
export const wantsDispute =
  /調停|審判|協議が(?:整わ|できな|不調)|話[し]?合[い]?が(?:つか|まとまら|できな|進ま)|もめ|揉め|争い|合意できな|まとまらな/
export const estateShares = /遺産(?:の)?分割|遺産(?:を|の)分け|遺産の配分|相続(?:分|財産|の分け)/
export const parentDispute =
  /嫡出(?:否認|推定)|親子関係(?:の)?不存在|父子関係|(?:前夫|元夫|元の夫|離婚した夫)(?:の|との|と|が|を)|(?:子|こども|子供|子ども)の父(?:親)?を争/
export const disappearance = /行方(?:が)?不明|生死(?:が)?不明|失踪宣告|失踪の宣告|危難失踪/
export const supervisor =
  /(?:監督人|後見人|保佐人|補助人)(?:を|の|が)?(?:選任|選ばれ)|(?:後見|保佐|補助|監督人).{0,6}(?:家裁|家庭裁判所|審判)/
export const abandonFirst =
  /(?:相続|遺産)(?:の|を)?放棄(?:を)?(?:したい|の申述.{0,10}(?:でき|出来|可能|間に合)|(?:は|を)?(?:今から|今でも|まだ|今も)(?:でも)?(?:でき|出来|可能|間に合)|でき[るま]|出来[るま]|は?可能|の手続をしたい|しようと思|するには)/
export const afterAbandonment =
  /受理された|受理後|受理証明|取り?消[しせ]|取消|撤回|無効|証明書|放棄済|放棄したら|放棄した場合/
export const noticeMail = /(?:税|特別徴収).{0,12}(?:納税通知書|決定通知書|通知書|通知が|納付書)/
export const forestPurpose =
  /とは|について(?:教|知)|制度|目的|趣旨|仕組み|使い道|使途|何に使|どんな|どのような|何ですか|概要|なぜ|いつから|違い|異な|二重課税|違う/
export const taxMail =
  /いつ(?:ごろ|頃|から|まで|発送|送付|届|来|で|に|わか|配|郵|[?。]|$)|発送(?:日|時期|は|されま|予定)|送付(?:日|は|時期)|何月|何日|何時頃|届く予定/
export const cityNotice = /住民税|市民税|区民税|町民税|村民税|県民税|森林環境税|市県民税/
export const taxTypes =
  /所得税|法人税|相続税|贈与税|消費税|事業税|国民健康保険税|自動車税|固定資産税|都市計画税|取得税|特別徴収|軽自動車|ふるさと納税|国税|関税/
export const pensionDeduction =
  /年金(?:から|の|で).{0,14}(?:差[し]?引|引かれ|天引|特別徴収|徴収額)|(?:差[し]?引|特別徴収|天引).{0,13}年金/

type Suppress = (id: string, outside: (s: string) => boolean, request: RegExp, message?: string) => void
export function distinguishCases(contextual: Suppress) {
  contextual('minor', (s) => adoption.test(s), /契約|法律行為|購入|買物|買い物|定期購入|未成年者?取消/)
  contextual('estate', (s) => limited.test(s), /相続税|課税(?:価格|遺産)|遺産(?:にかかる|の)税/)
  contextual(
    'inheritance',
    (s) => estateShares.test(s) && wantsDispute.test(s),
    /法定相続分|相続割合|割合|取り分|何割|何分の|分け前|どう分け/,
  )
  contextual(
    'registry',
    (s) =>
      (parentDispute.test(s) && /出生(?:の)?届|出生の?届出|入籍|戸籍/.test(s)) ||
      (disappearance.test(s) && /死亡(?:の)?届|死亡の?届出/.test(s)),
    /(?:出生|死亡)(?:の)?届.{0,12}(?:まで|期限|何日|何週間)|(?:期限|いつまで|何日).{0,9}(?:出生|死亡)(?:の)?届/,
  )
  contextual(
    'appeal',
    (s) => supervisor.test(s) || /家裁|家庭裁判所|家事審判/.test(s),
    /行政不服|行政処分|行政庁|審査請求|税務署の処分/,
  )
  contextual(
    'mail-return',
    (s) =>
      /個人情報|個人データ|プライバシー|会員情報|登録情報/.test(s) &&
      /削除|消去|利用停止|退会|提供|情報漏|開示/.test(s),
    /返品|返送|商品を返[せすし]|購入の撤回|売買契約(?:を|の)?解除|クーリング[・ー]?オフ/,
  )
  contextual(
    'salary',
    (s) =>
      noticeMail.test(s) ||
      (/森林環境税|横浜みどり税|水源環境保全税/.test(s) && forestPurpose.test(s)) ||
      (pensionDeduction.test(s) && /税|控除/.test(s)),
    /年収.{0,16}(?:税金|内訳|税額|手取り|所得税|住民税|諸税|負担|いくら)|(?:給与|年俸|額面|給料).{0,18}(?:手取り|所得税|住民税を計算|税金|税負担)|(?:税金|手取り|住民税|所得税).{0,18}(?:年収|年俸|給与収入)|(?:給料|給与)の住民税|(?:給与|年収|年俸).{0,8}[\d一二三四五六七八九十百千]+(?:万|億|円)|手取り(?:は|が|を|額)/,
  )
}
