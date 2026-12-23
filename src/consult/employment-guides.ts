import { staffAdvice } from './staff-guides.ts'
import { staffRequests } from '../router/staff.ts'
import { heldBack } from './plan/work-situations.ts'
import { situationalAdvice, workAdvice } from './work-advice.ts'
import { workplaceHelp } from './plan/workplace-help.ts'
import { workDesks, deskAnswers } from './named-subjects.ts'
import { enrollmentAdvice } from './enrollment-guides.ts'
import { enrollmentGuides } from '../router/enrollment.ts'
import { scenarioAnswers, workScenarios } from './work-scenarios.ts'
import {
  onTrial,
  businessDismissal,
  commonDeduction,
  minEntitlement,
  lostLeavePay,
  telephoneDuty,
} from './plan/employment-context.ts'
import { careAdvice, careAnswers } from './care-guides.ts'
import type { Guidance } from './guides.ts'
import {
  arbitraryDismissal,
  annualPremium,
  changedShift,
  leaveWage,
  noticeTiming,
  partialDesignation,
  postedRules,
  workSwap,
} from './plan/work-questions.ts'

export const employmentAdvice = {
  ...staffAdvice,
  ...careAdvice,
  ...workDesks,
  'shift-change': {
    title: 'シフトが確定した時点と、変更前後の勤務時間を確認します',
    answer:
      'いったん確定した勤務日や勤務時間を変えるには、原則として会社と本人の合意が必要です。雇用契約で約束した勤務日数・時間の下限、シフト表や変更の連絡を確認してください。',
    limit:
      '会社側の責任による休業に当たる場合、一部だけ休業した日も、その日実際に働いた分の賃金が平均賃金の60％に満たなければ差額が休業手当の最低額です。確定前の変更は契約内容などを調べる必要があります。',
    refs: ['contract.8.1', 'labor.26.1', 'labor.12.1'],
    sources: ['shiftOrder', 'partShift'],
  },
  'dismissal-validity': {
    title: '予告や手当だけで解雇の有効性は決まりません',
    answer:
      '解雇には客観的に合理的な理由が必要です。それを欠き、社会通念上相当と認められない解雇は、解雇権の濫用として無効です。業務上のけがなどで療養のため休む期間や産前産後の法定休業と、それぞれの終了後30日間には、別の解雇制限もあります。',
    limit:
      '有期契約の途中では、やむを得ない事由が必要です。解雇に至った事情や他の禁止事由は個別に確認します。ここで確認できる制限期間や予告の日数だけでは、具体的な解雇の有効・無効は判定できません。',
    refs: ['contract.16.1', 'contract.17.1', 'labor.19.1', 'labor.20.1'],
    sources: ['dismiss'],
  },
  'dismissal-days': {
    title: '解雇予告の日数が不足すれば原則として手当が必要です',
    answer:
      '原則は少なくとも30日前の予告です。予告した日の翌日から、休日も含めた暦日で数えます。例えば20日前の予告なら、足りない10日分以上の平均賃金を支払う必要があります。',
    limit:
      '予告しないで即時に解雇する場合は、原則として申渡しと同時に30日分以上の平均賃金を支払います。予告の適用除外や除外認定が関わる場合、解雇自体の有効性は別に確認します。',
    refs: ['labor.20.1', 'labor.20.2', 'labor.21', 'labor.12.1', 'civil.140.1', 'civil.141.1'],
    sources: ['quit', 'dismiss'],
  },
  'shift-swap': {
    title: '事前に休日を入れ替えるのが振替、働いた後に休むのが代休です',
    answer:
      'あらかじめ休日と勤務日を特定し、適法に入れ替えた場合、もとの休日に働いてもそのことだけでは休日労働になりません。後日代休を取っても、すでに行った法定休日労働の割増賃金は必要です。',
    limit:
      '勤務先の規定や振替の時期、どの日が法定休日かを確認します。週をまたいで法定労働時間を超えれば時間外割増が必要になることもあります。ここでは勤務表上の振替を扱います。',
    refs: ['labor.35', 'labor.32', 'labor.37.1', 'workrules.12_2.2'],
    sources: ['holidayTransfer'],
  },
  'work-access': {
    title: '就業規則は職場の労働者に周知する必要があります',
    answer:
      '監督署に届け出ても、従業員が確認できない状態では周知したことになりません。各作業場の見やすい場所への常時掲示・備え付け、書面の交付、各作業場でいつでも内容を確認できる機器の設置などの方法があります。',
    limit:
      '閲覧場所と手順を勤務先に確認してください。人数による作成・届出義務や、規則の変更が契約に及ぼす効力とは別の問題です。',
    refs: ['labor.106.1', 'workrules.52_2.1'],
    sources: ['rulePublic'],
  },
  'pay-method': {
    title: '賃金は原則として本人に全額を毎月一定の日に支払います',
    answer:
      '原則は、通貨で、本人に直接、全額を、毎月1回以上、一定の期日に支払うことです。自社製品などの現物支給は、法令や労働協約に別段の定めがある場合などを除き認められません。額には最低賃金法による下限があります。',
    limit:
      '法令や書面の労使協定に基づく一定の控除には例外があります。共済掛金などを引かれている場合は協定の内容と明細を確認してください。本人の同意を得た口座振込や賞与等の支払時期にも例外があります。',
    refs: ['labor.24.1', 'labor.24.2', 'workrules.7_2.1', 'wage.4.1'],
    sources: ['payRules', 'commonDues', 'payGoods', 'salaryOffset', 'wageDue'],
  },
  'yearly-salary': {
    title: '年俸制でも法定時間外の割増賃金は原則必要です',
    answer:
      '年単位で給与を決めていても、法定労働時間を超えた労働の割増賃金が当然になくなるわけではありません。実際の労働時間と賃金の内訳を確認します。',
    limit:
      '管理監督者など法定時間の規定が適用されない場合があります。固定残業代を含む契約の有効性、深夜労働、未払いの金額は別に確認します。',
    refs: ['labor.32', 'labor.37.1', 'labor.41'],
    sources: ['annualSalary'],
  },
  'remote-hours': {
    title: '在宅勤務でも始業・終業と実際に働いた時間を確認します',
    answer:
      'テレワークでも労働時間の管理が必要です。パソコンの使用記録や入退場記録などが確認材料になります。法定時間外に働かせる場合、原則として36協定の締結・届出と割増賃金の支払いが必要です。',
    limit:
      '機器の稼働時間がすべて労働時間になるわけではありません。指揮命令の状況、働き方に応じた制度や中抜け時間の扱いを確認してください。',
    refs: ['labor.32', 'labor.36.1', 'labor.37.1'],
    sources: ['remoteWork'],
  },
  'leave-wage': {
    title: '年休を取った日の賃金は就業規則などの定めを確認します',
    answer:
      '1日単位の年休では、平均賃金または所定労働時間働いた場合の通常の賃金が原則です。あらかじめ就業規則等で定めた方法を使い、その都度選びません。',
    limit:
      '書面の労使協定があれば、健康保険の標準報酬月額を30で割り法定の端数処理をした額を用いる方法もあります。ここでは個別の支給額は算出しません。',
    refs: ['labor.39.9', 'labor.12.1'],
    sources: ['leavePay'],
  },
  'leave-count': {
    title: '年5日の取得義務には半日を算入し、時間単位の取得は含めません',
    answer:
      '年休が法定で年10日以上付与される人について、本人の請求や計画年休で実際に取った分は、使用者が時季を指定すべき年5日から差し引けます。半日は0.5日と数え、時間単位の取得は差し引けません。',
    limit:
      '使用者は時季について本人の意見を聴き、その意見を尊重するよう努めます。半日単位の希望や勤務先の規定を確認してください。時間単位で取得できる年休の上限とは別の話です。',
    refs: ['labor.39.7', 'labor.39.8', 'workrules.24_6.1', 'workrules.24_6.2'],
    sources: ['halfLeave'],
  },
  'break-split': {
    title: '休憩には、仕事から離れて自由に過ごせる時間が必要です',
    answer:
      '労働時間の途中で休憩を分割することはできます。実際の労働時間が6時間を超えると計45分以上、8時間を超えると計60分以上が必要です。電話対応などで仕事から離れられない時間は休憩に数えません。',
    limit:
      '電話番のため拘束される手待ち時間は労働時間です。待機の指示や実際に仕事から離れられたかを確認します。一斉に与える原則と労使協定等による例外も別に確認します。',
    refs: ['labor.34'],
    sources: ['pause', 'onCall'],
  },
  'minimum-setting': {
    title: '地域別最低賃金は審議会の意見を聴いて決めます',
    answer:
      '労働者・使用者・公益を代表する委員による最低賃金審議会が調査審議します。地域別の額は、生活費、賃金、通常の事業の賃金支払能力を考慮して、一般に都道府県労働局長が決定します。',
    limit: '個人の時給の比較には、勤務先の地域、適用される最低賃金の発効日と対象賃金の確認が必要です。',
    refs: ['wage.9.2', 'wage.10.1', 'wage.22'],
    sources: ['minimum'],
  },
  'minimum-industry': {
    title: '特定最低賃金は地域・業種と対象労働者の範囲を確認します',
    answer:
      '勤務先の都道府県の特定最低賃金について、対象産業と職種、適用が除外される労働者などを確認します。複数の最低賃金が適用される場合は、最も高い額が基準です。',
    limit:
      '業種の名前だけで適用は確定できません。具体的な作業内容などを用意し、都道府県労働局の賃金担当部署か労働基準監督署に確認してください。',
    refs: ['wage.6.1', 'wage.15'],
    sources: ['minimum'],
  },
  'continued-employment': {
    title: '65歳までの雇用確保措置と、個別の退職の効力は区別します',
    answer:
      '65歳未満の定年を設ける事業主には原則として、定年の引上げ、継続雇用制度の導入、定年の廃止のいずれかが必要です。措置がないことだけで個別の定年退職が当然に無効になるとはいえません。',
    limit:
      '希望者が継続雇用の対象となるかや契約内容を確認します。労働条件を変更する選択制度や個人の雇用継続の可否は、制度の実態を踏まえた検討が必要です。',
    refs: ['elder.8.1', 'elder.9.1'],
    sources: ['pensionEmployer'],
  },
  ...enrollmentAdvice,
  ...workScenarios,
  ...workAdvice,
} satisfies Record<string, Guidance>
export type EmploymentKey = keyof typeof employmentAdvice

