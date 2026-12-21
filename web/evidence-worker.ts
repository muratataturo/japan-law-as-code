import { EvidenceIndex, type EvidenceHit } from '../src/evidence-search.ts'
import { selectScope } from '../src/evidence-scope.ts'
import { volumePath } from '../src/law-volume.ts'
import manifest from '../data/articles.lock.json' with { type: 'json' }
import { checkVolume } from './volume-loader.ts'

export type EvidenceRequest = { root: string; question: string; scope: string }
export type EvidenceResponse =
  | { phase: 'loading'; count: number }
  | { phase: 'ready'; hits: EvidenceHit[] }
  | { phase: 'error'; key: string }

const send = (data: EvidenceResponse) => self.postMessage(data)
let cached: { id: string; index: EvidenceIndex } | undefined

// Never build a partial index for a result. The main thread terminates the
// worker on an error or on cancel, including any other in-flight downloads.
async function load(root: string, id: string) {
  const books = selectScope(manifest, id).manifest.entries
  const index = new EvidenceIndex()
  let next = 0,
    done = 0
  async function read() {
    for (;;) {
      const v = books[next++]
      if (!v) return
      try {
        const url = new URL(volumePath(v), root)
        if (url.origin !== self.location.origin) throw Error()
        const response = await fetch(url, {
          mode: 'same-origin',
          redirect: 'error',
          referrerPolicy: 'no-referrer',
          signal: AbortSignal.timeout(45000),
        })
        if (!response.ok) throw Error()
        const rows = await checkVolume(await response.arrayBuffer(), v)
        index.add(v, rows)
        send({ phase: 'loading', count: ++done })
      } catch {
        throw new Error(v.key)
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, read))
  return index
}
self.onmessage = async ({ data }: MessageEvent<EvidenceRequest>) => {
  try {
    if (cached?.id !== data.scope) cached = { id: data.scope, index: await load(data.root, data.scope) }
    send({ phase: 'ready', hits: cached.index.search(data.question) })
  } catch (e) {
    send({ phase: 'error', key: e instanceof Error ? e.message : '' })
  }
}
