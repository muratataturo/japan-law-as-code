export const employerIds = new Set(['jobenter', 'jobexit', 'jobshift', 'jobletter', 'hirein', 'hireout'])
export type EmployerGuide =
  | 'notice-arrival'
  | 'notice-distinction'
  | 'notice-job'
  | 'notice-social-start'
  | 'notice-social-end'
const job = /雇用保険|雇保(?!険)/
const social = /健康保険|健保|厚生年金(?:保険)?|社会保険|社保/
const join = /取得(?:と|や|・|、)喪失|資格取得|取得届|加入届|入社|採用|雇い?入れ|加入手続/
const leave = /取得(?:と|や|・|、)喪失|資格喪失|喪失届|脱退届|退職|離職(?!証明|票)|喪失手続/
const transfer = /転勤|転属/
const period =
  /いつまで|期限|何日|何月|何時まで|日数|間に合|締め?切|届出期間|提出期間|届出時期|いつ出|いつ届け|提出日|起算|すぐに出す|遅くとも|翌月|日以内|翌日から\d+日|翌々日から\d+日/
const form =
  /取得(?:と|や|・|、)喪失(?:の)?(?:期限|手続)|取得届|喪失届|転勤届|加入届|脱退届|(?:社会保険|厚生年金|健康保険|雇用保険|雇保|社保|健保)(?:の)?(?:被保険者)?(?:資格)?(?:取得|喪失|転勤|加入|脱退)?(?:の)?届(?:け?出|け)/
const action = /提出|届け?出|届ける|書類|届を出|手続|申請|申告|会社が|事業主が/
const paperwork =
  /添付|必要な?(?:書類|もの|物)|どこ[にへで]|提出先|出す先|窓口|提出するのは誰|誰が|だれが|誰に|何を(?:提出|添付)|届け?出るのは誰/
const subject =
  /国民健康保険|国保|後期高齢|共済組合|被扶養者|被保険者証|健康保険証|任意継続|資格確認書|資格情報のお知らせ|照会票|届出確認|高年齢雇用継続|届出漏れ|児童手当|資格喪失証明|年金手帳|被保険者番号|事業所(?:の)?(?:設置|廃止|新規適用)/
const unrelated =
  /(?:取得届|喪失届).{0,8}(?:控え|用紙|事業所整理記号|提出は不要|受理|出てい|出してもらえ|提出済|提出されて|してくれ)|どこに書く|再交付|給付制限|再発行|なくし|紛失|失くし|記入|書き方|記載|訂正|間違|ダウンロード|電子申請|マイナポータル|交付状況|個人番号|マイナンバー|様式|郵送|保管|保存|罰則|違反|偽造|取得届.{0,9}(?:出してくれ|されていな|未提出)|手続き?してくれな|未加入|再取得|適用除外/
const sep = /[。;!?\n]|別件|ところで|また[、,]/
const distinct =
  /(?:離職票|離職証明書|退職証明書).{0,19}(?:の違い|と違う|どう違|何が違|同じ|どうちが|区別|代わり|代用|それぞれの意味)|(?:離職票|離職証明書)とは(?:何|なに|[?。]|$)/
const deliver =
  /(?:離職票|離職証明書).{0,18}(?:届(?:か|き|く|い|けられ)|送って|送られ|もらえな|くれ(?:ない|ません)|手元に|発行してくれ|発行され|到着|催促|来ない|こない|受け取れな)/
const askLetter =
  /希望(?:し|せ|な|が|は|を|す)|不要|要らな|いらな|必要(?:な[いく]|ありません|ですか|か|なく|にな)|省(?:略|け|い)|添(?:付|え)|付け(?:な|る|ます)|辞退|作成.{0,8}(?:義務|必[要須]|しな)|後(?:から|日|で|になって)|あとから|あとで|提出済|交付請求|発行義務|交付義務|出さな|出す義務|提出しな|歳以上|歳未満|証明書を請求|証明書がほしい|離職票(?:が(?:欲し|ほし)|を(?:もらいた|貰いた|交付してほし))|離職票と雇い?止め(?:の)?理由証明書が(?:欲し|ほし)/
