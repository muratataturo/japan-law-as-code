import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { clarify } from '../src/consult/clarify.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { roadAdvice } from '../src/consult/road-guides.ts'
import { roadFacts } from '../src/consult/road.ts'

const advice = (text: string) => guidesFor(text).map((g) => g.id)
const selected = (text: string) => observe(text).selected
test('運転する人、同乗者、歩行者を区別し、ページの見出しがないときは選ぶまで決めない', () => {
  const ask = '子供も歩道を通れますか？'
  const options = clarify(ask)!.options
  assert.deepEqual(
    options.map((x) => x.label),
    ['自転車', '徒歩'],
  )
  assert.deepEqual(advice(ask), [])
  assert.deepEqual(selected(ask), [])
  assert.deepEqual(selected(options[0].question), ['sidewalk'])
  assert.deepEqual(advice(options[1].question), ['road-walk'])
  assert.deepEqual(selected(options[1].question), [])
  for (const [q, id] of [
    ['指導警告を2回受けた後の処分は？', 'bike-warning'],
    ['運転中のイヤホンは取り締まられますか', 'bike-audio'],
    ['ハンドルにバッグを掛けたまま走行してもいい？', 'bike-load'],
    ['指導取締りはいつ行われる？', 'bike-area'],
    ['免許証がなく取締りを受けたら本人確認はどうする？', 'bike-identity'],
    ['なぜ右側通行は危険なんですか', 'bike-reverse'],
  ]) {
    const first = clarify(q)!.options[0]
    assert.equal(first.label, '自転車')
    assert.ok(first.question.endsWith(q))
    assert.equal(clarify(first.question), undefined)
    assert.deepEqual(advice(q), [], q)
    assert.deepEqual(advice(first.question), [id], q)
  }
  for (const q of [
    '原付の右側通行は？',
    '車を運転中のイヤホンは？',
    '歩行者は歩道を通れる？',
    'キックボードは歩道を走れますか',
    '自転車で通る話です',
    '運転中のイヤホン' + 'あ'.repeat(290),
  ])
    assert.equal(clarify(q), undefined, q)
  for (const q of [
    '5歳の子を自転車に乗せる。歩道を走っていい？',
    '母が12歳の娘を乗せて自転車で歩道を通れる？',
    '同乗者が8歳の自転車です',
  ])
    assert.deepEqual(roadFacts('sidewalk', q), {}, q)
})
test('運転中の行為を別々に案内し、学校・買い物などの背景や別の車両に広げない', () => {
  const examples: Record<string, string> = {
    'イヤホンをしていい？': 'bike-audio',
    '傘を固定して走行できますか？': 'bike-umbrella',
    'ハンドルにかばんを掛けても大丈夫？': 'bike-load',
    'スマホのナビを見ていいの？': 'bike-phone',
    '右折の方法は？': 'bike-turn',
    '止まれの標識を守る必要はありますか？': 'bike-stop',
    '路側帯を通れますか？': 'bike-strip',
    逆走が危険な理由を知りたい: 'bike-reverse',
  }
  for (const bike of ['自転車', '普通自転車', 'ママチャリ', 'ロードバイク']) {
    for (const [action, id] of Object.entries(examples)) {
      const q = bike + 'で' + action
      assert.deepEqual(advice(q), [id], q)
      assert.deepEqual(
        selected(q),
        id === 'bike-phone' ? ['drivephone'] : id === 'bike-turn' ? ['cycleturn'] : [],
        q,
      )
    }
  }
  for (const first of [
    '自転車で通勤します。',
    'ロードバイクを買った。',
    'チャリを持っている。',
    '子供は自転車で通学中。',
  ]) {
    for (const rest of [
      '勤務先でイヤホンをしていい？',
      '学校でスマホを使っていい？',
      '職場に傘を置いていい？',
      'スマホを落としたら？',
      'イヤホンを買える場所は？',
      '休憩時間にスマホを見るのは違反ですか？',
    ]) {
      assert.deepEqual(advice(first + rest), [], first + rest)
    }
  }
  for (const q of [
    '自転車でスマホのナビを見ながらイヤホンをしてもいい？',
    '自転車を運転中にスマートフォンで地図とイヤホンは大丈夫？',
  ])
    assert.deepEqual(advice(q), ['bike-phone', 'bike-audio'])
  assert.deepEqual(advice('自転車で歩道のどこを走る？徐行とは？'), ['bike-walk'])
  assert.deepEqual(selected('自転車で歩道のどこを走る？徐行とは？'), [])
})
test('地域の限定、子の同乗、警告、講習、取締りでの本人確認を区別する', () => {
  assert.equal(Object.keys(roadAdvice).length, 144)
  for (const q of ['東京で幼児を自転車に2人乗せていい？', '都内で自転車に子どもを何人まで乗せられますか？'])
    assert.deepEqual(advice(q), ['bike-capacity'])
  for (const start of ['神奈川で', '大阪市で', '東京以外で', '東京都から引っ越した。', '千葉県では', ''])
    assert.deepEqual(advice(start + '子供を何人まで自転車に乗せられるの？'), ['bike-passenger'])
  for (const q of ['自転車の指導警告が2回で免停？', '自転車の青切符は免許証にも影響するの？'])
    assert.ok(advice(q).includes('bike-points'))
  assert.deepEqual(advice('自転車で指導警告が続いたら？'), ['bike-warning'])
  assert.deepEqual(advice('自転車の危険行為を繰り返すと講習の対象？'), ['bike-course'])
  assert.deepEqual(advice('自転車の走行中、警察に身分証を求められたら？'), ['bike-identity'])
})
test('車道の原則、歩道の例外、青切符の対象年齢と支払方法の併記・逆順', () => {
  for (const vehicle of ['自転車', 'ママチャリ', 'ロードバイク']) {
    for (const question of [
      'は車道しか走れないの？',
      'はいつも車道を走るべき？',
      'は道路のどこを走ればよい？',
      'は必ず車道ですか',
      'は車道を通らなければいけませんか？',
    ]) {
      const q = vehicle + question
      assert.deepEqual(selected(q), ['sidewalk'], q)
      assert.deepEqual(advice(q), ['bike-lane'], q)
    }
  }
  for (const q of [
    '自転車は車道を走らないといけない？青切符は何歳からで、反則金はその場で払うの？',
    '自転車の青切符は何歳から？反則金の支払いと、歩道を通れる条件も知りたい',
  ]) {
    assert.deepEqual(selected(q).sort(), ['blueticket', 'sidewalk'])
    assert.ok(advice(q).includes('road-payment'))
  }
  for (const q of [
    '自転車の青切符は何歳からで、反則金はいつ払う？',
    '自転車の反則金の支払い期限と青切符の対象年齢は？',
  ]) {
    assert.deepEqual(selected(q), q.includes('期限') ? ['blueticket', 'ticketdays'] : ['blueticket'], q)
    assert.deepEqual(advice(q), ['road-payment'], q)
  }
  assert.deepEqual(selected('自転車で歩道を走れる年齢、青切符の支払い方と、ヘルメットの義務を教えて'), [
    'sidewalk',
    'helmet',
  ])
  assert.deepEqual(selected('自転車の反則金の支払い期限と残業の割増率を教えて'), ['ticketdays', 'premium'])
  assert.deepEqual(advice('自転車の反則金の支払い期限と残業の割増率を教えて'), ['road-payment'])
  for (const q of [
    '自転車の青切符の支払いと歩道通行について',
    '歩道通行と自転車の反則金の納付方法を知りたい',
  ]) {
    assert.deepEqual(selected(q), ['sidewalk'], q)
    assert.deepEqual(advice(q), ['road-payment'], q)
  }
  for (const q of [
    '自転車の歩道通行違反に対する反則金の納付はいつ？',
    '自転車で歩道に乗り上げたら、青切符を切られました。納付方法は？',
  ]) {
    assert.deepEqual(selected(q), [], q)
    assert.deepEqual(advice(q), ['road-payment'], q)
  }
})

