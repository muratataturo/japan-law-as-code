import type { Guidance } from './guides.ts'
import {
  fixedPay,
  businessDismissal,
  onTrial,
  forbiddenDismissal,
  movingLeave,
  returnLeave,
  serviceWork,
  partRules,
  renewalEnd,
  wantsNotice,
  buyLeave,
  ownCall,
  rejectedParent,
  careEntry,
} from './plan/employment-context.ts'

export const workScenarios = {
  'fixed-pay': {
    title: '有期雇用の途中で解雇された場合、残りの期間の賃金や損害は個別に確認します',
    answer:
      '期間満了前の解雇には、やむを得ない事由が必要です。その事由が使用者の過失によって生じた場合には、損害賠償が問題になります。',
    limit:
      '残期間の給与全額が一律に支払われるとは限りません。解雇の効力、損害の発生、配置転換などの対応を確認してください。契約更新の拒否とは場面が異なります。',
    refs: ['contract.17.1', 'civil.628.1'],
    sources: ['earlyEnd', 'dismiss'],
  },
  'work-savings': {
    title: '会社は社内預金を強制できません',
    answer:
      '社内預金は、本人の意思で勤務先にお金を預ける仕組みです。会社が貯蓄金を管理するには、労使協定の締結と届出などが必要です。賃金から積立金を引く場合には、賃金控除についての書面による労使協定も必要です。',
    limit:
      '給与明細、本人の申込み、協定や貯蓄金管理規程を確認し、強制された場合などは労働基準監督署等に相談してください。',
    refs: ['labor.18.1', 'labor.18.2', 'labor.24.1'],
    sources: ['savingRules', 'depositMeaning'],
  },
  'trial-grounds': {
    title: '試用期間中も、採用を打ち切る理由の確認が必要です',
    answer:
      '雇用契約が成立していれば、試用中でも理由なく解雇することはできません。採用時には把握できなかった事情や、適性・勤務状況などと就業規則・契約の条件を照らして確認します。',
    limit:
      '試用期間中の人でも、引き続き14日を超えて使用された場合、試用だけを理由に解雇予告の適用から外すことはできません。予告の要否と本採用拒否の有効性は別に確認します。',
    refs: ['contract.16.1', 'labor.21', 'labor.20.1'],
    sources: ['trialDismiss', 'dismiss'],
  },
  'economic-dismissal': {
    title: '経営悪化による整理解雇には、削減の必要性や人選などの検討が必要です',
    answer:
      '裁判例では、人員を減らす必要性、解雇を避けるための努力、対象者を選んだ基準の合理性、説明や協議などの手続が重視されます。',
    limit:
      'まず退職を促す提案か、会社が一方的に契約を終了する通知かを確認します。経営状況だけでは解雇の有効性を決められません。会社の説明、通知書、雇用契約などを整理して労働局等の相談窓口へ。',
    refs: ['contract.16.1'],
    sources: ['dismiss'],
  },
  'dismissal-bans': {
    title: '休業期間の制限に加え、解雇の理由にも禁止事項があります',
    answer:
      '例えば国籍・信条・社会的身分を理由とする解雇、労働組合への加入や正当な組合活動を理由とする解雇などは禁じられます。',
    limit:
      'すべての禁止事由を網羅していません。下の判定は業務上の療養や産前産後の休業に伴う制限期間を対象とします。理由による禁止事由は別に確認してください。',
    refs: ['labor.19.1'],
    sources: ['noDismiss', 'dismiss'],
  },
  'leave-timing': {
    title: '年休は原則、本人が指定した時季に取れます',
    answer:
      '事業の正常な運営を妨げる場合には、使用者が別の時季に変更できます。希望が重なっても先着順だけで断れるとは限りません。退職前の年休を退職日より後に移すことはできません。',
    limit:
      '業務の内容や繁忙の程度、代替要員の確保など具体的な事情を確認します。年休をいつ取るかと、何日付与されるかを分けて考えます。',
    refs: ['labor.39.5'],
    sources: ['paidTiming', 'endLeave'],
  },
  'leave-renewal': {
    title: '定年後の再雇用でも、勤務が実質的に続いていれば年休を引き継ぎます',
    answer:
      '定年の後に同じ会社で嘱託などとして引き続き働く場合、勤務実態に継続性があれば勤務年数を通算し、残っている有効な年休も引き継ぎます。',
    limit:
      '空白期間や勤務の実態から労働関係が途切れている場合などは扱いが異なります。残日数や時効、新しい勤務日数での付与日数は別の確認が必要です。',
    refs: ['labor.39.1'],
    sources: ['paidReturn'],
  },
  'work-relation': {
    title: '委託という契約名だけで、労働者に当たるかは決まりません',
    answer:
      '勤務実態、仕事の指示を断れるか、時間や場所の拘束、指揮監督の有無、報酬が労働の対価かなどを総合して判断します。契約書や実際の指示・勤務記録を照合してください。',
    limit:
      '期間を定めていない雇用なら、労働者からの解約申入れは原則2週間で効力を生じます。委託や有期雇用にも同じ期間が当てはまるとは限りません。契約の性質は個別に確認してください。',
    refs: ['civil.627.1'],
    sources: ['worker', 'serviceWorker'],
  },
  'part-rules': {
    title: 'パートにも、適用される就業規則を用意します',
    answer:
      '就業規則の作成義務は、パートなどを含めて常時10人以上の労働者を使う事業場が対象です。通常の就業規則をパートに適用しない場合は、パート用の規則を別に整えます。',
    limit:
      '共通の規則を適用できる場合もあります。対象者や適用範囲を書き分け、就業規則の作成・変更時の意見聴取や届出も確認してください。',
    refs: ['labor.89.1', 'labor.90.1'],
    sources: ['partRules'],
  },
  'leave-buy': {
    title: '退職時に残った年休の買い取りが一律に義務になるわけではありません',
    answer:
      '退職や時効で消える年休について、会社が任意で金銭を支給することがあります。労働基準法が会社に買い取りを義務づけるものではありません。',
    limit:
      '在職中の年休取得を妨げる扱いは認められません。退職日までに取得できる日と、就業規則や労働契約に支給の定めがあるかを先に確認してください。',
    refs: ['labor.39.5'],
    sources: ['leaveBuy', 'paidSafeguard'],
  },
  'renewal-notice': {
    title: '雇止めの予告は、更新回数と継続期間を確認します',
    answer:
      '有期労働契約を3回以上更新した場合、または採用から1年を超えて継続勤務している場合、使用者は原則として契約満了日の少なくとも30日前までに雇止めを予告する必要があります。',
    limit:
      'あらかじめ更新しない旨を明示していた契約は除かれます。予告の有無だけで更新の可否は決まりません。期間途中の解雇予告手当とも別の問題です。',
    refs: [],
    sources: ['fixedNotice', 'fixedRenew'],
  },
  'break-freedom': {
    title: '休憩時間は原則として自由に使えます',
    answer:
      '使用者は原則として休憩時間を自由に利用させなければなりません。休憩中の私用電話については、仕事から離れて休めるか、場所や機器の使い方に関する社内規程も確認してください。',
    limit:
      '職種による例外や、個別の施設・情報管理ルールの効力までは判断していません。電話番として職務上の応対を求められる場合とは区別します。',
    refs: ['labor.34.3'],
    sources: ['pause'],
  },
  'work-renewal': {
    title: '有期契約の雇止めと無期転換の申込みは別に確認します',
    answer:
      '反復更新で無期雇用と実質的に同じ場合や、更新を期待する合理的な理由がある場合は、満了までに更新を申し込むか、満了後遅滞なく再契約を申し込んでください。拒否に客観的に合理的な理由がなく、社会通念上も相当でないときは、従前と同じ条件で承諾したものとみなされます。',
    limit:
      '更新を望む場合は速やかに意思表示し、契約や更新時の説明の記録を残してください。同じ使用者との有期契約の通算が5年を超える場合などの無期転換には別途申込みが必要です。実際の雇止めの有効性はここでは判定しません。',
    refs: ['contract.19.1', 'contract.18.1'],
    sources: ['fixedRenew', 'dismiss'],
  },
  'parent-refusal': {
    title: '会社に規定がなくても、育児休業を申し出られる場合があります',
    answer:
      '事業主は、法律上の要件を満たす人の申出を、社内制度がないという理由だけで拒めません。子の年齢、雇用契約と、労使協定での除外に該当するかを確認してください。',
    limit:
      '通常の育児休業の案内です。産後休業や出生時育児休業とは別です。申出の記録を残し、必要に応じて都道府県労働局の雇用環境・均等部（室）などに相談を。',
    refs: ['familycare.5.1', 'familycare.6.1'],
    sources: ['childLeave', 'parentNoRule'],
  },
  'care-entry': {
    title: '介護休業は対象家族の状態、契約期間と労使協定を確認します',
    answer:
      '要介護状態の対象家族を介護する労働者が対象で、要件を満たせば会社に制度がないことだけでは拒めません。日々雇用は除かれます。有期雇用では開始予定日から93日経過後さらに6か月までに、契約が満了し更新されないことが明らかかを確認します。',
    limit:
      '継続雇用1年未満、申出から93日以内の雇用終了が明らか、週の所定労働日数が2日以下のいずれかに該当する人は、労使協定で除外される場合があります。入社後の月数だけで決まりません。',
    refs: ['familycare.2.1', 'familycare.11.1', 'familycare.12.1'],
    sources: ['careEligibility'],
  },
} satisfies Record<string, Guidance>

