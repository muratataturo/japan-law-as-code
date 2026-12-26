import { sideJobRestriction } from '../../router/work-concerns.ts'
import { excludedAtWork, strongPressure, leaveRefused, renewAfterTerms } from './work-situations.ts'

// Short descriptions of events can name the purpose more clearly than a
// topic keyword. The observations below select a next question or a guide.
// They never supply salary, days, party, coverage or the effect of a notice.
const worker =
  /勤務|事業主|会社|社員|賃金|職場|上司|同僚|雇用|社長|労働者|職員|アルバイト|バイト先|パート|従業員|働[いくきか]/
const leave = /年休|年次有給|有給休暇|有休|有給(?!の?扱い)/
const dispute =
  /どこ.{0,6}相談|労働相談|相談(?:したい|先|窓口|する|しにく|しづら|できな|できます|すれば)|どう(?:すれ|した|したら|すべき|対応|対処|したら)|対応.{0,6}(?:すれ|とれ|取れ)|納得でき|困って|悩んで|困惑|従わ|我慢|体調|ストレス|つらい|辛い|どうしよう/
const exit =
  /辞めろ|やめろ|辞めて(?:くれ|もら|ほし|欲し)|退職(?:しろ|して(?:くれ|ほし|欲し|と(?:言わ|いわ))|を(?:求め|迫)|するよう)|退職届|辞表|退職願|退職勧奨/
const ownExit = /自分から|自分の都合|辞めたい|自己都合で辞め|自分で退職/
const shortTerm = /有期|雇用契約|労働契約|契約社員|期間.{0,4}(?:雇用|契約)|パート|アルバイト/
const dismissal = /解雇|クビ|辞めさせ|首にされ/
const overseas = /海外勤務|海外の会社|外国の法律|国外での勤務|外国法|国家公務員|地方公務員/
const injuries = /手術|けが|ケガ|怪我|病気|入院|持病|私傷病|療養/
const benefit = /傷病手当|補償|保障|生活費|手当|給付|収入.{0,5}(?:不安|心配)|生活.{0,8}困/
const problem =
  /ハラスメント|パワハラ|カスハラ|セクハラ|マタハラ|モラハラ|いじめ|イジメ|嫌がらせ|人格否定|仲間外れ|無視され|暴言|怒鳴ら|罵倒|叱責|口も?を?きいてくれな|文句を言われ/
const workSetting =
  /労働法|会社|職場|上司|同僚|先輩|管理職|部下|雇用|仕事|社内|バイト|勤務|働[いきく]|パワハラ|マタハラ|パワーハラ|カスハラ|カスタマーハラスメント/
const scenario =
  /された|されま|されて|言われ|受けて|受けま|受けた|(?:嫌がらせ|ハラ|暴言|罵倒|叱責|いじめ|人格否定)(?:を|に)(?:受け[、,]|受け続け|浴び|吐かれ|遭[いっ]|悩)|してくる|してきま|どうすれ|どう対応|どうしたら|つらい|困る|我慢|辞め|やめ|訴え|相談|助け|休職|しつこ|怖い|行けない|できません|できない/
const offsetClause = (q: string) =>
  /給料|給与|賃金|月給|バイト代|時給/.test(q) &&
  /ミス|違約金|罰金|弁償|賠償|破損|修理(?:費|代)|不良品|ペナルティ|損害額|事故の損害|レジ(?:の)?(?:金|過不足|不足)|ノルマ未達/.test(
    q,
  ) &&
  /天引|差し?引|引[いかくき]|(?:給料|給与|賃金)から.{0,9}弁償|徴収|罰金|控除|相殺/.test(q) &&
  (!/住民税|所得税|税金|源泉徴収|保険料|年金|社保|通勤手当|交通費|控除証明|事務ミス/.test(q) ||
    /違約金|罰金|ペナルティ|弁償|賠償|修理(?:費|代)/.test(q)) &&
  !/年末調整|自営業|個人事業|法人税|損金|所得控除|確定申告|委託契約|賃貸|敷金|利率/.test(q)
function clauses(q: string) {
  return q.split(/[。!?;]+/).filter(Boolean)
}
export const workPenalty = (q: string) => {
  const sentences = clauses(q)
  return sentences.some(
    (s, i) =>
      (offsetClause(s) && !/(?:理解|納得)(?:した|しました|できました)|分かりました|わかりました/.test(s)) ||
      (i > 0 &&
        /^(?:その分|そのため|そのせいで|すると|結局|今月|今回|その後|会社が|会社から|給料|給与|賃金|月給)/.test(
          s,
        ) &&
        /ミス|事故|修理|損害|不良品|レジ|ノルマ|破損/.test(sentences[i - 1]) &&
        !/税|年金|保険|年末調整/.test(s) &&
        offsetClause(sentences[i - 1] + s)),
  )
}
const mailClause = (q: string) =>
  /解雇|クビ/.test(q) &&
  /郵送|郵便|通知書を.{0,6}送|配達|発送|到達|解雇.{0,16}(?:届いていな|受け取ら|受取拒否|届いた|届きま)|所在不明|連絡が取れ/.test(
    q,
  ) &&
  !/離職票|証明書|解雇の撤回|解雇理由証明|退職届|郵便局で働|給与明細を|給与を受け取|配達員|配達業務/.test(q)
