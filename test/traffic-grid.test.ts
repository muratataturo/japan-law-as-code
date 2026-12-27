import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  rateEntries,
  pointEntries,
  roadTables,
  tariffVersion,
  tariffAt,
  tariffLink,
  findTrafficEntry,
  byTariffName,
  byPointName,
  trafficMeaning,
  vehicleCodes,
  vehicleInfo,
  isVehicle,
  searchTraffic,
  type VehicleType,
} from '../src/traffic-grid.ts'

function cell(name: string, vehicle: VehicleType = 'car') {
  const row = byTariffName(name)
  assert.ok(row, name)
  return tariffAt(row, vehicle)
}
test('施行令の二つの別表を混ぜず、固定した原表へのリンクと備考の定義まで検査する', () => {
  assert.equal(roadTables.law.revision, tariffVersion.revision)
  assert.equal(
    createHash('sha256')
      .update(JSON.stringify(roadTables, null, 2) + '\n')
      .digest('hex'),
    tariffVersion.sha256,
  )
  assert.equal(rateEntries.length, 109)
  assert.equal(pointEntries.length, 132)
  const both = [...rateEntries, ...pointEntries]
  assert.equal(new Set(both.map((e) => e.code)).size, 241)
  for (const e of both) {
    assert.equal(findTrafficEntry(e.code), e)
    const mode = 'points' in e ? 'points' : 'fines'
    assert.ok(searchTraffic(mode, e.name).includes(e), e.name)
    assert.ok(trafficMeaning(e)?.text.endsWith('。'), e.name)
    assert.match(tariffLink(e), /^#laws\/traffic\/(p[12]-|f)\d+-\d+$/)
  }
  for (const code of ['', 'f0-1', 'p1-11-888', 'constructor', '__proto__', 'f1-1/large'])
    assert.equal(findTrafficEntry(code), undefined)
  assert.equal(isVehicle('toString'), false)
  assert.equal(isVehicle('__proto__'), false)
  for (const type of vehicleCodes) assert.ok(vehicleInfo(type)?.startsWith('「'))
  assert.match(trafficMeaning(cell('高速自動車国道等車間距離不保持').entry)!.text, /におけるものに限る/)
  assert.match(trafficMeaning(cell('車間距離不保持').entry)!.text, /除く/)
})

test('109種 × 6区分を走査。千円・円、＊、高速進入不可、点数未収載を分離', () => {
  const columns = { large: 1, car: 2, moto: 3, special: 4, moped: 5, bike: 6 }
  const stats = vehicleCodes.map((v) => {
    const values = rateEntries.map((e) => tariffAt(e, v))
    for (const c of values) {
      const label = c.entry.name + ' ' + v
      if (c.check) {
        const r = roadTables.police[c.check.set].rows[c.check.ordinal - 1]
        if (c.check.set === 'fines') assert.equal(c.check.column, columns[v], label)
        assert.equal(r[c.check.column], c.check.value, label)
        if (c.check.value === '＊') {
          assert.equal(c.listed, undefined, label)
          assert.equal(c.corroborated, false)
        } else {
          assert.equal(c.listed, Number(c.check.value) * 1000, label)
          assert.equal(c.corroborated, true)
        }
      }
      if (c.restricted || c.excluded) {
        assert.equal(c.yen, undefined, label)
        assert.equal(c.score, undefined, label)
      } else {
        assert.ok(c.yen && c.yen > 0 && c.yen % 1000 === 0, label)
        assert.equal(c.yen, c.source?.yen)
      }
      if (c.score !== undefined) {
        assert.notEqual(v, 'bike')
        assert.ok(c.score > 0)
        assert.equal(c.points?.points, c.score)
      } else assert.equal(c.points, undefined)
      assert.equal(tariffLink(c.entry, v), '#laws/traffic/' + c.entry.code + '/' + v)
    }
    return [
      v,
      values.filter((x) => x.listed).length,
      values.filter((x) => x.yen).length,
      values.filter((x) => x.corroborated).length,
      values.filter((x) => x.score).length,
    ]
  })
  assert.deepEqual(stats, [
    ['car', 99, 99, 96, 94],
    ['large', 98, 98, 95, 93],
    ['moto', 95, 95, 92, 91],
    ['special', 94, 94, 83, 90],
    ['moped', 86, 83, 83, 76],
    ['bike', 78, 75, 67, 0],
  ])
  assert.equal(rateEntries.filter((e) => tariffAt(e, 'car').highway).length, 11)
  const refs = pointEntries.flatMap((e) => e.police)
  assert.equal(new Set(refs).size, 112)
  assert.equal(refs.length, 112)
  for (const e of pointEntries)
    for (const row of e.police) assert.equal(e.points, Number(roadTables.police.points.rows[row - 1][1]))
  assert.equal(byPointName('信号無視')?.police.length, 2)
})

test('境界の異なる点数表に照合。赤色と点滅、積載率、一般道・高速道路、専用場所を区別', () => {
  const arr: [string, VehicleType, number | undefined, number | undefined][] = [
    ['車間距離不保持', 'car', 6000, 1],
    ['高速自動車国道等車間距離不保持', 'car', 9000, 2],
    ['高速自動車国道等車間距離不保持', 'bike', undefined, undefined],
    ['高速自動車国道等車間距離不保持', 'moped', undefined, undefined],
    ['信号無視（赤色等）', 'car', 9000, 2],
    ['信号無視（点滅）', 'car', 7000, 2],
    ['携帯電話使用等（保持）', 'bike', 12000, undefined],
    ['免許証不携帯', 'car', 3000, undefined],
    ['免許証不携帯', 'bike', undefined, undefined],
    ['積載物重量制限超過（五割以上十割未満）', 'large', 40000, 3],
    ['積載物重量制限超過（五割以上十割未満）', 'car', 30000, 2],
    ['積載物重量制限超過（五割未満）', 'moto', 20000, 1],
    ['速度超過（十五未満）', 'car', 9000, 1],
    ['速度超過（十五以上二十未満）', 'car', 12000, 1],
    ['速度超過（二十以上二十五未満）', 'car', 15000, 2],
    ['速度超過（二十五以上三十未満）', 'car', 18000, 3],
    ['速度超過（高速三十以上三十五未満）', 'car', 25000, 3],
    ['速度超過（高速三十五以上四十未満）', 'car', 35000, 3],
    ['放置駐車違反（駐停車禁止場所等（高齢運転者等専用場所等））', 'car', 20000, 3],
    ['放置駐車違反（駐停車禁止場所等（高齢運転者等専用場所等以外））', 'car', 18000, 3],
    ['駐停車違反（駐車禁止場所等（高齢運転者等専用場所等以外））', 'moped', 6000, 1],
    ['環状交差点安全進行義務違反', 'car', 9000, 2],
  ]
  for (const [n, c, y, p] of arr) assert.deepEqual([cell(n, c).yen, cell(n, c).score], [y, p], n + ' ' + c)
  assert.equal(cell('高速自動車国道等車間距離不保持', 'bike').listed, 6000)
  assert.equal(cell('免許証不携帯', 'bike').check?.value, '＊')
  assert.equal(cell('環状交差点安全進行義務違反').check, undefined)
  assert.equal(byTariffName('無免許運転'), undefined)
  assert.equal(byPointName('無免許運転')?.points, 25)
})

test('日常語・全角・複数語で検索。該当しない検索を全件や近い違反に読み替えない', () => {
  const names = (term: string) => searchTraffic('fines', term).map((e) => e.name)
  assert.deepEqual(names('車間'), ['車間距離不保持', '高速自動車国道等車間距離不保持'])
  assert.deepEqual(names('自動車専用道路　車間'), ['高速自動車国道等車間距離不保持'])
  assert.deepEqual(names('一般道路 車間'), ['車間距離不保持'])
  assert.deepEqual(names('スピード違反　高速　３５以上'), ['速度超過（高速三十五以上四十未満）'])
  assert.deepEqual(names('ウィンカー'), ['合図不履行'])
  assert.deepEqual(names('免許忘れ'), ['免許証不携帯'])
  assert.deepEqual(names('スマホ'), ['携帯電話使用等（保持）'])
  assert.equal(searchTraffic('points', 'スマホ').length, 2)
  for (const term of ['違反', '該当しない自宅の鍵', '無免許運転', '.*', '()', '信号 過積載'])
    assert.deepEqual(names(term), [])
})

test('原表の改変はハッシュの更新だけでは通らない。金額・点数・駐車列・対象外記号を個別に破壊', () => {
  const dir = mkdtempSync(join(tmpdir(), 'traffic-index-'))
  try {
    for (const sub of ['checks', 'data']) mkdirSync(join(dir, sub))
    const run = (source: typeof roadTables) => {
      const encoded = JSON.stringify(source, null, 2) + '\n'
      const sha256 = createHash('sha256').update(encoded).digest('hex')
      writeFileSync(join(dir, 'data/traffic-tables.json'), encoded)
      writeFileSync(
        join(dir, 'checks/traffic-tables.json'),
        JSON.stringify({ ...tariffVersion, sha256 }, null, 2) + '\n',
      )
      return spawnSync(process.execPath, [resolve('scripts/traffic-tables.ts')], {
        cwd: dir,
        encoding: 'utf8',
        timeout: 20000,
      })
    }
    const good = run(roadTables)
    assert.equal(good.status, 0, good.stderr)
    for (const [key, i, j, wrong] of [
      ['fines', 0, 2, '1'],
      ['points', 0, 1, '34'],
      ['parking', 0, 5, '17'],
      ['fines', 0, 1, '0'],
      ['fines', 97, 6, '3'],
      ['fines', 6, 1, '0'],
    ] as const) {
      const s = structuredClone(roadTables)
      s.police[key].rows[i][j] = wrong
      const r = run(s)
      assert.equal(r.status, 1)
      assert.match(r.stderr, /AssertionError/)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
