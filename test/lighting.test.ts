import test from 'node:test'
import assert from 'node:assert/strict'
import { getRule, decide } from '../src/registry.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { lightingExamples } from '../src/examples/lighting.ts'
import { lightingReplies } from '../src/consult/lighting.ts'
import { lightingRequests } from '../src/router/lighting.ts'
import { acceptsText, replaceFact } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { proposals } from '../src/consult/dialog.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { lightingExamples as prompts } from '../checks/lighting-consult.ts'
const find = (id: string) => lightingExamples.find((x) => x.id === id)!.facts
const fill = (id: string, q: string) => proposals(getRule(id)!, q, '2026-12-18')
const ids = (q: string) => topicsFor(q).topics.map((x) => x.id)
const day = { lightTime: 'dark' },
  night = { lightTime: 'night' },
  car = { lampVehicle: 'car' }
const drive = 'carlamp',
  park = 'parklamp',
  beam = 'lowbeam',
  mud = 'mudsplash'
test('一般道と高速道路等。昼の暗い場所で視界が境目ちょうどなら点灯し、夜の照明トンネルでは例外', () => {
  for (const [lightRoad, limit] of [
    ['street', 50],
    ['fast', 200],
  ] as const) {
    for (const range of [1, limit - 1, limit, limit + 1, 500]) {
      const byDay = decide(drive, { ...day, lightRoad, darkRange: range, ...(range <= limit ? car : {}) })
      const byNight = decide(drive, {
        ...night,
        lightRoad,
        lampTunnel: 'lit',
        lampAhead: range,
        ...(range < limit ? car : {}),
      })
      assert.equal(byDay.values.lampDuty, +(range <= limit))
      assert.equal(byNight.values.lampDuty, +(range < limit))
      assert.ok(byDay.refs.includes('trafficOrder.19.1'))
      assert.ok(byNight.refs.includes('trafficOrder.18.1'))
    }
  }
  assert.equal(decide(drive, { ...night, lampTunnel: 'road', ...car }).values.lampDuty, 1)
  assert.equal(decide(drive, { ...night, ...car }).status, 'missing')
  assert.equal(decide(drive, { lightTime: 'other' }).status, 'review')
})
test('普通車・原付・けん引する側とされる側。照明の種類を別々に表示する', () => {
  for (const [lampVehicle, head, side, tail, plate] of [
    ['car', 1, 1, 1, 1],
    ['moped', 1, 0, 1, 0],
    ['pull', 1, 1, 0, 0],
    ['drawn', 0, 1, 1, 1],
  ] as const) {
    assert.deepEqual(decide(drive, { ...night, lampTunnel: 'road', lampVehicle }).values, {
      lampDuty: 1,
      head,
      side,
      tail,
      plate,
    })
  }
})
test('駐停車は車道幅をセンチで比較。一般道の例外は高速道路に持ち込めない', () => {
  const base = { ...night, parkType: 'car' }
  assert.deepEqual(decide(park, { ...base, parkWidth: 549 }).values, { parkLamp: 0 })
  for (const parkWidth of [550, 551, 1200])
    for (const lightRoad of ['street', 'fast']) {
      const common = { ...base, parkWidth, lightRoad }
      for (const parkEquip of ['none', 'hazard', 'parking']) {
        if (parkEquip === 'parking') {
          assert.deepEqual(decide(park, { ...common, parkEquip }).values, { parkLamp: 0 })
          continue
        }
        const f = { ...common, parkEquip }
        const ordinary = lightRoad === 'street' && parkEquip === 'none'
        const active = decide(park, { ...f, ...(ordinary ? { parkPlace: 'none' } : {}) })
        assert.deepEqual(
          active.values,
          lightRoad === 'street' && parkEquip === 'hazard'
            ? { lit: 1 }
            : { parkLamp: 1, lit: +(parkEquip === 'hazard') },
        )
        for (const parkPlace of ['lit', 'sign']) {
          const d = decide(park, { ...f, parkPlace })
          assert.equal(d.status, ordinary ? 'calculated' : 'invalid')
          if (ordinary) assert.deepEqual(d.values, { parkLamp: 0 })
        }
      }
    }
})
test('行き違いと直後追従。妨げのおそれが不明なら保留し、1万cd超で装備ごとに分ける', () => {
  const risk = decide(beam, find('lowbeam-risk'))
  assert.equal(risk.status, 'review')
  assert.match(risk.detail, /位置関係/)
  assert.deepEqual(risk.values, {})
  for (const beamTraffic of ['meet', 'behind']) {
    const f = { ...night, beamTraffic }
    for (const beamKit of ['high', 'basic', 'moped'])
      for (const beamCd of [9999, 10000, 10001])
        assert.deepEqual(decide(beam, { ...f, beamKit, beamCd }).values, {
          dimSituation: 1,
          dimMethod: beamCd <= 10000 ? 'below' : beamKit === 'high' ? 'switch' : 'dip',
        })
    assert.equal(decide(beam, { ...f, beamKit: 'trolley' }).values.dimMethod, 'dip')
  }
})
test('人に水がかかった事実だけから違反を確定しない。徐行だけで一律に免責しない', () => {
  for (const spraySurface of ['mud', 'puddle']) {
    const d = decide(mud, { spraySurface, sprayWhen: 'happened' })
    assert.equal(d.status, 'review')
    assert.deepEqual(d.values, {})
    for (const sprayWhen of ['slowed', 'before'])
      assert.deepEqual(decide(mud, { spraySurface, sprayWhen }).values, { sprayDuty: 1 })
  }
})
test('訂正した後は不要な回答を消去。以前の値が残るファイルを拒む', () => {
  for (const [id, e, k, v] of [
    [drive, 'fifty', 'darkRange', 51],
    [drive, 'short', 'lampAhead', 50],
    [park, 'boundary', 'parkWidth', 549],
    [park, 'boundary', 'lightRoad', 'fast'],
    [beam, 'equal', 'beamTraffic', 'safe'],
    [mud, 'puddle', 'spraySurface', 'dry'],
  ] as const) {
    const f = find(id + '-' + e)
    const change = replaceFact(getRule(id)!, f, k, v)
    assert.ok(change.cleared.length > 0, e)
    assert.equal(decide(id, { ...f, [k]: v }).status, 'invalid')
    assert.equal(decide(id, change.facts).status, 'calculated')
  }
})
test('82件の判断と根拠を再計算。明瞭な距離を50mに差し替えてハッシュを付け直しても不一致', async () => {
  assert.equal(lightingExamples.length, 82)
  for (const e of lightingExamples) {
    const log = await issue(e.rule, e.facts, 'test', e.id)
    assert.equal(log.record.decision.status, e.status, e.id)
    assert.deepEqual(log.record.decision.values, e.expected, e.id)
    assert.ok(log.record.reading.some((x) => x.url.includes('20261106kyousoku.pdf')))
    assert.equal(await replay(log, 'test'), 'match')
  }
  const sample = await issue(drive, find('carlamp-short'), 'test')
  sample.record.facts = { ...find('carlamp-short'), lampAhead: 50 }
  assert.equal(await replay(sample, 'test'), 'modified')
  sample.sha256 = await digest(sample.record)
  assert.equal(await replay(sample, 'test'), 'mismatch')
})

