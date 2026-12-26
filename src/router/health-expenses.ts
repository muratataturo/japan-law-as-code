// Separate the amount paid, reimbursements, ordinary deduction and the
// alternative OTC deduction. A receipt does not itself establish eligibility.
export const expenseIds = new Set([
  'medcost',
  'mednet',
  'medotc',
  'medfile',
  'medvisit',
  'meditem',
  'mednotice',
])
export type ExpenseAdvice =
  | 'expense-insurance'
  | 'expense-election'
  | 'expense-action'
  | 'expense-receipts'
  | 'expense-covered'
  | 'expense-offset'
  | 'expense-statement'
  | 'expense-amount'
  | 'expense-prevention'
export const otcWords =
  /セルフ[・ー]?メディケ(?:ー|イ)ション(?:税制)?|特定一般用医薬品等(?:の)?購入費|スイッチOTC(?:医薬品)?(?:の)?(?:税制|控除)/i
const standardWords =
  /(?:10|十)万円?(?:未満|以下|を超えない)の?医療費(?:で|でも|の)?控除|医療費(?:の)?控除|医療費から差し?引く保険金|(?:医療費|病院代|通院費|治療費|入院費).{0,36}(?:所得控除|所得税から引|確定申告)|(?:所得税|確定申告).{0,26}(?:医療費|病院代|通院費|治療費|入院費)/
const topic = /医療費(?:の)?控除|医療費|入院費|病院代|通院費|治療費|所得控除/
const notice = /医療費(?:の)?(?:お知らせ|通知(?:書)?)|医療費控除.{0,12}通知/
const difference =
  /ちが|違う|違い|ずれ|ズレ|誤差|一致しな|合わな|合いませ|異な|前年分|どっち|どちら|実際|実費|食い違|差額がある|載らな|のっていな|載っていな|記載されていな|記載のない|通知以外|通知外|通知のほか|通知の他|別の支出|別に支払/
const paper = /レシート|領収(?:書|証)|明細書|書類|添付|何年(?:間)?保存|何年(?:間)?保管|何を提出|提出物/
const storeGoal =
  /保存|保管|捨て|廃棄|添付|提出|必[要須]|要り|いるの|いらな|省略|簡略|要る|送る|とってお|取ってお|申告に使/
const fund =
  /保険金|入院給付金|給付(?:金)?の(?:控除|差し?引き|分け方)|共済金|(?:補てん|補填|補塡)(?:額|金|後)?|高額療養費/
const fundGoal =
  /未確定|確定してな|決まっていな|見込|まだ分から|後から|あとから|後日|申告後|医療費から|給付(?:金)?の(?:対象|控除)|入院給付金|引く|引か|差し?引|差し?ひ|控除から|余[るっり]|多い|超え|計算|分け|補(?:てん|填|塡)(?:額|金)|別の|ほか|他の|限度|いくら|還付/
const settled =
  /補(?:てん|填|塡)(?:済み?|後|(?:は|が)?(?:なし|無し|ない|ありません))|(?:保険金|給付金)(?:を)?(?:引いた後|差し?引(?:い|き後)|なし|無し)/
const directCost =
  /医療費(?:の)?控除.{0,35}所得から(?:の控除額|いくら引)|医療費(?:の)?控除(?:の)?(?:金額|額)(?:を|が|は|も)?(?:それぞれ|と|、|も|も知り|$)|医療費(?:の)?控除(?:を|は|の)?(?:どう|どのように)?計算(?!方法)|医療費(?:の)?控除額.{0,10}知りたい|医療費(?:の)?控除(?:の)?対象額を試算|通常(?:の|分の?)?(?:医療費)?控除(?:の)?(?:金額|額)|医療費(?:の)?控除(?:の)?(?:額|金額)(?:は|を|って|が|も|の)?(?:計算|試算|概算|比較|上限|いくら(?!から|以上)|何円|知りたい|出し|見積|教え|求め|確認)|(?:医療費の?控除|医療費を控除)(?:は|に|で|を|が|も|なら|って|の)?(?:いくら(?!から|以上|戻)|何円|計算|試算|概算|見積|算出|シミュレ|求め)|(?:計算|試算|概算|見積).{0,12}医療費(?:の)?控除|医療費(?:の)?控除.{0,9}(?:計算して|計算したい|試算したい|どれくらい引け|何円引け|いくら引け)|総所得金額等.{0,38}医療費(?:の)?控除|医療費(?:の)?控除.{0,35}総所得金額等|(?:医療費|通院費|治療費|入院費).{0,24}所得控除額/