function analyze(raw: string) {
  const checks = new Map<string, string>(),
    guides = new Set<EmployerGuide>()
  const text = raw.normalize('NFKC').replace(/[^\S\n]/g, '')
  for (const part of text.split(sep)) {
    if (!part) continue
    if (
      /離職票|離職証明書/.test(part) &&
      !/再交付|再発行|記入|記載|訂正|退職理由|離職理由|紛失|マイナポータル|電子申請|発行手数料|保管期間/.test(
        part,
      )
    ) {
      if (distinct.test(part)) guides.add('notice-distinction')
      else if (deliver.test(part)) guides.add('notice-arrival')
      else if (
        askLetter.test(part) &&
        !/(?:保育園|入園申込|入所申請|年金免除|年金の免除|免除の申請|再就職先|転職先|再就職手当|失業給付の申請|失業保険の申請|求職申込|被扶養者の認定|国保の手続)/.test(
          text,
        ) &&
        !/失業(?:手当|給付|保険).{0,10}(?:申請|手続)|(?:扶養|国保|国民年金|確定申告|転職先|再就職手当|保育園|入園|免除申請).{0,12}(?:添付|必要|離職票)|離職票.{0,10}(?:国保|失業給付|必要書類)|求職の申込/.test(
          part,
        )
      )
        checks.set('jobletter', part.includes('離職証明書') ? '離職証明書' : '離職票')
    }
    // Resolve each insurance name locally. Share the event only for coordinated
    // subjects, e.g. 雇用保険と社会保険の取得届. Keep independent events separate.
    if (!job.test(part) && !social.test(part)) continue
    const units = part
      .replace(
        /(雇用保険|雇保|社会保険|社保|健康保険|健保|厚生年金(?:保険)?)(?:と|や|及び|・|、|,|も)(?=(?:雇用保険|雇保|社会保険|社保|健康保険|健保|厚生年金))/g,
        '$1・',
      )
      .split(
        /(?:と|や|及び|も|、|,)(?=(?:国保|国民健康保険|任意継続|雇用保険|雇保|社会保険|社保|健康保険|健保|厚生年金))/,
      )
    for (const q of units) {
      if (subject.test(q) || unrelated.test(q) || (!form.test(q) && !action.test(q))) continue
      const j = job.test(q),
        s = social.test(q),
        formHere = form.test(q)
      if (!j && !s) continue
      const start = join.test(q) && (!/喪失届|転勤届/.test(q) || /取得届|加入届|資格取得/.test(q))
      const end = leave.test(q) && (!/取得届|転勤届/.test(q) || /喪失届|脱退届|資格喪失/.test(q))
      const shift = transfer.test(q)
      if (!start && !end && !shift) continue
      const questionAboutMove = j && shift && /転勤.{0,16}届|届.{0,16}転勤/.test(q)
      if (!formHere && s && end && !/喪失|脱退|会社(?:が|側)|事業主|従業員|社員|雇い主/.test(q)) continue
      if (!formHere && !questionAboutMove && (!period.test(q) || !/届|提出|手続|申告/.test(q))) continue
      if (
        !formHere &&
        /自分で|自分の|本人が|国民年金|加入条件|加入要件|被保険者期間|失業給付|失業手当|離職票|給付金|給料|保険料/.test(
          q,
        )
      )
        continue
      const target = q.split(/(?:、|,|と|で、)(?=(?:本人|離職証明書|離職票))/)[0]
      if ((paperwork.test(target) || /必要書類|必要な書類/.test(target)) && !shift) {
        if (j) guides.add('notice-job')
        if (s && start) guides.add('notice-social-start')
        if (s && end) guides.add('notice-social-end')
        if (!period.test(q)) continue
      }
      if (!period.test(q) && !questionAboutMove && !/資格(?:取得|喪失)の?届|取得届|喪失届|転勤届/.test(q))
        continue
      if (
        !period.test(q) &&
        /とは|何です|なんです|証明|いつ届|見つから|発行|取消|できない|保険料|出していない/.test(q)
      )
        continue
      if (j && start) checks.set('jobenter', job.exec(q)![0])
      if (j && end) checks.set('jobexit', job.exec(q)![0])
      if (j && shift) checks.set('jobshift', '転勤')
      if (s && start) checks.set('hirein', social.exec(q)![0])
      if (s && end) checks.set('hireout', social.exec(q)![0])
    }
  }
  return { checks, guides }
}
export const employerRequests = (q: string) => analyze(q).checks
export const employerGuides = (q: string) => analyze(q).guides