test('時間帯・灯火・路面の短文で回答できる。曖昧な否定を肯定として取り込まない', () => {
  for (const [path, dict] of Object.entries(lightingReplies)) {
    const [id, key] = path.split('.')
    const rule = getRule(id)!
    assert.ok(acceptsText(rule.fields[key], key, rule))
    for (const [value, words] of Object.entries(dict))
      for (const s of words) {
        assert.deepEqual(readReply(rule, key, {}, s), { kind: 'answer', value }, path + ' ' + s)
        assert.equal(readReply(rule, key, {}, s + 'とは言っていない').kind, 'error', path + ' ' + s)
      }
    assert.equal(readReply(rule, key, {}, 'あとで').kind, 'skip')
  }
})
test('歩行者への水はねを防ぐ相談と、過去にかけた事実の否定を分ける', () => {
  for (const q of [
    '水たまりで歩行者に水をはねないための対策は？',
    'ぬかるみで泥を飛ばさないためにどうすればよい？',
    '水たまりで汚水をかけないようにする方法は？',
  ]) {
    assert.equal(fill(mud, q).sprayWhen, 'before', q)
  }
  for (const q of [
    '昨日水たまりで歩行者に水をはねなかった。対策は必要？',
    '水たまりで歩行者に水をはねていない場合は？',
    '水たまりで人に水をかけないようにする対策をしたが昨日かかった。',
  ]) {
    assert.notEqual(fill(mud, q).sprayWhen, 'before', q)
  }
})
test('視界・車道幅・光度で単位を分ける。ルーメンやワットは換算しない', () => {
  for (const [id, key, word, value] of [
    [drive, 'darkRange', '0.2km', 200],
    [drive, 'lampAhead', '五十メートル', 50],
    [park, 'parkWidth', '５．５ｍ', 550],
    [park, 'parkWidth', '5m49cm', 549],
    [beam, 'beamCd', '1万カンデラ', 10000],
    [beam, 'beamCd', '光度は10,001cd', 10001],
    [beam, 'beamCd', '１万１カンデラ', 10001],
  ] as const)
    assert.deepEqual(readReply(getRule(id)!, key, {}, word), { kind: 'answer', value }, word)
  for (const word of [
    '1万ルーメン',
    '60W',
    '五十メートル',
    '1万以上',
    '1.5cd',
    '10,01cd',
    '10000か10001',
    '-1cd',
    '10000cdだと思う',
  ])
    assert.equal(readReply(getRule(beam)!, 'beamCd', {}, word).kind, 'error', word)
})
test('否定・不明・推測・単位違い・対象外の車種から危険な結論に進まない', () => {
  for (const [id, key, q] of [
    [drive, 'lightTime', '日没後ではないが普通車はライトをつける？'],
    [drive, 'lightTime', '昼間に普通車でトンネルで明るくはないとき点灯義務？'],
    [drive, 'lampTunnel', '夜に普通車でトンネル、照明があるか不明。点灯は必要？'],
    [drive, 'lampAhead', '夜のトンネルで照明があり前方50mが見えるかどうか不明。普通車はライトが必要？'],
    [drive, 'darkRange', '昼の暗い一般道で視界が約50m、普通車は点灯する？'],
    [drive, 'darkRange', '昼の暗い一般道で視界が50m以上、普通車は点灯する？'],
    [drive, 'lampVehicle', '夜間に普通車ではない場合でもライトは必要？'],
    [beam, 'beamTraffic', '夜に対向車の交通を妨げるおそれがあるか分からない。ハイビームを使える？'],
    [beam, 'beamTraffic', '前車の直後で妨げるおそれがないとは言えずハイビームを使っている'],
    [beam, 'beamCd', '対向車にハイビーム。光度10001ルーメンは下向きに？'],
    [park, 'parkWidth', '夜間の自動車のハザードは道幅5.5m前後に停車なら？'],
    [park, 'lightRoad', '高速道路じゃない場所で夜間駐車。ハザードは必要？'],
    [mud, 'sprayWhen', '水たまりで通行人に水をかけていない場合も違反になる？'],
    [mud, 'sprayWhen', '車で歩行者に水をかけたか不明で泥はねのルールが知りたい'],
  ] as const) {
    assert.ok(lightingRequests(q).has(id), q)
    const f = fill(id, q)
    assert.equal(f[key], undefined, q)
    assert.notEqual(decide(id, f).status, 'calculated', q)
  }
})
test('単独の無灯火・車種の確認・自転車。金額表の問い合わせ、修理や言葉の質問は走行義務にしない', () => {
  assert.deepEqual(ids('自転車のライトは必要？'), ['cyclelamp'])
  assert.deepEqual(ids('原付の夜間の無灯火運転は？'), [drive])
  assert.equal(lightingRequests('昼のトンネルではライトは必要？').size, 0)
  for (const q of [
    '車のライトの点灯時期という言葉の意味は？',
    '夜のライトの読み方を教えて',
    'トンネルの照明の点灯の仕方は？',
    '夜にキャンプの泥はねを防ぐ方法は？',
    '夜の車のライトをつける費用はいくら',
    '夜にライトの修理をしたい',
    '夜間の自動車無灯火は罰金いくら？',
    '無灯火で事故に遭った場合は？',
    '歩行者を見たら泥はねに注意という標語を英語に翻訳して',
    '歩行者用信号のライトが点灯。どうすればいい？',
    '白いスニーカーの泥はね対策は？',
    '雨の日に車の泥はねを防ぐコーティングは？',
    '昼の車でヘッドライトを点灯する方法は？',
    '横断歩道を渡っている子どもに泥がかかった、損害賠償は？',
  ].concat([
    '普通車の無灯火の反則金と点数を教えて',
    '歩行者に泥を飛ばしたらクリーニング代は誰が弁償？',
    '米国のトンネルで車のライトはいつつける？',
    'ゲームでハイビームの使い方を教えて',
    '教習所の予約が必要？',
    '水たまりをよけて走る方法',
    '渋滞最後尾のハザードは必要？',
  ]))
    assert.deepEqual([...lightingRequests(q)], [], q)
})
test('税額、点灯、駐停車、光度、反則金の複合相談。依頼ごとに異なる条件を他の場面に流用しない', () => {
  assert.equal(prompts.length, 48)
  for (const j of prompts) assert.deepEqual(ids(j.question).sort(), [...j.expected].sort(), j.question)
  const q =
    '年収5000万円の税金は？夜間の一般道で車道幅550cmの路上に普通車が駐車中。ハザードは必要？昼間の暗い一般道の視界が51m、普通車のライトは必要？'
  assert.deepEqual(fill(park, q), {
    lightTime: 'night',
    lightRoad: 'street',
    parkType: 'car',
    parkWidth: 550,
  })
  assert.deepEqual(fill(drive, q), { lightTime: 'dark', lightRoad: 'street', darkRange: 51 })
})
test('自転車の話題は文をまたいで保持し、普通車に乗り換えたら自転車の灯火を案内しない', () => {
  const bike = '自転車について。歩道を走れる？日没後はライトが必要？'
  const motor = '自転車は歩道を走れる？普通車で日没後はライトが必要？'
  assert.deepEqual(ids(bike).sort(), ['cyclelamp', 'sidewalk'])
  assert.deepEqual(ids(motor).sort(), ['carlamp', 'sidewalk'])
  assert.ok(guidesFor(bike).some((x) => x.id === 'bike-night'))
  assert.ok(!guidesFor(motor).some((x) => x.id === 'bike-night'))
  assert.equal(fill(drive, motor).lightTime, 'night')
})
