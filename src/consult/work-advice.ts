import type { Guidance } from './guides.ts'
import type { EmploymentKey } from './employment-guides.ts'
import {
  ageRules,
  agencyHours,
  agencyPay,
  dispatchedEnd,
  fixedOvertime,
  heldBack,
  managerPay,
  ruleMissing,
  salesWork,
  speakerDecision,
  strongPressure,
  switching,
  workTrial,
  workerPress,
} from './plan/work-situations.ts'
import { companyOperating, fundPrecaution, insolvencyRequests } from '../router/insolvency.ts'
export const workAdvice = {
  'fund-desk': {
    title: '未払いの記録を用意し、倒産の手続に合わせて相談できます',
    answer:
      '倒産のおそれがある段階では、まだ立替払を受けられるとは限りません。給与明細、通帳、勤務記録、退職日が分かる書類などを手元に残してください。裁判所で手続が始まった場合は破産管財人などに未払額等の証明を求めます。証明が得られないときや中小企業の事実上の倒産が疑われるときは、勤務先の所在地を管轄する労働基準監督署に早めに相談してください。',
    limit:
      '事実上の倒産の認定申請は退職翌日から6か月以内です。倒産の認定と本人ごとの金額等の確認は別です。立替払請求は開始決定・命令や倒産認定の翌日から2年以内に労働者健康安全機構へ。確認書類を待つ間も期限に注意してください。個人名や書類の画像は入力不要です。',
    refs: [
      'wageSecurity.7.1',
      'wageSecurityRules.9.2',
      'wageSecurityRules.9.4',
      'wageSecurityRules.12.1',
      'wageSecurityRules.17.1',
      'wageSecurityRules.17.2',
      'wageSecurityRules.17.5',
    ],
    sources: ['fundOffice', 'fundOverview', 'wageDue'],
  },
  'job-terms': {
    title: '求人票と契約時の労働条件を見比べます',
    answer:
      '募集時に賃金や労働時間などの表示が必要です。労働契約を結ぶときには、契約期間、仕事・就業場所と変更の範囲、勤務時間・休日、賃金、退職などの重要事項を改めて明示します。原則は書面の交付で、本人が希望すれば印刷できる電子メールなども使えます。',
    limit:
      '求人票や面接時の説明を保存し、違う点は契約前に書面で確認してください。有期契約では更新の有無、判断基準や更新上限も確認します。応募時点で契約が成立したかは個別に検討します。',
    refs: ['labor.15.1', 'workrules.5.1', 'workrules.5.3', 'workrules.5.4'],
    sources: ['hiringTerms', 'hiringChange'],
  },
  'job-offer': {
    title: '内定通知や誓約書で、契約が成立したかを確認します',
    answer:
      '採用の経緯や書類によって、入社日を定め、一定の場合の取消しを留保した労働契約が成立していることがあります。この場合、採用時には把握できなかった事情などに基づき、取消しが客観的に合理的で社会通念上相当と認められる必要があります。',
    limit:
      '内々定との区別や経営状況だけでは結論は出ません。通知書・誓約書・連絡の記録を保存し、取消しの理由を確認してください。総合労働相談コーナーにも相談できます。',
    refs: ['contract.6.1', 'contract.16.1'],
    sources: ['offerWithdraw', 'laborDesk'],
  },
  'manager-hours': {
    title: '肩書と権限を分け、深夜の割増も確認します',
    answer:
      '管理職という呼び名だけでは判断できません。職務や権限、出退勤の裁量、賃金などの待遇から、経営者と一体的な立場かを確認します。労基法上の管理監督者には労働時間・休憩・休日の規定は適用されませんが、深夜の割増は原則22時から翌5時まで25％以上です。',
    limit:
      '実態が該当しなければ通常の時間外・休日の規定も確認します。日曜が法定休日か、手当に何が含まれるかは勤務表や賃金規程で確認してください。',
    refs: ['labor.41.1', 'labor.37.1', 'labor.37.4', 'labor.35.1'],
    sources: ['managerStatus', 'managerNight'],
  },
  'field-hours': {
    title: '外回りでも、時間の把握が難しい場合に限ります',
    answer:
      '事業場の外で働き、労働時間を算定しにくいときに、原則として所定労働時間を働いたとみなします。通常それを超える時間が必要な仕事なら、通常必要な時間が基準です。労使協定でこの時間を定める場合もあります。',
    limit:
      '上司が同行して管理する場合や、その都度具体的な指示を受ける場合などは、実際の時間を把握できる可能性があります。訪問記録、指示、帰社時刻や社内作業の時間も残してください。',
    refs: ['labor.38_2.1', 'labor.38_2.2', 'labor.37.1'],
    sources: ['fieldWork'],
  },
  'overtime-fixed': {
    title: '固定残業代を超えた分は追加で確認します',
    answer:
      '通常の賃金と割増賃金に当たる部分を区別できるか、何時間分でいくらか、どの種類の労働に充てるものかを確認します。必要な割増賃金が固定で支払われた対象分を上回れば、不足分の支払いが必要です。',
    limit:
      '営業手当などの名前や定額であることだけで充当の可否は決まりません。求人票・労働条件通知書、給与明細と始終業の記録を照らし、休日や深夜の分も別に確認してください。',
    refs: ['labor.15.1', 'labor.37.1', 'labor.37.4'],
    sources: ['fixedPremium'],
  },
  'own-resignation': {
    title: '辞める意思を伝えた日と契約期間を確認します',
    answer:
      '期間を定めない雇用では、労働者から一方的に解約を申し入れた場合、民法上は原則、相手に届いてから2週間で終了します。会社の承諾が得られなくても効力が生じ得ます。意思表示と到達日が分かる記録を残してください。',
    limit:
      '合意による退職を申し込んだ場合は別です。有期契約の途中では、やむを得ない事由や契約期間に応じた例外などの確認が必要です。契約書と退職の手続を点検してください。',
    refs: ['civil.97.1', 'civil.627.1', 'civil.628.1'],
    sources: ['voluntaryExit'],
  },
  'work-instruction': {
    title: '雇用が続くか、次の出勤はどうするかを確認します',
    answer:
      '「出勤は不要」と言われた日時、相手の立場、言葉を記録し、雇用契約が終了するのか、いつまで出勤しないのか、賃金はどうなるのかを雇用主に書面で確認してください。働く意思がある場合は、それも伝えて記録を残します。',
    limit:
      '休業なら理由と手当、解雇なら理由・日付と予告、退職の勧めなら本人の意思が論点になります。分からないまま書類を提出する前に、総合労働相談コーナーに相談できます。',
    refs: ['labor.20.1', 'labor.22.2', 'labor.26.1', 'contract.16.1'],
    sources: ['workInvite', 'partShift', 'laborDesk'],
  },
  'temp-structure': {
    title: '雇うのは派遣元、仕事を指示するのは派遣先です',
    answer:
      '派遣では、労働者は派遣元と雇用契約を結び、派遣先の指揮命令を受けて働きます。派遣元と派遣先が結ぶ労働者派遣契約と、本人の雇用契約は別です。',
    limit:
      '雇用期間と派遣期間、指示をする人や業務の範囲を、労働条件通知書と就業条件明示書で確認してください。請負や職業紹介では仕組みが異なります。',
    refs: ['tempWork.2.1', 'tempWork.26.1', 'tempWork.34.1', 'labor.15.1'],
    sources: ['tempStructure'],
  },
  'temp-stop': {
    title: '派遣先での仕事の終了と、派遣元との雇用を分けます',
    answer:
      '派遣先から仕事が終了すると言われても、それだけで派遣元との雇用が終わるわけではありません。派遣元に契約期間、新たな就業先、待機中の賃金や休業手当を確認してください。',
    limit:
      '派遣先都合の派遣契約の解除では、派遣先に新たな就業機会の確保や費用負担など雇用安定のための措置が必要です。派遣元の解雇や有期契約の満了、個別の手当の要件は別に確認します。',
    refs: ['tempWork.2.1', 'tempWork.29_2.1', 'contract.16.1', 'contract.17.1', 'labor.26.1'],
    sources: ['tempStop', 'tempStructure'],
  },
  'temp-hours': {
    title: '派遣の就業条件と、派遣元の36協定を確認します',
    answer:
      '派遣先から時間外や休日の勤務を求められたら、労働条件通知書と就業条件明示書で、勤務時間、休日、残業の有無と範囲を確認してください。法定時間外や法定休日の労働には、原則として派遣元の事業場の36協定の締結・届出が必要です。',
    limit:
      '派遣先も協定の範囲を守る必要があります。指示の記録を残し、派遣元・派遣先の責任者に確認してください。指示に従う義務や割増額は個別の契約や実働によります。',
    refs: ['tempWork.26.1', 'tempWork.34.1', 'tempWork.44.2', 'labor.36.1'],
    sources: ['tempHours'],
  },
  'temp-equality': {
    title: '派遣元が採る待遇決定の方式を確認します',
    answer:
      '派遣先の通常の労働者と比較して待遇を決める方式と、法定要件を満たす労使協定で決める方式があります。後者の賃金は、同種の業務をする一般労働者の平均的な賃金と同等以上であることなどが必要です。',
    limit:
      '派遣元に適用方式や待遇決定で考慮した事項などの説明を求められます。求めたことを理由とする不利益取扱いは禁止されています。方式や手当の目的を確かめずに同じ金額になるとは判断できません。',
    refs: ['tempWork.30_3.1', 'tempWork.30_3.2', 'tempWork.30_4.1', 'tempWork.31_2.4', 'tempWork.31_2.5'],
    sources: ['tempTreat'],
  },
  'rules-list': {
    title: '就業規則には勤務時間、賃金、退職などを定めます',
    answer:
      '始業・終業、休憩、休日、休暇、交替制の扱い、賃金の決定・計算・支払い、締切日と支払日、昇給、退職と解雇の理由などを定めます。退職手当・臨時の賃金・制裁などは、その制度を設ける場合に記載が必要です。',
    limit:
      '常時10人以上かを事業場単位で確認します。作成や変更の際は労働者側の意見聴取、届出、労働者への周知も確認してください。全項目は労働基準法89条で確認できます。',
    refs: ['labor.89.1', 'labor.90', 'labor.106.1'],
    sources: ['wagePenalty', 'reg2'],
  },
  'strike-steps': {
    title: '公益事業の争議行為には事前通知が必要です',
    answer:
      '運輸、郵便・通信、水道・電気・ガス、医療・公衆衛生など、法令上の公益事業で争議行為をする場合は、原則、少なくとも10日前までに労働委員会と厚生労働大臣または都道府県知事に通知します。',
    limit:
      '組合内の投票とは別の手続です。業種の範囲、通知先、通知の時期や争議行為の正当性は、担当の労働委員会等に確認してください。',
    refs: ['laborRelations.8', 'laborRelations.37.1'],
    sources: ['strikeAction'],
  },
} satisfies Record<string, Guidance>

