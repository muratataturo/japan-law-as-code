import { ArrowRight, FileCheck2 } from 'lucide-react'
import './journey.css'

import { menu } from '../../checks/journey-titles.ts'
export { menu, titles } from '../../checks/journey-titles.ts'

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
