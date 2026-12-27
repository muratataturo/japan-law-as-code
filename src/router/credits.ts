export const driverPointChoices = [
  ['加算の期間', '運転免許の違反点数がいつリセットされるか', '1年と3か月の違い'],
  ['2件の合計', '運転免許の違反2件の点数を合計して試算', '前回と今回の点数'],
  ['今の点数', '自分の免許の累積点数を調べる方法', '証明書の選び方'],
  ['過去の違反', '自分の違反歴を調べる方法', '過去1・3・5年'],
  ['届いたはがき', '累積点数通知書が届いたときの対応', 'ほかの通知との区別'],
] as const
// Once the user chooses a purpose, the old ambiguous wording must not
// silently select another purpose from the menu.
export function creditText(text: string) {
  const q = text.slice(0, 480).normalize('NFKC').toLowerCase().replace(/\s/g, '')
  return driverPointChoices.find(([, intent]) => q.startsWith(intent + 'について、'))?.[1] ?? q
}
export const creditIds = new Set(['pointcarry', 'pointdoc', 'pointnotice'])

const foreign =
  /アメリカ|イギリス|オーストラリア|フランス|ドイツ|中国(?:で|の交通|の運転|の免許)|韓国|海外|外国(?:で|の)|国際免許|国外|米国|ハワイ|カナダ|シンガポール|台湾|日本以外|ニューヨーク|カリフォルニア/
const unrelated =
  /人事評価|勤務評価|成績評価|運送事業者|運送会社の違反点|行政処分の違反点|累積ポイント|会員|ユーザー|違反ポイント|免許の試験|試験の点|練習問題|違反の英語|クレジット|クーポン|ポイ活|電子マネー|アカウント|フリマ|ショッピング|ショッ?プ|ゲーム|リーグ|カードのポイント|野球|サッカー|免許試験|仮免試験|学科試験|模擬試験|技能試験|技能検定|卒業検定|成績|テストの点|採点|医療点数|診療報酬|レセプト|介護報酬|保険点数|業者の処分|建設業|運行管理者試験|教員免許|看護師免許|医師免許|宅建|船舶|航空|鉄道|英訳|英語で|翻訳|読み方|書き方|偽造/
const vehicle =
  /累積[0-9一二三四五六七八九十]+点(?:なら|で|の)?通知|点数(?:の|を知らせる)?(?:はがき|葉書|ハガキ)|行政処分の前歴|違反で点数|免許|交通違反|前(?:回|の違反).{0,12}(?:違反|点)|違反(?:点|歴|の点|の履歴|の記録|した点)|無違反|無事故|速度超過|スピード違反|速度違反|信号無視|信号違反|一時不停止|一時停止違反|駐車違反|駐禁|青切符|赤切符|青キップ|反則金|累積点|運転記録|無違反証明|免停|点数通知|運転(?:の|違反|中)|原付|普通車|自動車|車の違反/
const score =
  /点数|減点|持ち点|持点|違反点|免許の点|免許証の点|累積点|[0-9一二三四五六七八九十何]点(?!検|火|滅|灯|セット)/
const record =
  /(?:点数|違反点).{0,18}(?:履歴|違反歴)(?:も|は|を|と)|違反(?:の)?(?:歴|履歴|記録)|違反(?:や|と|・)事故(?:の)?(?:歴|履歴|記録)|事故歴|行政処分(?:の)?(?:記録|履歴|歴)|過去の違反|運転記録|過去[1-5一三五]年(?:間|分)?の違反/
const letter =
  /累積(?:点数)?[0-9一二三四五六七八九十]+点.{0,5}(?:で|なら)?通知(?:書|される|ハガキ|はがき)|点数の累積通知書|(?:累積|違反|交通違反|免許(?:証)?の)?点数(?:の|を知らせる|の通知の|の通知|についての|の?お知らせの|が書かれた)?(?:通知(?:書|はがき)?|ハガキ|葉書|はがき)|(?:通知書|ハガキ|はがき|葉書)(?:のタイトルは|に|は|で)?(?:累積点数|違反点数)|前歴.{0,12}(?:何点|点数|[1-9一二三四五六]点).{0,6}通知/
const returned =
  /(?:免許(?:証)?|運転免許)(?:は|を)?(?:すでに|既に|自主)?返納(?:した|済|しました|して|後)|自主返納後|返納済/
const lookup =
  /調べ|しらべ|確かめ|確認|知りたい|見る方法|見たい|照会|証明|記録を取|どう(?:やって|したら|すれば).{0,8}(?:分か|わか)|どこで(?:分か|わか|見)/
