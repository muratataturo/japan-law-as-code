import { abandonFirst, afterAbandonment } from './case-context.ts'

// A tax amount, a filing period and the subject of paperwork can share
// all their nouns. Require a time question about the specific procedure.
const time =
  /いつ(?:から|まで|頃|ごろ|[?。]|$)|期限|期日|何(?:日|年|月|か月|カ月|ヶ月|箇月)|[0-9一二三四五六七八九十]+(?:日|か月|カ月|ヶ月|年)(?:以内|間|まで)|間に合|申告期間|届出期間|時効|熟慮期間|期間の伸長|何日前/
const paperwork =
  /申告書の|書き方|手続き?方法|申請方法|提出先|届出先|どこ(?:で|へ|に)|窓口|代理人|代理で|委任状|本人確認|郵送|インターネット|オンライン|マイナ(?:ンバー|ポータル)|引越しワンストップ|添付|必要な?(?:書類|もの|物)|持ち物|書類|費用|手数料|罰則|過料|罰金|ダウンロード|電子申請|休日開庁|予約|受付時間|何時まで|発行|窓口混雑|マイページ|証明書|印鑑|委任|書式|手順|申請の仕方/
const documentsNotice =
  '期限の目安を扱います。必要書類・提出方法・窓口や個別の受理の可否は届出先に確認してください。'
const conditions =
  /要件|必要(?:性|でしょうか|ですか|か|な人|になる|となる)|しなければならない(?:です)?か|対象(?:者|ですか|になる|となる)|適用(?:を受け|要件|条件|でき)|控除を受け|しないとどう|不要|ができるか|できますか|できませんか/
const inheritanceStart =
  /(?:[父母親夫妻兄弟姉妹]|家族|身内|配偶者|被相続人)(?:が|の|を)?(?:先月|先週|先日|今日|昨日|昨年|(?:令和|平成)?[\d年月日./\-一二三四五六七八九十元]+)?(?:に)?(?:亡くな|死去|死亡|他界|急逝|死ん)|親を亡くし|相続が(?:発生|開始)|身内に不幸/
const follow =
  /何を.{0,10}いつ|いつまでに何を|何から(?:手続|すれば)|必要な(?:届出|手続)|やること|すべきこと|手続き?(?:の|と|は)?(?:期限|一覧|スケジュール|いつまで)|各(?:種)?手続|どんな手続|どの手続|まとめて.{0,6}期限/
const successionWords =
  /(?:相続|遺産|遺留分|贈与|他界|死亡|死去|亡くな|故人|登記|準確定|不動産|転出|転入|転居|引っ?越|引っ?こし|世帯|住所変更|身内に不幸|亡くし|死んだ)/
const timeMatters = /準確定|放棄|遺留分|登記|相続税|贈与税|転居届|転入届|転出届|世帯.{0,2}変更届/
const assetAmounts =
  /額(?:は|の|と|も|が|や|を)|総額|いくら|何円|何万円|税率|試算|税金の計算|税の計算|税額|課税遺産総額/
const filingException =
  /延納|物納|期限後申告|猶予|更正の請求|特例の(?:期限|期間)|還付期限|取得費加算|税務調査|修正申告|申告書.*(?:保管|保存)|贈与者の死亡|精算課税選択届出/
const timelineNotice =
  '死亡届を出す人、相続人、所得税や相続税の申告が必要な人、不動産を取得した人では条件が違います。該当する手続きだけを選び、知った日をそれぞれ確認してください。ここでは主な期限を扱います。'
