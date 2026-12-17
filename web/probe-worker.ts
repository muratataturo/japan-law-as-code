import { generatedRow } from '../checks/generate.ts'
import type { InputShape, Generated } from '../checks/generate.ts'

export type Job = { rule: string; index: number; shape: InputShape }
export type Reply = { input: Generated } | { error: string }
// Only published fixtures and field specifications are sent to this worker.
self.onmessage = ({ data: { rule, index, shape } }: MessageEvent<Job>) => {
  try {
    self.postMessage({ input: generatedRow(rule, index, shape) } satisfies Reply)
  } catch {
    self.postMessage({ error: '検査行を生成できませんでした。' } satisfies Reply)
  }
}
