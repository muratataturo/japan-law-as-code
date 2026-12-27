import test from 'node:test'
import assert from 'node:assert/strict'
import { asOf } from '../src/source.ts'
import { rules, getRule } from '../src/registry.ts'
import type { Facts } from '../src/engine.ts'
import { calendar } from '../src/consult/dates.ts'
import { proposals, start, progress } from '../src/consult/dialog.ts'
import { readReply } from '../src/consult/reply.ts'

const today = '2026-12-18'
const propose = (id: string, s: string) => proposals(getRule(id)!, s, today)

test('昭和元年の初日から法令基準日まで、毎日を独立の日本暦実装と照合する', () => {
  const format = new Intl.DateTimeFormat('ja-JP-u-ca-japanese', { dateStyle: 'long', timeZone: 'Asia/Tokyo' })
  let count = 0
  for (let t = Date.parse('1926-12-25'); t <= Date.parse(asOf); t += 86400000) {
    const formatted = format.format(t)
    assert.equal(calendar(formatted, today), new Date(t).toISOString().slice(0, 10), formatted)
    count++
  }
  assert.ok(count > 36500)
})

test('初日・末日・閏日・元年、漢数字と全角入力を検査し、改元前後の不正な表記は聞き直す', () => {
  const holiday = getRule('holiday')!
  for (const [text, value] of [
    ['昭和元年12月25日', '1926-12-25'],
    ['昭和６４年１月７日', '1989-01-07'],
    ['平成元年1月8日', '1989-01-08'],
    ['平成31年4月30日', '2019-04-30'],
    ['令和元年五月一日', '2019-05-01'],
    ['令和６年２月２９日', '2024-02-29'],
    ['令和八年九月二十二日', '2026-09-22'],
    ['令和08年09月22日', '2026-09-22'],
    ['2026/9/22', '2026-09-22'],
  ]) {
    assert.deepEqual(readReply(holiday, 'day', {}, text + 'です。', today), { kind: 'answer', value }, text)
    assert.deepEqual(propose('holiday', text + 'は祝日？'), { day: value }, text)
  }
  for (const s of [
    '昭和元年12月24日',
    '昭和64年1月8日',
    '平成元年1月7日',
    '平成31年5月1日',
    '平成32年1月1日',
    '令和元年4月30日',
    '令和0年6月1日',
    '令和100年1月1日',
    '令和8年2月29日',
    '令和八年四月三十一日',
    '令和2026年9月22日',
    '令和八年九月',
    '令和九月二十二日',
    '大正15年1月1日',
    '昭和六四年1月7日',
    '令和元年1月1日と令和8年9月22日',
    '令和8年9月22日か23日',
    '令和8年9月22日と明日',
  ]) {
    assert.equal(readReply(holiday, 'day', {}, s, today).kind, 'error', s)
    assert.deepEqual(propose('holiday', s + 'は祝日？'), {}, s)
  }
})

