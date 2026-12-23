import test from 'node:test'
import assert from 'node:assert/strict'
import { getRule } from '../src/registry.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { proposals } from '../src/consult/extract.ts'
import { observe } from '../checks/external/score.ts'

const selection = (q: string) => observe(q).selected
const advice = (q: string) => guidesFor(q).map((x) => x.id)

test('道路設備に車両で接触。停止救護と事故報告を案内し、けがの有無は推測しない', () => {
  for (const vehicle of ['車で', '自転車で', 'バイクで'])
    for (const object of ['ガードレール', 'カーブミラー', '信号柱', '道路標識', '防護柵'])
      for (const verb of ['にぶつかってしまった', 'を壊しました', 'に接触した']) {
        const q = vehicle + object + verb + '。どうしたらいい？'
        assert.deepEqual(advice(q), ['road-accident'], q)
        assert.deepEqual(selection(q), ['crashaid', 'crashreport'], q)
        assert.deepEqual(proposals(getRule('crashaid')!, q), {}, q)
      }
  assert.deepEqual(
    proposals(getRule('crashaid')!, '車でガードレールに接触したが、けが人はいない。どうするべき？'),
    { victim: 'property' },
  )
  assert.deepEqual(
    proposals(
      getRule('crashaid')!,
      '車でガードレールを壊してしまった。けが人なしと言われたが腕が痛い。どうしたらいい？',
    ),
    {},
  )
})
test('事故の否定、事後の修理費、目撃した設備の損傷、無関係の物品を除く', () => {
  for (const q of [
    '自転車で信号のそばを走り、スマホを壊してしまった。保証がある？',
    '車で見かけた壊されたガードレールの補修について教えて',
    '車で道路の標識の所に来たら靴を壊してしまった。補償される？',
    '車でガードレールを壊していません。目撃者です。',
    '車でガードレールを壊した場合の修理費を保険で払えますか',
    '車でガードレールを壊していないが修理代を請求された',
    'ガードレールにぶつけた過去の事故の統計は？',
    '車で同じ場所のガードレールを乗客が壊し、警察には報告済み。次は？',
  ]) {
    assert.deepEqual(selection(q), [], q)
    assert.ok(!advice(q).some((id) => ['road-accident', 'bike-phone'].includes(id)), q)
  }
  assert.deepEqual(advice('傘を差して視界が悪くなる運転は取り締まりの対象になりますか？'), ['bike-umbrella'])
  assert.deepEqual(advice('自動車で傘をさし視野を妨げて運転したら検挙される？'), [])
})
