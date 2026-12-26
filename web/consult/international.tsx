import { BookOpenCheck, Check, ChevronRight, Stamp, TriangleAlert } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import './international.css'

const marks = [
  ['A', '二輪等'],
  ['B', '乗用等'],
  ['C', '貨物'],
  ['D', 'バス等'],
  ['E', '牽引'],
] as const
function Stamps({ value, limited }: { value: string; limited?: string }) {
  return (
    <section className="idp-panel" aria-label="指定区分の目安">
      <div className="idp-label">
        <Stamp size={17} aria-hidden />
        表紙3ページ裏の指定欄
      </div>
      <ul className="idp-stamps">
        {marks.map(([mark, kind]) => {
          const selected = value.includes(mark)
          return (
            <li key={mark} data-selected={selected}>
              <strong>
                {mark}
                {selected && <Check size={12} aria-hidden strokeWidth={3} />}
              </strong>
              <span>{kind}</span>
              <span className="sr-only">{selected ? '指定の見込み' : '指定の見込みなし'}</span>
            </li>
          )
        })}
      </ul>
      {limited && (
        <div className="idp-origin">
          {limited}
          <ChevronRight size={14} aria-hidden />
          普通免許扱い
        </div>
      )}
      <div className="idp-small">車種名は目安です。実際の指定印と渡航先の車両条件を確認してください。</div>
    </section>
  )
}

export function PermitPicture({ facts = {}, axis }: { facts?: Facts; axis?: string }) {
  const dimensions = [
    ['photoHeight', '縦', 45],
    ['photoWidth', '横', 35],
  ] as const
  const hasSizes = dimensions.some(([key]) => typeof facts[key] === 'number')
  return (
    <section className="idp-panel idp-picture" aria-label="国外運転免許証の写真の寸法">
      <svg viewBox="0 0 106 112" width="106" height="112" aria-hidden="true" fill="none">
        <rect x="22" y="5" width="70" height="90" rx="2" fill="#fff" stroke="#7d9d97" />
        <path d="M30 94v-6c0-10 12-17 20-20h14c8 3 20 10 20 20v6" fill="#9fc7bd" />
        <path d="M50 59v9l7 8 7-8v-9" fill="#6aa295" />
        <path d="M43 40q-6-3-3 6l4 4c2 9 9 13 13 13s11-4 13-13l4-4q3-9-3-6v-8H43Z" fill="#c5dfd6" />
        <path
          d="M43 44c-4-8-5-22 4-25 12-8 21-2 21 1 9 0 7 17 3 24l-2-10q-8 0-12-6-2 5-12 7Z"
          fill="#29574d"
        />
        <path d="M50 42h1m12 0h1m-10 11q3 2 6 0" stroke="#215348" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M28 11h6m-6 0v6m58-6h-6m6 0v6M28 89v-6m0 6h6m52 0v-6m0 6h-6" stroke="#5d857c" />
        <g className={axis === 'photoWidth' ? '' : 'idp-axis'}>
          <path d="M8 5h10M8 95h10M13 5v90" />
        </g>
        <g className={axis === 'photoHeight' ? '' : 'idp-axis'}>
          <path d="M22 99v10m70-10v10m-70-5h70" />
        </g>
      </svg>
      <div>
        <div className="idp-label">
          {hasSizes ? '規格と入力値' : '規格サイズ'}
          <span>1枚</span>
        </div>
        <div className="idp-measures">
          {dimensions.map(([key, name, need]) => {
            const entered = facts[key]
            const ok = entered === need
            return (
              <div key={key} data-axis={key === axis}>
                <div>
                  {name} <strong>{need}</strong> mm
                </div>
                {typeof entered === 'number' && (
                  <span data-match={ok}>
                    {ok ? <Check size={14} aria-hidden /> : <TriangleAlert size={14} aria-hidden />}
                    {ok ? '一致' : '入力 ' + entered + 'mm'}
                  </span>
                )}
              </div>
            )
          })}
        </div>
        <div className="idp-small">申請前6か月以内</div>
      </div>
    </section>
  )
}

export function PermitResult({ decision: d, facts }: { decision: Decision; facts: Facts }) {
  if (d.rule === 'idpissue' && d.status === 'met' && typeof d.values.category === 'string')
    return (
      <Stamps
        value={d.values.category}
        limited={
          facts.domesticClass === 'eight'
            ? '中型8t限定'
            : facts.domesticClass === 'five'
              ? '準中型5t限定'
              : undefined
        }
      />
    )
  if (d.rule === 'idpphoto' && (d.status === 'met' || d.status === 'unmet'))
    return <PermitPicture facts={facts} />
  if (d.rule !== 'idpreturn' || d.status !== 'calculated' || !d.values.start) return null
  const submit = d.values.action === 'submit'
  return (
    <section className="idp-panel" aria-label="証書の手続の順序">
      <div className="idp-label">
        <BookOpenCheck size={17} aria-hidden />
        住所地の公安委員会へ
      </div>
      <ol className="idp-flow">
        <li>{submit ? '効力停止' : facts.permitEvent === 'expiry' ? '1年満了' : '失効・取消し'}</li>
        {facts.atEvent === 'abroad' && <li>{submit ? '停止中に帰国' : '帰国'}</li>}
        <li>速やかに{submit ? '提出' : '返納'}</li>
      </ol>
      <div className="idp-small">
        {submit
          ? '停止期間の満了後、提出者が返還を請求できます。'
          : '発生時点で効力を失います。返納までの間も運転には使えません。'}
      </div>
    </section>
  )
}
