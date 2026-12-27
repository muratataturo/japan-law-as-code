import { driverPointChoices } from '../router/credits.ts'
import { phoneDispute } from '../router/sales-story.ts'
import { recordSubjects, unclearEnrollment, recordTaxQuestion } from '../router/enrollment.ts'
import { selectedParkingSubject } from '../router/parking.ts'
import { definesParkingNotice, needsParkingPaper, parkingDocuments } from '../router/street.ts'
import { missingInsurer } from '../router/life.ts'
import { unnamedRefund, unnamedEstate } from '../router/payment.ts'
import { ambiguousWork, exclusionSetting } from './plan/work-situations.ts'
import type { DetailPrompt } from './missing-details.ts'

// A cue identifies a missing role, never its value. For example, a reference
// to a pension can identify how money was collected, not which premium it was.
type Hint = string | readonly [string, string, string?]
type Subject = {
  title: string
  help: string
  label: string
  values: readonly Hint[]
  example?: string
}
const subjects = {
  closure: {
    title: '勤務先の倒産や閉鎖について、何を確認したいですか？',
    help: '未払金の請求と、退職後の生活に関する手続では、期限や窓口が変わります。分かる範囲で1つ選ぶか、困っている点を書いてください。',
    label: '確認したいこと',
    values: [
      ['未払いの給料', '未払賃金立替払制度の申請方法', '国の立替払いと相談窓口'],
      ['退職金', '倒産時の退職金が立替払の対象か', '退職金の支払期日を確認'],
      ['失業給付', '失業手当の受給資格', '雇用保険に入っていた期間'],
      ['解雇の予告', '解雇予告の日数', '事前の通知や手当'],
      ['健康保険', '退職後の健康保険の任意継続', '加入の条件と期限'],
      ['住民税', '退職後の住民税の一括徴収', '給与からの引き方'],
    ],
    example: '給与が振り込まれず、会社とも連絡が取れません',
  },
  workEnd: {
    title: '「来なくていい」と言われたとき、どんな説明がありましたか？',
    help: '誰が何を伝えたかで、次に確認することが変わります。近いものを選ぶか、聞いた言葉を入力してください。名前は不要です。',
    label: '言われたこと',
    values: [
      ['解雇の通知', '雇用主からの解雇', '雇用主が解雇を明言'],
      ['休業・自宅待機', '雇用が続く会社の休業指示', '雇用は続く'],
      ['派遣先の仕事終了', '派遣先からの派遣契約終了', '派遣先からの連絡'],
      ['退職の勧め', '会社からの退職勧奨', '辞めてほしいと言われた'],
      ['まだ分からない', '指示の意味がまだ不明な場合', '確認することを見る'],
      ['職場以外', '勤務先や派遣先以外', '学校や私生活の話'],
    ],
    example: '雇用主から来週だけ自宅待機と言われた',
  },
  recordScheme: {
    title: 'どの加入状況を調べますか？',
    help: '1つ選ぶか、分かる範囲で入力してください。会社名や保険の番号は不要です。',
    label: '自分の言葉で補足する',
    values: [
      ['健康保険・厚生年金', recordSubjects.employee, '自分の加入期間や記録の確認'],
      ['雇用保険', recordSubjects.job, '自分の資格取得届の照会'],
      ['会社の加入状況', recordSubjects.office, '厚生年金の適用事業所検索'],
    ],
    example: '自分の雇用保険の届出が心配です',
  },
  people: {
    title: 'どこでの人間関係についてですか？',
    help: '起きた場所と相手の立場を確認します。個人名は不要です。',
    label: '起きた場所',
    values: [
      ['勤務先', '職場での人間関係'],
      ['学校', '学校での人間関係'],
      ['家庭・近所', '家庭や近所での人間関係'],
    ],
    example: '同僚から仕事の連絡が来なくなった',
  },
  claimPlan: {
    title: '受診時や装具を作ったとき、どの健康保険に入っていましたか？',
    help: '当時の保険者によって、療養費の申請先や用意する書類が変わります。番号や病名は入力しないでください。',
    label: '当時の医療保険',
    values: [
      ['市区町村の国保', '市区町村の国民健康保険', '住所地の市区町村で加入'],
      ['勤務先の健康保険', '勤務先の健康保険', '協会けんぽや健康保険組合'],
      ['後期高齢者医療', '後期高齢者医療制度', '広域連合の医療保険'],
    ],
    example: '共済組合に加入していました',
  },
  premium: {
    title: 'どの保険料についてですか？',
    help: '納付書や通知書にある制度名を選ぶか、下に入力してください。氏名・住所・番号は不要です。',
    label: '保険の種類',
    values: [
      ['国民年金', '国民年金保険料'],
      ['国民健康保険', '国民健康保険料'],
      ['介護保険', '介護保険料'],
      ['後期高齢者医療', '後期高齢者医療保険料'],
      ['勤務先の健康保険', '勤務先の健康保険料'],
      ['雇用保険', '雇用保険料'],
    ],
    example: '勤務先の厚生年金保険料',
  },
  withholding: {
    title: '年金から何が引かれる話ですか？',
    help: '年金を受け取るときに引かれる項目のうち、知りたいものを一つ教えてください。',
    label: '税金・保険料の種類',
    values: ['個人住民税', '所得税', '介護保険料', '国民健康保険料', '後期高齢者医療保険料'],
  },
  taxChange: {
    title: 'どの税金の金額が変わりましたか？',
    help: '通知書や明細に書かれた税目を確認してください。年収が同じでも、比較する年や控除などを分けて考えます。',
    label: '変化した税目',
    values: ['個人住民税', '所得税', ['給与からの源泉徴収', '給与から源泉徴収された所得税']],
  },
  return: {
    title: 'どの収入で、申告が必要か知りたいですか？',
    help: '収入の種類や受け取り方を確認します。複数ある場合は下の欄にまとめて書けます。金額は後からでも構いません。',
    label: '収入の種類・働き方',
    values: [
      ['会社の給与', '給与所得者'],
      ['公的年金', '公的年金の受給者'],
      ['給与と副業', '給与と副業の収入がある人'],
      ['給与を2か所から', '2か所から給与を受け取る人'],
      ['個人事業', '個人事業による事業所得'],
    ],
    example: '給与と公的年金の両方がある人',
  },
  deduction: {
    title: '何を所得控除に入れたいですか？',
    help: '確認したい支出や家族の状況を教えてください。候補にない費用はその名前を入力できます。',
    label: '控除したい項目',
    values: ['国民年金保険料', '介護保険料', '生命保険料', '医療費', '扶養している家族'],
  },
  course: {
    title: 'どの講習を受ける予定ですか？',
    help: '案内にある講習名か目的を教えてください。受講方法や場所だけでは手続を特定できません。',
    label: '講習の名前・目的',
    values: [
      ['運転免許の更新', '運転免許の更新時講習'],
      '高齢者講習',
      '自転車運転者講習',
      '仕事の安全衛生教育',
    ],
    example: '運転免許の更新時講習',
  },
  benefit: {
    title: 'どの手当や給付の手続ですか？',
    help: 'いま受けている給付や、申請したい制度の名前だけを教えてください。',
    label: '手当・給付の名前',
    values: ['児童手当', '児童扶養手当', '雇用保険の基本手当', '老齢年金', '障害年金'],
  },
  child: {
    title: '子どもを数えるのは、どの制度のためですか？',
    help: '人数を確認したい手当や税の制度を選んでください。別居や就職の情報は元の質問にそのまま残ります。',
    label: '人数を確認したい制度',
    values: ['児童手当', '児童扶養手当', '所得税の扶養控除', '健康保険の被扶養者'],
  },
  certification: {
    title: '何の申請や認定についてですか？',
    help: '手続の名称や目的を選んでください。本人の名前や病院名は必要ありません。',
    label: '申請・認定の種類',
    values: [
      '要介護・要支援認定',
      '障害支援区分の認定',
      '労災認定',
      '児童手当の認定請求',
      '傷病手当金の申請',
    ],
  },
  service: {
    title: 'どのサービスの事業者についてですか？',
    help: '何を提供する事業者か教えてください。会社名や契約番号は書かなくて大丈夫です。',
    label: 'サービスの種類',
    values: ['介護保険サービス', '障害福祉サービス', '通信サービス', '電力の小売契約'],
  },
  driverPoints: {
    title: '運転免許の点数について、何を確認しますか？',
    help: '違反で付く点数と、記録に残る内容は別です。別の制度の場合は、その名前を入力してください。氏名や免許番号は不要です。',
    label: '知りたいこと',
    values: driverPointChoices,
  },
  parkingBill: {
    title: '駐車違反の書類はどれですか？',
    label: '書類の名前や届いた状況',
    help: '運転者と車の使用者で手続が異なります。書類の名前だけで十分です。車両番号や氏名は入力しないでください。',
    values: [
      ['車に付いた標章', parkingDocuments.mark, '車に付いた紙だけ'],
      ['青切符・通告書', parkingDocuments.driver, '運転者宛ての反則金'],
      ['弁明通知書', parkingDocuments.provisional, '車の使用者に届いた仮納付書'],
      ['納付命令書', parkingDocuments.order, '車の使用者への納付命令'],
      ['分からない', parkingDocuments.compare, '書類の見分け方を確認'],
    ],
  },
  notice: {
    title: '何の通知や違反についてですか？',
    help: '書類の表題か、何をしたとされているかを教えてください。氏名や車両番号、通知番号は入力しないでください。',
    label: '通知や違反の種類',
    values: [
      '放置違反金',
      '自動車の交通反則通告書',
      ['自転車の青切符', '自転車の交通違反の青切符'],
      '裁判所の呼出状',
    ],
  },
  liability: {
    title: 'ここでいう「使用者」は誰ですか？',
    help: '何の責任を問われているかによって意味が変わります。個人のお名前は不要です。',
    label: '使用者の立場・出来事',
    values: ['放置駐車違反の車の使用者', '雇用する会社', '従業員による損害の使用者責任'],
  },
  estateBill: {
    title: 'どの税金の通知が届きましたか？',
    help: '故人のお名前を入力する必要はありません。通知書の表題や発行元を確認してください。',
    label: '故人宛ての通知の税目',
    values: [
      ['個人住民税', '個人住民税', '市区町村からの市民税・県民税など'],
      ['固定資産税', '土地・家屋の固定資産税', '土地や建物の所在地の自治体'],
      ['自動車税', '自動車税', '都道府県からの通知'],
      ['軽自動車税', '軽自動車税', '市区町村からの通知'],
    ],
  },
  refundNotice: {
    title: 'どこからの還付についてですか？',
    help: '通知の発行元や申告した先を選ぶと、確認方法を案内します。口座番号・利用者識別番号や暗証番号は不要です。',
    label: '還付の種類',
    values: [
      ['市区町村', '個人住民税の還付', '住民税の払い過ぎや充当'],
      ['税務署', '所得税の還付', '確定申告の後の処理状況'],
      ['電話やATMの指示', '還付金の受け取りのため電話でATMへ行くように言われた', '操作せずに安全を確認'],
    ],
  },
  arrears: {
    title: '何のお支払いについてですか？',
    help: '納付書や請求書の表題を手がかりに、支払う項目を教えてください。',
    label: '支払いの対象',
    values: ['個人住民税', '所得税', '国民年金保険料', '介護保険料', '放置違反金', '交通反則金'],
  },
  agreement: {
    title: 'どのような契約や取引ですか？',
    help: '何をどこで申し込んだか、または契約の種類を教えてください。事業者や購入者の名前は不要です。',
    label: '契約・取引の種類',
    values: ['訪問販売', '電話勧誘販売', '通信販売', '賃貸借契約', '住宅の工事請負契約', '労働契約'],
  },
  borrowing: {
    title: '何の申込み・借入れをお考えですか？',
    help: '利用したい商品・制度の名前を教えてください。収入額や金融機関の情報は今は必要ありません。',
    label: '申込みの対象',
    values: ['住宅ローン', '教育ローン', '奨学金', '賃貸住宅への入居', '公営住宅の申込み'],
  },
  land: {
    title: 'どの土地や工事についての相談ですか？',
    help: '何を建てたいか、隣接するのは道路か個人の土地かなど、分かる範囲を教えてください。住所や地番は不要です。',
    label: '工事の内容・場所',
    values: ['住宅の新築', '住宅のリフォーム', '公道との境界', '隣家との土地境界', '水路との境界'],
  },
  reform: {
    title: '働き方のどの点を知りたいですか？',
    help: 'まず気になる項目を一つ選んでください。ほかの制度名や複数の論点も入力できます。',
    label: '確認する内容',
    values: ['時間外労働の上限', '年5日の有給休暇の取得義務', '同一労働同一賃金', '勤務間インターバル'],
  },
} as const satisfies Record<string, Subject>

