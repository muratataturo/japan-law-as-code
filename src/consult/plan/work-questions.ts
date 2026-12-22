import { asksNightPay } from './night-work.ts'
import { businessReasonOnly, forbiddenDismissal } from './employment-context.ts'

// Match the requested decision, not every legal noun in the narrative.
// Use the original expression as the visible trigger and for topic ordering.
const standard = /労働基準法|労基法|法令|法定|法律/
const work =
  /(?:私|社員|職員|従業員|労働者|パート|バイト|店員|会社|使用者|職場|勤務|仕事|雇用|雇い|雇って|働[いくきかけ])/
const dismissed = /解雇|クビ|首に(?:する|なっ|され)/
const sudden =
  /(?:突然|いきなり|急に|即日|今日(?:付け?)?|予告なし[でに]?|事前の?予告なく).{0,14}(?:解雇|クビ)|(?:今日|明日|あした)(?:で|から).{0,7}(?:辞め|来な[くい]|来るな|クビ|解雇|もう来|出社しなく)/
const shortNotice =
  /[0-9一二三四五六七八九十]+日(?:以[上内])?前.{0,5}(?:に)?(?:解雇の?)?予告|予告(?:の)?(?:日数|期間)(?:が|は|の)?(?:短|何日|足り|不足|[0-9一二三四五六七八九十]+日)/
export const noticeTiming = (q: string) =>
  dismissed.test(q) &&
  !businessReasonOnly(q) &&
  (sudden.test(q) ||
    shortNotice.test(q) ||
    /(?:たった今|急に|いきなり|突然).{0,15}来なくて(?:いい|よい)/.test(q)) &&
  !/証明書|離職票|解雇予告除外認定|解雇の?撤回|懲戒解雇|賠償請求|慰謝料/.test(q)
export const arbitraryDismissal = (q: string) =>
  dismissed.test(q) &&
  !/(?:制限|禁止).{0,35}(?:以外|除い)|解雇(?:制限|の?禁止)を除/.test(q) &&
  (forbiddenDismissal.test(q) ||
    /どのような場合でも|どんな(?:場合|理由|とき)でも|いつでも|自由に|どのような事情でも|無条件で|禁止される(?:時期|期間|場合)|制限される(?:時期|期間|場合)/.test(
      q,
    ))
const noCap =
  /無制限|青天井|何時間(?:で|して|させて)?も|いくらでも|制限(?:が|は)?な[いく]|上限(?:が|は)?な[いく]|際限なく/
export const unlimitedWork = (q: string) =>
  /残業(?!代|手当)|時間外労働|(?:36|三六|サブロク)協定/.test(q) &&
  noCap.test(q) &&
  !/裁量労働|研究開発|高度プロ|適用除外/.test(q) &&
  (!/残業代|割増賃金/.test(q) || /上限|無制限|時間制限|何時間でも(?:いい|よい|働)/.test(q))
// 勤務時間 can also mean office opening time or a contractual schedule.
const workingLimit = (s: string) =>
  s
    .split(/[。!?;]|それと|別件/)
    .some(
      (q) =>
        /働く時間(?:は|の|には)?(?:法定の?|法律上の?)?(?:上限|何時間まで|限度)|(?:勤務|実働)時間(?:の|は|の法定|の法律上の|に|にも|には|って)?(?:法定の?|法律上の?)?(?:上限|限度|何時間まで|制限)|(?:法律|労基法|労働基準法)(?:で|上|では).{0,10}(?:勤務|実働)時間.{0,10}何時間/.test(
          q,
        ) &&
        !/時間外|所定外|残業の|所定勤務|総勤務|夜勤の|連続勤務|深夜勤務|休日勤務|運転手|自動車運転|育児|介護|未成年|高校生|公務員|教員|医師|留学|在留|許可|扶養|社会保険|契約の|契約上|契約書|就業規則の|シフト表|営業時間|求人|窓口|副業|兼業|変形|裁量労働|インターバル|フレックス|月の|年間|1か月/.test(
          q,
        ),
    )
const generalHours =
  /労働時間(?:について|の|に関する|って|は|に)?(?:の)?(?:基本(?:的な?)?|一般的な|通常の|普通の|原則の?)?(?:決まり|きまり|規定|ルール|原則|上限|何時間)|(?:労働時間|働かせて).{0,10}何時間まで|(?:1|一)日(?:の|に)?(?:実)?労働時間[もがはを]?[0-9一二三四五六七八九十]+時間(?:に|と|で|って).{0,30}(?:問題|違反|違法|大丈夫|いい|良い)/
