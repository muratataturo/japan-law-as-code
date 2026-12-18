import { ArrowRight, FileCheck2 } from 'lucide-react'
import './journey.css'

export const titles: Record<string, string> = {
  'pay-gift': '年収と贈与税',
  shift: '時給・休憩・有給',
  'paid-days': '年休と年5日の取得義務',
  family: '相続分・基礎控除・相続税',
  online: '未成年の通販と返品',
  appeal: '審査請求と取消訴訟',
  loan: '借入利息と遅延損害金',
  blocked: '休憩の入力エラーと最低賃金',
  contract: '無期転換と解雇予告',
  birth: '出生届と産後の就業',
  wages: '月給と休憩',
  commission: '歩合給と年休',
  vote: '成年と選挙権',
  marriage: '結婚と成年',
  calendar: '祝日と民法の期間計算',
  courts: '裁判の期限と休日',
  taxes: '4つの税務上の計算',
  shop: '解約料と支払いの遅れ',
  housing: '借家と借地',
  assembly: '国会の議決と憲法改正',
  votes: '会社の決議と国会の定足数',
}
export const menu = Object.keys(titles)
export const journeyPath = (id: string) => '#results/compound/' + id

export function JourneyLink() {
  return (
    <a className="journey-link" href={journeyPath('pay-gift')}>
      <FileCheck2 size={19} />
      <span>回答と判定ログをたどる</span>
      <small>{menu.length}件</small>
      <ArrowRight size={16} />
    </a>
  )
}
