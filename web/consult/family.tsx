import { useState } from 'react'
import { ArrowRight, Calculator, Pencil, Users, ArrowLeft } from 'lucide-react'
import {
  canCombineFamily,
  familyEstimate,
  familySource,
  familyScope,
  type FamilyInput,
} from '../../src/consult/plan/family.ts'
import type { Plan } from '../../src/consult/plan/index.ts'
import { yenAmount } from '../../src/consult/plan/salary-input.ts'
import { yen } from '../../src/rules/tax.ts'
import { External } from '../ui.tsx'
import './family.css'

export function FamilyPanel({ plan, edit }: { plan: Plan; edit: () => void }) {
  if (!canCombineFamily(plan)) return null
  if (!plan.family)
    return (
      <section className="family-offer">
        <div>
          <h3>
            <Users size={17} />
            子どもが相続するケース
          </h3>
          <p>法定相続分・基礎控除・相続税の総額を、同じ家族構成と正味の遺産額から試算できます。</p>
        </div>
        <button type="button" className="button primary" onClick={edit}>
          3つまとめて試す
          <ArrowRight size={15} />
        </button>
      </section>
    )
  const f = familyEstimate(plan.family)
  return (
    <section className="family-results" aria-label="相続の試算">
      <div className="family-results-head">
        <h3>
          <Users size={17} />
          {plan.family.spouse === 'yes' ? '配偶者と実子' : '実子'}
          {plan.family.children}人の例
        </h3>
        <button className="plain" type="button" onClick={edit}>
          <Pencil size={14} />
          まとめて変更
        </button>
      </div>
      <dl>
        <div>
          <dt>正味の遺産額</dt>
          <dd>{yen(f.net)}</dd>
        </div>
        <div>
          <dt>基礎控除</dt>
          <dd>− {yen(f.amount)}</dd>
        </div>
        <div>
          <dt>課税遺産総額</dt>
          <dd>{yen(f.taxable)}</dd>
        </div>
      </dl>
      <p>
        {f.net <= f.amount
          ? '基礎控除以下なので、課税遺産総額を0円とします。'
          : '法定相続分（' + f.shares + '）で仮に分け、各人分の税額を合計します。'}
      </p>
      <div className="family-sum">
        <b>相続税の総額</b>
        <strong>{yen(f.tax)}</strong>
      </div>
      <p>各人の納付額や配偶者の税額軽減を計算する前の総額です。</p>
      <div className="actions">
        <External href={familySource.url}>{familySource.title}</External>
        <a className="text-link" href="#results/proofs/family">
          相続の計算をLeanで確認 <ArrowRight size={14} />
        </a>
      </div>
    </section>
  )
}

export function FamilyForm({
  initial,
  save,
  close,
  reset,
}: {
  initial?: FamilyInput
  save: (input: FamilyInput) => void
  close: () => void
  reset: () => void
}) {
  const [spouse, setSpouse] = useState<FamilyInput['spouse'] | undefined>(initial?.spouse)
  const [n, setN] = useState(initial ? String(initial.children) : '')
  const [text, setText] = useState(initial ? yen(initial.net) : '')
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState(false)
  const net = yenAmount(text)
  const children = Number(n.normalize('NFKC'))
  const valid =
    Number.isSafeInteger(children) && children >= 1 && children <= 99 && /^\d+$/.test(n.normalize('NFKC'))
  const correct = net !== undefined && net <= 1_000_000_000_000 && net % 1000 === 0
  const warn = !spouse
    ? '配偶者の有無を選んでください。'
    : !valid
      ? '実子の人数を1〜99人で入力してください。'
      : !correct
        ? '正味の遺産額を0円から1兆円まで、千円単位で入力してください。'
        : !agree
          ? '前提が合うか確認し、合う場合だけチェックしてください。'
          : ''
  return (
    <form
      className="ask-body plan-board family-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (warn || !spouse || net === undefined) {
          setError(true)
          return
        }
        save({ spouse, children, net })
      }}
    >
      <div className="plan-kicker">
        <Calculator size={17} />
        相続の3テーマ
      </div>
      <h2 tabIndex={-1} data-ask-focus>
        相続人と正味の遺産額を確認
      </h2>
      <p className="ask-explain">{familyScope}</p>
      <fieldset>
        <legend>法律上の配偶者</legend>
        <div className="family-choices">
          {(['yes', 'no'] as const).map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={spouse === value}
              onClick={() => setSpouse(value)}
            >
              {value === 'yes' ? 'いる' : 'いない'}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>相続する実子の人数</legend>
        <div className="family-choices">
          {[1, 2, 3].map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={children === value}
              onClick={() => setN(String(value))}
            >
              {value}人
            </button>
          ))}
          <label>
            <input
              aria-label="実子の人数を入力"
              autoComplete="off"
              placeholder="人数"
              value={n}
              inputMode="numeric"
              maxLength={2}
              onChange={(e) => setN(e.target.value)}
            />
            人
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend>課税価格の合計額（正味の遺産額）</legend>
        <p>
          債務の控除や贈与の加算などを済ませ、基礎控除を引く前の金額です。質問に書かれた遺産総額は自動で使いません。
        </p>
        <External href={familySource.url}>正味の遺産額の計算方法</External>
        <div className="family-choices">
          {[50000000, 60000000, 100000000].map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={net === value}
              onClick={() => setText(yen(value))}
            >
              {value === 100000000 ? '1億円' : (value / 10000).toLocaleString('ja-JP') + '万円'}
            </button>
          ))}
        </div>
        <input
          aria-label="正味の遺産額を入力"
          spellCheck={false}
          autoComplete="off"
          placeholder="例　8,000万円"
          value={text}
          maxLength={28}
          onChange={(e) => setText(e.target.value)}
        />
        {text && (
          <p className="family-amount" aria-live="polite">
            {net !== undefined && correct ? '入力額　' + yen(net) : '千円単位の金額を1つ入力してください。'}
          </p>
        )}
      </fieldset>
      <label className="family-agree">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>この家族構成と正味の遺産額で、養子・代襲・放棄などのない例として試算します。</span>
      </label>
      {error && warn && (
        <p className="ask-warning" role="alert">
          {warn}
        </p>
      )}
      <div className="family-actions">
        <button className="button primary" type="submit">
          3つの結果を確認する
          <ArrowRight size={16} />
        </button>
        <button className="plain" type="button" onClick={close}>
          <ArrowLeft size={15} />
          戻る
        </button>
      </div>
      {initial && (
        <button type="button" className="plain family-reset" onClick={reset}>
          3つの試算を解除し、個別に回答する
        </button>
      )}
    </form>
  )
}