const specialHours =
  /変形労働|みなし労働|裁量労働|フレックス|平均すると|通算|時間を合算|勤務間インターバル|協定届|勤怠|短時間勤務|副業|兼業|上限規制の?適用除外/
const holidays = /(?<!祝)(?<!振替)(?<!振り替え)休日(?!労働|出勤|手当|料金|加算|ダイヤ|割引|診療|割増)/
const frequency =
  /(?:休日|休み)(?:が|は|を)?(?:全く|一切|まったく|ひとつも|1日も|一日も|ほとんど)?(?:な[いく]|無[いく]|ありません|ありませ[んか]|もらえな|とれな|取れな|与え(?:ず|な|ていな))|(?:4|四)週(?:間)?.{0,12}(?:4|四)日.{0,5}(?:休日|休み)|(?:休日|休み)(?:を|は|が)?.{0,5}(?:毎週|週に|週[1一]|毎[月週]に)|休日(?:について|に関する|の|は)(?:の)?(?:決まり|きまり|ルール|原則|規制|規定|最低|何日)/
const listTerm = '(?:法定労働時間|労働時間|実働時間|勤務時間|法定休日|休日|休み|休憩時間|休憩)'
const commonGoal = new RegExp(
  '(?<!時間外|総|休日|振替|深夜)' +
    listTerm +
    '(?:(?:と|や|及び|ならびに|、|,|・|それと|および)' +
    listTerm +
    '){1,4}(?:それぞれ)?(?:について|に関する|の|って|は)?(?:の)?(?:基本的?な?|法定の|最低限の|どういう|どんな)?(?:決まり|きまり|規定|ルール|最低基準|基準|制限|原則|法定の長さ)',
)
function sharedSchedule(q: string) {
  const clause = q.match(commonGoal)?.[0]
  if (
    !clause ||
    !(/労働|法定|実働/.test(clause) || work.test(q) || standard.test(q)) ||
    /勤怠|官公庁|営業時間|当店の|求人票|契約書|在庫|教えてもらえ|所定の|シフト表|募集要項|運賃|会社独自/.test(
      q,
    )
  )
    return
  return clause
}
const employerStop =
  /(?:会社|店舗|店|雇用主|使用者|事業主|勤め先|勤務先|経営者|社長)(?:から|が|の|側の)?(?:都合|事情|指示|命令|判断|臨時休業|休業(?:して|で|中|を命|のため))|仕事(?:が|は|量が)?(?:少な|無[いく]|な[いく]|減っ)|受注減|客(?:足)?が(?:な[いく]|少な|減っ)|シフト(?:を|が)?(?:削られ|カット|なくなっ|減らされ)/
const shutdown =
  /休業(?!給付)|休ま(?:せ|され)|休めと|休み(?:を|に|と)|休まないと|自宅待機|休んだ|出勤停止|休店|臨時休業|シフト(?:カット|を(?:削られ|減らされ))/
const missingWage = /賃金|給料|給与|手当|無給|補[償填]|保障|バイト代|時給|支払い|お金/
const unrelatedStop =
  /自己都合|退職|解雇|ストライキ|産前|産後|育[児休]|介護|傷病手当|労災|雇用保険|助成金|支援策|休業補償給付/
export const extraPay = /残業(?:代|手当)|時間外手当|割り?増し?賃金/
const premiumGoal =
  /支払(?:い|う|わ|って)|払う必要|払って[いなも]|払わなくて|もらえ|貰え|つかない|出ない|どうな[りる]|ルール|決まり|義務|規定|必要か|発生|の有無|について教え/
export const annualPremium = (s: string) => /年俸/.test(s) && extraPay.test(s)
const premiumOutside =
  /計算|いくら|何円|金額|未払|時効|基礎額|みなし|固定残業|込みの|含めた|請求|不払|税金|課税|源泉|手取り|社会保険|判例|支払日|支払時期|支払(?:い|う)?方法|分割|免除申請|支払調書/