export type SubjectKey = keyof typeof subjects
const insurance =
  /健康保険|国保|社保|社会保険|厚生年金|国民年金|介護|後期高齢|医療保険|雇用保険|労働保険|労災|任意継続|健保|生命|生保|個人年金|自動車|自賠責|火災|地震|損害|学資|民間|共済|保険会社|保険契約|育休|産休|出産|育児休業|労働者|休職|賞与|ペット|車両|旅行保険|賠償|給与天引|会社負担|給与明細/
const taxes =
  /住民税|市民税|町民税|区民税|村民税|県民税|所得税|相続税|贈与税|固定資産税|法人税|消費税|事業税|自動車税|軽自動車税|源泉徴収|年末調整|ふるさと納税/
const payment =
  /違反金|反則金|罰金|過料|家賃|代金|料金|借金|年金|給料|養育費|賃金|契約|税|保険|債務|管理費|会費|修繕積立金|積立金|光熱費|電気代|ガス代|水道代|損害賠償/
const license =
  /運転|免許|自動車|二輪車|自転車|交通|車両|車の更新|高齢者|初心運転者|違反者|免許証|警察|優良|一般運転|道路|マイナ免許/
const knownCourse =
  /学校|資格|安全衛生|建設|介護|研修|登録|教育|更新時講習|技能講習|職業|教習所|企業|職場|雇用|大学|食品|防火|消防|保育/
