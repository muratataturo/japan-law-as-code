import test from 'node:test'
import assert from 'node:assert/strict'
import { missingDetails } from '../src/consult/missing-details.ts'
import { evidenceRecord, sameEvidence } from '../src/evidence-record.ts'
import manifest from '../data/articles.lock.json' with { type: 'json' }
import { evidenceId } from '../scripts/engine-id.ts'

test('選択肢と状況の不足を区別する。主体と対象を含む質問を置き換えない', () => {
  for (const text of [
    '次のうち、正しいものを教えてください。',
    '次の選択肢のうち、正しいものを教えてください。',
    '次のうち、誤っているものを教えてください。',
    '以下のうち正しいものはどれですか',
    'どれが正しいですか？',
  ])
    assert.match(missingDetails(text)?.label ?? '', /選択肢/, text)
  for (const text of ['どうなりますか？', 'これは違法？', '法的に大丈夫ですか', 'これってできる？'])
    assert.equal(missingDetails(text)?.label, '状況と知りたいこと', text)
  for (const text of [
    '横断歩道を自転車で渡るのは違法？',
    '次のうち、歩道通行が許されるのはどれですか',
    '次のうち正しいものは？年休、介護休暇',
    '民法の条文を教えて',
    '年収5,000万円の税金',
    'これは違法' + 'ですか'.repeat(90) + 'あ',
  ])
    assert.equal(missingDetails(text), undefined, text)
})

test('検索結果を版・順位・参照箇所・抜粋で照合する。形式違いと読めない記録は拒否する', () => {
  const example = {
    key: 'civil',
    num: '709',
    title: '第七百九条',
    caption: '（不法行為による損害賠償）',
    paragraph: 1,
    snippet: '故意又は過失',
    heading: ['不法行為'],
    matches: ['故意'],
    expanded: [],
    named: false,
    direct: false,
  }
  const record = evidenceRecord(manifest, evidenceId, [example])
  const serialized = JSON.stringify(record)
  assert.equal(record.hits[0].sourceSha256, manifest.entries.find((v) => v.key === 'civil')!.sha256)
  assert.equal(record.hits[0].rank, 1)
  assert.ok(!serialized.includes('question'))
  assert.ok(sameEvidence(serialized, record))
  assert.ok(sameEvidence(JSON.stringify(record, null, 2), record))
  for (const raw of [
    'not-json',
    ' '.repeat(130000) + serialized,
    serialized.replace(evidenceId, 'other'),
    serialized.replace('故意', '过失'),
    serialized.replace('709', '708'),
    JSON.stringify({ ...record, extra: true }),
    JSON.stringify({ ...record, hits: [] }),
  ])
    assert.equal(sameEvidence(raw, record), false)
  assert.throws(() => evidenceRecord(manifest, evidenceId, [{ ...example, key: 'missing' }]))
})