const shortfall =
  /一部しか|全額.{0,5}(?:もらえ|払われ|出てい|支給されてい)(?:ず|な)|足りない|一部(?:が|を)?(?:不足|不払|未払)|半分しか|満額.{0,6}(?:もらえ|出てい|払われ)/
// A severance payment scheduled on payday is not unpaid ordinary pay.
const missingPay =
  /未払|不払|未精算|(?:払(?:われ|ってくれ|ってもらえ)|支給され|振り?込まれ|入金され|もらえ|貰え|受け取れ|払わ)(?:てい|て|ておら)?(?:な|ず|ません)/
const salaryOwed =
  /(?:給料|給与|賃金|月給|バイト代)(?!支払日|日|明細|計算|台帳|所得|振込日|振り込み日|の支払日|の支給日)/
function missingAfterExit(s: string) {
  return s
    .replace(
      /(?:未払(?:い)?|不払(?:い)?|未精算)(?:で(?:は|も)?|じゃ)(?:ない|な[くか]|ありません)|(?:もらえ|払われ|受け取れ)ない(?:わけ|訳)?(?:では|じゃ)ない/g,
      '',
    )
    .split(/[。!?;、,]|別件で/)
    .some(
      (clause) =>
        salaryOwed.test(clause) &&
        missingPay.test(clause) &&
        (!/退職金|退職手当/.test(clause) ||
          /(?:給料|給与|賃金|バイト代)(?:と|も|や|及び)退職(?:金|手当)|退職(?:金|手当)(?:と|も|や|及び)(?:給料|給与|賃金|バイト代)/.test(
            clause,
          )) &&
        !/辞めさせて|休ませて|退職させて|認めて|もらえないと聞|支払われている/.test(clause),
    )
}
const afterWork =
  /退職(?!金|手当|所得|勧奨|相談|届|願)|辞め(?:た|て|ました|る(?:時|とき|際))|離職(?:後|した|しました)|退社(?:後|した|しました)/
export const partialPremium = (s: string) =>
  extraPay.test(s) &&
  shortfall.test(s) &&
  /夜間|深夜|休日|夜勤|時間外|残業/.test(s) &&
  !/いくら|何円|額を計算|請求|時効|労働審判|固定残業|みなし|税金|基礎賃金/.test(s)
const poorPay = /(?:給料|時給|賃金|給与|バイト代)(?:が|も|は|を)?(?:安[いく]|低[いく]|少な[いく])/
const minimumAmount =
  /(?:給料|時給|賃金|給与)(?:の)?(?:額|金額|水準|下限).{0,25}(?:法律|労働基準法|労基法|規制|最低限|法的な制限)/
export const shiftSwap = /振り?替え?休日|休日の?振り?替え?|振り?休/
export const workSwap = (q: string) =>
  shiftSwap.test(q) &&
  /代休|休日手当|割増|勤務|出勤|休日労働|振替出勤|会社|職場|法定休日|労働者|労基法|労働基準法/.test(q)
export const postedRules =
  /(?:就業規則|社内規則).{0,55}(?:自由に(?:見る|読)|見ること|見せ|見られ|見せて|見たい|周知|閲覧|掲示|配布|備え?付け|金庫|コピー|どこにある)|(?:周知|閲覧|見せて).{0,12}就業規則/
export const leaveWage =
  /(?:年次有給休暇|年休|有給休暇|有休|有給)(?:を?(?:取[っる]|とっ|取得|消化|使っ)(?:た|した|する|したとき)?|中)?(?:日|分|時|期間)?(?:の|にもらえる)?(?:賃金|給料|給与|日給|時給|手当)/
export const partialDesignation = (s: string) =>
  /(?:半日|時間)(?:単位)?(?:の)?(?:年休|有休|年次有給休暇|有給休暇)/.test(s) &&
  /時季(?:の|を)?指定|指定すべき|取得義務/.test(s) &&
  /控除|差し引|含(?:め|む|ま)|カウント|数え|算入/.test(s)

export const rulesThreshold =
  /(?:作成|届[け出]).{0,6}(?:人数基準|人数要件|何人|何名)|(?:従業員|社員|常時|職員)?何[人名](?:から|以上).{0,15}(?:作る|作成|届[け出]|就業規則)|就業規則.{0,12}(?:何人|何名|作成義務|届出義務|作る必要|必要な人数)/