export function situationalAdvice(q: string, topics: Set<EmploymentKey>) {
  const fund = insolvencyRequests(q)
  const chosen = speakerDecision(q)
  const target = <K extends EmploymentKey>(k: K) => topics.add(k)
  if (
    fundPrecaution(q) ||
    ((fund.has('fundcase') ||
      fund.has('fundwhen') ||
      fund.has('fundend') ||
      fund.has('fundsize') ||
      fund.has('fundsum')) &&
      /書類|手続.{0,5}(?:方法|知り|どう)|申請方法|請求方法|どこに|どこへ|窓口|問合|問い合わせ|連絡先|相談|貰えま?せん|もらえま?せん|もらえな|支払われな|払ってくれな|どうしたら|どうすれば|行方不明|夜逃げ|もらってな|どうしよう|準備|証明書|証明が/.test(
        q,
      ))
  )
    target('fund-desk')
  if (
    !fund.size &&
    !/退職|辞め|最低賃金|遅延|倒産|破産|残業代|賃金台帳|給与明細|給料日を過ぎてもらえる|振り込まれた/.test(
      q,
    ) &&
    /給料日|給与支払日|給料|賃金|バイト代|給与/.test(q) &&
    /(?:給料日|給与支払日).{0,12}(?:払ってくれな|払われな|振り?込まれな|入らない|入って(?:いない|ない))|(?:給料|給与|バイト代|賃金).{0,7}(?:が未払い|未払いです|が振り?込まれな|がもらえません|がもらえない)/.test(
      q,
    )
  )
    target('labor-hotline')
  if (
    companyOperating(q) &&
    /給料|給与|賃金|バイト代/.test(q) &&
    /未払い|もらえな|払って|遅れ|滞って|出ません|払われ|振り込まれ/.test(q)
  )
    target('labor-hotline')
  if (dispatchedEnd(q)) {
    target('temp-stop')
    if (!/派遣元.{0,15}(?:解雇|雇い?止め)|雇用契約.{0,10}(?:解雇|終了)/.test(q)) {
      topics.delete('dismissal-validity')
      topics.delete('economic-dismissal')
    }
  }
  if (chosen === 'suspend' || chosen === 'unknown' || chosen === 'invite') {
    topics.delete('dismissal-validity')
    topics.delete('dismissal-days')
  }
  if (chosen === 'ending' || workerPress(q)) target('dismissal-validity')
  if (chosen === 'economic' || (/人員整理|人員削減/.test(q) && /解雇/.test(q))) target('economic-dismissal')
  if (chosen === 'unknown') target('work-instruction')
  if (chosen === 'invite' || strongPressure(q)) target('labor-desk')
  if (
    heldBack(q) ||
    (/相殺/.test(q) &&
      q.split(/[。!?;]/).some((c) => /相殺/.test(c) && /給料|給与|賃金|バイト代/.test(c)) &&
      /使用者|会社|賠償|債権|債務|借金/.test(q) &&
      !/税|相続|差し?押さ|退職所得|法人|労災|代位/.test(q))
  )
    target('pay-method')
  if (
    fund.has('funditem') &&
    !/賃金の支払い|賃金支払の原則|相殺|減給|罰金|給与から|天引き|控除する|何回/.test(q)
  )
    topics.delete('pay-method')
  if (ruleMissing(q)) target('work-access')
  if (
    switching(q) ||
    (/フリーランス(?:って|とは|の働き方|はどんな)|業務委託(?:とは|ってどんな)/.test(q) &&
      !/税|年金|保険|副業/.test(q))
  )
    target('work-relation')
  if (ageRules(q)) target('continued-employment')
  if (managerPay(q)) target('manager-hours')
  if (fixedOvertime(q)) target('overtime-fixed')
  if (salesWork(q)) target('field-hours')
  if (agencyHours(q)) target('temp-hours')
  if (agencyPay(q)) target('temp-equality')
  if (
    /労働者派遣|人材派遣|派遣社員|派遣労働|派遣の仕事|派遣で働|派遣(?:という|と言う|っていう)|派遣[」』]|派遣(?:って|とは|の働き方)/.test(
      q,
    ) &&
    /誰が雇|どこ.{0,4}雇用|どういう|どのよう|雇用主|仕組み|しくみ|派遣(?:社員|労働者)?とは|どこ.{0,6}違|何が違|どんな働き|どう違|どう働/.test(
      q,
    ) &&
    !/同一|労使協定|待遇差|均衡|指名|事前面接|社会保険|派遣切り|派遣期間|税金|最低賃金/.test(q)
  )
    target('temp-structure')
  if (
    /(?:就職|採用|求人|仕事|勤務先|入社|会社)(?:の)?内(?:々)?定|内(?:々)?定.{0,8}会社/.test(q) &&
    /取消|取り消|撤回|破棄|白紙|なかったことに/.test(q) &&
    !/辞退|取り消したい|保育園|入学|入居|住宅ローン|査証/.test(q)
  )
    target('job-offer')
  if (
    /労働条件通知書|求人(?:票|広告|情報|に)|面接|採用時|採用通知|雇用契約書|労働契約書|募集条件|労働条件.{0,5}明示/.test(
      q,
    ) &&
    /明示|メールで|電子交付|もらえませ|渡されませ|時給が違|賃金が違|説明が違|勤務地が違|条件が違|労働時間が違|勤務時間が違|給与が違|記載|書面|交付|もらえな|渡されな|不明|はっきりしな|書いてな|説明がな|分から|わから|どんな|何を|必要|雇用条件|内容が違/.test(
      q,
    ) &&
    !/求人広告詐欺|面接交渉|面接交流|入学|高校受験|保育所|派遣条件|差別|採用内定|履歴書|面接で(?:聞|尋ね)|離職票|解雇理由/.test(
      q,
    ) &&
    (/賃金|時給|労働時間|給料|休日|勤務地|業務内容|就業場所|契約期間|給与|勤務時間|更新上限/.test(q) ||
      /労働条件通知書|労働条件.{0,6}明示|雇用契約書|労働契約書/.test(q))
  )
    target('job-terms')
  if (
    /会社|勤務先|バイト|雇用|正社員|退職(?:届|願|したい|を申し|の意思|の申)|辞表|職場|従業員|仕事を辞め/.test(
      q,
    ) &&
    /退職|辞め|やめさせて|退社|辞表/.test(q) &&
    /辞めさせてくれな|辞められな|辞めさせてもらえな|受理(?:し|され|してくれ)な|受け[取と]ってくれな|引き?[止留]め|(?:承認|承諾).{0,6}(?:必要|くれな|得られな|もらえな)|拒否(?:さ|し)|何(?:日|週|か月|ヶ月)前|退職できないと|退職を認めな|辞めさせないと言/.test(
      q,
    ) &&
    !/会社を辞めさせられ|退職勧奨|解雇|クビ|退職金|退職証明書|損害賠償|離職票|退職届を出せ|妊娠.{0,9}退職させ|公務員|有給|休暇|育休|育児休業/.test(
      q,
    )
  )
    target('own-resignation')
  if (
    /就業規則/.test(q) &&
    /記載事項|何を(?:定め|書|記載)|どんな内容|必要な項目|載せる.{0,3}(?:項目|内容)|盛り?込む/.test(q) &&
    !/労使協定|意見書|特別条項/.test(q)
  )
    target('rules-list')
  if (/争議行為|ストライキ|同盟罷業/.test(q) && /公益事業|予告通知|何日前|通知先|事前の届出|事前通知/.test(q))
    target('strike-steps')
  if (
    /外国人(?:労働者|従業員|を雇|の雇用)|外国籍(?:の)?(?:労働者|従業員)|労働相談.{0,5}(?:通訳|外国語|母語)/.test(
      q,
    ) &&
    /相談|どこに聞|窓口|ダイヤル/.test(q) &&
    !/ビザ|査証|在留資格|不法就労|外国人雇用状況届|税金|年金相談/.test(q)
  )
    target('labor-desk')
  if (
    /就業規則/.test(q) &&
    /パート(?:タイム)?(?!ナー)|有期雇用|短時間労働者/.test(q) &&
    /作成|作ら|作る/.test(q) &&
    !/育休|育児|介護休業/.test(q)
  )
    target('part-rules')
  if (
    /(?:年次)?有給休暇|有休|年休/.test(q) &&
    /どう(?:やって|すれば).{0,9}(?:取[れる]|取得)|取得の手続|申請の仕方/.test(q) &&
    !/給付|時間単位|計画年休/.test(q)
  )
    target('leave-timing')
  if (/(?:本人|従業員|契約社員|労働者|パート)から(?:の|契約)?更新(?:の)?(?:拒否|しな)/.test(q)) {
    topics.delete('work-renewal')
    topics.delete('renewal-notice')
  }
  if (workTrial(q)) target('trial-grounds')
  if (
    /解雇|クビ/.test(q) &&
    /経歴詐称|経歴を詐称|無許可の副業|理由に解雇|理由で解雇|解雇.{0,5}認められ|突然の解雇/.test(q) &&
    !/経営悪化|雇い?止め|解雇予告|解雇理由証明書/.test(q)
  )
    target('dismissal-validity')
  if (
    /(?:年俸制|年棒制)(?:とは|って何|ってどう|について説明|とはどのよう)/.test(q) &&
    !/税|住民票|契約期間/.test(q)
  )
    target('yearly-salary')
  if (
    /(?:パワー?|セクシュアル|セクシャル|カスタマー|マタニティ)[・ー]?ハラ(?:スメント)?|(?:パワ|セク|マタ|カス)ハラ/.test(
      q,
    ) &&
    /(?:の|へ|への|に対する)?(?:対応|対処)|どこに相談|相談先/.test(q) &&
    !/研修|就業規則|防止措置|事業主の義務/.test(q)
  )
    target('labor-desk')
  if (
    !heldBack(q) &&
    /(?:給料|賃金|バイト代|給与)(?:を|が|の)?(?:支)?払(?:って(?:もらえ|くれ)|われ|ってい)な/.test(q) &&
    !/手当|休業|保険|倒産|最低賃金|働かな|欠勤|控除|出産|残業|時間外|割り?増|管理職|休暇|差押|いつ|支払日/.test(
      q,
    )
  )
    target('labor-hotline')
}