test('全ルールの日付欄で、何の日かが明記された値を取り込む', () => {
  assert.deepEqual(propose('period', '2026-09-01から2か月の期間計算'), {
    event: '2026-09-01',
    amount: 2,
    unit: 'months',
  })
  assert.deepEqual(propose('period', '2026-02-29から2か月の期間計算'), {})
  assert.deepEqual(propose('period', '2026/9/1から2か月から4か月の期間計算').amount, undefined)
  const checked = new Set<string>()
  const rows: [string, string, Facts][] = [
    [
      'penwindow',
      '令和8年3月31日に退職した。国民年金の失業特例免除はいつまで？',
      { reliefScheme: 'regular', reliefLeft: '2026-03-31' },
    ],
    [
      'penyear',
      '学生納付特例は何年度の所得？2026年5月分です。',
      { reliefScheme: 'study', coveredDay: '2026-05-01' },
    ],
    ['penlimit', '2024年11月分の国民年金、納付猶予はいつまでに申請する？', { coveredDay: '2024-11-01' }],
    ['nhispan', '令和8年3月31日に退職。国保料の離職軽減はいつまで？', { lossDay: '2026-03-31' }],
    [
      'visitperiod',
      '住民登録ありで出国確認を受けて2か月で帰国。前の起算日は2025年8月5日。今回の上陸日は2026年4月1日、附属書10の国際免許の発給日は2026年3月10日。日本を運転できるのはいつまで？',
      {
        landingKind: 'listed',
        continuousAway: 'short',
        priorLanding: 'known',
        lastEffective: '2025-08-05',
        arrived: '2026-04-01',
        termPaper: 'idp',
        issuedAbroad: '2026-03-10',
      },
    ],
    [
      'visitperiod',
      '台湾の免許と日本語訳で2026年5月2日に初めて日本に上陸。免許の有効期限は2026年11月30日。いつまで運転できる？',
      { landingKind: 'first', arrived: '2026-05-02', termPaper: 'local', printedEnd: '2026-11-30' },
    ],
    [
      'ticketdays',
      '青切符の告知日は令和8年12月28日です。仮納付の期限は？',
      { paper: 'blue', toldOn: '2026-12-28' },
    ],
    [
      'ticketdays',
      '反則金の通告書が郵送で届いた。通告日は2026年9月30日、実際の受取日は2026年10月1日。反則金の特例認定済み。認められた事情がやんだ日は2026年10月5日。期限は？',
      {
        paper: 'mail',
        stated: '2026-09-30',
        received: '2026-10-01',
        hardship: 'accepted',
        ended: '2026-10-05',
      },
    ],
    ['jobenter', '入社日は令和8年4月1日。雇用保険の資格取得届の期限は？', { eventDay: '2026-04-01' }],
    [
      'jobexit',
      '2026年3月31日退職。雇用保険の資格喪失届の期限は？',
      { basis: 'leaving', eventDay: '2026-03-31' },
    ],
    ['jobshift', '2026年12月19日付で転勤。雇用保険の転勤届はいつまで？', { eventDay: '2026-12-19' }],
    ['hirein', '社会保険の資格取得日は2026年4月1日。取得届はいつまで？', { eventDay: '2026-04-01' }],
    [
      'hireout',
      '健康保険の資格喪失日は2026年4月1日。会社の喪失届はいつまで？',
      { basis: 'lost', eventDay: '2026-04-01' },
    ],
    ['careturn', '1961年4月1日生まれ。65歳になるので介護保険料は何月分から？', { born: '1961-04-01' }],
    ['parkday', '放置車両確認標章の取付日は2026年12月2日。30日目は？', { markedOn: '2026-12-02' }],
    ['nhistart', '2026年4月1日に扶養から外れた。国民健康保険に何日以内に入る？', { lostOn: '2026-04-01' }],
    ['nhiexit', '就職で社保の資格取得日は2026年4月1日。国保はいつまで使える？', { joinedOn: '2026-04-01' }],
    [
      'volend',
      '任意継続をやめたい。資格喪失申出の受理日は2026年3月30日。国保はいつから？',
      { acceptedOn: '2026-03-30' },
    ],
    ['volend', '任意継続の資格取得日は2024年2月29日、満了日はいつ？', { volFrom: '2024-02-29' }],
    [
      'volend',
      '再就職で任意継続終了。2026年4月1日に健康保険に加入するといつまで使える？',
      { joinedOn: '2026-04-01' },
    ],
    [
      'childmore',
      '児童手当を受給中、第2子の出生日は2026年6月30日、額改定請求の受理日は2026年7月15日。いつから増額？',
      { born: '2026-06-30', applied: '2026-07-15' },
    ],
    [
      'childrank',
      '上の子は2004年4月2日生まれで就職済みです。児童手当の多子加算で2026年4月分に数えますか？',
      { coveredDay: '2026-04-01', born: '2004-04-02' },
    ],
    [
      'childdrop',
      '上の子が自立。児童手当の減額事由発生日は2026年4月1日。何月分から減る？',
      { changedOn: '2026-04-01' },
    ],
    [
      'fundend',
      '破産申立日は令和8年9月1日、退職日は2026年3月1日。対象期間に入る？',
      { origin: 'court', petition: '2026-09-01', left: '2026-03-01' },
    ],
    [
      'fundwhen',
      '破産決定日は2026年9月1日。機構への請求期限は？',
      { filing: 'claim', trigger: '2026-09-01' },
    ],
    [
      'funditem',
      '基本給の支払期日は2026-02-25。退職日は令和8年3月1日。機構への請求日は2026/9/2。',
      { wageType: 'salary', left: '2026-03-01', due: '2026-02-25', demand: '2026-09-02' },
    ],
    [
      'paylate',
      '未払給与の遅延利息。退職日は2026-03-31。給料日は2026-04-10。実際の支払日は2026-04-20。',
      { kind: 'wage', left: '2026-03-31', due: '2026-04-10', paid: '2026-04-20' },
    ],
    ['avgspan', '休業初日は令和8年6月29日。平均賃金の算定期間は？', { event: '2026-06-29' }],
    [
      'renewwindow',
      '運転免許の更新はいつから？今回の誕生日は令和8年11月23日。',
      { anniversary: '2026-11-23' },
    ],
    [
      'resplace',
      '令和8年1月2日に転居。令和8年度の住民税はどこに払う？',
      { moved: '2026-01-02', fiscal: 2026 },
    ],
    ['resadjust', '公的年金の住民税。本徴収税額の変更日は令和8年10月10日です。', { revisedOn: '2026-10-10' }],
    ['legalcare', '令和8年4月1日に離婚しました。法定養育費の月額は？', { divorce: '2026-04-01' }],
    ['carepriority', '2026年4月2日に生じた養育費の先取特権の上限は？', { arose: '2026-04-02' }],
    ['assetlimit', '離婚成立日は2026-03-31。財産分与はいつまで？', { divorce: '2026-03-31' }],
    ['splitlimit', '2026/04/01に離婚。年金分割の請求期限は？', { divorce: '2026-04-01' }],
    ['schoolstart', '2017年4月1日生まれの子の入学はいつ？', { born: '2017-04-01' }],
    ['nurseage', '子の生年月日は平成29年4月2日。看護休暇は何歳まで？', { born: '2017-04-02' }],
    ['parentend', '2026年4月1日生まれの子、育休はいつまで？', { born: '2026-04-01' }],
    [
      'parentplus',
      '生年月日は2026-04-01、配偶者の育休初日は2026-06-01、本人の育休開始日は2026-09-01です',
      { born: '2026-04-01', partner: '2026-06-01', planned: '2026-09-01' },
    ],
    [
      'parentnotice',
      '育休の申出日は2026-04-01、本人の育休開始予定日は2026-05-01',
      { applied: '2026-04-01', planned: '2026-05-01' },
    ],
    ['careinfo', '昭和61年4月1日生まれの社員。介護の情報提供はいつ？', { workerBirth: '1986-04-01' }],
    ['pensiondue', '令和9年2月分の国民年金の納付期限は？', { coveredDay: '2027-02-01' }],
    ['pensionpay', '2026年3月分の年金の振込日を知りたい', { coveredDay: '2026-03-01' }],
    [
      'copay',
      '生年月日は2020年9月3日。受診日は2026年12月1日。窓口負担は？',
      { born: '2020-09-03', serviceDay: '2026-12-01' },
    ],
    [
      'maternity',
      '出産予定日は令和8年10月31日、実際の出産日は2026年11月3日。出産手当金は？',
      { expectedBirth: '2026-10-31', actualBirth: '2026-11-03' },
    ],
    ['voluntary', '2026年3月31日に退職した。任意継続の申出期限は？', { retired: '2026-03-31' }],
    ['nhi', '退職日は2026年3月31日。国保への届出はいつまで？', { retired: '2026-03-31' }],
    ['benefitlimit', '対象日は令和8年9月11日。傷病手当金の申請期限は？', { trigger: '2026-09-11' }],
    ['childage', '2023年5月6日生まれ。児童手当は何歳まで？', { born: '2023-05-06' }],
    [
      'childrequest',
      '申請日は2026年4月7日で、出生日は令和8年3月31日。児童手当は何月分から？',
      { eventDay: '2026-03-31', applied: '2026-04-07' },
    ],
    ['childmonth', '令和8年8月分の児童手当の振り込みはいつ？', { coveredDay: '2026-08-01' }],
    ['renounce', '相続を知った日は2026年1月6日。相続放棄はいつまで？', { known: '2026-01-06' }],
    [
      'legitime',
      '相続開始日は2019年7月1日、侵害を知った日は2026年1月6日。遺留分の時効は？',
      { opened: '2019-07-01', discovered: '2026-01-06' },
    ],
    ['lastreturn', '令和八年一月六日に相続の開始を知った。準確定申告の期限は？', { known: '2026-01-06' }],
    ['estatefile', '2026年1月6日に相続人になったと知った。相続税はいつまでに申告？', { known: '2026-01-06' }],
    [
      'landheir',
      '相続を知った日は2026年1月6日。不動産の取得を知った日は2026年2月11日。相続登記はいつまで？',
      { known: '2026-01-06', acquired: '2026-02-11' },
    ],
    ['landdivide', '2025年6月10日に遺産分割が成立。登記の期限は？', { divided: '2025-06-10' }],
    ['landname', '住所変更日は2026年4月1日。住所変更登記の期限を知りたい', { changed: '2026-04-01' }],
    ['movein', '2026年4月1日に新住所に住み始めた。転入届はいつ？', { occurred: '2026-04-01' }],
    ['movewithin', '転居日は令和8年4月1日。転居届はいつまで？', { occurred: '2026-04-01' }],
    [
      'moveout',
      '転出日は2026年4月1日。転出届を出す日は2026年3月31日。',
      { leaving: '2026-04-01', submitted: '2026-03-31' },
    ],
    ['household', '2026年4月1日に世帯主を変更。世帯変更届の期限は？', { occurred: '2026-04-01' }],
    ['giftperiod', '死亡日は令和8年10月12日。生前贈与をいつから加算？', { opened: '2026-10-12' }],
    ['giftadd', '2027年5月2日に相続開始。暦年贈与の加算額は？', { opened: '2027-05-02' }],
    ['benefitend', '2026年4月1日生まれの子の育休給付はいつまで？', { born: '2026-04-01' }],
    [
      'benefitdays',
      '支給単位期間の初日は2027年2月1日、支給単位期間の末日は2027年2月28日。育休給付は何日分？',
      { fromDay: '2027-02-01', throughDay: '2027-02-28' },
    ],
    ['leavefile', '育休開始日は2026年4月1日。給付の初回申請期限は？', { fromDay: '2026-04-01' }],
    ['carefile', '2026年10月31日で介護休業が終了。給付の期限は？', { endDay: '2026-10-31' }],
    [
      'leavepremium',
      '育休初日は2026年8月1日、育休最終日は2026年8月14日。保険料は免除？',
      { fromDay: '2026-08-01', throughDay: '2026-08-14' },
    ],
    [
      'leavebonus',
      '育休開始日は2026年8月1日、育休終了日は2026年9月1日、賞与支給日は2026年8月15日です。保険料は免除？',
      { fromDay: '2026-08-01', throughDay: '2026-09-01', bonusDay: '2026-08-15' },
    ],
    [
      'motherpremium',
      '産休開始日は2026年4月10日、産休終了日は2026年7月15日。保険料の免除は？',
      { fromDay: '2026-04-10', throughDay: '2026-07-15' },
    ],
    [
      'carepension',
      '2024年4月2日生まれの子。養育特例の申出日は2026年6月15日。何か月遡れる？',
      { born: '2024-04-02', applied: '2026-06-15' },
    ],
    ['pensionstart', '昭和36年4月1日生まれの年金の開始月は？', { born: '1961-04-01' }],
    ['holiday', '令和8年9月22日は国民の休日？', { day: '2026-09-22' }],
    [
      'wage',
      '令和八年十月一日に東京都で時給1,300円で働いた。最低賃金を確認したい',
      { day: '2026-10-01', hourly: 1300, prefecture: '東京都' },
    ],
    ['adult', '平成20年4月1日生まれです。今日の時点で成人ですか？', { born: '2008-04-01', on: today }],
    [
      'election',
      '生年月日が2008年4月1日、選挙期日は令和8年4月1日です。',
      { born: '2008-04-01', on: '2026-04-01' },
    ],
    [
      'period',
      '令和8年9月1日から2か月の期間計算をしたい',
      { event: '2026-09-01', amount: 2, unit: 'months' },
    ],
    ['period', '今日から14日間です。民法の期間計算は？', { event: today, amount: 14, unit: 'days' }],
    ['period', '2026年9月1日から三週間です。', { event: '2026-09-01', amount: 3, unit: 'weeks' }],
    ['period', '2026年9月1日から1年で満了', { event: '2026-09-01', amount: 1, unit: 'years' }],
    ['registry', '昨日生まれた子の出生届の期限は？', { event: 'birth', on: '2026-12-17' }],
    [
      'registry',
      '2026年1月5日に死亡したことを知りました。死亡届の期限は？',
      { event: 'death', on: '2026-01-05' },
    ],
    [
      'appeal',
      '処分日は令和8年1月1日、処分を知った日は令和8年1月8日。審査請求の期限は？',
      { made: '2026-01-01', learned: '2026-01-08' },
    ],
    [
      'suit',
      '処分を知った日は2026/1/8、処分があった日は2026-01-01。取消訴訟はいつまで？',
      { made: '2026-01-01', learned: '2026-01-08' },
    ],
    [
      'termnotice',
      '契約満了日は2026年3月31日、雇止めの予告日は令和8年3月2日。',
      { termScene: 'end', termMode: 'dates', termEnd: '2026-03-31', termTold: '2026-03-02' },
    ],
    ['court-day', '調整前の期限は令和8年9月22日。', { end: '2026-09-22' }],
    [
      'cooling',
      '訪問販売です。起算日は2026年10月1日、通知を送った日は2026年10月7日です',
      { method: 'door', start: '2026-10-01', sent: '2026-10-07' },
    ],
    ['mail-return', '通販で昨日商品を受け取った。返品できる？', { received: '2026-12-17' }],
  ]
  for (const [id, q, facts] of rows) {
    const r = getRule(id)!
    const actual = propose(id, q)
    assert.deepEqual(actual, facts, q)
    for (const k of Object.keys(actual)) if (r.fields[k].type === 'date') checked.add(id + '.' + k)
    const session = start(r, '', actual)
    assert.notEqual(progress(session).decision.status, 'invalid', q)
    assert.ok(!('applicability' in actual))
  }
  const fields = rules.flatMap((r) =>
    Object.entries(r.fields)
      .filter(([, f]) => f.type === 'date')
      .map(([k]) => r.id + '.' + k),
  )
  assert.deepEqual(checked, new Set(fields))
  assert.equal(checked.size, 117)
})

