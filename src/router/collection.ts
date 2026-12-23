import { localTaxName, moveEvent } from './resident-notice.ts'

// The first, provisional and final collections have different denominators.
// An explicit question about two periods keeps both. Mention of deductions
// already paid is evidence for the final period, not a second request.
export const collectionIds = new Set(['resmatch', 'resstart', 'resprior', 'resqual', 'resmove', 'resadjust'])
const source =
  /年金(?:特別徴収|[の分でをがか]|年額|天引|支払|受給|額|に係る|.{0,6}から)|公的年金|老齢(?:基礎|厚生)?年金/
const withholding = /天引|特別徴収|引[くかきい]|引[いか]て|差し?引|仮徴収|本徴収/
const explicit =
  /年金(?:からの?|の?)?特別徴収|年金(?:分|天引き)の?年税額|仮特別徴収|本徴収(?:の?税額|額).{0,8}年金|初回の年金天引き額と普通徴収額|本徴収税額の変更|年金.{0,10}(?:仮特別徴収|仮徴収|本徴収|[税市]額変更)/
const intent =
  /何円|いくら|どう(?:す|な|計算)|計算|試算|各回|月ごと|分け|5回|内訳|何月|いつ|金額|徴収額|天引き額|多い|高い|税額の?変[更化]|確認|知りたい|教えて|見たい|始まる|納付額/
const initial =
  /初年度|開始年度|再開年度|(?:天引き|特別徴収)(?:が|は)?今年(?:度)?から|初年(?:に|の|度)?|初めて|始め[たる]年|始ま(?:る|った)(?:年|場合)|新(?:たに|規開始|規で)|[今本]年(?:度)?から(?:年金|公的年金|天引)|初回の年金天引|[5五]回に/
const provisional =
  /仮(?:特別)?徴収|4月[・、と]?6月[・、と]?8月|4[・、と]6[・、と]8月|前年度.{0,12}年税額.{0,9}から/
const final =
  /本徴収(?:分|額|税額|の?(?:合計|金額|内訳|各回|月額)|.{0,8}(?:いくら|計算|何円|知りたい|見たい))|(?:10月|後半3回).{0,12}(?:何円|いくら|月額|各回|内訳|計算|本徴収)/
const changed =
  /(?:税?額|本徴収|特別徴収|天引き)(?:の?が|の)?(?:途中で)?変[更わ動]|住民税(?:が|の)?変更|変更後の?本徴収|更正後|変更日|変更通知/
const targets =
  /何歳|対象(?:者|年齢|の?条件|ですか|にな|か|とな|外|になる|でしょう|なの)|条件|要件|年齢|誰が|だれが|どんな人|(?:18万|65歳).{0,9}(?:以上|未満|から|ちょうど|でも|対象)/
const reconcile =
  /照合|突き合わ|つき合わ|突合|[金数価]額でチェック|金額で確認|合計(?:額)?(?:は|が|と)?(?:あ|合|一致|違|ずれ|多|少)|年税額.{0,16}(?:合わ|[あ合]う|一致|ずれ|違う|違い|足し)|(?:内訳|年額|合計).{0,14}(?:[あ合]って(?:る|い)|一致|合わな|合うか)|(?:二重|重複).{0,14}(?:計算|金額|年税額)|合計.{0,7}年税額|(?:給与|年金|納付書|普通徴収).{0,24}(?:年金|給与|普通徴収|納付書).{0,7}(?:の?合計|足すと)/
const invalid =
  /法人(?:住民税|市民税|県民税)|住民税(?:の話|の質問)?(?:ではな|じゃな|以外|を除)|国民年金保険料|国民健康保険税|年金保険料|源泉徴収票の|年金分割|退職金の|年金担保|確定拠出年金/
// Do not attach an age or a date from a neighbouring process. It is
// common for the other payer to be named after the mention of local tax.
const unrelated =
  /(?:年金(?:からの?)?(?:天引き|特別徴収)|特別徴収の話)(?:の話|の質問)?(?:は|が|を)?(?:無関係|ではな|じゃな|不要|いらな|しないで|をやめたい)|(?:年末調整|転職|異動届出|変更の?申請|マイナンバーカード|納付書はいつまで|住所変更届|年金の受給開始|免許更新|厚生年金保険)[^。!?;]{0,20}(?:何歳|いつ|変更|手続|届出|申請|対象)|(?:母|娘|父|親|息子|妻|夫)の年金は何歳から|(?:介護|国民健康|後期高齢者医療)保険料の?年金天引き/
const differentTotals =
  /所得税と住民税の合計|所得税と住民税の?年税額|給与収入と年金収入|年金収入と給与収入|(?:年税額|住民税)(?:に|と)(?:所得税|健康保険料|固定資産税|介護保険料)|年収になる|(?:前年度|去年|昨年)(?:と|の通知と)照合|仮徴収と本徴収の?合計|[税額]に所得税を加え|(?:特別徴収|普通徴収)以外/
const refused =
  /(?:仮徴収|初年度|本徴収|税額変更|照合|年金天引き|年金特別徴収|転出)(?:は|が|を)?(?:不要|いらな|除[くい]|ではな|じゃな|以外|しない|に関心はない)/g
