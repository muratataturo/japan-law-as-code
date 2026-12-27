import { ruleMissing, weeklyRest, speakerDecision } from './work-situations.ts'
import { pathRequest } from '../../router/bicycle.ts'
import {
  rulesThreshold,
  daysRequired,
  noticeTiming,
  arbitraryDismissal,
  unlimitedWork,
} from './work-questions.ts'
import { separateTaxRequests } from './tax-questions.ts'
import { familyLoan } from './family-transfer.ts'
import { salarySubject } from './context-goals.ts'
import { pensionPurposes } from './pension-purposes.ts'

// A topic word can describe context rather than the user's request. Only start
// an intake when its questions can actually resolve the requested issue.
type Boundary = { purpose: RegExp; elsewhere: RegExp; message: string }
const paperwork =
  /申告書|申請書|明細書|証明書|源泉徴収票|源泉徴収義務|支払調書|調査票|個人番号|マイナンバー|添付書類|必要な?書類|手続(?:き)?方法|提出(?:先|方法)|記載|書き方|記入|届出先|登録方法/
const valuation =
  /評価(?:額|方法|基準|時点|する|し|でき|され|の方法)|時価|純資産価額|路線価|宅地等|土地の価額|資産の価額|課税価格に?算入/
const relief =
  /納税猶予|(?:の|に係る|について)(?:税額)?(?:軽減|特例|減免|免除)|特例の(?:適用|対象|要件)|小規模宅地|(?:農地|事業承継)等?|非課税(?:の|枠|に|とな|財産|とし)|控除(?:を)?(?:でき|の対象|の適用|を適用)|(?:控除|加算)の規定|相続時精算課税|繰り?越す|外国税額/
const taxProcess =
  /源泉徴収|還付(?:金|申告|され)|納付(?:期限|方法|先)|申告(?:先|期限|方法)|税法上|消費税(?:では?|について|の取扱)|税務上|課税関係|課税対象|課税上|課税されるか|猶予期限|取得費加算|譲渡所得|特別徴収|天引き.{0,12}(?:変更|やめ|止め)/
// An event may be taxable, while the question only asks which tax applies.
// These phrases describe recognition, valuation or special treatment before
// any tax base is available. A separate request for an amount is kept below.
const taxability =
  /課税処分|滞納処分|更正処分|税の更正|税務処分|税務署.{0,14}(?:不服|審査請求|処分)|税の?(?:審査請求|不服申立)|課税(?:問題|財産|の取扱|の対象|[はがを]|され|しな|にな|とな)|非課税財産|税法の?基本通達|税額を控除すること|税額控除の?(?:対象|適用|可否)|加算税|延滞税/
const transfer =
  /外国税額|外国.{0,5}税額|[A-Zア-ン]国(?:在住|の贈与税|の相続税)|税額を控除|海外不動産|所得税額控除|非居住者|贈与税額控除|他国|準拠法|医療法人|相続税法の?基本通達/
const benefitOther =
  /弔慰[金料]|退職慰労金|退職給与規程|返還(?:する|した|され|しな)|支給.{0,10}確定|いつ確定|支給時期|債務を?控除|債務.{0,28}控除|株(?:式|当たり)|純資産|負債|損金|経費|勘定科目|貸借対照表|保険契約者|保険金受取人|受取人の?変更|何税|税金の種類|法人契約|課税対象(?!額|金額)/
const classifyIncome =
  /非課税所得|免税条項|租税条約|所得税の免税|外国人.{0,12}(?:学生|留学|就学|給与)|留学生|非居住者|法人税|損益通算|必要経費|損失を?|売却損|所得税の?申告|満期保険金|解約返戻金|(?:生命|養老)保険の?(?:満期|解約)|弔慰金|電子帳簿|スキャナ(?:ー)?保存|撮影タイプ|検索機能|電子取引|住民税の?非課税(?:世帯|証明|者|の|等|」)|所得要件|就学支援|奨学金/
const taxes =
  '税務手続・財産の評価・特例の適用は個別に確認してください。ここでは条件を確認できた税額の計算を扱います。'
