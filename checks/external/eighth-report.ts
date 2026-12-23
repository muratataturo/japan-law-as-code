import { grade8, overview8, buckets8, type Attempt8 } from './eighth-grade.ts'
export { grade8, buckets8, check8, overview8, type Attempt8 } from './eighth-grade.ts'

import { digest } from './sampling.ts'
import type { Advice6 } from './sixth-report.ts'
import { selection8 } from './eighth-labels.ts'
import type { Split8 } from './eighth.ts'
import { protocol8 } from '../../scripts/read-eighth.ts'
import plan from './eighth-plan.json' with { type: 'json' }

export const pins8 = {
  audit: {
    protocol: protocol8,
    selection: selection8,
    labels: 'b622019782b0b0ca500163a8e88bc205084f7db7',
    reference: plan.reference,
    candidate: plan.candidate,
  },
  confirm: {
    protocol: protocol8,
    selection: selection8,
    labels: 'b12e2ce5173291b4520952e8c8723c0e0cae4556',
    reference: plan.candidate,
    candidate: 'e459dc50319901900d79fadc3c80cd14a5f63f27',
  },
}

export function report8(
  rows: Attempt8[],
  split: Split8,
  pins: typeof pins8.audit,
  advice: { candidate: Advice6; reference: Advice6 },
  raw: string,
) {
  const groups = Object.entries(buckets8(rows.map(grade8))).map(([key, items]) => {
    const need = items.filter((x) => x.candidate.requested)
    return [
      key,
      {
        reference: overview8(items, 'reference'),
        candidate: overview8(items, 'candidate'),
        improved: need.filter((r) => !r.reference.direct && r.candidate.direct).map((x) => x.row.id),
        regressed: need.filter((r) => r.reference.direct && !r.candidate.direct).map((x) => x.row.id),
      },
    ] as const
  })
  return {
    format: 'jp-law-ask-eighth-report/v1',
    split,
    pins,
    sha256: digest(raw),
    groups: Object.fromEntries(groups),
    advice,
  }
}