test('横断歩道前での停車・交通事故・道路の異状・相談窓口を混ぜない', () => {
  for (const q of [
    '駐車場はありますか',
    '会場で駐車できる時間帯は？',
    '展望台に一番近い駐車場を教えて',
    '駅で自転車を借りたい',
    '歩道に放置された自転車の通報先',
    '自転車で歩道橋を渡れる？',
    '道路にできた穴で転んだ場合の損害賠償は？',
    '自転車の逆走で事故を起こしたときの過失割合について',
    '海外で自転車の右側通行は可能？',
    '2026年3月に自転車の青切符をもらったらいつ払う？',
  ]) {
    assert.deepEqual(advice(q), [], q)
    assert.deepEqual(selected(q), [], q)
  }
  assert.deepEqual(advice('横断歩道から2mのところに車を駐車してもいい？'), [])
  assert.deepEqual(selected('横断歩道から2mのところに車を駐車してもいい？'), ['nostop'])
  assert.deepEqual(advice('横断歩道で一時停止するのはどんな場合？'), ['road-crossing'])
  assert.deepEqual(advice('道路の穴を通報する電話番号が知りたい'), ['road-damage'])
  for (const text of [
    '自動車事故で健保組合が勤務先に照会しても連絡がない',
    '交通事故のレセプトを送るとき、誰に連絡？',
    '交通事故で示談の連絡方法は？',
    '交通事故で過失割合を保険会社に報告するには？',
  ])
    assert.deepEqual(advice(text), [], text)
  for (const text of [
    '交通事故に遭いました！',
    '車で事故を起こした。保険会社と警察に連絡、どっちが先？',
    '自転車で事故を起こした。労災の前に119番？',
  ])
    assert.deepEqual(advice(text), ['road-accident'], text)
  assert.deepEqual(advice('道路の交通安全対策をどこに相談すればいい？'), ['road-office'])
  assert.deepEqual(advice('道路が陥没して事故を起こしました。警察への報告は？'), [
    'road-accident',
    'road-damage',
  ])
  assert.deepEqual(advice('道路交通法で自転車の横を通過するにはどれくらい距離が必要？'), ['bike-passing'])
  assert.deepEqual(advice('2025年の自転車の側方通過とは？'), [])
})

