import type { Guide } from './guides.ts'
import { increaseTax, differentAdditions } from './provision-questions.ts'
import {
  maternity,
  dependentIncome,
  taxResidence,
  foreignStatus,
  station,
  historical,
  payout,
  housingPay,
  completion,
  acquisition,
  seller,
  disclosure,
  young,
  information,
  deferredGift,
  waiver,
} from './plan/context-goals.ts'

// Each answer describes what the cited institution established on its
// stated facts. Do not generalize examples into an individual assessment.
export const contextGuides: Guide[] = [
  {
    id: 'surcharge-waiver',
    topic: waiver,
    goal: increaseTax,
    excludeClause: differentAdditions,
    title: '代襲するはずだった人が相続を放棄し、遺贈で取得したときは？',
    answer:
      '国税庁の事例では、代襲相続人となる直系卑属が相続放棄後に遺贈で財産を取得した場合、相続税額の2割加算があります。放棄した人は、代襲して相続人になった人を対象外とする規定に含まれません。',
    limit:
      '相続を放棄した人がすべて加算の対象になるわけではありません。被相続人との続柄と、遺贈などで取得した財産を確認してください。',
    refs: ['estate.18'],
    sources: ['renouncedHeir'],
  },
  {
    id: 'retirement-bill',
    topic: /退職(?:慰労)?金|退職手当|退職所得/,
    goal: /手形/,
    excludeClause: /手形割引|約束手形の?振出人/,
    title: '退職金の一部を手形で受け取るときの源泉徴収',
    answer:
      '退職金の一部を現金、残りを後日支払う手形で渡した国税庁の事例では、手形の部分は原則として支払期日に支払ったものと取り扱います。',
    limit:
      '手形を振り出しただけでは通常は支払債務が消滅しないためです。税額は分割払に準じる取扱いを確認してください。',
    refs: ['income.199'],
    sources: ['payBill'],
  },
  {
    id: 'employment-transition',
    topic: /高年齢者雇用確保措置|継続雇用制度|再雇用制度/,
    goal: /経過措置/,
    title: '継続雇用の対象を限定できた経過措置は終了しています',
    answer:
      '従来の経過措置の対象年齢は男女共通でした。厚生年金の支給開始年齢の引上げ日程とは区別します。この経過措置は2025年3月31日に終了しました。',
    limit:
      '65歳までの雇用確保措置には、定年の引上げ、継続雇用制度、定年の廃止があります。経過措置の終了だけで一律に定年が65歳に変わったわけではありません。',
    refs: ['elder.9'],
    sources: ['transitionEnd', 'ageTransition', 'pensionEmployer'],
  },
  {
    id: 'birth-income',
    topic: maternity,
    goal: dependentIncome,
    excludeClause: /民間保険|民間の|会社独自|就業規則|海外の保険/,
    title: '配偶者の所得に出産手当金や出産育児一時金を含める？',
    answer:
      '健康保険法に基づく出産手当金と出産育児一時金は非課税です。配偶者控除の判定に使う配偶者の合計所得金額には含めません。',
    limit:
      '勤務先が独自に払う給与や手当は別に確認します。医療費控除で医療費から差し引くかどうかも、所得の判定とは別です。',
    refs: ['health.62', 'health.101', 'health.102', 'income.83'],
    sources: ['spouseIncome'],
  },
  {
    id: 'spouse-year',
    excludeClause: /配偶者(?:が|の|は|を).{0,12}(?:死亡|亡くな)|(?:妻|夫)(?:が|は)死亡/,
    topic: /準確定申告|死亡.{0,16}(?:年末|配偶者控除)|年の中途で.{0,8}死亡/,
    goal: /配偶者(?:特別)?控除|控除対象配偶者/,
    title: '年の途中で亡くなった納税者の配偶者控除と年末の扶養控除',
    answer:
      '死亡した納税者の配偶者控除は死亡時の状況で確認し、配偶者の合計所得金額は年末までを見積もります。その後、同じ年に別の納税者の扶養親族などの要件を満たせば、その人も控除の対象にできる場合があります。',
    limit:
      '亡くなったのが納税者本人の場合です。配偶者が亡くなった場合や、通常の年末時点で複数の納税者が同じ人について控除を受けようとする場合と区別します。国税庁のQ3とQ3-2を確認してください。',
    refs: ['income.83', 'income.84', 'income.85'],
    sources: ['spouseIncome'],
  },
  {
    id: 'surcharge-deferred',
    topic: deferredGift,
    goal: increaseTax,
    excludeClause: differentAdditions,
    title: '相続時精算課税と相続税額の2割加算',
    answer:
      '国税庁の事例では、贈与者の養子になった孫が相続時精算課税を使った場合、原則としてその財産についても2割加算があります。親の先死亡などでその孫が代襲相続人になった場合は加算しません。',
    limit:
      '贈与時と相続時の続柄が違う場合などに例外があります。財産ごとの取扱いが必要なため、通常の加算率の判定は行いません。',
    refs: ['estate.18'],
    sources: ['deferredIncrease', 'adoptionTax'],
  },
  {
    id: 'surcharge-branch',
    topic: /一親等|直系卑属|甥|おい(?:は|の|に)|姪|めい(?:は|の|に)|兄弟姉妹の?子/,
    goal: increaseTax,
    excludeClause: /相続時精算課税|相続[をの]?放棄|取得費加算|延滞税|加算税/,
    title: '誰に代わって相続したかで2割加算の扱いが変わります',
    answer:
      '子の系統で代襲相続した孫などは原則として加算の対象外です。亡くなった人の兄弟姉妹に代わって相続した甥・姪は、代襲でも通常は加算の対象です。',
    limit:
      '相続人というだけでは決まりません。亡くなった人との親子関係、養子縁組、代襲の経路を確認してください。甥や姪が養子にもなっている場合などは個別に確認します。',
    refs: ['estate.18'],
    sources: ['indirectHeir', 'adoptionTax'],
  },
  {
    id: 'income-residence',
    topic: station,
    goal: taxResidence,
    excludeClause:
      /(?:父|母|妻|夫|息子|娘|配偶者)(?:が|は)(?:非居住者|海外)|非居住者の(?:父|母|妻|夫|子|配偶者)/,
    title: '海外勤務の予定期間が変わったら居住者区分は？',
    answer:
      '所得税では、国内に住所があるか、引き続き1年以上国内に居所がある人が居住者です。国税庁の海外勤務の期間が変わった事例では、事情が変わった時に区分を判定し直し、過去にさかのぼって変更しません。',
    limit:
      '予定期間だけで一律には決まりません。生活の本拠、勤務の契約、家族の状況や租税条約を確認してください。国内の給与だけを想定した試算は使えません。',
    refs: ['income.2'],
    sources: ['foreignYear', 'taxResidence'],
  },
  {
    id: 'income-nonresident',
    topic: foreignStatus,
    goal: /課税所得|年収|給与|所得税|住民税|税金|国内源泉所得|居住者の区分/,
    exclude:
      /(?:出国|帰国|海外勤務|海外赴任|駐在|国外勤務).{0,120}(?:納税義務者|非居住者)|(?:父|母|妻|夫|息子|娘|配偶者)(?:が|は)(?:非居住者|海外)|(?:非居住者|海外在住)の(?:父|母|妻|夫|子|配偶者)|非居住者ではな|保育料|保育利用料|非課税世帯|児童手当|(?:日本|国内)(?:の居住者|居住者|に住|在住)/,
    title: '非居住者の所得税は課税される範囲が異なります',
    answer:
      '日本の所得税では、国内に住所があるか、引き続き1年以上国内に居所がある個人を居住者といいます。非居住者に日本で課される所得税は国内源泉所得に限られます。',
    limit:
      '実際の住所や勤務場所、収入の内容と租税条約などを確認してください。年収の数字だけでは納税額を決められません。',
    refs: ['income.2', 'income.161'],
    sources: ['taxResidence'],
  },
  {
    id: 'income-history',
    topic: /所得税/,
    goal: historical,
    excludeClause: /制度改正|住民税の歴史|法人税の歴史|消費税の歴史|特別所得税|定額減税/,
    title: '所得税が始まったのはどこ？',
    answer:
      '国税庁の税務大学校は、イギリスでの創設を所得税の始まりと紹介しています。日本での導入は明治20年（1887年）です。',
    limit: '制度の沿革についての資料です。過去の課税額や年度別の税率の計算は含みません。',
    refs: [],
    sources: ['taxHistory'],
  },
  {
    id: 'officer-pay',
    topic: payout,
    goal: /役員退職慰労金|取締役|監査役|在職中の役員|役員の?退職(?:慰労)?金/,
    excludeClause:
      /源泉徴収|支払期日|手形|株主総会の?決議(?:の?要件|で必要な票)|退職所得控除|相続税|死亡退職/,
    title: '役員が在職中に受け取った退職慰労金は退職所得？',
    answer:
      '国税庁の事例では、制度の廃止で慰労金を打ち切り支給しても、役員が退任せず、退職に準じる職務変更等の事実もなければ給与所得です。',
    limit:
      '株主総会で支給を決めたことだけでは決まりません。実際の退任の有無や役割・職務の変化を確認してください。法人側の損金の判定は含みません。',
    refs: ['income.28', 'income.30'],
    sources: ['officerPay'],
  },
  {
    id: 'minor-bonds',
    topic: /個人向けの?国債/,
    goal: young,
    excludeClause: /相続税|贈与税|利子|利息|中途換金|償還/,
    title: '未成年者も個人向け国債を購入できますか？',
    answer:
      '財務省は個人向け国債の購入者に年齢制限を設けていません。親権者の同意の要否など、手続きは取扱金融機関ごとに異なります。',
    limit:
      '口座の開設や必要書類は購入を希望する金融機関で確認してください。特定の取引が有効かの判断は含みません。',
    refs: [],
    sources: ['personalBonds'],
  },
  {
    id: 'joint-disclosure',
    topic: disclosure,
    goal: /親が単独|一人の親|片方の親|片親|連名|両親(?:の|が|から)|父母(?:の|が|から|双方)|親権者(?:の)?双方/,
    excludeClause: /民間事業者|裁判記録|会社法|株主|弁護士会照会/,
    title: '子どもの情報開示に両親の連名は必要？',
    answer:
      '行政機関等への開示請求では、法定代理人の親権者が婚姻中の父母でも、すべての場合に父母の連名を要求することはできません。',
    limit:
      '本人と親権者の利益が相反する疑いがあるときなどは、ほかの人への照会が認められる場合があります。開示できる内容や代理権の確認は別です。',
    refs: [],
    sources: ['parentsTogether'],
  },
  {
    id: 'child-data',
    topic: information,
    goal: /(?:子供|子ども|こども|未成年|児童|何歳|(?<!\d)1[0-7]歳).{0,40}(?:同意|親の許可)|(?:同意|親の許可).{0,25}(?:何歳|子ども|未成年)/,
    excludeClause: /医療行為|手術|診療契約|開示請求|売買契約|労働契約|養子縁組/,
    title: '子どもの個人情報の取扱いに保護者の同意が必要な年齢は？',
    answer:
      '本人の同意が必要な個人情報の取扱いで、子どもが同意の結果を判断できない場合は法定代理人等の同意を得ます。判断できる年齢は個人情報の内容や事業の性質で変わります。',
    limit:
      '個人情報保護委員会の一般的な目安は、12〜15歳の間の年齢を境にそれ以下の子どもです。法律で一律に15歳以下と決まっているわけではありません。契約や医療行為の同意は別です。',
    refs: [],
    sources: ['dataConsent'],
  },
  {
    id: 'alcohol-seller',
    topic: seller,
    goal: /20歳未満|二十歳未満|(?<!\d)1\d歳|未成年|年齢確認|身分証|(?:酒|ビール).{0,9}何歳/,
    excludeClause: /酒税の?額|免許の?取得|運転|健康被害/,
    title: '20歳未満の飲酒を防ぐために販売側が確認すること',
    answer:
      '20歳未満の人が飲むと知っている場合、営業者は酒類を販売・提供できません。年齢確認などの必要な措置も求められます。',
    limit:
      '国税庁は売場での表示、年齢確認、酒類販売管理者の選任や研修などを案内しています。個別の罰則や免許の判断は含みません。',
    refs: ['drinking.1.3', 'drinking.1.4'],
    sources: ['alcoholSales'],
  },
  {
    id: 'practice-expense',
    topic: /社会保険診療報酬.{0,20}特例|医業.{0,15}概算経費/,
    goal: /手付金|解約金/,
    title: '診療報酬の特例を使ったとき、戻らない手付金は別に経費にできる？',
    answer:
      '国税庁の医院用地の例では、業務上必要な解約でも、社会保険診療報酬に対応する分は特例で計算した必要経費に含まれます。重ねて経費に計上できません。',
    limit:
      '自由診療の収入もあれば合理的に区分し、自由診療に対応する分はその必要経費に算入できます。解約の理由や対象事業を確認してください。',
    refs: [],
    sources: ['medicalCosts'],
  },
  {
    id: 'company-housing',
    topic: housingPay,
    goal: /管理費|保守料|共用部分.{0,3}電気|共益費/,
    excludeClause: /修繕積立|賃貸借契約の?期間|原状回復/,
    title: '借り上げた役員社宅の賃料に管理費が含まれるとき',
    answer:
      '国税庁の事例では、家主に払う賃料にエレベーター保守料や共用部分の電気料などが含まれるときは、その総額で通常の賃貸料の額を計算して差し支えないとしています。',
    limit:
      '役員に貸す借り上げ社宅についての取扱いです。個人の光熱費や別途請求される費用は同じ条件とは限りません。',
    refs: [],
    sources: ['executiveRent'],
  },
  {
    id: 'building-acquired',
    topic: completion,
    goal: acquisition,
    excludeClause: /株式|土地のみ|自動車|相続で|会計基準/,
    title: '未完成のマンションを契約した場合の取得日は？',
    answer:
      '所得税の取得時期について、完成前に売買契約を結んだマンションの取得日は、国税庁の事例では建築完了の日以降です。契約を結んだ日までさかのぼりません。',
    limit:
      '実際の引渡日、契約の効力発生日、建築完了の日を確認します。完成前の契約についての説明です。契約の有効性や登記の日付の判断は含みません。',
    refs: [],
    sources: ['completion'],
  },
  {
    id: 'employment-adjustment',
    topic: /雇用調整助成金/,
    goal: /雇用保険|フリーランス|休業|対象|条件|要件|使え|利用|もらえ|適用|申請/,
    excludeClause: /不正受給|返還|緊急雇用安定助成金|特例措置/,
    title: '雇用調整助成金は雇用保険の加入状況を確認します',
    answer:
      '通常の雇用調整助成金は、雇用保険の適用事業所が被保険者に行う休業などを支援する制度です。業務委託で働く人への補償が当然に助成対象になるわけではありません。',
    limit:
      '実際の雇用関係や被保険者資格のほか、生産量などの減少、雇用の状況、労使協定を確認します。過去の特例や他の助成金の可否は労働局等で確認してください。',
    refs: ['employment.62'],
    sources: ['jobAdjust'],
  },
]