export function employmentAnswers(q: string, help = workplaceHelp(q), more = staffRequests(q).guides) {
  const topics = new Set<EmploymentKey>()
  if (/外国法|海外勤務|外国の法律|国外で|海外の会社|国家公務員|地方公務員/.test(q)) return topics
  if (help.penalty) topics.add('pay-method')
  if (help.actualHarm || help.transfer || help.minimum || help.pressure) topics.add('labor-desk')
  if (help.trialExit) topics.add('trial-grounds')
  if (help.midTerm) topics.add('fixed-pay')
  if (help.discipline) topics.add('dismissal-validity')
  if (help.mailed) topics.add('dismissal-days')
  if (help.requestedLeave) topics.add('leave-timing')
  if (help.saleLeave) topics.add('leave-buy')
  if (help.breakOutside) topics.add('break-freedom')
  if (help.fixedHours) topics.add('part-rules')
  if (help.parentPressure) topics.add('parent-refusal')
  if (help.substitute) topics.add('shift-swap')
  if (help.renew) {
    topics.add('work-renewal')
    topics.add('renewal-notice')
  }
  for (const k of enrollmentGuides(q)) topics.add(k)
  scenarioAnswers(q, (id) => topics.add(id))
  careAnswers(q, (id) => topics.add(id))
  deskAnswers(q, (id) => topics.add(id))
  if (commonDeduction(q) || (minEntitlement.test(q) && !/保険料|助成金|給付金|補償|平均賃金/.test(q)))
    topics.add('pay-method')
  if (lostLeavePay(q)) topics.add('leave-wage')
  if (telephoneDuty(q)) topics.add('break-split')
  if (changedShift(q)) topics.add('shift-change')
  const dismissal = /解雇|クビ|首に(?:され|なっ)/.test(q)
  if (dismissal && !/離職票|証明書|解雇予告除外認定/.test(q)) {
    if (
      onTrial(q) ||
      businessDismissal(q) ||
      arbitraryDismissal(q) ||
      /有効|無効|正当|不当|許され|自由に|合理的|解雇権|濫用|解雇されますか|解雇できる|クビにできる/.test(q)
    )
      topics.add('dismissal-validity')
    if (
      noticeTiming(q) ||
      /解雇(?:の)?予告(?:の|手当の)?(?:期間の計算|数え方|払う時期|支払[い]?時期|支払日|起算日|何日から)|予告手当.{0,6}いつ払/.test(
        q,
      )
    )
      topics.add('dismissal-days')
  }
  if (
    workSwap(q) ||
    /代休.{0,16}(?:休日手当|割増賃金|休日労働|休日出勤)|休日(?:出勤|労働).{0,14}代休/.test(q)
  )
    topics.add('shift-swap')
  if (help.compensation) topics.delete('dismissal-validity')
  if (postedRules.test(q)) topics.add('work-access')
  if (
    /(?:給料|賃金|給与)(?:の|は|を|の?額や|の?金額や)?(?:支払[い]?方法|払い方|支払い?の原則|支払い?の?5原則|現金で|振り?込(?:み|んで)|全額払い|直接払い|毎月)/.test(
      q,
    ) &&
    !/デジタル|差し?押さえ|時効|残業代|割増賃金|保険料|相続|退職金|申請|控除証明|休業手当/.test(q)
  )
    topics.add('pay-method')
  if (
    q
      .split(/[。!?;]|それと|別件/)
      .some(
        (x) =>
          /賃金|月給|給与|給料|バイト代|時給/.test(x) &&
          /現物(?:支給|給付|で|に)|(?:自社|会社の)(?:製品|商品)(?:で|を|の支給)|商品券で|モノで払/.test(x) &&
          !/給与所得|源泉徴収|確定申告|税金|課税|退職金|所得控除|贈与|評価額|社会保険|標準報酬|算定基礎|役員報酬|賃金台帳|退職所得|福利厚生/.test(
            x,
          ),
      )
  )
    topics.add('pay-method')
  if (annualPremium(q) && !/手取り|所得税|住民税|源泉徴収|雇用保険/.test(q)) topics.add('yearly-salary')
  if (
    /テレワーク|在宅勤務|リモートワーク/.test(q) &&
    /勤怠|始業|終業|労働時間|時間管理|残業(?:代|手当)|時間外労働/.test(q) &&
    !/求人|募集|職探し|副業|申請書|補助金/.test(q)
  )
    topics.add('remote-hours')
  if (leaveWage.test(q) && !/休業手当|失業給付|欠勤控除|標準報酬月額の変更|年休を買/.test(q))
    topics.add('leave-wage')
  if (partialDesignation(q)) topics.add('leave-count')
  if (/休憩(?:時間)?.{0,8}(?:分割|分け[てる]|細切れ)/.test(q) && !/休憩所|駐車場|面会|宿泊|旅館/.test(q))
    topics.add('break-split')
  if (/最低賃金/.test(q) && /誰が|だれが|決定方法|決め方|どのように決|どう決ま|審議会/.test(q))
    topics.add('minimum-setting')
  if (/(?:特定|産業別).{0,10}最低賃金/.test(q) && /該当|適用|業種|どちら|どっち|対象/.test(q))
    topics.add('minimum-industry')
  if (
    /定年/.test(q) &&
    /継続雇用制度/.test(q) &&
    /無効|有効|導入した(?:こと|という)|適法|選択(?:制|する)|要件を満た/.test(q)
  )
    topics.add('continued-employment')
  situationalAdvice(q, topics)
  for (const key of more) {
    // Keep the final-payment rule and its payment explanation together.
    // A hotline is an additional intent only if the reader asks for a contact.
    if (
      key === 'labor-hotline' &&
      topics.has('pay-method') &&
      heldBack(q) &&
      !/窓口|相談|電話|連絡|どこに/.test(q)
    )
      continue
    topics.add(key)
  }
  return topics
}