test('道路の設備・異状、工事や継続利用の手続を区別し、車両の故障や賠償の相談を混ぜない', () => {
  const groups: [string[], string[]][] = [
    [
      ['road-damage'],
      [
        '県道のわきのガードレールが壊れている。連絡先は？',
        'ガードレールが破損しているのを見つけた。どうすれば？',
        '高速道路でタイヤが転がっている。どこに通報したらいい？',
        '道路緊急ダイヤルはいつかけられる？',
      ],
    ],
    [
      ['road-signal'],
      [
        '近所の通学路の信号機の改善要望はどこへ？',
        '青信号の時間が短いので延ばしてほしい',
        '公道の信号機について相談するには？',
      ],
    ],
    [
      ['road-office', 'road-signal'],
      ['案内標識と信号機を設置してもらうにはどこに相談？', '規制標識の相談と、街路樹の剪定はどこに依頼？'],
    ],
    [
      ['road-occupation', 'road-use'],
      [
        '道路に常設の広告板を設置したい。占用許可と使用許可をどう申請？',
        '道路の使用許可と占用の違いを教えて',
      ],
    ],
    [
      ['road-construction'],
      ['歩道の縁石を下げて車庫に車を入れたい、誰に頼む？', '歩道のガードレールを勝手に撤去してもいい？'],
    ],
    [['road-construction', 'road-use'], ['歩道の切下げ工事の費用と道路使用許可について']],
    [['road-use'], ['路上の撮影には許可が要りますか']],
    [['road-info'], ['道路の通行止めは今も続いている？']],
    [
      [],
      [
        '道路の穴に落ちてタイヤが破損。賠償を請求できますか',
        '車道を走っていて車が故障した。どこに連絡したらいい？',
        '高速道路で車が壊れました',
        '信号機のある交差点ではどこで停止するの？',
        '渋滞するのはなぜ？',
        '国道で車が破損してしまった。どうしたらいい？',
      ],
    ],
  ]
  for (const [expected, questions] of groups)
    for (const q of questions) {
      assert.deepEqual(advice(q), expected, q)
      assert.deepEqual(selected(q), [], q)
    }
})
test('同じ道路の名詞でも維持担当と通報を分け、緊急通報を先頭にする', () => {
  const care = '国道の落下物の回収は誰が担当していますか'
  const report = '市道に落下物を見かけた。連絡先は'
  assert.deepEqual(advice(care), ['road-maintenance'])
  assert.deepEqual(advice(report), ['road-damage'])
  for (const q of [care + '？' + report, report + '？' + care]) {
    assert.deepEqual(advice(q), ['road-damage', 'road-maintenance'])
  }
  for (const q of [
    '私有地の道路の穴を補修したい',
    '道路に落ちたスマホの破損は保険対象？',
    'フランスで道路の渋滞情報を調べたい',
    '道路にある信号のどこで一時停止？',
  ])
    assert.deepEqual(advice(q), [], q)
})

