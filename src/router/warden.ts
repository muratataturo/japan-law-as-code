// Keep the individual, issuer and contracted body separate. "講習" or
// "資格者証" without the subject could be a different regulated occupation.
export const wardenIds = new Set([
  'wardencard',
  'wardencareer',
  'wardendoc',
  'wardenwork',
  'wardencorp',
  'wardencourse',
])
export type WardenGuide =
  | 'warden-start'
  | 'warden-class'
  | 'warden-public'
  | 'warden-oversight'
  | 'warden-commission'
  | 'warden-application'
  | 'warden-photo'
const role =
  /駐車監視員|駐禁監視員|駐車監視(?:員)?資格者|放置車両確認機関|放置車両の?確認(?:等)?(?:に関する)?(?:の)?(?:事務|業務|法人|登録|委託|受託|管理|監督)|放置車両の?確認(?:等)?.{0,12}委託を受け/
const deny =
  /(?:駐車監視員|放置車両確認機関)(?:の(?:資格|仕事|話|こと))?(?:ではな|じゃな|ではありま)|(?:免許停止|免停|自転車運転者|免許の更新|安全衛生|高齢者)(?:の|時)?講習|ちがう講習|受講を命じ|英訳|英語で|翻訳|求人|時給|給与明細|給料|年収だけ|なりすまし|海外の|アメリカの|罰金はいくら|損害賠償|処罰|採用試験|過去問|合格率|空席|募集人数|落とす方法|受験地|(?:試験|考査).{0,5}(?:いつ|日程|開催日|会場)|合格点|合否|落ちた|合格発表|過去の試験|再試験|民間駐車場の|旧法|改正前|(?:紛失|再交付|なく|無く|盗難|亡失|記載変更|落と)(?:し|して)?(?:て)?(?:い?ない|いません|ません|ではな)(?!.*(?:代わり|別の))/
const profile =
  /資格者?証|資格の|身分証|資格者講習|講習|認定書|修了証|認定申請|修了考査|受講|認定審査|駐車監視員の?認定|駐車監視員の?受講/
const doc =
  /再(?:交付|発行)|書(?:き?換|替)|書きかえ|書換え?|記載(?:事|内)|名前|名[前義]変更|氏名|改姓|名字|本籍|住所(?:を|が|の)?(?:変|かわ)|引[っ越]|転居|(?:亡|滅|遺|紛)失|盗難|盗まれ|落とし|落した|(?:無|な)くし|なくな|無くな|紛しつ|見当たら|破損|汚損/
const authority =
  /放置車両確認機関|放置車両の?確認(?:等)?の?登録|(?:法人|会社|受託者).{0,16}(?:欠格|登録|委託|受託|更新|申請|事務所|入札)|(?:法人|業者)登録|確認(?:事務|業務).{0,16}(?:受託|委託|登録|請け負)|委託.{0,12}受け|受託(?:する|したい|でき)|入札/
const appointment =
  /選任|記章|徽章|制服以外(?:の|で)?(?:表示|方法)|制服|腕章|バッ[ジヂ]|着用|資格者?証.{0,7}(?:携帯|提示|持ち歩|見せ|不携帯)|携帯(?:の)?義務|(?:標章|ステッカー).{0,10}(?:取り?付け|貼[っるれ])(?:る|てもいい|てよい|られる|ていい)|巡回.{0,6}(?:条件|要件)|現場での条件|放置車両の確認を行うとき/
const career =
  /同等(?:以上)?の?経歴|職歴|経験|監督歴|取締り?事務|取締り?歴|経歴|管理的|監督的|認定.{0,6}(?:審査|条件|基準|経路|何年|申請|要件)|技(?:能|術).{0,5}認定|確認事務.{0,5}(?:監督|管理)|(?:講習|受講).{0,8}(?:省|代|不要|免除|受けず|なし|以外)/
const training = /講習|受講|修了考査/
const entry =
  /申込書|申込み?用紙|講習.{0,14}(?:記載|貼|写真|書類)|受講.{0,12}(?:写真|記載|書類)|申(?:し)?込む書類/
const issuance =
  /(?:資格(?:者?証)?|監視員).{0,8}[0-9一二三四五六七八九十]+[歳才](?:で|から|だと|なら|ですが|でも)?.{0,6}(?:交付|取得|取れ|発行|もら)|資格(?:者?証)?(?:の|が|は|を|に)?(?:交付|取得|取[りるれ]|もら|貰|要件|条件|交付要件|得[るた]|発行|申請|返納)|新規交付|(?:交付|取得).{0,6}(?:年齢|条件|要件|欠格|資格)|欠格|講習.{0,8}修了し.{0,12}資格者?証|資格者?証.{0,9}(?:何歳|年齢|再取得)/
const papers = /必要書類|添付|診断書|写真|持ち物|住民票|何を用意|申請先|持って[い行]く/
const classes =
  /受講したい|受講でき|受けたい|受けられ|申し込|申込|県外|他(?:都道府)?県|他の都道府県|何時間|時間数|考査|難易度|テスト|試験|日程|公示|内容|いつ|何問|年齢|何歳|年に何回|講習とは/
const presentation = /(?:資格者?証|身分証).{0,7}(?:見せ|提示)|(?:提示|見せ).{0,7}(?:資格者?証|義務)|提示義務/
const official =
  /公務員|みなし公務|公務に従事|守秘義務|秘密を|漏らし|警察官なの|警察官です|業務内容|何をする人/
