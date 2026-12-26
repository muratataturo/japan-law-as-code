// Name the thing being changed first: a licence, the document used to
// carry it, the link to Mynaportal, or the data on the card.
const differentService =
  /ふるさと納税|ワンストップ特例|車検|自動車保有関係|不動産登記|引越しワンストップ|在留カード|パスポート|保険証|銀行|銀行口座|証券口座|小型船舶|教員免許|宅建|無線免許|国際運転免許|国外運転免許|外国免許|外国の(?:運転)?免許|海外で取得した免許|国際免許|経歴証明書の住所/
export const negativeMyna = (q: string) =>
  differentService.test(q) &&
  !/(?:マイナポータル(?:で|から)(?:マイナ|運転)?免許(?:証)?の本籍変更)|運転免許(?:証)?の(?:住所変更|記載事項|本籍変更|更新手続)/.test(
    q,
  )
const combined =
  /マイナ免許証|(?:マイナンバー|個人番号)カード.{0,13}(?:運転)?免許|運転免許(?:証)?.{0,15}(?:マイナンバー|個人番号)カード|免許(?:の)?情報/
const directVia = /経由(?:申請|更新)|(?:住所地以外|他県|県外)で(?:の)?(?:免許(?:証)?の?)?更新/
const credentials = /署名用|利用者証明用|電子証明書/
const outcome = /再発行|再交付|紛失|なくし|盗難|失くし|失った/
const found = /見つか|みつか|発見|見付か|出てき|戻ってき/
const detail = /どの|時間|いつ|何分|何日|即日|反映|有効期間|タイムラグ|何時|どれくらい/
const userAddress =
  /住所変更(?:の)?ワンストップ|(?:住所|氏名)(?:の)?ワンストップ(?:変更|サービス)|ワンストップ(?:サービス)?(?:を利用して)?(?:で|による)(?:免許|転居|住所|氏名)/
const familyOrigin =
  /本籍(?:地)?(?:\(免許情報\))?(?:の)?オンライン変更|マイナポータル(?:から|で|の).{0,7}本籍(?:地)?(?:の|を)?変更/
export const negatedLoss = (q: string) =>
  /(?:なくし|無くし|失くし|紛失し|落とし|盗まれ|破損し)(?:てい?な|てい?ません|ませんでした|ておらず|てない)|(?:再交付|再発行)(?:の)?(?:申請書|用紙).{0,5}(?:紛失|なくし|失くし)/.test(
    q,
  ) &&
  !/(?:従来の|マイナ)(?:運転)?免許証(?:は|も|を|が)(?:紛失した|失くした|無くした|落とした|破損した)/.test(q)
export const consentMismatch = (q: string) =>
  !/同意.{0,14}(?:かどう|か不明|か記憶|か覚え|か忘れ|かもしれ|か分か|か知り|してい?な|しておらず|してい?ません|撤回|取り?消|期限が|したはず|したと思|失効)|(?:住所|氏名).{0,6}(?:にも|も|に改めて)同意|その後.{0,15}(?:追加|変更した)|(?:同意済|同意したか|同意の有無).{0,6}(?:不明|曖昧|あいまい|知らな|わから)/.test(
    q,
  ) &&
  q.match(/同意/g)?.length === 1 &&
  /(?:住所|氏名)(?:の)?(?:み|だけ)(?:を|の)?(?:提供することに|の?提供に)?同意|(?:住所|氏名)(?:だけ|のみ)に同意/.test(
    q,
  ) &&
  ((/住所(?:のみ|だけ)/.test(q) && /氏名(?:に|の|を|が)?変更|改姓|名前が変/.test(q)) ||
    (/氏名(?:のみ|だけ)/.test(q) && /転居|引っ?越|住所(?:に|の|を|が)変更/.test(q)))