test('道路の種類、管理者への依頼、通報、事故を区別し、私道や補償の判断に置き換えない', () => {
  const groups: [string[], string[]][] = [
    [
      ['road-damage', 'road-office'],
      [
        'ガードレールの損傷と路面の陥没を見つけた。どこに相談？',
        '県道の舗装に穴が開いた。補修をお願いする担当課は？',
        '歩道が陥没しています。道路管理者の連絡先も教えて',
        '歩道の段差を直してもらうにはどこへ？',
        '道路の穴と防護柵の破損をどこに連絡する？',
        '穴ぼことガードレールの破損を見かけた。連絡先を教えて',
      ],
    ],
    [
      ['road-damage'],
      [
        '歩道の穴とマンホールの破損を通報したい',
        '市道に穴ぼこがある。別件で車の修理を依頼したい',
        '路面の陥没を通報。自分の車の修理については後で聞きたい',
      ],
    ],
    [
      ['road-office'],
      [
        '国道の管理者はどこで調べられますか',
        '県道の管理担当は誰ですか',
        '市道の補修をどこに頼めばいい？',
        '市道の管理者が分からない。誰に聞けばいい？',
        '府道を管理するのは誰？',
      ],
    ],
    [
      ['road-accident', 'road-damage', 'road-office'],
      ['道路の陥没で交通事故を起こした。警察への報告と修繕の依頼先は？'],
    ],
    [['road-school', 'road-zone'], ['通学路の安全対策と生活道路のスピード対策を教えて']],
    [['road-quiet', 'road-office'], ['国道の騒音対策と街路樹の相談先を知りたい']],
    [['road-circle'], ['ラウンドアバウトでは進入時に徐行が必要ですか']],
    [
      [],
      [
        '駅前のロータリーで家族を待ってもいい？',
        '私道の陥没の修繕を頼みたい',
        '駐車場内のガードレールが壊れた。修理代の補償先は？',
        '国道の穴で車が破損した。修理代を請求したい',
        '市道に穴がある。タイヤの修理代の弁償を求めたい',
        '都会の道路で車を修理したい',
        '赤道を通る国は誰が管理するの？',
        '地下鉄のトンネルの点検を見たい',
        '国道の車両の点検時期は？',
        '駐車場に開いた穴を補修したい',
        '駅前の自転車修理はどこ？',
        '鉄道の駅で野菜を販売したい',
        '旅行中に海外の国道に穴を見つけた',
        '通学路で信号機を見た',
        '自宅の穴を補修したい',
        '道路管理者に損害賠償を請求できますか？',
        'ガードレールが壊れた。補償や損害賠償を相談したい',
      ],
    ],
  ]
  for (const [ids, texts] of groups)
    for (const q of texts) {
      assert.deepEqual(advice(q), ids, q)
      assert.deepEqual(selected(q), [], q)
    }
})
test('通行・維持・工事の案内は条項と公式の窓口を別々に示す', () => {
  assert.deepEqual(roadAdvice['road-office'].refs, [
    'roadlaw.13.1',
    'roadlaw.15.1',
    'roadlaw.16.1',
    'roadlaw.17.1',
    'roadlaw.42.1',
  ])
  assert.deepEqual(roadAdvice['road-construction'].refs, ['roadlaw.24.1', 'roadlaw.57.1', 'traffic.77.1'])
  assert.deepEqual(roadAdvice['road-circle'].refs, ['traffic.4.3', 'traffic.35_2', 'traffic.37_2'])
  assert.ok(roadAdvice['road-damage'].sources.includes('roadReport'))
  assert.equal(roadAdvice['road-damage'].refs.length, 0)
})