export function collectionRequests(question: string, hits: Map<string, string>) {
  if (!/徴収|年金|年税額|天引|照合|突き合わ|税額変更|二重払|金額で/.test(question)) return
  const groups = question.split(/(?:別件|それから|ところで|ほかに|別の質問|[;])/)
  for (const input of groups) {
    const q = input
      .replace(refused, '')
      .replace(/^(?:教えてください|お願いします|すみません|知りたいです)[。!?]+/, '')
    if (!q || invalid.test(q) || unrelated.test(input)) continue
    const local = localTaxName.test(q) || /年税額と特別徴収と普通徴収/.test(q)
    const add = (id: string, match: RegExp) => {
      const word = q.match(match)?.[0]
      if (word && !hits.has(id)) hits.set(id, word)
    }
    if (
      local &&
      /(?:年税額|年額|年金|給与|特別徴収|普通徴収|二重払い|通知額|内訳)/.test(q) &&
      !differentTotals.test(q) &&
      !/(?:[4四]期|[4四]回|12回).{0,13}(?:合計|検算)/.test(q)
    )
      add('resmatch', reconcile)
    if (!local && !explicit.test(q)) continue
    if (!local && /所得税|保険[料税]|介護保険|後期高齢|国保|医療費|源泉徴収|固定資産税/.test(q)) continue
    if (
      /(?:介護|健康|医療)保険料(?:の|が|を|から).{0,12}(?:額|天引|徴収|何歳|変更)/.test(q) &&
      !/(?:住民税|[市区町村県]民税).{0,10}(?:年金|特別徴収|天引)|年金.{0,8}(?:住民税|[市区町村県]民税).{0,8}(?:天引|特別徴収)/.test(
        q,
      )
    )
      continue
    if (
      (!source.test(q) && !/本徴収税額の変更/.test(q) && !(/仮特別徴収|仮徴収.*本徴収/.test(q) && local)) ||
      !withholding.test(q)
    )
      continue
    if (
      moveEvent.test(q) &&
      /継続|止ま|とま|いつまで|いつから|続[くきけい]|中止|停止|転出後|転居後|どうな|どこで|何月/.test(q) &&
      !/海外|国外|年金の受給額|納付書(?:が|の到着|はいつまで)/.test(q)
    )
      add('resmove', moveEvent)
    if (!/年末調整|年金の?免除|所得控除|非課税(?:の?条件|になる|対象)|受給(?:資格|開始|条件|年齢)/.test(q))
      add('resqual', targets)
    if (!intent.test(q)) continue
    if (
      changed.test(q) &&
      !/なぜ|理由|どうして|通知(?:書)?を?(?:なく|紛失|再発行)|変更(?:の)?届/.test(q) &&
      /変更|更正|反映|再計算|差額|(?:12|2)月/.test(q)
    )
      add('resadjust', changed)
    if (initial.test(q) && !/(?:申告|控除)初年度/.test(q)) add('resstart', initial)
    if (
      provisional.test(q) &&
      (!final.test(q) ||
        /仮(?:特別)?徴収(?:と|や|・|も|は(?:何円|いくら)|の?各回額|額を計算)|仮(?:特別)?徴収.{0,8}(?:何円|いくら).{0,15}本徴収|本徴収(?:と|や|・)仮/.test(
          q,
        )) &&
      !/仮(?:特別)?徴収(?:済|分を引|を引|し[たて]|された|の?合計(?:は|額|が|分)?[\d万])|仮徴収.{0,15}(?:差し?引|除[いく]|残額|引いた)/.test(
        q,
      )
    )
      add('resprior', provisional)
    if (final.test(q) && hits.has('resprior') && !hits.has('resadjust') && !hits.has('resstart'))
      add('respension', /本徴収|10月|後半3回/)
  }
  if (![...collectionIds].some((id) => hits.has(id))) return
  // Ordinary notices are paid in *two* instalments in the opening year.
  // Only retain another schedule when it was independently requested.
  if (!/(?:[4四](?:期|回)|第[1-4]期|普通徴収の?各期)/.test(question)) hits.delete('resbill')
  if (!/12(?:回|か月)|給与.{0,14}(?:毎月|月割|月額|6月)|給与.{0,10}高い/.test(question)) hits.delete('respay')
  if (
    (hits.has('resadjust') || hits.has('resstart') || hits.has('resmatch') || hits.has('resprior')) &&
    (!final.test(question) || hits.has('resadjust') || hits.has('resstart')) &&
    !/継続.{0,10}本徴収|別件.{0,35}本徴収/.test(question)
  )
    hits.delete('respension')
}

// Do not make a salary estimate from the amount of a pension deduction.
// Clarify the schedule before requesting any money amounts.
export function pensionPeriod(q: string) {
  return (
    q.length <= 90 &&
    !unrelated.test(q) &&
    !invalid.test(q) &&
    localTaxName.test(q) &&
    source.test(q) &&
    withholding.test(q) &&
    /いくら|何円|どう計算|計算方法|天引き額|徴収額|金額を|差し引かれる額|差し引く額|試算|計算したい/.test(
      q,
    ) &&
    !/初めて|初年度|今年から|再開|開始|仮徴収|仮特別徴収|本徴収|徴収済|[1-9]月|10月|12月|年税額|何歳|年齢|対象|変更|なぜ|計算根拠|通知書|年収|給与|給料|所得税|保険|手取り|控除|納付書|普通徴収|転出|引[っき]越|増え|高く|払い|不明|違い|比べ|[。!?].{3,}別件|[0-9]円|[万千]円/.test(
      q,
    )
  )
}