const start =
  /なる(?:に|ため)|なりたい|なる方法|年齢制限|年齢の上限|定年|何歳(?:から|まで)|どうすればな|認定とは|どうしたらな|働くには|駐車監視員とは|なるのに|なれますか|なるのは/
const receipt = /納付書|納付通知|弁明|反則金|放置違反金|違反切符|青切符/
const normalize = (text: string) => text.normalize('NFKC').replace(/\s/g, '')
export function wardenContext(q: string) {
  return role.test(q) && !deny.test(q)
}
function read(text: string) {
  const q = normalize(text)
  const rules = new Map<string, string>(),
    guides = new Map<WardenGuide, number>()
  if (!wardenContext(q)) return { rules, guides }
  const guide = (key: WardenGuide, re: RegExp) => guides.set(key, Math.max(0, q.search(re)))
  function take(id: string, re: RegExp) {
    const hit = q.match(re)
    if (hit) rules.set(id, hit[0])
  }
  const changing =
    doc.test(q) &&
    profile.test(q) &&
    !/(?:運転|マイナ)免許(?:証)?.{0,6}(?:紛失|変更|再交付)|納付書.{0,6}(?:亡失|紛失|再交付)|受講申込書.{0,6}記載|講習申込書.{0,6}記載|講習申込.{0,6}記載/.test(
      q,
    )
  const service = authority.test(q)
  const oversight =
    /(?:登録|認定).{0,16}(?:取り?消|取消|取り消し|取りけし)|改善命令|適合命令|措置命令|報告(?:の義務|命令|義務)|立ち?入り?検査|検査(?:を)?拒否/
  if (
    (service || /放置車両の?確認(?:等)?(?:の)?事務/.test(q)) &&
    oversight.test(q) &&
    !/取消.{0,6}(?:から|後に|再登録)|再申請|再登録/.test(q)
  )
    guide('warden-oversight', oversight)
  const fees = /費用|手数料|いくらかか|いくら掛か/.test(q)
  if (fees && !service && /なる|なりた|資格者?証|講習/.test(q) && !/認定書|修了証|書換|書き換|減免/.test(q))
    guide('warden-start', /費用|手数料|いくら/)
  if (presentation.test(q)) guide('warden-public', presentation)
  const site =
    (!presentation.test(q) || /選任|記章|携帯|制服/.test(q)) &&
    appointment.test(q) &&
    (!receipt.test(q) || /選任|記章|制服|携帯|バッジ/.test(q))
  const documents = papers.test(q) && !entry.test(q)
  if (
    /駐(?:車|禁)監視員の?(?:申込|申し込)|駐車監視員の?写真/.test(q) &&
    !training.test(q) &&
    !profile.test(q) &&
    !changing
  )
    guide('warden-start', role)
  if (changing) {
    take('wardendoc', doc)
    if (/写真|枚数|何枚/.test(q) && !/認定書|修了証/.test(q)) guide('warden-photo', /写真|枚数|何枚/)
  }
  const discrepant = /資格者?証.{0,12}(?:写真|枚数).{0,12}(?:1枚|2枚|違|食い違|異な)/.test(q)
  if (discrepant) guide('warden-photo', /写真|枚数/)
  if (official.test(q)) guide('warden-public', official)
  if (site && !/標章を貼った|標章を貼られ|勝手に|剥が|はが|取り消|取消し|効力|無効/.test(q))
    take('wardenwork', appointment)
  if (service && !guides.has('warden-oversight')) {
    if (/登録|有効期間|更新|法人格|要件|機材|役員|事務所|欠格/.test(q)) take('wardencorp', authority)
    else if (!site && !official.test(q)) guide('warden-commission', authority)
  }
  if (!changing || /認定(?:審査|の経歴)|交付条件|受講申込書|新規交付/.test(q)) {
    if (training.test(q) && entry.test(q)) take('wardencourse', entry)
    else if (
      training.test(q) &&
      classes.test(q) &&
      !/(?:講習|受講).{0,8}(?:省|代|不要|免除|受けず|なし)|講習.{0,10}修了した/.test(q)
    )
      guide('warden-class', training)
    if (!service && career.test(q)) take('wardencareer', career)
    if (!service && !discrepant && documents && /資格者?証|交付申請/.test(q) && !rules.has('wardencourse'))
      guide('warden-application', papers)
    if (
      !service &&
      issuance.test(q) &&
      (!fees || /条件|欠格|要件/.test(q)) &&
      (!documents || /交付条件|欠格|要件/.test(q)) &&
      (!site || /交付条件|取得条件|欠格|交付要件/.test(q)) &&
      (!rules.has('wardencareer') || /交付条件|資格者証の要件|資格者?証の?(?:交付|取得)(?:と|も|、)/.test(q))
    )
      take('wardencard', issuance)
    if (!rules.size && !guides.size && !receipt.test(q)) {
      if (/資格者?証.{0,8}(?:県外|他の都道府県|他県).{0,8}申請/.test(q))
        guide('warden-class', /県外|他の都道府県|他県/)
      else if (start.test(q) || /^駐(?:車|禁)監視員[。?]*$/.test(q)) guide('warden-start', start)
      else if (training.test(q)) guide('warden-class', training)
      else if (/資格者?証(?:について|とは|が欲し|を希望|を取り)/.test(q)) guide('warden-application', profile)
    }
  }
  return { rules, guides }
}
export function wardenRequests(q: string) {
  return read(q).rules
}
export function wardenGuideRequests(q: string) {
  return [...read(q).guides.entries()].sort((a, b) => a[1] - b[1]).map(([k]) => k)
}
