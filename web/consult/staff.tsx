import { ArrowRight } from 'lucide-react'
import './staff.css'

const tasks = {
  regulations: ['就業規則の届出', '事業場の人数で確認'],
  paydeduct: ['給料からの天引き', '控除できる条件'],
  notice: ['解雇予告手当', '予告日数の不足を確認'],
  exitproof: ['退職証明書', '会社に記載を求める事項'],
  wage: ['最低賃金', '地域と働いた日で確認'],
  finalpay: ['退職後の未払い賃金', '最後の給料と金品の返還'],
  accassist: ['会社の証明がない', '本人から請求できるか'],
  accmed: ['治療費の請求先', '労災指定の医療機関かで確認'],
  accdays: ['仕事を休んだとき', '休業給付の対象日数'],
  workpenalty: ['罰金や賠償の約束', '契約時に額を決めた場合'],
  jobcover: ['加入条件', '所定労働時間と雇用の見込み'],
  jobenter: ['会社の届出期限', '資格を取得した日から確認'],
  jobqual: ['失業時の基本手当', '受給に必要な加入期間'],
  leave: ['付与日数', '勤続期間と勤務日数で確認'],
  conversion: ['無期転換', '契約期間と更新回数を確認'],
  premium: ['賃金の割増率', '時間外、休日、深夜の区分'],
} as const
type Task = keyof typeof tasks
const routes: Partial<Record<string, Task[]>> = {
  'injury-start': ['accmed', 'accdays', 'accassist'],
  'temp-injury': ['accmed', 'accdays', 'accassist'],
  'retire-terms': ['finalpay', 'exitproof'],
  'staff-loss': ['paydeduct', 'workpenalty'],
  'terms-worse': ['regulations'],
  'job-record': ['jobcover', 'jobenter', 'jobqual'],
  'job-terms': ['regulations', 'wage'],
  'leave-timing': ['leave'],
  'dismissal-validity': ['notice', 'exitproof'],
  'work-renewal': ['conversion'],
  'pay-method': ['paydeduct', 'premium'],
}

export function StaffNext({
  guides,
  open,
}: {
  guides: { id: string; view?: string }[]
  open: (id: string, label: string) => void
}) {
  const [guide] = guides
  if (guides.length !== 1 || guide.view) return null
  const ids = routes[guide.id]
  if (!ids) return null
  return (
    <div className="staff-next" role="group" aria-label="関連する確認">
      <h3>続けて確認する</h3>
      {ids.map((id) => {
        const [label, hint] = tasks[id]
        return (
          <button type="button" key={id} onClick={() => open(id, label)}>
            <span>{label}</span>
            <small>{hint}</small>
            <ArrowRight size={16} aria-hidden />
          </button>
        )
      })}
    </div>
  )
}