const service =
  /訪問介護|介護|医療|保育|障害|障がい|福祉|児童|育児|健康|年金|生活保護|労災|労働|失業|雇用|病手当|税|免許|保険|助成|相続|傷病|保険者|資格|研究|裁判|申告|交通|学校|保育|補助|運転|マイナンバー/
const transaction =
  /訪問販売|通信販売|ネット通販|インターネット|電話勧誘|クーリング[・ー]?オフ|賃貸|借家|労働|雇用|就職|売買|不動産|新築|リフォーム|建設|法定書面|受取拒否|エステ|自動車|工事請負|携帯電話|保険|定期購入|キャッシング/
const auth =
  /裁判所|警察|検察|税務署|労基署|運転|自転車|自動車|交通|駐車|反則|青切符|赤切符|道路|速度違反|違反金|免許|出頭命令|刑事|被告|裁判|万引|逮捕|行政処分|入管|出入国/
const borrow =
  /住宅|教育|奨学|ローン|融資|借入先|貸金|銀行|金融|貸付|公営|賃貸|賃借|保証会社|入居|保育|介護|児童|資格|受験|採用|求人|保険|労働|税|自動車|クレジット|就職|雇用|債務|金銭消費貸借/
const enrollment = /申し?込|もうしこ/
const withholding = /天引|差(?:し)?引|引かれ|ひかれ|控除|徴収/
const hasFee = /保険料|保険の(?:掛け?金|支払|支払額)|保険代/
const vagueTax =
  /税(?:額|金)(?:の金額|の額)?(?:が|は|も|を|って)?.{0,6}(?:上[がっ]|下[がっ]|違|安|高|減|増|変|大き)|増税/