const procedure = '書類や申請手続の判断は扱っていません。期限や年齢など、確かめたい条件を指定してください。'
function any(...patterns: RegExp[]) {
  return new RegExp(patterns.map((r) => '(?:' + r.source + ')').join('|'))
}
const fileOrRelief = any(paperwork, valuation, relief, taxProcess)
const timeOfBirth = /何歳|何才|年齢|未満|才から|歳から|何年生|何年生まれ|いつから|適齢/
const election: Boundary = {
  purpose: any(timeOfBirth, /選挙権|被選挙権|誕生日|投票できる年/),
  elsewhere: /期日前投票|不在者投票|投票(?:率|場所|時間|方法|手続|の仕方)|開票|供託金|公示日|選挙運動/,
  message: '投票の場所や手続、期日前投票の期間は扱っていません。選挙に関する年齢の要件を確認できます。',
}
function familyLeaveBoundary(name: string): Boundary {
  const topic: Record<string, string> = {
    産前休業: '産前|産休',
    産後の就業制限: '産後(?!パパ)|出産後|産休',
    産後パパ育休: 'パパ育休|出生時(?:の)?育児休業',
    子の看護等休暇: '看護等?休暇',
    介護休暇: '介護休暇',
    介護休業: '介護休業(?!給付)',
    育児時間: '育児時間|授乳休憩',
  }
  return {
    purpose: new RegExp(
      '^(?=.*(?:' +
        topic[name] +
        '))(?=.*(?:何日|日数|いつから|いつ使|回数|何回|何週間|何か月|働ける|何分|いつまで|分割|上限|復帰|違い|どう違))',
    ),
    elsewhere: any(
      new RegExp('(?:' + topic[name] + ').{0,16}?(?:' + paperwork.source + ')'),
      /受験資格|実務経験|医療費控除|支援サービス|産後.{0,19}(?:サポート|サービス|育児支援|相談先|ケア)|手伝って|託児|ベビーシッター|家事代行|自衛官|公務員の身分|^産前[・とや、]産後のこと|社会保険|保険料|出産手当金|育児休業給付|介護休業給付|休業補償給付|給付金|賃金の支払|給与の扱い|有給ですか|有給にし|有給か|無給ですか|手当の申請|申出期限|申請期限|いつまでに申し出|申請はいつ|申請(?:に|には|するには|で)何が必要|申し?出の方法|取得率|助成金|取得状況|調査結果|統計|取得を理由に|ハラスメント|不利益取扱い|育児時間の給与/,
    ),
    message:
      '休める日数や期間の判定と、給付・保険料の条件は別です。勤務先の待遇や申請書類は個別に確認してください。',
  }
}
function ageBenefit(benefit: string): Boundary {
  return {
    purpose: /(?:老齢|基礎|厚生|国民)年金.{0,12}(?:何歳|何年|何か月|要件|条件|受給資格)/,
    elsewhere: any(
      paperwork,
      /特別支給|在職老齢年金|支給停止|加給年金|年金額|年金の額|受給額|いくら(?:貰|もら|受け取|変)|受け取りながら|受給しながら|年金基金|年金の計算方法|手続き?|繰り?[上下]/,
    ),
    message:
      benefit + 'は原則の受給年齢と期間を扱います。特別支給、金額や手続きは年金事務所でご確認ください。',
  }
}
const limits: Record<string, Boundary> = {
  pensionbase: ageBenefit('老齢基礎年金'),
  pensionwork: ageBenefit('老齢厚生年金'),
  pensionpay: {
    purpose: /振り?込み?日|定期振込|入金日|支払日|支給日/,
    elsewhere: any(
      paperwork,
      /年金基金|企業年金|振り?込み?(?:先|口座)|障害年金|遺族年金|個人年金|初回|支給停止|振り?込まれない/,
    ),
    message: '通常の老齢基礎年金の定期振込を扱います。初回入金や口座変更は年金事務所で確認してください。',
  },
  national: {
    purpose: /国民年金.{0,12}(?:加入対象|何歳|何号|入れる|加入しな|加入する必要|加入義務)/,
    elsewhere: any(
      paperwork,
      /加入(?:の)?(?:手続|届|証明|記録|履歴|番号|方法|の仕方|するには|の流れ)|年金手帳|届出|加入期間の確認|加入記録|年金番号|保険料免除|障害年金|遺族年金|法人|外国人の脱退一時金|免除を受け|住民票|資格取得届|年金事務所|どこで|窓口/,
    ),
    message:
      '国民年金は第1号・第3号の年齢と区分が対象です。届出、加入記録、免除などは年金事務所で確認してください。',
  },
  kosei: {
    purpose: /厚生年金.{0,10}(?:加入対象|加入(?:する|の)?年齢|何歳|入れる|加入義務)/,
    elsewhere: any(
      paperwork,
      /加入(?:の)?(?:手続|届|記録|方法|証明|履歴|の仕方|するには)|標準報酬月額|厚生年金基金|年金事務所|障害厚生年金|遺族厚生年金|加入中に|加入してい(?:る|ます).{0,15}(?:国民年金|健康保険|障害|出産|育児)|加入期間|企業年金|保険料率|二以上事業所/,
    ),
    message:
      '厚生年金は通常の従業員の加入年齢を扱います。加入手続、期間の照会、保険料や基金は別にご確認ください。',
  },
  pensionfee: {
    purpose: /国民年金.{0,18}(?:月額|いくら|年額|保険料)/,
    elsewhere: any(
      paperwork,
      /追納|納付猶予|滞納|控除|未払い?|還付|時効|払えな|納付方法|口座振替|分割払い|納付書|年度の途中|免除(?:期間|の金額|申請|制度|され|を受け)|障害年金|遺族年金|前納額/,
    ),
    message:
      '通常の第1号保険料の月額と12か月合計を扱います。免除、追納、納付方法や税務は別にご確認ください。',
  },
  pensiondue: {
    purpose: /国民年金.{0,15}(?:期限|納期限|いつまで)/,
    elsewhere: any(paperwork, /追納|時効|未納|免除|猶予|過去の|滞納|督促|年金基金/),
    message:
      '国民年金保険料の通常の毎月納付だけを扱います。未納分、追納や免除は年金事務所で確認してください。',
  },
  jobcover: {
    purpose: /雇用保険.{0,10}(?:加入条件|加入義務|対象|何時間|週|入れる|適用基準)/,
    elsewhere: any(
      paperwork,
      /雇用保険の?加入(?:の)?(?:手続|方法|証明|履歴|記録|届|の仕方|するには|状況|歴)|加入しているか(?:どうか|を)?確認|届出|事業主の手続|被保険者証|再交付|被保険者番号|加入していること|育児休業給付|介護休業給付|教育訓練|保険料率|離職票の発行/,
    ),
    message:
      '雇用保険は所定時間と雇用見込みによる加入条件を扱います。届出や記録の確認はハローワークにご相談ください。',
  },
  jobqual: {
    purpose: /失業(?:給付|手当|保険)|基本手当/,
    elsewhere: any(
      paperwork,
      /受給資格者証|受給資格通知|給付の延長|受給期間の延長|受給期間延長|再就職手当|不正受給|被保険者番号|育児休業給付|教育訓練|受給資格を証明/,
    ),
    message: '基本手当の月数要件を扱います。証書の手続や他の給付は別に確認してください。',
  },
  prenatal: familyLeaveBoundary('産前休業'),
  postpartum: familyLeaveBoundary('産後の就業制限'),
  papaleave: familyLeaveBoundary('産後パパ育休'),
  childcare: familyLeaveBoundary('子の看護等休暇'),
  carebreak: familyLeaveBoundary('介護休暇'),
  careleave: familyLeaveBoundary('介護休業'),
  feeding: familyLeaveBoundary('育児時間'),
  conversion: {
    purpose: /無期転換.{0,10}(?:要件|条件|何年|可能)|申込権/,
    elsewhere: any(paperwork, /集計|就職(?:者|率)|調査(?:対象|票)|どう.{0,8}計上/),
    message: '有期契約から無期契約への転換申込みを扱います。調査の区分や集計方法は対象外です。',
  },
  'wage-commission': {
    purpose: /最低賃金|最賃|時給換算|時間額に|時間あたり/,
    elsewhere: /標準報酬|算定基礎|課税|報酬として|所得区分|支払調書|源泉徴収|営業報酬|保険料率/,
    message: '歩合給の最低賃金との比較を扱います。標準報酬や課税の取扱いは別途確認してください。',
  },
  cancellation: {
    purpose: /解約料|キャンセル料|違約金|平均的な損害/,
    elsewhere: /退職金共済|企業年金|確定拠出|共済契約|解約手当金|解約返戻金/,
    message: '消費者契約の解約料と平均的な損害の比較を扱います。共済や保険の解約給付は計算できません。',
  },
  workload: {
    purpose: /時間外.{0,12}休日|単月|平均|合計|何時間まで|限度|100時間|80時間/,
    elsewhere: any(
      paperwork,
      /チェック(?:欄|ボックス|項目)|協定届|フレックス|清算期間|研究開発|適用除外|様式の変更|締結方法/,
    ),
    message:
      '通常の時間外・休日労働の合計を確認できます。協定届の記入方法や適用除外、特殊な労働時間制度は対象外です。',
  },
  regulations: {
    purpose: /就業規則.{0,22}(?:何人|必要|義務|届[け出]|作る|作ら)|何人.{0,14}就業規則/,
    elsewhere: any(
      paperwork,
      /意見聴取|意見書|労働者代表|過半数代表|意見はどう|どのような手続|作成.{0,8}(?:仕方|方法|手順)|変更の有効|不利益変更|効力|違反した|懲戒|労働条件の変更|内容|作り方|ひな形|雛形|例文|テンプレート|ダウンロード|どこに|罰則|周知|閲覧|見せて|必ず書|書く項目/,
    ),
    message:
      '人数による就業規則の作成・届出義務を確認できます。記載内容、ひな形、提出の方法や規則の効力は対象外です。',
  },
  protection: {
    purpose: /解雇.{0,10}(?:期間|時期|いつ)|労災.{0,12}解雇|産休.{0,12}解雇/,
    elsewhere:
      /自由に?(?:でき|解雇)|会社の都合|解雇理由|解雇権濫用|損害賠償|解雇無効の訴え|示談金|訴訟費用|弁護士|解雇予告除外認定/,
    message: '確認できるのは労基法19条の解雇制限期間です。訴訟や補償額などは個別確認です。',
  },
  hours: {
    purpose: /1日何時間|週何時間|法定労働時間/,
    elsewhere:
      /自己申告制|把握(?:の|する)方法|短縮奨励|勤務間インターバル|タイムカード|管理簿|上限規制の対象外|算定基礎届/,
    message: '通常の1日・週の法定時間との比較を扱います。勤怠管理や適用の判断は別に確認してください。',
  },
  dayoff: {
    purpose: /最低何日|法定休日の日数|4週4日|何日必要/,
    elsewhere: /振り?替え?|代休|休日労働の?賃金|休日手当|所定休日との違い|何曜日|祝日の扱い/,
    message: '法定の最低休日数を確認します。振替・代休や特定の日が法定休日になるかは別に確認してください。',
  },
  overtime: {
    purpose: /原則|上限|時間外労働の限度|何時間まで/,
    elsewhere: any(
      paperwork,
      /フレックス|清算期間|研究開発|適用除外|届出方法|協定届|フォーマット|違反の罰則|代表者の選び方|締結方法/,
    ),
    message: '一般の36協定の時間外労働の原則限度を扱います。締結や提出の手続は別に確認してください。',
  },
  premium: {
    purpose: /何[%割倍]|何パーセント|割増率の?下限|率は/,
    elsewhere:
      /割増賃金の?基礎|基礎賃金|算定基礎|家族手当を含|固定残業|みなし残業|割増率を上げる理由|未払い?請求|時効/,
    message: '確認できるのは法定の最低割増率です。基礎賃金・未払いの請求や固定残業制の有効性は対象外です。',
  },
  suspension: {
    purpose: /何割|いくら以上|最低|6割|60%|平均賃金の何/,
    elsewhere:
      /雇用調整助成金|課税|所得税|非課税|源泉徴収|社会保険|算定基礎|賞与|育児休業手当|休業手当金|公務員|コロナ.*給付/,
    message: '対象は労基法26条の休業手当の下限です。給付金、助成、税務や社会保険の扱いは対象外です。',
  },
  finalpay: {
    purpose: /何日|いつまで|7日以内|金品(?:の)?返還の?(?:期限|期間)/,
    elsewhere: /源泉徴収|退職所得|退職金規程|退職手当の計算|年末調整|未払賃金立替払|預金通帳の紛失/,
    message:
      '退職後の請求からの賃金支払・金品返還の期間のみ扱います。退職金の額、立替払いや税務は対象外です。',
  },
  retirement: {
    purpose: /定年.{0,10}(?:何歳|下限|雇用確保|最低)|何歳.{0,6}定年/,
    elsewhere: /公務員|自衛官|退職金|年金|助成金|給付金|定年退職後の手続|再雇用の賃金|雇用保険|解雇予告/,
    message:
      '一般の民間事業主が定年を設ける場合の下限と雇用確保措置を扱います。給付・再雇用時の条件などは別に確認してください。',
  },
  childseat: {
    purpose: /何歳|年齢|義務|必要|免除|いつまで|使わない|しなくて|不要/,
    elsewhere:
      /どれを使|どれが|どのような形|どんな製品|種類|形状|価格|値段|金額|性能|安全性|安全なの|テスト結果|取り付け|取付|付け方|選び方|おすすめ|リコール|販売|補助金|貸出|貸し出し|借り|事故率|統計|安全基準|どこに|身長制限|反則金|違反点数/,
    message:
      'チャイルドシートの義務を年齢と免除事情から確認します。製品選び、取付方法、補助制度や罰則は対象外です。',
  },
  sidewalk: {
    purpose: /通行でき|通れる|走れる|(?:通行し|走行し|走っ|通っ)ても?(?:いい|よい)|何歳|条件|歩道通行可/,
    elsewhere:
      /事故|損害賠償|過失割合|整備|計画|整備事業|工事|駐輪|放置|撤去|苦情|通報|歩道橋|反則金額|通行区分違反の罰/,
    message: '普通自転車の歩道通行の条件を確認できます。事故の責任や道路整備などは扱いません。',
  },
  helmet: {
    purpose: /努力義務|義務化|着用義務|かぶる必要|必要[?？]|着ける必要/,
    elsewhere:
      /自動二輪|原付|バイク|電動キック|助成|補助(?!の?(?:基準|比率|力|率))|配布|支給|購入|規格|選び方|サイズ|メーカー|罰金|反則金|罰則|条例|普及率/,
    message: '国の法律による着用の努力義務を確認します。補助金、条例や罰則の個別判断は対象外です。',
  },
  blueticket: {
    purpose: timeOfBirth,
    elsewhere:
      /いくら|金額|何円|何点|違反点数|支払|払[いうえわっ]|納付|納め|罰金|取り消|不服|紛失|赤切符|一覧|違反の種類|対象行為|対象となる違反|信号無視|スマホ|逆走|二人乗り|飲酒運転|罰則|いつまで|期限/,
    message: '自転車の青切符は対象年齢を確認できます。個別の違反の認定・金額や手続は対象外です。',
  },
  license: {
    purpose: timeOfBirth,
    elsewhere: any(
      paperwork,
      /更新|失効|再交付|住所変更|返納|高齢者講習|試験場|試験内容|試験問題|費用|手数料|何点|仮免許|教習所|大型免許|二輪免許|普通二輪|国際免許|取り?消|免停|停止処分|再取得/,
    ),
    message:
      '普通・準中型の本免許の試験と取得の年齢だけを確認します。仮免許、更新・返納や手続は別に確認してください。',
  },
  stoptype: {
    purpose: /定義|違い|どっち|どちら|区別|当たる|あたる|駐車になる/,
    elsewhere: /反則金|罰金|減点|点数|どう通報|標識の意味/,
    message: '駐車と停車の区別を確認します。違反の点数や反則金は扱っていません。',
  },
  nostop: {
    purpose: /何(?:m|メートル)|距離|離れ|禁止の範囲/i,
    elsewhere: /反則金|罰金|点数|通報|事故|停車禁止の標識|駐車禁止の標識|駐車許可申請|路上試験/,
    message: '交差点や横断歩道などの駐停車禁止の距離が対象です。反則金や事故の判断は行いません。',
  },
  nopark: {
    purpose: /何(?:m|メートル)|距離|離れ|禁止の範囲/i,
    elsewhere: /車庫証明|反則金|罰金|点数|通報|事故|駐車許可申請|駐車場の契約|保管場所証明/,
    message: '車庫出入口や消火栓などの駐車禁止の距離を確認します。車庫証明や反則金は扱いません。',
  },
  alcohol: {
    purpose: /飲(?:める|んでいい|んでもいい)|飲酒でき|飲酒年齢|飲酒の年齢|(?:飲酒|お酒)は何歳|何歳から飲酒/,
    elsewhere:
      /飲酒運転|酒気帯び|広告|商品|表示規制|提供|販売|売って|買え|購入|事故|罰則|アルコール依存|健康|病気|妊娠|授乳|適量|税率/,
    message: '飲酒する本人の年齢制限だけを確認します。酒類の販売・提供、運転や健康などは別の問題です。',
  },
  tobacco: {
    purpose: /喫煙でき|吸える|吸っていい|喫煙年齢|喫煙の年齢/,
    elsewhere:
      /販売|購入|売って|買え|広告|商品|表示規制|喫煙所|喫煙室|喫煙場所|分煙|受動喫煙|飲食店|店舗|入店|立入|健康|病気|依存|禁煙|加熱式|電子たばこ|電子タバコ|税率/,
    message: '喫煙する本人の年齢制限を確認します。喫煙場所、販売、個別製品や健康上の相談は対象外です。',
  },
  criminalage: {
    purpose: /何歳|年齢|刑法41条/,
    elsewhere: /少年法の手続|いつ逮捕|公訴時効|刑期|実名報道|民事責任/,
    message: '刑法41条の年齢要件だけを確認します。具体的な処分や民事責任の判断はできません。',
  },
  estate: {
    purpose:
      /相続税の?総額|相続税(?:額)?(?:は|が|を)?(?:いくら|何円|計算|試算|どのくらい)|課税遺産総額.{0,10}[0-9億万]/,
    elsewhere: any(
      fileOrRelief,
      taxability,
      transfer,
      /必要経費|固定資産税|不動産所得|弔慰金|退職慰労金|課税はどの|出資持分|財産の範囲|保険金受取人|死亡退職金の返還|相続税法(?:第)?(?!16条|15条)\d+条|控除の可否|債務控除/,
    ),
    message: taxes,
  },
  allowance: {
    purpose: /相続税の?基礎控除|遺産に係る基礎控除|遺産の基礎控除|法定相続人の数/,
    elsewhere: any(
      paperwork,
      /非課税財産|財産の範囲|税の非課税対象|非課税に該当|所得税の?基礎控除|住民税の?基礎控除|贈与税の?基礎控除|精算課税|基礎控除申告/,
    ),
    message: taxes,
  },
  giftfile: {
    purpose: /贈与税.{0,15}(?:期限|納期|いつまで|何月何日|いつ(?:払|納め|申告|納付)|申告期間|何日まで)/,
    elsewhere:
      /マイナンバー|個人番号|番号確認|申告書の記載|いつから.{0,5}(?:記載|記入|必要)|添付書類|記入方法|提出先/,
    message: '申告する時期と書類への記載事項は分けて確認します。',
  },
  estatefile: {
    purpose: /相続税.{0,14}(?:いつまで|期限(?:は|って|[?。]|$)|何か月|何ヶ月|いつ申告)/,
    elsewhere: /特定居住用|小規模宅地|適用要件|申告期限.{0,20}居住|申告期限.{0,20}保有|納税猶予/,
    message: '特例の適用条件と申告・納付の期限は別々に確認してください。',
  },
  spousecap: {
    purpose: /(?:妻|夫|配偶者).{0,12}(?:税額軽減|[税枠]の上限|いくらまで|非課税枠)|1億6千万/,
    elsewhere: /納税猶予|農地|軽減申告書|相続税の申告書の?記載/,
    message: '配偶者の税額軽減の枠を確認できます。別の特例や納税猶予の条件は判定できません。',
  },
  lifeallowance: {
    purpose: /死亡保険金.{0,14}(?:非課税|限度額|控除枠|いくらまで)/,
    elsewhere: benefitOther,
    message: '死亡保険金は相続税の非課税枠を扱います。保険料の負担や財産の評価は別に確認してください。',
  },
  deathpay: {
    purpose: /(?:死亡退職金|退職手当金).{0,14}(?:非課税|限度額|控除枠|いくらまで)/,
    elsewhere: benefitOther,
    message: '死亡退職金の非課税枠は、相続税の対象となる金額が分かってから確認します。',
  },
  gift: {
    purpose:
      /贈与税(?:額)?(?:は|を|が|の)?(?:いくら|何円|計算|試算|どのくらい|税率)|暦年課税(?:の税額|で計算)/,
    elsewhere: any(
      fileOrRelief,
      taxability,
      transfer,
      /贈与税の配偶者控除|弔慰金|(?:法人|会社|勤務先)(?:から|が).{0,18}(?:贈与|もら|貰|譲り受|寄付|贈っ|無償)|(?:生命|養老)保険契約|保険契約者|(?:生命|養老)?保険(?:の)?(?:契約者|名義)|契約者変更|解約返戻金|満期保険金|遺言|遺贈|遺産分割|住宅取得等資金/,
    ),
    message: taxes,
  },
  income: {
    purpose:
      /所得税(?:額)?(?:は|が|を|の)?(?:いくら|計算|試算|税率|何円|どのくらい)|課税所得(?:金額)?(?:が|は|:)?[0-9億万]|累進税率|所得税法(?:第)?89条/,
    elsewhere: any(
      fileOrRelief,
      taxability,
      classifyIncome,
      /所得税法(?:第)?(?!89条)\d+条|給与所得の範囲|所得区分|税の?取扱|適用対象者|優遇制度|所得(?:です|になります)か/,
    ),
    message: taxes,
  },
  salary: {
    purpose:
      /(?:年収|年俸|年間の?給与).{0,21}(?:手取り|いくら(?:残|引)|税金|税額|住民税|所得税|各税|諸税)|(?:給料|給与)[0-9,万億円]+の税金$|(?:給料|給与)(?:から|の)(?:手取り|税額)|(?:住民税|^税額)(?:は|を|が)?(?:計算|試算|いくら|何円)/,
    elsewhere: any(
      fileOrRelief,
      taxability,
      classifyIncome,
      /住民税(?:の?非課税|.{0,8}非課税世帯)|何年の所得|いつの(?:所得|収入|年収|給与)|どの時点での所得|何年度|何年分の?(?:所得|給与|年収|収入)|どの年の?(?:所得|給与|年収|収入)|(?:今|現在).{0,9}(?:収入|働).{0,6}(?:ない|ません)|(?:前年|昨年).{0,8}退職|住民税.{0,7}前年|保育料|保育園|非課税証明|住民税の?(?:申告|届出)|法人税法|年末調整(?:の手続|の結果|の対象)/,
    ),
    message: taxes,
  },
  inheritance: {
    purpose:
      /法定相続分|相続分(?:は|が|を|の)?(?:いくら|何|どの|計算)|遺産.{0,10}(?:割合|取り分|どう分け)|相続の割合|何分の/,
    elsewhere: any(
      paperwork,
      valuation,
      taxability,
      transfer,
      /法定相続情報|戸除籍|遺言(?:が|に|を|と|の内容)|遺言執行|法定相続人である|戸籍謄本|遺言書|包括遺贈|公正証書|贈与税の?課税|納税猶予|課税の対象|合有不動産権|合併|倒産|承認申請|国庫帰属|届出|登記|遺産分割(?:協議|のやり直し)|共有物|代襲相続人に?と?な(?:る|り)|相続人(?:ですか|になりますか)/,
    ),
    message:
      '法定相続分の計算には、相続する人の範囲を先に確認する必要があります。登記・財産評価・相続人の認定はこの計算には含みません。',
  },
  'mail-return': {
    purpose: /返品(?:でき|は|期限|した|の?期間|の?条件)|何日以内に返|送り?返せる/,
    elsewhere:
      /小売業免許|通信販売(?:の)?免許|酒類(?:販売|小売)|通販事業者の?(?:届出|登録)|事業者の?表示|広告の?表示|許認可/,
    message: '通信販売での商品の返品を扱います。販売する側の免許や広告の要件は別の手続です。',
  },
  land: {
    purpose: /借地(?:権|契約)?.{0,8}(?:何年|期間|更新)|土地.{0,10}何年/,
    elsewhere: any(
      paperwork,
      valuation,
      relief,
      taxProcess,
      /評価(?:単位|は|って|を|が|について)|権利金|借地権の?譲渡|取得費|課税文書|納税の義務|通達|相続税|時価|印紙税|課税資産|仕入控除|立ち?退|紛争|和解|仲介手数料|更新料|敷金|補助対象|承諾料/,
    ),
    message: '借地の契約期間を扱います。土地の評価や税務手続は対象外です。',
  },
  building: {
    purpose: /借家|契約期間|更新期間|賃貸.{0,10}何年/,
    elsewhere: any(
      paperwork,
      valuation,
      relief,
      taxProcess,
      /印紙税|課税文書|寄託|受取証|敷金|補助対象|補助金|原状回復|退去費用|修繕費|家賃補助|償却費|立ち?退き料/,
    ),
    message: '建物の賃貸借の期間を扱います。建物の評価や税務手続は対象外です。',
  },
  interest: {
    purpose:
      /利息の上限|(?:年利|利率|金利)の?上限|上限(?:金利|利率)|利息制限法(?:第)?1条|年利.{0,11}(?:超え|違法|合法|大丈夫)/,
    elsewhere: any(
      paperwork,
      taxProcess,
      /財政融資|財投債|預託金|調達金利|住宅借入金等?特別控除|住宅ローン控除|税額控除|損金|寄附金|経費|利子所得|配賦|返還請求|時効|の会計処理|過払/,
    ),
    message: '貸付利息の上限を確認できます。会計・税務上の扱いや過払い金の返還は対象外です。',
  },
  stock: {
    purpose: /決議要件|決議の成立|可決|何票|定足数|賛成|出席の?割合|議決権の割合/,
    elsewhere: any(
      paperwork,
      taxProcess,
      /死亡退職金|退職金の支給|役員給与|損金|同族会社|株主(?:の)?名簿|株主(?:の)?リスト|個人情報|警備|議事録|招集/,
    ),
    message: '株主総会については決議の人数・議決権の条件を扱います。税務や個人情報の扱いは判定できません。',
  },
  break: {
    purpose: /何分|最低時間|何時間|長さ|必要な休憩時間/,
    elsewhere: /外出|許可制|離席|賃金の?支払|休憩(?:中|時間中).{0,10}(?:喫煙|飲酒|スマホ|事故|けが|怪我)/,
    message: '休憩時間の長さを確認できます。外出の許可や休憩中の行動については個別確認が必要です。',
  },
  leave: {
    purpose: /(?:年休|有給|有休).{0,15}(?:何日|何回|もらえる|つきます|付く|付与日数|日数)|比例付与/,
    elsewhere:
      /(?:時間|半日|分)単位|半休|時間休|賞与|ボーナス|昇給|不利益|査定|(?:派遣労働者|出向者).{0,50}(?:受け入れ|与える|派遣先|付与者)|取得率|取得を促|とって(?:くれ|もら)|取って(?:くれ|もら)|促進|人件費|休暇扱い|休[暇日]と?して(?:扱|処理)|(?:一斉|年度で|個別に|ごとに)管理|管理簿|買い?取|時季変更権|年休の理由|休[暇日]の申請方法|時効|退職(?:時|前)の消化/,
    message: '年休の付与日数を確認できます。休暇扱いにできるか、会社での管理方法などは別途確認してください。',
  },
  designation: {
    purpose: /あと何日|残り(?:の|は)?何日|何日(?:取|指定|必要)|義務(?:がある|の対象)/,
    elsewhere: /管理簿|年度で管理|ごとに管理|年度単位/,
    message: '年5日取得に対する不足日数を確認できます。基準日の統一や管理方法の判断は扱っていません。',
  },
  notice: {
    purpose: /予告手当|何日前|何日分|手当の計算|解雇予告(?:の|は)?(?:期間|日数)/,
    elsewhere:
      /適用除外|除外認定|即時解雇(?:が|の)(?:可能|要件|条件)|(?:予告|手当).{0,16}(?:支払わず|支払わない|払わない|不要|しなくてよい|必要ない).{0,15}(?:場合|とき|条件|ケース)|理由|正当性|正当か|有効|無効|不当解雇|撤回|争える|解雇してい(?:い|る)|解雇できる/,
    message: '解雇の有効性や理由の判断は扱っていません。解雇予告の日数と手当を確認できます。',
  },
  registry: {
    purpose: /(?:出生届|死亡届).{0,11}(?:期限|何日|いつまで)|届出期限/,
    elsewhere: any(
      paperwork,
      /(?:戸籍の届出|父親|母親|祖父母|親以外|代わりに|だれ|どちら(?:に|で|へ)|(?:出す|提出する|提出|届出の)場所|窓口|土日|祝日|どこへ|添付|書類|何を持|届け?出られる|届出(?:の)?(?:場所|窓口|人|義務者)|届け?出る(?:人|場所)|受け?付け?(?:時間|て)|何時まで|休日|夜間|どこに|どこで|誰(?:が|に|でも)|必要な(?:物|もの)|持ち物|代理人|郵送|国籍.{0,9}取得|海外での手続)|在留資格|中長期在留|出す順|手続の順|どちら.{0,8}先|手続き?を先/,
    ),
    message: procedure,
  },
  election,
  minor: {
    purpose: /親(?:権者|の)?.{0,6}(?:同意|承諾|許可)|契約.{0,6}(?:一人|ひとり)|未成年者取消/,
    elsewhere:
      /購入補助|購入助成|補助金|助成金|容器|商品名|表示|デザイン|誤飲|誤って購入|酒類|たばこ|誇大広告/,
    message: '未成年者の契約と法定代理人の同意について確認できます。商品の表示・広告の規制は対象外です。',
  },
  marriage: {
    purpose: any(timeOfBirth, /結婚できる|婚姻できる|入籍できる/),
    elsewhere: any(
      paperwork,
      /国際結婚|結婚[・と]妊娠|婚姻.{0,6}手続|結婚(?:した(?!い|り)|しま(?:した|して)|して(?:から|年|い|お)|後|を機に)|婚姻(?:後|届|中|期間)|年金|配偶者控除|扶養(?:家族|親族|控除)|在留|夫婦別姓|戸籍|苗字|名字|改姓|離婚/,
    ),
    message: '婚姻年齢を確認するテーマです。結婚に伴う年金・税金や氏名変更などの手続は別途確認してください。',
  },
}
// When two independent requests appear together, keep the one we can resolve.
export function outsidePurpose(text: string, id: string, topics?: ReadonlyMap<string, string>) {
  // A family loan already has its own review of repayment and gift status.
  // It cannot supply the amount of a gift or silently start a tax calculation.
  if (id === 'gift' && familyLoan(text)) text = text.replace(/課税される/g, '贈与になる')
  if (
    topics?.has('carepay') &&
    ['careleave', 'carebreak'].includes(id) &&
    /(?:介護休業と介護休暇|介護休暇と介護休業).{0,8}(?:使|日数|違|何日)/.test(text)
  )
    return
  if (
    topics &&
    (id === 'papaleave' || id === 'careleave') &&
    /(?:パパ育休|出生時の?育児休業|介護休業)の?(?:期間|日数|回数)(?:と|や|、)/.test(text) &&
    [...topics.keys()].some((x) => ['birthpay', 'birthwork', 'carepay', 'carework'].includes(x))
  )
    return
  if (topics?.has('parentnotice') && ['papaleave', 'childcare', 'postpartum', 'careleave'].includes(id))
    text = text.replace(/(?<!パパ)(?:育休|育児休業)(?:は|の)?(?:いつまでに申し?出る|申し?出期限)/g, '')
  if (topics && (id === 'salary' || id === 'estate' || id === 'gift')) {
    // Only remove the explicitly named relief already handled as its own question.
    if (topics.has('spousecap')) text = text.replace(/(?:配偶者|妻|夫)の?(?:税額)?軽減/g, '配偶者分')
    if (topics.has('lifeallowance') || topics.has('deathpay'))
      text = text.replace(
        /(?:死亡保険金|死亡退職金|生命保険金)(?:[とや・](?:死亡保険金|死亡退職金|生命保険金))?の?非課税(?:の|枠|限度額)?/g,
        '死亡給付分',
      )
  }
  if ((id === 'salary' || id === 'income') && topics?.has('fileday'))
    text = text.replace(
      /(?<!贈与税の|相続税の|住民税の|消費税の)(?:確定申告|申告|納付)(?:の)?(?:期限|期間)/g,
      '暦の確認',
    )
  if (id === 'salary' || id === 'income') text = salarySubject(text)
  // Do not turn the due date of a separately named pension payment into a tax filing question.
  if (['salary', 'income', 'gift', 'estate', 'allowance'].includes(id))
    text = text.replace(/国民年金(?:の?保険料)?(?:の)?納付(?:期限|方法|先)/g, '国民年金')
  if (id === 'postpartum' || id === 'prenatal')
    text = text.replace(/出産手当金(?:の?(?:支給額|申請期限|金額))?/g, '')
  if (
    (id === 'gift' || id === 'estate') &&
    /(?:相続|贈与)税(?:額|の総額|の税額)|税額|いくら|何円/.test(text) &&
    !/猶予期限|期限後申告/.test(text)
  ) {
    text = text.replace(/(?:申告|納付)(?:期限|期間)/g, '提出の時期')
  }
  if (
    id === 'national' &&
    /国民年金(?:に[もは]?|へも?|は|も|の)?(?:加入(?:する|しな|義務|条件|対象)|入[れるら]|何号)/.test(text)
  )
    text = text.replace(/(?:遺族|障害)(?:基礎|厚生)?年金/g, '受給中の年金')
  const guard = limits[id]
  if (!Object.hasOwn(limits, id) || !guard.elsewhere.test(text)) return
  // For a change in the spouse's employment, the filing obligation
  // follows from the membership category. Show the procedure alongside it.
  if (
    id === 'conversion' &&
    /雇い?止め(?:の)?理由証明書/.test(text) &&
    /無期転換.{0,12}(?:申し?込|条件|要件)/.test(text) &&
    !guard.elsewhere.test(text.replace(/雇い?止め(?:の)?理由証明書/g, ''))
  )
    return
  if (id === 'national' && pensionPurposes(text).household) return
  if (id === 'pensionfee' && /納付方法|口座振替/.test(text)) {
    const { payment, hasAmount } = pensionPurposes(text)
    if (payment && hasAmount && !/免除|追納|滞納|還付|割引|未納|控除/.test(text)) return
  }
  // One sentence can ask about both the due date and the office. A time
  // attached to a different procedure must not activate the family-register rule.
  if (
    id === 'registry' &&
    /(?:出生|死亡)(?:の)?届(?:出)?(?:書)?(?:は|って|を|の|出す|提出|届出|期限){0,3}(?:いつまで|何日以内|提出期限|届出期限|期限)|(?:いつまで|何日以内)に(?:どこ.{0,2})?(?:出生|死亡)届/.test(
      text,
    ) &&
    !/(?:受付|受理|交付|発行|記載|保管|保存|在留|国籍|パスポート|提出済)/.test(text)
  ) {
    return { remove: false, message: procedure }
  }
  if (
    (id === 'regulations' && (rulesThreshold.test(text) || ruleMissing(text))) ||
    (id === 'dayoff' && (daysRequired.test(text) || weeklyRest(text))) ||
    (id === 'notice' &&
      (noticeTiming(text) || ['ending', 'economic'].includes(speakerDecision(text) ?? ''))) ||
    (id === 'protection' && arbitraryDismissal(text)) ||
    (id === 'overtime' && unlimitedWork(text))
  )
    return { remove: false, message: guard.message }
  // A question about age and one about how to pay often share the same
  // sentence. Match the subject of the age question in either word order.
  // The age of a child or a parent paying on behalf of a rider is not enough.
  if (
    id === 'blueticket' &&
    /(?:青(?:切符|きっぷ|キップ)|交通反則通告制度|反則金)(?:は|の|って|が|の対象は|の対象になるのは|が対象となるのは|対象の)?(?:対象年齢|年齢条件|何[歳才](?:以上)?から|何[歳才]で対象)|(?:何[歳才](?:以上)?から|年齢条件|対象年齢).{0,10}(?:青(?:切符|きっぷ|キップ)|交通反則通告制度|反則金)/.test(
      text,
    )
  )
    return { remove: false, message: guard.message }
  if (
    id === 'blueticket' &&
    /(?:青(?:切符|きっぷ|キップ)|反則金)(?:は|の|を)?(?:支払|払|納付|いつ払|どこで|いくら|金額|何円|その場|現金|手続)/.test(
      text,
    ) &&
    !/(?:青(?:切符|きっぷ|キップ)|反則金)(?:は|の|って)?(?:年齢|年齢制限|何歳)|(?:青(?:切符|きっぷ|キップ)|反則金).{0,11}(?:対象|切られ|なるのは).{0,6}(?:何歳|年齢)/.test(
      text,
    )
  )
    return { remove: true, message: guard.message }
  if (['income', 'salary', 'gift', 'estate', 'allowance'].includes(id) && /税/.test(text))
    text = separateTaxRequests(text)
  // "休暇を3日取得済み。あと何日？" forms one question even when a
  // different benefit is requested in the following sentence.
  if (id === 'carebreak' || id === 'careleave')
    text = text.replace(
      /(介護休(?:業|暇)[^。!?;]{0,36}(?:取得済み?|使った|休んだ|利用した|消化済み?))[。!](?=(?:あと|残り)(?:は)?何(?:日|回)(?!分))/g,
      '$1 ',
    )
  const separate = text.split(
    /[。!?;]|それと|それから|、(?:また|あと|一方)|(?<=(?:何日|何分|いくら|年齢|総額|期間|期限|税率|金額|いつまで|手取り|差引額|税金|日数|基礎控除|非課税枠|の計算|の試算))(?:と|や|、|も)/,
  )
  const remove = !separate.some(
    (x) => (guard.purpose.test(x) || (id === 'sidewalk' && pathRequest.test(x))) && !guard.elsewhere.test(x),
  )
  return { remove, message: guard.message }
}
