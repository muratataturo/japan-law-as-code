import { External } from '../ui.tsx'
import {
  ceremonialNotice,
  ceremonialSource,
  loanNotice,
  loanSource,
} from '../../src/consult/plan/family-transfer.ts'
import { differentRecipientNotice } from '../../src/consult/plan/shared.ts'
import { giftReading } from '../../src/rules/tax.ts'
import { studentNotice, studentSource } from '../../src/consult/plan/salary-input.ts'

const links = new Map<string, [string, string]>([
  [loanNotice, [loanSource, '親から金銭を借りた場合']],
  [ceremonialNotice, [ceremonialSource, '贈与税がかからない場合']],
  [differentRecipientNotice, [giftReading.url, '贈与税の計算と税率']],
  [studentNotice, [studentSource, '勤労学生控除']],
])

export function NoticeSource({ text }: { text: string }) {
  const link = links.get(text)
  return link ? <External href={link[0]}>国税庁　{link[1]}</External> : null
}