export const mailedDismissal = (q: string) => clauses(q).some(mailClause)

export function workplaceHelp(q: string) {
  if (overseas.test(q)) return {}
  const trouble = dispute.test(q)
  const actualHarm =
    problem.test(q) &&
    workSetting.test(q) &&
    (scenario.test(q) || trouble) &&
    !/(?:暴言|叱責|嫌がらせ|いじめ|ハラ)(?:を)?(?:受けたわけでは|受けてい|されてい)(?:な|ませ|ありませ)|学校で|同級生|クラスメート|配偶者から|夫から|妻から|親から|退職済みの家族|窓口の設置|防止措置|研修資料|研修動画|ハラスメント講習|研修を受け|研修で|研修会|相談員研修/.test(
      q,
    )
  const transfer =
    /配置転換|配転命令|転勤命令|異動命令|職種変更/.test(q) &&
    (worker.test(q) || /命じられ|させられ|配転命令|転勤命令|異動命令/.test(q)) &&
    trouble
  const minimum =
    /最低賃金|最低時給/.test(q) &&
    /より(?:も)?(?:安い|低い|少な)|下回|未満|最低(?:賃金|時給)以下|足りない|割[っる]|達していな/.test(q) &&
    trouble
  const pressureFacts = clauses(q)
    .filter((s) => !/迫られたわけでは|迫られてい(?:な|ませ)|退職勧奨(?:でな|ではな)|退職を迫られな/.test(s))
    .join('。')
  const compelled = exit.test(pressureFacts) && !ownExit.test(q)
  const trialExit = compelled && /試用(?:中|期間)|本採用/.test(q)
  const midTerm =
    shortTerm.test(q) &&
    dismissal.test(q) &&
    /契約(?:の)?(?:途中|期間(?:内|中))|期間(?:の)?途中|中途解雇|満了前/.test(q)
  const pressure =
    (trialExit ||
      (midTerm && compelled) ||
      (compelled && /就業規則|休職|退職を迫|退職勧奨|会社から|上司に|社長から/.test(q))) &&
    trouble
  const saleLeave =
    leave.test(q) &&
    /消化できな|未消化|取れなかった|残り|残っ|使えな|残日数|使わなかった|取得できなかった/.test(q) &&
    /(?:手当|お金|金銭|現金|給与|賃金|金額).{0,10}(?:精算|清算|払|請求|換え|替え|もら)|換金|現金化|買い?(?:取|上|あげ)/.test(
      q,
    ) &&
    !/退職金|休業手当|失業手当/.test(q)
  const requestedLeave =
    leave.test(q) &&
    /希望(?:する|した|の)?日|取りたい日|指定(?:した)?日|休みたい日|希望通り|希望どおり|申(?:し)?入れ|申請(?:したら|しても|を)/.test(
      q,
    ) &&
    /取れな|取得できな|休めな|却下|拒[否ま]|断ら|認めてくれ|ダメ|駄目|受け入れてもらえ|認められな|認めてもらえ/.test(
      q,
    ) &&
    !/育児休業|介護休業|時間単位|半日|病気休暇|付与されな/.test(q)
  const breakOutside =
    /休憩(?:時間|中)?|昼休み/.test(q) &&
    /外出(?:願|届|して|し|を|は|に|の|したい|でき|する|禁止|許可)|(?:社|工場|会社|職場|建物|事業場)(?:から|を|の)?(?:外|出)/.test(
      q,
    ) &&
    /許可|届(?:け|出)|外出(?:願|届)|いけま|禁止|自由|認め|断ら|だめ|いけない|必要|無断|上司/.test(q) &&
    !/外出先|休憩所|労災|通勤災害|休憩時間外|運転/.test(q)
  const renew =
    shortTerm.test(q) &&
    /契約(?:の)?更新(?:は|が|を)?(?:ない|なく|ありませ|されな|無し|しない|なし)|契約.{0,7}次(?:回)?(?:で|は|の)?(?:最後|終了|更新しない)|もう更新(?:できない|しない)|次の契約(?:は|が)?ない/.test(
      q,
    ) &&
    !/住宅|携帯|賃貸|アパート|マンション|家賃|テナント|不動産|顧客|リース|請負契約|保険の更新/.test(q)
  const conversion =
    shortTerm.test(q) &&
    /無期(?:労働)?契約.{0,9}転換|無期(?:労働)?転換|無期(?:雇用)?に(?:変え|切り?替)/.test(q) &&
    /何年|何回|申し込|申込|条件|要件|義務|転換しなけれ|必要|対応|いつから|可能|できる|できます/.test(q) &&
    !/賃貸|転換後.{0,8}(?:賃金|給料|労働条件)|通知書の記載|申込書の(?:様式|書き方)/.test(q)
  const fixedHours =
    (!clauses(q).some(sideJobRestriction) ||
      /就業規則.{0,18}(?:就業時間|労働時間|始業|終業|シフト).{0,9}(?:記載|書|定め)/.test(q)) &&
    /就業時間|労働時間|始業|終業|不定期|まちまち|一定でない|シフト/.test(q) &&
    /パート(?!ナー)|短時間労働者|アルバイト/.test(q) &&
    /就業規則/.test(q) &&
    /どう|規定|定め|記載|書け|作れば/.test(q)
  const parentPressure =
    /育児休業(?!給付)|育休(?!給付)/.test(q) &&
    /取らないで|とらないで|取るな|休まれると困|やめてほしい|控えてほしい|人が足りないから|取得を控え|申出を撤回|取ってほしくない/.test(
      q,
    ) &&
    !/配偶者が|配偶者から|夫から|妻から|給付金|産後パパ育休/.test(q)
  const overLimit =
    /育児中|育児のため|子育て|子を養育|子どもが|保育園|幼稚園|就学前/.test(q) &&
    /残業|所定外労働/.test(q) &&
    /免除|断(?:れる|って)|しないで|なしに|拒否|したくない/.test(q) &&
    !/残業代|割増|免除の書類|免除.{0,5}申請先/.test(q)
  const careWage =
    /介護休[業暇]/.test(q) && /有給/.test(q) && /無給/.test(q) && !/年次|年休|有給休暇|有休|何日付与/.test(q)
  const discipline =
    /懲戒解雇/.test(q) &&
    !/就業規則の書き方|退職金|失業給付|離職票|予告除外|何日前|予告手当|解雇理由証明/.test(q)
  const compensation =
    /不当解雇/.test(q) &&
    /損害賠償|慰謝料/.test(q) &&
    /請求|裁判|訴訟|相場/.test(q) &&
    !/正当|有効|無効|解雇できる/.test(q)
  const substitute =
    /代休|休日出勤の代わり/.test(q) &&
    /休日(?:に)?(?:勤務|労働|出勤)|法定休日/.test(q) &&
    /休日出勤手当|休日手当|割増|割り増|上乗せ/.test(q) &&
    /出ない|支払|必要|払われ|もらえ|もらって|つかない|未払|不足|何%/.test(q)
  const jobLoss =
    /解雇|クビ|会社(?:の)?都合|倒産/.test(q) &&
    /失業(?:保険|手当|給付)|基本手当/.test(q) &&
    /(?:失業(?:保険|手当|給付)|基本手当)(?:の給付)?(?:について|を|は)?(?:教えて|どうなる|知りたい)|受給.{0,8}(?:期間|日数)|何日もらえ|もらえる期間/.test(
      q,
    ) &&
    !/日額|金額|いくら|いつ振|手続|給付制限|申請|離職票|自己都合|就職した/.test(q)
  const sick =
    injuries.test(q) &&
    /休職|欠勤|会社を休|仕事を休|休業/.test(q) &&
    /無給|給与.{0,6}出な|給料.{0,5}もらえな|収入がな/.test(q) &&
    benefit.test(q) &&
    !/労災|業務中|仕事中|通勤中|仕事が原因|妊娠|出産|有給休暇|業務上|勤務中|会社の都合|業務災害|退職後|扶養/.test(
      q,
    )
  return {
    penalty: workPenalty(q),
    mailed: mailedDismissal(q),
    actualHarm:
      actualHarm ||
      excludedAtWork(q) ||
      /(?:セクハラ|性的嫌がらせ).{0,28}(?:退職|休職|上司|追い込まれ)/.test(q),
    transfer,
    minimum,
    trialExit,
    midTerm: midTerm && compelled,
    pressure: pressure || strongPressure(pressureFacts),
    saleLeave,
    requestedLeave: requestedLeave || leaveRefused(q),
    breakOutside,
    renew: renew || renewAfterTerms(q),
    conversion,
    fixedHours,
    parentPressure,
    overLimit,
    careWage,
    discipline,
    compensation,
    substitute,
    jobLoss,
    sick,
  }
}