const broadReturn =
  /必要|不要|しなきゃ|しないと|すべき|いらな|要り|要る|いるの|義務|対象|どんな人|どのような人|する人|する方|誰|だれ|要否|しなくて|しなければ/
const income =
  /年収|給与|給料|会社|勤務|社員|アルバイト|パート|副業|仕事|収入|個人事業|年金|退職|不動産|医療費|控除|売却|株式|配当|雑所得|所得金額|原稿料|フリーランス|源泉|事業所得|赤字|青色申告|白色申告|還付|非居住|海外|納税|[0-9]+万|無職|扶養|寄付|損失|転職|譲渡|暗号資産/

import { missingPremiumIssuer } from '../router/billing.ts'
function topic(q: string): SubjectKey | undefined {
  if (
    /^(?:自分の|私の)?(?:(?:(?:自動車|運転)?免許(?:証)?(?:の)?(?:交通)?(?:違反|累積)?点数|(?:交通)?違反点数|累積点数)(?:のこと|について|のことについて|って|を|が|は)?(?:教えて(?:ほしい|ください)?|知りたい|相談したい|気になる|どうなるの|どうなる|どうなりますか|質問です)?|(?:[1-5一二三四五]点|点数)(?:は|が|って)?(?:いつ消える|いつリセット|何年で消える|(?:1年|3[ヶかカ]月)で消える)(?:の|のか|のですか)?)$/.test(
      q,
    )
  )
    return 'driverPoints'
  if (unclearEnrollment(q)) return 'recordScheme'
  if (needsParkingPaper(q)) return 'parkingBill'
  if (missingPremiumIssuer(q)) return 'premium'
  if (missingInsurer(q)) return 'claimPlan'
  if (unnamedEstate(q)) return 'estateBill'
  if (unnamedRefund(q)) return 'refundNotice'
  if (
    /(?:勤務先|勤め先|勤めてい?た(?:会社|店)|働いてい?た(?:会社|店)|会社|うちの店|職場|バイト先|パート先).{0,10}(?:破産|倒産|廃業|閉鎖|事業停止|夜逃げ|潰れ|つぶれ)/.test(
      q,
    ) &&
    !/未払|給[料与付]|賃金|バイト代|退職金|予告|保険|労災|失業|税|免許|年金|相続|自己破産|わたしが経営|経営する|個人事業主|取引先|元請|顧客|発注元|工事代金|倒産して(?:い)?な|債権|株主|株式|手形|社債|貸し|返済|契約|有給|解雇|倒産防止|時効|手当|倒産しな|倒産ではな|海外|代表者|借金|請求|債務|手続の流れ|裁判所|した場合の法律|とは何|とはどう/.test(
      q,
    )
  )
    return 'closure'
  if (ambiguousWork(q)) return 'workEnd'
  if (exclusionSetting(q)) return 'people'
  if (
    hasFee.test(q) &&
    !insurance.test(q) &&
    !taxes.test(q) &&
    !/申告|給付金|控除証明書|手取り|源泉|税金|試算/.test(q)
  )
    return 'premium'
  if (/年金/.test(q) && withholding.test(q) && !insurance.test(q) && !payment.test(q.replace(/年金/g, '')))
    return 'withholding'
  if (
    !taxes.test(q) &&
    vagueTax.test(q) &&
    /なぜ|どうして|原因|理由|(?:年収|収入|給料|給与|所得).{0,7}(?:同じ|変わら|増えていな|上がっていな)/.test(
      q,
    ) &&
    !/試算|手取り|増えたら|場合の|いくら増|比較して|税額軽減|税額控除|それぞれ|相続|贈与|取得税/.test(q)
  )
    return 'taxChange'
  if (
    /確定申告|^(?:自分は|私も)?申告/.test(q) &&
    broadReturn.test(q) &&
    !/雇用保険(?:の)?(?:各種給付|基本手当|給付)|失業(?:手当|保険|給付)|再就職手当/.test(q) &&
    !income.test(q) &&
    !taxes.test(q.replace(/所得税/g, '')) &&
    !/書類|どこ|いつ|期限|手続|窓口|手段|添付|方法|場所|送付|様式|提出先/.test(q)
  )
    return 'return'
  if (
    /所得控除/.test(q) &&
    /対象|使え|なり|でき|受け|含め|入れ/.test(q) &&
    !/費|保険|扶養|年金|配偶|家族|障害|障がい|利子|住宅|寄附|寄付|勤労|寡婦|ひとり親|雑損|基礎控除|退職|給与/.test(
      q,
    )
  )
    return 'deduction'
  if (/講習/.test(q) && !license.test(q) && !knownCourse.test(q)) return 'course'
  if (
    /受給者|受給中|手当|給付金/.test(q) &&
    /住所|転居|引っ?越|転入|転出|届|申請|受け取|手続/.test(q) &&
    !service.test(q) &&
    !/残業|産休|通勤|家族手当|住宅手当|扶養手当|退職|賃金|出産/.test(q)
  )
    return 'benefit'
  if (
    /子供|子ども|こども|高校生/.test(q) &&
    /何人|人数|数え|カウント|第[1-9一二三四五]子/.test(q) &&
    !/子の看護|児童|相続|扶養控除|手当|世帯|養育費|保険|保育|勤務|学校|休暇|控除額|所得税/.test(q)
  )
    return 'child'
  if (!service.test(q)) {
    if (
      /認定調査|認定.{0,14}(申請|更新|有効|期限|転居|引っ?越)|申請.{0,15}(認定|入院)|入院.{0,22}申請|調査員.{0,14}(本人|普段|日頃|訪問)/.test(
        q,
      )
    )
      return 'certification'
    if (
      /事業者/.test(q) &&
      /詳し|情報|探し|調べ|変更|変え|替え|不満/.test(q) &&
      !/通信|電話|取引|個人情報|販売|電力|電気|契約|ガス|行政|消費者|登録|事業者番号|法人|商号|建設/.test(q)
    )
      return 'service'
  }
  if (!auth.test(q) && q.length <= 64) {
    if (!definesParkingNotice(q) && /出頭|弁明(?:通知)?書|検挙/.test(q)) return 'notice'
    if (
      /使用者/.test(q) &&
      /責任|なぜ|なんで/.test(q) &&
      !/勤務|従業員|会社|労働|職場|雇用|事故|被用者|使用者責任|事業|損害|民法|車の|所有者/.test(q)
    )
      return 'liability'
  }
  if (
    !payment.test(q) &&
    q.length <= 44 &&
    /納め(?:な|ず|られ)|支払わな|払わな|未納の|滞納|納付期限|納期限を過ぎ|納付しな|納付せず|督促状|催告書|催促状/.test(
      q,
    )
  )
    return 'arrears'
  if (
    !transaction.test(q) &&
    !phoneDispute(q) &&
    (/(?:契約書|契約前|契約時|引き?渡し|見積書).{0,35}(確認|気を?付け|注意|チェック|見れば|見る|一式|内訳)/.test(
      q,
    ) ||
      (/日以内|期限|休日|土日/.test(q) &&
        /届か|届きま|間に合わ/.test(q) &&
        /販売|事業者|信販会社|クレジット/.test(q)))
  )
    return 'agreement'
  if (
    !borrow.test(q) &&
    ((enrollment.test(q) && /年齢|合算|収入|親子|夫婦|制限|何歳|共同|連名/.test(q)) ||
      /いくらまで借り|借り(?:られ|入れ).{0,8}(?:上限|限度|金額)|返済期間|保証料|保証人.{0,6}必要/.test(q))
  )
    return 'borrowing'
  if (
    /敷地面積|塀.{0,14}境界|工事の(?:流れ|手順)|土地の面積/.test(q) &&
    !/道路|水路|公道|私道|隣地|隣家|隣の|工事請負|住宅|建築基準|新築|占用|リフォーム|接道|所有権|建[蔽ぺ]い?率/.test(
      q,
    )
  )
    return 'land'
  if (
    /働き方改革/.test(q) &&
    /概要|どんな|どのような|とは|知りたい|教え/.test(q) &&
    !/年休|有給|労働時間|残業|賃金|同一労働|休憩|休日|運転/.test(q)
  )
    return 'reform'
}