const current =
  /累積点数が[0-9]+点か(?:どうか)?(?:調べ|確認)|累積点数(?:って|は|が)?どこで(?:わか|分か)|(?:違反)?点数の(?:累積|計算)(?:と|や|とその)(?:確認方法|調べ方)|累積点数等?証明書|(?:今(?!日|回)|いま|現在)(?:の|は|自分の)?(?:免許(?:証)?の)?(?:何点(?!で免停|で停止|なら)|(?:違反|累積)?点数)|(?:違反点数|免許(?:証)?(?:の)?点数|累積点数)(?:は|が|って)?(?:今|いま|現在)?何点(?:か|です|残|ある|なの|[?。]|$)|(?:私|僕|自分|わたし)の(?:免許(?:証)?の)?(?:累積|違反)?点数(?:を|が|は)?(?:教え|知り|見|[?。]|$)|(?:違反|免許の|累積)?点数(?:の|が|を|の履歴を|って|は|も)?(?:どこで|調べ|しらべ|確認|照会|確かめ|証明)|点数(?:と|や|・)(?:違反履歴|違反歴|過去の違反|運転記録)|(?:違反歴|違反履歴|運転記録)(?:と|や|・)(?:累積)?点数|(?:今|いま|現在)の自分(?:は|が)何点/
const clear = /無事故[・、]?無違反(?:期間|の期間|証明書)/
const form = /(?:累積点数等?|無事故[・、]?無違反|運転記録)証明書/
const unlike =
  /免停(?:まで|になる|になるまで)|あと何点で|次の違反(?:まで|が|は)|何点で免停|今回で何点|違反したら|何点(?:ですか|です|な)ら|手数料だけ/
function requestable(q: string) {
  return vehicle.test(q) && !foreign.test(q) && !unrelated.test(q)
}
function docMentions(q: string) {
  const explicit = form.exec(q)?.[0]
  const notes = record.exec(q)?.[0]
  const search = lookup.test(q)
  const previous = notes && (search || (notes === '運転記録' && /運転記録証明書/.test(q))) ? notes : undefined
  const proof = clear.exec(q)?.[0]
  const clean = proof && (search || proof.endsWith('証明書')) ? proof : undefined
  const nonpersonal =
    /(?:(?:青|赤)(?:切符|きっぷ|キップ)|指定場所一時不停止|停止違反|スピード違反|速度違反|駐車違反|踏切違反|信号違反|通行帯違反|通行区分違反|信号無視|不停止|速度超過|一時停止|歩行者妨害|ながらスマホ(?:運転)?|携帯電話使用等(?:\((?:保持|交通の危険)\))?)(?:したら|の|での|した|した時の|した場合の|で)?(?:違反|基礎)?点数(?:を|の|は|が|って)?(?:調べ|しらべ|確認|何点)/.test(
      q,
    ) && !/今の|いまの|現在|累積点数|違反歴|自分の(?:免許|点数)|点数等証明書/.test(q)
  const now = nonpersonal ? undefined : current.exec(q)?.[0]
  const asksNow =
    now &&
    (/累積点数等?証明書/.test(q) ||
      (!unlike.test(q) &&
        (!letter.test(q) || search) &&
        (search || /何点|調べ|しらべ|照会|[?。]$|教え/.test(q)) &&
        !/(?:点数|履歴)の(?:消え|リセット)|何点で(?:免停|免許停止)/.test(q)))
      ? now
      : undefined
  const trigger = explicit ?? previous ?? clean ?? asksNow
  if (!trigger) return undefined
  const purpose = returned.test(q)
    ? 'returned'
    : clean
      ? asksNow || previous
        ? undefined
        : 'clear'
      : previous
        ? asksNow
          ? 'both'
          : 'history'
        : 'current'
  return { trigger, purpose }
}
export function recordPurpose(q: string) {
  return docMentions(q)?.purpose
}

const pair = /(?:前回|前の違反|[1一]回目).{0,24}[1-9一二三四五六七八九]点.{0,32}(?:今回|次の違反|[2二]回目)/
const calculation =
  /(?:違反)?[2二]件の点数を合計|(?:合計|合算)(?:点数)?を?(?:試算|計算)|点数の累積|(?:点数|減点|違反点)(?:の|は|を|って|が|をどう|はどう)?(?:足し算|計算|合算|累積|加算|仕組み|加点|減点)|違反点数制度|点数制度|(?:累積|累計)(?:点数|点)?(?:の|は|で)?(?:仕組み|ルール|原則|計算|試算|合計|期間|対象期間|どうなる|何点|いくつ)|持ち?点(?:は|って|制|制度)|違反(?:を|が)?.{0,6}(?:合算|合計|足し算)(?:する|の点数|で何点)|(?:違反|点数).{0,8}合計何点/
const expiry =
  /加算されな|合算されな|リセット|クリア(?:され|する|に)|チャラ|消滅|消え|きえる|消され|何年(?:間|たつ|経|以内|で|前|残|有効|分)|何か月|何ヶ月|計算期間|なくなる|無くなる|残る期間|残りますか|戻る|戻りま|回復|点数計算の優遇|(?:0|ゼロ)に(?:なる|なり|戻)|(?:累積|累計)され(?:な|る|ます)|いつ消|いつ(?:なく|戻|ゼロ|0)/
