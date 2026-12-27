import test from 'node:test'
import assert from 'node:assert/strict'
import { inspectConsultation, recording, type Trace } from '../src/consult/inspection.ts'
import { decide } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { replay } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

const sample = (id: string) => recording.rows.find((item) => item.id === id)!

test('公開事例の全件で、質問の順序・回答の有無・条文・判定ログを復元できる', async () => {
  const ids = recording.rows.map((row) => row.id).sort()
  assert.deepEqual(ids, examples.map((e) => e.id).sort())
  assert.equal(new Set(ids).size, 5278)
  const totals = { receipt: 0, input: 0, combination: 0, choice: 0, inactive: 0 }
  let turns = 0,
    reviewed = 0,
    missing = 0,
    early = 0,
    omitted = 0
  for (const row of recording.rows) {
    const res = await inspectConsultation(row, engineId)
    const e = examples.find((item) => item.id === row.id)!
    assert.deepEqual(
      res.turns.map((t) => t.key),
      row.questions,
      row.id,
    )
    assert.equal(new Set(row.questions).size, row.questions.length)
    turns += res.turns.length
    for (const turn of res.turns) {
      assert.ok(turn.prompt.trim() && turn.reply.trim())
      assert.equal(turn.kind === 'skipped', e.facts[turn.key] === undefined)
    }
    totals[row.reason as keyof typeof totals]++
    if (row.reason === 'receipt') {
      assert.ok(res.receipt)
      assert.equal(res.receipt.sha256, row.sha256)
      assert.equal(await replay(res.receipt, engineId), 'match')
      assert.deepEqual(res.receipt.record.decision.refs, row.refs)
      assert.deepEqual(res.receipt.record.decision, res.decision)
      const given = res.turns.filter((turn) => turn.kind === 'answered').map((turn) => turn.key)
      assert.deepEqual(res.receipt.record.facts, Object.fromEntries(given.map((k) => [k, e.facts[k]])))
      assert.equal('example' in res.receipt.record, false)
      if (row.status === 'review') reviewed++
      if (row.status === 'missing') missing++
      if (res.omitted.length) {
        if (
          [
            'legalcare-before',
            'legalcare-settled',
            'carepriority-before',
            'wardencard-young',
            'wardencard-hit',
            'wardenwork-display',
            'wardencorp-cancel',
            'wardencorp-officer',
            'wardencorp-equipment',
            'wardencorp-team',
            'medotc-none',
          ].includes(row.id)
        ) {
          assert.equal(row.status, 'unmet', row.id)
          assert.deepEqual(res.decision, decide(e.rule, e.facts), row.id)
        } else assert.equal(row.status, 'review', row.id)
        early++
        omitted += res.omitted.length
        assert.ok(res.omitted.every((key) => !row.questions.includes(key)))
      }
    } else {
      assert.equal(row.status, 'invalid')
      assert.equal(res.receipt, undefined)
      if (row.reason === 'inactive') {
        assert.equal(res.decision?.status, 'invalid')
        assert.deepEqual(res.decision, decide(e.rule, e.facts), row.id)
        assert.ok(res.inactive?.length)
        assert.ok(!row.questions.includes(row.key!))
        assert.equal(
          res.turns.some((t) => t.kind === 'rejected'),
          false,
        )
      } else if (row.reason === 'combination') {
        assert.equal(res.decision?.status, 'invalid')
        assert.equal(res.decision.detail, row.message)
      } else {
        assert.equal(res.turns.at(-1)?.kind, 'rejected')
        assert.equal(res.turns.at(-1)?.key, row.key)
      }
    }
  }
  assert.deepEqual(totals, { receipt: 4489, input: 611, combination: 79, choice: 15, inactive: 84 })
  assert.deepEqual(totals, recording.totals)
  assert.deepEqual(
    { turns, reviewed, missing, early, omitted },
    { turns: 13827, reviewed: 1001, missing: 583, early: 48, omitted: 101 },
  )
})