export function mynaIntent(q: string) {
  const ok = !negativeMyna(q)
  const mine = ok && combined.test(q)
  const address = ok && userAddress.test(q)
  const origin = ok && familyOrigin.test(q)
  const reflected =
    (address || origin || (mine && /ワンストップ/.test(q))) &&
    /反映|更新され|変更.{0,12}(?:までの時間|どのくらい時間)|いつ変わる/.test(q) &&
    detail.test(q)
  const optional =
    address &&
    /必ず|利用義務|必須|強制|利用.{0,6}(?:しなければ|しないとだめ|必須)|断れる|利用しないこと/.test(q) &&
    !/届出|別に届け|必要書類|必要なもの/.test(q)
  const wait =
    address &&
    /署名用|電子証明書/.test(q) &&
    /当日|直後|同日|発行してすぐ|発行.{0,14}(?:何分|何時間|いつから|経過)/.test(q)
  const manage =
    address &&
    !consentMismatch(q) &&
    /(?:同意|利用).{0,10}(?:期限|期間|延長|何年|取り?消|やめた|解除|撤回|状況|確認|変更したい)|同意(?:も|を)?追加|新たに.{0,18}同意|にも同意したい|同意の範囲/.test(
      q,
    )
  const setup =
    address &&
    /事前|利用開始|申込|申し込|登録方法|どこで|窓口|準備|始め[らる]|利用したい/.test(q) &&
    !/(?:転居|引っ?越|改姓|変更手続をした|市町村で住所|市区町村で住所|開始.{0,9}(?:行った|済ませ|した|後))/.test(
      q,
    )
  const changeRequest =
    address &&
    (consentMismatch(q) ||
      /(?:市町村|市区町村|役所|自治体).{0,18}(?:住所|氏名|変更手続)|(?:変更手続|届出).{0,10}(?:市町村|市区町村|役所|自治体)|転居|改姓|引っ?越|適用済み|手続を済ま|(?:氏名|名前|住所)(?:に|が|を)(?:変|かえ)|別途.{0,9}届|警察.{0,9}(?:届出|届け)|免許.{0,12}住所変更.{0,12}(?:必要|義務)/.test(
        q,
      ))
  const consentExpired =
    credentials.test(q) &&
    /満了|期限切れ|切れ|失効/.test(q) &&
    /住所|氏名|ワンストップ|転居/.test(q) &&
    /免許|ワンストップ/.test(q)
  const originRequest =
    origin &&
    !/どこで|どのように|変更された|照会|手順|方法だけ/.test(q) &&
    /対象|誰|だれ|使え|できますか|もう一度|市(?:町村|区町村)|毎回|その都度|再度|次回|登録され|一度|変更するたび|必要な人/.test(
      q,
    )
  const shouldCheck =
    (changeRequest || originRequest) &&
    !reflected &&
    !optional &&
    !consentExpired &&
    !wait &&
    !manage &&
    !setup
  const lost =
    mine &&
    !negatedLoss(q) &&
    /マイナ免許証|(?:マイナンバー|個人番号)カード/.test(q) &&
    outcome.test(q) &&
    !/(?:スマホ|定期券|財布の中の保険証|クレジットカード|鍵)(?:だけ|のみ)?(?:を|の)?(?:紛失|再交付|再発行|なくし)/.test(
      q,
    ) &&
    !/(?:カード|マイナンバー)を?(?:なくし|紛失|失くし).{0,16}(?:運転)?免許証(?:だけ|自体)?(?:は|なら|が)手元|(?:カード|マイナンバー)のみ(?:を)?(?:なくし|紛失|失くし)|免許証を?(?:本人確認|身分証)/.test(
      q,
    ) &&
    !/(?:従来|通常|普通|紙)(?:の)?(?:運転)?免許証(?:だけ|のみ)?(?:が|を|の)?(?:紛失|再発行|失くし|なくし|落とし|再交付|破損|汚れ|割れ)|暗証番号|更新連絡書|はがき|ハガキ|経歴証明/.test(
      q,
    )
  const recovered =
    lost && found.test(q) && !/(?:見つか|戻ってこ)(?:らない|らなか|なかった|りません)|発見できな/.test(q)
  const today =
    lost &&
    !recovered &&
    /(?:運転|乗っ|車を使).{0,7}(?:希望|したい|しなけれ|できる|できます|するには|したく|必要|していい)|(?:すぐに?|当日|即日|今日|明日).{0,11}(?:車に乗|を運転)/.test(
      q,
    )
  const via = ok && directVia.test(q) && /免許|公安委員会/.test(q)
  const papers =
    via &&
    /持参|持っていく|持ち物|持って行く|何を持|必要(?:な)?(?:もの|書類|物)|何を用意|用意するもの/.test(
      q.replace(/(?:2枚|両方)持ち/g, ''),
    )
  const viaGoal =
    via &&
    /対象|要件|条件|できま|できますか|可能|とは|に合わせ|一緒に|同時に|にあわせ|両方持|資格|2枚持ち(?:に|へ)|(?:持ち方|免許情報|保有形態|保有状況|免許証のみ|免許証だけ).{0,16}(?:変更|にしたい|記録したい|にでき|にする)|経由申請で.{0,18}(?:変更|取得)|利用できる/.test(
      q,
    ) &&
    !/(?:経由申請|経由更新).{0,12}(?:場所|窓口の|予約|料金|手数料|支払|所要時間)/.test(q)
  const add =
    mine &&
    !via &&
    /マイナ免許証(?:だけ|のみ|しか|1枚)/.test(q) &&
    /(?:紙|従来)(?:の)?(?:運転)?免許証.{0,9}(?:取得|保有|追加|交付|欲し|持て|持ちたい|欲し|つく|作れ|もらえ)|2枚持ちにしたい/.test(
      q,
    ) &&
    !/再交付|盗難|失効|紛失|なくし/.test(q)
  const switchOnly =
    !add &&
    mine &&
    /2枚|二枚|両方|保有(?:状況|形態)|持ち方/.test(q) &&
    /(?:1枚|一枚|片方|一方)(?:だけ|のみ|に|を|の)|(?:従来の|マイナ)(?:運転)?免許証(?:だけ|のみ)に|(?:従来|紙)の免許証を返納|免許情報を抹消したり|2枚持ちをやめ|マイナ免許証に一本化/.test(
      q,
    ) &&
    !/(?:免許の|免許を|免許証の)?自主返納|運転をやめ|運転を辞め|失効|取消処分|免許の取消|有効期間の満了|返納義務/.test(
      q,
    )
  const integration = mine && /一体化|一緒に(?:でき|する)|一つにする/.test(q)
  const issue =
    integration &&
    credentials.test(q) &&
    /失効|期限切|有効期間が|有効期限が|無効|切れ|満了/.test(q) &&
    !/免許(?:証)?(?:が|の)?失効/.test(q)
  const history =
    ok &&
    /マイナ経歴証明書|マイナンバーカード.{0,12}運転経歴証明/.test(q) &&
    /とは|何(?:が|を|の|です)|どんな|どのような(?:もの|情報)|記録され|記録する(?:内容|情報)|券面/.test(q) &&
    !/申請条件|もらえ|交付でき|失効後|何年|再交付|必要書類|紛失|交付を受け|交付の条件|誰が対象/.test(q)
  return {
    mine,
    add,
    manage,
    wait,
    setup,
    origin,
    address,
    reflected,
    optional,
    shouldCheck,
    consentExpired,
    lost,
    recovered,
    today,
    via,
    papers,
    viaGoal,
    switchOnly,
    issue,
    integration,
    history,
  }
}