export const subjectJoin = 'について、\n'

function subjectKey(question: string) {
  if (!question || question.length > 260 || question.includes(subjectJoin) || /\n補足　\S/.test(question))
    return
  const q = question.normalize('NFKC').replace(/\s/g, '')
  // A past payment after sudden illness can be a reimbursement inquiry.
  // Keep emergency cues for an ongoing event and for requests for help.
  const subject =
    /(?:支払|払|立て替え|負担し)(?:い?ました|った|た)/.test(q) &&
    !/今も|緊急|今すぐ|助けて|救急|119|苦しい|意識が/.test(q)
      ? q.replace(/急病で/g, '')
      : q
  if (
    /第?[0-9一二三四五六七八九十百]+条|条文|条項|何条|判例|別件|もう(?:一|1)つの質問|急病|救急|詐欺|送金|事故|緊急|助けて|(?:など|や)ほかの/.test(
      subject,
    )
  )
    return
  return topic(q.replace(/[.,、。?!・:「」]/g, ''))
}

// Only intercept high-confidence conflicts with a named, but incidental,
// amount or change of address. A looser cue is used only when Ask has no
// answer, candidate, emergency instruction or article lookup.
export function needsSubjectBeforeRouting(question: string) {
  const key = subjectKey(question)
  if (key === 'driverPoints') return true
  if (key === 'recordScheme')
    return !/別件|それと|それぞれ|ついでに|あわせて|併せて|ほかに|別の質問|残業|有給|労働時間|休憩|未払|支払期限|免許|交通/.test(
      question,
    )
  if (
    key !== 'taxChange' &&
    key !== 'course' &&
    key !== 'workEnd' &&
    key !== 'closure' &&
    key !== 'estateBill' &&
    key !== 'refundNotice'
  )
    return false
  const q = question.normalize('NFKC')
  if (
    /[?？]\s*[^?？。]|別件|ついでに|それと|あわせて|についても|さらに|ほかに|別の質問|給与明細|残業|副業|転出届|転入届|転居届|住所変更届|マイナポータルで転出/.test(
      q,
    )
  )
    return false
  if (key === 'closure' || key === 'refundNotice' || key === 'estateBill') return true
  if (key === 'workEnd')
    return !/税|年収|手取り|育児|有給|手当|予告|支払|いくら|何日|契約期間|保険|交通|免許|運転|借金/.test(q)
  return key === 'taxChange'
    ? /年収|給料|給与|所得|税額が/.test(q)
    : /オンライン|ウェブ|ネット|遠隔/.test(q) &&
        !/年収|所得税|住民税|手取り|税金|申告|支給|保険料|時給|最低賃金|労働時間|休憩|有給|出産|育休|給付|手当/.test(
          q,
        )
}

