import { useState } from 'react'
import { ArrowRight, Gift, Pencil, Info } from 'lucide-react'
import {
  categorizeGift,
  giftGuide,
  giftScope,
  suggestedGift,
  type GiftInput,
} from '../../src/consult/plan/gift.ts'
import { yenAmount } from '../../src/consult/plan/salary-input.ts'
import { formatValue } from '../../src/consult/options.ts'
import { gift, yen } from '../../src/rules/tax.ts'
import { Dialog, External } from '../ui.tsx'
import './gift.css'

const money = (n: number) => formatValue(gift.fields.general, n)

export function GiftOffer({ question, open }: { question: string; open: () => void }) {
  const amount = suggestedGift(question)
  return (
    <section className="gift-offer" aria-label="贈与の区分を確認する">
      <div>
        <strong>
          <Gift size={17} />
          贈与の区分に迷ったら
        </strong>
        <p>
          {amount ? '質問から読み取った' + money(amount) + 'を候補にしました。' : ''}
          2026年中の贈与が1件なら、贈った人との関係から金額を振り分けられます。
        </p>
      </div>
      <button type="button" className="button soft" onClick={open}>
        関係と年齢から入力
        <ArrowRight size={15} />
      </button>
    </section>
  )
}

export function GiftSummary({ input, edit }: { input: GiftInput; edit: () => void }) {
  const info = categorizeGift(input)
  return (
    <div className="gift-summary">
      <strong>2026年の贈与　{money(input.amount)}</strong>
      <p>{info.reason}</p>
      <button type="button" className="plain" onClick={edit}>
        <Pencil size={13} />
        贈与の条件を変更
      </button>
    </div>
  )
}

export function GiftDialog({
  question,
  initial,
  close,
  save,
  clear,
}: {
  question: string
  initial?: GiftInput
  close: () => void
  save: (input: GiftInput) => void
  clear: () => void
}) {
  const suggested = initial?.amount ?? suggestedGift(question)
  const [amount, change] = useState(suggested ? money(suggested) : '')
  const [relation, setRelation] = useState<GiftInput['donor'] | 'unknown' | undefined>(initial?.donor)
  const [age, setAge] = useState<GiftInput['age'] | 'unknown' | undefined>(initial?.age)
  const [accepted, agree] = useState(false)
  const value = amount.length <= 40 ? yenAmount(amount.normalize('NFKC')) : undefined
  const valid = value !== undefined && value > 0 && value <= 1_000_000_000_000
  const input: GiftInput | undefined =
    valid && relation === 'other'
      ? { donor: relation, age: 'unused', amount: value }
      : valid && relation === 'ascendant' && (age === 'minor' || age === 'adult')
        ? { donor: relation, age, amount: value }
        : undefined
  const calculation = input && categorizeGift(input)
  const unknown = relation === 'unknown' || (relation === 'ascendant' && age === 'unknown')
  return (
    <Dialog title="贈与の区分を確認" eyebrow="贈与税　・　2026年分" close={close}>
      <div className="dialog-content gift-guide">
        <p>{giftScope}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (input && accepted) save(input)
          }}
        >
          <label className="gift-amount">
            受け取った贈与額
            <input
              autoComplete="off"
              type="text"
              value={amount}
              placeholder="例　500万円"
              maxLength={40}
              onChange={(e) => {
                change(e.target.value)
                agree(false)
              }}
              aria-invalid={amount.length > 0 && !valid}
            />
          </label>
          {amount && !valid && <p role="alert">1円から1兆円までの金額を1つ入力してください。</p>}
          <div className="gift-choice">
            {[1100000, 3000000, 5000000, 10000000].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={n === value}
                onClick={() => {
                  change(money(n))
                  agree(false)
                }}
              >
                {money(n)}
              </button>
            ))}
          </div>
          <fieldset>
            <legend>贈った人はどなたですか？</legend>
            <div className="gift-choice">
              {(
                [
                  ['ascendant', '本人の父母・祖父母などの直系尊属'],
                  ['other', 'それ以外の個人'],
                  ['unknown', '関係がわからない'],
                ] as const
              ).map(([k, label]) => (
                <button
                  type="button"
                  key={k}
                  aria-pressed={relation === k}
                  onClick={() => {
                    if (relation !== k) {
                      setRelation(k)
                      setAge(undefined)
                      agree(false)
                    }
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          {relation === 'ascendant' && (
            <fieldset>
              <legend>2026年1月1日に、受け取った本人は何歳でしたか？</legend>
              <div className="gift-choice">
                {(
                  [
                    ['adult', '18歳以上'],
                    ['minor', '18歳未満'],
                    ['unknown', '年齢がわからない'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    type="button"
                    key={k}
                    aria-pressed={age === k}
                    onClick={() => {
                      setAge(k)
                      agree(false)
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <div aria-live="polite">
            {unknown && (
              <p className="tax-alert">贈与の区分は保留です。条件を確認できるまで金額を振り分けません。</p>
            )}
            {calculation && (
              <div className="gift-readback">
                <p>{calculation.reason}</p>
                <dl>
                  <div>
                    <dt>一般贈与</dt>
                    <dd>{yen(calculation.facts.general)}</dd>
                  </div>
                  <div>
                    <dt>特例贈与</dt>
                    <dd>{yen(calculation.facts.preferred)}</dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
          <External href={giftGuide.url}>{giftGuide.title}</External>
          {input && (
            <label className="gift-agree">
              <input type="checkbox" checked={accepted} onChange={(e) => agree(e.target.checked)} />
              <span>
                この年の贈与はこの1件のみで、暦年課税の対象です。ほかの控除や非課税部分はなく、必要な書類と条件を確認しました。
              </span>
            </label>
          )}
          <div className="gift-submit">
            <button type="submit" disabled={!accepted || !input} className="button primary">
              この区分で入力する
              <ArrowRight size={15} />
            </button>
            <button type="button" className="plain" onClick={close}>
              変更せず戻る
            </button>
          </div>
          {initial && (
            <button type="button" className="plain gift-clear" onClick={clear}>
              区分の入力を解除して個別に回答する
            </button>
          )}
          <p className="gift-privacy">
            <Info size={15} />
            確定したログに金額・続柄の区分と、使用した場合は年齢区分が残ります。
          </p>
        </form>
      </div>
    </Dialog>
  )
}
