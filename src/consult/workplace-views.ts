import type { Guidance } from './guides.ts'
import type { EmploymentKey } from './employment-guides.ts'
import type { workplaceHelp } from './plan/workplace-help.ts'

export const workLists = {
  'work-incident': {
    heading: '相談するときのメモ',
    items: [
      'いつ、どこで、誰から何を言われたか',
      'その場にいた人、残っているメールやメモ',
      '今困っていること、希望する対応',
    ],
  },
  'work-offset': {
    heading: '明細で確認すること',
    items: [
      '控除項目、金額、給与の支払日',
      '会社から示された計算の根拠や規程',
      '事故やミスの経緯と、合意を求められた内容',
    ],
  },
  'work-delivery': {
    heading: '予告日数を数える前に',
    items: ['相手に届いたか、記録で確認できる日', '解雇予定日と実際に伝えた内容', '予告手当と適用除外の有無'],
  },
} as const
export type WorkList = keyof typeof workLists
export function checklistText(name: WorkList) {
  const card = workLists[name]
  return ' ' + card.heading + 'は、' + card.items.join('、') + 'です。'
}
type View = Guidance & { id: EmploymentKey; when: keyof ReturnType<typeof workplaceHelp> }
export const workViews = {
  'work-incident': {
    id: 'labor-desk',
    when: 'actualHarm',
    title: '職場の外からでも、いじめやハラスメントの相談ができます',
    answer:
      '社内で話しにくい場合は、総合労働相談コーナーで電話や面談による無料相談ができます。ハラスメントにあたるか迷う段階でも、起きたことを相談できます。' +
      checklistText('work-incident'),
    limit:
      'ここに氏名や会社名を入力する必要はありません。記録がそろう前でも相談できます。行為の違法性や個別の解決方法は、経緯を踏まえて専門の窓口で確認してください。',
    refs: [],
    sources: ['workHarassment', 'workMemo', 'laborDesk', 'workAbuse'],
  },
  'work-low-pay': {
    id: 'labor-desk',
    when: 'minimum',
    title: '最低賃金を下回る疑いは、勤務先を管轄する労働基準監督署へ',
    answer:
      '適用額と同じなら下回っていません。適用額より低い賃金を合意しても、その部分は無効となり、最低賃金と同額の定めがあるものとして扱います。労働条件通知書、給与明細、働いた日の記録を手元に用意すると経緯を説明しやすくなります。',
    limit:
      '対象となる賃金と労働時間、地域、業種、改定日、減額特例許可などを確認してください。計算や相談先に迷うときは総合労働相談コーナーでも相談できます。',
    refs: ['wage.4.1', 'wage.4.2', 'wage.4.3', 'wage.7.1'],
    sources: ['workMinimum', 'minimum', 'laborDesk'],
  },
  'work-resign': {
    id: 'labor-desk',
    when: 'pressure',
    title: '退職を勧められたのか、解雇を告げられたのかを分けます',
    answer:
      '退職の勧めに応じるかは本人が決めます。解雇は会社が一方的に労働契約を終了させる意思表示です。退職の意思がないのに署名や提出を求められた場合は、会社の説明を記録し、書類を出す前に総合労働相談コーナーなどに相談できます。',
    limit:
      '妊娠や出産を理由に退職を強要することは禁止されています。書類の名称だけで、退職の合意や解雇の有効性は決まりません。提出済みでも経緯と書類の写しを窓口に伝えてください。',
    refs: ['contract.16.1', 'contract.17.1', 'labor.22.1', 'labor.22.2', 'equality.9.3'],
    sources: ['workInvite', 'dismiss', 'laborDesk', 'pregnancyProtection'],
  },
  'work-offset': {
    id: 'pay-method',
    when: 'penalty',
    title: 'ミスの弁償と給与からの天引きは別に確認します',
    answer:
      '労働契約に違反したら一律いくらと、違約金や損害賠償額をあらかじめ決めることは禁止されています。現実に損害があっても、会社が一方的に修理代などを給与から引くことは賃金全額払いの原則に反します。' +
      checklistText('work-offset'),
    limit:
      '実際の損害についての責任は、過失や因果関係などで変わります。法令や賃金控除協定などによる控除、本人の自由な意思に基づく相殺、就業規則による懲戒の減給は条件が異なります。給与明細とともに労働基準監督署などへ確認してください。',
    refs: ['labor.16.1', 'labor.24.1', 'labor.91.1'],
    sources: ['workPenalty', 'workOffset', 'laborDesk'],
  },
  'work-delivery': {
    id: 'dismissal-days',
    when: 'mailed',
    title: '解雇の通知を発送した日だけでは、予告日数は決まりません',
    answer:
      '解雇の意思表示は、原則として相手方に届いたときに効力が生じます。通常は予告の翌日から暦日で数え、30日に足りない日数分以上の平均賃金を予告手当として支払います。' +
      checklistText('work-delivery'),
    limit:
      '本人が正当な理由なく到達を妨げた場合の扱いや、所在不明の場合に公示の方法を使えるかは別途確認が必要です。郵便の不在票や発送日だけで到達日は確定できません。予告と解雇の有効性は別です。',
    refs: ['civil.97.1', 'civil.97.2', 'civil.98.1', 'civil.140.1', 'labor.20.1', 'labor.20.2', 'labor.21'],
    sources: ['workDelivery', 'quit', 'dismiss'],
  },
  'work-discipline': {
    id: 'dismissal-validity',
    when: 'discipline',
    title: '懲戒の根拠と、解雇という処分の重さを確認します',
    answer:
      '就業規則に懲戒の種類と事由があらかじめ定められ、周知されているかを確認します。行為の内容や経緯などから、客観的に合理的な理由を欠き、社会通念上相当でない懲戒・解雇は無効です。',
    limit:
      '経歴の記載や仕事上の失敗だけで結論は決まりません。具体的な解雇理由は、会社に証明書を請求できる場合があります。予告手当を支払う義務があるかは別に確認します。',
    refs: ['contract.15.1', 'contract.16.1', 'labor.22.1', 'labor.22.2', 'labor.89.1', 'labor.106.1'],
    sources: ['workRuleEffect', 'dismiss', 'workDelivery'],
  },
  'work-outing': {
    id: 'break-freedom',
    when: 'breakOutside',
    title: '休憩中の外出は、職場の手続と実際に休めるかを確認します',
    answer:
      '休憩は原則として自由に使えます。職場内で自由な利用が保障されていれば、外出の許可制が直ちに違法になるとは限りません。厚生労働省の案内では、外出申出の不許可には慎重な対応を求め、本人の同意のもとで届出制にすることを勧めています。',
    limit:
      '実際には電話当番などですぐに業務へ戻る義務があるときは、そもそも休憩として扱えるかも問題になります。職種による例外や個々の運用を確認してください。',
    refs: ['labor.34.1', 'labor.34.3'],
    sources: ['workOut', 'pause', 'onCall'],
  },
  'work-shift': {
    id: 'part-rules',
    when: 'fixedHours',
    title: '不定期なシフトでも、勤務時間の決め方を明らかにします',
    answer:
      '常時10人以上の労働者を使う事業場では、パートなども含めて就業規則を作成し、始業・終業、休憩、休日や休暇などを定めます。交替制の場合は勤務の交替に関する事項も記載します。',
    limit:
      '適用する就業規則の範囲と、各人に示した労働条件を確認してください。シフトを決定した後での変更や、個別の規則の効力はこの案内では判定できません。',
    refs: ['labor.89.1', 'labor.90.1', 'labor.15.1'],
    sources: ['partRules', 'reg2'],
  },
  'work-cash': {
    id: 'leave-buy',
    when: 'saleLeave',
    title: '法定の年休を取る代わりに、前もって買い取る約束はできません',
    answer:
      '年休は実際に休むための制度です。会社が買い上げを予約して法定の休暇を減らしたり、請求された休暇を与えなかったりすることはできません。未取得分が一律に手当になる制度でもありません。',
    limit:
      '退職や時効で消える年休に任意で金銭を支払う扱いとは区別します。法定を上回る分や勤務先の制度、まだ取得できる日数も確認してください。',
    refs: ['labor.39.1', 'labor.39.5', 'labor.115.1'],
    sources: ['leaveBuy', 'paidSafeguard'],
  },
  'work-choice': {
    id: 'leave-timing',
    when: 'requestedLeave',
    title: '年休は本人が指定した日に与えるのが原則です',
    answer:
      'その日に休まれると事業の正常な運営を妨げる場合には、使用者は別の時季に変更できます。申出を受け付けなかった事情や、ほかの日への変更を求めているかを確認してください。',
    limit:
      '年休の権利が発生し残日数がある場合の原則です。事業の状況、仕事内容、代替要員の確保などを個別に確認するため、拒否の理由だけで結論を出せません。',
    refs: ['labor.39.1', 'labor.39.5'],
    sources: ['paidTiming', 'paidSafeguard'],
  },
  'work-parent': {
    id: 'parent-refusal',
    when: 'parentPressure',
    title: '育児休業を控えるよう言われたら、申出の記録と理由を確認します',
    answer:
      '通常の育児休業について法律上の要件を満たしていれば、職場の都合だけで申出は拒めません。子の年齢、雇用契約の期間、労使協定による除外の有無を確認します。',
    limit:
      '申出をしたことや育休を取ったことを理由とする解雇などの不利益な取扱いは禁止されています。勤務先への申出と返答を記録し、都道府県労働局の雇用環境・均等部（室）などへ相談できます。',
    refs: ['familycare.5.1', 'familycare.6.1', 'familycare.10.1'],
    sources: ['childLeave', 'workHarassment'],
  },
} satisfies Record<string, View>
