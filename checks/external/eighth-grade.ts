import { grade7, metrics7 } from './seventh-report.ts'
import { fraction } from './score.ts'
import type { Reading6 } from './sixth-report.ts'
import type { Trial8 } from './eighth-labels.ts'
import type { Trial7 } from './seventh-labels.ts'
export type Attempt8 = Trial8 & { reference: Reading6; candidate: Reading6 }
// The frozen observer and grader use the targets and IDs. Their section
// union names only the previous sources. Do not pass a substitute source ID.
export const scoringInput = (trial: Trial8) => trial as Trial7
export const check8 = (row: Trial8, reading: Reading6) => grade7(scoringInput(row), reading)
export function grade8(row: Attempt8) {
  return { row, reference: check8(row, row.reference), candidate: check8(row, row.candidate) }
}
export type Grade8 = ReturnType<typeof grade8>
export function overview8(graded: Grade8[], side: 'candidate' | 'reference') {
  const grades = graded.map((x) => x[side])
  const outside = grades.filter((g) => !g.requested)
  const need = grades.filter((g) => g.requested)
  const opened = grades.filter((g) => !g.noDirect || g.article)
  return {
    ...metrics7(grades),
    startedOutside: fraction(outside.filter((g) => g.row.selected.length).length, outside.length),
    exactAmongResponses: fraction(opened.filter((g) => g.requested && g.direct).length, opened.length),
    fullSetWrongOrder: need.filter((g) => !g.direct && g.row.exact && g.guides.exact && !g.article).length,
    extraOnly: need.filter(
      (g) =>
        !g.direct &&
        g.anyRelevant &&
        !g.row.missed.length &&
        !g.guides.missed.length &&
        (g.row.extra.length || g.guides.extra.length || g.article),
    ).length,
    ambiguous: graded.filter((x) => x.row.tag === 'vague').length,
    ambiguousWithPrompt: graded.filter(
      (x) => x.row.tag === 'vague' && x[side].noDirect && !x[side].article && x[side].prompted,
    ).length,
    unopenedWithSuggestion: outside.filter((x) => x.noDirect && !x.article && x.row.suggestions.length)
      .length,
  }
}
export function buckets8(graded: Grade8[]) {
  const single = graded.filter((r) => r.row.tag !== 'paired')
  const groups: Record<string, Grade8[]> = {
    single,
    work: single.filter((x) => x.row.group === 'work'),
    life: single.filter((x) => x.row.group === 'life'),
    road: single.filter((x) => x.row.group === 'road'),
    roadsWithoutAkita: single.filter((x) => x.row.group === 'road' && x.row.section !== 'akita'),
    pairs: graded.filter((r) => r.row.tag === 'paired'),
    two: graded.filter((r) => r.row.group === 'two'),
    mixed: graded.filter((r) => r.row.group === 'mixed'),
  }
  for (const k of new Set(single.map((x) => x.row.section)))
    groups[k] = single.filter((x) => x.row.section === k)
  return groups
}