test('明示した道路の種類を初期表示する。曖昧な路線や高速道路で断定せず、前の選択を持ち越さない', () => {
  for (const [words, expected] of [
    ['国道１号', 1],
    ['都道１２３号', 2],
    ['県道', 2],
    ['府道', 2],
    ['市道', 3],
    ['村道', 3],
    ['国道か市道', 0],
    ['国道かどうか不明な道', 0],
    ['道路', 0],
    ['高速自動車国道', 0],
  ] as const) {
    const q = words + 'のカーブミラーを設置してほしい'
    const result = guidesFor(q)
    assert.equal(result.find((g) => g.id === 'road-office')?.initialOffice, expected, q)
  }
})

test('歩道という場所と通行の可否を分け、複数の用件を残す', () => {
  const variants = [
    ['自転車で歩道を進んでいるときはどの信号機に従えばいい？', 'bike-signal'],
    ['歩道の車道寄りを自転車で走るときどの信号に従うか', 'bike-signal'],
    ['歩道を進む自転車も歩行者・自転車専用の表示に従う？', 'bike-signal'],
    ['歩道で自転車を運転中、夜でも街灯があれば無灯火でいいの？', 'bike-night'],
    ['自転車で走るときも道路標示を守るの？', 'bike-signs'],
    ['歩道に自転車をとめて数分だけ買い物してもいい？', 'bike-parking'],
    ['自転車で交差点を渡るなら自転車横断帯を通る必要がある？', 'bike-crossing'],
    ['歩道を走る自転車はどんなところに気をつける？', 'bike-walk'],
    ['自転車で歩道を走っている。歩行者がいないなら徐行不要？', 'bike-walk'],
  ]
  for (const [ask, id] of variants) {
    const active: Record<string, string[]> = { 'bike-night': ['cyclelamp'], 'bike-crossing': ['cyclecross'] }
    assert.deepEqual(selected(ask), active[id] ?? [], ask)
    assert.deepEqual(advice(ask), [id], ask)
  }
  const p = clarify('歩道を走行する際の注意点が知りたい')
  assert.equal(p?.subject, 'road')
  assert.deepEqual(advice(p!.options.find((x) => x.label === '自転車')!.question), ['bike-walk'])
  const both = '自転車で歩道を通行していい？駐輪もできる？'
  assert.deepEqual(selected(both), ['sidewalk'])
  assert.deepEqual(advice(both), ['bike-parking'])
  for (const part of ['歩道を走れる？', '歩道を走ることはできませんか？', '歩道を通行することは可能？']) {
    for (const extra of ['どちらの信号を見ればいい？', '日没後はライトが必要？', '歩道に駐輪できる？']) {
      const id = extra.includes('信号')
        ? 'bike-signal'
        : extra.includes('駐輪')
          ? 'bike-parking'
          : 'bike-night'
      for (const s of [part + extra, extra + part]) {
        const q = '自転車について。' + s
        const expected = id === 'bike-night' ? ['sidewalk', 'cyclelamp'] : ['sidewalk']
        assert.deepEqual(new Set(selected(q)), new Set(expected), q)
        assert.deepEqual(new Set(advice(q)), new Set([id, 'bike-lane']), q)
      }
    }
  }
})
test('追突・撤去・設備・他の運転者の相談から自転車の通行可否を導かない', () => {
  for (const ask of [
    '自転車で歩道を走行していたら自動車に追突されました。',
    '自転車を歩道に数分だけ放置したら撤去されますか',
    '自転車のライトを夜に修理してくれる店が知りたい',
    '自転車で信号機の設置を要望できるの？',
    '車の運転中、自転車横断帯を使う自転車に対してどちらが優先？',
    '信号待ちの間に歩道で自転車のライトの電池を交換したい',
    '自転車が通る場所に道路標識の設置を要望したい',
    '自転車で歩道に置かれた荷物を運ぶ',
    '自転車で歩道を走行中にスマホのベルを鳴らした',
    '玄関のベルを鳴らして自転車を受け取る',
    '自転車は何デシベルの音を鳴らしますか？',
    '自転車にベルトを装着してから走行したい',
    'イギリスで自転車に乗るときどの信号に従いますか？',
  ]) {
    assert.deepEqual(selected(ask), [], ask)
    assert.deepEqual(
      advice(ask).filter((x) => x.startsWith('bike-')),
      [],
      ask,
    )
  }
})
test('自転車の警音器を使う場面では義務も危険も推測しない', () => {
  const q = '自転車で歩道を進むとき、ベルを鳴らして人によけてもらってよい？'
  assert.deepEqual(selected(q), ['horn'])
  assert.deepEqual(advice(q), [])
  assert.deepEqual(roadFacts('horn', q), {})
  assert.deepEqual(roadFacts('horn', '自転車のベルを鳴らす。急な危険を避けるためかもしれない'), {})
})