test('未回答と聞かずに終えた項目を区別し、0で補完しない', async () => {
  const incomplete = await inspectConsultation(sample('break-unknown'), engineId)
  assert.equal(incomplete.turns.find((turn) => turn.key === 'rest')?.kind, 'skipped')
  assert.equal(Object.hasOwn(incomplete.receipt!.record.facts as object, 'rest'), false)
  const review = await inspectConsultation(sample('cancellation-unknown'), engineId)
  assert.deepEqual(
    review.turns.map((t) => t.key),
    ['applicability'],
  )
  assert.deepEqual(review.omitted, ['fee', 'average'])
  assert.deepEqual(Object.keys(review.receipt!.record.facts as object), ['applicability'])
})

test('質問の順番・判定区分・版・ハッシュ・根拠の差異を一致として扱わない', async () => {
  const row = sample('break-overtime')
  const inspect = (change: Partial<Trace>) => inspectConsultation({ ...row, ...change } as Trace, engineId)
  await assert.rejects(inspectConsultation(row, 'different'), /版/)
  await assert.rejects(inspect({ id: 'no-case' }), /対応する事例/)
  await assert.rejects(inspect({ status: 'met' }), /判定区分/)
  await assert.rejects(inspect({ questions: [...row.questions].reverse() }), /順番/)
  await assert.rejects(inspect({ questions: row.questions.slice(0, -1) }), /区分|残っていた項目/)
  await assert.rejects(inspect({ sha256: '0'.repeat(64) }), /ハッシュ/)
  await assert.rejects(inspect({ refs: [...row.refs!].reverse() }), /根拠/)
  await assert.rejects(inspect({ headline: '別の判定' }), /判定結果/)
  await assert.rejects(inspect({ omitted: ['rest'] }), /残っていた項目/)
  await assert.rejects(inspect({ reason: 'combination' }), /区分/)
})

test('入力の拒否と組み合わせの矛盾を区別し、拒否理由やログの混入も検出する', async () => {
  for (const id of ['wage-area', 'minor-malformed', 'break-impossible']) {
    const row = sample(id)
    await assert.rejects(inspectConsultation({ ...row, message: '別の理由' } as Trace, engineId), /理由/)
    await assert.rejects(inspectConsultation({ ...row, key: 'nonexistent' } as Trace, engineId), /項目|理由/)
    await assert.rejects(
      inspectConsultation({ ...row, sha256: 'a'.repeat(64) } as Trace, engineId),
      /判定ログ/,
    )
  }
  await assert.rejects(
    inspectConsultation(
      { ...sample('wage-area'), reason: 'choice', message: '選択肢にない値' } as Trace,
      engineId,
    ),
    /理由/,
  )
  await assert.rejects(
    inspectConsultation({ ...sample('minor-malformed'), reason: 'input' } as Trace, engineId),
    /拒否理由/,
  )
})

test('空白だけの入力は未回答と区別し、元の値を拒否してから文字数を表示する', async () => {
  const row = sample('standseat-bad')
  const e = examples.find((entry) => entry.id === row.id)!
  const { turns } = await inspectConsultation(row, engineId)
  assert.equal(turns.at(-1)?.kind, 'rejected')
  assert.equal(turns.at(-1)?.reply, '半角スペース1文字')
  assert.equal(e.facts.standing, ' ')
})

test('非表示の古い値を、入力できた値や画面での拒否と取り違えない', async () => {
  const entry = sample('lanechange-old-line')
  const ok = await inspectConsultation(entry, engineId)
  assert.deepEqual(entry.questions, ['lanePurpose', 'laneDanger'])
  assert.equal(ok.receipt, undefined)
  assert.deepEqual(
    ok.inactive?.map((x) => x.value),
    ['同じ方向の車両通行帯を区切る黄色の実線', '緊急自動車に道を譲るため法40条に従って寄る'],
  )
  for (const changed of [
    { inactive: ['laneLine'] },
    { inactive: ['laneException', 'laneLine'] },
    { key: 'laneDanger' },
    { message: '承認' },
    { reason: 'combination' },
    { questions: [...entry.questions, 'laneLine'] },
    { inactive: undefined },
  ])
    await assert.rejects(inspectConsultation({ ...entry, ...changed } as Trace, engineId))
})