export function missingSubject(question: string): DetailPrompt | undefined {
  const key = subjectKey(question)
  if (!key) return
  const { title, help, label, values, example }: Subject = subjects[key]
  const choices = values.map((v) =>
    typeof v === 'string'
      ? { label: v, detail: v }
      : { label: v[0], detail: v[1], ...(v[2] ? { hint: v[2] } : {}) },
  )
  return {
    title,
    help,
    label,
    example: example ?? choices[0].detail,
    retain: { kind: 'subject', topic: key, question, choices },
  }
}

export function independentSubject(key: SubjectKey, other: string) {
  const fiscal = /年収|所得税|住民税|贈与税|相続税|税金|年末調整|手取り/
  const road = /免許|運転|自転車|講習|交通|車道|道路|信号|標識|横断歩道|違反金|駐車|反則/
  const work = /労働時間|休憩時間|残業代|年次有給休暇|年休|最低賃金|割増賃金|時間外労働/
  const hasTax = [
    'taxChange',
    'return',
    'deduction',
    'premium',
    'withholding',
    'arrears',
    'refundNotice',
    'estateBill',
    'child',
    'benefit',
    'borrowing',
  ].includes(key)
  const hasRoad = [
    'course',
    'notice',
    'driverPoints',
    'parkingBill',
    'liability',
    'land',
    'arrears',
  ].includes(key)
  if (/その|引き続き|あわせて|も含|そのとき|だと|の場合|それ(?!ぞれ)|この|上記|同じ|それなら/.test(other))
    return false
  if (key === 'recordScheme' && /影響|同じ|変化|減る|増える|加入|違い|未納/.test(other)) return false
  if (/関連|比較|比べ|加え|差し引|関係|変わる|控除|含め/.test(other)) return false
  if (fiscal.test(other) && !road.test(other) && !work.test(other)) {
    if (!hasTax) return true
    // A named gross salary does not identify who sent a notice to a
    // deceased relative, or the payer of an unspecified refund.
    if (
      ['estateBill', 'refundNotice', 'arrears'].includes(key) &&
      /(?:年収|年俸|給与収入)[はが:：\s]*[\d０-９,，]+[万億円]/.test(other) &&
      /税金|所得税|住民税|手取り/.test(other) &&
      !/家族|故人|死亡|亡くな|確定申告|年末調整|滞納|支払|納付|払いすぎ|還付|差押|未納|申告額/.test(other)
    )
      return true
    // An explicit salary scenario may follow a stand-alone course or
    // premium question. A tax or deduction follow-up stays attached.
    return (
      key === 'premium' &&
      /年収[\d０-９,，]+万/.test(other) &&
      /税金|所得税|住民税/.test(other) &&
      !/保険|年金|手取り/.test(other)
    )
  }
  return (
    (!hasRoad && road.test(other) && !fiscal.test(other) && !work.test(other)) ||
    (work.test(other) &&
      !road.test(other) &&
      !fiscal.test(other) &&
      !['reform', 'agreement', 'liability', 'benefit', 'premium', 'course'].includes(key))
  )
}

