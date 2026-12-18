import { useEffect, useRef } from 'react'
import { ArrowRight, ChevronDown, FileCode2 } from 'lucide-react'
import { consultProofs, type ConsultProof } from '../../checks/consult-proofs.ts'
import { External, github, number } from '../ui.tsx'
import './proofs.css'

function Breakdown({ subject, focused }: { subject: ConsultProof; focused: boolean }) {
  const { id, name, module, note, report, descriptions, example } = subject
  return (
    <details className="consult-proof" open={focused} data-proof={id}>
      <summary>
        <span>{name}</span>
        <small>
          {report.theorems.length}定理・{number(report.rows)}行を照合
        </small>
        <ChevronDown aria-hidden="true" size={18} />
      </summary>
      <div className="consult-math">
        <p>{note}</p>
        <ol>
          {report.theorems.map((key) => (
            <li key={key}>
              <FileCode2 aria-hidden="true" size={18} />
              <div>
                <strong>{descriptions[key]}</strong>
                <External href={github('proofs/' + module + '.lean#L' + __PROOF_LINES__[module + '.' + key])}>
                  {key}
                </External>
              </div>
            </li>
          ))}
        </ol>
        <div className="consult-math-links">
          <a className="text-link" href={'#results/compound/' + example}>
            相談例で条件を見る <ArrowRight size={14} />
          </a>
          <External href={github('proofs/' + id + '-results.json')}>照合結果とハッシュ</External>
          <External href={github('scripts/' + id + '-proof.ts')}>比較コード</External>
          <External href={github('docs/' + id + '.md')}>試算の範囲</External>
        </div>
      </div>
    </details>
  )
}
export function ConsultProofs({ filter }: { filter: string }) {
  const rows = consultProofs.filter((g) => !filter || filter === g.id)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    // Preserve the active filter. Direct links from Ask should start at the heading.
    if (filter && !document.activeElement?.matches('#proofs-rule')) {
      title.current?.focus({ preventScroll: true })
      title.current?.scrollIntoView({ block: 'start' })
    }
  }, [filter])
  if (!rows.length) return null
  return (
    <section aria-label="相談で組み合わせた計算" className="consult-proofs">
      <h3 ref={title} tabIndex={-1}>
        相談で組み合わせた計算
      </h3>
      <p>確認済みの条件を式に入れた後の性質です。質問の読み取りや、法令の適用が正しいかは別に確認します。</p>
      {rows.map((g) => (
        <Breakdown key={g.id} subject={g} focused={!!filter} />
      ))}
    </section>
  )
}