const duration =
  /(?:点数|減点|違反点|[0-9一二三四五六七八九十]点)(?:って|は|が|の記録は|の|の累積は|を)?(?:いつまで|有効期限|期限|いつから|どのくらい|どれくらい|何年)|いつまで(?:点数|減点|違反点)/
const differentDeadline =
  /納付|支払|反則金の期限|違反金の期限|払う|納め|免停期間|講習期限|免許更新|有効期限が切れ|更新期限|ゴールド|保険等級|税金の計算|確定申告|給付|給料|給与/
export function withoutCreditDays(q: string) {
  return q.replace(
    /(?:違反|累積|免許の)?(?:点数|減点|違反点)(?:の|が|は|って|の累積)?(?:有効期限|期限|いつまで|何日間)/g,
    '',
  )
}
function carryTrigger(q: string) {
  const quick =
    /(?:運転)?免許(?:証)?(?:の)?(?:点数の)?[3三][かヶカケ箇]月(?:ルール|の特例)|違反点数の[3三][かヶカケ箇]月ルール/.exec(
      q,
    )
  if (quick) return quick[0]
  const body = q
    .replace(/(?:累積点数等?|運転記録|無事故[・、]?無違反)証明書/g, '')
    .replace(/(?:累積)?点数(?:の累積|の)?通知書/g, '')
  if (
    !score.test(body) ||
    /点数を(?:消す方法|消したい|消して|消去)|保険(?:会社|の等級|の割引)|時効の援用|(?:累積|リセット|いつ消えるか)(?:は|が)?(?:不要|知りたくない|聞いていな)/.test(
      body,
    )
  )
    return
  if (
    /自転車|歩行者用信号|キックボード|特定小型/.test(body) &&
    !/普通車|車の免許|自動車|原付バイク/.test(body)
  )
    return
  const strict = duration.exec(body) ?? pair.exec(body) ?? calculation.exec(body)
  if (strict) return strict[0]
  // A deadline may belong to a fine, a driving licence or a tax return.
  // Allow a separate follow-up "いつ消える？" but never carry over "いつまで？" alone.
  for (const clause of body.split(/[?。!、,\n]|それと|ついでに/)) {
    if (
      differentDeadline.test(clause) &&
      !/(?:点数|違反点|減点|[0-9一二三四五六七八九十]点)(?:は|が|って)?(?:いつ)?(?:消|リセット|0に|ゼロに|何年で)/.test(
        clause,
      )
    )
      continue
    const issue = expiry.exec(clause)?.[0]
    if (
      issue &&
      (score.test(clause) ||
        /無事故|無違反|(?:累積|加算|合算)されな|(?:前回|その後).{0,10}(?:か月|ヶ月|年)/.test(clause) ||
        /^(?:あと|それは|それが)?(?:(?:[0-9一二三四五六七八九十]{1,2}(?:年|[かヶカケ箇]月)(?:で|後に|経過で)?)?(?:リセット|消え)|いつ消|いつリセット|いつなく|何年で消|消える時期)/.test(
          clause,
        ))
    )
      return issue
  }
}
export function creditRequests(text: string) {
  const q = creditText(text),
    out = new Map<string, string>()
  if (!requestable(q)) return out
  const notice = letter.exec(q)?.[0]
  if (notice && !/通知(?:書)?(?:は|のことは|については)?(?:要らな|いらな|不要|聞いてな)/.test(q))
    out.set('pointnotice', notice)
  const doc = docMentions(q)
  if (doc) out.set('pointdoc', doc.trigger)
  const issue = carryTrigger(q)
  if (issue) out.set('pointcarry', issue)
  else if (!out.size) {
    const ask =
      /(?:免許(?:証)?の(?:違反|累積)?点数|違反点数)(?:について|についても|のことも)(?:聞きたい|知りたい|教えて|[。?]|$)/.exec(
        q,
      )
    if (ask) out.set('pointcarry', ask[0])
  }
  return out
}

// When the point balance goes away it is not the licence document that is lost.
// Treat giving up a licence in the past separately from asking whether one may.
export function creditContext(text: string, requested: Map<string, string>) {
  const omit = new Set<string>()
  if (!requested.size) return omit
  const q = creditText(text)
  if (
    requested.has('pointcarry') &&
    /(?:点数|違反点|減点).{0,16}なくな/.test(q) &&
    !/紛失|盗[難ま]|再交付|再発行|失くし|無くし|なくし|落とし|破損|汚損|免許(?:証)?(?:が|を)?なくな/.test(q)
  )
    omit.add('licreissue')
  if (
    requested.has('pointdoc') &&
    returned.test(q) &&
    !/いつ返納|返納(?:でき|するには|方法|と|の方法|の条件)|自主返納の手続/.test(q)
  )
    omit.add('licquit')
  if (
    requested.has('pointcarry') &&
    /失効していた|失効していました|免停中だった/.test(q) &&
    !/まだ有効|いつまで運転|運転でき|再取得|期限切れでも|更新の|更新は|運転しても/.test(q)
  )
    omit.add('renewexpire')
  return omit
}