export function scenarioAnswers(q: string, add: (id: keyof typeof workScenarios) => unknown) {
  if (fixedPay(q)) add('fixed-pay')
  if (
    q
      .split(/[。!?;]|それと|別件/)
      .some(
        (x) =>
          /社内預金|社内貯蓄|強制貯金/.test(x) &&
          (/給与|賃金|預け|貯蓄|天引き|控除|強制/.test(x) ||
            /社内預金(?:制度)?(?:とは|って|の意味|の仕組み|について|を教|は何)/.test(x)) &&
          !/金利|利息|利率|利子|利回り|税務|課税|確定申告|源泉徴収|預金保険|倒産|破産|保全措置|相続|時効|年率/.test(
            x,
          ),
      )
  )
    add('work-savings')
  if (onTrial(q)) add('trial-grounds')
  if (businessDismissal(q)) add('economic-dismissal')
  if (forbiddenDismissal.test(q)) add('dismissal-bans')
  if (movingLeave(q)) add('leave-timing')
  if (returnLeave(q)) add('leave-renewal')
  if (serviceWork(q)) add('work-relation')
  if (partRules(q)) add('part-rules')
  if (wantsNotice(q)) add('renewal-notice')
  if (renewalEnd(q) && (!wantsNotice(q) || /無期|繰り?返|合理的|有効|不当|無効/.test(q))) add('work-renewal')
  if (buyLeave(q)) add('leave-buy')
  if (ownCall(q)) add('break-freedom')
  if (rejectedParent(q)) add('parent-refusal')
  if (careEntry(q)) add('care-entry')
}
