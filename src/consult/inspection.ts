import { fieldError, type Decision } from '../engine.ts'
import { examples } from '../examples/index.ts'
import { issue, type Receipt } from '../receipt.ts'
import { decide, getRule } from '../registry.ts'
import { answer, progress, start } from './dialog.ts'
import { acceptsText, entryField } from './fields.ts'
import { formatValue } from './options.ts'
import { promptFor } from './prompts.ts'
import { readReply } from './reply.ts'
import recording from '../../docs/consult-replay.json' with { type: 'json' }

export { recording }
export type Trace = (typeof recording.rows)[number] & { inactive?: string[] }
type Turn = {
  key: string
  prompt: string
  reply: string
  kind: 'answered' | 'skipped' | 'rejected'
}
export type Inspection = {
  turns: Turn[]
  omitted: string[]
  inactive?: { label: string; value: string }[]
  decision?: Decision
  receipt?: Receipt
}

function check(value: unknown, message: string): asserts value {
  if (!value) throw Error(message)
}
function same(a: string[] | undefined, b: string[]) {
  return a?.length === b.length && a.every((value, i) => value === b[i])
}

// No saved transcripts. Reconstruct visible labels from the example and current rule,
// then check the recorded order and outcome before showing the result as a match.
export async function inspectConsultation(row: Trace, engine: string): Promise<Inspection> {
  const e = examples.find((item) => item.id === row.id)
  const rule = getRule(row.rule)
  check(
    e && rule && rule.id === e.rule && e.status === row.status,
    '記録に対応する事例と判定区分を確認できません。',
  )
  check(recording.engine === engine, '収録時と判定コードの版が異なります。')
  if (row.reason !== 'inactive') check(row.inactive === undefined, '記録に不要な入力欄が含まれています。')
  if (row.status === 'invalid') {
    check(
      row.reason !== 'receipt' &&
        row.sha256 === undefined &&
        row.refs === undefined &&
        row.omitted === undefined &&
        row.headline === undefined,
      '入力エラーに判定ログが含まれています。',
    )
  } else {
    check(
      row.reason === 'receipt' && row.key === undefined && row.message === undefined,
      '判定ログの区分が異なります。',
    )
  }
  let session = start(rule, '', {})
  const turns: Turn[] = []
  for (const key of row.questions) {
    const state = progress(session)
    check(state.key === key && state.decision.status !== 'invalid', '聞き返す項目の順番が変わりました。')
    const field = entryField(rule, key, session.facts)
    const prompt = promptFor(rule, key, session.facts)
    const value = e.facts[key]
    if (value === undefined) {
      turns.push({ key, prompt, reply: 'わからないので後で答える', kind: 'skipped' })
    } else if (fieldError(field, value)) {
      check(
        row.status === 'invalid' && row.key === key && turns.length + 1 === row.questions.length,
        '入力を止める項目が異なります。',
      )
      const reply = String(value) + (field.type === 'integer' && field.unit === 'bp' ? 'bp' : '')
      const parsed = readReply(rule, key, session.facts, reply)
      check(parsed.kind === 'error', '収録時に拒否した入力が受け付けられました。')
      if (!acceptsText(field, key, rule)) {
        check(
          field.type === 'choice' &&
            !Object.hasOwn(field.choices, value) &&
            row.reason === 'choice' &&
            row.message === '選択肢にない値',
          '選択肢の定義または拒否理由が変わりました。',
        )
      } else
        check(
          row.reason === 'input' && parsed.message === row.message,
          '回答を受け付けない理由が変わりました。',
        )
      // Parse the original value above. Make an attempt consisting only of
      // whitespace visible in the transcript, distinct from skipping a field.
      const shown = reply.trim()
        ? reply
        : !reply
          ? '空文字（0文字）'
          : /^ +$/.test(reply)
            ? '半角スペース' + reply.length + '文字'
            : '空白文字のみ（' + Array.from(reply).length + '文字）'
      turns.push({ key, prompt, reply: shown, kind: 'rejected' })
      return { turns, omitted: [] }
    } else {
      const reply = formatValue(field, value)
      if (field.type !== 'choice') {
        const parsed = readReply(rule, key, session.facts, reply)
        check(parsed.kind === 'answer' && parsed.value === value, '回答の読み取り結果が変わりました。')
      }
      turns.push({ key, prompt, reply, kind: 'answered' })
    }
    session = answer(session, key, value)
  }
  const { decision, key } = progress(session)
  if (row.reason === 'inactive') {
    // Never create a consultation receipt for cases that cannot be entered in full.
    const hidden = Object.keys(e.facts).filter((k) => !Object.hasOwn(session.facts, k))
    const excluded = rule.inactive?.(session.facts) ?? []
    check(
      !key &&
        decision.status !== 'invalid' &&
        row.status === 'invalid' &&
        hidden.length > 0 &&
        row.key === hidden[0] &&
        Array.isArray(row.inactive) &&
        same(row.inactive, hidden) &&
        hidden.every(
          (k) =>
            excluded.includes(k) && Object.hasOwn(rule.fields, k) && !fieldError(rule.fields[k], e.facts[k]),
        ) &&
        excluded.every((k) => !Object.hasOwn(session.facts, k)) &&
        same(
          [...row.questions].sort(),
          Object.keys(rule.fields)
            .filter((k) => !excluded.includes(k))
            .sort(),
        ),
      '選択した条件によって表示されなくなる入力欄が異なります。',
    )
    const raw = decide(e.rule, e.facts)
    check(
      raw.status === 'invalid' && raw.detail === row.message && !Object.keys(raw.values).length,
      '不要な値を含む事例の検査結果が変わりました。',
    )
    return {
      turns,
      omitted: [],
      decision: raw,
      inactive: hidden.map((k) => ({
        label: rule.fields[k].label,
        value: formatValue(rule.fields[k], e.facts[k]),
      })),
    }
  }
  check(decision.status === row.status, '判定区分が変わりました。')
  if (row.reason === 'combination') {
    check(
      decision.status === 'invalid' && key === row.key && decision.detail === row.message,
      '入力の組み合わせを修正する理由が変わりました。',
    )
    return { turns, omitted: [], decision }
  }
  const omitted = Object.keys(e.facts).filter((k) => !Object.hasOwn(session.facts, k))
  check(
    row.reason === 'receipt' && !key && same(row.omitted, omitted),
    '判定時に残っていた項目が異なります。',
  )
  const receipt = await issue(rule.id, session.facts, engine)
  check(
    same(row.refs, decision.refs) && decision.headline === row.headline && receipt.sha256 === row.sha256,
    '根拠、判定結果、または判定ログのハッシュが一致しません。',
  )
  return { turns, omitted, decision, receipt }
}