const nextContext: Record<SubjectKey, string> = {
  claimPlan:
    '受診時の保険者、領収書、診療内容の明細などの有無を確認し、当時の保険者に申請方法を相談してください。',
  closure: '雇用されていたか、勤務先からの通知、退職日といつ何の支払いがあったかを確認してください。',
  workEnd: '誰と雇用契約を結び、誰がいつ何を伝えたか、通知や勤務表を確認してください。',
  recordScheme: '給与明細や雇用契約書などで保険の種類と働いた期間を確認し、保険の種類を指定してください。',
  people: '職場か学校か、相手との関係、いつからどんな出来事が続いたかを確認してください。',
  premium: '納付書の発行元と対象月を確認し、金額・支払方法・期限のうちどれを知りたいか補ってください。',
  withholding: '通知書の項目名、対象になる年と、年金から引かれた時期を確認してください。',
  taxChange: 'どの年と比べて、収入・控除・源泉徴収額のどこが変わったか、手元の明細を確認してください。',
  return: '何か所からどんな収入があったか、対象年と年末調整の有無を整理してください。',
  deduction: '支出の名目、実際に支払った人、支払った年を確認してください。',
  course: '案内にある講習の正式名と実施機関、受講期限やオンライン受講の欄を確認してください。',
  benefit: '手当の名前、受給者と家族のどちらが転居するか、いつの手続かを確認してください。',
  child: '制度名と、数えたい子どもそれぞれの年齢や生活費の負担状況を整理してください。',
  certification: '申請の種類、申請日や更新日、問い合わせたい手続の段階を確認してください。',
  service: '利用中のサービス名と、契約書にある連絡先や変更の項目を確認してください。',
  driverPoints: '免許の違反点数なら前回の違反の点数や時期、別の制度なら制度名を教えてください。',
  parkingBill:
    '手元の標章や書類にある表題、宛名の立場を確認してください。個人名や通知番号をここに入力する必要はありません。',
  notice: '書類の表題と発行元、期限や連絡先を手元で確認してください。番号や名前の入力は不要です。',
  liability: '書類の宛先が誰の立場を指すのか、責任を問われた出来事や書類名を整理してください。',
  estateBill:
    '税目と年度、発行元、納期限を確認してください。通知を受け取っただけで、全額を負担する人が決まるわけではありません。',
  refundNotice: '通知名、発行した自治体か税務署、申告や納付をした時期を確認してください。',
  arrears:
    '支払先と納付書の期限、督促が届いているかを確認してください。期限が迫っている場合は支払先へ早めにご相談ください。',
  agreement: '契約の内容、どこで誰から勧誘を受けたか、書面を受け取った日を確認してください。',
  borrowing: '募集要項や商品説明の対象者、利用目的、金額や期間の欄を確認してください。',
  land: '土地と道路の位置関係、境界を確認したい相手や工事の目的を整理してください。',
  reform: '知りたい制度名と、働き方、問題になった時期を確認してください。',
}