// Preserve an independent request, even if the same paragraph mentions an
// application or document change that by itself needs no eligibility test.
export function updateMyna(q: string, found: Map<string, string>) {
  if (!/免許|ワンストップ|本籍|マイナ経歴/.test(q) || negativeMyna(q)) return found
  const m = mynaIntent(q)
  if (negatedLoss(q)) {
    found.delete('licreissue')
    found.delete('licfound')
  }
  if (m.switchOnly) {
    found.delete('licquit')
    found.delete('licerasure')
  }
  if (m.history) found.delete('licproof')
  if (m.issue || m.consentExpired) {
    if (!/免許(?:証)?(?:が|の)?(?:失効|有効期限を過ぎ)/.test(q)) found.delete('licagain')
  }
  if (
    m.recovered ||
    m.today ||
    (m.lost && (m.via || /再取得|再記録|取り戻|取り直|マイナンバーカードの再交付/.test(q))) ||
    (m.via && /保有|持ち方|2枚/.test(q))
  ) {
    found.delete('licreissue')
    if (m.recovered) found.delete('licfound')
    if (m.today)
      found.set('liccarry', q.match(/運転したい|運転しなければ|を運転|車に乗|乗りたい/)?.[0] ?? '運転')
  }
  if (m.add) {
    found.delete('licreissue')
    found.delete('licquit')
    found.delete('licerasure')
  }
  if (m.manage && !/免許の取消|免許取消|免許情報を(?:抹消|削除)|廃止|自主返納/.test(q)) {
    found.delete('licerasure')
    found.delete('licquit')
  }
  if (m.address || m.origin || m.consentExpired) {
    if (m.shouldCheck) found.set('licaddress', q.match(/本籍|住所|氏名|転居|ワンストップ/)![0])
    else found.delete('licaddress')
  }
  return found
}
