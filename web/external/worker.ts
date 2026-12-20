import { parseGoldLines, mark, observe, type Mark } from '../../checks/external/score.ts'
import { articleIntent } from '../../src/consult/articles.ts'

export type Checked = Mark & { question: string; article: boolean }
export type Response = { done: number; total: number } | { error: string } | { rows: Checked[] }
const send = (msg: Response) => self.postMessage(msg)
self.onmessage = ({ data }: MessageEvent<string>) => {
  let input
  try {
    input = parseGoldLines(data)
  } catch (e) {
    send({ error: e instanceof Error ? e.message : '質問のファイルを確認してください。' })
    return
  }
  try {
    const rows = input.map((item, i) => {
      if (i % 20 === 0) send({ done: i, total: input.length })
      return {
        ...mark(item, observe(item.question)),
        question: item.question,
        article: !!articleIntent(item.question)?.lookup,
      }
    })
    send({ rows })
  } catch {
    send({ error: '判定処理を完了できませんでした。質問を分けて試してください。' })
  }
}
