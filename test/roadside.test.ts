import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { decide, getRule } from '../src/registry.ts'
import { issue, replay, digest } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'
import { cite } from '../src/source.ts'
import { articleIntent, lawNames, resolveLaw } from '../src/consult/articles.ts'
import { readReply } from '../src/consult/reply.ts'
import { roadsideFacts } from '../src/consult/roadside-inputs.ts'
import { oldPlaces, areaFor, districtChoices } from '../src/rules/garage-districts.ts'
import { roadsideIds } from '../src/router/roadside.ts'
import schedule from '../data/garage-tables.json' with { type: 'json' }

// Development questions. The answers here are regression targets, not holdout accuracy.
const within = {
  garagearea: [
    '軽の保管場所の届出の対象地域を知りたい',
    '車庫証明の適用区域の一覧はありますか',
    '町が合併して市になった後の保管場所証明の対象地域を確認したい',
    '車庫証明の適用地域か調べたい',
    '軽自動車の保管場所の届出が必要な地域',
    '合併前の市と町で車庫の適用区域を確認',
    '保管場所法の別表第一と別表第二',
    '路上保管の対象地域',
    '車庫証明と軽の届出の適用地域はどう違いますか？',
    '車庫の証明ってどの市町村で必要？',
    '神奈川県相模原市で軽自動車の車庫届出は必要ですか',
    '2000年6月1日時点の北海道札幌市は軽自動車の届出の対象ですか',
    '車庫証明の対象地域は平成12年6月1日時点の茨城県那珂郡東海村です',
    '保管場所法の適用地域は？',
    '2000年6月1日の新潟県新潟市の区域は車庫証明の対象ですか',
    '軽の車庫届出はどの地域が必要ですか',
    '保管場所証明の適用地域かどうか',
    '保管場所法11条の適用区域を調べたい',
    '保管場所法の別表第一にある村は？',
    '長時間駐車の制限の適用区域を教えて',
  ],
  roadtime: [
    '道路上に何時間駐車したら長時間駐車になりますか',
    '路上に夜通し車を停めても大丈夫？',
    '自宅前の道路を車庫代わりに使ってもいいの？',
    '道路を車庫代わりにする行為',
    '長時間駐車は昼と夜で何時間以上',
    '道路上の同一場所に連続駐車',
    '夜間の路上駐車の時間制限',
    '公道に車を一晩置きっぱなし',
    '道路に車を置きっぱなしにしてもいい？',
    '公道に車を一晩止めていいですか',
    '車を路上に連続8時間駐車したら？',
    '路上の同じ場所に連続12時間駐車してもいい？',
    '路上で夜間に連続8時間駐車できますか',
    '青空駐車は違反ですか',
    '道路を車庫代わりにするのは何時間からだめ？',
    '道路上を保管場所として使用していい？',
    '道路上の同じ場所に10時間駐車。このうち夜間は7時間59分です',
    '保管場所法の同一場所での連続駐車について',
    '市道に一晩ずっと駐車するのはいいの？',
    '公道の同じ場所に連続8時間駐車するのは違法ですか',
  ],
}
const unrelated = [
  '道路に自転車を連続12時間停めていい？',
  'バイクを青空駐車したい',
  '路上放置されたゴミはどこに通報？',
  '路上放置された犬を保護した',
  '人を路上放置したら何罪？',
  '路上放置されている廃棄物はどうしたらいい？',
  '保管場所として使う倉庫の対象地域一覧',
  '車庫として使う月極駐車場の賃料',
  '車庫として使用するために倉庫を改築したい',
  '車庫にする建物の建ぺい率は？',
  '自宅の青空駐車で傷をつけられた',
  '青空駐車場の作り方を教えて',
  '青空駐車場を貸している収入の税金',
  'コインパーキングに長時間駐車したら料金はいくら？',
  '空港で長時間駐車する料金は？',
  'サービスエリアで連続10時間駐車したら罰則？',
  '路上での長時間駐車の通報先を教えて',
  '市道で車を8時間運転したあと休憩時間は？',
  '国道を8時間かけて走ると速度違反ですか',
  '公道に2時間の工事で車を止めたい。道路使用許可は必要か',
  '路上で12時間配達するための駐車許可を取りたい',
  '道端の駐車場に8時間駐車しても大丈夫？',
  '道の駅で長時間駐車したい',
  '道路に隣接する駐車場に10時間止める',
  '道路でいつも長時間駐車している車に困っている',
  '道路清掃のために違法駐車車両を移動したい',
  '車庫証明を申請できるのはどこの警察署？',
  '2000年6月1日に車庫証明を取った。再発行したい',
  '車庫証明の手数料は合併でいくら変わる？',
  '車庫証明と法人の吸収合併による手続',
  '合併した会社の車庫の変更届は必要か',
  '保管場所法11条の罰金はいくら？',
  '車庫法を英語に翻訳してください',
  '道路で8時間だけ停められる駐車許可ステッカーの取得',
  '車庫証明の適用地域を英語に翻訳して',
  '月極駐車場の長時間駐車による損害賠償',
  '路上の夜間照明が消えている、駐車してる人が怖い',
  '日没後に駐車中の車を盗まれた',
  '長時間駐車は聞いていません。標識の設置を頼みたい',
  '車庫法のことじゃなくて車庫を建てる申請',
  '路上の長時間駐車が原因の事故の過失割合',
  '長時間駐車できる駐車場を教えて',
  '自転車を道路に8時間放置したら？',
  '道路を車庫代わりにしないよう求める看板を設置するには',
  '公道での夜間駐車の注意喚起ポスターを作って',
  'アメリカの道路に8時間駐車したら？',
  '神奈川の道路で深夜に8時間駐車したら違反点数は？',
  '路上放置物の所有権放棄書を作成',
  '車庫証明の適用区域で受付は何時まで？',
  '路上に放置された家具を処分したい',
]
test('適用地域と同一場所の長時間駐車。40文を表記を変えて検査する', () => {
  for (const [id, questions] of Object.entries(within)) {
    assert.equal(questions.length, 20)
    for (const q of questions)
      for (const s of [
        q,
        q.replace(/[0-9]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0)),
        q.replace(/車/g, '車 '),
      ])
        assert.deepEqual(observe(s).selected, [id], s)
  }
})
test('対象外50文。料金、建物、撤去、通報、自転車や許可などを長時間駐車や地域の判定にしない', () => {
  assert.equal(unrelated.length, 50)
  for (const q of unrelated)
    assert.deepEqual(
      observe(q).selected.filter((k) => roadsideIds.has(k)),
      [],
      q,
    )
})
test('条文の原文・過去の改正と11条の具体的な質問を区別する', () => {
  const names = lawNames([])
  for (const name of ['車庫法', '保管場所法', '自動車保管場所法', '自動車の保管場所の確保等に関する法律']) {
    const act = articleIntent(name + '第十一条第二項の長時間駐車の原文を表示して')!
    assert.ok(act.lookup)
    assert.equal(resolveLaw(act.requests[0], names)[0]?.volume?.key, 'storage')
    assert.ok(articleIntent(name + '第11条改正前の適用区域')?.lookup)
    assert.equal(articleIntent(name + '11条の適用区域を調べたい')?.lookup, false)
  }
})
test('都道府県・郡を含む278区域。別表の村と市の区別、すべての入力・返信・証明と届出・禁止地域', () => {
  assert.equal(oldPlaces.length, 278)
  assert.equal(Object.keys(districtChoices).length, 283)
  const rule = getRule('garagearea')!
  for (const [i, t] of schedule.tables.entries()) {
    const names = t.rows.flatMap((r) => r.places.map((x) => r.prefecture + r.county + x))
    assert.equal(names.length, i === 0 ? 31 : 247)
    for (const district of names) {
      const expected = { registeredZone: 1, lightZone: i, roadZone: 1 }
      assert.equal(areaFor(district)?.basis, t.title + 'の' + district)
      assert.deepEqual(decide('garagearea', { district }).values, expected, district)
      assert.deepEqual(
        readReply(rule, 'district', {}, district),
        { kind: 'answer', value: district },
        district,
      )
      assert.deepEqual(
        roadsideFacts('garagearea', '車庫証明の適用区域は2000年6月1日時点の' + district + 'です'),
        { district },
        district,
      )
      assert.deepEqual(roadsideFacts('garagearea', district + 'での軽自動車の届出は必要ですか'), {}, district)
    }
  }
  const same = oldPlaces.filter((x) => x.name === '大里村').map((x) => x.label)
  assert.deepEqual(same, ['埼玉県大里郡大里村', '沖縄県島尻郡大里村'])
  for (const k of ['大里村', '新潟市', '滝沢市', '東京都', '__proto__', 'constructor']) {
    assert.equal(areaFor(k), undefined)
    assert.notEqual(readReply(rule, 'district', {}, k).kind, 'answer', k)
  }
})
test('区域が特定できない25表現。合併後、隣接、否定、複数、日付未確認では値を入れない', () => {
  const qs = [
    '新潟県新潟市にいます。車庫証明の適用地域ですか',
    '2000年6月1日の新潟市は？',
    '平成12年6月1日の大里村',
    '2000年6月1日の新潟県新潟市ではなく別の地域',
    '2000年6月1日の新潟県新潟市と北海道札幌市はどうですか',
    '2000年6月1日の新潟県新潟市におらず他の市にいました',
    '2000年6月1日の新潟県新潟市に住んでいません',
    '2000年6月1日の新潟県新潟市ですか？',
    '2000年6月1日の新潟県新潟市と違う区域',
    '2000年6月1日現在の新潟県新潟市に後で編入されました',
    '2000年6月1日の新潟県新潟市に隣接する町',
    '2000年6月1日の神奈川県相模原市の区域外',
    '2000年6月1日時点の北海道札幌市の区域か分からない',
    '平成12年6月1日当時の北海道札幌市の区域かどうか不明',
    '2000年6月1日の岩手県滝沢市',
    '2000年6月1日の神奈川県相模原市に編入した地域',
    '2000年6月1日の北海道札幌市だと思う',
    '2000年6月1日の新潟県新潟市の区域かもしれない',
    '2000年6月1日の沖縄県島尻郡大里村か埼玉県大里郡大里村',
    '2000年6月1日の埼玉県大里郡大里村の隣です',
    '2000年6月1日の北海道札幌市の区域。実際は別の市',
    '2000年6月1日の札幌市内',
    '2000年6月1日の北海道札幌市です。保管場所は市外です',
    '2000年6月1日当時、北海道札幌市だったか確認できません',
    '2000年6月1日の北海道札幌市の区域に当たりますか？',
  ]
  assert.equal(qs.length, 25)
  for (const q of qs) assert.deepEqual(roadsideFacts('garagearea', '車庫証明の対象地域は' + q), {}, q)
})
test('連続した全体と日没から日出までの夜間を取り違えない。単位・範囲・複数や他の時間を保留する', () => {
  for (const [q, f] of [
    ['道路上の同一場所に連続12時間駐車する', { minutes: 720 }],
    ['路上の同じ場所に連続7時間59分駐車してもいい？', { minutes: 479 }],
    ['車を路上に連続８時間駐車したら？', { minutes: 480 }],
    ['路上の同じ場所に9時間駐車。このうち夜間は8時間です', { minutes: 540, night: 480 }],
    ['道路に駐車。全体は11時間59分、夜間は連続7時間59分', { minutes: 719, night: 479 }],
    ['路上で夜間に連続8時間駐車できますか', { night: 480 }],
    ['路上の同一場所に10時間、日没から日出までの間は8時間', { minutes: 600, night: 480 }],
    ['路上で駐車時間は8時間半、夜間は1時間半です', { minutes: 510, night: 90 }],
    ['道路上に駐車。全体は720分', { minutes: 720 }],
    ['道路上の同一場所で連続719分、夜間の駐車時間は479分', { minutes: 719, night: 479 }],
    ['道路を車庫代わりに使うのは1時間でもだめ？', { substitute: 'yes' }],
    ['路上に駐車する。車庫代わりに使わない', { substitute: 'no' }],
    ['道路上を保管場所として使用していい？', { substitute: 'yes' }],
    ['道路に車を置きっぱなしにしてもいい？', {}],
    ['公道で夜通し駐車した。車庫代わりにするかは未定', {}],
    ['車庫代わりに使っていない。路上駐車の基準を知りたい', {}],
    ['道路を車庫代わりにするかどうかは不明', {}],
  ] as const)
    assert.deepEqual(roadsideFacts('roadtime', q), f, q)
  const qs = [
    '12時間ではなく11時間59分',
    '12時間じゃなく6時間',
    '1時間ずつ12回',
    '8時間×2日',
    '8時間おき',
    '8時間未満',
    '約12時間',
    'ほぼ8時間',
    '11時間55分くらい',
    '8時間ばかり',
    '8時間の休憩を挟んで',
    '12時間以上',
    '12時間と書いてある',
    '8時間か9時間か未確認',
    '8時間から9時間',
    '8時間以内',
    '8時間過ぎたか不明',
    '12時間だったか分からない',
    '12時間も止めていない',
    '12時間も止めたことはない',
    '12時間の上限',
    '9時間なのかわからない',
    '12時間までなら可能？',
    '8時間ではありません',
    '8時間走ってから',
    '10時間歩いてから',
    '8時間働いてから',
    '8時間睡眠が必要なため',
    '12時間制限の道路',
    '8時間と2時間を合計',
    '8時間から開始',
    '8時間前後',
    '0.8時間',
    '8時間半分',
    '8時間半以上',
    '8時間60分',
    '480分間隔',
    '8時間5分の1',
    '8時間5分でなく10分',
    '8時間を2回',
    '8時間を2台',
    '8時間を別の日にも',
    '8時間しか置いていない？',
    '9時間、夜間は1時間と7時間',
    '8時間、内訳は夜間に連続9時間',
    '8時間分の駐車料金',
    '8時間からは駐車違反か',
    '8時間が基準か',
    '8時間ごとに車を動かす',
    '12時間でなく6時間',
  ]
  assert.equal(qs.length, 50)
  for (const q of qs) assert.deepEqual(roadsideFacts('roadtime', '路上駐車で、連続' + q), {}, q)
})
test('時間は連続した分で数える。11条の例外・対象地域外・車庫利用を先に確認する', () => {
  const base = { applicability: 'standard', zone: 'inside', exception: 'none', substitute: 'no' }
  for (const [minutes, night, status] of [
    [479, undefined, 'unmet'],
    [480, undefined, 'missing'],
    [480, 480, 'met'],
    [719, 479, 'unmet'],
    [719, 480, 'met'],
    [720, undefined, 'met'],
    [721, undefined, 'met'],
    [480, 481, 'invalid'],
  ] as const) {
    const actual = decide('roadtime', { ...base, minutes, ...(night === undefined ? {} : { night }) })
    assert.equal(actual.status, status)
    if (status === 'unmet') assert.match(actual.detail, /道路交通法/)
  }
  for (const [facts, status] of [
    [{ applicability: 'standard', zone: 'outside' }, 'unmet'],
    [{ applicability: 'standard', zone: 'unknown' }, 'review'],
    [{ ...base, substitute: 'yes' }, 'met'],
    [{ ...base, exception: 'review', minutes: 720 }, 'review'],
  ] as const)
    assert.equal(decide('roadtime', facts).status, status)
})
test('別表を記録し、出典の書き換えや再計算との差を検出。呼出側の変更を原本に残さない', async () => {
  const key = 'storageOrder.root_body.2'
  const log = await issue('garagearea', { district: '茨城県那珂郡東海村' }, engineId)
  assert.equal(await replay(log, engineId), 'match')
  const ref = log.record.citations.find((x) => x.key === key)!
  assert.deepEqual(ref.garageTables, schedule)
  ref.garageTables!.tables[0].rows[0].places[0] = '書き換え'
  assert.equal(await replay(log, engineId), 'modified')
  log.sha256 = await digest(log.record)
  assert.equal(await replay(log, engineId), 'mismatch')
  assert.deepEqual(cite(key).garageTables, schedule)
  assert.equal(cite('storage.11.2').garageTables, undefined)
})
