import { shapeFor } from '../src/shape.ts'
import { checkMeta } from '../src/check-log.ts'
import type { Generated } from '../checks/generate.ts'
import type { Job, Reply } from './probe-worker.ts'

export async function loadRow(rule: string, index: number, signal?: AbortSignal): Promise<Generated> {
  const meta = checkMeta(rule)
  if (!meta || !Number.isSafeInteger(index) || index < 1 || index > meta.rows)
    throw Error('指定された行は検査範囲外です。')
  signal?.throwIfAborted()
  const job: Job = { rule, index, shape: shapeFor(rule) }
  const worker = new Worker(new URL('./probe-worker.ts', import.meta.url), { type: 'module' })
  let cancel: () => void = () => {}
  try {
    return await new Promise<Generated>((resolve, reject) => {
      cancel = () => reject(signal?.reason)
      signal?.addEventListener('abort', cancel, { once: true })
      worker.onmessage = ({ data }: MessageEvent<Reply>) => {
        if ('input' in data) resolve(data.input)
        else reject(Error(data.error))
      }
      worker.onerror = worker.onmessageerror = () => reject(Error('検査プログラムの読み込みに失敗しました。'))
      worker.postMessage(job)
    })
  } finally {
    worker.terminate()
    signal?.removeEventListener('abort', cancel)
  }
}