const compute =
  /計算し|試算|見積|何円|控除額|控除の金額|いくら(?!から|以上)|どのくらい|どれくらい|いくら引|金額の差|シミュレ|控除される額/
const compare =
  /どっち|どちら|どの方|有利|得なの|得です|お得|比較|比べ|控除額の差|両方の金額|それぞれの控除|それぞれ試算/
const election =
  /一緒に|同時に|重複|併[用給]|両方|選択|切り?替え|切り?換え|選び直|変更|選[ぶべび]|違い|同じ|二重|確定申告後|修正申告|更正の請求/
const prevent =
  /取組|取り組|予防接種|検診|健診|健康診断|ワクチン|人間ドック|インフルエンザ|レシート|証明|書類|明細|申告方法|薬の種類|どの薬|品目|見分け|対象(?:の)?商品|領収/
const commute =
  /通院(?:費|の?交通費|の?電車|の?タクシー|の?バス|時)|タクシー(?:代|料金|で)|駐車(?:料金|場代|代)|ガソリン(?:代|費)|電車(?:代|賃)|バス(?:代|賃)|付(?:き)?添(?:い|人).{0,8}運賃|通院.{0,8}付(?:き)?添|自家用車.{0,12}(?:通院|ガソリン|病院)|交通費.{0,6}(?:も|は)?(?:含|入れ|対象)|(?:対象の?|含められる)交通費/
export const costKinds = {
  drug: /市販薬|薬局で買|薬の購入|風邪薬|かぜ薬|予防の薬|ビタミン剤|サプリ(?:メント)?|医薬品の購入|市販の.{0,7}薬|ドラッグストアで.{0,8}薬/,
  dental: /歯(?:列|の)?矯正|矯正(?:治療|歯科)|歯並び/,
  bed: /差額(?:ベ[ッツ]?[ドト](?:代|料)?|室料)|個室(?:代|料)|入院.{0,8}個室/,
  meal: /入院.{0,8}(?:食事|食費|病院食|外食|出前)|病院食|病院(?:での|の)(?:食事|食費)/,
  care: /付(?:き)?添(?:い|人)?(?:の料金|料|費|への支払)|付添人.{0,9}(?:謝礼|費用)/,
} as const
const exclude =
  /翻訳|英訳|英語で|中国語で|架空の|例文を|アメリカ|米国|海外赴任|海外の税|日本以外|ペット|犬(?:の|を)|猫(?:の|を)|獣医|事業経費|必要経費に|法人税|確定申告書を作[るっ成]|医療費(?:の)?控除(?:の話|のこと|について|は)?(?:要らな|不要|ではな|じゃな|関係な|ではありま|しない|求めない)|セルフメディケーション(?:税制)?(?:のこと)?(?:じゃな|は不要|ではありま)/
const differentYear =
  /(?:19\d\d|20(?!26)\d\d|令和(?!8|八)[\d一二三四五六七九十]+|平成[\d一二三四五六七八九十]+)年(?:分|中|度)?(?:の|に|で|は|、|から)?(?:支払|払|申告|医療費|治療費|セルフ)|(?:医療費(?:の)?控除|セルフメディケーション(?:税制)?)(?:は|を|、)?(?:19\d\d|20(?!26)\d\d|令和(?!8|八)[\d一二三四五六七九十]+|平成[\d一二三四五六七八九十]+)年分|(?:昨年|来年|前年|おととし|去年)(?:分の|の|分は|支払った|払った|に払った|の分の|、)?(?:医療費|セルフ|治療費)|改正前|旧制度|法改正|改正後/
