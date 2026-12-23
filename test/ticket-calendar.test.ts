import test from 'node:test'
import assert from 'node:assert/strict'
import { decide, getRule } from '../src/registry.ts'
import { ticketPaymentIds, ticketRequests } from '../src/router/ticket.ts'
import { proposals } from '../src/consult/extract.ts'
import { replaceFact } from '../src/consult/fields.ts'
import { observe } from '../checks/external/score.ts'
import { ticketCalendarExamples } from '../src/examples/ticket-calendar.ts'
import { ticketFacts } from '../src/consult/ticket-inputs.ts'
const term = getRule('ticketdays')!
test('手続を特定できない場合も、一括入力済みの不正な日付は見逃さない', () => {
  const d = decide('ticketdays', { paper: 'unknown', received: '4月31日' })
  assert.equal(d.status, 'invalid')
  assert.ok(d.fieldsToCheck?.includes('received'))
})
const mail = { paper: 'mail', stated: '2026-09-30', received: '2026-10-01', hardship: 'regular' }
const probe = (q: string) => proposals(term, q, '2026-12-18')
const actual = (q: string) => observe(q).selected.filter((id) => ticketPaymentIds.includes(id))
test('確定する日付は告知日、通告書の日付、届いた日を区別。和暦も扱い、月日だけなら年を埋めない', () => {
  for (const q of [
    '青切符の告知日は2026年12月28日。仮納付の期限は？',
    '告知日は令和八年十二月二十八日。青きっぷは何日以内？',
    '2026年12月28日に青切符を受け取りました。仮納付はいつまで？',
    '青キップを２０２６年１２月２８日に受け取った。納付期限も知りたい。',
  ])
    assert.deepEqual(probe(q), { paper: 'blue', toldOn: '2026-12-28' }, q)
  for (const q of [
    '反則金の通告書が郵送で届きました。通告日は2026年9月30日、受取日は2026年10月1日。通常の期間は？',
    '交通反則通告書が郵便で届きました。通常の期間を計算。受取日は2026/10/01、記載の通告日は2026/9/30。',
  ])
    assert.deepEqual(probe(q), mail, q)
  for (const q of [
    '青切符の告知日は2026年11月31日です。',
    '告知日は12月28日。青切符の仮納付は？',
    '告知日は2026年12月28日か2026年12月29日。',
    '告知日は2026年12月28日以前。',
    '2026年10月1日に違反したら青切符を受け取った。',
    '告知日は2026年10月1日じゃない。',
    '告知日は2026年9月30日と訂正されるはずです。',
    '友人が2026年12月28日に青切符を受け取った。',
  ])
    assert.equal(probe(q).toldOn, undefined, q)
  assert.deepEqual(probe('反則金の仮納付の期限と、通告書の送付費用は？'), {})
  assert.deepEqual(probe('通告書が郵送で届き、通告日は2026年12月15日と2026年12月16日です。'), {
    paper: 'mail',
  })
  assert.equal(ticketFacts('ticketslip', '本納付書をなくしていません')?.loss, undefined)
  assert.equal(ticketFacts('ticketslip', '本納付書をなくしたらしい')?.loss, undefined)
})
test('日付の入替え、特例の認定待ち、異なる手続への訂正で、未入力の日付を生成しない', () => {
  const d = decide(term.id, mail)
  assert.deepEqual(d.values, {
    effective: '2026-10-01',
    base: '2026-10-01',
    start: '2026-10-02',
    span: 10,
    last: '2026-10-11',
  })
  for (const ref of ['trafficOrder.48.1', 'trafficOrder.52.2', 'traffic.128.1'])
    assert.ok(d.refs.includes(ref))
  const early = decide(term.id, { ...mail, stated: mail.received, received: mail.stated })
  assert.deepEqual(early.values, d.values)
  assert.ok(!early.refs.includes('trafficOrder.52.2'))
  const later = { ...mail, hardship: 'accepted', ended: '2026-10-20' }
  const exceptional = decide(term.id, later)
  assert.equal(exceptional.values.base, later.ended)
  assert.equal(exceptional.values.effective, mail.received)
  assert.equal(exceptional.values.last, '2026-10-30')
  assert.ok(exceptional.refs.includes('trafficOrder.51.1'))
  assert.deepEqual(replaceFact(term, later, 'paper', 'blue').facts, { paper: 'blue' })
  assert.deepEqual(replaceFact(term, later, 'paper', 'direct').facts, { paper: 'direct' })
  assert.deepEqual(replaceFact(term, later, 'hardship', 'regular').facts, mail)
  assert.deepEqual(replaceFact(term, later, 'hardship', 'ongoing').facts, {
    paper: 'mail',
    hardship: 'ongoing',
  })
  const slip = getRule('ticketslip')!
  assert.deepEqual(replaceFact(slip, { stage: 'full', loss: 'lost', timing: 'in' }, 'stage', 'pre').facts, {
    stage: 'pre',
  })
  for (const e of ticketCalendarExamples) {
    const r = decide(e.rule, e.facts)
    if (r.status === 'invalid' || r.status === 'review' || r.status === 'missing')
      assert.deepEqual(r.values, {}, e.id)
  }
})
test('照会だけで期限が伸びた、入金だけで公訴制限が確定したとは扱わない', () => {
  const stopped = decide(term.id, { paper: 'blue', correction: 'yes' })
  assert.deepEqual(stopped.values, { covers: 0 })
  assert.ok(stopped.refs.includes('traffic.127.2'))
  const relief = decide(term.id, { paper: 'direct', hardship: 'ongoing' })
  assert.equal(relief.status, 'review')
  assert.ok(relief.refs.includes('trafficOrder.51.1'))
  const reissue = decide('ticketslip', { stage: 'pre', loss: 'lost', timing: 'in' })
  assert.equal(reissue.status, 'review')
  assert.ok(reissue.refs.includes('trafficOrder.52.6'))
  const disputed = decide('ticketcase', { basis: 'dispute', progress: 'paid' })
  assert.equal(disputed.status, 'review')
  assert.deepEqual(disputed.values, {})
  for (const progress of ['paid', 'credited', 'before', 'open', 'past', 'unsure']) {
    const q = decide('ticketcase', { basis: 'valid', progress, failure: 'unknown' })
    if (progress === 'credited') assert.ok(q.refs.includes('traffic.129.3'))
    if (q.status === 'unmet') assert.match(q.detail, /決まるわけではありません/)
    if (progress === 'before' || progress === 'unsure') assert.equal(q.status, 'review')
  }
})
test('分割の質問、期限の計算、再交付、公訴制限を分ける。語順を逆にしても拾い、居所や氏名を求めない', () => {
  const qs: [string, string][] = [
    ['ticketdays', '交通反則金の本納付期限はいつ？'],
    ['ticketslip', '反則金の納付書をなくした。再交付の方法は？'],
    ['ticketpay', '交通反則金の分割払いは可能？'],
    ['ticketcase', '通告の前に反則者を公訴提起できる？'],
  ]
  for (const [id, q] of qs) {
    assert.deepEqual(actual(q), [id], q)
    for (const [id2, r] of qs)
      if (id !== id2) {
        const text = q + 'それと、' + r
        assert.deepEqual(actual(text).sort(), [id, id2].sort(), text)
      }
  }
  assert.deepEqual(actual('反則金の通告書が遅れて届いた。いつまでに払う？納付書もなくした。'), [
    'ticketdays',
    'ticketslip',
  ])
  assert.deepEqual(actual('青切符の用紙をなくした'), [])
  assert.deepEqual(actual('青切符の仮納付書をなくした'), ['ticketslip'])
  assert.deepEqual(actual('青切符の仮納付書がやぶれました'), ['ticketslip'])
  assert.deepEqual(actual('反則金の期限が切れた。まだ払える？'), [])
})
test('返金の時期・導入時期・免停・紛失した別の物を納付期限や納付書の再交付と誤認しない', () => {
  for (const q of [
    '交通反則金の告知書を汚した。再交付できる？',
    '青切符で免停は何日？',
    '反則金をいつまでに返してくれますか',
    '反則金の還付には何日かかる？',
    '交通反則金の納付書がいつまで経っても届かない',
    '仮納付した交通反則金はいつまでに戻るの',
    '青切符の期限が切れたのでどうすればいい？',
    '分割納付の手数料って高い？反則金について',
    '反則金の支払後に領収書をなくした。再発行できる？',
    '運転免許をなくしました。交通反則金の納付書はあります。',
    '反則金がまだ来ません。免許停止はいつまで？',
    '反則金に加えて税金の支払い期限も知りたい',
    '反則金の納付方法と年金分割の請求方法は？',
    '交通反則金と遺産分割で必要な書類は？',
    '交通反則金は分割しない。車両盗難で自賠責の手続きは？',
    '交通反則金の再交付手数料はいくら？',
    '反則金の分納や期限ではなく、関西で振込できる銀行を教えて',
    '青切符の書面を受け取りたくない。公訴時効はいつまで？',
    '反則金の本納付書をなくしていません',
    '反則金の納付書の保管期限はいつまで？',
    '納付書の再交付に何日かかるの？',
    '交通反則金の仮納付は何日で返ってくる',
    '自転車に青切符が導入されるのは何月何日から？',
    '交通反則金はどこで払いますか？ 住民税はいつまでに納めますか？',
    '青切符の効力は何日続きますか',
    '反則金の督促状はいつまでに届く？',
    '反則金は分割不要。郵便局でも納付できますか',
    '交通反則金で期限を過ぎた後、通告書の期限後に払うには？',
    '青切符の仮納付は何曜日？',
    '青切符で何日間前科が付きますか？',
  ]) {
    for (const text of [q, '質問です。' + q, q.normalize('NFKC')]) {
      assert.deepEqual(
        [...ticketRequests(text).keys()].filter((id) => ticketPaymentIds.includes(id)),
        [],
        text,
      )
      assert.deepEqual(actual(text), [], text)
    }
  }
})
test('事情がやんだ日だけ、申請中、仮定、否定や矛盾から特例を決めない', () => {
  const prefix = '反則金の通告書を窓口で受け取った。受取日は2026年10月2日。'
  const end = 'やむを得ない事由がやんだ日は2026年10月7日。'
  const accepted = '反則金の特例認定済み。'
  for (const hint of [
    '',
    '認定を申請中。',
    '反則金の特例認定済みか不明。',
    '取消。' + accepted,
    '特例なし。' + accepted,
    '仮に' + accepted,
    '友人が' + accepted,
    '反則金の特例認定済みではない。',
    '審査中。' + accepted,
    '通常の期間。' + accepted,
  ]) {
    const f = probe(prefix + hint + end)
    assert.notEqual(f.hardship, 'accepted', hint)
    assert.equal(f.ended, undefined, hint)
  }
  assert.deepEqual(probe(prefix + accepted + end), {
    paper: 'direct',
    received: '2026-10-02',
    hardship: 'accepted',
    ended: '2026-10-07',
  })
})
