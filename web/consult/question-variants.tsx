import { useMemo, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Download, TextSearch, TriangleAlert } from 'lucide-react'
import { checkVariants, variantsFormat } from '../../checks/compound-variants.ts'
import { downloadJson } from '../ui.tsx'
import './question-variants.css'

type Props = { question: string; ask: (text: string) => void }

function Variants({ question, ask }: Props) {
  const result = useMemo(() => checkVariants(question), [question])
  const { rows, matched } = result
  const [index, select] = useState(
    Math.max(
      0,
      rows.findIndex((r) => !r.match),
    ),
  )
  const entry = rows[index]
  if (!entry) return null
  return (
    <div className="variant-check">
      <p>表記や挨拶を変えても、テーマの順序、入力候補、最初の質問、注意書きが同じかを比べます。</p>
      <div className="variant-stat">
        <strong className={matched === rows.length ? '' : 'variant-diff'}>
          {matched} / {rows.length} 通りで一致
        </strong>
        <button
          type="button"
          className="plain"
          onClick={() =>
            downloadJson(
              {
                format: variantsFormat,
                commit: __COMMIT__,
                ...result,
              },
              'question-variants-' + __COMMIT__.slice(0, 7),
            )
          }
        >
          <Download size={15} aria-hidden />
          比較結果を保存
        </button>
      </div>
      <div className="variant-options" role="group" aria-label="変更点を選ぶ">
        {rows.map(({ label, match }, i) => (
          <button
            key={label}
            type="button"
            onClick={() => select(i)}
            aria-pressed={index === i}
            className={match ? '' : 'variant-diff'}
          >
            {match ? <Check size={14} aria-hidden /> : <TriangleAlert size={14} aria-hidden />}
            {label}
            <span className="sr-only">　{match ? '一致' : '不一致'}</span>
          </button>
        ))}
      </div>
      <div className="variant-example">
        <div role="status" aria-atomic="true">
          <span>{entry.label}</span>
          <p>{entry.text}</p>
          {entry.match ? (
            <span>元の文と読み取り結果が一致しました。</span>
          ) : (
            <strong className="variant-diff">違いがある項目　{entry.differences.join('、')}</strong>
          )}
        </div>
        <button type="button" className="plain" onClick={() => ask(entry.text)}>
          この表現で相談する
          <ArrowRight size={15} />
        </button>
      </div>
      <p>一致しても、読み取りが正しいとは限りません。元の文の期待値も確認してください。</p>
    </div>
  )
}

export function QuestionVariants(props: Props) {
  const [open, setOpen] = useState(false)
  return (
    <details className="question-variants" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <TextSearch size={17} aria-hidden />
        表記を変えて照合
        <ChevronDown size={16} aria-hidden />
      </summary>
      {open && <Variants {...props} />}
    </details>
  )
}
