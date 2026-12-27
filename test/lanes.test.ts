import test from 'node:test'
import assert from 'node:assert/strict'
import { getRule, decide } from '../src/registry.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { laneExamples } from '../src/examples/lanes.ts'
import { laneReplies } from '../src/consult/lanes.ts'
import { laneIds, laneRequests } from '../src/router/lanes.ts'
import { offenceRequests } from '../src/router/offences.ts'
import { topicsFor } from '../src/consult/plan/topics.ts'
import { acceptsText, replaceFact } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { proposals } from '../src/consult/dialog.ts'
import { roadlaneExamples, roadlaneJourneys } from '../checks/roadlane-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { splitRequests, readRequests } from '../src/consult/plan/requests.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
const bus = 'buslane',
  arrow = 'arrowlane',
  tow = 'towlane'
const ids = (q: string) => topicsFor(q).topics.map((x) => x.id)
const fill = (id: string, q: string) => proposals(getRule(id)!, q, '2026-12-18')
const find = (id: string) => laneExamples.find((x) => x.id === id)!.facts
test('専用では通常の乗用車を除外し、優先では混雑と接近を分ける。小型特殊は両者で異なる', () => {
  for (const busKind of ['small', 'regular', 'light', 'eligible']) {
    const plain = { busKind, busReason: 'plain' }
    const exception = busKind === 'small' || busKind === 'regular'
    const only = decide(bus, { busSign: 'only', ...(busKind === 'regular' ? plain : { busKind }) })
    assert.deepEqual(only.values, busKind === 'regular' ? { busApplies: 1, busAvoid: 1 } : { busApplies: 0 })
    for (const busFlow of ['clear', 'coming', 'blocked', 'other']) {
      const d = decide(bus, { busSign: 'priority', ...(exception ? { ...plain, busFlow } : { busKind }) })
      assert.deepEqual(
        d.values,
        !exception
          ? { busApplies: 0 }
          : busFlow === 'other'
            ? {}
            : busFlow === 'coming'
              ? { busApplies: 1, busExit: 1 }
              : { busApplies: 1, busAvoid: +(busFlow === 'blocked') },
      )
      assert.equal(d.status, busFlow === 'other' && exception ? 'review' : 'calculated')
    }
  }
  assert.deepEqual(
    decide(bus, { busSign: 'priority', busKind: 'regular', busReason: 'plain' }).status,
    'missing',
  )
})
test('進行方向別の指定。原付が二段階右折の交差点で左折しても除外。直進は別に扱う', () => {
  const base = { arrowSign: 'yes', arrowVehicle: 'turn' }
  for (const arrowVehicle of ['motor', 'straight', 'turn']) {
    const active = { ...base, arrowVehicle, ...(arrowVehicle === 'turn' ? { arrowTwo: 'no' } : {}) }
    for (const arrowMatch of ['aligned', 'different', 'rule', 'other']) {
      const d = decide(arrow, { ...active, arrowWhy: 'none', arrowMatch })
      assert.equal(
        d.status,
        arrowMatch === 'aligned'
          ? 'met'
          : arrowMatch === 'different'
            ? 'unmet'
            : arrowMatch === 'rule'
              ? 'calculated'
              : 'review',
      )
    }
    for (const arrowWhy of ['works', 'emergency'])
      assert.equal(decide(arrow, { ...active, arrowWhy }).values.arrowException, 1)
  }
  for (const arrowTwo of ['yes', 'other']) {
    const d = decide(arrow, { ...base, arrowTwo })
    assert.equal(d.status, arrowTwo === 'yes' ? 'calculated' : 'review')
    assert.deepEqual(d.values, arrowTwo === 'yes' ? { arrowApplies: 0 } : {})
  }
})
test('被けん引車が750kgを超える場合でも本線の種類、指定と例外を順に確認する', () => {
  const unit = { towUnit: 'equipped' }
  for (const kg of [1, 499, 749, 750, 751, 752, 999, 200000]) {
    const bare = { ...unit, trailerGross: kg }
    if (kg <= 750) {
      assert.deepEqual(decide(tow, bare).values, { towHeavy: 0 })
      continue
    }
    for (const towRoad of ['express', 'marked', 'dedicated']) {
      const at = { ...bare, towRoad }
      assert.deepEqual(decide(tow, { ...at, towCase: 'slow' }).values, {
        towHeavy: 1,
        towSpecial: 1,
        towRight: 1,
      })
      for (const towCase of ['forced', 'yield', 'keep'])
        assert.deepEqual(decide(tow, { ...at, towCase }).values, {
          towHeavy: 1,
          towSpecial: 1,
          towException: 1,
        })
      assert.deepEqual(decide(tow, { ...at, towCase: 'plain' }).values, {
        towHeavy: 1,
        towSpecial: 1,
        [towRoad === 'marked' ? 'towDesignated' : 'towFirst']: 1,
      })
      assert.equal(decide(tow, { ...at, towCase: 'other' }).status, 'review')
    }
  }
})
test('表示・車両・重量が変われば不要な回答を消し、古い欄を含むログは判定しない', () => {
  for (const [id, e, k, v] of [
    [bus, 'coming', 'busSign', 'off'],
    [bus, 'blocked', 'busSign', 'only'],
    [bus, 'only', 'busKind', 'small'],
    [arrow, 'wrong', 'arrowSign', 'no'],
    [arrow, 'wrong', 'arrowVehicle', 'cycle'],
    [arrow, 'direct', 'arrowTwo', 'yes'],
    [tow, 'express', 'trailerGross', 750],
    [tow, 'marked', 'towUnit', 'different'],
    [tow, 'slow', 'towRoad', 'outside'],
  ] as const) {
    const f = find(id + '-' + e)
    const change = replaceFact(getRule(id)!, f, k, v)
    assert.ok(change.cleared.length > 0)
    assert.equal(decide(id, { ...f, [k]: v }).status, 'invalid')
    assert.equal(decide(id, change.facts).status, v === 'different' ? 'review' : 'calculated')
  }
})
test('教則・法令と66件を記録。ハッシュだけ直した車両総重量のすり替えも拒む', async () => {
  assert.equal(laneExamples.length, 66)
  for (const e of laneExamples) {
    const log = await issue(e.rule, e.facts, 'test', e.id)
    assert.equal(log.record.decision.status, e.status)
    assert.deepEqual(log.record.decision.values, e.expected, e.id)
    assert.ok(log.record.reading.some((x) => x.url.includes('20261106kyousoku.pdf')))
    assert.equal(await replay(log, 'test'), 'match')
  }
  const sample = await issue(tow, find(tow + '-equal'), 'test')
  assert.deepEqual(sample.record.facts, { towUnit: 'equipped', trailerGross: 750 })
  sample.record.facts = { towUnit: 'equipped', trailerGross: 751 }
  assert.equal(await replay(sample, 'test'), 'modified')
  sample.sha256 = await digest(sample.record)
  assert.equal(await replay(sample, 'test'), 'mismatch')
})
test('3種類の通行帯の選択肢を短文と数値で答え直せる。否定を肯定扱いしない', () => {
  for (const [idField, dict] of Object.entries(laneReplies)) {
    const [id, key] = idField.split('.')
    const rule = getRule(id)!
    assert.ok(acceptsText(rule.fields[key], key, rule))
    for (const [value, words] of Object.entries(dict))
      for (const s of words) {
        assert.deepEqual(readReply(rule, key, {}, s), { kind: 'answer', value }, idField + ' ' + s)
        assert.equal(readReply(rule, key, {}, s + 'とは言っていない').kind, 'error', idField + ' ' + s)
      }
    assert.equal(readReply(rule, key, {}, 'あとで').kind, 'skip')
  }
  for (const [word, value] of [
    ['750kg', 750],
    ['751キログラム', 751],
    ['0.751t', 751],
    ['1.5トン', 1500],
  ] as const)
    assert.deepEqual(readReply(getRule(tow)!, 'trailerGross', { towUnit: 'equipped' }, word), {
      kind: 'answer',
      value,
    })
})
test('色、原付という略称、交差点全体の矢印だけでは専用の表示や車種を決めない', () => {
  assert.deepEqual(fill(bus, '赤いバスレーンを通れる？'), {})
  assert.deepEqual(fill(bus, 'バス専用とバス優先の違いは？'), {})
  assert.deepEqual(fill(bus, '渋滞中だがバス優先レーンに普通車で入っていい？'), {
    busSign: 'priority',
    busKind: 'regular',
  })
  assert.deepEqual(fill(arrow, '直進レーンから左折したい。原付なら？'), {})
  assert.deepEqual(fill(arrow, '自転車で左折専用レーンから直進するのは違反ですか？'), {
    arrowSign: 'yes',
    arrowVehicle: 'cycle',
  })
  assert.deepEqual(fill(arrow, '普通車で左折専用レーンから直進したら何点？'), {
    arrowSign: 'yes',
    arrowVehicle: 'motor',
    arrowMatch: 'different',
  })
  assert.deepEqual(fill(arrow, '普通車で左折レーンから直進できる？'), { arrowVehicle: 'motor' })
  assert.deepEqual(fill(arrow, '一般原付で二段階右折の交差点の直進専用レーンから直進できる？'), {
    arrowSign: 'yes',
    arrowVehicle: 'straight',
    arrowMatch: 'aligned',
  })
  assert.deepEqual(fill(arrow, '一般原付で二段階右折の交差点を左折、左折専用レーンに従う？'), {
    arrowSign: 'yes',
    arrowVehicle: 'turn',
    arrowTwo: 'yes',
  })
})
test('トレーラーの車両総重量だけを読む。空車、積載量、概数、重さの範囲、先頭車、矛盾する値は仮入力しない', () => {
  for (const w of [
    '車両重量750kg',
    '積載量751kg',
    '最大積載量800キロ',
    '750kg',
    '自重800キロ',
    '全長750cm',
    '車両総重量751',
    '車両総重量750kg超',
    '車両総重量750kg未満',
    '車両総重量750kg以下',
    '車両総重量750kg以上',
    '車両総重量は約750kg',
    '車両総重量は-751kg',
    '車両総重量は7 51kg',
    '車両総重量75,0kg',
    '車両総重量751kgか800kg',
    '車両総重量750.1kg',
    '車両総重量0.7501t',
    '車両総重量749〜751kg',
    '車両総重量は740から750kg',
    '連結後の総重量8t',
    '車両総重量2.0tの牽引車で引く',
    'けん引する車の車両総重量3tで引く',
    '車両総重量750kgだったかもしれない',
  ]) {
    const q = w + 'のトレーラーを引いて高速道路でどのレーンを走る？'
    assert.equal(fill(tow, q).trailerGross, undefined, q)
  }
  for (const [w, kg] of [
    ['０．７５ｔ', 750],
    ['0.751トン', 751],
    ['750キログラム', 750],
    ['1,500kg', 1500],
    ['2t', 2000],
    ['0kg', 0],
    ['200001kg', 200001],
  ] as const) {
    for (const s of ['車両総重量' + w + 'のトレーラー', 'トレーラーの車両総重量は' + w]) {
      const q = s + '、高速のどのレーンを走る？'
      assert.deepEqual(fill(tow, q), { trailerGross: kg }, q)
    }
  }
  assert.deepEqual(fill(tow, '車両総重量751kgのトレーラー。高速で遅い車を追い越したい'), {
    trailerGross: 751,
  })
})
test('近い語を含む60問で誤起動しない。制度・料金・設置・時間・外国・否定を分け、反則金だけなら該当行へ', () => {
  const outside = [
    '日本以外のバスレーンの走り方',
    '台湾のバス専用レーンは走れる？',
    'バス優先席を使えるのは何歳？',
    'バス専用の駐車場に普通車を停めたい',
    'バス専用道路に入っていい？',
    'バス優先信号の意味は？',
    'バスレーンは何時から何時まで？',
    'バス専用レーンの色の塗り方を英語で',
    '路線バスの発進を妨害したら何点？',
    '幼稚園バスを追い越す側の注意義務',
    'バス専用レーンではなく自転車専用通行帯を知りたい',
    'バス専用レーンの取り締まりの場所',
    'バス専用レーンの時刻表',
    'バスレーンを守らない車を通報したい',
    'バスの優先乗車は何時から？',
    'バ ス レ ー ン の 塗 装 費 用 は？',
    '路線バス等優先通行帯違反は何点？',
    'バス優先レーンの反則金だけ知りたい',
    'バス専用レーンの料金はいくら？',
    '交差点の矢印信号の意味',
    '信号機の矢印が点灯したら直進できる？',
    '右折専用レーンの工事費',
    '指定方向外進行禁止の標識に従うべき？',
    '前の車が指定通行区分へ車線変更。後続車は譲る必要がある？',
    '対向車が右折専用レーンから直進したら過失割合は？',
    '右折専用車線を直進しなかった。反則金はいくら？',
    '赤信号で左折する自転車について',
    '自転車専用通行帯の通り方',
    '右折専用レーンの事故で保険はいくら？',
    '交差点の進行方向別通行区分の英訳は？',
    '交差点の右折専用車線をゲームで作る',
    '高速道路でトレーラーの最高速度は？',
    '大型トレーラーの高速料金はいくら？',
    '750kgを超えるトレーラーのけん引免許は必要？',
    '故障車のけん引料金はいくら？',
    'トレーラーの走行車線を動画編集したい',
    'トレーラーの車検費用の目安',
    '新作映画のトレーラーに高速の追い越し車線が映る',
    'けん引車は高速道路で何キロ出していい？',
    'トレーラーが高速で追い越し中に事故。過失割合は？',
    '牽引自動車本線車道通行帯違反で反則金はいくら？',
    'けん引車は高速道路を通れる？',
    'トレーラーを高速道路のどこに駐車できる？',
    'トレーラーで高速道路の追越車線を走る動画を翻訳',
    'アメリカでトレーラーは高速道路のどのレーンを通行しますか',
    '高速道路の牽引車の工賃はどこで調べられる？',
    '高速道路の通行区分違反は何点？',
    'トレーラー総重量750kg以上の自動車税はいくら？',
    '電動キックボードでバス専用道路を走れる？',
    'バスレーンの監視カメラはどこ？',
    '指定通行区分違反の罰金はいくら？',
    'バス専用レーンには入っていない。何点引かれる？',
    '交差点で右折レーンへ車線変更する何秒前に合図する？',
    '交差点で右折専用車線に入る合図は何メートル前？',
    '路線バス優先レーンがなくなったら渋滞しますか？',
    'トレーラーの高速道路での走行車線の幅は？',
    '路線バスがバスレーンを出る合図は？',
    '右折専用レーンの標識のサイズは？',
    '交差点の矢印の写真の撮り方',
    'トレーラーを引いて高速道路のどこで休憩できる？',
  ]
  const rows: Record<number, string> = { 17: 'priorityrate', 41: 'towrate', 51: 'arrowrate' }
  assert.equal(outside.length, 60)
  for (const [i, q] of outside.entries()) {
    assert.deepEqual([...laneRequests(q)], [], q)
    assert.deepEqual(
      ids(q).filter((x) => laneIds.has(x)),
      [],
      q,
    )
    assert.deepEqual(
      [...offenceRequests(q).keys()].filter((x) =>
        ['arrowrate', 'bandrate', 'priorityrate', 'towrate'].includes(x),
      ),
      rows[i + 1] ? [rows[i + 1]] : [],
      q,
    )
    const a = begin(q)
    if (a.kind === 'dialog') assert.ok(!laneIds.has(a.session.rule.id), q)
    if (a.kind === 'plan')
      assert.ok(
        a.plan.items.every((x) => !laneIds.has(x.session.rule.id)),
        q,
      )
  }
})
test('バスが後ろから来た場面と停留所を発進するとき、高速の一般通行帯とけん引中を区別', () => {
  const q = '後方から路線バスが来たらバスレーンを出る必要がありますか'
  assert.deepEqual(ids(q), [bus])
  assert.ok(!guidesFor(q).some((x) => x.id === 'route-bus'))
  assert.deepEqual(ids('けん引車は高速道路で追越車線に入れる？'), [tow])
  assert.deepEqual([...laneRequests('バスレーンではなく路線バスの発進妨害は何点？')], [])
  assert.deepEqual(ids('普通車でバス優先レーン違反です。何点？'), ['priorityrate'])
  assert.deepEqual(ids('自転車の指定通行区分違反の反則金は？'), ['arrowrate'])
})
test('車種・道路・金額・総重量が他の質問から入らない。否定のキロ数を速度として扱わない', () => {
  const q =
    'トレーラーの車両総重量は751kg。高速自動車国道の本線車道で通行区分の指定あり、どこを走る？普通車で一般道の20キロオーバーは何点？'
  assert.deepEqual(fill(tow, q), { trailerGross: 751, towRoad: 'marked' })
  assert.deepEqual(fill('speedfine', q), {
    paceCar: 'car',
    paceMode: 'over',
    paceOver: 20,
    paceRoad: 'street',
  })
  for (const w of ['積載量が20キロオーバー', '牽引する車の重量が20キロオーバー', '荷物が20キロ超過'])
    assert.ok(!ids(w + 'のトレーラーの罰金は？').includes('speedfine'))
  const rates = '普通車のバス優先通行帯違反と大型車の牽引自動車本線車道通行帯違反の反則金は？'
  assert.equal(fill('priorityrate', rates).rateCar, 'car')
  assert.equal(fill('towrate', rates).rateCar, 'large')
  const list =
    '普通車の指定通行区分違反、通行区分違反、路線バス等優先通行帯違反、牽引自動車本線車道通行帯違反の反則金と点数を比較して'
  for (const id of ['arrowrate', 'sectionrate', 'priorityrate', 'towrate'])
    assert.equal(fill(id, list).rateCar, 'car')
})
test('複合48問。税金を含む場合も明記された事実と聞き返す欄を別々に照合', () => {
  assert.equal(roadlaneExamples.length, 48)
  assert.equal(roadlaneJourneys.length, 48)
  const rows = roadlaneExamples.map(inspectQuestion)
  assert.ok(rows.every((r) => r.match))
  assert.equal(rows.flatMap((r) => r.actual).length, 102)
  const checks = rows.flatMap((r) => r.fieldChecks)
  assert.equal(checks.filter((k) => k.expected !== null).length, 137)
  assert.equal(checks.filter((k) => k.expected === null).length, 208)
})

test('複数の論点と独立した相談を区別し、前の車両や給与を次の判断に使わない', () => {
  for (const j of roadlaneJourneys) assert.deepEqual(splitRequests(j.question), [j.question])
  for (const q of [
    ['左折のためにバス専用レーンに入るのはいい？', '路線バス等優先通行帯違反の反則金はいくら？'],
    ['普通車で工事でやむを得ず右折専用レーンを直進していい？', '大型車のながらスマホの反則金は？'],
    ['年収5000万の税金と普通車の免許証不携帯の反則金は？', '指定通行区分違反の反則金はいくら？'],
    ['車両総重量750kgのトレーラーで高速のどの車線を走る？', '免許証不携帯の反則金はいくら？'],
    ['バス優先通行帯は普通車も使える？', '赤信号無視の反則金と点数は？'],
  ]) {
    const rows = readRequests(q.join('別件で'))
    assert.deepEqual(
      rows.map((x) => x.initial),
      q.map((s) => begin(s)),
    )
  }
})