test('通行方向の理由、横断歩道の定義、管制の仕組みを具体的な通行義務と区別する', () => {
  const prompts = [
    ['どうして人は右側で車は左側を通るの？', 'road-facing'],
    ['日本の車は左側。歩行者はなぜ右側通行？', 'road-facing'],
    ['対面交通とは何ですか', 'road-facing'],
    ['歩行者はいつから右側通行になったのですか', 'road-facing'],
    ['横断歩道って何ですか。由来も知りたい', 'road-zebra'],
    ['横断歩道の歴史について教えて', 'road-zebra'],
    ['なぜ信号機は三色なの？', 'road-signal-origin'],
    ['交通管制センターでは具体的に何をするの？', 'road-control'],
  ]
  for (const [q, id] of prompts) {
    assert.deepEqual(advice(q), [id], q)
    assert.deepEqual(selected(q), [], q)
    assert.equal(clarify(q), undefined, q)
  }
  for (const q of [
    '歩道がある道では人は右側通行なの？',
    '歩く人は道路の左側？右側？',
    '歩道がない場所で歩行者はどっちを歩く？',
  ]) {
    assert.deepEqual(selected(q), ['walkedge'], q)
    assert.deepEqual(advice(q), ['road-walk'], q)
  }
  const stop = '横断歩道とは何メートル離れて停めればいい？'
  assert.deepEqual(advice(stop), [])
  assert.deepEqual(selected(stop), ['nostop'])
  assert.deepEqual(advice('自転車の右側通行はなぜ危険？'), ['bike-reverse'])
  for (const q of [
    '自転車で歩道を通れる場合は？別件で歩行者はなぜ右側通行？',
    '歩行者はなぜ右側通行？それと自転車で歩道を通れる場合は？',
  ]) {
    assert.deepEqual(selected(q), ['sidewalk'])
    assert.deepEqual(new Set(advice(q)), new Set(['road-facing', 'bike-lane']))
  }
  for (const q of [
    '横断歩道って何色？',
    '横断歩道とは何が違うの？',
    '交通管制センターの求人にはどんな仕事があるの？',
    '信号機の点滅が始まるのは何時？',
    '左側通行の国があるのはなぜ？',
    '対面通行区間の渋滞はどうして起こるの？',
  ]) {
    assert.deepEqual(advice(q), [], q)
    assert.deepEqual(selected(q), [], q)
    assert.equal(clarify(q), undefined, q)
  }
})

test('規制の通行止めと車を止める質問を混ぜない', () => {
  for (const q of [
    'この横断歩道はいつから通行止め？',
    '交差点付近の通行止めはいつまで？',
    '踏切の通行止めの解除予定は？',
    '車庫の入口の前が通行止めです。いつまで？',
  ]) {
    assert.deepEqual(advice(q), ['road-info'], q)
    assert.deepEqual(selected(q), [], q)
  }
  const mixed = '交差点の通行止めはいつまで？別件で横断歩道のそばに車を止めてもいいですか？'
  assert.deepEqual(advice(mixed), ['road-info'])
  assert.deepEqual(selected(mixed), ['nostop'])
})
