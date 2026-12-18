import { RefLink, baseline } from '../ui.tsx'

export function References({
  ids,
  mode,
  open,
}: {
  ids: string[]
  mode: 'question' | 'review' | 'result'
  open: (id: string) => void
}) {
  return (
    <div className="ask-references">
      <div>
        {mode === 'result' ? '根拠条文' : '参考条文'}
        <span>{baseline} 時点</span>
      </div>
      {mode === 'question' && <p>回答に応じて、判定に使う条文が変わることがあります。</p>}
      <div className="ref-list">
        {ids.map((key) => (
          <RefLink key={key} id={key} open={open} />
        ))}
      </div>
    </div>
  )
}
