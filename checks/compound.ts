import { spacingExamples } from './spacing-consult.ts'
import { velocityExamples } from './velocity-consult.ts'
import { offencesExamples } from './offences-consult.ts'
import { creditsExamples } from './credits-consult.ts'
import { mobileExamples } from './mobile-consult.ts'
import { permitExamples } from './permit-consult.ts'
import { fixedExamples } from './fixed-consult.ts'
import { lightingExamples } from './lighting-consult.ts'
import { roadlaneExamples } from './roadlane-consult.ts'
import { passingExamples } from './passing-consult.ts'
import { movementExamples } from './manoeuvre-consult.ts'
import { reliefExamples } from './pension-relief-consult.ts'
import { lossExamples } from './loss-consult.ts'
import { feeExamples } from './taito-consult.ts'
export { feeExamples }
import { sharedExamples } from './shared-examples.ts'
import { everydayExamples } from './everyday-examples.ts'
import { fieldExamples } from './field-examples.ts'
import type { Scalar } from '../src/engine.ts'

// Examples written for regression, not a sample of real users or a hold-out accuracy estimate.
export const groups: [string, string[]][] = [
  ['時給と休憩と有給は？', ['wage', 'break', 'leave']],
  ['東京でバイトです。時給1,200円、8時間勤務で休憩45分。大丈夫？', ['wage', 'break']],
  ['東京で時給1200円。8時間働いて休憩45分。最低賃金と有給は？', ['wage', 'break', 'leave']],
  [
    '休憩と有給、最低賃金、解雇予告手当と無期転換をそれぞれ確認したい',
    ['break', 'leave', 'wage', 'notice', 'conversion'],
  ],
  ['勤続半年です。年休の日数と年5日の時季指定について', ['leave', 'designation']],
  ['有給の付与日数と年5日取得の義務は？', ['leave', 'designation']],
  ['日給制の最低賃金と休憩が気になります', ['wage-conversion', 'break']],
  ['歩合制の最低賃金と年次有給休暇について', ['wage-commission', 'leave']],
  ['産後の就業制限と出生届の期限を知りたい', ['postpartum', 'registry']],
  ['解雇予告と無期転換について', ['notice', 'conversion']],
  ['母が亡くなった。相続分と基礎控除と相続税の総額は？', ['inheritance', 'allowance', 'estate']],
  ['妻と子供2人、遺産1億です。分け方と税金について教えて', ['inheritance', 'estate']],
  ['相続の基礎控除と税金と分け方', ['allowance', 'estate', 'inheritance']],
  ['法定相続分と相続税の基礎控除を確認したい', ['inheritance', 'allowance']],
  ['贈与税と相続税はどう違う？', ['gift', 'estate']],
  ['年収5,000万円で、所得税と住民税と贈与税は？', ['salary', 'gift']],
  ['給与収入1000万円の税金と休憩について', ['salary', 'break']],
  ['所得税と贈与税、相続税と相続税の基礎控除。それぞれ教えて', ['income', 'gift', 'allowance', 'estate']],
  ['課税所得500万円と一般贈与300万円、所得税と贈与税は？', ['income', 'gift']],
  ['課税所得700万円。課税遺産総額1,000万円。所得税と相続税を計算', ['income', 'estate']],
  ['元本50万円。年利18%、遅延損害金は年26%。上限は？', ['interest', 'damages']],
  ['借金の利息と、返済が遅れたらどうなる？', ['interest', 'damages']],
  ['解約料と支払いが遅れたときの遅延損害金。消費者契約法でどれぐらい？', ['cancellation', 'consumer-delay']],
  ['クーリングオフと返品はどう違う？通販でも使える？', ['cooling', 'mail-return']],
  ['訪問販売での解約料とクーリングオフと、未成年の契約は？', ['cancellation', 'cooling', 'minor']],
  ['ネット通販で注文した未成年者の契約、親の同意と返品特約が気になる', ['minor', 'mail-return']],
  ['普通借地と普通借家の期間を比較したい', ['land', 'building']],
  ['行政処分に不服がある。審査請求と取消訴訟の両方の期限は？', ['appeal', 'suit']],
  ['審査請求、取消訴訟、民法の期間計算と裁判所の休日について', ['appeal', 'suit', 'period', 'court-day']],
  ['投票と結婚の年齢、成年になる時期も知りたい', ['election', 'marriage', 'adult']],
  ['何歳で成人して、選挙に行けますか？', ['adult', 'election']],
  ['祝日と民法の初日不算入の関係は？', ['holiday', 'period']],
  ['国会の定足数と参議院否決後の再可決、憲法改正の発議について', ['quorum', 'repass', 'amendment']],
  ['株主総会の特別決議と国会の定足数はどう違う？', ['stock', 'quorum']],
]

export const salaryQuestions: [string, number][] = [
  ['年収5000万のそれぞれの税金について教えて', 50000000],
  ['年収５，０００万円で所得税・住民税・森林環境税・復興特別所得税は？', 50000000],
  ['年収は五千万円です。税額と手取りを知りたい', 50000000],
  ['５千万の年収。所得税と住民税っていくら？', 50000000],
  ['給料が年5000万円です、何の税がいくら？', 50000000],
  ['給与の支払金額は50,000,000円。各税を見たい', 50000000],
  ['年収1億2,000万なら税金はいくらですか', 120000000],
  ['年収700万円の所得税は？', 7000000],
  ['年収1000万で給料から何が引かれますか？', 10000000],
  ['2026年分の給与収入が300万円なら税引き後は？', 3000000],
  ['給与年収は5千万円、手取りと税の内訳は？', 50000000],
]

// Colloquial, partial and cross-domain requests; synthetic cases with explicit expected coverage.
export const spoken: [string, string[]][] = [
  ['給料が年5000万だと税金もろもろいくら引かれる？社会保険込みで', ['salary']],
  ['年収800万円で所得税・住民税・手取り、確定申告が必要かも知りたい', ['salary', 'payfile']],
  ['年収5,000万円、横浜市住まいです。税金の内訳が知りたい', ['salary']],
  ['会社員です。年間5千万稼いだら税と社会保険、いくら残る？', ['salary']],
  ['年収5000万円と年収6000万円、税金と手取りはどれだけ変わる？', ['salary']],
  ['課税所得500万円と贈与300万円、所得税と贈与税をざっくり', ['income', 'gift']],
  ['東京在住で、年収は5000万円、ふるさと納税の上限と住民税と所得税は？', ['salary']],
  [
    '東京のコンビニで時給1200円、8時間バイトして休憩は30分です。違法？有休も取れる？',
    ['wage', 'break', 'leave'],
  ],
  ['パートで半年経った、年休は何日？年に5日取らないとだめ？', ['leave', 'designation']],
  ['アルバイトで時給1100円、週3日で半年、休み時間と年休はどうなる？', ['wage', 'break', 'leave']],
  ['9時間働いて休みは30分だけ、残業代と休憩と最低賃金のこと教えて', ['break', 'wage']],
  ['週4日で1年半働いた。年休何日もらえる？会社が指定できるのは何日？', ['leave', 'designation']],
  ['バイトの時給1,100円で、休憩と有給と残業代が気になる', ['wage', 'break', 'leave']],
  ['月給20万、1日8時間勤務で休憩30分。最低賃金と休憩はどうですか', ['wage-conversion', 'break']],
  ['出産後の職場復帰はいつ？赤ちゃんの出生届は何日以内？', ['postpartum', 'registry']],
  ['父が死亡、遺産1億、母と私と妹。誰がいくらもらえて税金はどうなる？', ['inheritance', 'estate']],
  ['父の遺産6000万。妻と子2人の法定相続分と相続税はいくら？', ['inheritance', 'estate']],
  ['父が亡くなりました。死亡届はいつ？相続人は誰で、相続税はいくら？', ['registry', 'inheritance', 'estate']],
  ['相続税の基礎控除と法定相続分と税額を計算して', ['allowance', 'inheritance', 'estate']],
  ['遺産1億円、配偶者と子供2人。相続税の控除と相続分と税金は？', ['allowance', 'inheritance', 'estate']],
  ['父から500万円もらったら贈与税はいくら？相続する場合との差は？', ['gift', 'estate']],
  ['普通借家が半年契約、借地は20年。更新できる？', ['building', 'land']],
  ['20万円を年利20%で借りた。延滞すると年30%。それぞれ上限超え？', ['interest', 'damages']],
  ['30万円を借りています。金利と遅延損害金はどれだけ払う？', ['interest', 'damages']],
  ['元本100万、利息が20%、返済が遅れたら25%。高すぎる？', ['interest', 'damages']],
  ['通販の解約と返品、クーリングオフできる？', ['mail-return', 'cooling']],
  ['通販で中学生が勝手に買った。取り消しや返品できる？', ['minor', 'mail-return']],
  ['訪問販売のクーリングオフ期間とキャンセル料が知りたい', ['cooling', 'cancellation']],
  ['未成年の通販。親の同意がなく、クーリングオフか返品できる？', ['minor', 'mail-return', 'cooling']],
  ['17歳で結婚したり投票したりできる？大人は何歳？', ['marriage', 'election', 'adult']],
  ['18歳になった。選挙権や結婚、契約は一人でできますか', ['adult', 'election', 'marriage']],
  ['2008年5月2日生まれ。成人、結婚、選挙はいつから？', ['adult', 'marriage', 'election']],
  ['役所の処分に不服。訴訟と審査請求はいつまで？', ['appeal', 'suit']],
  ['不服申立ての期限と裁判の期限の違いは？', ['appeal', 'suit']],
  ['裁判の末日が休日だったら？祝日かどうかも', ['court-day', 'holiday']],
  ['議会で何人が出席して、何人が賛成すれば再可決？', ['quorum', 'repass']],
  ['株主総会と国会の定足数と、再可決の違いが気になります', ['stock', 'quorum', 'repass']],
  // Questions with implied second topics, ambiguous terms and uncovered requests.
  ['年収500万円と700万円で税金はいくら変わる？', ['salary']],
  ['給与年収が5000万で親から300万円もらった。住民税と贈与税、それぞれ計算できる？', ['salary', 'gift']],
  ['年収は1200万円。所得税と住民税、相続税は別々に知りたい', ['salary', 'estate']],
  ['年収は850万で副業もある。社会保険料と住民税、贈与税も一緒に確認したい', ['salary', 'gift']],
  [
    '父が亡くなりました。死亡届はいつまで？相続人と遺産の分け方、相続税も教えて',
    ['registry', 'inheritance', 'estate'],
  ],
  ['赤ちゃんが生まれた。出生届をいつまでに出す？仕事は産後いつから復帰できる？', ['registry', 'postpartum']],
  ['子どもが産まれた。産後休業と出生届は何日以内？', ['postpartum', 'registry']],
  ['17歳です。いつから選挙で投票できる？結婚は何歳から？', ['election', 'marriage']],
  ['月給18万円で1日9時間、休憩30分。最低賃金クリアしてる？', ['wage-conversion', 'break']],
  [
    '契約社員で6年目。有給、無期雇用への切り替え、解雇予告のルールが知りたい',
    ['leave', 'conversion', 'notice'],
  ],
  ['歩合制なんだけど、最低賃金を下回ってないかと休憩時間が気になる', ['wage-commission', 'break']],
  ['パートの時給は1,200円。休憩なしで7時間働いた。有休は何日？', ['wage', 'break', 'leave']],
  ['スマホでネット注文した商品を返品したい。クーリングオフもできますか？', ['mail-return', 'cooling']],
  ['50万円を借りた。金利の上限と返済が遅れたときの利率は？', ['interest', 'damages']],
  ['行政の処分を取り消したい。審査請求と裁判はいつまでにすればいい？', ['appeal', 'suit']],
  ['国会で法律案を再可決するときの定足数と、憲法改正の条件を比べたい', ['repass', 'quorum', 'amendment']],
  ['年収1000万円、所得税と住民税の内訳を教えて。ふるさと納税はいくらまで？', ['salary']],
  [
    '給与が年800万円、親から300万円の贈与、相続もある。それぞれ何税がいくらかかる？',
    ['salary', 'gift', 'estate'],
  ],
  ['年収5000万の税金と、親から500万もらった分の税金について教えて', ['salary', 'gift']],
  ['手取りと税金、年収が900万から1000万になるとどれだけ増える？', ['salary']],
  ['時給1100円です。最低賃金はクリアしてる？7時間ぶっ通しで休ませてもらえないのは？', ['wage', 'break']],
  ['月給25万で最低賃金は超えてるか、休み時間が足りるか知りたい', ['wage-conversion', 'break']],
  ['有給を何日もらえて、会社は何日取らせる必要があるの？', ['leave', 'designation']],
  ['バイトを今日クビになった。解雇予告や、残っている有給はどうなる？', ['notice', 'leave']],
  ['パートで週3日、勤続半年。有休が付く日数と、5日消化しないといけないか知りたい', ['leave', 'designation']],
  ['親が亡くなり遺産は8000万円。妻と子供2人で、取り分と税額は？', ['inheritance', 'estate']],
  ['母からの生前贈与と相続、税金が安いのはどっち？', ['gift', 'estate']],
  ['父が亡くなって、兄弟でいくらずつもらう？税金はどれだけかかる？', ['inheritance', 'estate']],
  ['ネットで買った商品、キャンセルか返品か、クーリングオフかどれが使える？', ['cooling', 'mail-return']],
  ['契約のキャンセル料と代金の支払いが遅れた場合の利息を教えて', ['cancellation', 'consumer-delay']],
  [
    '18歳の誕生日の前日に選挙がある。投票や結婚ができるかと成人扱いか教えて',
    ['election', 'marriage', 'adult'],
  ],
  ['子供が生まれたときの届け出と産休明けに働き始められる日を知りたい', ['registry', 'postpartum']],
  [
    '年収800万で給与以外の副収入50万。確定申告は？会社の休みも年5日取る必要ある？',
    ['payfile', 'designation'],
  ],
  ['父が亡くなった。死亡届と相続放棄の期限、相続税の控除額も知りたい', ['registry', 'renounce', 'allowance']],
  ['売上5000万円の所得税と消費税、全部でいくら？', ['income']],
  ['年収500万と700万の税負担と家に残るお金を比較したい', ['salary']],
  [
    '勤務先は東京、時給1200円。最低賃金・年次有給休暇・無期転換・解雇予告・年休5日義務を知りたい',
    ['wage', 'leave', 'conversion', 'notice', 'designation'],
  ],
]

// Expected labels stay hand-written. They are neither populated nor repaired by the classifier.
export type ConsultExample = {
  question: string
  expected: string[]
  gross?: number | null
  fields?: Record<string, Record<string, Scalar | null>>
  warnings?: string[]
}

// Fixed set of 30 phrasings first measured at b45c3f1.
export const contextExamples: ConsultExample[] = [
  {
    question: '年収5000万だと国と自治体にそれぞれいくら払うの？',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '給与年収は5000万円。住民税、所得税、復興税の内訳と確定申告について知りたい',
    expected: ['salary', 'payfile'],
    gross: 50000000,
  },
  {
    question: '年収5000万円の税金、申告が必要かと、親から結婚祝いにもらった300万円に贈与税がかかるか知りたい',
    expected: ['salary', 'payfile', 'gift'],
    gross: 50000000,
  },
  {
    question: '正社員で年俸5千万。税金とかいろいろ引かれたら実際いくら残る？',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '5000万の年収で手取りと税の内訳。来年子供が生まれたら違う？',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '年収5,000万円と6,000万円では、所得税・住民税にどれだけ差が出る？',
    expected: ['salary'],
    gross: null,
  },
  {
    question: '遺産1億を妻と子供2人で分けたら取り分は？税金は総額いくら？',
    expected: ['inheritance', 'estate'],
  },
  {
    question: '夫が亡くなり、子供は2人。相続する割合と基礎控除額と相続税が知りたい',
    expected: ['inheritance', 'allowance', 'estate'],
  },
  {
    question: 'お父さんが亡くなった。死亡届の期限と、遺産はどう分けるの？',
    expected: ['registry', 'inheritance'],
  },
  {
    question: '母から今年300万、父から200万を贈与された。自分の給与は年収500万で、各税金はいくら？',
    expected: ['salary', 'gift'],
    gross: 5000000,
  },
  {
    question: '時給千円で実働9時間、休みは昼の30分しかもらえません。賃金も休憩も違法？',
    expected: ['wage', 'break'],
  },
  {
    question: '週に3日のパート。半年働くと有休は何日つくの？何日使わないといけない？',
    expected: ['leave', 'designation'],
  },
  {
    question: 'アルバイトの時給が最低賃金以上かと、休憩を何分もらえるか知りたい',
    expected: ['wage', 'break'],
  },
  {
    question: 'バイトをいきなりクビと言われた。有給が残ってるけど、解雇予告手当は？',
    expected: ['leave', 'notice'],
  },
  {
    question: '契約社員5年目です。無期雇用に変えられる？有給は何日？',
    expected: ['conversion', 'leave'],
  },
  {
    question: '生まれた子の届けはいつまで？出産後何週間で職場に戻れる？',
    expected: ['registry', 'postpartum'],
  },
  {
    question: '18歳になったら大人？親の許可なく結婚できるし選挙にも行ける？',
    expected: ['adult', 'marriage', 'election'],
  },
  {
    question: '17歳が親に黙ってネットで服を買った。契約を取り消すか返品はできる？',
    expected: ['minor', 'mail-return'],
  },
  {
    question: '通販の定期購入をやめたい。解約料と返品条件を教えて',
    expected: ['cancellation', 'mail-return'],
  },
  {
    question: '消費者契約でキャンセル料と支払いが遅れたときの違約金に上限ある？',
    expected: ['cancellation', 'consumer-delay'],
  },
  {
    question: '知人に100万貸した。年利20%と、返済が遅れた場合の延滞金の上限をそれぞれ教えて',
    expected: ['interest', 'damages'],
  },
  {
    question: '土地を借りるときと家を借りるとき、普通の契約期間はどう違いますか',
    expected: ['land', 'building'],
  },
  {
    question: '行政処分に納得いかない。審査請求と取消訴訟の締め切り日は？',
    expected: ['appeal', 'suit'],
  },
  {
    question: '処分を争いたい。役所への申立ては何カ月？裁判所に訴えるならいつまで？',
    expected: ['appeal', 'suit'],
  },
  {
    question: '衆議院で議決するには何人必要？再可決は何人の賛成が必要？',
    expected: ['quorum', 'repass'],
  },
  {
    question: '年収800万円で贈与税と所得税の両方を計算してほしい',
    expected: ['salary', 'gift'],
    gross: 8000000,
  },
  {
    question: '住民税と相続税と贈与税の違いを整理して教えて',
    expected: ['salary', 'estate', 'gift'],
    gross: null,
  },
  {
    question: '休憩時間・時給・有給・会社の解雇予告は何日かを一度に聞きたい',
    expected: ['break', 'wage', 'leave', 'notice'],
  },
  {
    question: 'パートの有給日数、休憩時間、時給と税金・手取りを一覧にして',
    expected: ['leave', 'break', 'wage', 'salary'],
    gross: null,
  },
  {
    question: '年収1千万と2千万の税負担と、100万円を親からもらったときの税金もお願い',
    expected: ['salary', 'gift'],
    gross: null,
  },
]

// Preserve the 270 original texts for the first spelling comparison.
export const spellingBaseline: ConsultExample[] = [
  {
    question: '年俸3,000万円。確定申告と税金について教えて',
    gross: 30000000,
    expected: ['salary', 'payfile'],
  },
  ...salaryQuestions.map(([question, gross]) => ({ question, gross, expected: ['salary'] })),
  ...[...groups, ...spoken].map(([question, expected]) => ({ question, expected })),
  // Realistic variations. null means the amount must stay unanswered.
  {
    question: '会社員で年収が5千万円、手元にいくら残る？税の内訳もお願い',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '給与は年5,000万円。国に納める分と自治体に納める分を知りたい',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '額面が年5000万円なら、所得税、住民税と社保を引くといくら？',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '年収5000万で所得税と住民税、あと社会保険料も年いくらか教えて',
    expected: ['salary'],
    gross: 50000000,
  },
  { question: '年収854万円。所得税と住民税、ふるさと納税の上限は？', expected: ['salary'], gross: 8540000 },
  {
    question: '給与収入850万円、配偶者・子ども2人。税金と手取りをそれぞれ教えて',
    expected: ['salary'],
    gross: 8500000,
  },
  {
    question: '年収5000万円、賞与500万、ストックオプションもある。所得税に住民税、手取りは？',
    expected: ['salary'],
    gross: null,
  },
  { question: '年収600万円と800万円で毎月の手取りは何円違いますか', expected: ['salary'], gross: null },
  { question: '年収500万、来年700万になったら税金はいくら増える？', expected: ['salary'], gross: null },
  {
    question: '月給40万とボーナス120万。所得税と住民税と手取りが知りたい',
    expected: ['salary'],
    gross: null,
  },
  { question: '毎月50万円もらっています。所得税と住民税はいくら？', expected: ['salary'], gross: null },
  {
    question: '年収850万円だけど、NISAで300万円利益。どんな税金がかかる？',
    expected: ['salary'],
    gross: 8500000,
  },
  {
    question: '年収1000万円に加えて副業の売上500万円。所得税、住民税、消費税をまとめて',
    expected: ['salary'],
    gross: null,
  },
  {
    question: '都内で年収750万の会社員です。親から生前贈与も300万。税額と手取りを計算して',
    expected: ['salary', 'gift'],
    gross: 7500000,
  },
  {
    question: '年収1000万で配偶者無し、子無し、他に控除無し、社会保険料130万。手取りや税金が知りたい',
    expected: ['salary'],
    gross: 10000000,
  },
  {
    question: '年収5000万、一般贈与500万の2つ。税額とそれぞれの内訳は？',
    expected: ['salary', 'gift'],
    gross: 50000000,
  },
  {
    question: '給与年収1200万、課税所得800万で所得税と住民税を比較して',
    expected: ['salary', 'income'],
    gross: 12000000,
  },
  {
    question: '年収800万の会社員が親からマンションを生前贈与された場合、税金いくら？',
    expected: ['salary', 'gift'],
    gross: 8000000,
  },
  {
    question: '東京でパートです。1日7時間、休憩30分、時給1200円。有休は何日つく？これって合法？',
    expected: ['wage', 'break', 'leave'],
  },
  {
    question: '週3日、1日6時間、勤続半年です。有給何日？休憩は何分必要ですか？',
    expected: ['leave', 'break'],
  },
  {
    question: '有給が10日付いて、すでに3日取った。会社からあと何日と言われる？来年は何日？',
    expected: ['leave', 'designation'],
  },
  {
    question: '妊娠・出産したらいつまで休むの？出生届はいつまでにどこに出す？',
    expected: ['postpartum', 'registry'],
  },
  {
    question: '会社で契約更新されないと言われた。解雇予告手当と無期雇用への切替はできる？',
    expected: ['notice', 'conversion'],
  },
  {
    question: 'アルバイトで6時間超えてるのに休憩なし。残業代と最低賃金違反も知りたい',
    expected: ['break', 'wage'],
  },
  {
    question: '父が先月他界。母と私と妹の3人です。取り分、相続税と相続放棄の期限は？',
    expected: ['inheritance', 'estate', 'renounce'],
  },
  {
    question: '子ども2人と配偶者です。遺産1億について基礎控除と相続税とそれぞれいくらもらえるか',
    expected: ['inheritance', 'estate', 'allowance'],
  },
  {
    question: '遺産1億円。妻と子2人なら、それぞれの取り分と払う相続税を教えて',
    expected: ['inheritance', 'estate'],
  },
  { question: '父の土地を相続するのと生前贈与でもらうのはどっちが得？', expected: ['gift', 'estate'] },
  {
    question: '貸した10万円、利子の上限と返されなかったときの遅延損害金の上限',
    expected: ['interest', 'damages'],
  },
  {
    question: '100万円借りて年利18%で、返済遅れると年率25%。どっちも違法？',
    expected: ['interest', 'damages'],
  },
  {
    question: '息子が17歳で勝手にネットで買ったものは返品か解約できる？',
    expected: ['minor', 'mail-return'],
  },
  {
    question: '通販で注文した商品の返品、送料とキャンセル料は？クーリングオフもできる？',
    expected: ['mail-return', 'cancellation', 'cooling'],
  },
  {
    question: '2026年12月18日に行政処分を知りました。審査請求と取消訴訟はいつまでですか？',
    expected: ['appeal', 'suit'],
  },
  {
    question: '17歳です。結婚できる？次の選挙で投票できる？親に言わず契約もしたい',
    expected: ['marriage', 'election', 'minor'],
  },
  {
    question: '18歳になったら一人で契約したり結婚や投票したりできますか？',
    expected: ['adult', 'election', 'marriage'],
  },
  {
    question: '今年はいつが祝日？その日に裁判や役所の提出期限が重なったら？',
    expected: ['holiday', 'court-day'],
  },
  {
    question: '給与年収は520万です。確定申告と、家賃収入の税金を一緒に知りたい',
    expected: ['salary', 'payfile'],
    gross: null,
  },
  { question: '会社員で額面年収500万〜600万、税金は合わせていくら？', expected: ['salary'], gross: null },
  {
    question: '通販での返品とキャンセル料、商品代金の支払遅延の上限も知りたい',
    expected: ['mail-return', 'cancellation', 'consumer-delay'],
  },
  {
    question: '祖父の不動産を生前贈与と相続で比べたい。税金と法定相続分は？',
    expected: ['estate', 'gift', 'inheritance'],
  },
  ...contextExamples,
  // Additional cases for nearby concepts and conflicting amounts.
  {
    question: '年収500万と700万の税金の差と、親から100万円もらった分の税金は？',
    expected: ['salary', 'gift'],
    gross: null,
  },
  {
    question: '年収5000万。親から借りた500万円の返済と所得税・住民税の内訳は？',
    expected: ['salary'],
    gross: 50000000,
  },
  {
    question: '年収800万円で、成人祝いとして父から100万円もらった。給与の税金と贈与税は？',
    expected: ['salary', 'gift'],
    gross: 8000000,
  },
  {
    question: '贈与税と年収500万円の所得税について。祖父から200万円、父から300万円もらった',
    expected: ['gift', 'salary'],
    gross: 5000000,
  },
  {
    question: '年収500万円の住民税と、結婚祝いでもらったお金に贈与税がかかるか知りたい',
    expected: ['salary', 'gift'],
    gross: 5000000,
  },
  {
    question: '週3日、半年勤務の有給日数と毎年何日消化しないといけないか教えて',
    expected: ['leave', 'designation'],
  },
  {
    question: '会社から貰った有休、何日つく？年に何日取得が義務？休憩時間も教えて',
    expected: ['leave', 'designation', 'break'],
  },
  {
    question: 'ネットで靴を注文したけど返品はできる？解約時の違約金も心配',
    expected: ['mail-return', 'cancellation'],
  },
  {
    question: '行政処分への不服申立てと裁判所に訴える場合では、期限はどう違う？',
    expected: ['appeal', 'suit'],
  },
  {
    question: '17歳で結婚できる？18歳になったら大人？選挙に行ける年も知りたい',
    expected: ['marriage', 'adult', 'election'],
  },
  ...fieldExamples,
  ...everydayExamples,
]
export const roadExamples: ConsultExample[] = [
  {
    question: '自転車の歩道通行とヘルメット、青切符の年齢を教えて',
    expected: ['sidewalk', 'helmet', 'blueticket'],
  },
  {
    question: '普通免許は何歳で受験できますか？チャイルドシートは何歳まで？',
    expected: ['license', 'childseat'],
  },
  {
    question: '駐車と停車の違いと、駐停車禁止の距離、駐車禁止の距離、右側の余地を比べたい',
    expected: ['stoptype', 'nostop', 'nopark', 'clearance'],
  },
  { question: '飲酒と喫煙は何歳から？刑事責任は何歳から？', expected: ['alcohol', 'tobacco', 'criminalage'] },
  { question: '自転車のヘルメットと歩道通行はどうなってる？', expected: ['helmet', 'sidewalk'] },
  {
    question: '自転車で歩道を走るとき、ヘルメットは義務？青きっぷの対象年齢は？',
    expected: ['sidewalk', 'helmet', 'blueticket'],
  },
  {
    question: '年収5000万の税金と19歳の喫煙制限は？',
    expected: ['salary', 'tobacco'],
    gross: 50000000,
    fields: { tobacco: { age: 19 } },
  },
  {
    question: '5歳の子のチャイルドシートと車の免許の年齢を知りたい',
    expected: ['childseat', 'license'],
    fields: { license: { age: null, months: null } },
  },
  {
    question: '18歳でお酒とたばこは大丈夫？',
    expected: ['alcohol', 'tobacco'],
    fields: { alcohol: { age: 18 }, tobacco: { age: 18 } },
  },
  {
    question: '13歳の子が自転車で歩道を走る条件と青切符の年齢とヘルメット義務は？',
    expected: ['sidewalk', 'blueticket', 'helmet'],
    fields: {
      sidewalk: { age: 13, bicycle: null, ground: null },
      blueticket: { age: 13 },
      helmet: { role: null },
    },
  },
  {
    question: '荷下ろしは駐車に当たる？車を止めた後の右側の余地は3.5mです',
    expected: ['stoptype', 'clearance'],
    fields: { clearance: { width: 350, applicability: null } },
  },
  {
    question: '交差点から5m、消火栓から3mの所に駐車できますか',
    expected: ['nostop', 'nopark'],
    fields: {
      nostop: { place: 'intersection', distance: null },
      nopark: { place: 'hydrant', distance: null },
    },
  },
  {
    question: '横断歩道の端から5mに停車できる？消火栓から4mに駐車できる？',
    expected: ['nostop', 'nopark'],
    fields: { nostop: { place: 'crossing', distance: 500 }, nopark: { place: 'hydrant', distance: 400 } },
  },
  {
    question: '17歳6か月で普通免許を受験できる？6歳の子にチャイルドシートは必要？',
    expected: ['license', 'childseat'],
    fields: { license: { age: 17, months: 6 }, childseat: { age: 6, ride: null } },
  },
  { question: '国政選挙の選挙権と飲酒の年齢制限は一緒？', expected: ['election', 'alcohol'] },
  {
    question: '自転車の歩道通行の条件を知りたい。自転車の青切符はいくら？',
    expected: ['sidewalk'],
    warnings: ['対象年齢'],
  },
  {
    question: '子どものチャイルドシートはいつまで必要？自転車のヘルメットの購入補助は？',
    expected: ['childseat'],
    warnings: ['補助金'],
  },
  {
    question: '年収800万円の手取りと、自転車の青切符の納付方法は？',
    expected: ['salary'],
    gross: 8000000,
    warnings: ['対象年齢'],
  },
  { question: '車庫の前の駐車制限は？交差点の駐停車禁止の距離も教えて', expected: ['nopark', 'nostop'] },
  {
    question: '運転中の自転車のヘルメット義務と普通免許の受験年齢の両方が知りたい',
    expected: ['helmet', 'license'],
  },
]
export const workplaceExamples: ConsultExample[] = [
  {
    question: '当店は常時十人。就業規則を届け出る？定年は60歳です',
    expected: ['regulations', 'retirement'],
    fields: { regulations: { workers: 10, applicability: null }, retirement: { retirementAge: 60 } },
  },
  {
    question: '定年は60歳、就業規則は何人から必要？',
    expected: ['retirement', 'regulations'],
    fields: { retirement: { retirementAge: 60 }, regulations: { workers: null } },
  },
  { question: '法定労働時間と法定休日の日数、休憩時間を教えて', expected: ['hours', 'dayoff', 'break'] },
  {
    question: '法定労働時間は？最長日の実働8時間。週の実働は40時間。休憩は何分？',
    expected: ['hours', 'break'],
    fields: { hours: { longest: 480, weekly: 2400 }, break: { work: null, rest: null } },
  },
  { question: '法定休日は週に何日？休憩と休日の違いは', expected: ['dayoff', 'break'] },
  {
    question: '時間外労働の上限、休日労働込みの上限、深夜の割増率を比べたい',
    expected: ['overtime', 'workload', 'premium'],
  },
  {
    question: '労災の解雇制限と予告手当、退職時の賃金は何日？',
    expected: ['protection', 'notice', 'finalpay'],
  },
  { question: '退職後の賃金と休業手当の最低額は？', expected: ['finalpay', 'suspension'] },
  {
    question: '1日の平均賃金1万円でその日の休業手当は6000円。退職時の給料についても知りたい',
    expected: ['suspension', 'finalpay'],
    fields: { suspension: { averagePay: 10000, paid: 6000 }, finalpay: { afterRequest: null } },
  },
  {
    question: '産前休業と産後の働ける時期と産後パパ育休の違いは？',
    expected: ['prenatal', 'postpartum', 'papaleave'],
  },
  {
    question: '双子を妊娠中です。産前休業と産後の働ける時期を知りたい',
    expected: ['prenatal', 'postpartum'],
    fields: { prenatal: { pregnancy: 'multiple' }, postpartum: { day: null } },
  },
  {
    question: '生後8か月です。育児時間と法定休憩の違いは？',
    expected: ['feeding', 'break'],
    fields: { feeding: { infantMonths: 8 }, break: { work: null, rest: null } },
  },
  { question: '子の看護等休暇と介護休暇は、何日ずつ？', expected: ['childcare', 'carebreak'] },
  {
    question: '介護休暇と介護休業の違いは？今年度に介護休暇を2日使った。介護休業を3回に分けて通算93日。',
    expected: ['carebreak', 'careleave'],
    fields: { carebreak: { familyCount: null, careUsed: 2 }, careleave: { careDays: 93, careTimes: 3 } },
  },
  {
    question: '小3までの子が二人、今年度は子の看護等休暇を3日使った、介護休暇とあと何日ずつ取れる？',
    expected: ['childcare', 'carebreak'],
    fields: {
      childcare: { childrenCount: 2, childUsed: 3 },
      carebreak: { familyCount: null, careUsed: null },
    },
  },
  {
    question: '産後パパ育休を2回に分けて合計28日。介護休業は通算93日、どう違う？',
    expected: ['papaleave', 'careleave'],
    fields: { papaleave: { birthDays: 28, birthTimes: 2 }, careleave: { careDays: 93, careTimes: null } },
  },
  {
    question: '年収5000万の税金と、退職時の賃金の支払期限と定年年齢について教えて',
    expected: ['salary', 'finalpay', 'retirement'],
    gross: 50000000,
    fields: { retirement: { retirementAge: null } },
  },
  {
    question: '月60時間を超えた残業の割増率と36協定の限度時間を比較したい',
    expected: ['premium', 'overtime'],
    fields: { premium: { band: null, night: null }, overtime: { extended: null } },
  },
  {
    question: '法定労働時間と最低賃金と年次有給休暇、それぞれの条件は？',
    expected: ['hours', 'wage', 'leave'],
  },
  { question: '産休中の解雇制限と解雇予告はどう違う？', expected: ['protection', 'notice'] },
  { question: '36協定の上限と単月100時間の上限はどう違う？', expected: ['overtime', 'workload'] },
  { question: '法定休日の日数と法定休日に深夜に働いた時の割増率は？', expected: ['dayoff', 'premium'] },
  {
    question: '産前休業と子の看護等休暇と育児時間を知りたい',
    expected: ['prenatal', 'childcare', 'feeding'],
  },
  {
    question: '介護休業と介護休暇はいつ使う？介護休業給付金の金額も気になる',
    expected: ['careleave', 'carebreak', 'carepay'],
  },
]
export const insuranceExamples: ConsultExample[] = [
  {
    question: '20歳の学生。国民年金は何号で、今年度の国民年金の保険料はいくら？',
    expected: ['national', 'pensionfee'],
    fields: { national: { age: 20 }, pensionfee: { fiscal: null } },
  },
  {
    question: '現在59歳です。国民年金と厚生年金の加入年齢の違いは？',
    expected: ['national', 'kosei'],
    fields: { national: { age: 59 }, kosei: { age: 59 } },
  },
  {
    question: '厚生年金は何歳まで、老齢厚生年金は何歳からもらえますか？',
    expected: ['kosei', 'pensionwork'],
  },
  {
    question: '現在65歳、受給資格期間は10年、厚生年金の加入期間は1か月。老齢基礎年金と老齢厚生年金の条件は？',
    expected: ['pensionbase', 'pensionwork'],
    fields: {
      pensionbase: { age: 65, qualified: 120 },
      pensionwork: { age: 65, qualified: 120, employeeMonths: 1 },
    },
  },
  {
    question: '老齢基礎年金の受給資格と、いつから受け取れるか開始月を知りたい。年金は何月分から？',
    expected: ['pensionbase', 'pensionstart'],
  },
  {
    question: '1961年4月1日生まれ。年金は何月分から？振り込みはいつ？',
    expected: ['pensionstart', 'pensionpay'],
    fields: { pensionstart: { born: '1961-04-01' }, pensionpay: { coveredDay: null } },
  },
  {
    question: '2026年3月分の年金の振込日と、老齢基礎年金の受給要件を調べて',
    expected: ['pensionpay', 'pensionbase'],
    fields: { pensionpay: { coveredDay: '2026-03-01' }, pensionbase: { qualified: null } },
  },
  {
    question: '令和8年度の国民年金保険料の月額と納付期限は？',
    expected: ['pensionfee', 'pensiondue'],
    fields: { pensionfee: { fiscal: 'fy26' }, pensiondue: { coveredDay: null } },
  },
  {
    question: '2026年11月分の国民年金の保険料と納付期限を教えて',
    expected: ['pensionfee', 'pensiondue'],
    fields: { pensionfee: { fiscal: 'fy26' }, pensiondue: { coveredDay: '2026-11-01' } },
  },
  {
    question: '国民年金に入る人は何歳？厚生年金に入る人は何歳？雇用保険の加入条件は？',
    expected: ['national', 'kosei', 'jobcover'],
  },
  {
    question: '週20時間、31日雇われるパートで雇用保険に加入できる？年休も知りたい',
    expected: ['jobcover', 'leave'],
    fields: { jobcover: { weekly: 1200, prospect: 31 }, leave: { months: null, minutes: 1200 } },
  },
  {
    question: '会社都合退職で失業手当の対象になりますか。解雇予告は何日前？',
    expected: ['jobqual', 'notice'],
  },
  { question: '失業手当の受給条件と待期期間と給付日数', expected: ['jobqual', 'jobwait', 'jobdays'] },
  { question: '雇用保険の加入条件と、被保険者期間の数え方を比較して', expected: ['jobcover', 'jobmonth'] },
  {
    question: '賃金支払基礎日数は10日、基礎時間は80時間。基本手当の受給資格と1か月の数え方は？',
    expected: ['jobmonth', 'jobqual'],
    fields: { jobmonth: { paidDays: 10, paidMinutes: 4800 }, jobqual: { recentTwo: null, recentOne: null } },
  },
  {
    question: '離職前2年で11か月、直近1年で6か月。失業保険の受給要件と給付日数は？',
    expected: ['jobqual', 'jobdays'],
    fields: { jobqual: { recentTwo: 11, recentOne: 6 }, jobdays: { earnedYears: null } },
  },
  {
    question: '基本手当の待期と所定給付日数。45歳で離職、算定基礎期間は20年、失業日数は7日。',
    expected: ['jobwait', 'jobdays'],
    fields: { jobdays: { separation: 45, earnedYears: 20 }, jobwait: { idle: 7 } },
  },
  {
    question: '高年齢求職者給付金の日数と老齢基礎年金の受給資格を知りたい',
    expected: ['jobsenior', 'pensionbase'],
  },
  {
    question: '年収5000万の税金の内訳と国民年金の納付期限を別々に教えて',
    expected: ['salary', 'pensiondue'],
    fields: { pensiondue: { coveredDay: null } },
    gross: 50000000,
  },
  { question: '国民年金の保険料はいくら？障害年金の診断書をどこに提出する？', expected: ['pensionfee'] },
  {
    question: '雇用保険の加入手続きと、法定休憩の時間を教えて',
    expected: ['break'],
    warnings: ['雇用保険は所定時間'],
  },
  {
    question: '退職金と失業手当の待期、給付日数について教えて',
    expected: ['jobwait', 'jobdays'],
    warnings: ['退職金や離職票'],
  },
  { question: '年金の定期振込日と国民年金の支払期限を比較して', expected: ['pensionpay', 'pensiondue'] },
  { question: '育児時間と雇用保険の加入条件はどう違う？', expected: ['feeding', 'jobcover'] },
]
export const medicalExamples: ConsultExample[] = [
  { question: '健康保険の標準報酬月額は何等級？傷病手当金の計算方法は？', expected: ['standardpay', 'sick'] },
  { question: '傷病手当金は何日分で、いつまでに申請するの？', expected: ['sick', 'benefitlimit'] },
  { question: '出産育児一時金と出産手当金の違いとそれぞれの金額を知りたい', expected: ['baby', 'maternity'] },
  { question: '退職後に任意継続する期限と国保へ切り替える期限の違いは？', expected: ['voluntary', 'nhi'] },
  {
    question: '国保の窓口負担は何割？後期高齢者医療の自己負担割合も教えて',
    expected: ['copay', 'seniorrate'],
  },
  {
    question: '介護保険と後期高齢者医療はそれぞれ何歳から加入するの？',
    expected: ['carecover', 'seniorcover'],
  },
  { question: '児童手当の申請期限と振込月は？', expected: ['childrequest', 'childmonth'] },
  { question: '児童手当は何歳までもらえる？第3子の加算と月額は？', expected: ['childage', 'childamount'] },
  {
    question: '2026年3月31日に退職。任意継続と国保の加入期限について。',
    expected: ['voluntary', 'nhi'],
    fields: { voluntary: { retired: '2026-03-31', continuous: null }, nhi: { retired: '2026-03-31' } },
  },
  {
    question: '退職前に健保に継続加入2か月。国民健康保険の届出期限と任意継続の申出期限を比較したい',
    expected: ['voluntary', 'nhi'],
    fields: { voluntary: { continuous: 2 }, nhi: { retired: null } },
  },
  {
    question: '退職した後、国民年金の加入条件と国民健康保険の切り替え期限を教えて',
    expected: ['national', 'nhi'],
  },
  {
    question: '雇用保険の加入条件、健康保険の標準報酬月額の等級の決め方は？',
    expected: ['jobcover', 'standardpay'],
  },
  {
    question: '退職後の任意継続の加入条件と失業手当の待期期間を知りたい',
    expected: ['voluntary', 'jobwait'],
  },
  {
    question: '年収5000万のそれぞれの税金と児童手当の月額を知りたい。',
    expected: ['salary', 'childamount'],
    fields: { childamount: { older: null, siblings: null } },
    gross: 50000000,
  },
  {
    question: '年収650万円の税金と、傷病手当金の金額は？',
    expected: ['salary', 'sick'],
    fields: { sick: { absent: null, average: null } },
    gross: 6500000,
  },
  {
    question: '給与収入は1200万円、所得税と住民税の内訳、それと出産育児一時金はいくら？',
    expected: ['salary', 'baby'],
    fields: { baby: { infants: null } },
    gross: 12000000,
  },
  {
    question: '健康保険の報酬月額は31万円。標準報酬月額は何等級で、出産手当金は何日分？',
    expected: ['standardpay', 'maternity'],
    fields: { standardpay: { remuneration: 310000 }, maternity: { average: null } },
  },
  {
    question: '連続で10日休んだ。標準報酬月額の平均は30万円。傷病手当金は何日分、申請期限も知りたい',
    expected: ['sick', 'benefitlimit'],
    fields: { sick: { absent: 10, average: 300000 }, benefitlimit: { trigger: null, applicability: null } },
  },
  {
    question: '出産手当金と傷病手当金の額の違いは？傷病手当金の平均標準報酬月額は28万円。',
    expected: ['maternity', 'sick'],
    fields: { maternity: { average: null }, sick: { average: null } },
  },
  { question: '傷病手当金の待期と失業手当の待期はそれぞれ何日？', expected: ['sick', 'jobwait'] },
  {
    question: '病気で休んだら傷病手当金、会社の都合で休んだら休業手当。それぞれの金額を教えて',
    expected: ['sick', 'suspension'],
  },
  { question: '傷病手当金と年次有給休暇の日数を確認したい', expected: ['sick', 'leave'] },
  {
    question: '出産予定日は令和8年10月31日、実際の出産日は2026年11月3日。出産手当金と一時金の額は？',
    expected: ['maternity', 'baby'],
    fields: {
      maternity: { expectedBirth: '2026-10-31', actualBirth: '2026-11-03' },
      baby: { infants: null },
    },
  },
  {
    question: '双子を出産しました。出産育児一時金の金額、申請期限も知りたい',
    expected: ['baby', 'benefitlimit'],
    fields: { baby: { infants: 2, applicability: null } },
  },
  {
    question: '子どもを産むと出産手当金と出産一時金はそれぞれいくら？児童手当は何歳まで？',
    expected: ['maternity', 'baby', 'childage'],
  },
  { question: '出産育児一時金はいくらですか。産後休業はいつまでですか。', expected: ['baby', 'postpartum'] },
  { question: '出産手当金を計算したい。産前休業は何週前から？', expected: ['maternity', 'prenatal'] },
  { question: '出産間近です。出生届の期限と出産育児一時金の額は？', expected: ['registry', 'baby'] },
  {
    question: '出産手当金の金額と請求期限、産後パパ育休は何日取れますか？',
    expected: ['maternity', 'benefitlimit', 'papaleave'],
  },
  {
    question: '出産一時金はいくら？児童手当の申請が遅れたら何月分から？',
    expected: ['baby', 'childrequest'],
  },
  {
    question: '子どもが生まれました。出生届と児童手当の申請期限を教えて',
    expected: ['registry', 'childrequest'],
  },
  {
    question: '申請日は2026年4月7日で、出生日は令和8年3月31日。児童手当は何月分からで、何月に支払い？',
    expected: ['childrequest', 'childmonth'],
    fields: {
      childrequest: { eventDay: '2026-03-31', applied: '2026-04-07' },
      childmonth: { coveredDay: null },
    },
  },
  {
    question: '2026年7月分の児童手当はいつ振り込まれますか？月額も知りたい',
    expected: ['childmonth', 'childamount'],
    fields: { childmonth: { coveredDay: '2026-07-01' } },
  },
  {
    question: '令和8年8月分の児童手当の振り込みはいつ？対象年齢は何歳まで？',
    expected: ['childmonth', 'childage'],
    fields: { childmonth: { coveredDay: '2026-08-01' }, childage: { born: null } },
  },
  {
    question: '児童手当。3歳未満が1人、3歳以上の支給対象が2人、年長のきょうだいは0人。月額と振込月は？',
    expected: ['childamount', 'childmonth'],
    fields: { childamount: { underThree: 1, older: 2, siblings: 0 } },
  },
  {
    question: '2023年4月1日生まれ。児童手当は何歳まで？月額はいくら？',
    expected: ['childage', 'childamount'],
    fields: { childage: { born: '2023-04-01' }, childamount: { underThree: null, older: null } },
  },
  { question: '児童手当の対象年齢と、子の看護等休暇の日数を確認したい', expected: ['childage', 'childcare'] },
  {
    question: '児童手当の15日特例と定期支払月、それに第3子加算も教えて',
    expected: ['childrequest', 'childmonth', 'childamount'],
  },
  {
    question: '児童手当と年金の振込月は？2026年11月分の児童手当について',
    expected: ['childmonth', 'pensionpay'],
    fields: { childmonth: { coveredDay: null }, pensionpay: { coveredDay: null } },
  },
  {
    question: '児童手当はいつまでに申請？申請書はどこでもらえるの？',
    expected: ['childrequest'],
    warnings: ['児童手当の書類'],
  },
  {
    question: '生年月日は2020年9月3日。受診日は2026年12月1日。国保の窓口負担は何割？児童手当は何歳まで？',
    expected: ['copay', 'childage'],
    fields: { copay: { born: '2020-09-03', serviceDay: '2026-12-01' }, childage: { born: null } },
  },
  { question: '後期高齢者医療の加入年齢、医療費の窓口負担は何割？', expected: ['seniorcover', 'seniorrate'] },
  {
    question: '現在65歳です。介護保険は何号？後期高齢者医療はいつから加入？',
    expected: ['carecover', 'seniorcover'],
    fields: { carecover: { age: 65 }, seniorcover: { age: 65 } },
  },
  {
    question: '後期高齢者医療の負担割合と、介護保険の加入年齢を知りたい',
    expected: ['seniorrate', 'carecover'],
  },
  { question: '病院での自己負担は何割？高額療養費の申請期限も知りたい', expected: ['copay', 'benefitlimit'] },
  { question: '介護保険の加入年齢と介護休業の上限日数は？', expected: ['carecover', 'careleave'] },
  { question: '介護保険は何歳から、国民年金は何歳まで加入？', expected: ['carecover', 'national'] },
  { question: '傷病手当金の金額と申請書の書き方が気になる', expected: ['sick'], warnings: ['振込日、書類'] },
  {
    question: '国保に加入する期限は？任意継続の保険料も計算できる？',
    expected: ['nhi'],
    warnings: ['退職後の保険料'],
  },
  {
    question: '給与年収800万円の税金と任意継続の保険料は？',
    expected: ['salary'],
    gross: 8000000,
    warnings: ['退職後の保険料'],
  },
  {
    question: '児童手当の振り込み口座を変える方法と、出生届の期限を教えて',
    expected: ['registry'],
    warnings: ['児童手当の書類'],
  },
]
export const successionExamples: ConsultExample[] = [
  {
    question: '父が亡くなりました。何をいつまでにする？',
    expected: ['registry', 'renounce', 'lastreturn', 'estatefile', 'landheir'],
    fields: {
      registry: { event: 'death', on: null },
      renounce: { known: null },
      landheir: { acquired: null },
    },
  },
  {
    question: '親が亡くなりました。必要な手続きと期限を一覧で',
    expected: ['registry', 'renounce', 'lastreturn', 'estatefile', 'landheir'],
  },
  {
    question: '父が亡くなった。死亡届、相続放棄、準確定申告、相続税、相続登記の期限をまとめて',
    expected: ['registry', 'renounce', 'lastreturn', 'estatefile', 'landheir'],
  },
  { question: '死亡届と相続放棄の期限は？', expected: ['registry', 'renounce'] },
  { question: '相続税の申告期限と税額はいくら？', expected: ['estatefile', 'estate'] },
  { question: '相続税の総額と申告期限は？', expected: ['estate', 'estatefile'] },
  { question: '贈与税はいくらで、いつまでに申告？', expected: ['gift', 'giftfile'] },
  { question: '相続税と贈与税の申告期限は？', expected: ['estatefile', 'giftfile'] },
  { question: '遺産分割前の相続登記と遺産分割後の登記の期限を教えて', expected: ['landheir', 'landdivide'] },
  {
    question: '相続の手続きはいつまでにやる？',
    expected: ['registry', 'renounce', 'lastreturn', 'estatefile', 'landheir'],
  },
  { question: '別の市へ引っ越すとき何をいつまでに出す？', expected: ['moveout', 'movein'] },
  {
    question: '市外へ引越し。転出届、転入届、住所変更登記の期限は？',
    expected: ['moveout', 'movein', 'landname'],
  },
  { question: '同じ市内で引っ越し。転居届と住所変更登記は何日以内？', expected: ['movewithin', 'landname'] },
  { question: '父が亡くなって家を相続。相続税と登記の期限は？', expected: ['estatefile', 'landheir'] },
  {
    question: '転入届と児童手当の申請期限は？',
    expected: ['movein', 'childrequest'],
    fields: { movein: { occurred: null }, childrequest: { eventDay: null } },
  },
  { question: '相続登記はいつまで？相続税は何円？', expected: ['landheir', 'estate'] },
  { question: '相続税額を計算して申告期限も教えて', expected: ['estate', 'estatefile'] },
  { question: '死亡届、準確定申告と相続税はいつまで？', expected: ['registry', 'lastreturn', 'estatefile'] },
  { question: '法定相続分と相続税の申告期限を教えて', expected: ['inheritance', 'estatefile'] },
  { question: '相続税と準確定申告の期限は？', expected: ['estatefile', 'lastreturn'] },
  { question: '旧住所の転出と新住所の転入はいつまで？', expected: ['moveout', 'movein'] },
  {
    question: '家族が亡くなった。相続の手続きと期限が分からない',
    expected: ['registry', 'renounce', 'lastreturn', 'estatefile', 'landheir'],
  },
  { question: '相続放棄と遺留分侵害額請求の時効、それぞれの期限は？', expected: ['renounce', 'legitime'] },
  { question: '転入届・転居届・世帯変更届の期限を比べたい', expected: ['movein', 'movewithin', 'household'] },
  {
    question: '父が2026年1月6日に死亡。相続放棄の期限と相続税の申告期限は？',
    expected: ['renounce', 'estatefile'],
    fields: { renounce: { known: null }, estatefile: { known: null } },
  },
  {
    question: '相続を知った日は2026年1月6日。相続放棄と準確定申告、相続税の申告期限は？',
    expected: ['renounce', 'lastreturn', 'estatefile'],
    fields: {
      renounce: { known: '2026-01-06' },
      lastreturn: { known: '2026-01-06' },
      estatefile: { known: '2026-01-06' },
    },
  },
  {
    question: '令和7年に贈与された。贈与税と相続税の申告期限は？',
    expected: ['giftfile', 'estatefile'],
    fields: { giftfile: { givenYear: 2025 }, estatefile: { known: null } },
  },
  {
    question: '不動産の相続登記と住所変更登記、いつから義務化されて期限はいつまで？',
    expected: ['landheir', 'landname'],
  },
  {
    question: '転入日は2026年4月1日、転入届と児童手当の申請期限は？',
    expected: ['movein', 'childrequest'],
    fields: { movein: { occurred: '2026-04-01' }, childrequest: { eventDay: null, applied: null } },
  },
  {
    question: '相続を知った日は2026年1月6日。相続登記と相続税の申告期限は？',
    expected: ['landheir', 'estatefile'],
    fields: { landheir: { known: '2026-01-06', acquired: null }, estatefile: { known: '2026-01-06' } },
  },
  {
    question: '相続税の基礎控除と申告期限、相続放棄の期限をまとめて教えて',
    expected: ['allowance', 'estatefile', 'renounce'],
  },
  { question: '転居届の期限と世帯主変更届の期限は？', expected: ['movewithin', 'household'] },
  { question: '相続放棄の必要書類と期限、死亡届はいつまで？', expected: ['renounce', 'registry'] },
  {
    question: '相続放棄の期限はいつまで？遺言書の書き方と相続登記の期限も知りたい',
    expected: ['renounce', 'landheir'],
    warnings: ['遺言'],
  },
  {
    question: '2026年に贈与を受けた。贈与税の税率と申告期限を教えて',
    expected: ['gift', 'giftfile'],
    fields: { giftfile: { givenYear: 2026 } },
  },
  {
    question: '転出届、転入届の期限。転出予定日は2026年4月1日',
    expected: ['moveout', 'movein'],
    fields: { moveout: { leaving: null, submitted: null }, movein: { occurred: null } },
  },
]
export const inheritanceTaxExamples: ConsultExample[] = [
  {
    question:
      '父が他界。法定相続人は3人、死亡保険金は2000万円、死亡退職金は3000万円。非課税の枠をそれぞれ教えて',
    expected: ['lifeallowance', 'deathpay'],
    fields: {
      lifeallowance: { count: 3, received: 20000000, recipients: null },
      deathpay: { count: 3, received: 30000000, recipients: null },
    },
  },
  {
    question: '死亡保険金と死亡退職金の非課税枠、相続税の基礎控除も教えて',
    expected: ['lifeallowance', 'deathpay', 'allowance'],
  },
  { question: '死亡保険金と相続税の基礎控除は別ですか', expected: ['lifeallowance', 'allowance'] },
  {
    question: '課税価格の合計は1億円。基礎控除と課税遺産総額、相続税の総額を教えて',
    expected: ['estateprice', 'allowance', 'estate'],
    fields: { estateprice: { net: 100000000 }, estate: { taxable: null } },
  },
  {
    question: '課税価格の合計額は1億円で法定相続人は3人。基礎控除後の課税遺産総額と相続税の総額は？',
    expected: ['estateprice', 'estate'],
    fields: { estateprice: { net: 100000000, count: 3 }, estate: { taxable: null } },
  },
  {
    question: '相続税の総額と配偶者の税額軽減、申告期限を知りたい',
    expected: ['estate', 'spousecap', 'estatefile'],
  },
  { question: '配偶者の税額軽減と孫の相続税の2割加算の両方を教えて', expected: ['spousecap', 'surcharge'] },
  {
    question: '相続開始時の年齢は15歳。相続税で未成年者控除と障害者控除は？',
    expected: ['minorcredit', 'disabilitycredit'],
    fields: { minorcredit: { age: 15 }, disabilitycredit: { age: 15, kind: null } },
  },
  {
    question: '相続税で未成年者控除と障害者控除は併用できるの？',
    expected: ['minorcredit', 'disabilitycredit'],
    warnings: ['計算順'],
  },
  {
    question: '父から相続した仏壇は非課税？葬式費用で控除できるものは？',
    expected: ['ritualasset', 'funeral'],
  },
  {
    question: '2029年5月1日に相続開始。暦年贈与の加算期間と加算額を教えて',
    expected: ['giftperiod', 'giftadd'],
    fields: {
      giftperiod: { opened: '2029-05-01' },
      giftadd: { opened: '2029-05-01', recent: null, earlier: null },
    },
  },
  { question: '生前贈与はいつから相続税に加算？いくら加算する？', expected: ['giftperiod', 'giftadd'] },
  {
    question: '生前贈与の加算対象期間と加算額、相続税の申告期限を教えて',
    expected: ['giftperiod', 'giftadd', 'estatefile'],
  },
  {
    question: '死亡退職金と死亡保険金、どっちも非課税？相続放棄の期限は？',
    expected: ['deathpay', 'lifeallowance', 'renounce'],
  },
  {
    question: '遺産は1億で妻と子2人。課税遺産総額と配偶者の税額軽減、法定相続分と相続税の総額も知りたい',
    expected: ['spousecap', 'estateprice', 'estate', 'inheritance'],
    fields: {
      spousecap: { net: null, acquired: null },
      estateprice: { net: null },
      estate: { taxable: null },
    },
  },
  {
    question: '配偶者が亡くなった。死亡保険金と相続税の申告期限は？',
    expected: ['lifeallowance', 'estatefile'],
  },
  { question: '妻と子二人。1億円相続したら税金は？配偶者控除も知りたい', expected: ['spousecap', 'estate'] },
  {
    question: '相続税はいくら？相続税の基礎控除と死亡保険金の非課税枠を教えて',
    expected: ['estate', 'allowance', 'lifeallowance'],
  },
  {
    question: '年収5000万円です。税金の内訳と、父が他界してもらった死亡保険金の非課税枠を教えて',
    expected: ['salary', 'lifeallowance'],
    fields: { lifeallowance: { received: null, count: null } },
    gross: 50000000,
  },
  {
    question: '相続税の基礎控除と法定相続人の数。死亡保険金と死亡退職金の枠も。',
    expected: ['allowance', 'lifeallowance', 'deathpay'],
  },
  { question: '死亡保険金と死亡退職金の非課税枠を比べたい', expected: ['lifeallowance', 'deathpay'] },
  {
    question: '相続税の基礎控除と課税遺産総額、相続税の総額を知りたい',
    expected: ['allowance', 'estateprice', 'estate'],
  },
  {
    question: '相続税の未成年者控除と障害者控除はそれぞれいくら？',
    expected: ['minorcredit', 'disabilitycredit'],
  },
  { question: '生前贈与の加算対象期間と加算額を計算して', expected: ['giftperiod', 'giftadd'] },
  { question: '相続税の配偶者の税額軽減と課税遺産総額を教えて', expected: ['spousecap', 'estateprice'] },
  {
    question: '相続税で法定相続人は3人。死亡保険金の非課税と葬儀費用の控除について聞きたい',
    expected: ['lifeallowance', 'funeral'],
  },
  {
    question: '相続税の総額、配偶者の税額軽減と未成年者控除と障害者控除と2割加算を順番に',
    expected: ['estate', 'spousecap', 'minorcredit', 'disabilitycredit', 'surcharge'],
  },
  {
    question: '相続税の申告期限、基礎控除額と死亡退職金の非課税限度額は？',
    expected: ['estatefile', 'allowance', 'deathpay'],
  },
  {
    question: '死亡保険金の非課税枠と死亡退職金の非課税枠、法定相続人の数は2人か3人か未確認です',
    expected: ['lifeallowance', 'deathpay'],
    fields: { lifeallowance: { count: null }, deathpay: { count: null } },
  },
  { question: '生前贈与はいつから加算？贈与税はいくら？', expected: ['gift', 'giftperiod'] },
  {
    question: '父の相続で死亡保険金は2,000万円、死亡退職金は3,000万円。非課税の限度は？',
    expected: ['lifeallowance', 'deathpay'],
    fields: { lifeallowance: { received: 20000000 }, deathpay: { received: 30000000 } },
  },
  {
    question: '相続税の非課税枠。生命保険金と死亡退職金の対象額を比較して',
    expected: ['lifeallowance', 'deathpay'],
  },
  {
    question: '年収5000万の税金と相続税の未成年者控除を教えて',
    expected: ['salary', 'minorcredit'],
    gross: 50000000,
  },
  {
    question: '基礎控除を引いた残りと配偶者の税額軽減を、課税価格の合計2億円で確認したい',
    expected: ['estateprice', 'spousecap'],
    fields: { estateprice: { net: 200000000 }, spousecap: { net: 200000000, acquired: null } },
  },
]
export const parentingExamples: ConsultExample[] = [
  { question: '小学校の入学年度と子の看護等休暇は何歳までか教えて', expected: ['schoolstart', 'nurseage'] },
  {
    question: '感染症の学級閉鎖は子の看護等休暇の対象か、あと何日取れるか教えて',
    expected: ['nursecause', 'childcare'],
  },
  {
    question: '有期雇用でも育休は取れる？ 通常の育休の分割回数も知りたい',
    expected: ['parententry', 'parentparts'],
  },
  { question: '通常の育休の最終日とパパ・ママ育休プラスの最終日は？', expected: ['parentend', 'parentplus'] },
  { question: '育休の申出期限と育児休業の最終日を知りたい', expected: ['parentnotice', 'parentend'] },
  {
    question: '3歳未満の育児の時短勤務と、就学前の柔軟な働き方の措置は何種類必要か',
    expected: ['shortshift', 'flexwork'],
  },
  {
    question: '育児のテレワークは月何日、養育両立支援休暇は年何日必要？',
    expected: ['flexremote', 'flexdays'],
  },
  {
    question: '育児の残業免除と時間外労働の上限、それに深夜業の制限も教えて',
    expected: ['familyexempt', 'familyhours', 'familynight'],
  },
  {
    question: '育休取得率の公表義務と40歳の介護制度の情報提供はいつ？',
    expected: ['parentpublish', 'careinfo'],
  },
  {
    question: '介護休業は何日まで？ 介護のための短時間勤務の回数と期間も教えて',
    expected: ['careleave', 'careoptions'],
  },
  {
    question: '2017年4月2日生まれ。小学校の入学年度と子の看護休暇がいつまで使えるか知りたい',
    expected: ['schoolstart', 'nurseage'],
    fields: { schoolstart: { born: '2017-04-02' }, nurseage: { born: '2017-04-02' } },
  },
  {
    question: '子の看護休暇で入学式に行けるか、対象年齢と日数も教えて',
    expected: ['nursecause', 'nurseage', 'childcare'],
  },
  {
    question: '契約社員の育休は取れる？ いつまでで、何回に分けて取れる？',
    expected: ['parententry', 'parentend', 'parentparts'],
  },
  {
    question: '産後パパ育休は何日、通常の育児休業は何回に分けられる？',
    expected: ['papaleave', 'parentparts'],
  },
  {
    question: 'パートで育休を取る条件と、会社への申出期限、育休は何歳まで？',
    expected: ['parententry', 'parentnotice', 'parentend'],
  },
  {
    question: '育児休業の分割回数と申出期限、通常の最終日も',
    expected: ['parentparts', 'parentnotice', 'parentend'],
  },
  { question: '3歳未満の育児の時短と育児の残業免除はどうなる？', expected: ['shortshift', 'familyexempt'] },
  {
    question: '育児の柔軟な働き方の措置は何種類？ テレワークと養育両立支援休暇の必要日数も知りたい',
    expected: ['flexwork', 'flexremote', 'flexdays'],
  },
  {
    question: '介護による深夜業の制限と残業免除はそれぞれ何か月？',
    expected: ['familynight', 'familyexempt'],
  },
  { question: '介護の時間外労働の上限と、36協定の原則限度は違うの？', expected: ['familyhours', 'overtime'] },
  { question: '育児の時間外労働の制限と夜勤免除を比べたい', expected: ['familyhours', 'familynight'] },
  { question: '介護の短時間勤務と40歳の介護の情報提供はいつですか', expected: ['careoptions', 'careinfo'] },
  {
    question: '常時雇用は301人。育児休業の取得状況の公表義務と就業規則の作成義務は？',
    expected: ['parentpublish', 'regulations'],
    fields: { parentpublish: { employees: 301 }, regulations: { workers: null } },
  },
  { question: '子の看護休暇の対象年齢と児童手当の対象年齢を整理して', expected: ['nurseage', 'childage'] },
  {
    question: '育休はいつまでに申し出る？産後パパ育休との分割回数の違いも',
    expected: ['parentnotice', 'papaleave', 'parentparts'],
  },
]
export const parentBenefitExamples: ConsultExample[] = [
  { question: '子の育休はいつまで？育休給付はいつまで？', expected: ['parentend', 'benefitend'] },
  { question: '育児休業給付の加入期間と金額を知りたい', expected: ['benefitqual', 'leavepay'] },
  {
    question: '育児休業給付はいつまで受け取れる？初回申請期限も確認したい',
    expected: ['benefitend', 'leavefile'],
  },
  {
    question: '育休給付の支給日数は何日分？育休中に何時間働けますか',
    expected: ['benefitdays', 'childwork'],
  },
  {
    question: '産後パパ育休の給付金と出生後休業支援給付金はそれぞれいくら？',
    expected: ['birthpay', 'supportpay'],
  },
  { question: '出生時育児休業給付の就業上限と金額を調べたい', expected: ['birthwork', 'birthpay'] },
  {
    question: '介護休業給付で何日働ける？金額と申請期限も知りたい',
    expected: ['carework', 'carepay', 'carefile'],
  },
  { question: '育児時短就業給付はいくら？所得に含むかも知りたい', expected: ['shortpay', 'benefitfree'] },
  { question: '育休で給与と賞与の保険料は免除されますか', expected: ['leavepremium', 'leavebonus'] },
  { question: '産前産後休業と育児休業の保険料免除は何か月？', expected: ['motherpremium', 'leavepremium'] },
  {
    question: '育児時短就業給付の金額と養育特例で何か月遡れるか知りたい',
    expected: ['shortpay', 'carepension'],
  },
  {
    question: '2026年4月1日生まれです。育休の最終日と育児休業給付の対象最終日を教えて',
    expected: ['parentend', 'benefitend'],
    fields: { parentend: { born: '2026-04-01' }, benefitend: { born: '2026-04-01' } },
  },
  {
    question: '2026年4月1日生まれ。育休はいつまでで、育休の手当は何歳まで支給されますか',
    expected: ['parentend', 'benefitend'],
  },
  { question: '育休給付がいくらになるかと非課税かを知りたい', expected: ['leavepay', 'benefitfree'] },
  { question: '育児休業給付は支給日数が何日分で、給付率は何割ですか', expected: ['benefitdays', 'leavepay'] },
  { question: '産後パパ育休の期間と給付金額を教えて', expected: ['papaleave', 'birthpay'] },
  {
    question: '産後パパ育休の給付と上乗せはいくら？賃金日額1万円です',
    expected: ['birthpay', 'supportpay'],
    fields: { birthpay: { wageDay: 10000 }, supportpay: { wageDay: 10000 } },
  },
  {
    question: '育休中の社会保険料と、育児休業給付の初回申請期限を知りたい',
    expected: ['leavepremium', 'leavefile'],
  },
  {
    question: '育児時短就業給付はいくらで非課税？時短前30万、時短後28万',
    expected: ['shortpay', 'benefitfree'],
    fields: { shortpay: { baseMonth: 300000, shortWage: 280000 } },
  },
  {
    question: '育休開始日は2026年8月1日、育休終了日は2026年8月14日。給与とボーナスの社保は免除？',
    expected: ['leavepremium', 'leavebonus'],
    fields: {
      leavepremium: { fromDay: '2026-08-01', throughDay: '2026-08-14' },
      leavebonus: { fromDay: '2026-08-01', throughDay: '2026-08-14' },
    },
  },
  {
    question: '2026年10月31日で介護休業が終了。給付の申請期限と所得税について教えて',
    expected: ['carefile', 'benefitfree'],
    fields: { carefile: { endDay: '2026-10-31' } },
  },
  {
    question: '育休給付の支給額と就業時間の上限と申請期限も。賃金日額は1万2千円',
    expected: ['leavepay', 'childwork', 'leavefile'],
    fields: { leavepay: { wageDay: 12000 } },
  },
  {
    question: '妻は育休中。育休給付はいつまでもらえて配偶者控除の所得に入るの？',
    expected: ['benefitend', 'benefitfree'],
  },
  {
    question: '産休で保険料は何か月免除？出産手当金の支給額も知りたい',
    expected: ['motherpremium', 'maternity'],
  },
  {
    question: '介護休業給付の金額と申請期限は？休業中の賃金10万円、賃金日額1万円、支給日数30日',
    expected: ['carepay', 'carefile'],
    fields: { carepay: { wageDay: 10000, unitPay: 100000, paidDays: 30 } },
  },
  { question: '育休給付はいくら？上乗せの金額も知りたい', expected: ['leavepay', 'supportpay'] },
  {
    question: '時短前30万円・時短後28万円、育児時短就業給付の額と年金の養育特例が何年遡れるか教えて',
    expected: ['shortpay', 'carepension'],
    fields: { shortpay: { baseMonth: 300000, shortWage: 280000 } },
  },
]
export const expiredTripExamples: ConsultExample[] = [
  {
    question:
      '運転免許が期限切れです。更新を忘れたら失効しますか？自分で自転車に乗るときのヘルメットの努力義務も教えて。',
    expected: ['renewexpire', 'helmet'],
    fields: {
      renewexpire: {
        held: null,
        completed: null,
      },
      helmet: {
        role: null,
      },
    },
  },
]

export const ticketExamples: ConsultExample[] = [
  {
    question: '青切符の対象から外れる条件と、警察官が書面で告知するときの居所や氏名の確認は？',
    expected: ['ticketperson', 'ticketnotice'],
    fields: {
      ticketperson: {
        age: null,
        vehicle: null,
        permit: null,
        condition: null,
        cause: null,
        basis: null,
      },
      ticketnotice: {
        identity: null,
        risk: null,
      },
    },
  },
  {
    question: '警察官による反則行為の告知で逃亡のおそれは関係しますか？ 反則者の要件も知りたい。',
    expected: ['ticketnotice', 'ticketperson'],
    fields: {
      ticketnotice: {
        identity: null,
        risk: null,
      },
      ticketperson: {
        age: null,
        vehicle: null,
        permit: null,
        condition: null,
        cause: null,
        basis: null,
      },
    },
  },
  {
    question:
      '自転車の青切符の対象から外れる条件、居所についての告知の例外、通告書の送付費用と仮納付の返還条件は？',
    expected: ['ticketperson', 'ticketnotice', 'ticketsend', 'ticketcredit'],
    fields: {
      ticketperson: {
        age: null,
        vehicle: 'cycle',
        permit: null,
        condition: null,
        cause: null,
        basis: null,
      },
      ticketnotice: {
        identity: null,
        risk: null,
      },
      ticketsend: {
        origin: null,
        appearance: null,
      },
      ticketcredit: {
        after: null,
      },
    },
  },
  {
    question: '反則金の通告書の送付費用と仮納付後の返金条件を教えて',
    expected: ['ticketsend', 'ticketcredit'],
    fields: {
      ticketsend: {
        origin: null,
        appearance: null,
      },
      ticketcredit: {
        after: null,
      },
    },
  },
  {
    question: '交通反則金の仮納付が本納付になるケースと通告書の送料は？',
    expected: ['ticketcredit', 'ticketsend'],
    fields: {
      ticketcredit: {
        after: null,
      },
      ticketsend: {
        origin: null,
        appearance: null,
      },
    },
  },
  {
    question: '交通反則告知書は逃亡のおそれがなくても出ますか。通告書の送付費用も必要ですか',
    expected: ['ticketnotice', 'ticketsend'],
    fields: {
      ticketnotice: {
        identity: null,
        risk: null,
      },
      ticketsend: {
        origin: null,
        appearance: null,
      },
    },
  },
  {
    question: '自転車で16歳です。反則者の要件と青切符の送付費用を知りたい',
    expected: ['ticketperson', 'ticketsend'],
    fields: {
      ticketperson: {
        age: 16,
        vehicle: 'cycle',
        permit: null,
        condition: null,
        cause: null,
        basis: null,
      },
      ticketsend: {
        origin: null,
        appearance: null,
      },
    },
  },
  {
    question: '普通車での交通違反です。反則者の要件と、仮納付の返還について教えて',
    expected: ['ticketperson', 'ticketcredit'],
    fields: {
      ticketperson: {
        age: null,
        vehicle: 'car',
        permit: null,
        condition: null,
        cause: null,
        basis: null,
      },
      ticketcredit: {
        after: null,
      },
    },
  },
  {
    question: '反則金の仮納付の返還と通告書の送料について',
    expected: ['ticketcredit', 'ticketsend'],
    fields: {
      ticketcredit: {
        after: null,
      },
      ticketsend: {
        origin: null,
        appearance: null,
      },
    },
  },
  {
    question: '反則金の通告書の送付費用と年収5000万の税金の内訳は？',
    expected: ['ticketsend', 'salary'],
    fields: {
      ticketsend: {
        origin: null,
        appearance: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と、反則金の通告書の送付費用は？',
    expected: ['salary', 'ticketsend'],
    fields: {
      ticketsend: {
        origin: null,
        appearance: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5,000万円での税金と仮納付した反則金の返還は？',
    expected: ['salary', 'ticketcredit'],
    fields: {
      ticketcredit: {
        after: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '交通反則金を仮納付した後、別の種別の通告を受けたら返金されますか。年収5000万円の税金も確認したい。',
    expected: ['ticketcredit', 'salary'],
    fields: {
      ticketcredit: {
        after: 'other',
      },
    },
    gross: 50000000,
  },
  {
    question: '反則者の要件と、氏名が明らかかによる告知の例外、仮納付後の返金と通告書の送付費用を確認',
    expected: ['ticketperson', 'ticketnotice', 'ticketcredit', 'ticketsend'],
    fields: {
      ticketperson: {
        age: null,
        vehicle: null,
        permit: null,
        condition: null,
        cause: null,
        basis: null,
      },
      ticketnotice: {
        identity: null,
        risk: null,
      },
      ticketcredit: {
        after: null,
      },
      ticketsend: {
        origin: null,
        appearance: null,
      },
    },
  },
]

export const tickettimeExamples: ConsultExample[] = [
  {
    question: '青切符の仮納付の期限と、納付書の再交付について聞きたい',
    expected: ['ticketdays', 'ticketslip'],
    fields: {
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
      ticketslip: {
        stage: null,
        loss: null,
        timing: null,
      },
    },
  },
  {
    question: '反則金の納付書を紛失。再交付の方法と納付期限を確認したい',
    expected: ['ticketslip', 'ticketdays'],
    fields: {
      ticketslip: {
        stage: null,
        loss: 'lost',
        timing: null,
      },
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
    },
  },
  {
    question: '交通反則金の一括払いと、仮納付の日数は？',
    expected: ['ticketpay', 'ticketdays'],
    fields: {
      ticketpay: {
        kind: null,
        plan: 'all',
      },
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
    },
  },
  {
    question: '反則金の通告書が遅れて届いた。いつまでに払う？納付書もなくした。',
    expected: ['ticketdays', 'ticketslip'],
    fields: {
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
      ticketslip: {
        stage: null,
        loss: 'lost',
        timing: null,
      },
    },
  },
  {
    question: '反則金の仮納付の期限はいつまで、通告書の送付費用も必要ですか？',
    expected: ['ticketdays', 'ticketsend'],
    fields: {
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
      ticketsend: {
        origin: null,
        appearance: null,
      },
    },
  },
  {
    question: '交通反則金の分割納付は可能？公訴の提起が制限される条件も教えて',
    expected: ['ticketpay', 'ticketcase'],
    fields: {
      ticketpay: {
        kind: null,
        plan: 'parts',
      },
      ticketcase: {
        basis: null,
        progress: null,
        failure: null,
      },
    },
  },
  {
    question: '交通反則金の支払い期限、送付費用、納付書の再交付と分割納付は？',
    expected: ['ticketdays', 'ticketsend', 'ticketslip', 'ticketpay'],
    fields: {
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
      ticketsend: {
        origin: null,
        appearance: null,
      },
      ticketslip: {
        stage: null,
        loss: null,
        timing: null,
      },
      ticketpay: {
        kind: null,
        plan: 'parts',
      },
    },
  },
  {
    question: '反則金の公訴の制限、納付の期限と分割の可否は？',
    expected: ['ticketcase', 'ticketdays', 'ticketpay'],
    fields: {
      ticketcase: {
        basis: null,
        progress: null,
        failure: null,
      },
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
      ticketpay: {
        kind: null,
        plan: 'parts',
      },
    },
  },
  {
    question: '自転車の青切符は何歳からで、反則金の支払い期限は？',
    expected: ['blueticket', 'ticketdays'],
    fields: {
      blueticket: {
        age: null,
      },
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
    },
  },
  {
    question: '反則金を仮納付したら別の種別で通告。支払い期限はいつまで、返金はある？',
    expected: ['ticketcredit', 'ticketdays'],
    fields: {
      ticketcredit: {
        after: 'other',
      },
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
    },
  },
  {
    question: '青切符の反則金を分割納付できますか？ それと年収5,000万円のそれぞれの税金は？',
    expected: ['ticketpay', 'salary'],
    fields: {
      ticketpay: {
        kind: null,
        plan: 'parts',
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円の税金と、青切符の納付期限を確認したい。告知日は2026年12月28日。',
    expected: ['salary', 'ticketdays'],
    fields: {
      ticketdays: {
        paper: 'blue',
        correction: null,
        hardship: null,
        toldOn: '2026-12-28',
        stated: null,
        received: null,
        ended: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '反則金の仮納付と本納付で分割払いや再交付はできますか？ 納付書をなくしました。',
    expected: ['ticketpay', 'ticketslip'],
    fields: {
      ticketpay: {
        kind: 'both',
        plan: 'parts',
      },
      ticketslip: {
        stage: null,
        loss: 'lost',
        timing: null,
      },
    },
  },
  {
    question:
      '青切符の告知で氏名の確認ができなかった場合の例外と、交通反則金の通告前に公訴を提起できる場合を教えて',
    expected: ['ticketnotice', 'ticketcase'],
    fields: {
      ticketnotice: {
        identity: null,
        risk: null,
      },
      ticketcase: {
        basis: null,
        progress: null,
        failure: null,
      },
    },
  },
  {
    question: '反則金の本納付書を紛失しました。再発行と一括納付の条件は？',
    expected: ['ticketslip', 'ticketpay'],
    fields: {
      ticketslip: {
        stage: 'full',
        loss: 'lost',
        timing: null,
      },
      ticketpay: {
        kind: 'full',
        plan: 'all',
      },
    },
  },
  {
    question:
      '反則金の通告書が郵送で届きました。通告日は2026年9月30日、受取日は2026年10月1日。納付期限と通告書の送付費用を確認。',
    expected: ['ticketdays', 'ticketsend'],
    fields: {
      ticketdays: {
        paper: 'mail',
        correction: null,
        hardship: null,
        toldOn: null,
        stated: '2026-09-30',
        received: '2026-10-01',
        ended: null,
      },
      ticketsend: {
        origin: null,
        appearance: null,
      },
    },
  },
  {
    question: '反則金の告知是正で、仮納付の返還と公訴の制限を確認したい',
    expected: ['ticketcredit', 'ticketcase'],
    fields: {
      ticketcredit: {
        after: 'disputed',
      },
      ticketcase: {
        basis: 'dispute',
        progress: null,
        failure: null,
      },
    },
  },
  {
    question: '交通反則金の納付期限、分割納付、再交付する納付書、家裁審判の制限を教えて',
    expected: ['ticketdays', 'ticketpay', 'ticketslip', 'ticketcase'],
    fields: {
      ticketdays: {
        paper: null,
        correction: null,
        hardship: null,
        toldOn: null,
        stated: null,
        received: null,
        ended: null,
      },
      ticketpay: {
        kind: null,
        plan: 'parts',
      },
      ticketslip: {
        stage: null,
        loss: null,
        timing: null,
      },
      ticketcase: {
        basis: null,
        progress: null,
        failure: null,
      },
    },
  },
]

export const wardenExamples: ConsultExample[] = [
  {
    question: '駐車監視員の資格者証の交付条件と、現場での選任は？',
    expected: ['wardencard', 'wardenwork'],
    fields: {
      wardencard: {
        age: null,
        training: null,
        bar: null,
        prior: null,
      },
      wardenwork: {
        qualified: null,
        appointed: null,
        display: null,
        badge: null,
        carry: null,
      },
    },
  },
  {
    question: '駐車監視員として働く制服と記章の条件、資格者証の取得条件も教えて',
    expected: ['wardenwork', 'wardencard'],
    fields: {
      wardenwork: {
        qualified: null,
        appointed: null,
        display: null,
        badge: null,
        carry: null,
      },
      wardencard: {
        age: null,
        training: null,
        bar: null,
        prior: null,
      },
    },
  },
  {
    question: '駐車監視員の認定審査の経歴と資格者証の交付条件を確認したい',
    expected: ['wardencareer', 'wardencard'],
    fields: {
      wardencareer: {
        route: null,
        fullYears: null,
      },
      wardencard: {
        age: null,
        training: null,
        bar: null,
        prior: null,
      },
    },
  },
  {
    question: '駐車監視員資格者証の交付条件と認定審査。確認事務の管理を通算4年です',
    expected: ['wardencard', 'wardencareer'],
    fields: {
      wardencard: {
        age: null,
        training: null,
        bar: null,
        prior: null,
      },
      wardencareer: {
        route: 'supervise',
        fullYears: 4,
      },
    },
  },
  {
    question: '放置車両確認機関の法人登録と駐車監視員の選任について教えて',
    expected: ['wardencorp', 'wardenwork'],
    fields: {
      wardencorp: {
        entity: null,
        previous: null,
        executives: null,
        equipment: null,
        team: null,
        office: null,
      },
      wardenwork: {
        qualified: null,
        appointed: null,
        display: null,
        badge: null,
        carry: null,
      },
    },
  },
  {
    question: '駐車監視員の選任と放置車両の確認事務の法人登録を聞きたい',
    expected: ['wardenwork', 'wardencorp'],
    fields: {
      wardenwork: {
        qualified: null,
        appointed: null,
        display: null,
        badge: null,
        carry: null,
      },
      wardencorp: {
        entity: null,
        previous: null,
        executives: null,
        equipment: null,
        team: null,
        office: null,
      },
    },
  },
  {
    question: '駐車監視員資格者講習の申込書と資格者証の交付条件は？',
    expected: ['wardencourse', 'wardencard'],
    fields: {
      wardencourse: {
        info: null,
        image: null,
      },
      wardencard: {
        age: null,
        training: null,
        bar: null,
        prior: null,
      },
    },
  },
  {
    question: '駐車監視員資格者証の交付条件は？17歳です。講習の受講申込書も確認したい',
    expected: ['wardencard', 'wardencourse'],
    fields: {
      wardencard: {
        age: 17,
        training: null,
        bar: null,
        prior: null,
      },
      wardencourse: {
        info: null,
        image: null,
      },
    },
  },
  {
    question: '駐車監視員資格者証の再交付と現場での携帯義務は？',
    expected: ['wardendoc', 'wardenwork'],
    fields: {
      wardendoc: {
        paper: 'card',
        event: null,
      },
      wardenwork: {
        qualified: null,
        appointed: null,
        display: null,
        badge: null,
        carry: null,
      },
    },
  },
  {
    question: '駐車監視員が着用する記章と、資格者証の書き換えの手続は？',
    expected: ['wardenwork', 'wardendoc'],
    fields: {
      wardenwork: {
        qualified: null,
        appointed: null,
        display: null,
        badge: null,
        carry: null,
      },
      wardendoc: {
        paper: 'card',
        event: null,
      },
    },
  },
  {
    question: '駐車監視員の認定審査に必要な職歴と、講習の受講申込書の記載事項は？',
    expected: ['wardencareer', 'wardencourse'],
    fields: {
      wardencareer: {
        route: null,
        fullYears: null,
      },
      wardencourse: {
        info: null,
        image: null,
      },
    },
  },
  {
    question: '駐車監視員資格者講習の申込書と、認定に必要な取締り事務の経験を確認したい',
    expected: ['wardencourse', 'wardencareer'],
    fields: {
      wardencourse: {
        info: null,
        image: null,
      },
      wardencareer: {
        route: 'control',
        fullYears: null,
      },
    },
  },
  {
    question: '給与年収5000万円の税金と駐車監視員資格者証の交付条件は？',
    expected: ['salary', 'wardencard'],
    fields: {
      wardencard: {
        age: null,
        training: null,
        bar: null,
        prior: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '駐車監視員の認定審査の職歴と年収5000万の税金を知りたい',
    expected: ['wardencareer', 'salary'],
    fields: {
      wardencareer: {
        route: null,
        fullYears: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '駐車監視員の資格者証をなくしました。給与年収5000万の税金も教えて',
    expected: ['wardendoc', 'salary'],
    fields: {
      wardendoc: {
        paper: 'card',
        event: 'loss',
      },
    },
    gross: 50000000,
  },
  {
    question: '駐車監視員の認定審査、資格者証の交付条件、現場の制服と選任の条件は？',
    expected: ['wardencareer', 'wardencard', 'wardenwork'],
    fields: {
      wardencareer: {
        route: null,
        fullYears: null,
      },
      wardencard: {
        age: null,
        training: null,
        bar: null,
        prior: null,
      },
      wardenwork: {
        qualified: null,
        appointed: null,
        display: null,
        badge: null,
        carry: null,
      },
    },
  },
  {
    question: '放置車両確認機関の法人登録の更新と、駐車監視員の制服と記章、資格者証の再交付も知りたい',
    expected: ['wardencorp', 'wardenwork', 'wardendoc'],
    fields: {
      wardencorp: {
        entity: null,
        previous: null,
        executives: null,
        equipment: null,
        team: null,
        office: null,
      },
      wardenwork: {
        qualified: null,
        appointed: null,
        display: null,
        badge: null,
        carry: null,
      },
      wardendoc: {
        paper: 'card',
        event: null,
      },
    },
  },
  {
    question: '駐車監視員の受講申込書、認定審査と資格者証の交付条件、現場での選任を確認',
    expected: ['wardencourse', 'wardencareer', 'wardencard', 'wardenwork'],
    fields: {
      wardencourse: {
        info: null,
        image: null,
      },
      wardencareer: {
        route: null,
        fullYears: null,
      },
      wardencard: {
        age: null,
        training: null,
        bar: null,
        prior: null,
      },
      wardenwork: {
        qualified: null,
        appointed: null,
        display: null,
        badge: null,
        carry: null,
      },
    },
  },
]

export const billingExamples: ConsultExample[] = [
  {
    question:
      '奈良市。国保は前年度から継続、10月1日から職場の健康保険に加入。国保料は何月分まで？精算前の10月末納期分は払う？国保の脱退届は提出済み。',
    expected: ['nhimonths', 'nhibill'],
    fields: {
      nhimonths: {
        chargeTown: 'nara',
        chargeReason: 'employed',
        chargeStart: 'apr',
        chargeStop: 'oct',
      },
      nhibill: {
        noticeFor: 'nara',
        filedExit: 'done',
        familyNhi: null,
      },
    },
  },
  {
    question:
      '奈良市で4月に国保加入。10月1日から会社の健康保険に加入したが国保の脱退届は未提出。国保料は何月分までで、精算前の10月末期限の納付書はどうする？',
    expected: ['nhimonths', 'nhibill'],
    fields: {
      nhimonths: {
        chargeTown: 'nara',
        chargeReason: 'employed',
        chargeStart: 'apr',
        chargeStop: 'oct',
      },
      nhibill: {
        noticeFor: 'nara',
        filedExit: 'pending',
        familyNhi: null,
      },
    },
  },
  {
    question:
      '江東区。4月1日から職場の健康保険に加入して国保を脱退。国保料は何か月分？変更後の年額0円、納付済みは1円。別の未納はなし。還付はいくら？',
    expected: ['nhimonths', 'nhibalance'],
    fields: {
      nhimonths: {
        chargeTown: 'koto',
        chargeReason: 'employed',
        chargeStart: null,
        chargeStop: 'apr',
      },
      nhibalance: {
        balanceScope: null,
        adjustedFee: 0,
        receivedFee: 1,
        oldDebt: 0,
      },
    },
  },
  {
    question:
      '江東区で国保に入っていたが3月中旬から職場の健康保険に加入。国保料は何月分まで？国保の脱退届は提出済み、家族は国保のまま。通知が来るのはなぜ？',
    expected: ['nhimonths', 'nhibill'],
    fields: {
      nhimonths: {
        chargeTown: 'koto',
        chargeReason: 'employed',
        chargeStart: null,
        chargeStop: 'mar',
      },
      nhibill: {
        noticeFor: 'job',
        filedExit: 'done',
        familyNhi: 'remain',
      },
    },
  },
  {
    question:
      '世田谷区で7月20日に国保に加入、8月1日に職場の健康保険へ加入。保険料は何か月分？国保の脱退届は届出済みなのに納付書が届いた。',
    expected: ['nhimonths', 'nhibill'],
    fields: {
      nhimonths: {
        chargeTown: 'seta',
        chargeReason: 'employed',
        chargeStart: 'jul',
        chargeStop: 'aug',
      },
      nhibill: {
        noticeFor: 'job',
        filedExit: 'done',
        familyNhi: null,
      },
    },
  },
  {
    question:
      '江東区の国保から職場の保険に切り替えた後も国保料の納付書が来た。国保の脱退届は提出済み。妻は国保のまま。変更後の年額6万円、納付済み8万円で未納5000円なら還付はいくら？',
    expected: ['nhibill', 'nhibalance'],
    fields: {
      nhibill: {
        noticeFor: 'job',
        filedExit: 'done',
        familyNhi: 'remain',
      },
      nhibalance: {
        balanceScope: null,
        adjustedFee: 60000,
        receivedFee: 80000,
        oldDebt: 5000,
      },
    },
  },
  {
    question:
      '国保の脱退後も国保料の支払いが残っています。国保の脱退届は提出済み。変更後の年額は60000円、納付済みは50000円。差額はいくら？',
    expected: ['nhibill', 'nhibalance'],
    fields: {
      nhibill: {
        noticeFor: null,
        filedExit: 'done',
        familyNhi: null,
      },
      nhibalance: {
        balanceScope: null,
        adjustedFee: 60000,
        receivedFee: 50000,
        oldDebt: null,
      },
    },
  },
  {
    question:
      '江東区で6月に国保加入、10月に75歳の誕生日を迎えます。国保料は何月分まで？家族は国保のまま。後期高齢者医療と両方の納付書が来る理由は？',
    expected: ['nhimonths', 'nhibill'],
    fields: {
      nhimonths: {
        chargeTown: 'koto',
        chargeReason: 'senior',
        chargeStart: 'jun',
        chargeStop: 'oct',
      },
      nhibill: {
        noticeFor: 'senior',
        filedExit: null,
        familyNhi: 'remain',
      },
    },
  },
  {
    question:
      '奈良市で4月から国保加入。1月に75歳になり後期高齢者医療へ。国保料は何か月分？通知が2通届くのは二重払い？国保に残る人はいない。',
    expected: ['nhimonths', 'nhibill'],
    fields: {
      nhimonths: {
        chargeTown: 'nara',
        chargeReason: 'senior',
        chargeStart: 'apr',
        chargeStop: 'jan',
      },
      nhibill: {
        noticeFor: 'senior',
        filedExit: null,
        familyNhi: 'none',
      },
    },
  },
  {
    question:
      '75歳で後期高齢者医療に加入する年齢要件は？後期高齢者医療と国保から両方の保険料の通知が届くのはなぜ？',
    expected: ['seniorcover', 'nhibill'],
    fields: {
      seniorcover: {
        age: 75,
        applicability: null,
      },
      nhibill: {
        noticeFor: 'senior',
        filedExit: null,
        familyNhi: null,
      },
    },
  },
  {
    question:
      '江東区で2026年4月1日に職場の健康保険に加入。国保で受診できるのはいつまで？国保料の対象月数も教えて。',
    expected: ['nhiexit', 'nhimonths'],
    fields: {
      nhiexit: {
        applicability: null,
        joinedOn: '2026-04-01',
      },
      nhimonths: {
        chargeTown: 'koto',
        chargeReason: 'employed',
        chargeStart: null,
        chargeStop: 'apr',
      },
    },
  },
  {
    question:
      '2026年12月31日から職場の健康保険に加入。国保で受診できるのはいつまで？国保料の納付書が届いています。国保の脱退届は未提出です。',
    expected: ['nhiexit', 'nhibill'],
    fields: {
      nhiexit: {
        applicability: null,
        joinedOn: '2026-12-31',
      },
      nhibill: {
        noticeFor: 'job',
        filedExit: 'pending',
        familyNhi: null,
      },
    },
  },
  {
    question:
      '世田谷区。7月に国保加入、8月1日から会社の健康保険に加入。国保料は何か月分ですか。年収5000万円の税金の内訳も教えて。',
    expected: ['nhimonths', 'salary'],
    fields: {
      nhimonths: {
        chargeTown: 'seta',
        chargeReason: 'employed',
        chargeStart: 'jul',
        chargeStop: 'aug',
      },
    },
    gross: 50000000,
  },
  {
    question:
      '江東区で国保料の変更後年額6万円、納付済み8万円、ほかに未納5000円。還付の見込みと年収5000万のそれぞれの税金を教えて',
    expected: ['nhibalance', 'salary'],
    fields: {
      nhibalance: {
        balanceScope: null,
        adjustedFee: 60000,
        receivedFee: 80000,
        oldDebt: 5000,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '江東区の国保料の対象月と、変更後の年額6万円、納付済み8万円、未納額5000円の還付額を確認したい。年収5000万の税金は？',
    expected: ['nhimonths', 'nhibalance', 'salary'],
    fields: {
      nhimonths: {
        chargeTown: 'koto',
        chargeReason: null,
        chargeStart: null,
        chargeStop: null,
      },
      nhibalance: {
        balanceScope: null,
        adjustedFee: 60000,
        receivedFee: 80000,
        oldDebt: 5000,
      },
    },
    gross: 50000000,
  },
  {
    question: '台東区で12月に国保加入、3月に社保へ加入。国保料は何か月分？年収5千万円の税金も。',
    expected: ['nhimonths', 'salary'],
    fields: {
      nhimonths: {
        chargeTown: 'taito',
        chargeReason: 'employed',
        chargeStart: 'dec',
        chargeStop: 'mar',
      },
    },
    gross: 50000000,
  },
  {
    question: '国保料は変更後年額5万円、納付済5万円。差額はいくら？年収5000万円の税金も。',
    expected: ['nhibalance', 'salary'],
    fields: {
      nhibalance: {
        balanceScope: null,
        adjustedFee: 50000,
        receivedFee: 50000,
        oldDebt: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '就職して職場の健康保険に加入。国保の脱退届は提出済みなのに国保料の納付書が届いた。年収5000万円の税金も知りたい。',
    expected: ['nhibill', 'salary'],
    fields: {
      nhibill: {
        noticeFor: 'job',
        filedExit: 'done',
        familyNhi: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '年収5000万のそれぞれの税金は？国保料の変更後年額5万円、納付済み8万円、未納3万円なら還付はいくらですか。',
    expected: ['salary', 'nhibalance'],
    fields: {
      nhibalance: {
        balanceScope: null,
        adjustedFee: 50000,
        receivedFee: 80000,
        oldDebt: 30000,
      },
    },
    gross: 50000000,
  },
  {
    question: '国保料の還付額はいくら？年収5000万円の税金の内訳もお願い。',
    expected: ['nhibalance', 'salary'],
    fields: {
      nhibalance: {
        balanceScope: null,
        adjustedFee: null,
        receivedFee: null,
        oldDebt: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？国保料の変更後の年額6万円、納付済み8万円、別の未納5000円で還付額は？',
    expected: ['rejob', 'nhibalance'],
    fields: {
      rejob: {
        applicability: null,
        jobDaily: 4000,
        benefitDays: 90,
        daysLeft: 90,
        lossAge: null,
      },
      nhibalance: {
        balanceScope: null,
        adjustedFee: 60000,
        receivedFee: 80000,
        oldDebt: 5000,
      },
    },
  },
  {
    question: '国保料は何月分まで？再就職手当は基本手当日額4000円、所定90日、残り90日でいくら？',
    expected: ['nhimonths', 'rejob'],
    fields: {
      nhimonths: {
        chargeTown: null,
        chargeReason: null,
        chargeStart: null,
        chargeStop: null,
      },
      rejob: {
        applicability: null,
        jobDaily: 4000,
        benefitDays: 90,
        daysLeft: 90,
        lossAge: null,
      },
    },
  },
  {
    question:
      '外免切替で技能確認70点は基準以上？江東区の国保料は変更後年額5万円、納付済み8万円。未納3万1円ならいくら還付？',
    expected: ['swapmarks', 'nhibalance'],
    fields: {
      swapmarks: {
        swapPart: 'skill',
        swapCorrect: null,
        swapScore: 70,
      },
      nhibalance: {
        balanceScope: null,
        adjustedFee: 50000,
        receivedFee: 80000,
        oldDebt: 30001,
      },
    },
  },
  {
    question:
      'インディアナ州の免許で外免切替の確認は免除？就職後に国保料の通知が届いた。国保の脱退届は未提出です。',
    expected: ['swapcheck', 'nhibill'],
    fields: {
      swapcheck: {
        swapIssuer: 'in',
        swapSpecial: null,
      },
      nhibill: {
        noticeFor: 'job',
        filedExit: 'pending',
        familyNhi: null,
      },
    },
  },
  {
    question:
      '江東区で国保料は何月分まで？就職して職場の健康保険に加入したのに国保の納付書が届いた。国保の脱退届は提出済み。変更後年額12万円、納付済み14万円、未納なし。還付はいくら？',
    expected: ['nhimonths', 'nhibill', 'nhibalance'],
    fields: {
      nhimonths: {
        chargeTown: 'koto',
        chargeReason: 'employed',
        chargeStart: null,
        chargeStop: null,
      },
      nhibill: {
        noticeFor: 'job',
        filedExit: 'done',
        familyNhi: null,
      },
      nhibalance: {
        balanceScope: null,
        adjustedFee: 120000,
        receivedFee: 140000,
        oldDebt: 0,
      },
    },
  },
  {
    question:
      '江東区で職場の健康保険に加入したら国保料は何月分まで？脱退後の国保の通知はなぜ届く？国保で受診できるのはいつまで？',
    expected: ['nhimonths', 'nhibill', 'nhiexit'],
    fields: {
      nhimonths: {
        // 江東区で職場の健康保険に加入 may identify the job, not the issuer.
        chargeTown: null,
        chargeReason: 'employed',
        chargeStart: null,
        chargeStop: null,
      },
      nhibill: {
        noticeFor: 'job',
        filedExit: null,
        familyNhi: null,
      },
      nhiexit: {
        applicability: null,
        joinedOn: null,
      },
    },
  },
  {
    question:
      '世田谷区で7月1日に国保加入、7月31日から職場の健康保険に加入。国保料は何月分？脱退後に納付書が来たのはなぜ？',
    expected: ['nhimonths', 'nhibill'],
    fields: {
      nhimonths: {
        chargeTown: 'seta',
        chargeReason: 'employed',
        chargeStart: 'jul',
        chargeStop: 'jul',
      },
      nhibill: {
        noticeFor: 'job',
        filedExit: null,
        familyNhi: null,
      },
    },
  },
  {
    question: '国民健康保険料の月割はどうなりますか？年収5000万円の所得税と住民税も知りたい。',
    expected: ['nhimonths', 'salary'],
    fields: {
      nhimonths: {
        chargeTown: null,
        chargeReason: null,
        chargeStart: null,
        chargeStop: null,
      },
    },
    gross: 50000000,
  },
]

export const exchangeExamples: ConsultExample[] = [
  {
    question: '外免切替でインディアナ州の免許はどの試験が免除？知識確認で50問中45問正解なら足りる？',
    expected: ['swapcheck', 'swapmarks'],
    fields: {
      swapcheck: {
        swapIssuer: 'in',
        swapSpecial: null,
      },
      swapmarks: {
        swapPart: 'knowledge',
        swapCorrect: 45,
        swapScore: null,
      },
    },
  },
  {
    question:
      'カリフォルニア州の免許で外免切替、初回の一般申請です。技能確認は免除される？技能69点は基準を満たす？',
    expected: ['swapcheck', 'swapmarks'],
    fields: {
      swapcheck: {
        swapIssuer: 'other',
        swapSpecial: 'general',
      },
      swapmarks: {
        swapPart: 'skill',
        swapCorrect: null,
        swapScore: 69,
      },
    },
  },
  {
    question: 'カナダの免許を日本の免許に切り替え。通算した滞在期間の条件と免除になる試験を教えて',
    expected: ['swapstay', 'swapcheck'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
      swapcheck: {
        swapIssuer: 'ca',
        swapSpecial: null,
      },
    },
  },
  {
    question:
      '韓国の免許を日本の運転免許に切り替えたい。免許取得後の発給国に通算3か月以上、証明できます。知識確認の免除と滞在の条件は？',
    expected: ['swapstay', 'swapcheck'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: 'enough',
        stayDays: null,
      },
      swapcheck: {
        swapIssuer: 'kr',
        swapSpecial: null,
      },
    },
  },
  {
    question: '外免切替でワシントン州の免許。滞在89日なら足りますか？実技も免除ですか？',
    expected: ['swapstay', 'swapcheck'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
      swapcheck: {
        swapIssuer: 'wa',
        swapSpecial: null,
      },
    },
  },
  {
    question: '台湾の免許で外免切替の試験免除はありますか？年収5000万の税金も気になります。',
    expected: ['swapcheck', 'salary'],
    fields: {
      swapcheck: {
        swapIssuer: 'tw',
        swapSpecial: null,
      },
    },
    gross: 50000000,
  },
  {
    question: 'オーストラリアの免許を日本の免許に切替。実技免除の有無と取得後の滞在の条件は？',
    expected: ['swapcheck', 'swapstay'],
    fields: {
      swapcheck: {
        swapIssuer: 'au',
        swapSpecial: null,
      },
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
    },
  },
  {
    question:
      '外免切替したい。有効な現地の本免許で相当する第一種を希望。滞在期間と知識確認で何問必要か教えて',
    expected: ['swapstay', 'swapmarks'],
    fields: {
      swapstay: {
        swapPermit: 'domestic',
        swapClass: 'first',
        stayBasis: null,
        stayDays: null,
      },
      swapmarks: {
        swapPart: 'knowledge',
        swapCorrect: null,
        swapScore: null,
      },
    },
  },
  {
    question: 'オーストリアの免許で外免切替の知識確認は免除？単独で運転できる暫定免許でも切替できる？',
    expected: ['swapcheck', 'swapstay'],
    fields: {
      swapcheck: {
        swapIssuer: 'at',
        swapSpecial: null,
      },
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
    },
  },
  {
    question:
      '神奈川で外免切替、免許取得後の有効期間中に発給国に通算89日滞在したことは証明できる。日数は足りる？技能確認は何点から？',
    expected: ['swapstay', 'swapmarks'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: 'count',
        stayDays: 89,
      },
      swapmarks: {
        swapPart: 'skill',
        swapCorrect: null,
        swapScore: null,
      },
    },
  },
  {
    question:
      '中国の免許で初回の一般申請。外免切替は試験免除になる？知識確認で45問正解、実技は70点。基準に届いた？',
    expected: ['swapcheck', 'swapmarks'],
    fields: {
      swapcheck: {
        swapIssuer: 'other',
        swapSpecial: 'general',
      },
      swapmarks: {
        swapPart: 'both',
        swapCorrect: 45,
        swapScore: 70,
      },
    },
  },
  {
    question: 'テキサス州の免許で外免切替の免除と合格ラインを確認したい。知識50問中45問正解、技能確認69点。',
    expected: ['swapcheck', 'swapmarks'],
    fields: {
      swapcheck: {
        swapIssuer: 'other',
        swapSpecial: null,
      },
      swapmarks: {
        swapPart: 'both',
        swapCorrect: 45,
        swapScore: 69,
      },
    },
  },
  {
    question: '外免切替の免許と滞在の条件、知識・技能確認の免除、正解数と実技の合格点をまとめて確認したい',
    expected: ['swapstay', 'swapcheck', 'swapmarks'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
      swapcheck: {
        swapIssuer: null,
        swapSpecial: null,
      },
      swapmarks: {
        swapPart: 'both',
        swapCorrect: null,
        swapScore: null,
      },
    },
  },
  {
    question:
      'ニューヨーク州の免許で外免切替。必要な滞在期間と試験免除を知りたい。知識確認44問正解、技能確認にも進める？',
    expected: ['swapstay', 'swapcheck', 'swapmarks'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
      swapcheck: {
        swapIssuer: 'other',
        swapSpecial: null,
      },
      swapmarks: {
        swapPart: 'both',
        swapCorrect: 44,
        swapScore: null,
      },
    },
  },
  {
    question:
      '外免切替、インディアナ州の免許で特例なし。発給国での滞在期間、免除と知識確認で45問正解した結果を知りたい',
    expected: ['swapcheck', 'swapstay', 'swapmarks'],
    fields: {
      swapcheck: {
        swapIssuer: 'in',
        swapSpecial: 'general',
      },
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
      swapmarks: {
        swapPart: 'knowledge',
        swapCorrect: 45,
        swapScore: null,
      },
    },
  },
  {
    question: '外免切替で現地の滞在が短い。確認したいのは通算期間と知識確認の基準。50問中44問正解。',
    expected: ['swapstay', 'swapmarks'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
      swapmarks: {
        swapPart: 'knowledge',
        swapCorrect: 44,
        swapScore: null,
      },
    },
  },
  {
    question:
      'インディアナ州の免許を日本の免許に切り替えたい。知識確認と技能確認は免除？年収5,000万円の税金も。',
    expected: ['swapcheck', 'salary'],
    fields: {
      swapcheck: {
        swapIssuer: 'in',
        swapSpecial: null,
      },
    },
    gross: 50000000,
  },
  {
    question: 'フランスの免許で外免切替。必要な発給国での滞在と免除の有無は？年収5000万の税金の内訳も。',
    expected: ['swapstay', 'swapcheck', 'salary'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
      swapcheck: {
        swapIssuer: 'fr',
        swapSpecial: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '外免切替で50問中45問正解。年収5千万円のそれぞれの税金についても教えて',
    expected: ['swapmarks', 'salary'],
    fields: {
      swapmarks: {
        swapPart: 'knowledge',
        swapCorrect: 45,
        swapScore: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '神奈川で外免切替の滞在日数を計算したい。年収5000万円ならそれぞれの税金はいくら？',
    expected: ['swapstay', 'salary'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: null,
        stayDays: null,
      },
    },
    gross: 50000000,
  },
  {
    question: 'ハワイ州の免許で外免切替は知識確認免除？離職時29歳、賃金日額17000円の基本手当日額はいくら？',
    expected: ['swapcheck', 'jobdaily'],
    fields: {
      swapcheck: {
        swapIssuer: 'hi',
        swapSpecial: null,
      },
      jobdaily: {
        basis: 'daily',
        basicAge: 29,
        statedWage: 17000,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question:
      '外免切替の技能確認70点は基準以上？基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？',
    expected: ['swapmarks', 'rejob'],
    fields: {
      swapmarks: {
        swapPart: 'skill',
        swapCorrect: null,
        swapScore: 70,
      },
      rejob: {
        applicability: null,
        jobDaily: 4000,
        benefitDays: 90,
        daysLeft: 90,
        lossAge: null,
      },
    },
  },
  {
    question: '外免切替で45問正解、実技は69点。年収5000万の税金も確認したい。',
    expected: ['swapmarks', 'salary'],
    fields: {
      swapmarks: {
        swapPart: 'both',
        swapCorrect: 45,
        swapScore: 69,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '外免切替で取得後の発給国に通算3か月以上いて証明できます。試験の免除はある？知識確認は50問中45問正解です。',
    expected: ['swapstay', 'swapcheck', 'swapmarks'],
    fields: {
      swapstay: {
        swapPermit: null,
        swapClass: null,
        stayBasis: 'enough',
        stayDays: null,
      },
      swapcheck: {
        swapIssuer: null,
        swapSpecial: null,
      },
      swapmarks: {
        swapPart: 'knowledge',
        swapCorrect: 45,
        swapScore: null,
      },
    },
  },
  {
    question: '国際免許で日本でいつまで運転できる？外免切替で必要な滞在期間と知識確認の免除は？',
    expected: ['visitperiod', 'swapstay', 'swapcheck'],
    fields: {
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: null,
        printedEnd: null,
      },
      swapstay: { swapPermit: null, swapClass: null, stayBasis: null, stayDays: null },
      swapcheck: { swapIssuer: null, swapSpecial: null },
    },
  },
  {
    question: '台湾の免許を日本で使うには？台湾の免許から日本の免許に切り替えるときの試験免除も聞きたい。',
    expected: ['visitdocs', 'swapcheck'],
    fields: {
      visitdocs: { visitorPaper: 'foreign', visitorForm: null, visitorState: 'taiwan', translator: null },
      swapcheck: { swapIssuer: 'tw', swapSpecial: null },
    },
  },
  {
    question:
      '附属書10の国際免許の発給日は2024年2月29日。日本での運転可能期間は？外免切替で50問中45問正解なら大丈夫？',
    expected: ['visitperiod', 'swapmarks'],
    fields: {
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: 'idp',
        issuedAbroad: '2024-02-29',
        printedEnd: null,
      },
      swapmarks: { swapPart: 'knowledge', swapCorrect: 45, swapScore: null },
    },
  },
  {
    question:
      'フランスの運転免許証と発給国の領事機関の翻訳文。日本で使う書類はこれでいい？外免切替で知識確認は免除？年収5000万の税金は？',
    expected: ['visitdocs', 'swapcheck', 'salary'],
    fields: {
      visitdocs: {
        visitorPaper: 'foreign',
        visitorForm: null,
        visitorState: 'french',
        translator: 'consulate',
      },
      swapcheck: { swapIssuer: null, swapSpecial: null },
    },
    gross: 50000000,
  },
]

export const visitorExamples: ConsultExample[] = [
  {
    question: 'ドイツの免許とADACの翻訳文で日本を運転する場合、必要な書類と運転期間は？',
    expected: ['visitdocs', 'visitperiod'],
    fields: {
      visitdocs: { visitorPaper: 'foreign', visitorForm: null, visitorState: 'german', translator: 'adac' },
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: 'local',
        issuedAbroad: null,
        printedEnd: null,
      },
    },
  },
  {
    question: '台湾の免許で日本を運転。日本語訳は必要ですか。いつまで運転できますか？',
    expected: ['visitdocs', 'visitperiod'],
    fields: {
      visitdocs: { visitorPaper: 'foreign', visitorForm: null, visitorState: 'taiwan', translator: null },
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: 'local',
        issuedAbroad: null,
        printedEnd: null,
      },
    },
  },
  {
    question: 'フランスの免許で日本を走るには、翻訳文が必要？私用のレンタカーで原本の携帯は？',
    expected: ['visitdocs', 'visituse'],
    fields: {
      visitdocs: { visitorPaper: 'foreign', visitorForm: null, visitorState: 'french', translator: null },
      visituse: { drivePurpose: 'private', markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question: 'ウィーン条約の様式だけの国際免許で日本を運転できますか。タクシーで乗客を運べますか。',
    expected: ['visitdocs', 'visituse'],
    fields: {
      visitdocs: {
        visitorPaper: 'international',
        visitorForm: 'vienna',
        visitorState: null,
        translator: null,
      },
      visituse: { drivePurpose: 'passenger', markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question:
      'フランスの運転免許証にドイツ自動車連盟の日本語訳をつけた。日本で使う翻訳文と携帯の条件を知りたい',
    expected: ['visitdocs', 'visituse'],
    fields: {
      visitdocs: { visitorPaper: 'foreign', visitorForm: null, visitorState: 'french', translator: 'adac' },
      visituse: { drivePurpose: null, markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question: 'ベルギーの免許とJAFの訳文で日本を運転できる？運転代行で顧客の普通車を運転してもいい？',
    expected: ['visitdocs', 'visituse'],
    fields: {
      visitdocs: { visitorPaper: 'foreign', visitorForm: null, visitorState: 'belgian', translator: 'jaf' },
      visituse: { drivePurpose: 'agent', markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question: 'スイスの免許で日本を走るとき、翻訳文の条件と期限は？免許の有効期限は2026年11月30日です。',
    expected: ['visitdocs', 'visitperiod'],
    fields: {
      visitdocs: { visitorPaper: 'foreign', visitorForm: null, visitorState: 'swiss', translator: null },
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: 'local',
        issuedAbroad: null,
        printedEnd: '2026-11-30',
      },
    },
  },
  {
    question:
      '初来日で上陸日が2026年4月1日、国際免許の発給日が2026年3月10日。日本でいつまで運転できる？携帯は必要？',
    expected: ['visitperiod', 'visituse'],
    fields: {
      visitperiod: {
        landingKind: 'first',
        continuousAway: null,
        priorLanding: null,
        arrived: '2026-04-01',
        lastEffective: null,
        termPaper: null,
        issuedAbroad: '2026-03-10',
        printedEnd: null,
      },
      visituse: { drivePurpose: null, markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question:
      '国際免許の発給日は2026年4月1日、上陸日は2026年4月1日。日本でいつまで運転できる？車両の条件は？',
    expected: ['visitperiod', 'visituse'],
    fields: {
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: '2026-04-01',
        lastEffective: null,
        termPaper: null,
        issuedAbroad: '2026-04-01',
        printedEnd: null,
      },
      visituse: { drivePurpose: null, markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question: '住民票があり出国確認を受けて2か月で帰国。国際免許で日本を運転できる期間と携帯の条件を知りたい',
    expected: ['visitperiod', 'visituse'],
    fields: {
      visitperiod: {
        landingKind: 'listed',
        continuousAway: 'short',
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: null,
        printedEnd: null,
      },
      visituse: { drivePurpose: null, markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question:
      '住民登録ありで再入国許可を得て2ヶ月で再入国。国際免許で日本で運転するときの期間と携帯を確認したい',
    expected: ['visitperiod', 'visituse'],
    fields: {
      visitperiod: {
        landingKind: 'listed',
        continuousAway: 'short',
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: null,
        printedEnd: null,
      },
      visituse: { drivePurpose: null, markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question:
      '住民登録ありで出国確認を受けて3か月で帰国。国際免許は日本でいつまで有効？タクシーで乗客を乗せられる？',
    expected: ['visitperiod', 'visituse'],
    fields: {
      visitperiod: {
        landingKind: 'listed',
        continuousAway: 'long',
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: null,
        printedEnd: null,
      },
      visituse: { drivePurpose: 'passenger', markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question:
      '国際運転免許証で日本でいつまで運転できる？旅行でレンタカーを借りたらスマホの写真だけでも良い？',
    expected: ['visitperiod', 'visituse'],
    fields: {
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: null,
        printedEnd: null,
      },
      visituse: { drivePurpose: 'private', markScope: null, accessBan: null, visitCarry: 'copy' },
    },
  },
  {
    question:
      '台湾の免許と日本語訳で2026年5月2日に初めて日本に上陸。免許の有効期限は2026年11月30日。いつまで運転できる？免許の原本を忘れたら？',
    expected: ['visitperiod', 'visituse'],
    fields: {
      visitperiod: {
        landingKind: 'first',
        continuousAway: null,
        priorLanding: null,
        arrived: '2026-05-02',
        lastEffective: null,
        termPaper: 'local',
        issuedAbroad: null,
        printedEnd: '2026-11-30',
      },
      visituse: { drivePurpose: null, markScope: null, accessBan: null, visitCarry: 'missing' },
    },
  },
  {
    question: '国際運転免許証の日本での有効期限と年収5000万円の税金を教えて',
    expected: ['visitperiod', 'salary'],
    fields: {
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: null,
        printedEnd: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '日本発給の国外運転免許証を日本でも使えますか？年収5000万のそれぞれの税金について教えて',
    expected: ['visitdocs', 'salary'],
    fields: {
      visitdocs: { visitorPaper: 'issuedHere', visitorForm: null, visitorState: null, translator: null },
    },
    gross: 50000000,
  },
  {
    question: '英国の国際免許は日本で使える？離職時29歳、賃金日額17000円なら基本手当はいくら？',
    expected: ['visitdocs', 'jobdaily'],
    fields: {
      visitdocs: { visitorPaper: 'international', visitorForm: null, visitorState: null, translator: null },
      jobdaily: {
        basis: 'daily',
        basicAge: 29,
        statedWage: 17000,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question:
      '台湾の免許で日本を運転したい。日本語訳なしでもいい？基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？',
    expected: ['visitdocs', 'rejob'],
    fields: {
      visitdocs: {
        visitorPaper: 'foreign',
        visitorForm: null,
        visitorState: 'taiwan',
        translator: 'missing',
      },
      rejob: { applicability: null, jobDaily: 4000, benefitDays: 90, daysLeft: 90, lossAge: null },
    },
  },
  {
    question: '日本で外国の国際免許で顧客の普通車を代行運転できる？年収5000万の税金は？',
    expected: ['visituse', 'salary'],
    fields: { visituse: { drivePurpose: 'agent', markScope: null, accessBan: null, visitCarry: null } },
    gross: 50000000,
  },
  {
    question: '国際免許の発給日は2024年2月29日。日本で運転できる期間は？年収5000万の税金も教えて。',
    expected: ['visitperiod', 'salary'],
    fields: {
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: '2024-02-29',
        printedEnd: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '外国免許で日本を運転するとき、証書の種類と上陸後の運転期間と携帯の条件を確認したい',
    expected: ['visitdocs', 'visitperiod', 'visituse'],
    fields: {
      visitdocs: { visitorPaper: 'foreign', visitorForm: null, visitorState: null, translator: null },
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: null,
        printedEnd: null,
      },
      visituse: { drivePurpose: null, markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question: '国際免許で日本で運転するとき、有効な様式、運転できる期間と用途の制限を確認したい',
    expected: ['visitdocs', 'visitperiod', 'visituse'],
    fields: {
      visitdocs: { visitorPaper: 'international', visitorForm: null, visitorState: null, translator: null },
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: null,
        printedEnd: null,
      },
      visituse: { drivePurpose: null, markScope: null, accessBan: null, visitCarry: null },
    },
  },
  {
    question:
      '台湾の免許と台湾日本関係協会の日本語訳で日本を運転する場合、必要な書類と期限は？年収5000万の税金も知りたい',
    expected: ['visitdocs', 'visitperiod', 'salary'],
    fields: {
      visitdocs: { visitorPaper: 'foreign', visitorForm: null, visitorState: 'taiwan', translator: 'taa' },
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: 'local',
        issuedAbroad: null,
        printedEnd: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '国際免許で日本でいつまで運転できる？携帯は必要？基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？',
    expected: ['visitperiod', 'visituse', 'rejob'],
    fields: {
      visitperiod: {
        landingKind: null,
        continuousAway: null,
        priorLanding: null,
        arrived: null,
        lastEffective: null,
        termPaper: null,
        issuedAbroad: null,
        printedEnd: null,
      },
      visituse: { drivePurpose: null, markScope: null, accessBan: null, visitCarry: null },
      rejob: { applicability: null, jobDaily: 4000, benefitDays: 90, daysLeft: 90, lossAge: null },
    },
  },
]

export const internationalExamples: ConsultExample[] = [
  {
    question: '普通免許のみ。国外運転免許証を申請できますか？写真は縦45mm横35mmでよい？',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: 'car', domesticState: null, alsoDrive: 'none' },
      idpphoto: { photoHeight: 45, photoWidth: 35, photoPeriod: null, photoFace: null, photoBack: null },
    },
  },
  {
    question: '中型8t限定だけで国際免許は取れる？写真は縦4.5cm、横3.5cmでいいですか？',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: 'eight', domesticState: null, alsoDrive: 'none' },
      idpphoto: { photoHeight: 45, photoWidth: 35, photoPeriod: null, photoFace: null, photoBack: null },
    },
  },
  {
    question: '準中型5t限定のみで国外運転免許証の指定区分は？写真は縦30mmでもいい？',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: 'five', domesticState: null, alsoDrive: 'none' },
      idpphoto: { photoHeight: 30, photoWidth: null, photoPeriod: null, photoFace: null, photoBack: null },
    },
  },
  {
    question: '普通二輪のみで国外免許を取れる？7か月前に撮った写真でいい？',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: 'bike', domesticState: null, alsoDrive: null },
      idpphoto: { photoHeight: null, photoWidth: null, photoPeriod: 'old', photoFace: null, photoBack: null },
    },
  },
  {
    question: '普通二種とけん引免許があります。国外運転免許証を作れるか、横向きの写真も使えるか知りたい',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: 'car', domesticState: null, alsoDrive: 'tow' },
      idpphoto: { photoHeight: null, photoWidth: null, photoPeriod: null, photoFace: 'no', photoBack: null },
    },
  },
  {
    question: '国際免許の写真は縦35mmでいい？原付免許だけで申請できる？',
    expected: ['idpphoto', 'idpissue'],
    fields: {
      idpphoto: { photoHeight: 35, photoWidth: null, photoPeriod: null, photoFace: null, photoBack: null },
      idpissue: { domesticClass: 'excluded', domesticState: null, alsoDrive: null },
    },
  },
  {
    question: '海外で国外運転免許証が満了しました。いつ返す？年収5000万のそれぞれの税金も教えて',
    expected: ['idpreturn', 'salary'],
    fields: { idpreturn: { permitEvent: 'expiry', atEvent: 'abroad', backDuring: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万のそれぞれの税金と、国内免許の残りが半年でも国際免許を申請できるか教えて',
    expected: ['salary', 'idpissue'],
    fields: { idpissue: { domesticClass: null, domesticState: null, alsoDrive: null } },
    gross: 50000000,
  },
  {
    question: '国際免許の写真は縦45mm横35mmで合ってる？年収5000万の税金の内訳は？',
    expected: ['idpphoto', 'salary'],
    fields: {
      idpphoto: { photoHeight: 45, photoWidth: 35, photoPeriod: null, photoFace: null, photoBack: null },
    },
    gross: 50000000,
  },
  {
    question: '海外赴任で国内免許の期間前更新と国外運転免許証の申請条件を知りたい',
    expected: ['renewearly', 'idpissue'],
    fields: {
      renewearly: { reason: 'abroad', difficult: null },
      idpissue: { domesticClass: null, domesticState: null, alsoDrive: null },
    },
  },
  {
    question: '国内免許の期間前更新はできる？原付だけで国外運転免許証を取得できる？',
    expected: ['renewearly', 'idpissue'],
    fields: {
      renewearly: { reason: null, difficult: null },
      idpissue: { domesticClass: 'excluded', domesticState: null, alsoDrive: null },
    },
  },
  {
    question:
      '渡航中に日本の免許が失効。国外免許の返納はいつ？離職時29歳、賃金日額17000円なら基本手当はいくら？',
    expected: ['idpreturn', 'jobdaily'],
    fields: {
      idpreturn: { permitEvent: 'lapse', atEvent: 'abroad', backDuring: null },
      jobdaily: {
        basis: 'daily',
        basicAge: 29,
        statedWage: 17000,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '普通免許と大型二輪があります。国外運転免許証の指定区分は？年収5000万の税金も知りたい',
    expected: ['idpissue', 'salary'],
    fields: { idpissue: { domesticClass: 'car', domesticState: null, alsoDrive: 'bike' } },
    gross: 50000000,
  },
  {
    question: '渡航中に日本の免許が停止。停止中に帰国したら国外免許は提出する？年収5000万円の税金も知りたい',
    expected: ['idpreturn', 'salary'],
    fields: { idpreturn: { permitEvent: 'stop', atEvent: 'abroad', backDuring: 'yes' } },
    gross: 50000000,
  },
  {
    question: '大型特殊免許だけで国際免許を取れる？申請写真の裏面は未記入でいい？',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: 'special', domesticState: null, alsoDrive: null },
      idpphoto: {
        photoHeight: null,
        photoWidth: null,
        photoPeriod: null,
        photoFace: null,
        photoBack: 'empty',
      },
    },
  },
  {
    question: '普通免許で国外運転免許証の指定は？この写真を使えるかチェックしたい',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: 'car', domesticState: null, alsoDrive: null },
      idpphoto: { photoHeight: null, photoWidth: null, photoPeriod: null, photoFace: null, photoBack: null },
    },
  },
  {
    question: '免停中でも国外運転免許証を作れますか。写真の横は34mmでもいい？',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: null, domesticState: 'stopped', alsoDrive: null },
      idpphoto: { photoHeight: null, photoWidth: 34, photoPeriod: null, photoFace: null, photoBack: null },
    },
  },
  {
    question: '限定なしの中型だけなら国際免許はどの区分？この写真を使えるかチェックしたい',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: 'medium', domesticState: null, alsoDrive: 'none' },
      idpphoto: { photoHeight: null, photoWidth: null, photoPeriod: null, photoFace: null, photoBack: null },
    },
  },
  {
    question:
      '国際免許証の写真は縦46mmです。大丈夫？基本手当日額4000円、所定90日残り90日なら再就職手当はいくら？',
    expected: ['idpphoto', 'rejob'],
    fields: {
      idpphoto: { photoHeight: 46, photoWidth: null, photoPeriod: null, photoFace: null, photoBack: null },
      rejob: { applicability: null, jobDaily: 4000, benefitDays: 90, daysLeft: 90, lossAge: null },
    },
  },
  {
    question: '大型免許と二輪免許、けん引免許がある。国際免許の指定は？この写真を使えるかチェックして',
    expected: ['idpissue', 'idpphoto'],
    fields: {
      idpissue: { domesticClass: 'medium', domesticState: null, alsoDrive: 'both' },
      idpphoto: { photoHeight: null, photoWidth: null, photoPeriod: null, photoFace: null, photoBack: null },
    },
  },
  {
    question: '国内免許の期間前更新と国際免許の申請条件は？普通免許のみ。写真は縦45mm横35mmです',
    expected: ['renewearly', 'idpissue', 'idpphoto'],
    fields: {
      renewearly: { reason: null, difficult: null },
      idpissue: { domesticClass: 'car', domesticState: null, alsoDrive: 'none' },
      idpphoto: { photoHeight: 45, photoWidth: 35, photoPeriod: null, photoFace: null, photoBack: null },
    },
  },
  {
    question:
      '普通免許だけで国外免許を申請できる？写真は縦45mm横35mmでいい？年収5000万円のそれぞれの税金について教えて',
    expected: ['idpissue', 'idpphoto', 'salary'],
    fields: {
      idpissue: { domesticClass: 'car', domesticState: null, alsoDrive: 'none' },
      idpphoto: { photoHeight: 45, photoWidth: 35, photoPeriod: null, photoFace: null, photoBack: null },
    },
    gross: 50000000,
  },
  {
    question: '提出した国外運転免許証は免停が明けたら返してもらえますか？年収5000万の税金も教えて',
    expected: ['idpreturn', 'salary'],
    fields: { idpreturn: { permitEvent: 'claim', atEvent: null, backDuring: null } },
    gross: 50000000,
  },
  {
    question:
      '日本で国内免許が取り消された。国外運転免許証の返納と、写真の縦45mm横35mmが合っていたかを知りたい',
    expected: ['idpreturn', 'idpphoto'],
    fields: {
      idpreturn: { permitEvent: 'lapse', atEvent: 'japan', backDuring: null },
      idpphoto: { photoHeight: 45, photoWidth: 35, photoPeriod: null, photoFace: null, photoBack: null },
    },
  },
]

export const dailyExamples: ConsultExample[] = [
  {
    question: '年収5000万のそれぞれの税金と失業手当はいくら？月給30万円、離職時35歳',
    expected: ['salary', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: 35,
        statedWage: null,
        monthlyWage: 300000,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '40歳で会社を辞めた、賃金日額5,000円。基本手当と再就職手当の金額は？所定90日、残り90日',
    expected: ['jobdaily', 'rejob'],
    fields: {
      jobdaily: {
        basis: 'daily',
        basicAge: 40,
        statedWage: 5000,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
      rejob: { applicability: null, benefitDays: 90, daysLeft: 90, jobDaily: null, lossAge: null },
    },
  },
  {
    question:
      '基本手当の日額と再就職手当を試算したい。40歳のときに退職、賃金日額5000円、所定給付日数270日、支給残日数178日',
    expected: ['jobdaily', 'rejob'],
    fields: {
      jobdaily: {
        basis: 'daily',
        basicAge: 40,
        statedWage: 5000,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
      rejob: { applicability: null, benefitDays: 270, daysLeft: 178, jobDaily: null, lossAge: null },
    },
  },
  {
    question: '失業給付の所定給付日数と日額を確認したい',
    expected: ['jobdays', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '失業保険の待期期間と基本手当日額は？賃金日額17,000円。29歳で退職',
    expected: ['jobwait', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: 'daily',
        basicAge: 29,
        statedWage: 17000,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '失業手当の受給条件と金額は？月給20万円です',
    expected: ['jobqual', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: 200000,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '失業給付の受給資格と待期期間と給付日数と日額、全部教えて',
    expected: ['jobqual', 'jobwait', 'jobdays', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question:
      '月給と日給の混合給、6か月の賃金総額120万円、うち月給部分60万円。労働日数100日で離職時63歳。基本手当の試算と国民年金保険料を教えて',
    expected: ['jobdaily', 'pensionfee'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: 63,
        statedWage: null,
        monthlyWage: null,
        sixWages: 1200000,
        basisDays: 100,
        fixedWages: 600000,
      },
    },
  },
  {
    question:
      '離職時60歳、時給制で6か月の賃金総額120万円、労働日数100日。基本手当はいくら？東京都の最低賃金も調べたい',
    expected: ['jobdaily', 'wage'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: 60,
        statedWage: null,
        monthlyWage: null,
        sixWages: 1200000,
        basisDays: 100,
        fixedWages: null,
      },
    },
  },
  {
    question: '高年齢求職者給付金は何日分？1日いくら？70歳で退職、月給30万です',
    expected: ['jobsenior', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: 70,
        statedWage: null,
        monthlyWage: 300000,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '雇用保険の基本手当日額と受給資格を確認。離職時は29歳、賃金日額は17,000円です',
    expected: ['jobdaily', 'jobqual'],
    fields: {
      jobdaily: {
        basis: 'daily',
        basicAge: 29,
        statedWage: 17000,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '雇用保険の加入条件と、失業した時の基本手当の金額を教えて',
    expected: ['jobcover', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '法定時間外の割増賃金を月給制で計算したい。失業したら基本手当は1日いくら？',
    expected: ['paymonth', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '医療費控除はいくら？あと、離職時60歳の失業手当はいくら？月給30万円です',
    expected: ['medcost', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: 60,
        statedWage: null,
        monthlyWage: 300000,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '失業手当の金額と受給条件は？月給20万ではなく30万円、離職時35歳です',
    expected: ['jobdaily', 'jobqual'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '手取り20万円、60歳で退職。失業保険はいくらもらえる？待期は何日？',
    expected: ['jobdaily', 'jobwait'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: 60,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '年収5000万円の税金を教えて。失業保険の給付率も知りたい',
    expected: ['salary', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '自転車の青切符は何歳から？失業給付の日額計算もお願いします',
    expected: ['blueticket', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question:
      '雇用保険の被保険者期間は1か月として数えられる？月給制で6か月の賃金総額150万円、47歳で離職。基本手当日額は？',
    expected: ['jobmonth', 'jobdaily'],
    fields: {
      jobdaily: {
        basis: 'six',
        basicAge: 47,
        statedWage: null,
        monthlyWage: null,
        sixWages: 1500000,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '短時間労働者に該当。6か月の賃金合計120万円。失業保険の給付額と所定給付日数を確認したい',
    expected: ['jobdaily', 'jobdays'],
    fields: {
      jobdaily: {
        basis: 'short',
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: 1200000,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '基本手当の日額と待期を知りたい。64歳で離職、賃金日額は７，５８９円です',
    expected: ['jobdaily', 'jobwait'],
    fields: {
      jobdaily: {
        basis: 'daily',
        basicAge: 64,
        statedWage: 7589,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question: '失業手当の金額は？別の人の再就職手当も計算したい',
    expected: ['jobdaily', 'rejob'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question: '失業手当の日額の試算と給与の確定申告義務を確認',
    expected: ['jobdaily', 'payfile'],
    fields: {
      jobdaily: {
        basis: null,
        basicAge: null,
        statedWage: null,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
    },
  },
  {
    question:
      '再就職手当の金額を知りたい。基本手当の日額も試算して。40歳の時に離職。基本手当日額4,000円、賃金日額5,000円',
    expected: ['jobdaily', 'rejob'],
    fields: {
      jobdaily: {
        basis: 'daily',
        basicAge: 40,
        statedWage: 5000,
        monthlyWage: null,
        sixWages: null,
        basisDays: null,
        fixedWages: null,
      },
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: 4000, lossAge: null },
    },
  },
]

export const rejobExamples: ConsultExample[] = [
  {
    question: '年収5000万のそれぞれの税金と再就職手当の金額は？基本手当日額4000円、所定90日で残り90日',
    expected: ['salary', 'rejob'],
    fields: { rejob: { applicability: null, benefitDays: 90, daysLeft: 90, jobDaily: 4000, lossAge: null } },
    gross: 50000000,
  },
  {
    question: '基本手当の所定給付日数は？再就職手当の計算もして',
    expected: ['jobdays', 'rejob'],
    fields: {
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question: '失業手当の受給条件と待期期間と再就職手当の金額を教えて',
    expected: ['jobqual', 'jobwait', 'rejob'],
    fields: {
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question: '再就職手当の支給率だけを確認したい。所定120日、残り40日。年収5000万円の税金も。',
    expected: ['rejob', 'salary'],
    fields: {
      rejob: { applicability: 'rate', benefitDays: 120, daysLeft: 40, jobDaily: null, lossAge: null },
    },
    gross: 50000000,
  },
  {
    question: '基本手当日額4,000円。所定270日のうち残り178日なら再就職手当いくら？医療費控除も試算したい',
    expected: ['rejob', 'medcost'],
    fields: {
      rejob: { applicability: null, benefitDays: 270, daysLeft: 178, jobDaily: 4000, lossAge: null },
    },
  },
  {
    question: '再就職手当の金額を教えて。自転車の青切符は何歳から？',
    expected: ['rejob', 'blueticket'],
    fields: {
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question:
      '所定給付日数90日、残り60日、基本手当日額7,830円。離職時60歳。再就職手当を試算して。国民年金保険料は月いくら？',
    expected: ['rejob', 'pensionfee'],
    fields: { rejob: { applicability: null, benefitDays: 90, daysLeft: 60, jobDaily: 7830, lossAge: 60 } },
  },
  {
    question: '年次有給休暇は何日？再就職手当の金額も計算したい',
    expected: ['leave', 'rejob'],
    fields: {
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question: '再就職手当はいくら？残り29日、所定90日。雇用保険の加入条件も確認したい',
    expected: ['rejob', 'jobcover'],
    fields: { rejob: { applicability: null, benefitDays: 90, daysLeft: 29, jobDaily: null, lossAge: null } },
  },
  {
    question: '今週の残業は何時間？再就職手当はいくら？',
    expected: ['weekextra', 'rejob'],
    fields: {
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question: '雇用保険の賃金支払基礎日数と再就職手当の支給額を知りたい',
    expected: ['jobmonth', 'rejob'],
    fields: {
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question: '再就職手当の計算をお願いします。2025年に再就職。最低賃金は？',
    expected: ['rejob', 'wage'],
    fields: {
      rejob: { applicability: 'review', benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question:
      '雇用保険の待期日数は？ 再就職手当はいくらになりますか。所定給付日数270日。基本手当日額4000円。残り228日',
    expected: ['jobwait', 'rejob'],
    fields: {
      rejob: { applicability: null, benefitDays: 270, daysLeft: 228, jobDaily: 4000, lossAge: null },
    },
  },
  {
    question: '再就職手当の金額と国民健康保険の加入期限を教えて',
    expected: ['rejob', 'nhi'],
    fields: {
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question:
      '月給制の割増賃金と再就職手当の額を試算して。退職時48歳。基本手当日額は8,000円、所定給付日数は90日、支給残日数は61日',
    expected: ['paymonth', 'rejob'],
    fields: { rejob: { applicability: null, benefitDays: 90, daysLeft: 61, jobDaily: 8000, lossAge: 48 } },
  },
  {
    question: '再就職手当の支給率と雇用保険の所定給付日数、最低賃金も調べて',
    expected: ['rejob', 'jobdays', 'wage'],
    fields: {
      rejob: { applicability: null, benefitDays: null, daysLeft: null, jobDaily: null, lossAge: null },
    },
  },
  {
    question:
      '再就職手当はいくら？所定給付日数90日、残り60日、基本手当日額5,455円です。任意継続の2年満了で資格を失う日も知りたい',
    expected: ['rejob', 'volend'],
    fields: { rejob: { applicability: null, benefitDays: 90, daysLeft: 60, jobDaily: 5455, lossAge: null } },
  },
]

export const weekExamples: ConsultExample[] = [
  {
    question:
      '年収5000万のそれぞれの税金と今週の残業時間を計算して。月〜金9時間、土曜3時間、日曜は法定休日で4時間',
    expected: ['salary', 'weekextra'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: 'sun',
        mon: 540,
        tue: 540,
        wed: 540,
        thu: 540,
        fri: 540,
        sat: 180,
        sun: 240,
      },
    },
    gross: 50000000,
  },
  {
    question: '今週の残業は何時間？月給30万円だと残業代はいくら？',
    expected: ['weekextra', 'paymonth'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
      paymonth: {
        basis: null,
        work: null,
        basePay: 300000,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
  },
  {
    question:
      '今週の残業時間を計算して。月〜金は8時間、土曜も8時間、日曜休み。法定休日勤務なし。時間外労働の割増率は？',
    expected: ['weekextra', 'premium'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: 'none',
        mon: 480,
        tue: 480,
        wed: 480,
        thu: 480,
        fri: 480,
        sat: 480,
        sun: 0,
      },
    },
  },
  {
    question: '法定休日とは何ですか？今週の勤務表で法定時間外を集計したいです',
    expected: ['dayoff', 'weekextra'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
    },
  },
  {
    question: '36協定の上限と、今週の法定時間外を計算したい',
    expected: ['overtime', 'weekextra'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
    },
  },
  {
    question: '最低賃金と週の残業時間を計算したい',
    expected: ['wage', 'weekextra'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
    },
  },
  {
    question: '休憩は何分必要？月〜金は毎日9時間、土日休み。週の時間外労働を集計したい',
    expected: ['break', 'weekextra'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: 540,
        tue: 540,
        wed: 540,
        thu: 540,
        fri: 540,
        sat: 0,
        sun: 0,
      },
    },
  },
  {
    question: '年次有給休暇は何日？週の残業時間を計算。法定休日は休み',
    expected: ['leave', 'weekextra'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: 'none',
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
    },
  },
  {
    question: '今週の残業は何時間？医療費控除も計算したい',
    expected: ['weekextra', 'medcost'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
    },
  },
  {
    question: '今週の法定時間外を集計したい。自転車の青切符は何歳から？',
    expected: ['weekextra', 'blueticket'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
    },
  },
  {
    question:
      '月給24万円、年間所定1920時間、法定時間外1時間と深夜1時間の残業代はいくら？週の勤務表でも法定時間外を計算。月曜は9時間、火曜から日曜まで休み。法定休日勤務なし',
    expected: ['weekextra', 'paymonth'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: 'none',
        mon: 540,
        tue: 0,
        wed: 0,
        thu: 0,
        fri: 0,
        sat: 0,
        sun: 0,
      },
      paymonth: {
        basis: null,
        work: null,
        basePay: 240000,
        monthMinutes: null,
        yearMinutes: 115200,
        overtimeMinutes: 60,
        holidayMinutes: null,
        nightMinutes: 60,
      },
    },
  },
  {
    question: '年収5,000万円の税金、今週の法定時間外は何時間？月給制の割増賃金の金額も試算',
    expected: ['salary', 'weekextra', 'paymonth'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '法定労働時間とは何ですか？今週の残業時間を集計。月〜金8時間、土日休み、法定休日の勤務なし',
    expected: ['hours', 'weekextra'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: 'none',
        mon: 480,
        tue: 480,
        wed: 480,
        thu: 480,
        fri: 480,
        sat: 0,
        sun: 0,
      },
    },
  },
  {
    question: '週の残業を計算。深夜労働とは何時からですか？',
    expected: ['weekextra', 'premium'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
    },
  },
  {
    question: '日と週の残業の重複を除いて計算したい。法定休日の割増率も確認したい',
    expected: ['weekextra', 'premium'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
    },
  },
  {
    question: '雇用保険の加入要件は？今週の法定時間外を勤務表から計算。変形労働時間制です',
    expected: ['jobcover', 'weekextra'],
    fields: {
      weekextra: {
        applicability: null,
        holiday: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      },
    },
  },
]

export const payMonthExamples: ConsultExample[] = [
  {
    question: '年収5,000万円のそれぞれの税金と月給制の残業代の金額を試算したい',
    expected: ['salary', 'paymonth'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '月給24万円、年間所定1,920時間、法定時間外1時間、深夜1時間の残業代はいくら？年収5000万の所得税と住民税も教えて',
    expected: ['paymonth', 'salary'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: 240000,
        monthMinutes: null,
        yearMinutes: 115200,
        overtimeMinutes: 60,
        holidayMinutes: null,
        nightMinutes: 60,
      },
    },
    gross: 50000000,
  },
  {
    question: '月給制の残業代の金額と割増率をそれぞれ確認したい',
    expected: ['paymonth', 'premium'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
      premium: { band: null, night: null },
    },
  },
  {
    question: '月給制の法定休日手当はいくら？法定休日は週に何日必要？',
    expected: ['paymonth', 'dayoff'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
      dayoff: { daysOff: null, cycle: null },
    },
  },
  {
    question: '36協定の残業上限と月給制の残業代はいくらになるか知りたい',
    expected: ['overtime', 'paymonth'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
  },
  {
    question: '月給の最低賃金を確認して、月給制の残業代も試算したい',
    expected: ['wage-conversion', 'paymonth'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
  },
  {
    question: '時間外労働とは何ですか？月給で残業代を計算したい',
    expected: ['hours', 'paymonth'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
      hours: { longest: null, weekly: null, applicability: null },
    },
  },
  {
    question: '月給17万円、所定170時間、所定内の深夜10時間。深夜手当を計算して。深夜の割増率も教えて',
    expected: ['paymonth', 'premium'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: 170000,
        monthMinutes: 10200,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: 600,
      },
      premium: { band: null, night: null },
    },
  },
  {
    question: '月給制の割増賃金の金額を計算したい。休憩は何分必要？',
    expected: ['paymonth', 'break'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
  },
  {
    question: '有給休暇の付与日数と月給制の残業代の金額を試算',
    expected: ['leave', 'paymonth'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
  },
  {
    question: '月給制の残業代を計算して。医療費控除額も知りたい',
    expected: ['paymonth', 'medcost'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
  },
  {
    question: '月給制の休日出勤手当を試算。自転車の青切符は何歳から？',
    expected: ['paymonth', 'blueticket'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
  },
  {
    question: '時間外労働と休日労働はどう違いますか',
    expected: ['hours', 'dayoff'],
    fields: {
      hours: { longest: null, weekly: null, applicability: null },
      dayoff: { daysOff: null, cycle: null },
    },
  },
  {
    question: '休日労働とは何ですか。時間外労働の上限と残業代の割増率も知りたい',
    expected: ['dayoff', 'overtime', 'premium'],
    fields: { dayoff: { daysOff: null, cycle: null }, premium: { band: null, night: null } },
  },
  {
    question: '年収5000万円の所得税と住民税、時間外労働の定義、休日労働の定義を教えて',
    expected: ['salary', 'hours', 'dayoff'],
    fields: {
      hours: { longest: null, weekly: null, applicability: null },
      dayoff: { daysOff: null, cycle: null },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金、月給制の残業代の金額、医療費控除額を別々に計算して',
    expected: ['salary', 'paymonth', 'medcost'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '月給制の残業代を試算したい。退職後も労災の給付を受けられる？',
    expected: ['paymonth', 'accassist'],
    fields: {
      paymonth: {
        basis: null,
        work: null,
        basePay: null,
        monthMinutes: null,
        yearMinutes: null,
        overtimeMinutes: null,
        holidayMinutes: null,
        nightMinutes: null,
      },
      accassist: { difficulty: 'retired' },
    },
  },
]
export const expenseExamples: ConsultExample[] = [
  {
    question:
      '通常の医療費控除とセルフメディケーション税制を比較したい。総所得金額等300万円、補填後の医療費18万円、対象薬5万円です。',
    expected: ['medcost', 'medotc'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: 180000,
        incomeTotal: 3000000,
      },
      medotc: {
        action: null,
        applicability: null,
        otcPaid: 50000,
      },
    },
  },
  {
    question: 'セルフメディケーション税制と通常の医療費控除ではどっちが得？',
    expected: ['medotc', 'medcost'],
    fields: {
      medotc: {
        action: null,
        applicability: null,
        otcPaid: null,
      },
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
    },
  },
  {
    question: '通常の医療費控除とセルフメディケーション税制でそれぞれの控除額を試算したい',
    expected: ['medcost', 'medotc'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
      medotc: {
        action: null,
        applicability: null,
        otcPaid: null,
      },
    },
  },
  {
    question: 'セルフメディケーションと通常の医療費控除の控除額の差を教えて',
    expected: ['medotc', 'medcost'],
    fields: {
      medotc: {
        action: null,
        applicability: null,
        otcPaid: null,
      },
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
    },
  },
  {
    question: '医療費控除とセルフメディケーションを比較したい',
    expected: ['medcost', 'medotc'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
      medotc: {
        action: null,
        applicability: null,
        otcPaid: null,
      },
    },
  },
  {
    question: '家族だけが健診を受けた。通常の医療費控除とセルフメディケーション税制ならどちらが得ですか？',
    expected: ['medcost', 'medotc'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
      medotc: {
        action: null,
        applicability: null,
        otcPaid: null,
      },
    },
  },
  {
    question: '医療費控除とセルフメディケーション税制でどちらが有利ですか。健診が該当するかは確認中です',
    expected: ['medcost', 'medotc'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
      medotc: {
        action: null,
        applicability: null,
        otcPaid: null,
      },
    },
  },
  {
    question: '通常の医療費控除とセルフメディケーション税制の金額を比べたい',
    expected: ['medcost', 'medotc'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
      medotc: {
        action: null,
        applicability: null,
        otcPaid: null,
      },
    },
  },
  {
    question:
      '入院費20万円と入院給付金5万円、ほかの医療費3万円。補てん後の医療費の計算と通常の医療費控除額を試算したい',
    expected: ['mednet', 'medcost'],
    fields: {
      mednet: {
        applicability: null,
        coveredCost: 200000,
        benefit: 50000,
        unrelated: 30000,
      },
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
    },
  },
  {
    question: '医療費控除はどう計算する？入院費に対する入院給付金も差し引きたい',
    expected: ['mednet', 'medcost'],
    fields: {
      mednet: {
        applicability: null,
        coveredCost: null,
        benefit: null,
        unrelated: null,
      },
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
    },
  },
  {
    question: '医療費控除での給付の控除と、所得からの控除額を知りたい',
    expected: ['mednet', 'medcost'],
    fields: {
      mednet: {
        applicability: null,
        coveredCost: null,
        benefit: null,
        unrelated: null,
      },
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
    },
  },
  {
    question: '医療費控除の金額と、2026年分の確定申告期限は？',
    expected: ['medcost', 'fileday'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
      fileday: {
        incomeYear: 2026,
        returnKind: null,
      },
    },
  },
  {
    question: '医療費控除の額とレシートは何年保管するの？',
    expected: ['medcost', 'medfile'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
      medfile: {
        filing: null,
      },
    },
  },
  {
    question: '医療費通知の額と実際の支払額が違う。医療費控除の申告でほかの領収書は保存が必要？',
    expected: ['mednotice', 'medfile'],
    fields: {
      mednotice: {
        applicability: null,
        listed: null,
        actual: null,
        outsideNotice: null,
      },
      medfile: {
        filing: null,
      },
    },
  },
  {
    question: 'タクシー代と歯列矯正も医療費控除に含めていいの？',
    expected: ['medvisit', 'meditem'],
    fields: {
      medvisit: {
        mode: 'taxi',
        necessity: null,
        alternative: null,
      },
      meditem: {
        item: 'dental',
        basis: null,
      },
    },
  },
  {
    question: '差額ベッド代と通院の駐車場代も医療費控除の対象になりますか',
    expected: ['meditem', 'medvisit'],
    fields: {
      meditem: {
        item: 'bed',
        basis: null,
      },
      medvisit: {
        mode: 'car',
        necessity: null,
        alternative: null,
      },
    },
  },
  {
    question: '医療費控除の対象はどれ？治療に必要なバス代と病院の食事代',
    expected: ['medvisit', 'meditem'],
    fields: {
      medvisit: {
        mode: 'public',
        necessity: null,
        alternative: null,
      },
      meditem: {
        item: 'meal',
        basis: null,
      },
    },
  },
  {
    question: '市販のかぜ薬を医療費控除に入れられるかと領収書の保存期間を教えて',
    expected: ['meditem', 'medfile'],
    fields: {
      meditem: {
        item: 'drug',
        basis: null,
      },
      medfile: {
        filing: null,
      },
    },
  },
  {
    question: '通院の交通費も医療費控除になる？医療費通知を添付する場合も領収書は保管が必要？',
    expected: ['medvisit', 'medfile'],
    fields: {
      medvisit: {
        mode: null,
        necessity: null,
        alternative: null,
      },
      medfile: {
        filing: null,
      },
    },
  },
  {
    question: '入院給付金が医療費より多い。医療費控除での差し引き方と明細書の添付について知りたい',
    expected: ['mednet', 'medfile'],
    fields: {
      mednet: {
        applicability: null,
        coveredCost: null,
        benefit: null,
        unrelated: null,
      },
      medfile: {
        filing: null,
      },
    },
  },
  {
    question: '通院の電車代と歯の矯正が医療費控除の対象か、領収書は保存するかも教えて',
    expected: ['medvisit', 'meditem', 'medfile'],
    fields: {
      medvisit: {
        mode: 'public',
        necessity: null,
        alternative: null,
      },
      meditem: {
        item: 'dental',
        basis: null,
      },
      medfile: {
        filing: null,
      },
    },
  },
  {
    question: '年収5000万のそれぞれの税金と医療費控除額を試算したい',
    expected: ['salary', 'medcost'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
    },
    warnings: ['医療費控除を加える前'],
    gross: 50000000,
  },
  {
    question: '医療費控除額も教えて。年収5000万円の税金と手取りはいくら？',
    expected: ['medcost', 'salary'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
    },
    warnings: ['医療費控除を加える前'],
    gross: 50000000,
  },
  {
    question: '駐車監視員の資格者証を紛失しました。医療費控除での領収書の保管期間も知りたい',
    expected: ['wardendoc', 'medfile'],
    fields: {
      wardendoc: {
        paper: 'card',
        event: 'loss',
      },
      medfile: {
        filing: null,
      },
    },
  },
  {
    question: '医療費控除はどう計算する？運転免許の更新講習の手数料も教えて',
    expected: ['medcost', 'lessonfee'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
    },
  },
  {
    question:
      '通常の医療費控除の明細書は必要？セルフメディケーション税制と通常の医療費控除の控除額を比較して',
    expected: ['medcost', 'medfile', 'medotc'],
    fields: {
      medcost: {
        applicability: null,
        netMedical: null,
        incomeTotal: null,
      },
      medfile: {
        filing: null,
      },
      medotc: {
        action: null,
        applicability: null,
        otcPaid: null,
      },
    },
  },
]

export const parkingExamples: ConsultExample[] = [
  {
    question: '年収5000万のそれぞれの税金と普通車の放置違反金はいくら？',
    expected: ['salary', 'parkamount'],
    fields: {
      parkamount: {
        violation: null,
        vehicle: 'car',
      },
    },
    gross: 50000000,
  },
  {
    question: '普通車の放置違反金と年収5,000万円の税金はいくら？',
    expected: ['parkamount', 'salary'],
    fields: {
      parkamount: {
        violation: null,
        vehicle: 'car',
      },
    },
    gross: 50000000,
  },
  {
    question:
      '普通車の放置違反金をいくら納めるの？放置車両確認標章が2026年12月2日に付いた場合の30日目も知りたい',
    expected: ['parkamount', 'parkday'],
    fields: {
      parkamount: {
        violation: null,
        vehicle: 'car',
      },
      parkday: {
        applicability: null,
        markedOn: '2026-12-02',
      },
    },
  },
  {
    question: '令和6年1月30日に確認標章が付いた場合の30日目と、原付の放置違反金はいくら？',
    expected: ['parkday', 'parkamount'],
    fields: {
      parkday: {
        applicability: null,
        markedOn: '2024-01-30',
      },
      parkamount: {
        violation: null,
        vehicle: 'bike',
      },
    },
  },
  {
    question: '放置違反金は何円？放置駐車で何回から使用制限？',
    expected: ['parkamount', 'parkuse'],
    fields: {
      parkamount: {
        violation: null,
        vehicle: null,
      },
      parkuse: {
        applicability: null,
        history: null,
        orders: null,
        vehicle: null,
      },
    },
  },
  {
    question: '放置駐車で車両の使用制限は最長何か月？放置違反金の金額も教えて。',
    expected: ['parkuse', 'parkamount'],
    fields: {
      parkuse: {
        applicability: null,
        history: null,
        orders: null,
        vehicle: null,
      },
      parkamount: {
        violation: null,
        vehicle: null,
      },
    },
  },
  {
    question: '放置違反金の金額と反則金も納付した場合の還付条件を教えて',
    expected: ['parkamount', 'parkcredit'],
    fields: {
      parkamount: {
        violation: null,
        vehicle: null,
      },
      parkcredit: {
        stage: null,
        driverEvent: null,
      },
    },
  },
  {
    question: '放置違反金を仮納付したら返還される条件は？別の車の放置違反金の金額も知りたい',
    expected: ['parkcredit', 'parkamount'],
    fields: {
      parkcredit: {
        stage: null,
        driverEvent: null,
      },
      parkamount: {
        violation: null,
        vehicle: null,
      },
    },
  },
  {
    question: '放置駐車の標章から30日後はいつ？車両の使用制限の回数基準は？',
    expected: ['parkday', 'parkuse'],
    fields: {
      parkday: {
        applicability: null,
        markedOn: null,
      },
      parkuse: {
        applicability: null,
        history: null,
        orders: null,
        vehicle: null,
      },
    },
  },
  {
    question:
      '放置車両確認標章の取付日は2026年10月1日。30日目はいつ？反則金も払ったら放置違反金が戻る条件は？',
    expected: ['parkday', 'parkcredit'],
    fields: {
      parkday: {
        applicability: null,
        markedOn: '2026-10-01',
      },
      parkcredit: {
        stage: null,
        driverEvent: null,
      },
    },
  },
  {
    question:
      '放置駐車で使用制限の前歴は1回。過去6か月の納付命令は1回。使用制限の回数基準と、放置違反金が返還される条件は？',
    expected: ['parkuse', 'parkcredit'],
    fields: {
      parkuse: {
        applicability: null,
        history: 'once',
        orders: 1,
        vehicle: null,
      },
      parkcredit: {
        stage: null,
        driverEvent: null,
      },
    },
  },
  {
    question:
      '放置違反金と反則金をどちらも納めたときの還付条件と、放置駐車の使用制限で車を使えなくなる回数基準を教えて',
    expected: ['parkcredit', 'parkuse'],
    fields: {
      parkcredit: {
        stage: null,
        driverEvent: null,
      },
      parkuse: {
        applicability: null,
        history: null,
        orders: null,
        vehicle: null,
      },
    },
  },
  {
    question: '放置違反金の額、使用制限は最長何か月、二重払いの返金条件は？',
    expected: ['parkamount', 'parkuse', 'parkcredit'],
    fields: {
      parkamount: {
        violation: null,
        vehicle: null,
      },
      parkuse: {
        applicability: null,
        history: null,
        orders: null,
        vehicle: null,
      },
      parkcredit: {
        stage: null,
        driverEvent: null,
      },
    },
  },
  {
    question:
      '放置車両確認標章から30日目は？放置違反金の額、両方払った場合の還付条件、車の使用制限は最長何か月？',
    expected: ['parkday', 'parkamount', 'parkcredit', 'parkuse'],
    fields: {
      parkday: {
        applicability: null,
        markedOn: null,
      },
      parkamount: {
        violation: null,
        vehicle: null,
      },
      parkcredit: {
        stage: null,
        driverEvent: null,
      },
      parkuse: {
        applicability: null,
        history: null,
        orders: null,
        vehicle: null,
      },
    },
  },
  {
    question: '年収5000万円の所得税と住民税、普通車の放置違反金はいくら？反則金も払うと返金される条件は？',
    expected: ['salary', 'parkamount', 'parkcredit'],
    fields: {
      parkamount: {
        violation: null,
        vehicle: 'car',
      },
      parkcredit: {
        stage: null,
        driverEvent: null,
      },
    },
    gross: 50000000,
  },
]

export const garageExamples: ConsultExample[] = [
  {
    question: '年収5000万円の税金と普通車の車庫証明の要否',
    expected: ['salary', 'garageproof'],
    fields: {
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '普通車の車庫だけ変更した場合の届出期限と年収5000万の税金',
    expected: ['garageproof', 'salary'],
    fields: {
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と軽自動車の保管場所届出は必要か',
    expected: ['salary', 'garagekei'],
    fields: {
      garagekei: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円の税金と車庫の距離制限を知りたい',
    expected: ['salary', 'garagefit'],
    fields: {
      garagefit: {
        applicability: null,
        metres: null,
        offroad: null,
        access: null,
        whole: null,
        right: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '普通車と軽自動車で車庫証明は必要ですか',
    expected: ['garageproof', 'garagekei'],
    fields: {
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
      garagekei: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
  },
  {
    question: '軽四輪の保管場所届出と登録車の車庫証明が必要か',
    expected: ['garagekei', 'garageproof'],
    fields: {
      garagekei: {
        applicability: null,
        event: null,
        zone: null,
      },
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
  },
  {
    question: '普通車の車庫証明と軽自動車の車庫変更届について必要かどうか',
    expected: ['garageproof', 'garagekei'],
    fields: {
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
      garagekei: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
  },
  {
    question: '車庫の距離と登録車の車庫証明が必要か',
    expected: ['garagefit', 'garageproof'],
    fields: {
      garagefit: {
        applicability: null,
        metres: null,
        offroad: null,
        access: null,
        whole: null,
        right: null,
      },
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
  },
  {
    question: '車庫の要件と軽自動車の保管場所届出の要否',
    expected: ['garagefit', 'garagekei'],
    fields: {
      garagefit: {
        applicability: null,
        metres: null,
        offroad: null,
        access: null,
        whole: null,
        right: null,
      },
      garagekei: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
  },
  {
    question: '車庫まで直線で2km。車庫の要件と登録車の新規登録時に車庫証明は必要か',
    expected: ['garagefit', 'garageproof'],
    fields: {
      garagefit: {
        applicability: null,
        metres: 2000,
        offroad: null,
        access: null,
        whole: null,
        right: null,
      },
      garageproof: {
        applicability: null,
        event: 'new',
        zone: null,
      },
    },
  },
  {
    question: '年収5000万の税金と普通車と軽自動車の車庫証明の要否',
    expected: ['salary', 'garageproof', 'garagekei'],
    fields: {
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
      garagekei: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '車庫の距離と登録車の車庫証明と軽自動車の保管場所届出の要否',
    expected: ['garagefit', 'garageproof', 'garagekei'],
    fields: {
      garagefit: {
        applicability: null,
        metres: null,
        offroad: null,
        access: null,
        whole: null,
        right: null,
      },
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
      garagekei: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
  },
  {
    question: '年収5000万の税金と車庫の要件と普通車の車庫証明の要否',
    expected: ['salary', 'garagefit', 'garageproof'],
    fields: {
      garagefit: {
        applicability: null,
        metres: null,
        offroad: null,
        access: null,
        whole: null,
        right: null,
      },
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円の税金と車庫の広さと軽自動車の車庫の届出期限',
    expected: ['salary', 'garagefit', 'garagekei'],
    fields: {
      garagefit: {
        applicability: null,
        metres: null,
        offroad: null,
        access: null,
        whole: null,
        right: null,
      },
      garagekei: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
    gross: 50000000,
  },
]

export const roadsideExamples: ConsultExample[] = [
  {
    question: '年収5000万の税金と車庫証明の適用地域を知りたい',
    expected: ['salary', 'garagearea'],
    fields: {
      garagearea: {
        district: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '軽自動車の届出の対象地域と年収5000万の税金',
    expected: ['garagearea', 'salary'],
    fields: {
      garagearea: {
        district: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円の税金と路上の同じ場所に12時間駐車する場合の禁止',
    expected: ['salary', 'roadtime'],
    fields: {
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: 720,
        night: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '道路を車庫代わりに使う場合と年収5000万円の税金',
    expected: ['roadtime', 'salary'],
    fields: {
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: 'yes',
        minutes: null,
        night: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '路上での長時間駐車の禁止と車庫証明の適用地域',
    expected: ['roadtime', 'garagearea'],
    fields: {
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: null,
        night: null,
      },
      garagearea: {
        district: null,
      },
    },
  },
  {
    question: '車庫証明の対象地域と路上での長時間駐車の禁止について',
    expected: ['garagearea', 'roadtime'],
    fields: {
      garagearea: {
        district: null,
      },
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: null,
        night: null,
      },
    },
  },
  {
    question: '道路上での長時間駐車と普通車の車庫証明の要否',
    expected: ['roadtime', 'garageproof'],
    fields: {
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: null,
        night: null,
      },
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
  },
  {
    question: '登録車の車庫証明は必要か、路上で連続12時間駐車したらどうなるか',
    expected: ['garageproof', 'roadtime'],
    fields: {
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: 720,
        night: null,
      },
    },
  },
  {
    question: '路上の同じ場所で7時間59分駐車する場合と軽自動車の保管場所届出の要否',
    expected: ['roadtime', 'garagekei'],
    fields: {
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: 479,
        night: null,
      },
      garagekei: {
        applicability: null,
        event: null,
        zone: null,
      },
    },
  },
  {
    question: '路上で夜間の長時間駐車と車庫の距離要件',
    expected: ['roadtime', 'garagefit'],
    fields: {
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: null,
        night: null,
      },
      garagefit: {
        applicability: null,
        metres: null,
        offroad: null,
        access: null,
        whole: null,
        right: null,
      },
    },
  },
  {
    question: '年収5000万の税金と普通車の車庫証明の要否と路上での長時間駐車',
    expected: ['salary', 'garageproof', 'roadtime'],
    fields: {
      garageproof: {
        applicability: null,
        event: null,
        zone: null,
      },
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: null,
        night: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円の税金と車庫証明の対象地域、道路上で連続12時間駐車する場合',
    expected: ['salary', 'garagearea', 'roadtime'],
    fields: {
      garagearea: {
        district: null,
      },
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: 720,
        night: null,
      },
    },
    gross: 50000000,
  },
]

export const occupationExamples: ConsultExample[] = [
  {
    question: '職場の健康診断は何年ごと？ 結果は会社で何年保存しますか？',
    expected: ['examtime', 'examrecord'],
    fields: { examtime: { exam: null }, examrecord: { route: null } },
  },
  {
    question: '会社の定期健康診断の実施時期と、労基署への報告義務は？',
    expected: ['examtime', 'examreport'],
    fields: { examreport: { kind: 'period', workers: null }, examtime: { exam: null } },
  },
  {
    question: '会社の定期健康診断結果を労基署に提出する？ 本人への健診結果の通知も必要？',
    expected: ['examreport', 'examrecord'],
    fields: { examrecord: { route: 'company' }, examreport: { kind: 'period', workers: null } },
  },
  {
    question: 'オフィスで常時49人、うち女性30人。休憩室と休養室の設置は義務ですか？',
    expected: ['restspace', 'liespace'],
    fields: { liespace: { place: 'office', workers: 49, women: 30 }, restspace: { place: 'office' } },
  },
  {
    question: '工場の現場で常時49人、うち女性30人です。作業場の休憩設備と休養所は必要？',
    expected: ['restspace', 'liespace'],
    fields: { liespace: { place: 'floor', workers: 49, women: 30 }, restspace: { place: null } },
  },
  {
    question: '夜勤の健康診断の頻度と仮眠室の設置義務は？',
    expected: ['examtime', 'napspace'],
    fields: { napspace: { place: null, chance: null }, examtime: { exam: null } },
  },
  {
    question: '会社には従業員の休憩所と仮眠室が必要ですか？',
    expected: ['restspace', 'napspace'],
    fields: { napspace: { place: null, chance: null }, restspace: { place: null } },
  },
  {
    question: '職場に休憩室、休養室と仮眠室を設置すべきですか？',
    expected: ['restspace', 'liespace', 'napspace'],
    fields: {
      liespace: { place: null, workers: null, women: null },
      napspace: { place: null, chance: null },
      restspace: { place: null },
    },
  },
  {
    question: '職場の休憩時間は何分必要？ 休憩室の設置義務はある？',
    expected: ['break', 'restspace'],
    fields: { break: { work: null, rest: null, applicability: null }, restspace: { place: null } },
  },
  {
    question: '工場の現場に休憩設備と立ち仕事用のいすを用意する義務がある？',
    expected: ['restspace', 'standseat'],
    fields: { standseat: { place: 'floor', standing: null }, restspace: { place: null } },
  },
  {
    question: '入社時の健康診断で前の結果を使えますか？ 会社は定期健診を何回行いますか？',
    expected: ['examentry', 'examtime'],
    fields: { examtime: { exam: null }, examentry: { prior: null } },
  },
  {
    question: '社員の雇入時健康診断の省略と雇用保険の資格取得届の期限を知りたい',
    expected: ['examentry', 'jobenter'],
    fields: { jobenter: { basis: null, eventDay: null }, examentry: { prior: null } },
  },
  {
    question: '社会保険の取得届はいつまでですか？ 雇い入れ時健診は必要？',
    expected: ['hirein', 'examentry'],
    fields: { hirein: { basis: null, eventDay: null }, examentry: { prior: null } },
  },
  {
    question:
      '通常業務のパートは週30時間、通常の労働者は週40時間。健康診断の対象ですか？ 職場の健診の間隔も知りたい',
    expected: ['exampart', 'examtime'],
    fields: {
      examtime: { exam: null },
      exampart: { job: 'ordinary', term: null, weekly: 1800, usual: 2400 },
    },
  },
  {
    question: 'パートは健診の対象ですか？ 雇用保険の加入条件も知りたい',
    expected: ['exampart', 'jobcover'],
    fields: {
      jobcover: { weekly: null, prospect: null, applicability: null },
      exampart: { job: null, term: null, weekly: null, usual: null },
    },
  },
  {
    question: '定期健診の結果の保存期間と会社の休養室の設置基準を教えて',
    expected: ['examrecord', 'liespace'],
    fields: { liespace: { place: null, workers: null, women: null }, examrecord: { route: null } },
  },
  {
    question: '職場の歯科健診の頻度は？ 有害業務の定期歯科健診の報告は必要？',
    expected: ['examtime', 'examreport'],
    fields: { examreport: { kind: 'dental', workers: null }, examtime: { exam: null } },
  },
  {
    question: 'パートの定期健診の対象要件。会社が健診結果を労基署に報告するのは何人から？',
    expected: ['exampart', 'examreport'],
    fields: {
      examreport: { kind: 'period', workers: null },
      exampart: { job: null, term: null, weekly: null, usual: null },
    },
  },
  {
    question: '立ち仕事で椅子は義務？ 仕事の途中で仮眠する場所を設置する義務は？',
    expected: ['standseat', 'napspace'],
    fields: { standseat: { place: null, standing: null }, napspace: { place: null, chance: null } },
  },
  {
    question: '健康診断個人票の保存期間と事業場の休憩室・休養室の設置基準は？',
    expected: ['examrecord', 'restspace', 'liespace'],
    fields: {
      examrecord: { route: null },
      liespace: { place: null, workers: null, women: null },
      restspace: { place: null },
    },
  },
  {
    question: '年収5000万の税金と勤務先の定期健康診断の間隔は？',
    expected: ['salary', 'examtime'],
    fields: { examtime: { exam: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と会社の有害業務に係る歯科健診の報告義務は？',
    expected: ['salary', 'examreport'],
    fields: { examreport: { kind: null, workers: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と、アルバイトへの健康診断は必要か教えて',
    expected: ['salary', 'exampart'],
    fields: { exampart: { job: null, term: null, weekly: null, usual: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と、勤務先に休憩室と休養室を設置する義務を教えて',
    expected: ['salary', 'restspace', 'liespace'],
    fields: { liespace: { place: null, workers: null, women: null }, restspace: { place: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金。入社時健診は省略可能？ 雇用保険の資格取得届はいつまで？',
    expected: ['salary', 'examentry', 'jobenter'],
    fields: { jobenter: { basis: null, eventDay: null }, examentry: { prior: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と、会社の定期健康診断の実施時期、労基署への健診結果の報告義務について',
    expected: ['salary', 'examtime', 'examreport'],
    fields: { examreport: { kind: 'period', workers: null }, examtime: { exam: null } },
    gross: 50000000,
  },
]

export const employerExamples: ConsultExample[] = [
  {
    question: '2026年4月1日入社。雇用保険と社会保険の取得届はいつまで？',
    expected: ['jobenter', 'hirein'],
    fields: {
      jobenter: { basis: null, eventDay: '2026-04-01' },
      hirein: { basis: null, eventDay: '2026-04-01' },
    },
  },
  {
    question: '2026年3月31日退職。雇用保険と社会保険の喪失届はいつまで？',
    expected: ['jobexit', 'hireout'],
    fields: {
      jobexit: { basis: 'leaving', eventDay: '2026-03-31' },
      hireout: { basis: 'leaving', eventDay: '2026-03-31' },
    },
  },
  {
    question: '雇用保険の資格取得届と社会保険の資格喪失届の期限',
    expected: ['jobenter', 'hireout'],
    fields: { jobenter: { basis: null, eventDay: null }, hireout: { basis: null, eventDay: null } },
  },
  {
    question: '健康保険の資格取得届と雇用保険の資格喪失届の期限',
    expected: ['hirein', 'jobexit'],
    fields: { hirein: { basis: null, eventDay: null }, jobexit: { basis: null, eventDay: null } },
  },
  {
    question: '事業主による雇用保険と社会保険の資格取得届、資格喪失届の期限を比較したい',
    expected: ['jobenter', 'jobexit', 'hirein', 'hireout'],
    fields: {
      jobenter: { basis: null, eventDay: null },
      jobexit: { basis: null, eventDay: null },
      hirein: { basis: null, eventDay: null },
      hireout: { basis: null, eventDay: null },
    },
  },
  {
    question: '雇用保険の取得と喪失の期限は？',
    expected: ['jobenter', 'jobexit'],
    fields: { jobenter: { basis: null, eventDay: null }, jobexit: { basis: null, eventDay: null } },
  },
  {
    question: '健康保険の取得届と喪失届の提出期限はいつですか',
    expected: ['hirein', 'hireout'],
    fields: { hirein: { basis: null, eventDay: null }, hireout: { basis: null, eventDay: null } },
  },
  {
    question: '雇用保険の喪失届はいつまでで、本人が離職票を希望しないとき、離職証明書を添付しますか？',
    expected: ['jobexit', 'jobletter'],
    fields: { jobexit: { basis: null, eventDay: null }, jobletter: { request: 'decline', age: null } },
  },
  {
    question: '雇用保険の資格喪失届はいつまで？離職証明書を提出済みでも後日の請求に応じますか？',
    expected: ['jobexit', 'jobletter'],
    fields: { jobexit: { basis: null, eventDay: null }, jobletter: { request: null, age: null } },
  },
  {
    question: '雇用保険の転勤届の期限と社会保険の資格取得届の提出期限',
    expected: ['jobshift', 'hirein'],
    fields: { jobshift: { basis: null, eventDay: null }, hirein: { basis: null, eventDay: null } },
  },
  {
    question: '転勤日は2026年4月1日。雇用保険の転勤届と、社会保険の資格取得届の提出期限',
    expected: ['jobshift', 'hirein'],
    fields: { jobshift: { basis: null, eventDay: '2026-04-01' }, hirein: { basis: null, eventDay: null } },
  },
  {
    question: '年収5000万の税金と、離職時59歳で本人が離職票を希望しない場合に離職証明書は必要？',
    expected: ['salary', 'jobletter'],
    fields: { jobletter: { request: 'decline', age: 59 } },
    gross: 50000000,
  },
  {
    question: '年収5000万のそれぞれの税金、雇用保険の資格取得届の期限も教えて',
    expected: ['salary', 'jobenter'],
    fields: { jobenter: { basis: null, eventDay: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と雇用保険の喪失届の提出期限は？',
    expected: ['salary', 'jobexit'],
    fields: { jobexit: { basis: null, eventDay: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と雇用保険の転勤届の提出先を知りたい',
    expected: ['salary', 'jobshift'],
    fields: { jobshift: { basis: null, eventDay: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の所得税と住民税、健康保険の取得届の期限を知りたい',
    expected: ['salary', 'hirein'],
    fields: { hirein: { basis: null, eventDay: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と厚生年金の資格喪失届の提出期限は？',
    expected: ['salary', 'hireout'],
    fields: { hireout: { basis: null, eventDay: null } },
    gross: 50000000,
  },
  {
    question: '2026年4月1日入社。雇用保険と健康保険の資格取得届の期限、離職証明書の添付条件をそれぞれ教えて',
    expected: ['jobenter', 'hirein', 'jobletter'],
    fields: {
      jobenter: { basis: null, eventDay: '2026-04-01' },
      hirein: { basis: null, eventDay: '2026-04-01' },
      jobletter: { request: null, age: null },
    },
  },
  {
    question: '雇用保険の資格喪失日は2026年4月1日、喪失届はいつまで？ 社会保険の資格取得届も知りたい',
    expected: ['jobexit', 'hirein'],
    fields: { jobexit: { basis: null, eventDay: null }, hirein: { basis: null, eventDay: null } },
  },
  {
    question: '年収5000万の税金と、社員の雇用保険と社会保険の資格取得届はいつまでですか',
    expected: ['salary', 'jobenter', 'hirein'],
    fields: { jobenter: { basis: null, eventDay: null }, hirein: { basis: null, eventDay: null } },
    gross: 50000000,
  },
]

export const copiesExamples: ConsultExample[] = [
  {
    question: '住民票の広域交付と戸籍謄本の広域交付を利用したい',
    expected: ['copywide', 'familywide'],
    fields: {
      copywide: { paper: null, who: null, photo: null },
      familywide: { paper: null, who: null, photo: null },
    },
  },
  {
    question: '戸籍謄本と住民票の広域交付の条件を調べたい',
    expected: ['familywide', 'copywide'],
    fields: {
      familywide: { paper: null, who: null, photo: null },
      copywide: { paper: null, who: null, photo: null },
    },
  },
  {
    question: '戸籍の附票と住民票を広域交付で取れますか',
    expected: ['familywide', 'copywide'],
    fields: {
      familywide: { paper: null, who: null, photo: null },
      copywide: { paper: null, who: null, photo: null },
    },
  },
  {
    question: '本籍入りの住民票を広域交付で取れますか。戸籍謄本も広域交付で取れますか',
    expected: ['copywide', 'familywide'],
    fields: {
      copywide: { paper: null, who: null, photo: null },
      familywide: { paper: null, who: null, photo: null },
    },
  },
  {
    question: '代理人が住民票の広域交付と戸籍謄本の広域交付を申請したい',
    expected: ['copywide', 'familywide'],
    fields: {
      copywide: { paper: null, who: null, photo: null },
      familywide: { paper: null, who: null, photo: null },
    },
  },
  {
    question: '年収5000万円の税金と住民票の広域交付について',
    expected: ['salary', 'copywide'],
    fields: { copywide: { paper: null, who: null, photo: null } },
    gross: 50000000,
  },
  {
    question: '亡くなった父の除票を請求したい。年収5000万の税金も知りたい',
    expected: ['copyrequest', 'salary'],
    fields: { copyrequest: { record: 'dead', caller: null, purpose: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と自分の住民票に本籍を表示したい',
    expected: ['salary', 'copyentry'],
    fields: { copyentry: { channel: null, mark: 'domicile' } },
    gross: 50000000,
  },
  {
    question: '他の市で祖父の改製原戸籍謄本を取れますか。年収5000万の税金も教えて',
    expected: ['familywide', 'salary'],
    fields: { familywide: { paper: null, who: null, photo: null } },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と住民票と戸籍謄本の広域交付を教えて',
    expected: ['salary', 'copywide', 'familywide'],
    fields: {
      copywide: { paper: null, who: null, photo: null },
      familywide: { paper: null, who: null, photo: null },
    },
    gross: 50000000,
  },
  {
    question: '車庫証明の距離と住民票の広域交付の条件を確認したい',
    expected: ['garagefit', 'copywide'],
    fields: {
      garagefit: { applicability: null, metres: null, offroad: null, access: null, whole: null, right: null },
      copywide: { paper: null, who: null, photo: null },
    },
  },
  {
    question: '住民票の広域交付と、トラックに積める荷物の重量の上限',
    expected: ['copywide', 'loadmass'],
    fields: {
      copywide: { paper: null, who: null, photo: null },
      loadmass: { vehicle: null, capacity: null, mode: null, weight: null },
    },
  },
  {
    question: '自分の住民票に続柄を記載したい。トラックの積載物の幅も知りたい',
    expected: ['copyentry', 'loadwidth'],
    fields: {
      copyentry: { channel: null, mark: 'relation' },
      loadwidth: { vehicle: 'car', mode: null, base: null, extent: null, first: null, second: null },
    },
  },
  {
    question: '広域交付で戸籍謄本と住民票の写し、さらに年収5000万円のそれぞれの税金を確認したい',
    expected: ['copywide', 'familywide', 'salary'],
    fields: {
      copywide: { paper: null, who: null, photo: null },
      familywide: { paper: null, who: null, photo: null },
    },
    gross: 50000000,
  },
  {
    question: '住民票の広域交付と車庫証明の適用地域を教えて',
    expected: ['copywide', 'garagearea'],
    fields: { copywide: { paper: null, who: null, photo: null }, garagearea: { district: null } },
  },
  {
    question: '自分の住民票の写しを請求したい。労働時間と休憩時間の下限も知りたい',
    expected: ['copyrequest', 'break'],
    fields: {
      copyrequest: { record: null, caller: 'self', purpose: null },
      break: { work: null, rest: null, applicability: null },
    },
  },
]

export const cargoExamples: ConsultExample[] = [
  {
    question: '積載物の長さと幅の上限',
    expected: ['loadlength', 'loadwidth'],
    fields: {
      loadlength: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadwidth: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
    },
  },
  {
    question: 'トラックに積む荷物の幅と長さを比べたい',
    expected: ['loadwidth', 'loadlength'],
    fields: {
      loadwidth: {
        vehicle: 'car',
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadlength: {
        vehicle: 'car',
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
    },
  },
  {
    question: '車の荷物の高さと長さの制限は？',
    expected: ['loadheight', 'loadlength'],
    fields: {
      loadheight: {
        vehicle: null,
        designated: null,
        mode: null,
        bed: null,
        height: null,
      },
      loadlength: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
    },
  },
  {
    question: '原付の積載物の重量と高さはいくらまで',
    expected: ['loadmass', 'loadheight'],
    fields: {
      loadmass: {
        vehicle: null,
        capacity: null,
        mode: null,
        weight: null,
      },
      loadheight: {
        vehicle: null,
        designated: null,
        mode: null,
        bed: null,
        height: null,
      },
    },
  },
  {
    question: 'バイクの荷物の長さと幅と重さの制限',
    expected: ['loadlength', 'loadwidth', 'loadmass'],
    fields: {
      loadlength: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadwidth: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadmass: {
        vehicle: null,
        capacity: null,
        mode: null,
        weight: null,
      },
    },
  },
  {
    question: '原付に載せる荷物の長さと幅と高さと重さの制限',
    expected: ['loadlength', 'loadwidth', 'loadheight', 'loadmass'],
    fields: {
      loadlength: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadwidth: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadheight: {
        vehicle: null,
        designated: null,
        mode: null,
        bed: null,
        height: null,
      },
      loadmass: {
        vehicle: null,
        capacity: null,
        mode: null,
        weight: null,
      },
    },
  },
  {
    question: 'トラックの積載物の全長、幅、高さ、最大積載量の上限だけ教えて',
    expected: ['loadlength', 'loadwidth', 'loadheight', 'loadmass'],
    fields: {
      loadlength: {
        vehicle: 'car',
        mode: 'limit',
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadwidth: {
        vehicle: 'car',
        mode: 'limit',
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadheight: {
        vehicle: null,
        designated: null,
        mode: 'limit',
        bed: null,
        height: null,
      },
      loadmass: {
        vehicle: null,
        capacity: null,
        mode: 'limit',
        weight: null,
      },
    },
  },
  {
    question: '車の荷物の高さと左右のはみ出しを教えて',
    expected: ['loadheight', 'loadwidth'],
    fields: {
      loadheight: {
        vehicle: null,
        designated: null,
        mode: null,
        bed: null,
        height: null,
      },
      loadwidth: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
    },
  },
  {
    question:
      'トラックの長さは5m、車幅は1.8m。荷物の長さは6m、荷物の幅は2.16m、前に50cm、後ろに50cm、左に18cm、右に18cmはみ出す。',
    expected: ['loadlength', 'loadwidth'],
    fields: {
      loadlength: {
        vehicle: 'car',
        mode: null,
        base: 5000,
        extent: 6000,
        first: 500,
        second: 500,
      },
      loadwidth: {
        vehicle: 'car',
        mode: null,
        base: 1800,
        extent: 2160,
        first: 180,
        second: 180,
      },
    },
  },
  {
    question: '年収5000万の税金とトラックに載せる荷物の長さの制限',
    expected: ['salary', 'loadlength'],
    fields: {
      loadlength: {
        vehicle: 'car',
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '車検証の最大積載量は350kg、荷物の重さは350.001kg。過積載と年収5000万の税金',
    expected: ['loadmass', 'salary'],
    fields: {
      loadmass: {
        vehicle: null,
        capacity: 350,
        mode: null,
        weight: 350001,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円の税金と軽自動車の荷物の高さ制限',
    expected: ['salary', 'loadheight'],
    fields: {
      loadheight: {
        vehicle: null,
        designated: null,
        mode: null,
        bed: null,
        height: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円の税金と原付に積める荷物の重さと幅を教えて',
    expected: ['salary', 'loadmass', 'loadwidth'],
    fields: {
      loadmass: {
        vehicle: null,
        capacity: null,
        mode: null,
        weight: null,
      },
      loadwidth: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万の税金と積載物の長さと幅と高さをまとめて教えて',
    expected: ['salary', 'loadlength', 'loadwidth', 'loadheight'],
    fields: {
      loadlength: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadwidth: {
        vehicle: null,
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      loadheight: {
        vehicle: null,
        designated: null,
        mode: null,
        bed: null,
        height: null,
      },
    },
    gross: 50000000,
  },
  {
    question: 'トラックの積載物の幅の上限と路上での長時間駐車',
    expected: ['loadwidth', 'roadtime'],
    fields: {
      loadwidth: {
        vehicle: 'car',
        mode: null,
        base: null,
        extent: null,
        first: null,
        second: null,
      },
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: null,
        night: null,
      },
    },
  },
  {
    question: '路上での長時間駐車と積載物の高さの上限',
    expected: ['roadtime', 'loadheight'],
    fields: {
      roadtime: {
        applicability: null,
        zone: null,
        exception: null,
        substitute: null,
        minutes: null,
        night: null,
      },
      loadheight: {
        vehicle: null,
        designated: null,
        mode: null,
        bed: null,
        height: null,
      },
    },
  },
]

export const householdsExamples: ConsultExample[] = [
  {
    question: '任意継続の資格取得日は2024年4月1日。2年満了で資格喪失日はいつ？国保の届出もいつまで？',
    expected: ['volend', 'nhistart'],
    fields: {
      volend: {
        applicability: null,
        volFrom: '2024-04-01',
        acceptedOn: null,
        joinedOn: null,
      },
      nhistart: {
        applicability: null,
        lostOn: null,
      },
    },
  },
  {
    question: '任意継続をやめたい。資格喪失申出の受理日は2026年3月12日。国保はいつから？',
    expected: ['volend', 'nhistart'],
    fields: {
      volend: {
        applicability: null,
        volFrom: null,
        acceptedOn: '2026-03-12',
        joinedOn: null,
      },
      nhistart: {
        applicability: null,
        lostOn: null,
      },
    },
  },
  {
    question: '任意継続をやめたい。終了申出の受理日は2026年3月12日。資格喪失日と国保の加入期限は？',
    expected: ['volend', 'nhistart'],
    fields: {
      volend: {
        applicability: null,
        volFrom: null,
        acceptedOn: '2026-03-12',
        joinedOn: null,
      },
      nhistart: {
        applicability: null,
        lostOn: null,
      },
    },
  },
  {
    question: '給与年収5000万のそれぞれの税金と、65歳になったら介護保険料は何月分からか教えて',
    expected: ['salary', 'careturn'],
    fields: {
      careturn: {
        applicability: null,
        born: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '年収5000万のそれぞれの税金と、就職後に国保をいつまで使えるか教えて。健保の資格取得日は2026年4月1日',
    expected: ['salary', 'nhiexit'],
    fields: {
      nhiexit: {
        applicability: null,
        joinedOn: '2026-04-01',
      },
    },
    gross: 50000000,
  },
  {
    question: '給与年収5000万円の税金の内訳と、任意継続の2年満了日はいつ？',
    expected: ['salary', 'volend'],
    fields: {
      volend: {
        applicability: null,
        volFrom: null,
        acceptedOn: null,
        joinedOn: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円のそれぞれの税金と、第2子が生まれたら児童手当は何月分から増額？',
    expected: ['salary', 'childmore'],
    fields: {
      childmore: {
        applicability: null,
        born: null,
        applied: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円のそれぞれの税金は？上の子が自立。児童手当はいつから減額？',
    expected: ['salary', 'childdrop'],
    fields: {
      childdrop: {
        applicability: null,
        changedOn: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円のそれぞれの税金、任意継続の2年満了日と国保に入る期限も知りたい',
    expected: ['salary', 'volend', 'nhistart'],
    fields: {
      volend: {
        applicability: null,
        volFrom: null,
        acceptedOn: null,
        joinedOn: null,
      },
      nhistart: {
        applicability: null,
        lostOn: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万のそれぞれの税金と児童手当。生計費を負担する大学生も多子加算の対象？月額も知りたい',
    expected: ['salary', 'childrank', 'childamount'],
    fields: {
      childrank: {
        applicability: null,
        born: null,
        coveredDay: null,
        dailyCare: null,
        livingCosts: null,
      },
      childamount: {
        underThree: null,
        older: null,
        siblings: null,
        applicability: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '65歳の介護保険料は何月分から？住民税を年金から引く条件も知りたい',
    expected: ['careturn', 'resqual'],
    fields: {
      careturn: {
        applicability: null,
        born: null,
      },
      resqual: {
        ageApril: null,
        receiving: null,
        benefitYear: null,
        careTarget: null,
        conditions: null,
      },
    },
  },
  {
    question: '65歳の介護保険は何号？介護保険料は何月分から？',
    expected: ['carecover', 'careturn'],
    fields: {
      carecover: {
        age: null,
        applicability: null,
      },
      careturn: {
        applicability: null,
        born: null,
      },
    },
  },
  {
    question: '上の子への仕送りをやめた。児童手当はいつから減る？減った後の月額と支払月も教えて',
    expected: ['childdrop', 'childamount', 'childmonth'],
    fields: {
      childdrop: {
        applicability: null,
        changedOn: null,
      },
      childamount: {
        underThree: null,
        older: null,
        siblings: null,
        applicability: null,
      },
      childmonth: {
        coveredDay: null,
        applicability: null,
      },
    },
  },
  {
    question: '大学生の兄の生計費を負担。児童手当の多子加算で数えられる？月額も教えて',
    expected: ['childamount', 'childrank'],
    fields: {
      childamount: {
        underThree: null,
        older: null,
        siblings: null,
        applicability: null,
      },
      childrank: {
        applicability: null,
        born: null,
        coveredDay: null,
        dailyCare: null,
        livingCosts: null,
      },
    },
  },
  {
    question: '児童手当。上の子は2004年4月1日生まれ。2026年4月分の多子加算で数えられる？月額は？',
    expected: ['childrank', 'childamount'],
    fields: {
      childrank: {
        applicability: null,
        born: '2004-04-01',
        coveredDay: '2026-04-01',
        dailyCare: null,
        livingCosts: null,
      },
      childamount: {
        underThree: null,
        older: null,
        siblings: null,
        applicability: null,
      },
    },
  },
  {
    question: '児童手当の多子加算。大学生の生計費は負担していません。順位と月額を知りたい',
    expected: ['childamount', 'childrank'],
    fields: {
      childamount: {
        underThree: null,
        older: null,
        siblings: null,
        applicability: null,
      },
      childrank: {
        applicability: null,
        born: null,
        coveredDay: null,
        dailyCare: null,
        livingCosts: null,
      },
    },
  },
  {
    question: '月末に2人目を出産。児童手当の増額月と月額と振込月は？',
    expected: ['childmonth', 'childamount', 'childmore'],
    fields: {
      childmonth: {
        coveredDay: null,
        applicability: null,
      },
      childamount: {
        underThree: null,
        older: null,
        siblings: null,
        applicability: null,
      },
      childmore: {
        applicability: null,
        born: null,
        applied: null,
      },
    },
  },
  {
    question:
      '児童手当。第2子の出生日は2026年6月30日。額改定請求の受理日は2026年7月15日。いつから増額？月額はいくら？',
    expected: ['childmore', 'childamount'],
    fields: {
      childmore: {
        applicability: null,
        born: '2026-06-30',
        applied: '2026-07-15',
      },
      childamount: {
        underThree: null,
        older: null,
        siblings: null,
        applicability: null,
      },
    },
  },
  {
    question:
      '児童手当を受給中。第2子の出生日は2026年6月30日。額改定請求の受理日は2026年7月16日。いつから増える？児童手当の支払月も確認したい',
    expected: ['childmore', 'childmonth'],
    fields: {
      childmore: {
        applicability: null,
        born: '2026-06-30',
        applied: '2026-07-16',
      },
      childmonth: {
        coveredDay: null,
        applicability: null,
      },
    },
  },
  {
    question: '2026年6月30日に第2子が生まれました。児童手当の増額の申請はいつまで？月額も知りたい',
    expected: ['childmore', 'childamount'],
    fields: {
      childmore: {
        applicability: null,
        born: '2026-06-30',
        applied: null,
      },
      childamount: {
        underThree: null,
        older: null,
        siblings: null,
        applicability: null,
      },
    },
  },
  {
    question: '父の65歳の介護保険料は何月分から？第2子を出産した後、児童手当の増額は何月分から？',
    expected: ['careturn', 'childmore'],
    fields: {
      careturn: {
        applicability: null,
        born: null,
      },
      childmore: {
        applicability: null,
        born: null,
        applied: null,
      },
    },
  },
]

export const collectionExamples: ConsultExample[] = [
  {
    question:
      '年金の住民税、前年度の年税額90,400円、今年度の年税額120,000円。仮徴収と本徴収はそれぞれいくら？',
    expected: ['resprior', 'respension'],
    fields: {
      resprior: {
        applicability: null,
        priorAnnual: 90400,
      },
      respension: {
        applicability: null,
        annual: 120000,
        provisional: null,
      },
    },
  },
  {
    question:
      '住民税の年税額25万円、給与天引き15万円、普通徴収7万円、年金天引き3万円。合計は合ってる？ 年金天引きになる年齢の条件は？',
    expected: ['resmatch', 'resqual'],
    fields: {
      resmatch: {
        applicability: null,
        billed: 250000,
        payrollTax: 150000,
        pensionTax: 30000,
        directTax: 70000,
      },
      resqual: {
        ageApril: null,
        receiving: null,
        benefitYear: null,
        careTarget: null,
        conditions: null,
      },
    },
  },
  {
    question:
      '住民税の年金天引きの条件は？4月1日時点で65歳、老齢基礎年金の年額18万円。初年度の年金分の年税額5万円をどう分けるの？',
    expected: ['resqual', 'resstart'],
    fields: {
      resqual: {
        ageApril: 65,
        receiving: null,
        benefitYear: 180000,
        careTarget: null,
        conditions: null,
      },
      resstart: {
        applicability: null,
        startAnnual: 50000,
      },
    },
  },
  {
    question: '年金の住民税で初年度の5回分と、翌年の仮徴収額を比べたい。',
    expected: ['resstart', 'resprior'],
    fields: {
      resstart: {
        applicability: null,
        startAnnual: null,
      },
      resprior: {
        applicability: null,
        priorAnnual: null,
      },
    },
  },
  {
    question: '住民税の通知の年額と内訳を照合したい。公的年金からの特別徴収が初めての場合の各回の金額は？',
    expected: ['resmatch', 'resstart'],
    fields: {
      resmatch: {
        applicability: null,
        billed: null,
        payrollTax: null,
        pensionTax: null,
        directTax: null,
      },
      resstart: {
        applicability: null,
        startAnnual: null,
      },
    },
  },
  {
    question:
      '2026年1月2日に引っ越した。令和8年度の住民税はどこに納める？年金からの住民税の特別徴収は転出後も続く？',
    expected: ['resplace', 'resmove'],
    fields: {
      resplace: {
        applicability: null,
        fiscal: 2026,
        moved: '2026-01-02',
      },
      resmove: {
        applicability: null,
        residenceApril: null,
      },
    },
  },
  {
    question:
      '住民税の年金天引き。前年度の年税額90,400円から仮徴収はいくら？市外へ転出後も引かれる？4月1日は旧住所。',
    expected: ['resprior', 'resmove'],
    fields: {
      resprior: {
        applicability: null,
        priorAnnual: 90400,
      },
      resmove: {
        applicability: null,
        residenceApril: 'old',
      },
    },
  },
  {
    question: '市民税はどんな人が年金から特別徴収されますか。4月1日に転居したらいつまで天引き？',
    expected: ['resqual', 'resmove'],
    fields: {
      resqual: {
        ageApril: null,
        receiving: null,
        benefitYear: null,
        careTarget: null,
        conditions: null,
      },
      resmove: {
        applicability: null,
        residenceApril: null,
      },
    },
  },
  {
    question: '給与年収5000万円のそれぞれの税金と、住民税の年金天引きが転出後に止まる月を知りたい',
    expected: ['salary', 'resmove'],
    fields: {
      resmove: {
        applicability: null,
        residenceApril: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円のそれぞれの税金は？ 住民税の年金天引きの主な条件を教えて',
    expected: ['salary', 'resqual'],
    fields: {
      resqual: {
        ageApril: null,
        receiving: null,
        benefitYear: null,
        careTarget: null,
        conditions: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '給与年収5000万円の税金を教えて。住民税の通知の年税額と内訳を照合したい。',
    expected: ['salary', 'resmatch'],
    fields: {
      resmatch: {
        applicability: null,
        billed: null,
        payrollTax: null,
        pensionTax: null,
        directTax: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '年収5000万円の各税と、年金特別徴収の税額変更後の12月と2月の金額を計算して。変更日は令和8年10月10日。',
    expected: ['salary', 'resadjust'],
    fields: {
      resadjust: {
        applicability: null,
        revisedOn: '2026-10-10',
        oldOct: null,
        oldDec: null,
        oldFeb: null,
        newAutumn: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '住民税の年金天引きの本徴収額が変更されたらいつから反映される？市外へ転居したら天引きはいつまで？',
    expected: ['resadjust', 'resmove'],
    fields: {
      resadjust: {
        applicability: null,
        revisedOn: null,
        oldOct: null,
        oldDec: null,
        oldFeb: null,
        newAutumn: null,
      },
      resmove: {
        applicability: null,
        residenceApril: null,
      },
    },
  },
  {
    question: '年金の住民税の特別徴収は何歳から？本徴収税額の変更日は2026年12月11日。変更後の差額はいくら？',
    expected: ['resqual', 'resadjust'],
    fields: {
      resqual: {
        ageApril: null,
        receiving: null,
        benefitYear: null,
        careTarget: null,
        conditions: null,
      },
      resadjust: {
        applicability: null,
        revisedOn: '2026-12-11',
        oldOct: null,
        oldDec: null,
        oldFeb: null,
        newAutumn: null,
      },
    },
  },
  {
    question: '住民税の年金天引きの税額変更後の差額。年税額と内訳の照合もしたい。',
    expected: ['resadjust', 'resmatch'],
    fields: {
      resadjust: {
        applicability: null,
        revisedOn: null,
        oldOct: null,
        oldDec: null,
        oldFeb: null,
        newAutumn: null,
      },
      resmatch: {
        applicability: null,
        billed: null,
        payrollTax: null,
        pensionTax: null,
        directTax: null,
      },
    },
  },
  {
    question: '引っ越した年の住民税はどこに納める？住民税の年税額と給与天引き・納付書の合計を照合したい。',
    expected: ['resplace', 'resmatch'],
    fields: {
      resplace: {
        applicability: null,
        fiscal: null,
        moved: null,
      },
      resmatch: {
        applicability: null,
        billed: null,
        payrollTax: null,
        pensionTax: null,
        directTax: null,
      },
    },
  },
  {
    question: '住民税の年金特別徴収の初年度はいついくらずつ？また、転出後の住民税の年金天引きはいつまで？',
    expected: ['resstart', 'resmove'],
    fields: {
      resstart: {
        applicability: null,
        startAnnual: null,
      },
      resmove: {
        applicability: null,
        residenceApril: null,
      },
    },
  },
  {
    question: '年金の住民税の特別徴収の対象者と、4月6月8月に引く仮徴収額を教えて。',
    expected: ['resqual', 'resprior'],
    fields: {
      resqual: {
        ageApril: null,
        receiving: null,
        benefitYear: null,
        careTarget: null,
        conditions: null,
      },
      resprior: {
        applicability: null,
        priorAnnual: null,
      },
    },
  },
  {
    question: '年金天引きの住民税で対象になる年齢と、仮徴収と本徴収それぞれの金額を知りたい',
    expected: ['resqual', 'resprior', 'respension'],
    fields: {
      resqual: {
        ageApril: null,
        receiving: null,
        benefitYear: null,
        careTarget: null,
        conditions: null,
      },
      resprior: {
        applicability: null,
        priorAnnual: null,
      },
      respension: {
        applicability: null,
        annual: null,
        provisional: null,
      },
    },
  },
]

export const insolvencyExamples: ConsultExample[] = [
  {
    question:
      '会社が倒産。32歳で退職し、定期賃金50万円と退職手当120万円が未払い。立替払額と源泉徴収は？受給申告書は未提出。',
    expected: ['fundsum', 'fundtax'],
    fields: {
      fundsum: {
        ageAtExit: 32,
        accounting: 'parts',
        arrears: null,
        wageOwed: 500000,
        exitOwed: 1200000,
        verified: null,
      },
      fundtax: {
        payment: 'fund',
        declaration: 'absent',
        paymentYen: null,
      },
    },
  },
  {
    question: '倒産で給料がもらえません。未払賃金立替払制度の要件と請求期限、必要な書類は？',
    expected: ['fundcase', 'fundwhen'],
    fields: {
      fundcase: {
        employment: null,
        business: null,
        failure: null,
      },
      fundwhen: {
        filing: null,
        trigger: null,
      },
    },
  },
  {
    question:
      '会社が倒産した。未払賃金の立替払は利用できる？退職時35歳で未払賃金の総額300万円。上限はいくら？',
    expected: ['fundcase', 'fundsum'],
    fields: {
      fundcase: {
        employment: null,
        business: null,
        failure: null,
      },
      fundsum: {
        ageAtExit: 35,
        accounting: 'total',
        arrears: 3000000,
        wageOwed: null,
        exitOwed: null,
        verified: null,
      },
    },
  },
  {
    question: '給与年収5000万の税金と、未払賃金の立替払額は？退職時35歳、未払賃金の合計300万。',
    expected: ['salary', 'fundsum'],
    fields: {
      fundsum: {
        ageAtExit: 35,
        accounting: 'total',
        arrears: 3000000,
        wageOwed: null,
        exitOwed: null,
        verified: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '退職時48歳で未払賃金立替払の計算をしたい。定期賃金150万円と退職手当320万円。請求はいつまで？',
    expected: ['fundsum', 'fundwhen'],
    fields: {
      fundsum: {
        ageAtExit: 48,
        accounting: 'parts',
        arrears: null,
        wageOwed: 1500000,
        exitOwed: 3200000,
        verified: null,
      },
      fundwhen: {
        filing: null,
        trigger: null,
      },
    },
  },
  {
    question: '未払賃金の立替払の上限はいくら？解雇予告手当も対象ですか？',
    expected: ['fundsum', 'funditem'],
    fields: {
      fundsum: {
        ageAtExit: null,
        accounting: null,
        arrears: null,
        wageOwed: null,
        exitOwed: null,
        verified: null,
      },
      funditem: {
        wageType: 'dismissal',
        left: null,
        demand: null,
        due: null,
      },
    },
  },
  {
    question: '未払賃金立替払の上限は？賞与や解雇予告手当も対象ですか？',
    expected: ['fundsum', 'funditem'],
    fields: {
      fundsum: {
        ageAtExit: null,
        accounting: null,
        arrears: null,
        wageOwed: null,
        exitOwed: null,
        verified: null,
      },
      funditem: {
        wageType: null,
        left: null,
        demand: null,
        due: null,
      },
    },
  },
  {
    question:
      '小売業の法人で常時51人、資本金5000万円です。事実上の倒産の規模要件と認定申請の期限を確認したい',
    expected: ['fundsize', 'fundwhen'],
    fields: {
      fundsize: {
        industry: 'retail',
        organization: 'corporation',
        staff: 51,
        capital: 50000000,
      },
      fundwhen: {
        filing: 'recognition',
        trigger: null,
      },
    },
  },
  {
    question:
      '倒産前に退職しました。破産申立日は2026年9月1日。未払賃金立替払の対象になる退職時期と申請に必要な事業の条件は？',
    expected: ['fundend', 'fundcase'],
    fields: {
      fundend: {
        origin: 'court',
        petition: '2026-09-01',
        left: null,
      },
      fundcase: {
        employment: null,
        business: null,
        failure: null,
      },
    },
  },
  {
    question: '未払賃金の立替払いはどの退職時期が対象？定期賃金の支払期日も確認したい。',
    expected: ['fundend', 'funditem'],
    fields: {
      fundend: {
        origin: null,
        petition: null,
        left: null,
      },
      funditem: {
        wageType: 'salary',
        left: null,
        demand: null,
        due: null,
      },
    },
  },
  {
    question: '会社が倒産する前に退職した場合、立替払いの退職時期の条件と請求期限は？',
    expected: ['fundend', 'fundwhen'],
    fields: {
      fundend: {
        origin: null,
        petition: null,
        left: null,
      },
      fundwhen: {
        filing: null,
        trigger: null,
      },
    },
  },
  {
    question:
      '未払賃金の立替払で、対象になる退職日はいつから？破産申立日は2026年9月1日。機構への請求期限はいつ？',
    expected: ['fundend', 'fundwhen'],
    fields: {
      fundend: {
        origin: 'court',
        petition: '2026-09-01',
        left: null,
      },
      fundwhen: {
        filing: null,
        trigger: null,
      },
    },
  },
  {
    question: '会社の倒産前に退職した人も未払賃金立替払の対象？失業手当の受給資格は？',
    expected: ['fundend', 'jobqual'],
    fields: {
      fundend: {
        origin: null,
        petition: null,
        left: null,
      },
      jobqual: {
        recentTwo: null,
        recentOne: null,
        applicability: null,
      },
    },
  },
  {
    question:
      '会社が倒産し給料がもらえない。国が立て替える制度は？退職後の健康保険の任意継続と失業給付の受給資格は？',
    expected: ['fundcase', 'voluntary', 'jobqual'],
    fields: {
      fundcase: {
        employment: null,
        business: null,
        failure: null,
      },
      voluntary: {
        retired: null,
        continuous: null,
        applicability: null,
      },
      jobqual: {
        recentTwo: null,
        recentOne: null,
        applicability: null,
      },
    },
  },
  {
    question: '会社が倒産して給料がもらえません。立替払を相談する窓口と退職後の住民税の一括徴収を教えて',
    expected: ['fundcase', 'resexit'],
    fields: {
      fundcase: {
        employment: null,
        business: null,
        failure: null,
      },
      resexit: {
        applicability: null,
        timing: null,
        balance: null,
        payable: null,
      },
    },
  },
  {
    question: '退職時30歳の未払い給与の立替払額と、退職後の住民税の一括徴収は？',
    expected: ['fundsum', 'resexit'],
    fields: {
      fundsum: {
        ageAtExit: 30,
        accounting: null,
        arrears: null,
        wageOwed: null,
        exitOwed: null,
        verified: null,
      },
      resexit: {
        applicability: null,
        timing: null,
        balance: null,
        payable: null,
      },
    },
  },
  {
    question: '会社倒産での未払賃金立替払の申請期限と、退職後の金品返還の期限は？',
    expected: ['fundwhen', 'finalpay'],
    fields: {
      fundwhen: {
        filing: null,
        trigger: null,
      },
      finalpay: {
        afterRequest: null,
        applicability: null,
      },
    },
  },
  {
    question: '解雇予告手当は何日前の通知で減りますか？未払賃金立替払の対象にもなる？',
    expected: ['notice', 'funditem'],
    fields: {
      notice: {
        notice: null,
        applicability: null,
      },
      funditem: {
        wageType: 'dismissal',
        left: null,
        demand: null,
        due: null,
      },
    },
  },
  {
    question: '解雇予告手当はいくら？ 解雇予告手当の所得区分だけ確認したい。',
    expected: ['fireamount', 'fundtax'],
    fields: {
      fireamount: {
        applicability: null,
        notice: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
      fundtax: {
        payment: 'notice',
        declaration: 'classify',
        paymentYen: null,
      },
    },
  },
  {
    question:
      '給与年収5000万円のそれぞれの税金と、退職手当の源泉徴収を試算したい。受給申告書は未提出、支給額は800万円。',
    expected: ['salary', 'fundtax'],
    fields: {
      fundtax: {
        payment: 'retiring',
        declaration: 'absent',
        paymentYen: 8000000,
      },
    },
    gross: 50000000,
  },
  {
    question: '退職後の金品返還と未払賃金の遅延利息はいつから？',
    expected: ['finalpay', 'paylate'],
    fields: {
      finalpay: {
        afterRequest: null,
        applicability: null,
      },
      paylate: {
        kind: 'wage',
        exception: null,
        left: null,
        due: null,
        paid: null,
        principal: null,
      },
    },
  },
  {
    question: '退職後の未払給与25万円の遅延利息と、退職時の住民税の一括徴収を確認したい',
    expected: ['paylate', 'resexit'],
    fields: {
      paylate: {
        kind: 'wage',
        exception: null,
        left: null,
        due: null,
        paid: null,
        principal: 250000,
      },
      resexit: {
        applicability: null,
        timing: null,
        balance: null,
        payable: null,
      },
    },
  },
  {
    question: '退職金の遅延利息は対象ですか？倒産時に未払賃金立替払の対象となる賃金も知りたい。',
    expected: ['paylate', 'funditem'],
    fields: {
      paylate: {
        kind: 'grant',
        exception: null,
        left: null,
        due: null,
        paid: null,
        principal: null,
      },
      funditem: {
        wageType: null,
        left: null,
        demand: null,
        due: null,
      },
    },
  },
  {
    question: '未払賃金立替払で定期賃金の対象の支払期日はいつから？機構への請求期限は？',
    expected: ['funditem', 'fundwhen'],
    fields: {
      funditem: {
        wageType: 'salary',
        left: null,
        demand: null,
        due: null,
      },
      fundwhen: {
        filing: null,
        trigger: null,
      },
    },
  },
]

export const workDialogueExamples: ConsultExample[] = [
  {
    question: '求人票の時給と面接の説明が違う。東京の最低賃金はいくら？休憩は何分必要？',
    expected: ['wage', 'break'],
    fields: {
      wage: {
        prefecture: null,
        day: null,
        hourly: null,
        applicability: null,
      },
      break: {
        work: null,
        rest: null,
        applicability: null,
      },
    },
  },
  {
    question: '社長が就業規則なんてないと言う。突然辞めたので最後の給料は払わないと言われた。',
    expected: ['regulations', 'finalpay'],
    fields: {
      regulations: {
        workers: null,
        applicability: null,
      },
      finalpay: {
        afterRequest: null,
        applicability: null,
      },
    },
  },
  {
    question: '毎日残業が続いて体調が悪い。上限は？最低何分の休憩が必要？',
    expected: ['overtime', 'workload', 'break'],
    fields: {
      overtime: {
        regime: null,
        window: null,
        extended: null,
      },
      workload: {
        span: null,
        combined: null,
        applicability: null,
      },
      break: {
        work: null,
        rest: null,
        applicability: null,
      },
    },
  },
  {
    question: '昼休みに電話当番を命じられ十分に休めない。週休2日制は必須ですか？',
    expected: ['break', 'dayoff'],
    fields: {
      break: {
        work: null,
        rest: null,
        applicability: null,
      },
      dayoff: {
        cycle: null,
        daysOff: null,
      },
    },
  },
  {
    question: '入社後に有給休暇を請求したら拒否。何日もらえる？年5日の取得義務は？',
    expected: ['leave', 'designation'],
    fields: {
      leave: {
        months: null,
        total: null,
        attended: null,
        minutes: null,
        period: null,
        days: null,
        applicability: null,
      },
      designation: {
        grant: null,
        credited: null,
        applicability: null,
      },
    },
  },
  {
    question: '何度も遅刻したので減給された。給料からは何が引かれるの？',
    expected: ['wagecut', 'paydeduct'],
    fields: {
      wagecut: {
        cutScope: null,
        avgDaily: null,
        grossPeriod: null,
        largestCut: null,
        allCuts: null,
      },
      paydeduct: {
        deductKind: null,
        deductBasis: null,
      },
    },
  },
  {
    question: '受注が減ったので当分は工場を休んでと言われた。残業の上限は？',
    expected: ['suspension', 'overtime'],
    fields: {
      suspension: {
        averagePay: null,
        paid: null,
        applicability: null,
      },
      overtime: {
        regime: null,
        window: null,
        extended: null,
      },
    },
  },
  {
    question: '能力不足で明日から出社不要と言われた。解雇の理由証明書は請求できる？',
    expected: ['notice', 'dismissproof'],
    fields: {
      notice: {
        notice: null,
        applicability: null,
      },
      dismissproof: {
        proofTiming: null,
        proofExit: null,
      },
    },
  },
  {
    question: '女性だから営業職に採用しないと言われた。正社員と同じ仕事をするパートにだけ手当が出ない。',
    expected: ['sexbias', 'equalpart'],
    fields: {
      sexbias: {
        jobPhase: 'hire',
        jobGround: null,
      },
      equalpart: {
        shortKind: null,
        sameDuties: null,
        sameRange: null,
      },
    },
  },
  {
    question: '正社員と同じ仕事でもパートの給料が低い。パートは年5日の年休取得義務の対象？',
    expected: ['equalpart', 'designation'],
    fields: {
      equalpart: {
        shortKind: null,
        sameDuties: null,
        sameRange: null,
      },
      designation: {
        grant: null,
        credited: null,
        applicability: null,
      },
    },
  },
  {
    question: '定年が60歳です。再雇用は義務ですか？有給休暇は何日もらえますか？',
    expected: ['retirement', 'leave'],
    fields: {
      retirement: {
        retirementAge: 60,
        applicability: null,
      },
      leave: {
        months: null,
        total: null,
        attended: null,
        minutes: null,
        period: null,
        days: null,
        applicability: null,
      },
    },
  },
  {
    question: '子どもの看護や家族の介護のための短期休暇は何日取れる？',
    expected: ['childcare', 'carebreak'],
    fields: {
      childcare: {
        childrenCount: null,
        childUsed: null,
        applicability: null,
      },
      carebreak: {
        familyCount: null,
        careUsed: null,
        applicability: null,
      },
    },
  },
  {
    question: '外回りの営業に残業代は出ない？深夜に仕事をしても時給が同じ。最低賃金は？',
    expected: ['premium', 'wage'],
    fields: {
      premium: {
        band: null,
        night: 'yes',
      },
      wage: {
        prefecture: null,
        day: null,
        hourly: null,
        applicability: null,
      },
    },
  },
  {
    question: '退職したら違約金を払う約束です。最後の給与を支払わないと言われました。',
    expected: ['workpenalty', 'finalpay'],
    fields: {
      workpenalty: {
        breach: null,
        damageTerm: null,
      },
      finalpay: {
        afterRequest: null,
        applicability: null,
      },
    },
  },
  {
    question: '業務中にケガをしました。労災の補償は？上司から無理な仕事を命じられ責められた。',
    expected: ['acccover', 'powercheck'],
    fields: {
      acccover: {
        workerCase: null,
        injuryCause: null,
      },
      powercheck: {
        powerRelation: null,
        powerRange: null,
        powerImpact: null,
      },
    },
  },
  {
    question: '給与年収5000万円のそれぞれの税金は？給料には固定残業代も入っています。深夜割増は何%？',
    expected: ['salary', 'premium'],
    fields: {
      premium: {
        band: null,
        night: 'yes',
      },
    },
    gross: 50000000,
  },
  {
    question: '閉店でもう来なくていいと店長に言われた。退職したら最後の給料を支払わないそうです。',
    expected: ['notice', 'finalpay'],
    fields: {
      notice: {
        notice: null,
        applicability: null,
      },
      finalpay: {
        afterRequest: null,
        applicability: null,
      },
    },
  },
  {
    question: '労働組合でストライキを検討中。投票の条件は？残業の上限も知りたい。',
    expected: ['strikevote', 'overtime'],
    fields: {
      strikevote: {
        voteMethod: null,
        voteMembers: null,
        voteYes: null,
      },
      overtime: {
        regime: null,
        window: null,
        extended: null,
      },
    },
  },
  {
    question: '妊娠して産前休暇を断られた。有給休暇は年に何日もらえる？',
    expected: ['prenatal', 'leave'],
    fields: {
      prenatal: {
        pregnancy: null,
      },
      leave: {
        months: null,
        total: null,
        attended: null,
        minutes: null,
        period: null,
        days: null,
        applicability: null,
      },
    },
  },
  {
    question: '週休二日制は必要？休日に出勤したのに手当がついていない。',
    expected: ['dayoff', 'premium'],
    fields: {
      dayoff: {
        cycle: null,
        daysOff: null,
      },
      premium: {
        band: null,
        night: null,
      },
    },
  },
]

export const averageExamples: ConsultExample[] = [
  {
    question: '休業初日は2026年6月29日で毎月20日締め。平均賃金の算定期間と最低保障額、休業手当はいくら？',
    expected: ['avgspan', 'avgwage', 'offamount'],
    fields: {
      avgspan: {
        event: '2026-06-29',
        closing: 'fixed',
        cutDay: 20,
        history: null,
      },
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
      offamount: {
        offScope: null,
        offDays: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
  },
  {
    question: '平均賃金と休業手当を計算したい。',
    expected: ['avgwage', 'offamount'],
    fields: {
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
      offamount: {
        offScope: null,
        offDays: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
  },
  {
    question: '平均賃金と解雇予告手当はいくら？11日前に通告された。',
    expected: ['avgwage', 'fireamount'],
    fields: {
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
      fireamount: {
        applicability: null,
        notice: 11,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
  },
  {
    question: '平均賃金と休業手当、解雇予告手当を計算したい',
    expected: ['avgwage', 'offamount', 'fireamount'],
    fields: {
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
      offamount: {
        offScope: null,
        offDays: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
      fireamount: {
        applicability: null,
        notice: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
  },
  {
    question: '平均賃金の起算日はいつ？毎月の通勤手当は平均賃金に含める？',
    expected: ['avgspan', 'wageitem'],
    fields: {
      avgspan: {
        event: null,
        closing: null,
        cutDay: null,
        history: null,
      },
      wageitem: {
        item: 'commute',
      },
    },
  },
  {
    question: '試用期間を平均賃金から除く？解雇予告手当の計算も知りたい',
    expected: ['wageitem', 'fireamount'],
    fields: {
      wageitem: {
        item: 'trial',
      },
      fireamount: {
        applicability: null,
        notice: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
  },
  {
    question: '休業手当と解雇予告手当はそれぞれいくら？',
    expected: ['offamount', 'fireamount'],
    fields: {
      offamount: {
        offScope: null,
        offDays: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
      fireamount: {
        applicability: null,
        notice: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
  },
  {
    question:
      '解雇予告手当はいくら？11日前に通告された。平均賃金は9959円11銭です。退職時の給料の支払期限は？',
    expected: ['fireamount', 'finalpay'],
    fields: {
      fireamount: {
        applicability: null,
        notice: 11,
        payKind: 'fraction',
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: 9959,
        dailySen: 11,
      },
      finalpay: {
        afterRequest: null,
        applicability: null,
      },
    },
  },
  {
    question: '家族の出産費用で働いた分だけ給料日前に請求できる？毎月の通勤手当を平均賃金に含める？',
    expected: ['advancepay', 'wageitem'],
    fields: {
      advancepay: {
        wages: 'earned',
        purpose: 'birth',
        person: null,
        returnDays: null,
      },
      wageitem: {
        item: 'commute',
      },
    },
  },
  {
    question: 'やむを得ず7日間帰郷する。賃金の非常時払いと退職時の賃金の支払期限は？',
    expected: ['advancepay', 'finalpay'],
    fields: {
      advancepay: {
        wages: null,
        purpose: 'return',
        person: null,
        returnDays: 7,
      },
      finalpay: {
        afterRequest: null,
        applicability: null,
      },
    },
  },
  {
    question: '半年ごとの賞与を平均賃金に含める？平均賃金の算定期間も教えて',
    expected: ['wageitem', 'avgspan'],
    fields: {
      wageitem: {
        item: 'bonus',
      },
      avgspan: {
        event: null,
        closing: null,
        cutDay: null,
        history: null,
      },
    },
  },
  {
    question: '平均賃金の算定期間は？ 育児休業は平均賃金に含める？',
    expected: ['avgspan', 'wageitem'],
    fields: {
      avgspan: {
        event: null,
        closing: null,
        cutDay: null,
        history: null,
      },
      wageitem: {
        item: 'care',
      },
    },
  },
  {
    question: '休業手当はいくら？半日だけ休業した。平均賃金の計算も頼みます',
    expected: ['offamount', 'avgwage'],
    fields: {
      offamount: {
        offScope: 'partial',
        offDays: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
    },
  },
  {
    question: '時給制の平均賃金はいくら？ボーナスを平均賃金に含める？',
    expected: ['avgwage', 'wageitem'],
    fields: {
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
      wageitem: {
        item: null,
      },
    },
  },
  {
    question: 'これから働く分だけ給与を前借りできますか。平均賃金の計算方法も教えて。',
    expected: ['advancepay', 'avgwage'],
    fields: {
      advancepay: {
        wages: 'future',
        purpose: null,
        person: null,
        returnDays: null,
      },
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
    },
  },
  {
    question: '平均賃金の計算方法と、解雇予告手当はいくらになるかが知りたい',
    expected: ['avgwage', 'fireamount'],
    fields: {
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
      fireamount: {
        applicability: null,
        notice: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
  },
  {
    question: '給与年収5000万円のそれぞれの税金と、休業手当と解雇予告手当はいくら？',
    expected: ['salary', 'offamount', 'fireamount'],
    fields: {
      offamount: {
        offScope: null,
        offDays: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
      fireamount: {
        applicability: null,
        notice: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '退職前の病気で給料日前に賃金をもらえますか？退職時の賃金の期限も教えて',
    expected: ['advancepay', 'finalpay'],
    fields: {
      advancepay: {
        wages: null,
        purpose: 'illness',
        person: null,
        returnDays: null,
      },
      finalpay: {
        afterRequest: null,
        applicability: null,
      },
    },
  },
  {
    question: '解雇予告手当の計算と休業手当の計算を比べたい',
    expected: ['fireamount', 'offamount'],
    fields: {
      fireamount: {
        applicability: null,
        notice: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
      offamount: {
        offScope: null,
        offDays: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
  },
  {
    question: '平均賃金と休業手当の計算、どちらも知りたい',
    expected: ['avgwage', 'offamount'],
    fields: {
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
      offamount: {
        offScope: null,
        offDays: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
    },
  },
  {
    question: '休業初日は2026年1月6日で毎月25日締め。平均賃金の算定期間と最低保障額を知りたい。',
    expected: ['avgspan', 'avgwage'],
    fields: {
      avgspan: {
        event: '2026-01-06',
        closing: 'fixed',
        cutDay: 25,
        history: null,
      },
      avgwage: {
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
      },
    },
  },
  {
    question: '会社都合で休業したら休業手当はいくら？賃金の非常時払いも教えて',
    expected: ['offamount', 'advancepay'],
    fields: {
      offamount: {
        offScope: null,
        offDays: null,
        payKind: null,
        check: null,
        spanDays: null,
        fixedPay: null,
        earnedPay: null,
        workDays: null,
        dailyYen: null,
        dailySen: null,
      },
      advancepay: {
        wages: null,
        purpose: null,
        person: null,
        returnDays: null,
      },
    },
  },
]

export const digitalExamples: ConsultExample[] = [
  {
    question: '免許の経由申請で2枚からマイナ免許証だけにできますか？運転中の免許証の携帯義務も知りたい。',
    expected: ['renewaway', 'liccarry'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: 'retainMy',
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '運転免許の経由申請で2枚から従来の免許証だけにすることは可能？運転時に免許証はどれを携帯する？',
    expected: ['renewaway', 'liccarry'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: 'retainPaper',
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '免許の経由申請で1枚から2枚持ちにしたい。運転時は免許証を2枚とも持ち歩く必要がありますか？',
    expected: ['renewaway', 'liccarry'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: 'addCard',
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '運転免許の経由申請で持ち方を変更できますか？更新時講習の所要時間も聞きたい。',
    expected: ['renewaway', 'lessontime'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
      lessontime: {
        group: null,
      },
    },
  },
  {
    question: '免許の経由申請の条件は？運転中に警察官に免許証の提示を求められた場合の義務は？',
    expected: ['renewaway', 'licshow'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
      licshow: {
        vehicle: null,
        demand: null,
        need: null,
      },
    },
  },
  {
    question: '運転免許の経由申請は可能ですか。オンライン講習の対象者と受講時間は？',
    expected: ['renewaway', 'lessonready', 'lessontime'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
      lessonready: {
        group: null,
        timing: null,
        record: null,
        login: null,
      },
      lessontime: {
        group: null,
      },
    },
  },
  {
    question: '運転免許の経由申請の対象者と、免許更新後の有効期間は？',
    expected: ['renewaway', 'renewterm'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
      renewterm: {
        category: null,
        renewal: null,
        renewAge: null,
      },
    },
  },
  {
    question: '免許証とマイナ免許証は同時に更新する必要がありますか？車を運転中は両方の携帯が必要ですか？',
    expected: ['renewpair', 'liccarry'],
    fields: {
      renewpair: {
        requested: null,
        timing: null,
      },
      liccarry: {
        vehicle: 'auto',
        carried: null,
      },
    },
  },
  {
    question:
      '免許の住所変更ワンストップで住所だけに同意。改姓したとき警察への届出は必要？運転中の免許証の携帯義務は？',
    expected: ['licaddress', 'liccarry'],
    fields: {
      licaddress: {
        change: 'name',
        form: null,
        link: 'none',
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '免許の本籍のオンライン変更は毎回必要？車を運転中に免許証の携帯は必要？',
    expected: ['licaddress', 'liccarry'],
    fields: {
      licaddress: {
        change: 'domicile',
        form: null,
        link: null,
      },
      liccarry: {
        vehicle: 'auto',
        carried: null,
      },
    },
  },
  {
    question:
      'マイナ免許証をスマホに保存した画像だけで自動車を運転できますか。警察官に免許証を見せてと言われたときの提示義務は？',
    expected: ['liccarry', 'licshow'],
    fields: {
      liccarry: {
        vehicle: 'auto',
        carried: 'image',
      },
      licshow: {
        vehicle: 'auto',
        demand: null,
        need: null,
      },
    },
  },
  {
    question:
      '免許の経由申請で紛失後に再交付されたマイナンバーカードに免許情報を記録したい。運転時の携帯義務は？',
    expected: ['renewaway', 'liccarry'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: 'relink',
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '車で道路のガードレールを壊してしまいました。どうしたらいい？',
    expected: ['crashaid', 'crashreport'],
    fields: {
      crashaid: {
        rider: null,
        setting: null,
        victim: null,
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
  {
    question: '車を道路標識にぶつけました。けが人なしの物損事故です。警察に報告しますか？',
    expected: ['crashaid', 'crashreport'],
    fields: {
      crashaid: {
        rider: null,
        setting: null,
        victim: 'property',
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
  {
    question: '自転車でカーブミラーを破損してしまった。何をすればいい？',
    expected: ['crashaid', 'crashreport'],
    fields: {
      crashaid: {
        rider: null,
        setting: null,
        victim: null,
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
  {
    question: '運転中に信号柱にぶつかってしまいました。人にけががあるか分かりません。まずどうする？',
    expected: ['crashaid', 'crashreport'],
    fields: {
      crashaid: {
        rider: null,
        setting: null,
        victim: null,
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
]

export const lectureExamples: ConsultExample[] = [
  {
    question: '東京で免許更新です。オンラインで受けられる？いくらで何分？',
    expected: ['lessonready', 'lessonfee', 'lessontime'],
    fields: {
      lessonready: {
        group: null,
        timing: null,
        record: null,
        login: null,
      },
      lessonfee: {
        place: 'tokyo',
        group: null,
        method: null,
        holding: null,
      },
      lessontime: {
        group: null,
      },
    },
  },
  {
    question: '免許更新のオンライン講習の対象者と講習時間と手数料を知りたい',
    expected: ['lessonready', 'lessontime', 'lessonfee'],
    fields: {
      lessonready: {
        group: null,
        timing: null,
        record: null,
        login: null,
      },
      lessontime: {
        group: null,
      },
      lessonfee: {
        place: null,
        group: null,
        method: null,
        holding: null,
      },
    },
  },
  {
    question: '東京で免許更新。一般運転者講習は何分？更新後も2枚持ちで会場とオンラインの料金を比較したい。',
    expected: ['lessontime', 'lessonfee'],
    fields: {
      lessontime: {
        group: 'regular',
      },
      lessonfee: {
        place: 'tokyo',
        group: 'regular',
        method: 'compare',
        holding: 'both',
      },
    },
  },
  {
    question: '東京で免許更新。優良運転者講習で講習料だけを比較。講習時間は？',
    expected: ['lessonfee', 'lessontime'],
    fields: {
      lessonfee: {
        place: 'tokyo',
        group: 'good',
        method: 'compare',
        holding: 'only',
      },
      lessontime: {
        group: 'good',
      },
    },
  },
  {
    question: '免許更新で初回更新者講習はオンラインで受けられますか？講習は何分？',
    expected: ['lessonready', 'lessontime'],
    fields: {
      lessonready: {
        group: 'first',
        timing: null,
        record: null,
        login: null,
      },
      lessontime: {
        group: 'first',
      },
    },
  },
  {
    question: '東京で免許更新。違反運転者講習の料金と講習時間を知りたい。',
    expected: ['lessonfee', 'lessontime'],
    fields: {
      lessonfee: {
        place: 'tokyo',
        group: 'violation',
        method: null,
        holding: null,
      },
      lessontime: {
        group: 'violation',
      },
    },
  },
  {
    question: '東京での免許更新で手数料はいくら？今回初めて一体化します。更新講習をネットで受ける条件は？',
    expected: ['lessonfee', 'lessonready'],
    fields: {
      lessonfee: {
        place: 'tokyo',
        group: null,
        method: null,
        holding: null,
      },
      lessonready: {
        group: null,
        timing: null,
        record: 'paper',
        login: null,
      },
    },
  },
  {
    question: '東京で運転免許の更新はいつから？料金と講習時間も。',
    expected: ['renewwindow', 'lessonfee', 'lessontime'],
    fields: {
      renewwindow: {
        channel: null,
        anniversary: null,
      },
      lessonfee: {
        place: 'tokyo',
        group: null,
        method: null,
        holding: null,
      },
      lessontime: {
        group: null,
      },
    },
  },
  {
    question: '運転免許の更新時に高齢者講習が必要？受講した場合、通常の更新時講習は免除？',
    expected: ['renewsenior', 'lessonskip'],
    fields: {
      renewsenior: {
        deadlineAge: null,
        equivalent: null,
      },
      lessonskip: {
        prior: null,
        seniorTerm: null,
        applicantTerm: null,
      },
    },
  },
  {
    question: '免許の更新時講習は何分ですか？認定教育で受講を免除される条件も。',
    expected: ['lessontime', 'lessonskip'],
    fields: {
      lessontime: {
        group: null,
      },
      lessonskip: {
        prior: null,
        seniorTerm: null,
        applicantTerm: null,
      },
    },
  },
  {
    question:
      '免許更新のオンライン講習を受けた後、他県へ転居しました。講習の受け直しと免許証の住所変更届は必要？',
    expected: ['lessonafter', 'licaddress'],
    fields: {
      lessonafter: {
        progress: null,
        moved: null,
      },
      licaddress: {
        change: 'address',
        form: null,
        link: null,
      },
    },
  },
  {
    question: '運転免許のオンライン講習を中断した。後日再開できる？講習は何分ですか？',
    expected: ['lessonafter', 'lessontime'],
    fields: {
      lessonafter: {
        progress: 'paused',
        moved: null,
      },
      lessontime: {
        group: null,
      },
    },
  },
  {
    question: '免許のオンライン講習の受講結果が出ない場合は？東京での免許の更新手数料はいくら？',
    expected: ['lessonafter', 'lessonfee'],
    fields: {
      lessonafter: {
        progress: null,
        moved: null,
      },
      lessonfee: {
        place: 'tokyo',
        group: null,
        method: null,
        holding: null,
      },
    },
  },
  {
    question: '運転免許の更新講習は何分？オンラインで受ける条件と講習費用も知りたい。',
    expected: ['lessontime', 'lessonready', 'lessonfee'],
    fields: {
      lessontime: {
        group: null,
      },
      lessonready: {
        group: null,
        timing: null,
        record: null,
        login: null,
      },
      lessonfee: {
        place: null,
        group: null,
        method: null,
        holding: null,
      },
    },
  },
  {
    question: '免許のオンライン講習の対象者は？更新にかかる費用も知りたい。',
    expected: ['lessonready', 'lessonfee'],
    fields: {
      lessonready: {
        group: null,
        timing: null,
        record: null,
        login: null,
      },
      lessonfee: {
        place: null,
        group: null,
        method: null,
        holding: null,
      },
    },
  },
  {
    question: '運転免許の更新期間を過ぎたら運転できる？オンライン講習で受講できる条件も確認したい。',
    expected: ['renewexpire', 'lessonready'],
    fields: {
      renewexpire: {
        held: null,
        completed: null,
      },
      lessonready: {
        group: null,
        timing: null,
        record: null,
        login: null,
      },
    },
  },
  {
    question: '免許のオンライン講習は途中で再開できますか。会場の講習手数料はいくらですか。',
    expected: ['lessonafter', 'lessonfee'],
    fields: {
      lessonafter: {
        progress: null,
        moved: null,
      },
      lessonfee: {
        place: null,
        group: null,
        method: null,
        holding: null,
      },
    },
  },
  {
    question: '更新時講習を省略できる受講歴を知りたい。免許の更新費用も知りたい。',
    expected: ['lessonskip', 'lessonfee'],
    fields: {
      lessonskip: {
        prior: null,
        seniorTerm: null,
        applicantTerm: null,
      },
      lessonfee: {
        place: null,
        group: null,
        method: null,
        holding: null,
      },
    },
  },
  {
    question: '免許の更新時講習をオンラインで受けられる条件は？講習料金も教えて。',
    expected: ['lessonready', 'lessonfee'],
    fields: {
      lessonready: {
        group: null,
        timing: null,
        record: null,
        login: null,
      },
      lessonfee: {
        place: null,
        group: null,
        method: null,
        holding: null,
      },
    },
  },
  {
    question: '署名用だけ期限切れ。運転免許のオンライン講習の受講条件は？何分かかる？',
    expected: ['lessonready', 'lessontime'],
    fields: {
      lessonready: {
        group: null,
        timing: null,
        record: null,
        login: null,
      },
      lessontime: {
        group: null,
      },
    },
  },
]

export const licenceExamples: ConsultExample[] = [
  {
    question: '普通車を運転。免許証の携帯義務はスマホの写真だけで満たせる？警察に提示を求められたら？',
    expected: ['liccarry', 'licshow'],
    fields: {
      liccarry: {
        vehicle: 'auto',
        carried: null,
      },
      licshow: {
        vehicle: 'auto',
        demand: null,
        need: null,
      },
    },
  },
  {
    question: '自転車で免許証の携帯は必要？警察官に免許証を見せる義務もありますか？',
    expected: ['liccarry', 'licshow'],
    fields: {
      liccarry: {
        vehicle: 'bicycle',
        carried: null,
      },
      licshow: {
        vehicle: 'bicycle',
        demand: null,
        need: null,
      },
    },
  },
  {
    question: '検問での免許証の提示と、2枚持ちの免許証の携帯義務を教えて。',
    expected: ['licshow', 'liccarry'],
    fields: {
      licshow: {
        vehicle: null,
        demand: null,
        need: null,
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '免許証を家に忘れました。車を運転できますか。警察から免許証を提示してと言われたら？',
    expected: ['liccarry', 'licshow'],
    fields: {
      liccarry: {
        vehicle: 'auto',
        carried: 'none',
      },
      licshow: {
        vehicle: 'auto',
        demand: null,
        need: null,
      },
    },
  },
  {
    question: '従来の免許証が破損しました。再交付できる？マイナ免許証だけ持ち歩けばいい？',
    expected: ['licreissue', 'liccarry'],
    fields: {
      licreissue: {
        form: null,
        reason: 'damage',
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '免許証を紛失しました。再交付できるかと、免許不携帯で運転してもいいか教えて。',
    expected: ['licreissue', 'liccarry'],
    fields: {
      licreissue: {
        form: null,
        reason: 'lost',
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: 'マイナ免許証のみを紛失したときの再交付と、運転時の免許証の携帯について聞きたい。',
    expected: ['licreissue', 'liccarry'],
    fields: {
      licreissue: {
        form: 'my',
        reason: null,
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '引っ越したら免許証の住所変更は必要？写真を変えたいので再交付を申請できる？',
    expected: ['licaddress', 'licreissue'],
    fields: {
      licaddress: {
        change: 'address',
        form: null,
        link: null,
      },
      licreissue: {
        form: null,
        reason: 'photo',
      },
    },
  },
  {
    question: '2枚持ちで改姓。免許の氏名変更の届出と、免許証を運転中に携帯する義務を教えて。',
    expected: ['licaddress', 'liccarry'],
    fields: {
      licaddress: {
        change: 'name',
        form: 'both',
        link: null,
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: 'マイナ免許証だけです。住所変更の届出と運転時の免許証の携帯はどうする？',
    expected: ['licaddress', 'liccarry'],
    fields: {
      licaddress: {
        change: 'address',
        form: 'my',
        link: null,
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '本籍を変更しました。マイナ免許証の変更届は必要？警察官に免許証を見せる義務は？',
    expected: ['licaddress', 'licshow'],
    fields: {
      licaddress: {
        change: 'domicile',
        form: null,
        link: null,
      },
      licshow: {
        vehicle: null,
        demand: null,
        need: null,
      },
    },
  },
  {
    question: '免許証の再交付後、元の免許証が見つかりました。旧証の返納と免許証の携帯はどうする？',
    expected: ['licfound', 'liccarry'],
    fields: {
      licfound: {
        situation: 'replaced',
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '運転免許の自主返納の条件と、運転経歴証明書の申請条件を確認したい。',
    expected: ['licquit', 'licproof'],
    fields: {
      licquit: {
        state: null,
        bar: null,
      },
      licproof: {
        endType: null,
        span: null,
        current: null,
        bar: null,
      },
    },
  },
  {
    question: '運転経歴証明書がほしい。今の運転免許を自主返納できるかも確認したい。',
    expected: ['licproof', 'licquit'],
    fields: {
      licproof: {
        endType: null,
        span: null,
        current: null,
        bar: null,
      },
      licquit: {
        state: null,
        bar: null,
      },
    },
  },
  {
    question: '現在免停中です。運転免許を自主返納できる？マイナ免許証の記録の抹消は？',
    expected: ['licquit', 'licerasure'],
    fields: {
      licquit: {
        state: 'suspension',
        bar: null,
      },
      licerasure: {
        event: null,
        kept: null,
      },
    },
  },
  {
    question: '普通免許を一部返納して原付だけ残せる？運転経歴証明書も申請できる？',
    expected: ['licpartial', 'licproof'],
    fields: {
      licpartial: {
        former: 'ordinary',
        ask: 'moped',
      },
      licproof: {
        endType: null,
        span: null,
        current: null,
        bar: null,
      },
    },
  },
  {
    question: '大型免許の一部取消しで普通免許だけ残せるか、運転免許の全部返納もできるか知りたい。',
    expected: ['licpartial', 'licquit'],
    fields: {
      licpartial: {
        former: 'large',
        ask: 'ordinary',
      },
      licquit: {
        state: null,
        bar: null,
      },
    },
  },
  {
    question: '運転免許の一部取消しの条件は？マイナ経歴証明書も取得できる？',
    expected: ['licpartial', 'licproof'],
    fields: {
      licpartial: {
        former: null,
        ask: null,
      },
      licproof: {
        endType: null,
        span: null,
        current: null,
        bar: null,
      },
    },
  },
  {
    question: '免許が失効しました。古い免許証を返す義務とマイナ免許証の免許情報を消す義務の両方を知りたい。',
    expected: ['licfound', 'licerasure'],
    fields: {
      licfound: {
        situation: 'lapsed',
      },
      licerasure: {
        event: 'expired',
        kept: null,
      },
    },
  },
  {
    question: '免許が失効して3か月です。運転できるか、再取得の試験免除を受けられるか知りたい。',
    expected: ['renewexpire', 'licagain'],
    fields: {
      renewexpire: {
        held: null,
        completed: null,
      },
      licagain: {
        gap: 'short',
        cause: null,
        bar: null,
        training: null,
      },
    },
  },
  {
    question: '普通免許の失効から8か月です。更新を忘れただけです。再取得と仮免許の試験はそれぞれ免除される？',
    expected: ['licagain', 'lictemp'],
    fields: {
      licagain: {
        gap: 'middle',
        cause: 'absent',
        bar: null,
        training: null,
      },
      lictemp: {
        gap: 'middle',
        class: 'regular',
        bar: null,
      },
    },
  },
  {
    question: '準中型免許の失効から1年です。仮免許の免除と本免許の再取得を知りたい。',
    expected: ['lictemp', 'licagain'],
    fields: {
      lictemp: {
        gap: 'middle',
        class: 'semi',
        bar: null,
      },
      licagain: {
        gap: 'middle',
        cause: null,
        bar: null,
        training: null,
      },
    },
  },
  {
    question: '入院中に免許が失効して2年です。本免許の試験免除と仮免許の試験免除の条件は？',
    expected: ['licagain', 'lictemp'],
    fields: {
      licagain: {
        gap: 'long',
        cause: null,
        bar: null,
        training: null,
      },
      lictemp: {
        gap: 'later',
        class: null,
        bar: null,
      },
    },
  },
  {
    question: '免許の失効から4か月。再取得時の試験免除の条件と仮免許の免除について教えて。',
    expected: ['licagain', 'lictemp'],
    fields: {
      licagain: {
        gap: 'short',
        cause: null,
        bar: null,
        training: null,
      },
      lictemp: {
        gap: 'short',
        class: null,
        bar: null,
      },
    },
  },
  {
    question:
      '運転免許の失効から4年です。免許の再取得での試験免除は？運転経歴証明書を申請する条件も知りたい。',
    expected: ['licagain', 'licproof'],
    fields: {
      licagain: {
        gap: 'old',
        cause: null,
        bar: null,
        training: null,
      },
      licproof: {
        endType: 'expired',
        span: 'inside',
        current: null,
        bar: null,
      },
    },
  },
  {
    question: 'マイナ免許証と従来の免許証は同時に更新する必要がある？2枚持ちのときの携帯義務も教えて。',
    expected: ['renewpair', 'liccarry'],
    fields: {
      renewpair: {
        requested: null,
        timing: null,
      },
      liccarry: {
        vehicle: null,
        carried: null,
      },
    },
  },
  {
    question: '中型免許が失効して10か月。再取得の免除の条件は？仮免許も試験免除はある？',
    expected: ['licagain', 'lictemp'],
    fields: {
      licagain: {
        gap: 'middle',
        cause: null,
        bar: null,
        training: null,
      },
      lictemp: {
        gap: 'middle',
        class: 'mid',
        bar: null,
      },
    },
  },
  {
    question:
      '免許の自主返納の条件、普通免許の一部取消しで原付だけ残せるか、運転経歴証明書は申請できるか教えて。',
    expected: ['licquit', 'licpartial', 'licproof'],
    fields: {
      licquit: {
        state: null,
        bar: null,
      },
      licpartial: {
        former: 'ordinary',
        ask: 'moped',
      },
      licproof: {
        endType: null,
        span: null,
        current: null,
        bar: null,
      },
    },
  },
]

export const renewalExamples: ConsultExample[] = [
  {
    question: '運転免許の満了日に75歳です。高齢者講習、認知機能検査、運転技能検査はそれぞれ必要ですか？',
    expected: ['renewsenior', 'renewmind', 'renewskill'],
    fields: {
      renewsenior: {
        deadlineAge: 'elder',
        equivalent: null,
      },
      renewmind: {
        deadlineAge: 'elder',
        exempt: null,
      },
      renewskill: {
        deadlineAge: 'elder',
        vehicleClass: null,
        trigger: null,
      },
    },
  },
  {
    question: '免許更新の有効期限当日に74歳。認知検査と運転技能検査、高齢者講習の条件を教えて。',
    expected: ['renewmind', 'renewskill', 'renewsenior'],
    fields: {
      renewmind: {
        deadlineAge: 'senior',
        exempt: null,
      },
      renewskill: {
        deadlineAge: 'senior',
        vehicleClass: null,
        trigger: null,
      },
      renewsenior: {
        deadlineAge: 'senior',
        equivalent: null,
      },
    },
  },
  {
    question: '運転免許の更新期間の満了日に69歳です。高齢者講習と認知機能検査の両方を受ける必要はある？',
    expected: ['renewsenior', 'renewmind'],
    fields: {
      renewsenior: {
        deadlineAge: 'young',
        equivalent: null,
      },
      renewmind: {
        deadlineAge: 'young',
        exempt: null,
      },
    },
  },
  {
    question:
      '運転免許は通常の更新です。今回の誕生日で70歳。更新通知には優良と記載。更新後は何年有効で高齢者講習は必要？',
    expected: ['renewterm', 'renewsenior'],
    fields: {
      renewterm: {
        category: 'excellent',
        renewal: 'usual',
        renewAge: 'through70',
      },
      renewsenior: {
        deadlineAge: null,
        equivalent: null,
      },
    },
  },
  {
    question:
      '普通免許の更新通知は一般です。今回の誕生日で71歳になります。通常更新です。有効年数と高齢者講習が必要かを知りたい。',
    expected: ['renewterm', 'renewsenior'],
    fields: {
      renewterm: {
        category: 'ordinary',
        renewal: 'usual',
        renewAge: 'at71',
      },
      renewsenior: {
        deadlineAge: null,
        equivalent: null,
      },
    },
  },
  {
    question: '更新の年の誕生日に72歳です。運転免許の更新後の有効年数と、認知機能検査は対象か教えて。',
    expected: ['renewterm', 'renewmind'],
    fields: {
      renewterm: {
        category: null,
        renewal: null,
        renewAge: 'over71',
      },
      renewmind: {
        deadlineAge: null,
        exempt: null,
      },
    },
  },
  {
    question: '今回の更新通知は初回です。免許の更新後は何年有効？他県で更新できますか？',
    expected: ['renewterm', 'renewaway'],
    fields: {
      renewterm: {
        category: 'other',
        renewal: null,
        renewAge: null,
      },
      renewaway: {
        notice: 'other',
        limit: null,
        operation: null,
      },
    },
  },
  {
    question: '免許の更新通知に一般と記載。経由申請での更新は可能？更新できる期間はいつからいつまで？',
    expected: ['renewaway', 'renewwindow'],
    fields: {
      renewaway: {
        notice: 'ordinary',
        limit: null,
        operation: null,
      },
      renewwindow: {
        channel: null,
        anniversary: null,
      },
    },
  },
  {
    question: 'マイナ免許証で他県を経由して免許更新できる？今回の誕生日は2026年3月3日。更新期間はいつまで？',
    expected: ['renewaway', 'renewwindow'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
      renewwindow: {
        channel: null,
        anniversary: '2026-03-03',
      },
    },
  },
  {
    question: '従来の免許証を県外で更新したい。更新期限は？今回の誕生日は令和8年11月29日。',
    expected: ['renewaway', 'renewwindow'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
      renewwindow: {
        channel: null,
        anniversary: '2026-11-29',
      },
    },
  },
  {
    question: '運転免許を住所地で更新します。今回の誕生日は2026-11-29。更新期間と更新後の有効年数を教えて。',
    expected: ['renewwindow', 'renewterm'],
    fields: {
      renewwindow: {
        channel: 'local',
        anniversary: '2026-11-29',
      },
      renewterm: {
        category: null,
        renewal: null,
        renewAge: null,
      },
    },
  },
  {
    question: '免許の更新期間と更新後の有効年数は？今回の誕生日は2026年3月31日。',
    expected: ['renewwindow', 'renewterm'],
    fields: {
      renewwindow: {
        channel: null,
        anniversary: '2026-03-31',
      },
      renewterm: {
        category: null,
        renewal: null,
        renewAge: null,
      },
    },
  },
  {
    question: '運転免許の更新。今回の誕生日は2026年2月28日。更新はいつから？高齢者講習の対象年齢は？',
    expected: ['renewwindow', 'renewsenior'],
    fields: {
      renewwindow: {
        channel: null,
        anniversary: '2026-02-28',
      },
      renewsenior: {
        deadlineAge: null,
        equivalent: null,
      },
    },
  },
  {
    question: '今は74歳です。免許更新で運転技能検査と認知機能検査は必要ですか。',
    expected: ['renewskill', 'renewmind'],
    fields: {
      renewskill: {
        deadlineAge: null,
        vehicleClass: null,
        trigger: null,
      },
      renewmind: {
        deadlineAge: null,
        exempt: null,
      },
    },
  },
  {
    question: '二輪免許だけの人が更新する時、認知機能検査と技能検査はどうなりますか。',
    expected: ['renewmind', 'renewskill'],
    fields: {
      renewmind: {
        deadlineAge: null,
        exempt: null,
      },
      renewskill: {
        deadlineAge: null,
        vehicleClass: null,
        trigger: null,
      },
    },
  },
  {
    question: '運転免許の更新のため高齢者講習の例外を確認中です。認知機能検査の免除は？',
    expected: ['renewsenior', 'renewmind'],
    fields: {
      renewsenior: {
        deadlineAge: null,
        equivalent: null,
      },
      renewmind: {
        deadlineAge: null,
        exempt: null,
      },
    },
  },
  {
    question: '免許証の2枚持ちです。両方更新するとき同時申請が必要？他県で更新できるかも確認したい。',
    expected: ['renewpair', 'renewaway'],
    fields: {
      renewpair: {
        requested: null,
        timing: null,
      },
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
    },
  },
  {
    question: 'マイナ免許証と従来の免許証を別々に更新できる？更新期間も知りたい。',
    expected: ['renewpair', 'renewwindow'],
    fields: {
      renewpair: {
        requested: null,
        timing: null,
      },
      renewwindow: {
        channel: null,
        anniversary: null,
      },
    },
  },
  {
    question: '海外赴任で免許更新を前倒しできますか？経由申請による免許更新の条件も知りたい。',
    expected: ['renewearly', 'renewaway'],
    fields: {
      renewearly: {
        reason: 'abroad',
        difficult: null,
      },
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
    },
  },
  {
    question: '入院予定で免許の期間前更新はできますか。高齢者講習も必要ですか？',
    expected: ['renewearly', 'renewsenior'],
    fields: {
      renewearly: {
        reason: null,
        difficult: null,
      },
      renewsenior: {
        deadlineAge: null,
        equivalent: null,
      },
    },
  },
  {
    question: '他県で免許を更新できる？2枚持ちで両方更新するなら同時申請ですか。更新はいつまで？',
    expected: ['renewaway', 'renewpair', 'renewwindow'],
    fields: {
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
      renewpair: {
        requested: null,
        timing: null,
      },
      renewwindow: {
        channel: null,
        anniversary: null,
      },
    },
  },
  {
    question: '運転免許の通常の更新期間はいつですか？積雪が心配で期間前更新も検討しています。',
    expected: ['renewwindow', 'renewearly'],
    fields: {
      renewwindow: {
        channel: null,
        anniversary: null,
      },
      renewearly: {
        reason: null,
        difficult: null,
      },
    },
  },
  {
    question:
      '運転免許の満了日に78歳です。高齢者講習と認知機能検査と運転技能検査が必要ですか？更新後は何年有効？',
    expected: ['renewsenior', 'renewmind', 'renewskill', 'renewterm'],
    fields: {
      renewsenior: {
        deadlineAge: 'elder',
        equivalent: null,
      },
      renewmind: {
        deadlineAge: 'elder',
        exempt: null,
      },
      renewskill: {
        deadlineAge: 'elder',
        vehicleClass: null,
        trigger: null,
      },
      renewterm: {
        category: null,
        renewal: null,
        renewAge: null,
      },
    },
  },
  {
    question: '今はゴールド免許です。更新後の有効年数と県外での経由更新ができるかを教えて。',
    expected: ['renewterm', 'renewaway'],
    fields: {
      renewterm: {
        category: null,
        renewal: null,
        renewAge: null,
      },
      renewaway: {
        notice: null,
        limit: null,
        operation: null,
      },
    },
  },
]

export const incidentExamples: ConsultExample[] = [
  {
    question: '自転車を避けた人が転んだ場合は非接触事故ですか。救護義務と警察への報告先も知りたい。',
    expected: ['crashcase', 'crashaid', 'crashreport'],
    fields: {
      crashcase: {
        traffic: null,
        loss: null,
        cause: null,
      },
      crashaid: {
        rider: null,
        setting: null,
        victim: null,
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
  {
    question: '車で塀をこすった物損だけでも交通事故に当たる？停止義務と報告義務は？',
    expected: ['crashcase', 'crashaid', 'crashreport'],
    fields: {
      crashcase: {
        traffic: null,
        loss: null,
        cause: null,
      },
      crashaid: {
        rider: null,
        setting: null,
        victim: null,
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
  {
    question: 'バイクの非接触事故で相手が転倒。事故扱いの基準と報告事項を教えて。現場に警察官がいます。',
    expected: ['crashcase', 'crashreport'],
    fields: {
      crashcase: {
        traffic: null,
        loss: null,
        cause: null,
      },
      crashreport: {
        operator: null,
        police: 'there',
      },
    },
  },
  {
    question: 'バスの交通事故で運転者以外の乗務員にも救護義務と報告義務はある？現場に警察官はいません。',
    expected: ['crashaid', 'crashreport'],
    fields: {
      crashaid: {
        rider: null,
        setting: null,
        victim: null,
      },
      crashreport: {
        operator: null,
        police: 'absent',
      },
    },
  },
  {
    question: '自転車の物損事故で危険防止と警察への報告は必要？',
    expected: ['crashaid', 'crashreport'],
    fields: {
      crashaid: {
        rider: null,
        setting: null,
        victim: null,
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
  {
    question: '交通事故の報告事項と警察官の待機命令について確認したい。',
    expected: ['crashreport', 'crashwait'],
    fields: {
      crashreport: {
        operator: null,
        police: null,
      },
      crashwait: {
        order: null,
        party: null,
      },
    },
  },
  {
    question: '交通事故の現場に警察官がいます。報告先と警察官の指示の対象は？',
    expected: ['crashwait', 'crashreport'],
    fields: {
      crashwait: {
        order: null,
        party: null,
      },
      crashreport: {
        operator: null,
        police: 'there',
      },
    },
  },
  {
    question: '交通事故でタクシーの乗客に救護義務もある？ほかの人の救護を妨げた場合は禁止される？',
    expected: ['crashaid', 'crashride'],
    fields: {
      crashaid: {
        rider: null,
        setting: null,
        victim: null,
      },
      crashride: {
        onboard: null,
        obstruct: null,
      },
    },
  },
  {
    question: '交通事故で同乗者が報告を止めるのは禁止？警察への報告先も知りたい。',
    expected: ['crashride', 'crashreport'],
    fields: {
      crashride: {
        onboard: null,
        obstruct: null,
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
  {
    question: '交通事故の同乗者による救護の妨害と警察の指示の対象を確認したい。',
    expected: ['crashride', 'crashwait'],
    fields: {
      crashride: {
        onboard: null,
        obstruct: null,
      },
      crashwait: {
        order: null,
        party: null,
      },
    },
  },
  {
    question: '乗合バスの交通事故です。運転を続けられる条件と報告者を教えて。',
    expected: ['crashresume', 'crashreport'],
    fields: {
      crashresume: {
        duty: null,
        engaged: null,
        substitute: null,
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
  {
    question: '路面電車の事故後、救護義務と業務継続の特例を知りたい。',
    expected: ['crashaid', 'crashresume'],
    fields: {
      crashaid: {
        rider: null,
        setting: null,
        victim: null,
      },
      crashresume: {
        duty: null,
        engaged: null,
        substitute: null,
      },
    },
  },
  {
    question: '救急車の交通事故後の運転の継続と警察官の指示について教えて。',
    expected: ['crashresume', 'crashwait'],
    fields: {
      crashresume: {
        duty: null,
        engaged: null,
        substitute: null,
      },
      crashwait: {
        order: null,
        party: null,
      },
    },
  },
  {
    question: '4年前の人身事故です。警察に届出済み。交通事故証明書を申請できる人と交付期限を教えて。',
    expected: ['crashyears', 'crashcert'],
    fields: {
      crashyears: {
        accidentType: 'injury',
        elapsed: 'mid',
      },
      crashcert: {
        applicant: null,
        delegate: null,
        filed: 'yes',
      },
    },
  },
  {
    question: '警察に届け出ていない交通事故の証明書は窓口でもネット申請でも取れないの？',
    expected: ['crashcert', 'crashnet'],
    fields: {
      crashcert: {
        applicant: null,
        delegate: null,
        filed: 'no',
      },
      crashnet: {
        requester: null,
        filed: 'no',
        delivery: null,
      },
    },
  },
  {
    question:
      '2年前の物件事故です。私は当事者です。警察に届出済み。交通事故証明書は転居後にネットで取れる？期限も教えて。',
    expected: ['crashyears', 'crashnet'],
    fields: {
      crashyears: {
        accidentType: 'property',
        elapsed: 'under3',
      },
      crashnet: {
        requester: 'party',
        filed: 'yes',
        delivery: null,
      },
    },
  },
  {
    question: '家族の交通事故証明書を代理で申請したい。委任状があればオンラインでも申請できる？',
    expected: ['crashcert', 'crashnet'],
    fields: {
      crashcert: {
        applicant: null,
        delegate: null,
        filed: null,
      },
      crashnet: {
        requester: null,
        filed: null,
        delivery: null,
      },
    },
  },
  {
    question: '物損事故から4年経過。交通事故証明書を取るための委任状と期限は？',
    expected: ['crashyears', 'crashcert'],
    fields: {
      crashyears: {
        accidentType: 'property',
        elapsed: 'mid',
      },
      crashcert: {
        applicant: null,
        delegate: null,
        filed: null,
      },
    },
  },
  {
    question: '6年前の人身事故で交通事故証明書はネットで取れる？何年まで申請できる？',
    expected: ['crashyears', 'crashnet'],
    fields: {
      crashyears: {
        accidentType: 'injury',
        elapsed: 'expired',
      },
      crashnet: {
        requester: null,
        filed: null,
        delivery: null,
      },
    },
  },
  {
    question: '3年前の物損事故で交通事故証明書を申請できる人と期限は？',
    expected: ['crashyears', 'crashcert'],
    fields: {
      crashyears: {
        accidentType: 'property',
        elapsed: null,
      },
      crashcert: {
        applicant: null,
        delegate: null,
        filed: null,
      },
    },
  },
  {
    question: '交通事故証明書は正当な利益がある人も申請可能？ネットでの申請は？',
    expected: ['crashcert', 'crashnet'],
    fields: {
      crashcert: {
        applicant: null,
        delegate: null,
        filed: null,
      },
      crashnet: {
        requester: null,
        filed: null,
        delivery: null,
      },
    },
  },
  {
    question:
      '人身事故から4年経過。私は被害者です。警察に届出済み。交通事故証明書の交付対象、ネット申請、期限を教えて。',
    expected: ['crashyears', 'crashcert', 'crashnet'],
    fields: {
      crashyears: {
        accidentType: 'injury',
        elapsed: 'mid',
      },
      crashcert: {
        applicant: 'victim',
        delegate: null,
        filed: 'yes',
      },
      crashnet: {
        requester: 'party',
        filed: 'yes',
        delivery: null,
      },
    },
  },
  {
    question: '交通事故で警察への報告先と後日交通事故証明書を申請できる人を知りたい。',
    expected: ['crashcert', 'crashreport'],
    fields: {
      crashcert: {
        applicant: null,
        delegate: null,
        filed: null,
      },
      crashreport: {
        operator: null,
        police: null,
      },
    },
  },
  {
    question: '1年前の人身事故。交通事故証明書を窓口で申請できる？ネットでの申請方法と交付期限も知りたい。',
    expected: ['crashyears', 'crashcert', 'crashnet'],
    fields: {
      crashyears: {
        accidentType: 'injury',
        elapsed: 'under3',
      },
      crashcert: {
        applicant: null,
        delegate: null,
        filed: null,
      },
      crashnet: {
        requester: null,
        filed: null,
        delivery: null,
      },
    },
  },
]

export const servicesExamples: ConsultExample[] = [
  {
    question:
      'エステの契約期間は2か月で契約総額は5万1円。特定継続的役務の対象になる？中途解約はできる？サービス開始前の解約料も知りたい。',
    expected: ['svcqual', 'svcquit', 'svcfee'],
    fields: {
      svcqual: {
        service: 'esthetic',
        period: 'middle',
        contractPrice: 50001,
        usage: null,
      },
      svcquit: {
        subject: null,
        window: null,
        applicability: null,
      },
      svcfee: {
        service: 'esthetic',
        phase: 'before',
        servicePrice: null,
        supplied: null,
        monthFee: null,
        applicability: null,
      },
    },
  },
  {
    question:
      '学習塾を中途解約できますか？授業開始後。月謝は2万5千円、提供済みの対価は3万1千円です。解約料はいくら？',
    expected: ['svcquit', 'svcfee'],
    fields: {
      svcquit: {
        subject: null,
        window: null,
        applicability: null,
      },
      svcfee: {
        service: 'cram',
        phase: 'after',
        servicePrice: null,
        supplied: 31000,
        monthFee: 25000,
        applicability: null,
      },
    },
  },
  {
    question: '語学教室で契約期間は2か月、契約総額10万円。期間と金額の要件を満たす？教材も解約できる？',
    expected: ['svcqual', 'svcgoods'],
    fields: {
      svcqual: {
        service: 'language',
        period: 'middle',
        contractPrice: 100000,
        usage: null,
      },
      svcgoods: {
        withdrawal: null,
        tie: null,
        use: null,
      },
    },
  },
  {
    question:
      'パソコン教室の契約期間は6か月、契約総額は50001円です。対象になる？受講開始前の解約料も知りたい。',
    expected: ['svcqual', 'svcfee'],
    fields: {
      svcqual: {
        service: 'computer',
        period: 'long',
        contractPrice: 50001,
        usage: null,
      },
      svcfee: {
        service: 'computer',
        phase: 'before',
        servicePrice: null,
        supplied: null,
        monthFee: null,
        applicability: null,
      },
    },
  },
  {
    question: '結婚相談所の契約期間は4か月で契約総額は49999円。特定継続的役務に当たる？中途解約はできる？',
    expected: ['svcqual', 'svcquit'],
    fields: {
      svcqual: {
        service: 'match',
        period: 'long',
        contractPrice: 49999,
        usage: null,
      },
      svcquit: {
        subject: null,
        window: null,
        applicability: null,
      },
    },
  },
  {
    question:
      'エステの中途解約は可能ですか。サービスの総額は15万円、提供済みの対価は5万円。サービス開始後の解約料はいくら？',
    expected: ['svcquit', 'svcfee'],
    fields: {
      svcquit: {
        subject: null,
        window: null,
        applicability: null,
      },
      svcfee: {
        service: 'esthetic',
        phase: 'after',
        servicePrice: 150000,
        supplied: 50000,
        monthFee: null,
        applicability: null,
      },
    },
  },
  {
    question:
      '語学教室で中途解約したい。受講開始後で、受講料総額は65000円、提供済みの対価は65001円。違約金は？',
    expected: ['svcquit', 'svcfee'],
    fields: {
      svcquit: {
        subject: null,
        window: null,
        applicability: null,
      },
      svcfee: {
        service: 'language',
        phase: 'after',
        servicePrice: 65000,
        supplied: 65001,
        monthFee: null,
        applicability: null,
      },
    },
  },
  {
    question:
      '特定継続的役務のエステです。クーリングオフをメールで通知したい。関連商品の化粧品を使ったら返品できない？',
    expected: ['coolnotice', 'svcgoods'],
    fields: {
      coolnotice: {
        saleKind: 'service',
        channel: null,
        applicability: null,
      },
      svcgoods: {
        withdrawal: null,
        tie: null,
        use: null,
      },
    },
  },
  {
    question: 'エステの関連商品を解除したい。特定継続的役務のクーリングオフ後の返送料は誰が負担する？',
    expected: ['svcgoods', 'coolcost'],
    fields: {
      svcgoods: {
        withdrawal: null,
        tie: null,
        use: null,
      },
      coolcost: {
        saleKind: 'service',
        object: null,
        applicability: null,
      },
    },
  },
  {
    question: '業者が自宅に来てその場で商品を契約しました。訪問販売に当たる？クーリングオフの期限も教えて。',
    expected: ['visitkind', 'cooling'],
    fields: {
      visitkind: {
        place: 'home',
        undertaking: null,
        invitation: null,
      },
      cooling: {
        method: null,
        start: null,
        sent: null,
        applicability: null,
      },
    },
  },
  {
    question: '喫茶店で商品を買った。訪問販売の定義と少額取引の例外は？',
    expected: ['visitkind', 'cashsale'],
    fields: {
      visitkind: {
        place: null,
        undertaking: null,
        invitation: null,
      },
      cashsale: {
        saleKind: null,
        exchange: null,
        salePrice: null,
      },
    },
  },
  {
    question: '訪問販売の少額取引に該当する？代金総額は3000円です。クーリングオフの期間も確認したい。',
    expected: ['cashsale', 'cooling'],
    fields: {
      cashsale: {
        saleKind: null,
        exchange: null,
        salePrice: 3000,
      },
      cooling: {
        method: null,
        start: null,
        sent: null,
        applicability: null,
      },
    },
  },
  {
    question: '訪問販売でクーリングオフの通知を郵送した。通知の効力と商品の返送料を知りたい。',
    expected: ['coolnotice', 'coolcost'],
    fields: {
      coolnotice: {
        saleKind: 'door',
        channel: 'paper',
        applicability: null,
      },
      coolcost: {
        saleKind: 'door',
        object: null,
        applicability: null,
      },
    },
  },
  {
    question: '電話勧誘販売でクーリングオフのメールを送信済みです。効力はいつ生じる？サービス料金は？',
    expected: ['coolnotice', 'coolcost'],
    fields: {
      coolnotice: {
        saleKind: 'phone',
        channel: 'online',
        applicability: null,
      },
      coolcost: {
        saleKind: 'phone',
        object: null,
        applicability: null,
      },
    },
  },
  {
    question: '訪問販売でクーリング・オフは何日以内？電話で伝えただけで効力は生じますか？',
    expected: ['cooling', 'coolnotice'],
    fields: {
      cooling: {
        method: 'door',
        start: null,
        sent: null,
        applicability: null,
      },
      coolnotice: {
        saleKind: 'door',
        channel: 'oral',
        applicability: null,
      },
    },
  },
  {
    question:
      '送り付け商法で返還請求を受けた場合と、訪問販売をクーリングオフした後の商品の返送料について教えて。',
    expected: ['unordered', 'coolcost'],
    fields: {
      unordered: {
        request: null,
        purpose: null,
        dispatch: null,
      },
      coolcost: {
        saleKind: 'door',
        object: null,
        applicability: null,
      },
    },
  },
  {
    question: 'キャッチセールスは訪問販売に当たる？クーリング・オフの期限と返送料の負担も知りたい。',
    expected: ['visitkind', 'cooling', 'coolcost'],
    fields: {
      visitkind: {
        place: null,
        undertaking: null,
        invitation: null,
      },
      cooling: {
        method: null,
        start: null,
        sent: null,
        applicability: null,
      },
      coolcost: {
        saleKind: null,
        object: null,
        applicability: null,
      },
    },
  },
  {
    question: '年収5000万円の税金と、英会話の中途解約料の上限を教えて。サービス開始前です。',
    expected: ['salary', 'svcfee'],
    fields: {
      svcfee: {
        service: 'language',
        phase: 'before',
        servicePrice: null,
        supplied: null,
        monthFee: null,
        applicability: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '電話勧誘販売で代金総額は3001円。少額取引の例外は？クーリングオフはメールで通知できる？',
    expected: ['cashsale', 'coolnotice'],
    fields: {
      cashsale: {
        saleKind: null,
        exchange: null,
        salePrice: 3001,
      },
      coolnotice: {
        saleKind: 'phone',
        channel: null,
        applicability: null,
      },
    },
  },
  {
    question:
      'エステを中途解約できるか、解約料の上限と関連商品の解除も知りたい。提供開始後でサービスの総額は15万円、提供済みの対価は5万円です。',
    expected: ['svcquit', 'svcfee', 'svcgoods'],
    fields: {
      svcquit: {
        subject: null,
        window: null,
        applicability: null,
      },
      svcfee: {
        service: 'esthetic',
        phase: 'after',
        servicePrice: 150000,
        supplied: 50000,
        monthFee: null,
        applicability: null,
      },
      svcgoods: {
        withdrawal: null,
        tie: null,
        use: null,
      },
    },
  },
]

export const accidentExamples: ConsultExample[] = [
  {
    question: '自転車通勤で転倒して休業5日。通勤災害になる？ 休業給付は何日分でいくら？ 治療費は？',
    expected: ['commuteway', 'accdays', 'accmed'],
    fields: {
      commuteway: {
        journey: null,
        stop: null,
      },
      accdays: {
        incident: null,
        absence: null,
        lostDays: 5,
        payment: null,
        dailyBasis: null,
      },
      accmed: {
        incident: null,
        careSite: null,
      },
    },
    warnings: ['労働基準監督署長が決定'],
  },
  {
    question:
      '通勤途中に日用品を買った帰りの転倒は労災になる？ 指定病院での手続と休業給付の一部負担金も教えて',
    expected: ['commuteway', 'accmed', 'acccharge'],
    fields: {
      commuteway: {
        journey: null,
        stop: null,
      },
      accmed: {
        incident: null,
        careSite: null,
      },
      acccharge: {
        firstPayment: null,
        workerHealth: null,
        careTotal: null,
      },
    },
  },
  {
    question: '仕事中に骨折したら労災を申請できますか？ 5日休んだら最初の3日は誰が補償する？',
    expected: ['acccover', 'accdays'],
    fields: {
      acccover: {
        workerCase: null,
        injuryCause: null,
      },
      accdays: {
        incident: null,
        absence: null,
        lostDays: 5,
        payment: null,
        dailyBasis: null,
      },
    },
    warnings: ['労働基準監督署長が決定'],
  },
  {
    question: 'バイト中に自転車で配達していて転んだ。労災は使えますか？ 病院では健康保険を使える？',
    expected: ['acccover', 'accmed'],
    fields: {
      acccover: {
        workerCase: null,
        injuryCause: null,
      },
      accmed: {
        incident: null,
        careSite: null,
      },
    },
    warnings: ['労働基準監督署長が決定'],
  },
  {
    question: '業務災害で会社が労災の証明を拒否。労災の治療費の手続と休業補償給付の請求期限は？',
    expected: ['accassist', 'accmed', 'accclaim'],
    fields: {
      accassist: {
        difficulty: null,
      },
      accmed: {
        incident: 'work',
        careSite: null,
      },
      accclaim: {
        claimType: 'absence',
      },
    },
  },
  {
    question: '労災未加入の会社でも申請できる？ 労災で4日休んだら何日分もらえる？',
    expected: ['accassist', 'accdays'],
    fields: {
      accassist: {
        difficulty: null,
      },
      accdays: {
        incident: null,
        absence: null,
        lostDays: 4,
        payment: null,
        dailyBasis: null,
      },
    },
  },
  {
    question: '自転車通勤で映画館に寄り道した後の転倒は通勤災害？ 自転車のヘルメットの義務も教えて',
    expected: ['commuteway', 'helmet'],
    fields: {
      commuteway: {
        journey: null,
        stop: null,
      },
      helmet: {
        role: null,
      },
    },
  },
  {
    question: '業務災害で受診した指定外の病院の治療費はどうすればいい？ 立て替えた治療費の時効も教えて',
    expected: ['accmed', 'accclaim'],
    fields: {
      accmed: {
        incident: 'work',
        careSite: null,
      },
      accclaim: {
        claimType: 'care',
      },
    },
  },
  {
    question: '労災の給付基礎日額の計算方法と休業補償給付は1日いくらか教えて。直前3か月の賃金総額60万円',
    expected: ['accbase', 'accpay'],
    fields: {
      accbase: {
        wageCase: null,
        injuryMonth: null,
        priorWages: 600000,
      },
      accpay: {
        benefitDay: null,
        dailyBasis: null,
      },
    },
  },
  {
    question: '業務災害で休業4日。休業補償給付は何日分？ 労働者死傷病報告はいつまで？',
    expected: ['accdays', 'injuryreport'],
    fields: {
      accdays: {
        incident: 'work',
        absence: null,
        lostDays: 4,
        payment: null,
        dailyBasis: null,
      },
      injuryreport: {
        reportCase: null,
        awayDays: 4,
        occurredMonth: null,
      },
    },
  },
  {
    question: '業務災害で3日休んだ場合の休業給付と、会社の死傷病報告の期限を教えて',
    expected: ['accdays', 'injuryreport'],
    fields: {
      accdays: {
        incident: 'work',
        absence: null,
        lostDays: 3,
        payment: null,
        dailyBasis: null,
      },
      injuryreport: {
        reportCase: null,
        awayDays: 3,
        occurredMonth: null,
      },
    },
  },
  {
    question: '労災で休業中の解雇制限は？ 労災の休業補償給付は何日目から？',
    expected: ['protection', 'accdays'],
    fields: {
      protection: {
        reason: null,
        elapsed: null,
        applicability: null,
      },
      accdays: {
        incident: null,
        absence: null,
        lostDays: null,
        payment: null,
        dailyBasis: null,
      },
    },
  },
  {
    question: '通勤災害で治療費を立て替えた。請求方法は？ 休業給付の一部負担金はいくら？',
    expected: ['accmed', 'acccharge'],
    fields: {
      accmed: {
        incident: 'commute',
        careSite: null,
      },
      acccharge: {
        firstPayment: null,
        workerHealth: null,
        careTotal: null,
      },
    },
  },
  {
    question:
      '通勤災害で休業5日。休業給付は何日分でいくら？ 第三者による事故の一部負担金も確認したい。休業給付基礎日額6522円',
    expected: ['accdays', 'acccharge'],
    fields: {
      accdays: {
        incident: 'commute',
        absence: null,
        lostDays: 5,
        payment: null,
        dailyBasis: 6522,
      },
      acccharge: {
        firstPayment: null,
        workerHealth: null,
        careTotal: null,
      },
    },
  },
  {
    question: '労災の休業補償給付はいくら、いつまでに請求できる？',
    expected: ['accpay', 'accclaim'],
    fields: {
      accpay: {
        benefitDay: null,
        dailyBasis: null,
      },
      accclaim: {
        claimType: 'absence',
      },
    },
  },
  {
    question: '退職後に労災を請求できる？ 障害補償給付の時効はいつから？',
    expected: ['accassist', 'accclaim'],
    fields: {
      accassist: {
        difficulty: null,
      },
      accclaim: {
        claimType: 'disability',
      },
    },
  },
  {
    question: '買い物に寄った帰りのけがは通勤災害に当たる？ 会社が事業主証明を拒否したら？',
    expected: ['commuteway', 'accassist'],
    fields: {
      commuteway: {
        journey: null,
        stop: null,
      },
      accassist: {
        difficulty: null,
      },
    },
  },
  {
    question: '配達中のけがは労災扱い？ 休業補償給付と特別支給金の日額はいくら？',
    expected: ['acccover', 'accpay'],
    fields: {
      acccover: {
        workerCase: null,
        injuryCause: null,
      },
      accpay: {
        benefitDay: null,
        dailyBasis: null,
      },
    },
  },
  {
    question: '労災で本人が手続できない。会社の助力と死傷病報告の時期は？',
    expected: ['accassist', 'injuryreport'],
    fields: {
      accassist: {
        difficulty: null,
      },
      injuryreport: {
        reportCase: null,
        awayDays: null,
        occurredMonth: null,
      },
    },
  },
  {
    question: '業務災害で半日勤務の日も休業給付はいくら？ すでに健康保険を使った治療費は？',
    expected: ['accpay', 'accmed'],
    fields: {
      accpay: {
        benefitDay: null,
        dailyBasis: null,
      },
      accmed: {
        incident: 'work',
        careSite: null,
      },
    },
  },
  {
    question: '労働災害で死亡した場合、会社の死傷病報告の時期と葬祭料の請求期限は？',
    expected: ['injuryreport', 'accclaim'],
    fields: {
      injuryreport: {
        reportCase: null,
        awayDays: null,
        occurredMonth: null,
      },
      accclaim: {
        claimType: 'funeral',
      },
    },
  },
  {
    question: '年収5000万の税金の内訳は？ あわせて、通勤災害の治療費の手続と休業給付の一部負担金も教えて',
    expected: ['salary', 'accmed', 'acccharge'],
    fields: {
      accmed: {
        incident: null,
        careSite: null,
      },
      acccharge: {
        firstPayment: null,
        workerHealth: null,
        careTotal: null,
      },
    },
    gross: 50000000,
  },
]

export const filingExamples: ConsultExample[] = [
  {
    question: '2026年分の年収5000万円、所得税と住民税はいくら？ 年末調整と確定申告の要否、申告期限も教えて',
    expected: ['salary', 'yearadjust', 'payfile', 'fileday'],
    fields: {
      yearadjust: {
        adjustPay: 50000000,
        adjustSituation: null,
        adjustForm: null,
      },
      payfile: {
        filingPay: 50000000,
        filingCase: null,
        filingOther: null,
        secondPay: null,
        filingCredits: null,
      },
      fileday: {
        returnKind: null,
        incomeYear: 2026,
      },
    },
    gross: 50000000,
  },
  {
    question: '年収5000万円のそれぞれの税金と確定申告が必要か教えて',
    expected: ['salary', 'payfile'],
    fields: {
      payfile: {
        filingPay: 50000000,
        filingCase: null,
        filingOther: null,
        secondPay: null,
        filingCredits: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '副業の所得20万円、会社の給与年収600万。所得税と住民税の申告は必要？',
    expected: ['payfile', 'townfile'],
    fields: {
      payfile: {
        filingPay: 6000000,
        filingCase: null,
        filingOther: 200000,
        secondPay: null,
        filingCredits: null,
      },
      townfile: {
        localReturn: null,
        localIncome: null,
      },
    },
  },
  {
    question:
      '勤務先が2社です。給与収入の合計650万、年末調整されなかった給与15万円、ほかの所得の合計5万円。2026年分の確定申告の要否と申告期限を知りたい',
    expected: ['payfile', 'fileday'],
    fields: {
      payfile: {
        filingPay: 6500000,
        filingCase: null,
        filingOther: 50000,
        secondPay: 150000,
        filingCredits: null,
      },
      fileday: {
        returnKind: null,
        incomeYear: 2026,
      },
    },
  },
  {
    question:
      '給与収入の合計180万円で2か所勤務。副業の所得20万円、従たる給与収入25万です。確定申告と住民税の申告は要る？',
    expected: ['payfile', 'townfile'],
    fields: {
      payfile: {
        filingPay: 1800000,
        filingCase: null,
        filingOther: 200000,
        secondPay: 250000,
        filingCredits: null,
      },
      townfile: {
        localReturn: null,
        localIncome: null,
      },
    },
  },
  {
    question: '給与年収2000万、給与以外の所得20万円です。年末調整と確定申告の対象になる？',
    expected: ['yearadjust', 'payfile'],
    fields: {
      yearadjust: {
        adjustPay: 20000000,
        adjustSituation: null,
        adjustForm: null,
      },
      payfile: {
        filingPay: 20000000,
        filingCase: null,
        filingOther: 200000,
        secondPay: null,
        filingCredits: null,
      },
    },
  },
  {
    question: '年収20,000,001円。年末調整と確定申告について知りたい',
    expected: ['yearadjust', 'payfile'],
    fields: {
      yearadjust: {
        adjustPay: 20000001,
        adjustSituation: null,
        adjustForm: null,
      },
      payfile: {
        filingPay: 20000001,
        filingCase: null,
        filingOther: null,
        secondPay: null,
        filingCredits: null,
      },
    },
  },
  {
    question: '公的年金の年額400万円と年金以外の所得20万円。所得税と住民税の申告は必要ですか',
    expected: ['pensionfile', 'townfile'],
    fields: {
      pensionfile: {
        pensionKind: null,
        filePension: 4000000,
        pensionOther: 200000,
      },
      townfile: {
        localReturn: null,
        localIncome: null,
      },
    },
  },
  {
    question: '公的年金収入210万円だけです。所得税の申告と住民税の申告は要りますか',
    expected: ['pensionfile', 'townfile'],
    fields: {
      pensionfile: {
        pensionKind: null,
        filePension: 2100000,
        pensionOther: null,
      },
      townfile: {
        localReturn: null,
        localIncome: null,
      },
    },
  },
  {
    question: '日本の源泉徴収対象外の外国の公的年金がある。令和8年分の確定申告の要否と提出期限は？',
    expected: ['pensionfile', 'fileday'],
    fields: {
      pensionfile: {
        pensionKind: 'abroad',
        filePension: null,
        pensionOther: null,
      },
      fileday: {
        returnKind: null,
        incomeYear: 2026,
      },
    },
  },
  {
    question: '会社員で公的年金ももらっています。所得税と住民税の申告が必要ですか？',
    expected: ['payfile', 'pensionfile', 'townfile'],
    fields: {
      payfile: {
        filingPay: null,
        filingCase: null,
        filingOther: null,
        secondPay: null,
        filingCredits: null,
      },
      pensionfile: {
        pensionKind: null,
        filePension: null,
        pensionOther: null,
      },
      townfile: {
        localReturn: null,
        localIncome: null,
      },
    },
  },
  {
    question:
      '会社員で給与年収600万。副業で売上30万、必要経費10万のときの雑所得はいくら？ 所得税と住民税の申告が必要？',
    expected: ['sideprofit', 'payfile', 'townfile'],
    fields: {
      sideprofit: {
        sideKind: null,
        sideSales: 300000,
        sideCosts: 100000,
      },
      payfile: {
        filingPay: 6000000,
        filingCase: null,
        filingOther: null,
        secondPay: null,
        filingCredits: null,
      },
      townfile: {
        localReturn: null,
        localIncome: null,
      },
    },
  },
  {
    question: '給与年収500万円の会社員です。副業の売上30万円、経費99,999円です。所得と確定申告の要否は？',
    expected: ['sideprofit', 'payfile'],
    fields: {
      sideprofit: {
        sideKind: null,
        sideSales: 300000,
        sideCosts: 99999,
      },
      payfile: {
        filingPay: 5000000,
        filingCase: null,
        filingOther: null,
        secondPay: null,
        filingCredits: null,
      },
    },
  },
  {
    question: '副業が雑所得で売上12万、経費15万円。赤字は通算できる？ 2026年分の所得税の確定申告はいつまで？',
    expected: ['sideprofit', 'fileday'],
    fields: {
      sideprofit: {
        sideKind: null,
        sideSales: 120000,
        sideCosts: 150000,
      },
      fileday: {
        returnKind: null,
        incomeYear: 2026,
      },
    },
  },
  {
    question: '会社員で年収500万、扶養控除等申告書は未提出。年末調整の対象か、確定申告が必要か教えて',
    expected: ['yearadjust', 'payfile'],
    fields: {
      yearadjust: {
        adjustPay: 5000000,
        adjustSituation: null,
        adjustForm: 'missing',
      },
      payfile: {
        filingPay: 5000000,
        filingCase: null,
        filingOther: null,
        secondPay: null,
        filingCredits: null,
      },
    },
  },
  {
    question: '給与を2社から受けています。副業先でも年末調整できる？ 確定申告は必要ですか？',
    expected: ['yearadjust', 'payfile'],
    fields: {
      yearadjust: {
        adjustPay: null,
        adjustSituation: null,
        adjustForm: null,
      },
      payfile: {
        filingPay: null,
        filingCase: null,
        filingOther: null,
        secondPay: null,
        filingCredits: null,
      },
    },
  },
  {
    question: '年収550万の会社員は年末調整の対象？ ふるさと納税を5自治体にしたらワンストップ特例を使える？',
    expected: ['yearadjust', 'onestop'],
    fields: {
      yearadjust: {
        adjustPay: 5500000,
        adjustSituation: null,
        adjustForm: null,
      },
      onestop: {
        filingRoute: null,
        recipients: 5,
        noticeState: null,
      },
    },
  },
  {
    question: 'ふるさと納税で6団体。ワンストップ特例は使える？ 令和8年分の確定申告はいつから？',
    expected: ['onestop', 'fileday'],
    fields: {
      onestop: {
        filingRoute: null,
        recipients: 6,
        noticeState: null,
      },
      fileday: {
        returnKind: null,
        incomeYear: 2026,
      },
    },
  },
  {
    question:
      '2026年分は医療費控除で確定申告します。ふるさと納税のワンストップ特例はどうなる？ 所得税の申告期限も知りたい',
    expected: ['onestop', 'fileday'],
    fields: {
      onestop: {
        filingRoute: 'income',
        recipients: null,
        noticeState: null,
      },
      fileday: {
        returnKind: null,
        incomeYear: 2026,
      },
    },
  },
  {
    question:
      '副業の所得がある。住民税の申告は必要？ ふるさと納税のワンストップ特例は住民税を申告すると使える？',
    expected: ['townfile', 'onestop'],
    fields: {
      townfile: {
        localReturn: null,
        localIncome: null,
      },
      onestop: {
        filingRoute: null,
        recipients: null,
        noticeState: null,
      },
    },
  },
  {
    question: '年収5000万です。確定申告の要否とふるさと納税のワンストップ特例を確認したい',
    expected: ['payfile', 'onestop'],
    fields: {
      payfile: {
        filingPay: 50000000,
        filingCase: null,
        filingOther: null,
        secondPay: null,
        filingCredits: null,
      },
      onestop: {
        filingRoute: null,
        recipients: null,
        noticeState: null,
      },
    },
  },
]

export const equalityExamples: ConsultExample[] = [
  {
    question: '妊娠24週で、勤務中の妊婦健診は何週に1回？ 産前休業はいつからですか',
    expected: ['visitweeks', 'prenatal'],
    fields: {
      visitweeks: {
        visitAdvice: null,
        gestation: 24,
      },
      prenatal: {
        pregnancy: null,
      },
    },
  },
  {
    question: '妊娠36週で妊婦健診の時間は？ 妊娠中に解雇されたらどうなる？',
    expected: ['visitweeks', 'pregend'],
    fields: {
      visitweeks: {
        visitAdvice: null,
        gestation: 36,
      },
      pregend: {
        maternityStage: 'pregnant',
        otherProof: null,
      },
    },
  },
  {
    question: '医師から別の指示があれば妊婦健診の時間はどうなる？ 双子です。産前休業はいつから？',
    expected: ['visitweeks', 'prenatal'],
    fields: {
      visitweeks: {
        visitAdvice: null,
        gestation: null,
      },
      prenatal: {
        pregnancy: 'multiple',
      },
    },
  },
  {
    question: '妊娠中に解雇された。解雇予告手当についても教えて。',
    expected: ['pregend', 'notice'],
    fields: {
      pregend: {
        maternityStage: 'pregnant',
        otherProof: null,
      },
      notice: {
        notice: null,
        applicability: null,
      },
    },
  },
  {
    question: '産後3か月で解雇された。均等法の特則と産後休業に関する解雇制限を両方確認したい',
    expected: ['pregend', 'protection'],
    fields: {
      pregend: {
        maternityStage: null,
        otherProof: null,
      },
      protection: {
        reason: null,
        applicability: null,
        elapsed: null,
      },
    },
  },
  {
    question: '上司の叱責はどこからパワハラですか？ 取引先からの暴言はカスハラに該当する？',
    expected: ['powercheck', 'customercheck'],
    fields: {
      powercheck: {
        powerRelation: null,
        powerRange: null,
        powerImpact: null,
      },
      customercheck: {
        clientRelation: null,
        clientRange: null,
        clientImpact: null,
      },
    },
  },
  {
    question: '上司の暴言はパワハラ？ 相談したら仕返しされそうです',
    expected: ['powercheck', 'reportharm'],
    fields: {
      powercheck: {
        powerRelation: null,
        powerRange: null,
        powerImpact: null,
      },
      reportharm: {
        reportTopic: 'power',
        reportAction: null,
        reportConsequence: null,
      },
    },
  },
  {
    question: 'カスハラの要件は？ カスハラを相談したら降格になった場合は？',
    expected: ['customercheck', 'reportharm'],
    fields: {
      customercheck: {
        clientRelation: null,
        clientRange: null,
        clientImpact: null,
      },
      reportharm: {
        reportTopic: 'customer',
        reportAction: null,
        reportConsequence: null,
      },
    },
  },
  {
    question: 'お客様の注文はカスハラにあたりますか。会社に相談した後で異動になった場合は？',
    expected: ['customercheck', 'reportharm'],
    fields: {
      customercheck: {
        clientRelation: null,
        clientRange: null,
        clientImpact: null,
      },
      reportharm: {
        reportTopic: 'customer',
        reportAction: null,
        reportConsequence: null,
      },
    },
  },
  {
    question: 'パートで仕事内容が正社員と同じです。均等待遇の条件と待遇差の説明を求める権利を教えて',
    expected: ['equalpart', 'explainpart'],
    fields: {
      equalpart: {
        shortKind: null,
        sameDuties: null,
        sameRange: null,
      },
      explainpart: {
        shortKind: null,
        explainWhen: null,
      },
    },
  },
  {
    question:
      '契約社員です。正社員との待遇の違いについて説明を求められますか？ 性別で契約の更新を決めるのは？',
    expected: ['explainpart', 'sexbias'],
    fields: {
      explainpart: {
        shortKind: null,
        explainWhen: null,
      },
      sexbias: {
        jobPhase: 'end',
        jobGround: null,
      },
    },
  },
  {
    question: '男性のみ募集は性差別になりますか。パートと正社員の均等待遇は？',
    expected: ['sexbias', 'equalpart'],
    fields: {
      sexbias: {
        jobPhase: 'hire',
        jobGround: null,
      },
      equalpart: {
        shortKind: null,
        sameDuties: null,
        sameRange: null,
      },
    },
  },
  {
    question: '会社が団交を拒否。さらに、労働組合への加入を理由に不利益を受けた',
    expected: ['bargain', 'unionharm'],
    fields: {
      bargain: {
        bargainingParty: null,
        bargainingReason: null,
      },
      unionharm: {
        unionActivity: null,
        unionHarm: null,
      },
    },
  },
  {
    question: '労働組合を作ろうとしたら解雇されました。会社が団体交渉にも応じない。',
    expected: ['unionharm', 'bargain'],
    fields: {
      unionharm: {
        unionActivity: null,
        unionHarm: null,
      },
      bargain: {
        bargainingParty: null,
        bargainingReason: null,
      },
    },
  },
  {
    question: '会社が団体交渉を拒否。労組のストライキ決議で100人全員が投票し、51人が賛成。過半数ですか？',
    expected: ['bargain', 'strikevote'],
    fields: {
      bargain: {
        bargainingParty: null,
        bargainingReason: null,
      },
      strikevote: {
        voteMethod: null,
        voteMembers: 100,
        voteYes: 51,
      },
    },
  },
  {
    question: '労組のストライキ決議で100人全員が投票し、50人賛成。公職選挙の投票は何歳から？',
    expected: ['strikevote', 'election'],
    fields: {
      strikevote: {
        voteMethod: null,
        voteMembers: 100,
        voteYes: 50,
      },
      election: {
        born: null,
        post: null,
        on: null,
      },
    },
  },
  {
    question:
      '年収5000万円の税金をそれぞれ教えて。契約社員の同一労働同一賃金の条件は？ 正社員との待遇差の説明も求められる？',
    expected: ['salary', 'equalpart', 'explainpart'],
    fields: {
      equalpart: {
        shortKind: null,
        sameDuties: null,
        sameRange: null,
      },
      explainpart: {
        shortKind: null,
        explainWhen: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '就活セクハラの調査に協力した従業員を解雇できる？ 募集で女性だけに限定するのは？',
    expected: ['reportharm', 'sexbias'],
    fields: {
      reportharm: {
        reportTopic: 'job',
        reportAction: null,
        reportConsequence: null,
      },
      sexbias: {
        jobPhase: null,
        jobGround: null,
      },
    },
  },
]

export const workProtectionExamples: ConsultExample[] = [
  {
    question:
      '仕事のミスに対する違約金は契約で決められる？ 懲戒の減給は平均賃金1万円、賃金総額20万円、減給最大5001円、減給合計2万1円で上限内？',
    expected: ['workpenalty', 'wagecut'],
    fields: {
      workpenalty: { breach: null, damageTerm: null },
      wagecut: { cutScope: null, avgDaily: 10000, grossPeriod: 200000, largestCut: 5001, allCuts: 20001 },
    },
  },
  {
    question: '給料日を毎月第4金曜日にして、社宅費を給料から天引きしてもいい？',
    expected: ['paycycle', 'paydeduct'],
    fields: {
      paycycle: { payNature: null, payPattern: 'weekday' },
      paydeduct: { deductKind: null, deductBasis: null },
    },
  },
  {
    question: '解雇予告は何日前？ 理由の証明と退職証明書は必要？',
    expected: ['notice', 'dismissproof', 'exitproof'],
    fields: {
      dismissproof: { proofTiming: null, proofExit: null },
      exitproof: { exitField: null, itemRequest: null },
    },
  },
  {
    question: '退職証明書に退職理由を書いてほしい。未払い賃金の精算期限も知りたい',
    expected: ['exitproof', 'finalpay'],
    fields: { exitproof: { exitField: 'cause', itemRequest: null } },
  },
  {
    question:
      '年収5000万円の税金をそれぞれ教えて。懲戒の減給は平均賃金1万円、賃金総額20万円、最大の1件5000円、減給総額20001円ならどうなる？',
    expected: ['salary', 'wagecut'],
    fields: {
      wagecut: { cutScope: null, avgDaily: 10000, grossPeriod: 200000, largestCut: 5000, allCuts: 20001 },
    },
    gross: 50000000,
  },
  {
    question: '親睦会費を給料から控除するための労使協定は？ 減給の制裁についても上限を知りたい',
    expected: ['paydeduct', 'wagecut'],
    fields: {
      paydeduct: { deductKind: null, deductBasis: null },
      wagecut: { cutScope: null, avgDaily: null, grossPeriod: null, largestCut: null, allCuts: null },
    },
  },
  {
    question: '雇用契約で損害賠償額を事前に決められる？ 賃金から組合費を天引きする場合の条件は？',
    expected: ['workpenalty', 'paydeduct'],
    fields: {
      workpenalty: { breach: null, damageTerm: null },
      paydeduct: { deductKind: null, deductBasis: null },
    },
  },
  {
    question: '解雇理由証明書を請求した後に自己都合で退職したら？ 退職証明書に請求していない賃金も書ける？',
    expected: ['dismissproof', 'exitproof'],
    fields: {
      dismissproof: { proofTiming: null, proofExit: null },
      exitproof: { exitField: 'wages', itemRequest: null },
    },
  },
  {
    question: '給与を隔月で払える？ 8時間勤務の休憩時間は？',
    expected: ['paycycle', 'break'],
    fields: { paycycle: { payNature: null, payPattern: null } },
  },
  {
    question: '年収5000万の税金を教えて。食事代を給与から天引きするには何が必要？',
    expected: ['salary', 'paydeduct'],
    fields: { paydeduct: { deductKind: null, deductBasis: null } },
    gross: 50000000,
  },
  {
    question: '会社でのミスについて賠償額の予定の禁止とは？ 普通の給与は毎月25日に支払う決まりでいい？',
    expected: ['workpenalty', 'paycycle'],
    fields: {
      workpenalty: { breach: null, damageTerm: null },
      paycycle: { payNature: 'ordinary', payPattern: 'fixed' },
    },
  },
  {
    question: '退職後に初めて解雇理由証明書を請求できますか？ 退職証明書で勤務期間を証明してもらえますか？',
    expected: ['dismissproof', 'exitproof'],
    fields: {
      dismissproof: { proofTiming: null, proofExit: null },
      exitproof: { exitField: 'length', itemRequest: null },
    },
  },
]
export const mobilityExamples: ConsultExample[] = [
  {
    question: '特定小型原付は16歳で免許なしでも大丈夫？ 歩道を時速6キロで走れますか？',
    expected: ['smallage', 'smallwalk'],
    fields: {
      smallage: { smallClass: null, riderAge: 16 },
      smallwalk: { slowMode: null, safeBody: null, walkPermit: null },
    },
  },
  {
    question:
      '長さ190cm、幅60cm、定格0.6kW、最高速度は時速20km。特定小型原付になる？ 特定小型原付を15歳は運転できる？',
    expected: ['smallmotor', 'smallage'],
    fields: {
      smallmotor: { motorLength: 190, motorWidth: 60, motorWatts: 600, motorTop: 20, motorGear: null },
      smallage: { smallClass: null, riderAge: 15 },
    },
  },
  {
    question: '特定小型原付の車体の条件は？ 表示灯が点滅しない状態で歩道は通れる？',
    expected: ['smallmotor', 'smallwalk'],
    fields: {
      smallmotor: { motorLength: null, motorWidth: null, motorWatts: null, motorTop: null, motorGear: null },
      smallwalk: { slowMode: 'dark', safeBody: null, walkPermit: null },
    },
  },
  {
    question: '年収5000万の税金はそれぞれいくら？ 電動アシスト自転車の時速17kmの補助力の上限も教えて',
    expected: ['salary', 'assistlimit'],
    fields: { assistlimit: { assistSpeed: 17, assistKind: null } },
    gross: 50000000,
  },
  {
    question: '電動アシスト自転車で時速17km、補助が人力の1.2倍は基準内？ 自転車のブレーキは両輪に必要？',
    expected: ['assistcheck', 'cyclebrake'],
    fields: {
      assistcheck: { assistSpeed: 17, assistKind: null, assistPercent: 120 },
      cyclebrake: { braking: null, performance: null },
    },
  },
  {
    question: '電源を切ってモペットのペダルだけで走っても免許が必要？ 年収5000万円の税金の内訳は？',
    expected: ['pedaluse', 'salary'],
    fields: { pedaluse: { pedalClass: null, pedalMotion: 'human' } },
    gross: 50000000,
  },
  {
    question: 'モペッドで坂道を惰性で下る場合は運転？ 実働8時間だと休憩は何分？',
    expected: ['pedaluse', 'break'],
    fields: {
      pedaluse: { pedalClass: null, pedalMotion: 'coast' },
      break: { work: 480, rest: null, applicability: null },
    },
  },
  {
    question: '二輪の電動アシスト自転車で時速11km、人力の186%の補助は基準内？ 夜の自転車はライトが必要？',
    expected: ['assistcheck', 'cyclelamp'],
    fields: {
      assistcheck: { assistSpeed: 11, assistKind: 'ordinary', assistPercent: 186 },
      cyclelamp: { phase: 'night', sight: null },
    },
  },
]
export const cycleExamples: ConsultExample[] = [
  {
    question: '全長1.9m、幅60cmなら普通自転車？ 自転車はブレーキが両輪に必要？',
    expected: ['cyclefit', 'cyclebrake'],
    fields: {
      cyclefit: {
        longCm: 190,
        wideCm: 60,
        structure: null,
      },
      cyclebrake: {
        braking: null,
        performance: null,
      },
    },
  },
  {
    question: '普通自転車になる寸法は？ 自転車道があると必ずそこを通行する？',
    expected: ['cyclefit', 'cyclepath'],
    fields: {
      cyclefit: {
        longCm: null,
        wideCm: null,
        structure: null,
      },
      cyclepath: {
        way: null,
        reason: null,
      },
    },
  },
  {
    question: '夜間は街灯があっても自転車のライトは必要？ 自転車の反射板がない場合に尾灯は？',
    expected: ['cyclelamp', 'cyclerear'],
    fields: {
      cyclelamp: {
        phase: 'night',
        sight: null,
      },
      cyclerear: {
        rearUse: null,
        reflector: 'absent',
      },
    },
  },
  {
    question: '昼間も濃霧なら自転車は点灯する？ 自転車でブレーキは前輪だけでも走れる？',
    expected: ['cyclelamp', 'cyclebrake'],
    fields: {
      cyclelamp: {
        phase: 'day',
        sight: null,
      },
      cyclebrake: {
        braking: 'front',
        performance: null,
      },
    },
  },
  {
    question: '夜のトンネルで自転車の点灯義務は？ 普通自転車2台で並走できる？',
    expected: ['cyclelamp', 'sidebyside'],
    fields: {
      cyclelamp: {
        phase: 'night',
        sight: null,
      },
      sidebyside: {
        formation: 'pair',
        permission: null,
      },
    },
  },
  {
    question: '信号交差点で自転車はどう右折する？ 自転車で横断歩道を渡るときは降りるの？',
    expected: ['cycleturn', 'cyclecross'],
    fields: {
      cycleturn: {
        direction: 'right',
        corner: null,
      },
      cyclecross: {
        band: null,
        interference: null,
      },
    },
  },
  {
    question:
      '普通自転車で自転車道のある道路から他の車道を横断したい。自転車横断帯が交差点にあるときは必ず通る？',
    expected: ['cyclepath', 'cyclecross'],
    fields: {
      cyclepath: {
        way: 'path',
        reason: 'cross',
      },
      cyclecross: {
        band: null,
        interference: null,
      },
    },
  },
  {
    question: '自転車道が工事で通れない。普通自転車でも交差点で左折するときは左側に寄せる？',
    expected: ['cyclepath', 'cycleturn'],
    fields: {
      cyclepath: {
        way: null,
        reason: null,
      },
      cycleturn: {
        direction: 'left',
        corner: null,
      },
    },
  },
  {
    question: '年収5000万で税金の内訳は？ ブレーキがない自転車で公道を走ってもいい？',
    expected: ['salary', 'cyclebrake'],
    fields: {
      cyclebrake: {
        braking: 'none',
        performance: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '自転車のヘルメットは義務？ 自転車の制動距離の基準は？ 夜道で自転車のライトは必要？',
    expected: ['helmet', 'cyclebrake', 'cyclelamp'],
    fields: {
      helmet: {
        role: null,
      },
      cyclebrake: {
        braking: null,
        performance: null,
      },
      cyclelamp: {
        phase: 'night',
        sight: null,
      },
    },
  },
  {
    question: '車で直進、黄の点滅なら進める？ 夜間に自転車で尾灯なし、反射板は何色ならいい？',
    expected: ['lightphase', 'cyclerear'],
    fields: {
      lightphase: {
        traveler: 'car',
        lamp: 'blinkAmber',
      },
      cyclerear: {
        rearUse: 'off',
        reflector: null,
      },
    },
  },
  {
    question: '幅61センチの自転車は普通自転車？ 自転車で夜間の点灯は必要？ 自転車に反射器材がないと違反？',
    expected: ['cyclefit', 'cyclelamp', 'cyclerear'],
    fields: {
      cyclefit: {
        longCm: null,
        wideCm: 61,
        structure: null,
      },
      cyclelamp: {
        phase: 'night',
        sight: null,
      },
      cyclerear: {
        rearUse: null,
        reflector: null,
      },
    },
  },
]

export const travelExamples: ConsultExample[] = [
  {
    question: '年収5000万のそれぞれの税金と、普通乗用車で走る生活道路の最高速度も知りたい。',
    expected: ['salary', 'speedlimit'],
    fields: {
      speedlimit: {
        zone: null,
        posted: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '車が直進、黄の点滅なら進める？ 運転席のシートベルトは必要？',
    expected: ['lightphase', 'seatbelt'],
    fields: {
      lightphase: {
        traveler: 'car',
        lamp: 'blinkAmber',
      },
      seatbelt: {
        seat: 'driver',
        beltCase: null,
      },
    },
  },
  {
    question: '歩行者は赤点滅で渡れる？ 車の急停止が禁止されるのはいつ？',
    expected: ['lightphase', 'hardbrake'],
    fields: {
      lightphase: {
        traveler: 'walk',
        lamp: 'blinkRed',
      },
      hardbrake: {
        decel: 'stop',
        necessity: null,
      },
    },
  },
  {
    question: '自転車で走りながらスマホの画面を注視するのは違反？ 普通自転車2台で並走できる？',
    expected: ['drivephone', 'sidebyside'],
    fields: {
      drivephone: {
        moving: 'cycle',
        phoneUse: 'screen',
      },
      sidebyside: {
        formation: 'pair',
        permission: null,
      },
    },
  },
  {
    question: '飲酒運転をするおそれのある人に車を貸してもいい？ 後部座席でシートベルトは必要？',
    expected: ['drivealcohol', 'seatbelt'],
    fields: {
      drivealcohol: {
        scene: null,
      },
      seatbelt: {
        seat: 'rear',
        beltCase: null,
      },
    },
  },
  {
    question: 'お酒を飲んだ翌朝、車を運転できる？ 運転中の携帯電話での通話は禁止？',
    expected: ['drivealcohol', 'drivephone'],
    fields: {
      drivealcohol: {
        scene: 'morning',
      },
      drivephone: {
        moving: null,
        phoneUse: null,
      },
    },
  },
  {
    question: '自転車のヘルメットは義務？ 自転車3台で横に並んで走っていい？ 酒気を帯びて自転車に乗れる？',
    expected: ['helmet', 'sidebyside', 'drivealcohol'],
    fields: {
      sidebyside: {
        formation: 'many',
        permission: null,
      },
      drivealcohol: {
        scene: 'cycle',
      },
    },
  },
  {
    question: '標識は40キロです。生活道路の制限速度は？ 後席でシートベルトを締める義務も知りたい。',
    expected: ['speedlimit', 'seatbelt'],
    fields: {
      speedlimit: {
        zone: null,
        posted: null,
      },
      seatbelt: {
        seat: 'rear',
        beltCase: null,
      },
    },
  },
  {
    question:
      '普通乗用車で一般道の中央線あり、標識は40キロです。制限速度は30キロ？ チャイルドシートは何歳まで？',
    expected: ['speedlimit', 'childseat'],
    fields: {
      speedlimit: {
        zone: null,
        posted: null,
      },
      childseat: {
        age: null,
      },
    },
  },
  {
    question:
      '一般道で中央線ありの普通乗用車、最高速度の指定なし、法定速度は？ 走行中の車でスマホを手に持って通話した。違反ですか？',
    expected: ['speedlimit', 'drivephone'],
    fields: {
      speedlimit: {
        zone: 'line',
        posted: 'none',
      },
      drivephone: {
        moving: 'car',
        phoneUse: 'call',
      },
    },
  },
  {
    question: '危険を防ぐためやむを得ず急停止した車は違反になる？ クラクションを鳴らしてよい場合も知りたい。',
    expected: ['hardbrake', 'horn'],
    fields: {
      hardbrake: {
        decel: 'stop',
        necessity: 'unavoidable',
      },
    },
  },
  {
    question: '信号が黄色に変わったら車は直進できる？ 生活道路で標識が40キロです、最高速度は？',
    expected: ['lightphase', 'speedlimit'],
    fields: {
      lightphase: {
        traveler: 'car',
        lamp: null,
      },
      speedlimit: {
        zone: null,
        posted: 'k40',
      },
    },
  },
  {
    question:
      '車の急減速が禁止になるのは？ 後部座席でシートベルトは免除になる？ 走行中の携帯での通話は禁止？',
    expected: ['hardbrake', 'seatbelt', 'drivephone'],
    fields: {
      hardbrake: {
        decel: 'slow',
        necessity: null,
      },
      seatbelt: {
        seat: 'rear',
        beltCase: null,
      },
      drivephone: {
        moving: null,
        phoneUse: null,
      },
    },
  },
  {
    question: '自転車の並進とヘルメットの義務を教えて。年収800万の税金も。',
    expected: ['sidebyside', 'helmet', 'salary'],
    fields: {
      sidebyside: {
        formation: null,
        permission: null,
      },
    },
    gross: 8000000,
  },
  {
    question: '自転車で車道を直進。赤信号なら進める？ 並進可の標識がある道路なら普通自転車2台で並走可能？',
    expected: ['lightphase', 'sidebyside'],
    fields: {
      lightphase: {
        traveler: null,
        lamp: 'red',
      },
      sidebyside: {
        formation: 'pair',
        permission: 'yes',
      },
    },
  },
  {
    question: '原付で走行中に携帯を手で持って通話してもいい？ 酒気を帯びて車を運転したら違反？',
    expected: ['drivephone', 'drivealcohol'],
    fields: {
      drivephone: {
        moving: 'moped',
        phoneUse: 'call',
      },
      drivealcohol: {
        scene: 'drive',
      },
    },
  },
]
export const roadDutyExamples: ConsultExample[] = [
  {
    question: '給与年収5000万円のそれぞれの税金と、信号のない横断歩道の一時停止について教えて',
    expected: ['salary', 'crossyield'],
    fields: { crossyield: { state: null } },
    gross: 50000000,
  },
  {
    question: '運転中に救急車が交差点で近づいたらどう譲る？チャイルドシートは何歳まで必要？',
    expected: ['emergency', 'childseat'],
    fields: { emergency: { place: 'junction', way: null }, childseat: { age: null } },
  },
  {
    question: '赤信号で渋滞した交差点に進入できる？　信号のない踏切で止まる義務も確認したい',
    expected: ['jamblock', 'railstop'],
    fields: { railstop: { signal: 'none', condition: null } },
  },
  {
    question: '横断歩道の手前29.99mで走る車を追い抜ける？ 消火栓から5mでの駐車は？',
    expected: ['crosspass', 'nopark'],
    fields: { crosspass: { distance: 2999, action: null }, nopark: { distance: 500, place: 'hydrant' } },
  },
  {
    question: '歩道がない道は右と左のどちらを歩く？ 歩いて斜め横断してもよい？',
    expected: ['walkedge', 'footcross'],
    fields: { walkedge: { route: null }, footcross: { place: null } },
  },
  {
    question: '踏切の警報機が鳴っているときに入れる？通学通園バスの横を通るときの注意点も。',
    expected: ['railstop', 'schoolbus'],
    fields: { railstop: { condition: 'alarm', signal: null }, schoolbus: { bus: null } },
  },
  {
    question: '信号のない横断歩道で人が見えないとき止まる？ 横断歩道のない交差点で人が横断中なら？',
    expected: ['crossyield', 'unmarked'],
    fields: { crossyield: { state: 'hidden' }, unmarked: { scene: null } },
  },
  {
    question: '歩行者がいる歩道で自転車が徐行する場合と、歩行者に自転車のベルを鳴らす場合は？',
    expected: ['bikefoot', 'horn'],
    fields: { bikefoot: { situation: null }, horn: { use: null } },
  },
  {
    question: '見通しの悪い交差点は徐行する？止まれの停止位置も知りたい',
    expected: ['slowzone', 'stopline'],
    fields: { slowzone: { location: null }, stopline: { sign: null } },
  },
  {
    question: '自転車の右側を通過するときの間隔と速度、横断歩道で止まっている車の前に出る時の注意は？',
    expected: ['bikepass', 'crossblind'],
    fields: { bikepass: { action: null }, crossblind: { signal: null } },
  },
  {
    question: '交差点で右から来る車に道を譲る必要は？ 同乗する子のチャイルドシートも必要？',
    expected: ['junction', 'childseat'],
    fields: { junction: { side: 'right', road: null } },
  },
  {
    question: '自転車で右の路側帯は通れる？自転車のヘルメットの義務も知りたい',
    expected: ['bikestrip', 'helmet'],
    fields: { bikestrip: { strip: 'right', crowd: null } },
  },
  {
    question: '横断歩道の手前約30mでの追い抜きと、交差点の左方優先について',
    expected: ['crosspass', 'junction'],
    fields: { crosspass: { distance: null, action: null } },
  },
  {
    question: '横断歩道の手前30mで追い抜いてもいい？ 横断歩道で止まっている車を抜く場合は？',
    expected: ['crosspass', 'crossblind'],
    fields: { crosspass: { distance: 3000, action: null }, crossblind: { signal: null } },
  },
  {
    question: '歩道を自転車で走っていい条件と、歩道で自転車が徐行する位置を教えて',
    expected: ['sidewalk', 'bikefoot'],
    fields: { sidewalk: { age: null }, bikefoot: { situation: null } },
  },
]
export const divorceExamples: ConsultExample[] = [
  {
    question: '2026年4月1日に離婚。財産分与と年金分割はいつまで？',
    expected: ['assetlimit', 'splitlimit'],
    fields: {
      assetlimit: { divorce: '2026-04-01', applicability: null },
      splitlimit: { divorce: '2026-04-01', applicability: null },
    },
  },
  {
    question: '令和8年3月31日に離婚しました。年金分割・財産分与の請求期限を教えて',
    expected: ['splitlimit', 'assetlimit'],
    fields: { assetlimit: { divorce: '2026-03-31' }, splitlimit: { divorce: '2026-03-31' } },
  },
  {
    question: '子ども二人。離婚後の法定養育費と財産分与の期限は？',
    expected: ['legalcare', 'assetlimit'],
    fields: {
      legalcare: { minors: 2, divorce: null, care: null, arrangement: null },
      assetlimit: { divorce: null },
    },
  },
  {
    question:
      '2026年3月31日に離婚。2026年4月1日に生じた子ども2人の養育費は月18万円。先取特権の上限と年金分割の期限は？',
    expected: ['carepriority', 'splitlimit'],
    fields: {
      carepriority: { arose: '2026-04-01', beneficiaries: 2, due: 180000, applicability: null },
      splitlimit: { divorce: '2026-03-31' },
    },
  },
  {
    question: '法定養育費と先取特権の上限の違いを知りたい。',
    expected: ['legalcare', 'carepriority'],
    fields: {
      legalcare: { divorce: null, minors: null },
      carepriority: { arose: null, due: null, beneficiaries: null },
    },
  },
  {
    question: '2026年6月30日に離婚。子1人の養育費の先取特権はいくらまで？ 財産分与の申立期間も。',
    expected: ['carepriority', 'assetlimit'],
    fields: { carepriority: { arose: null, beneficiaries: 1 }, assetlimit: { divorce: '2026-06-30' } },
  },
  {
    question: '2026年4月10日に離婚。法定養育費の月額と、共同親権で1人で決められる条件を教えて。',
    expected: ['legalcare', 'jointcare'],
    fields: { legalcare: { divorce: '2026-04-10', minors: null }, jointcare: { authority: null, act: null } },
  },
  {
    question: '共同親権で単独行使できる？ 併せて財産分与の期限も知りたい。',
    expected: ['jointcare', 'assetlimit'],
    fields: { jointcare: { act: null }, assetlimit: { divorce: null } },
  },
  {
    question: '年収5000万のそれぞれの税金について教えて。法定養育費は月いくら？',
    expected: ['salary', 'legalcare'],
    fields: { legalcare: { minors: null, divorce: null }, salary: { profile: null } },
    gross: 50000000,
  },
  {
    question: '離婚時の合意分割はいつまでに請求する？ 離婚後の財産分与は何年以内？',
    expected: ['splitlimit', 'assetlimit'],
    fields: { splitlimit: { divorce: null }, assetlimit: { divorce: null } },
  },
  {
    question: '養育費の取決めなし。子供2人の養育費はいくら？ 年金分割の請求期限は？',
    expected: ['legalcare', 'splitlimit'],
    fields: { legalcare: { minors: 2, care: null, arrangement: null }, splitlimit: { divorce: null } },
  },
  {
    question: '令和八年四月一日に離婚した。財産分与と年金分割は何年以内？ 法定養育費はいくら？',
    expected: ['assetlimit', 'splitlimit', 'legalcare'],
    fields: {
      assetlimit: { divorce: '2026-04-01' },
      splitlimit: { divorce: '2026-04-01' },
      legalcare: { divorce: '2026-04-01', arrangement: null },
    },
  },
  {
    question: '2026年4月1日に別居。財産分与の期限と年金分割の請求期間を教えて',
    expected: ['assetlimit', 'splitlimit'],
    fields: { assetlimit: { divorce: null }, splitlimit: { divorce: null } },
  },
  {
    question: '2026年3月31日に離婚した。養育費の先取特権の上限、離婚の財産分与と年金分割の期限は？',
    expected: ['carepriority', 'assetlimit', 'splitlimit'],
    fields: {
      carepriority: { arose: null },
      assetlimit: { divorce: '2026-03-31' },
      splitlimit: { divorce: '2026-03-31' },
    },
  },
  {
    question: '共同親権で単独で決められるの？ 養育費の先取特権の限度額と法定養育費の仕組みの違いは？',
    expected: ['jointcare', 'carepriority', 'legalcare'],
    fields: {
      jointcare: { act: null },
      legalcare: { minors: null },
      carepriority: { beneficiaries: null, arose: null },
    },
  },
  {
    question: '財産分与の申立てはいつまで？ 子の法定養育費と年金分割の期限も知りたい',
    expected: ['assetlimit', 'legalcare', 'splitlimit'],
    fields: { assetlimit: { divorce: null }, legalcare: { minors: null }, splitlimit: { divorce: null } },
  },
  {
    question:
      '離婚成立日は2026年3月31日、養育費の発生日は2026年4月1日。財産分与の期限と養育費の先取特権の上限を知りたい',
    expected: ['assetlimit', 'carepriority'],
    fields: { assetlimit: { divorce: '2026-03-31' }, carepriority: { arose: '2026-04-01' } },
  },
  {
    question:
      '法定養育費の月額は？ 養育費の先取特権の上限は？ 財産分与と年金分割の期限、共同親権で単独行使できる場合も知りたい',
    expected: ['legalcare', 'carepriority', 'assetlimit', 'splitlimit', 'jointcare'],
    fields: {
      legalcare: { minors: null, care: null },
      carepriority: { due: null },
      assetlimit: { divorce: null },
      splitlimit: { divorce: null },
      jointcare: { authority: null },
    },
  },
]
export const residentExamples: ConsultExample[] = [
  {
    question: '住民税の普通徴収の各期額と給与天引きの月額を比較したい',
    expected: ['resbill', 'respay'],
    fields: {
      resbill: {
        annual: null,
        applicability: null,
      },
      respay: {
        annual: null,
      },
    },
  },
  {
    question: '給与天引きの住民税の月額と普通徴収の第1期の金額を比べたい',
    expected: ['respay', 'resbill'],
    fields: {
      respay: {
        annual: null,
      },
      resbill: {
        annual: null,
      },
    },
  },
  {
    question: '転居した年の住民税はどちらの市に払う？ 普通徴収の住民税を4期に分けるといくら？',
    expected: ['resplace', 'resbill'],
    fields: {
      resplace: {
        fiscal: null,
        moved: null,
      },
      resbill: {
        annual: null,
      },
    },
  },
  {
    question: '住民税の給与天引きの月額と、退職時の住民税の一括徴収を確認したい',
    expected: ['respay', 'resexit'],
    fields: {
      respay: {
        annual: null,
      },
      resexit: {
        timing: null,
        balance: null,
        payable: null,
      },
    },
  },
  {
    question: '住民税の年金からの本徴収額と普通徴収の各期額を知りたい',
    expected: ['respension', 'resbill'],
    fields: {
      respension: {
        annual: null,
        provisional: null,
      },
      resbill: {
        annual: null,
      },
    },
  },
  {
    question: '年収5000万の各税と、住民税の普通徴収と給与天引き月額を比較',
    expected: ['salary', 'resbill', 'respay'],
    fields: {
      resbill: {
        annual: null,
      },
      respay: {
        annual: null,
      },
    },
    gross: 50000000,
  },
  {
    question:
      '令和8年1月2日に転居。令和8年度の住民税はどっちに払う？ 住民税の年税額194500円で普通徴収の各期額は？',
    expected: ['resplace', 'resbill'],
    fields: {
      resplace: {
        moved: '2026-01-02',
        fiscal: 2026,
      },
      resbill: {
        annual: 194500,
      },
    },
  },
  {
    question:
      '4月末で退職したら住民税は一括徴収？残額は36000円、5月末までの給与は36001円。任意継続の申請期限も知りたい',
    expected: ['resexit', 'voluntary'],
    fields: {
      resexit: {
        balance: 36000,
        payable: 36001,
        timing: 'winter',
      },
      voluntary: {
        retired: null,
      },
    },
  },
  {
    question: '給与年収5000万円で所得税と住民税を知りたい。3月に退職すると住民税は一括徴収される？',
    expected: ['salary', 'resexit'],
    fields: {
      resexit: {
        timing: 'winter',
        balance: null,
        payable: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '公的年金から住民税が10月にいくら引かれる？一緒に医療費の窓口負担割合を確認したい',
    expected: ['respension', 'copay'],
    fields: {
      respension: {
        annual: null,
        provisional: null,
      },
    },
  },
  {
    question: '年収5000万円の手取りは？転居した年の住民税はどっちの市に払う？',
    expected: ['salary', 'resplace'],
    fields: {
      resplace: {
        moved: null,
        fiscal: null,
      },
    },
    gross: 50000000,
  },
  {
    question: '12月に退職、住民税は一括徴収の申出なし。給与天引きの住民税は6月と7月でいくら違う？',
    expected: ['resexit', 'respay'],
    fields: {
      resexit: {
        timing: 'absent',
        balance: null,
        payable: null,
      },
      respay: {
        annual: null,
      },
    },
  },
  {
    question: '住民税の年税額19万4500円を普通徴収で4回に分けたい。贈与税の基礎控除も教えて',
    expected: ['resbill', 'gift'],
    fields: {
      resbill: {
        annual: 194500,
      },
    },
  },
  {
    question: '令和8年度の住民税、引っ越したらどの市で課税？転入届はいつまで？',
    expected: ['resplace', 'movein'],
    fields: {
      resplace: {
        fiscal: 2026,
        moved: null,
      },
    },
  },
]

export const compoundExamples = [
  ...spellingBaseline,
  ...sharedExamples,
  ...roadExamples,
  ...workplaceExamples,
  ...parentBenefitExamples,
  ...parentingExamples,
  ...inheritanceTaxExamples,
  ...successionExamples,
  ...medicalExamples,
  ...insuranceExamples,
  ...roadDutyExamples,
  ...travelExamples,
  ...cycleExamples,
  ...expiredTripExamples,
  ...parkingExamples,
  ...lossExamples,
  ...reliefExamples,
  ...spacingExamples,
  ...velocityExamples,
  ...offencesExamples,
  ...creditsExamples,
  ...mobileExamples,
  ...permitExamples,
  ...fixedExamples,
  ...roadlaneExamples,
  ...lightingExamples,
  ...passingExamples,
  ...movementExamples,
  ...feeExamples,
  ...billingExamples,
  ...exchangeExamples,
  ...visitorExamples,
  ...internationalExamples,
  ...dailyExamples,
  ...rejobExamples,
  ...weekExamples,
  ...payMonthExamples,
  ...expenseExamples,
  ...wardenExamples,
  ...tickettimeExamples,
  ...ticketExamples,
  ...garageExamples,
  ...roadsideExamples,
  ...occupationExamples,
  ...employerExamples,
  ...copiesExamples,
  ...cargoExamples,
  ...householdsExamples,
  ...collectionExamples,
  ...insolvencyExamples,
  ...workDialogueExamples,
  ...averageExamples,
  ...digitalExamples,
  ...lectureExamples,
  ...licenceExamples,
  ...renewalExamples,
  ...incidentExamples,
  ...servicesExamples,
  ...accidentExamples,
  ...filingExamples,
  ...equalityExamples,
  ...workProtectionExamples,
  ...mobilityExamples,
  ...divorceExamples,
  ...residentExamples,
]