export function successionTopics(
  s: string,
  topics: Map<string, string>,
  notices: string[],
  withheld: string[],
) {
  if (!successionWords.test(s)) return
  const drop = (...ids: string[]) => {
    for (const id of ids) if (topics.delete(id) && !withheld.includes(id)) withheld.push(id)
  }
  const add = (id: string, trigger: string) => {
    if (!topics.has(id) || !s.includes(topics.get(id)!)) topics.set(id, trigger)
  }
  const note = (text: string) => {
    if (!notices.includes(text)) notices.push(text)
  }
  const timeQuestion = time.test(s)
  const forms = paperwork.test(s.replace(/葬[式儀祭]費用/g, '葬式'))
  const death = inheritanceStart.exec(s) ?? /相続(?:の|に伴う)手続/.exec(s)
  const general =
    death &&
    follow.test(s) &&
    !timeMatters.test(s) &&
    !forms &&
    !/年金|保険|勤務先|銀行|口座|証券|株式|賃貸|携帯|借金|自動車|車の/.test(s)
  if (general) {
    for (const id of ['registry', 'renounce', 'lastreturn', 'estatefile', 'landheir']) add(id, death[0])
    note(timelineNotice)
  }
  const registerTime = /(?:期限|義務化|何年|いつまで|いつから|何日|時効|間に合)/.test(s)
  const specificTime =
    /(?:期限|何年|何日|いつまで|いつから|いつ頃|いつ払|時効|何か月|何ヶ月|熟慮期間|申告期間|前に|事前|伸長|間に合)/.test(
      s,
    )
  const direct = (id: string, pattern: RegExp, ok: boolean) => {
    const hit = s.match(pattern)
    if (hit && ok) add(id, hit[0])
    else if (!general) drop(id)
  }
  const civilAllowed = !forms || specificTime
  const renounce = /相続(?:の|を)?放棄|相続の(?:承認又は放棄|熟慮期間)|遺産(?:の|を)?放棄|熟慮期間/
  direct(
    'renounce',
    renounce,
    civilAllowed &&
      (timeQuestion ||
        (abandonFirst.test(s) && !afterAbandonment.test(s)) ||
        /伸長/.test(s) ||
        /^(?:相続放棄|相続の放棄)(?:は|について)?(?:教えて)?[?。]*$/.test(s)),
  )
  if (topics.has('renounce') && renounce.test(s)) topics.set('renounce', s.match(renounce)![0])
  if (
    /放棄/.test(s) &&
    /借金を払|借金は|誰が|誰に|撤回|取消|無効|相続人の順位|放棄したら|放棄すると/.test(s) &&
    !specificTime
  )
    drop('renounce')
  direct('legitime', /遺留分/, civilAllowed && timeQuestion && !/遺留分減殺/.test(s))
  if (/遺留分/.test(s) && (!topics.has('legitime') || /侵害額の計算|割合|請求額|いくら/.test(s)))
    note(
      '遺留分の権利の有無や金額は計算できません。現行の遺留分侵害額請求では1年と10年の期間を確認できます。',
    )
  const last =
    /準確定(?:の)?申告|(?:故人|亡くなった(?:人|方|父|母)?|死亡した(?:人|方|父|母)?)(?:の|に係る)?(?:所得税(?:の)?(?:準?確定)?申告|確定申告)/
  direct(
    'lastreturn',
    last,
    civilAllowed &&
      (timeQuestion || /^準確定申告(?:について)?(?:教えて)?[?。]*$/.test(s)) &&
      !filingException.test(s),
  )
  if (last.test(s) && !/(?:所得税の?税率|課税所得|所得税.{0,6}(?:いくら|金額|税額|試算))/.test(s))
    drop('income')
  const payment = (tax: '相続税' | '贈与税', id: string, amount: string) => {
    const pos = s.indexOf(tax)
    if (pos < 0) return
    const segment = s.slice(pos + tax.length).split(/[。!?]|相続放棄|遺留分|準確定申告|死亡届|相続登記/)[0]
    const shared =
      /(?:相続税(?:と|や|、|・)贈与税|贈与税(?:と|や|、|・)相続税).{0,8}(?:申告|期限|納税|納付|いつまで)/.test(
        s,
      )
    const action = /申告|払|納付|納税|納め/.test(segment)
    const whenToFile = /^(?:は|の|を|って|には|も)?いつ(?:に|頃に|ごろに)?(?:払|納め|納付|申告|納税)/.test(
      segment,
    )
    const listDeadline =
      !/取り分|分け方|税額|総額/.test(s) &&
      /^(?:[、とや・]|及び)(?:(?:準確定申告|贈与税|相続放棄|相続登記|死亡届|登記|遺留分)[、とや・]*)+(?:の|は)?(?:期限|期日|いつまで)/.test(
        s.slice(pos + tax.length),
      )
    const mentionOnly =
      /(?:申告期限|納付期限)(?:までに|において|現在|時点で|までの|における|の翌日|に係る|を経過|を過ぎ)|期限(?:以前|以後)に/.test(
        segment,
      ) && !/いつまで|いつですか|何(?:月|日|年|か月)|期日は/.test(segment)
    const when =
      !mentionOnly &&
      (listDeadline ||
        whenToFile ||
        shared ||
        (time.test(segment) &&
          (/^(?:は|の|を|って|には|も)?(?:いつまで|期限|何か月|何ヶ月|いつから|納期)/.test(segment) ||
            action)) ||
        (/(?:いつまでに|いつから|期限は).{0,7}$/.test(s.slice(0, pos)) && action))
    const separateAmount = s.split(/[。!?;]/).some((p) => {
      const index = p.indexOf(tax)
      if (index < 0) return false
      return /^(?:額|の)?(?:は|が|を|も)?(?:いくら|何円|税率|総額|計算|試算)/.test(
        p.slice(index + tax.length),
      )
    })
    const amountRequested =
      separateAmount ||
      assetAmounts.test(segment) ||
      /^額(?:を|は|の|も|と|が|や)/.test(segment) ||
      /(?:計算|試算)(?:したい|する)?(?:相続税|贈与税)/.test(s)
    if (!general) {
      if (when && !filingException.test(s) && (!forms || specificTime || whenToFile)) {
        add(id, tax)
        const first = segment.search(/(?:申告|納付|納税|いつまで|期限|払う)/)
        const money = segment.search(/額|総額|いくら|計算|試算|何円|何万円|税率/)
        if (amountRequested && first >= 0 && money >= 0) {
          if (first < money)
            topics.set(
              amount,
              segment.slice(money).match(/^(?:額|総額|いくら|計算|試算|何円|何万円|税率)/)![0],
            )
          else topics.set(id, segment.slice(first).match(/^(?:申告|納付|納税|いつまで|期限|払う)/)![0])
        }
      } else drop(id)
    }
    if ((action || when || mentionOnly) && !amountRequested) drop(amount)
    if (filingException.test(s) && !amountRequested) drop(amount)
  }
  payment('相続税', 'estatefile', 'estate')
  payment('贈与税', 'giftfile', 'gift')
  if (
    (/相続税|贈与税|準確定申告/.test(s) && conditions.test(s) && /申告|納付/.test(s)) ||
    filingException.test(s)
  )
    note(
      '申告義務、特例や期限延長の判断は税務署等で確認してください。通常の申告期限は申告が必要な場合の目安です。',
    )
  const split = /遺産分割.{0,17}(?:登記|名義変更)|(?:相続人申告登記|法定相続分で登記).{0,15}分割/
  const property =
    /相続登記|(?:相続した|相続する)(?:土地|家|マンション|不動産).{0,12}(?:名義変更|登記)|(?:土地|家|実家|マンション|不動産).{0,5}相続.{0,12}(?:登記|名義変更)|不動産の相続.{0,8}登記/
  const unregistered =
    /相続登記/.test(s) &&
    /(?:未登記|して(?:いません|ない|おらず|おりません)|まだ(?:です|だ|して)|済んでいない|せずに|放置|し忘れ|失念|手付かず)/.test(
      s,
    ) &&
    !/売却|登記費用|免許税|登記名義人を変更できる/.test(s)
  if (unregistered && !forms)
    note('相続登記の期限を確認します。未登記の経緯や申請書類は法務局に確認してください。')
  const canRegister =
    civilAllowed &&
    (registerTime ||
      unregistered ||
      /^(?:相続登記|住所変更登記|氏名変更登記)(?:について)?(?:教えて)?[?。]*$/.test(s))
  direct('landdivide', split, canRegister)
  direct(
    'landheir',
    property,
    canRegister &&
      (!split.test(s) ||
        /相続登記.{0,10}(?:と|や|、|も).{0,5}遺産分割|(?:当初|最初|基本)の(?:申請|相続登記)/.test(s)),
  )
  direct(
    'landname',
    /(?:住所|氏名|名前|改姓).{0,7}(?:変更の?)?登記|(?:登記名義人|登記簿|不動産の登記).{0,11}(?:住所|氏名|改姓)|不動産.{0,8}住所変更|引っ?越し.{0,8}不動産登記/,
    canRegister && !/相続人の住所/.test(s),
  )
  if (topics.has('landheir') && /相続登記/.test(s)) topics.set('landheir', '相続登記')
  if (topics.has('landheir') && topics.has('landdivide') && /分割後/.test(s))
    topics.set('landdivide', '分割後')
  if (topics.has('landheir') && /相続税(?:と|や)登記/.test(s)) topics.set('landheir', '登記')
  if (
    (topics.has('landdivide') || topics.has('landheir')) &&
    !/分け方|取り分|何割|相続分(?:の|は|を)(?:計算|割合|いくら)|法定相続分と/.test(s)
  )
    drop('inheritance')
  if (
    /相続放棄.{0,8}(?:次|誰|だれ|順位)|遺産分割.{0,12}(?:でき|まとま|間に合|未了)|(?:未分割|分割していない)/.test(
      s,
    ) &&
    !/取り分|分け方|法定相続分を計算/.test(s)
  ) {
    drop('inheritance')
    note('放棄後の相続人の確定や、未分割のまま申告するときの特例は個別の確認が必要です。')
  }
  if (
    /(?:相続|贈与)税(?:の)?(?:課税)?対象(?:に|と|か|です)/.test(s) &&
    !/(?:税額|総額|いくら|何円)/.test(s)
  ) {
    drop('estate', 'gift')
    note('どの財産が課税対象かは個別に確認してください。税額は課税の対象となる価額から計算します。')
  }
  const moving = /(?:引っ?越(?:し|す|した)|引っ?こし)/.exec(s)
  const within = /同じ(?:市内|町内|区内|市区町村)|同一(?:市内|区内|市区町村)|市内で|区内で/
  const crossing = /別の(?:市|県|町|自治体|区)|県外に|市外へ|市外に|自治体をまた|ほかの市|他の市/
  const itinerary =
    moving &&
    (follow.test(s) || (/住民票|住民登録/.test(s) && timeQuestion)) &&
    !forms &&
    !/転[居出入]届|運転免許|税金|車庫証明|年金|保険|在留資格/.test(s)
  if (itinerary && within.test(s)) add('movewithin', moving[0])
  if (itinerary && crossing.test(s)) for (const id of ['moveout', 'movein']) add(id, moving[0])
  if (moving && itinerary && !within.test(s) && !crossing.test(s) && !timeMatters.test(s)) {
    note(
      '市区町村をまたぐなら元の自治体の転出届と新しい自治体の転入届、同じ市区町村の中なら転居届を確認します。移動先を指定してください。',
    )
  }
  // A general request for a named filing includes the deadline. An office,
  // document, appointment or delivery question alone does not.
  const moveOverview =
    /^(?:[「『]?)(転[入出居])(?:した|する|後|した後|の後|時|するとき|のとき|に伴う|[（(][^()]{1,22}[）)])?(?:際|時|後)?(?:に必要な|で必要な|の|に伴う)?(?:届出|手続き?)(?:に(?:ついて|関して)|は|を|って)?(?:ど(?:う|んな).{0,7}|教えて(?:ほしい|下さい|ください)?|知りたい|何が必要)?[。?!]*$/.exec(
      s,
    )
  if (moveOverview && !forms && !/国外|海外|転校|学区|在留|外国/.test(s)) {
    const id = moveOverview[1] === '転入' ? 'movein' : moveOverview[1] === '転出' ? 'moveout' : 'movewithin'
    add(id, moveOverview[1])
    note(documentsNotice)
  }
  const both = /転出(?:と|・|や|、)転入届|転入(?:と|・|や|、)転出届/
  for (const [id, pattern] of [
    ['moveout', /転出届|転出の届|転出する前の届|旧住所の転出|転出(?:の)?手続/],
    ['movein', /転入届|転入の届|転入の手続|新住所の転入/],
    ['movewithin', /転居届|転居の届|市内での住所変更届|同じ市内の引っ?越し/],
    ['household', /世帯(?:主)?(?:の)?(?:変更|分離|合併)(?:の)?届|世帯主が変わった(?:とき|際)/],
  ] as const) {
    const match = pattern.exec(s) ?? (id === 'movein' || id === 'moveout' ? both.exec(s) : null)
    if (!match && !topics.has(id)) continue
    const focus =
      timeQuestion ||
      !!moveOverview ||
      /事前|前に|前もって|あらかじめ|先に|あと何日|引っ?越す前|いつ出/.test(s)
    const exact = match && s.replace(match[0], '').match(/^(?:について)?(?:教えて)?[?。]*$/)
    if (
      (!focus && !exact && !itinerary) ||
      (forms && !specificTime) ||
      (/在留カード|特別永住者|在留資格|国外|海外|転校|学区/.test(s) && !specificTime)
    )
      drop(id)
    else if (match) add(id, match[0])
  }
  if (
    /転出証明書|郵便|発行|交付/.test(s) &&
    /(?:届く|届き|発行|交付|受取|受け取|郵送).{0,10}(?:何日|何週間|いつ)|何日(?:くらい|ぐらい)?かか/.test(
      s,
    ) &&
    !/何日以内に(?:申請|届|提出)/.test(s)
  )
    drop('moveout', 'movein', 'movewithin', 'household')
  if (forms && timeMatters.test(s)) note(documentsNotice)
  if (
    (topics.has('movein') || topics.has('movewithin') || topics.has('moveout')) &&
    /いつから|何日前/.test(s) &&
    !/いつまで|何日以内/.test(s)
  ) {
    for (const id of ['movein', 'movewithin', 'moveout']) drop(id)
    note('自治体の受付開始日は個別に確認してください。ここでは転出の前後と、転入後・転居後の14日を扱います。')
  }
  if (timeMatters.test(s) && !/民法の期間計算|期間の計算方法|民法(?:第)?14[0-3]条/.test(s)) drop('period')
}