export const daysRequired =
  /(?:法定休日|最低限(?:の)?休日).{0,6}(?:何日|日数|最低日数)|(?:最低何日|何日必要).{0,8}法定休日/
// The label "shift work" supplies neither the worker's agreed schedule nor
// the legal reason for cancelling it. Never supply either as a numeric fact.
export function changedShift(s: string) {
  if (
    !/シフト/.test(s) ||
    !/シフト(?:勤務|の勤務|の時間|表)?(?:が|の|を|は|に)?(?:一方的に|急に|突然|直前に|丸[1一]日|半日だけ|[0-9一二三四五六七八九]時間(?:分)?)?(?:削[らる]|減[らる]|カット|短縮|取消|取り消|キャンセル|入れてもらえな|なくな|無くな|変更)|シフト.{0,10}(?:休まされ|休業手当)/.test(
      s,
    )
  )
    return
  if (
    /シフトキー|シフトレバー|シフト制の求人|自己都合|本人希望|自分から|自分で希望|補助金|助成金|海外勤務/.test(
      s,
    )
  )
    return
  if (!missingWage.test(s) && !/補償|休業手当|同意|勝手に|変更しても|一方的|拒否/.test(s)) return
  if (
    /未確定|決まっていな|確定していな|確定前|確定か不明|一部の時間|部分休業|時間短縮|早上がり|早退|半日だけ|[0-9一二三四五六七八九]時間(?:分)?(?:削|減|短縮)|希望シフト/.test(
      s,
    )
  )
    return 'review'
  if (
    /(?:確定済み|確定後|確定した|決まっていた|決まった|合意済み)/.test(s) &&
    /(?:終日|丸[一1]日|[一1]日(?:全部|まるごと))/.test(s)
  )
    return 'full'
  return 'ask'
}
export function employmentIntents(s: string, topics: Map<string, string>, remove: (id: string) => void) {
  const offer = (id: string, evidence: RegExp) => {
    const cue = s.match(evidence)?.[0]
    if (cue && !topics.has(id)) topics.set(id, cue)
  }
  if (
    /(?:労働時間|実働時間)(?:の上限|の原則|の最低基準)(?:と|や|、|,)法定休日(?:は|も|について)?(?:教えて|知りたい|[?。]|$)|法定休日(?:と|や|、|,)(?:労働時間|実働時間)の(?:上限|原則|最低基準)/.test(
      s,
    ) &&
    !specialHours.test(s)
  ) {
    offer('hours', /労働時間|実働時間/)
    offer('dayoff', /法定休日/)
  }
  const schedule = sharedSchedule(s)
  if (schedule && !specialHours.test(s)) {
    for (const [id, re] of [
      ['hours', /労働時間|勤務時間|実働時間/],
      ['dayoff', /法定休日|休日|休み/],
      ['break', /休憩/],
    ] as const) {
      const subject = schedule.match(re)?.[0]
      if (subject && !topics.has(id)) topics.set(id, subject)
    }
  }
  if (workingLimit(s)) offer('hours', /勤務時間|実働時間|働く時間/)
  if (
    afterWork.test(s) &&
    missingAfterExit(s) &&
    !/退職金だけ|退職金のみ|時効|請求先|相談先|請求書|源泉徴収|離職票|立替払|未払賃金の計算/.test(s)
  )
    offer('finalpay', salaryOwed)
  if (partialPremium(s)) offer('premium', extraPay)
  if (asksNightPay(s)) offer('premium', /深夜|夜勤/)
  if (noticeTiming(s)) offer('notice', dismissed)
  if (dismissed.test(s) && /(?:予告.{0,9}制限|制限.{0,9}予告)(?:期間|時期|はいつ)|解雇制限期間/.test(s))
    offer('protection', /制限/)
  if (/就業規則/.test(s) && rulesThreshold.test(s)) offer('regulations', /就業規則/)
  if (daysRequired.test(s)) offer('dayoff', /法定休日|休日/)
  if (arbitraryDismissal(s)) offer('protection', dismissed)
  if (dismissed.test(s) && /解雇(?:の)?予告(?:の)?期間/.test(s) && !/民法|時効|起算日|期間の末日/.test(s))
    remove('period')
  if (
    generalHours.test(s) &&
    !specialHours.test(s) &&
    !/(?:時間外|所定外|総|深夜|休日)労働時間|労働時間の?(?:管理|把握)|時間外労働の上限規制/.test(s)
  )
    offer('hours', /労働時間|働かせて/)
  if (
    holidays.test(s) &&
    frequency.test(s) &&
    (work.test(s) || standard.test(s) || /企業|法定休日|(?:4|四)週|毎週|週に/.test(s)) &&
    !/産休|介護|育児|旅行|予約|国民の祝日|カレンダー/.test(s)
  )
    offer('dayoff', holidays)
  const shift = changedShift(s)
  if (unlimitedWork(s)) offer('overtime', /残業|時間外労働|(?:36|三六|サブロク)協定/)
  if (shift && shift !== 'full') remove('suspension')
  else if (
    (shift === 'full' || (employerStop.test(s) && shutdown.test(s))) &&
    missingWage.test(s) &&
    !unrelatedStop.test(s)
  )
    offer('suspension', /休業|休ま|休み|自宅待機|休んだ|休め|休店|シフト/)
  // A question about the yearly pay arrangement alone gets its legal
  // explanation. A request about hours worked also needs the rate bands.
  const worked =
    /(?:何|何十|\d{1,3})時間(?:以上|も|の|を超えて|を超える)?(?:残業|時間外)|(?:残業|時間外労働).{0,10}(?:何|\d{1,3})時間|法定休日|深夜労働/.test(
      s,
    )
  if (extraPay.test(s) && premiumGoal.test(s) && !premiumOutside.test(s) && (!annualPremium(s) || worked))
    offer('premium', extraPay)
  if (
    (minimumAmount.test(s) ||
      (poorPay.test(s) && /雇[っいうわ]|違法|違反|合法|労基|問題|大丈夫|同意|合意/.test(s))) &&
    !/賃金差|差別|派遣|不平等|控除|同一労働|年金|雇用保険|休業手当|平均賃金/.test(s)
  )
    offer('wage', /給料|時給|賃金|給与|バイト代/)

  if (
    workSwap(s) &&
    !/(?:祝日法|国民の祝日|カレンダー|[0-9]+月[0-9]+日).{0,12}(?:休日|祝日)|(?:祝日|休日)はいつ/.test(s)
  )
    remove('holiday')
  if (
    /就業規則/.test(s) &&
    /退職願|退職届|退職の?(?:承認|承諾|手続|許可)|辞める(?:際|時|手続)|会社の(?:承認|承諾)/.test(s) &&
    !rulesThreshold.test(s) &&
    !/作成義務|届出義務|作らなければ|作成が必要/.test(s)
  )
    remove('regulations')
  if (postedRules.test(s) && !rulesThreshold.test(s) && !/作らなければ|作成が必要/.test(s))
    remove('regulations')
  if (/休業手当/.test(s) && /支援策|支援制度|補助金/.test(s) && !/最低|何割|何%/.test(s)) remove('suspension')
  if (
    /定年/.test(s) &&
    /継続雇用制度/.test(s) &&
    /無効|有効|導入した(?:こと|という)|適法|選択(?:制|する)|要件を満た/.test(s) &&
    !/定年.{0,10}何歳/.test(s)
  )
    remove('retirement')
  if (
    /(?:特定|産業別).{0,10}最低賃金/.test(s) &&
    /該当|対象|適用される業種|何業/.test(s) &&
    !/最低賃金額|いくら|何円/.test(s)
  )
    remove('wage')
  if (
    /最低賃金/.test(s) &&
    /誰が|だれが|決定方法|決め方|どのように決|どう決ま|審議会/.test(s) &&
    !/いくら|何円/.test(s)
  )
    remove('wage')
  if (/休憩(?:時間)?.{0,8}(?:分割|分け[てる]|細切れ)/.test(s) && !/合計|何分|足り|最低/.test(s))
    remove('break')
  if (partialDesignation(s) && !/あと何日|残り.{0,4}何日/.test(s)) remove('designation')
  if (
    (leaveWage.test(s) ||
      /(?:年休|有休|有給)(?:休暇)?(?:の|を)?(?:年に?)?5日(?:の)?(?:付与|取得|消化)義務/.test(s)) &&
    !/付与日数|何日(?:付与|もらえ|取れ)|比例付与|年休(?:は|が)何日/.test(s)
  )
    remove('leave')
}