test('役割の不明な日、同じ欄の複数の値、時点の食い違いを補わない', () => {
  for (const [id, q] of [
    ['adult', '生年月日が2008年4月1日か4月2日です'],
    ['adult', '生年月日は2008年4月1日、確認日が令和元年1月7日です'],
    ['adult', '誕生日は昨日でした'],
    ['adult', '2026年9月22日について'],
    ['election', '2026年1月1日の期日前投票です'],
    ['appeal', '処分日は2026-03-01と処分日は2026-03-02'],
    ['appeal', '2026年3月1日に通知が届きました'],
    ['appeal', '処分日は2026年3月1日頃です'],
    ['suit', '処分日は2026年3月1日、2日後に知りました'],
    ['cooling', '契約をしたのは2026年3月1日です'],
    ['mail-return', '2026年3月1日に注文した'],
    ['period', '2026年4月1日から2026年7月1日までの数え方'],
  ]) {
    const actual = propose(id, q)
    if (q.includes('2日後')) assert.equal(actual.learned, undefined, q)
    else assert.deepEqual(actual, {}, q)
  }
  for (const q of ['死亡日が2026年1月5日です。死亡届の期限は？', '死亡届は2026年1月5日に提出した'])
    assert.deepEqual(propose('registry', q), { event: 'death' }, q)
  for (const q of [
    '令和8年4月1日から7日まで',
    '令和8年4月1日から1年半',
    '令和8年4月1日から2か月と4日',
    '令和8年4月1日から2か月か3か月',
  ])
    assert.equal(propose('period', q).amount, undefined, q)
})
