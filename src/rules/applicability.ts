import { review, type StepFn } from '../engine.ts'

// Keep incomplete and completed versions of an out-of-scope case consistent.
export function gate(detail: string, ...refs: [string, ...string[]]) {
  const reason = '標準の適用条件を確認できません。'
  return {
    hold: ({ applicability }: { applicability?: string }) =>
      applicability === 'review' ? { reason, detail, refs } : undefined,
    stop(step: StepFn) {
      step('適用範囲', reason, ...refs)
      return review(detail)
    },
  }
}