export function expenseRequest(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  const rules = new Map<string, string>()
  const guides = new Set<ExpenseAdvice>()
  const out = { rules, guides }
  const otc = s.match(otcWords)
  const ordinary = standardWords.test(s)
  if ((!otc && !ordinary) || exclude.test(s) || differentYear.test(s)) return out
  const lines = s.split(/[!?。;]+/).filter(Boolean)
  const hasOwnTax = lines.some(
    (x) => standardWords.test(x) && (!/住民税|[市町村県区都]民税/.test(x) || /所得税|確定申告/.test(x)),
  )
  if (
    !otc &&
    !hasOwnTax &&
    /住民税|[市町村県区都]民税/.test(s) &&
    !/(?:手取り|所得税|年収).{0,18}(?:と|、|及び)医療費(?:の)?控除|医療費(?:の)?控除額.{0,12}(?:と|、)(?:手取り|年収)/.test(
      s,
    )
  )
    return out
  const pick = (id: string, term?: RegExp) => {
    const hit = term?.exec(s)?.[0] ?? s.match(topic)?.[0] ?? otc?.[0]
    if (hit) rules.set(id, hit)
  }
  const both =
    !!otc &&
    (/通常(?:の|は|と|も|か|分|・|型)|一般の医療費控除|従来の医療費控除/.test(s) ||
      /医療費(?:の)?控除(?!の特例)/.test(s))
  const compareAmounts =
    both &&
    (compare.test(s) || (compute.test(s) && /と|や|・|それぞれ/.test(s))) &&
    !/(?:併用|申告後|選択後|修正申告|更正の請求|変更でき|いくらから|計算方法の違い)/.test(s)
  if (otc) {
    if (both || election.test(s)) guides.add('expense-election')
    if (prevent.test(s) || (!both && !compute.test(s) && !election.test(s))) guides.add('expense-action')
    if (
      compareAmounts ||
      (!both &&
        !election.test(s) &&
        !/いくら戻|いくら還付|何円戻/.test(s) &&
        (compute.test(s) ||
          /(?:申告者|自分|私|本人|家族|夫|妻|親|子供|子ども).{0,12}(?:健診|健康診断|取組|予防接種).{0,25}(?:使え|受けられ|足り|対象|適用)|(?:取組|健診|予防接種).{0,8}(?:本人|家族).{0,12}(?:だけ|のみ).{0,15}(?:足り|対象|適用|いい|良い)/.test(
            s,
          )))
    )
      pick('medotc', otcWords)
    if (compareAmounts) pick('medcost', /通常|医療費(?:の)?控除/)
  }
  if (!ordinary || (/医療費(?:の)?控除の特例/.test(s) && !both)) return out
  if (
    /ふるさと納税|ワンストップ|副業|副収入/.test(s) &&
    !directCost.test(s) &&
    !paper.test(s) &&
    !fund.test(s) &&
    !commute.test(s)
  )
    return out
  if (!otc && /(?:10|十)万円?(?:未満|以下|を超えない)の?医療費(?:で|でも|の)?控除/.test(s))
    guides.add('expense-amount')
  if (
    !otc &&
    /(?:インフルエンザ|疾病の予防|病気の予防|予防目的|予防のため|ワクチン|風邪の予防).{0,8}予防接種|予防接種(?:代|の費用|の料金)|予防(?:目的|のため)のワクチン/.test(
      s,
    ) &&
    !/治療目的|治療上|海外渡航|業務命令|後遺症|副反応|副作用|狂犬病/.test(s)
  )
    guides.add('expense-prevention')
  if (!otc && /高額療養費/.test(s) && /同じ|違い|ちがい|違う|違います|どう違|関係|併用|両方|区別/.test(s))
    guides.add('expense-insurance')
  if (!otc && /通常の医療費控除.{0,6}特例|特例.{0,6}通常の医療費控除/.test(s) && election.test(s))
    guides.add('expense-election')
  const hasNotice = notice.test(s)
  const hasDifference = hasNotice && difference.test(s)
  const hasPaper = (paper.test(s) || hasNotice) && storeGoal.test(s)
  const submission = hasPaper && (!otc || /通常/.test(s) || /医療費(?:の)?控除の(?:明細書|領収|書類)/.test(s))
  if (submission) {
    // A lost licence or a replacement certificate in another part of a
    // compound question says nothing about the state of the receipts.
    const paperwork = lines
      .filter((x) => paper.test(x) || notice.test(x) || /医療費控除|e-?tax|電子申告|マイナポータル/i.test(x))
      .join('。')
    if (
      /なくし|紛失|再発行|破棄した|捨て[たて]|失くし|e-?tax|電子申告|マイナポータル|XML|pdf|印刷|補記|何を書|記入例|書き方|どこに|いつから/i.test(
        paperwork,
      )
    )
      guides.add('expense-receipts')
    else pick('medfile', paper.test(s) ? paper : notice)
  }
  if (hasDifference && !/再発行|届かない|届きません|内訳を知|発行日|通知の時期|マイナポータル/.test(s)) {
    pick('mednotice', notice)
    guides.add('expense-statement')
  }
  if (
    !otc &&
    fund.test(s) &&
    (!settled.test(s) ||
      /補(?:てん|填|塡)後の(?:対象)?医療費(?:が|は|を|の|も)?(?:いくら|計算|何円|知り|試算|と(?:通常|控除))/.test(
        s,
      )) &&
    fundGoal.test(s) &&
    !/出産手当金|出産育児一時金|交通事故の|後遺障害|高額療養費.{0,9}(?:申請|上限|いくら|いつ)|保険金.{0,8}(?:税金|課税|相続|確定申告が必要)/.test(
      s,
    )
  ) {
    if (/未確定|確定してな|決まっていな|見込|まだ分から|後から|あとから|後日|申告後/.test(s))
      guides.add('expense-offset')
    else pick('mednet', fund)
  }
  const transport = lines.find(
    (x) =>
      commute.test(x.replace(/(?:ほかの|他の|別の)通院費(?:は|が)?[\d一二三四五六七八九]/g, '')) &&
      !/通勤|勤務先から|駐車違反|事業用/.test(x) &&
      (standardWords.test(x) ||
        /通院|病院|受診|入院|治療|診察|対象/.test(x) ||
        !/(?:違反|道路|反則金|申請|免許|事故|会社|出張)/.test(s)),
  )
  const mode = !!transport
  const kinds = Object.values(costKinds).filter((k) => k.test(s))
  if (!otc && mode) pick('medvisit', commute)
  if (
    !otc &&
    kinds.length &&
    !/インプラント|レーシック|介護サービス|自由診療|先進医療|健康食品の成分|薬機法/.test(s)
  ) {
    if (kinds.length === 1) pick('meditem', kinds[0])
    else guides.add('expense-covered')
  }
  if (
    !otc &&
    !kinds.length &&
    !mode &&
    /(?:何が|どこまで|どんな支出|どんな費用|どれが).{0,10}医療費控除|医療費控除.{0,10}(?:何が対象|どこまで対象|対象になる費用|対象となる費用|対象の一覧|対象の例)/.test(
      s,
    ) &&
    !/インプラント|レーシック|コンタクト|眼鏡|歯科|介護|がん|不妊|補聴器|高齢|美容|訪問|予防接種|保険外|ドック|対象外/.test(
      s,
    )
  )
    guides.add('expense-covered')
  const separate =
    /所得から(?:の控除額|いくら引)|医療費(?:の)?控除の?額(?:と|や|も|、)|医療費(?:の)?控除(?:は|を)?(?:どう)?計算(?!方法)|(?:通常の医療費控除額|医療費の?控除額(?:を|も|が|の|は)?(?:試算|いくら|計算|比較|知りたい|教えて|何円)|控除額も(?:知り|試算|計算|出し)|(?:ほか|それと|さらに|加えて).{0,10}控除額|医療費(?:の)?控除(?:も|を|の金額を)試算)/.test(
      s,
    )
  const other = rules.size > 0 || guides.size > 0
  if (
    !otc &&
    (!other || separate) &&
    directCost.test(s) &&
    !/医療費控除.{0,8}(?:還付され|還付額|還付金|いくら戻|何円戻|いくら返|税額が|計算方法|いくらから|いくら以上)|(?:入院給付金|保険金).{0,6}(?:相続|課税)|医療費(?:の)?控除の上限.{0,6}だけ|予防接種代|保険の給付|診断書代/.test(
      s,
    )
  )
    pick('medcost', /医療費(?:の)?控除|所得控除額|医療費/)
  if (
    !otc &&
    /医療費(?:の)?控除.{0,16}(?:還付され|手取り.{0,5}増|還付[額金]|いくら戻|何円戻|いくら返|税額がいくら)|医療費.{0,10}いくら(?:戻|返)|医療費(?:の)?控除の(?:計算方法|上限)/.test(
      s,
    ) &&
    !/住民税|時期|いつ|振込/.test(s)
  )
    guides.add('expense-amount')
  return out
}