export function suppliedSubject(text: string) {
  if (!text.includes(subjectJoin)) return
  const [detail, original, other] = text.split(subjectJoin)
  if (!detail || !original || other !== undefined) return
  const key = subjectKey(original)
  if (key) return { key, original, detail, check: nextContext[key] }
}

// Naming a subject does not substitute a new goal for the actual question.
// Keep the general source search available when the nearest rule would, for
// example, compute a tax amount instead of explaining collection in arrears.
export function notACalculation(text: string) {
  const supplied = suppliedSubject(text)
  if (
    supplied &&
    subjects[supplied.key].values.some((v) => (typeof v === 'string' ? v : v[1]) === supplied.detail)
  ) {
    const { key, original } = supplied
    if (key === 'agreement')
      return !/解除|取り消|取消|キャンセル|返品|解約|断り|撤回|届か|届きま/.test(original)
    if (key === 'recordScheme') return !recordTaxQuestion(original.normalize('NFKC').replace(/\s/g, ''))
    if (key === 'driverPoints') return false
    if (key === 'parkingBill') return !selectedParkingSubject(supplied.detail, original)
    if (key === 'notice') return /出頭|弁明/.test(original)
    if (key === 'course' && supplied.detail !== '運転免許の更新時講習')
      return !/年齢|歳|誕生日|期間内|受けなければ/.test(original)
    if (['claimPlan', 'certification', 'withholding', 'taxChange', 'arrears', 'estateBill'].includes(key))
      return true
  }
  const q = text.normalize('NFKC').replace(/\s/g, '')
  if (
    /別件|それぞれ|併せ|あわせ|ついでに|[?。!].+(?:は|か|も|教えて)|計算|何円|試算|税率|いくら|控除|課税所得|延滞税|期限後申告|加算税/.test(
      q,
    )
  )
    return false
  return /所得税/.test(q) && /期限を?過ぎ|払わない|納めない|督促|滞納|未納|納付しない|納付が遅/.test(q)
}
