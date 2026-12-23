import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { occupationIds } from '../src/router/occupation.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { start, answer, progress } from '../src/consult/dialog.ts'
import { clarify } from '../src/consult/clarify.ts'
import { proposals } from '../src/consult/extract.ts'
import { optionsFor } from '../src/consult/options.ts'
import { decide, getRule } from '../src/registry.ts'
import type { Facts } from '../src/engine.ts'
import { digest, issue, replay } from '../src/receipt.ts'
import { engineId } from '../scripts/engine-id.ts'

const routes: Record<string, string[]> = {
  examtime: [
    '勤務先の定期健康診断は年何回ですか',
    '夜勤の健診は半年ごと？',
    '入社して1年経つのに会社で健康診断がない',
    '深夜業を含む業務の健康診断の頻度は？',
    '常時雇用する人の健診の間隔は？',
    '特定業務従事者健診は何ヶ月おき？',
    '会社は小さいので健診しないそうですが義務では？',
    '歯に有害な業務に常時従事する社員の歯科健診はどれくらいの頻度？',
    '職場で健康診断を実施してくれない',
    '会社の健康診断は従業員何人から？',
    '定期健診はいつ受けますか？',
    '事業主による従業員の健康診断は必須？',
  ],
  examentry: [
    '就職時の健診は必要ですか？',
    '前の病院で受けた結果は雇い入れ時の健康診断に使える？',
    '前職の健診結果があれば入社時に免除される？',
    '雇入時健康診断の省略条件',
    '入社前に健康診断書を出したら健診が必要？',
    '会社は採用時に健康診断をしないといけない？',
    '雇入れの際の健診は3か月前のでもいい？',
    '雇う時の健康診断書を省略してよいですか',
  ],
  exampart: [
    'パートも健康診断の対象？',
    'アルバイトにも健診を受けさせる必要はありますか？',
    '週20時間のバイトでも健康診断を受けられますか',
    '週30時間のパート、会社の健康診断は？',
    '有期社員の定期健康診断の要件は',
    '短時間勤務です。健康診断は必要？',
    '契約社員は会社の健康診断を受けられないの？',
    '通常の社員が週40時間、私は週30時間。パートの健診は対象？',
    '週30時間、無期雇用のアルバイトです。会社の健診の対象ですか？',
    '勤務先で健康診断を受けられるのは週何時間から？',
    '深夜業のパートが健診対象になる条件',
    '非常勤職員も職場で健診を受けられますか',
  ],
  examreport: [
    '定期健診結果の報告義務は従業員何人から？',
    '常時49人の事業場で定期健康診断結果報告書は必要ですか？',
    '50人未満でも歯科の健康診断結果報告書を労基に出しますか？',
    '歯科健康診断の労働基準監督署への報告',
    '雇入時健診は労働基準監督署に報告が必要？',
    '健診結果の労基署への報告は何人以上？',
    '定期健康診断結果報告書をいつまでに提出する？',
    '有害業務の定期歯科健診の報告義務は？',
    'うちは常時50人の事業場です。定期健診の結果を労基署へ提出するの？',
    '事業場が小さいと職場の定期健診の報告は免除されますか？',
  ],
  examrecord: [
    '健康診断個人票の保存期間は？',
    '定期健診結果の保管は何年ですか',
    '深夜業の自発的健康診断で医師の意見を聞く期限はいつまで？',
    '職場の健診で異常所見があったときの事後措置は？',
    '会社は健康診断結果をいつ本人に通知するの？',
    '職場の健診結果を従業員に知らせる義務はある？',
    '会社は健診結果を従業員に渡す決まり？',
    '会社が健康診断の結果を教えてくれない',
    '健診後の産業医からの意見聴取は何か月以内？',
    '病院を自分で選んで健診を受けた場合の会社の記録保存',
  ],
  restspace: [
    '介護施設で働いていますが休憩室がありません。違法ですか',
    '会社に休憩室がなくて困っています',
    '事務所の休憩設備を設ける義務がある？',
    '休憩のできる部屋を職場に置くのは義務？',
    '工場に休憩所がない',
    '職場には休憩スペースを用意する必要は？',
    '勤務先に従業員が休憩できる場所がない',
    '有害なガスが出る作業場では休憩の設備を外に置く？',
    '休憩室の設置義務はありますか',
    '休憩室を設けるのは努力義務ですか？',
    '職場の休けい室は必要ですか',
    '著しく暑い現場の外に休憩設備を設ける義務は？',
  ],
  liespace: [
    '女性30人の事業場で休養室の設置は義務？',
    '職場の休養所は男性用と女性用を分ける？',
    '休養室は50人以上からですか？',
    '事務所が49人、うち女性30人で休養所は必要？',
    '休養室と休養所は男女別ですか',
    '会社は体調不良の社員が横になれる場所を用意する義務はある？',
    '勤務中に具合が悪くなった人が横になって休める部屋の設置基準',
    '会社の休養室には専用の部屋が必要ですか？',
    '従業員のための休養室等の設置',
    '常時29人のオフィスに休養室は要る？',
  ],
  napspace: [
    '夜勤の仮眠室は男女別ですか？',
    '就業の途中で仮眠できる場所を設置する義務',
    '勤務中の仮眠設備に寝具が必要ですか？',
    '会社に仮眠室がない',
    '夜間勤務の睡眠の場所は男女別？',
    '睡眠又は仮眠の設備を用意する条件は？',
    '夜勤で仮眠室を用意しないのは違法？',
    '職場で仮眠できる部屋は必要ですか？',
  ],
  standseat: [
    '立ち仕事の人が座れる椅子は義務？',
    '立業のためのいすは必要？',
    '立ちっぱなしの仕事に椅子を置かない会社です',
    '持続的立業でいすを備える要件は？',
    '立ち仕事だけど途中で座れる職場のルールは？',
    '会社で立ち作業のためのイスを用意する義務はある？',
  ],
  '@exam-fee': [
    '職場の定期健康診断の費用は誰が払う？',
    '会社の健診が自腹と言われた',
    'パートの健康診断の負担は会社ですか？',
    '一般健康診断の検査費用の負担者は？',
  ],
  '@exam-pay': [
    '会社の健診に行っている間の給料は？',
    '特殊健康診断を受ける時間は労働時間ですか？',
    '一般健康診断の受診時間は有給扱い？',
  ],
  '@exam-refuse': [
    '勤務先の健康診断を拒否できますか？',
    '会社が指定した健診機関以外の病院で受診していい？',
    '会社の健診を別の医師の健康診断で代用できる？',
  ],
  '@exam-file': [
    '定期健康診断結果報告書は紙で提出できる？',
    '労基署に健診結果を電子申請する方法',
    '定期健康診断結果報告書の提出先はどこ？',
  ],
  '@room-types': ['会社の休憩室と休養室の違いを知りたい', '休養室と休憩室は同じですか'],
  '@room-water': ['多量の発汗を伴う作業場で塩と飲料水を備える義務', '大量に汗をかく職場で飲料水を用意する？'],
}
const nearby = [
  '市の健康診断を受けたい',
  '乳幼児健診の時期と費用',
  '妊婦健診の通院休暇は？',
  '会社の健康保険で人間ドックの補助はいくら？',
  '後期高齢者健診の通知が届かない',
  '会社員の特定健診の対象年齢',
  'アルバイトに行くための健康診断書の値段は？',
  '会社を辞めて市民健診を受ける費用',
  '乳児の健診が受けられなかった',
  '障害年金の診断書は何年ごとに提出？',
  '保育園の歯科検診は何回？',
  '社員が健康診断前に飲酒してもよい？',
  '派遣元と派遣先、どちらが一般健康診断をやるの？',
  '学校の健康診断は何回？',
  '交通事故の診断書を会社に出す',
  '健康診断と医療費控除について',
  '事業主の健診は経費で落とせますか',
  '個人事業主が健康診断費用を確定申告',
  '会社の健診結果から病名を知りたい',
  '健診でコレステロールの数値が高くて薬が必要？',
  '職場の健診結果を上司に漏洩された',
  '採用選考で健康診断書を出させてはいけない？',
  '会社の健診結果で解雇できる？',
  '健康診断の個人情報保護に関する規定',
  '健診の結果が悪いので会社が採用拒否',
  '労災保険の二次健康診断の費用',
  '健康診断のための休暇はありますか',
  '化学物質のリスクアセスメント',
  '特定化学物質の特殊健診結果の保存期間',
  'じん肺の健康診断報告はいつまで？',
  '石綿の健康診断個人票の保存期間',
  '健診結果の再発行を勤務先にお願いできる？',
  '企業のストレスチェックも健康診断と同時にやる義務は？',
  '転職で過去の健康診断結果を会社が勝手に調べる？',
  '人間ドックの健診結果が異常だった',
  '定期健診の再検査費用は会社が払う？',
  '会社で健康診断を受ける病院の予約',
  '健康診断の日に退職。保険証はどうする？',
  'アルバイトの健康保険加入条件は？',
  '週30時間で雇用保険の加入は必要？',
  '公園に休憩所がない',
  '道の駅の休憩所には何が必要？',
  '高速道路の仮眠室で休憩したい',
  '会社の車で車中泊する仮眠の場所',
  '駐車場に休憩室を設ける義務は？',
  '職場の休憩室の広さに決まりはありますか',
  '事業所の休養室の面積の基準',
  '仮眠室の天井高は何メートル必要？',
  '工場の休憩室は何人まで入れる？',
  '事務所の休憩室で喫煙できますか',
  '職場の休憩室に防犯カメラを付けられた',
  '休憩室でのパワハラを会社に相談',
  '勤務先の休憩室を掃除するのは労働時間？',
  '会社の休憩室の温度は何度が適切？',
  '従業員の休憩室に冷蔵庫は必要ですか',
  '従業員が仮眠室で寝ている時間の給料は？',
  '仮眠中の時間は労働時間に含まれますか',
  '夜勤の仮眠時間は賃金が出る？',
  '休憩室で電話当番をしたら残業代は？',
  '仮眠後の飲酒運転は違法？',
  '体調不良で会社を休む場合の手当',
  '休養が必要と言われました。休職できますか？',
  '旅館で横になれる場所を教えて',
  '夜勤の休憩時間は何分？',
  '事務所の休憩中に外出を許可制にしてもいい？',
  '会社の事務椅子を自腹で買った',
  '立ち仕事で腰痛。労災になる？',
  '職場に椅子を置く補助金は？',
  '工場で水を飲む時間は休憩になりますか',
  '多量の汗をかく場合の水分量を教えて',
  '職場の熱中症対策の報告体制',
  '従業員50人なら産業医を選任する？',
  '社員の健康保険の資格取得届',
  '社員の住所変更届',
  '職場の育児休業の届出について',
  '通勤中の交通事故で会社への連絡',
  '週40時間のアルバイトの有給休暇は何日',
  '会社に労災の報告書を出してほしい',
  '有給休暇を時給に換算できるか',
  '休業手当の平均賃金を計算したい',
]
const examples: [string, string, Facts][] = [
  [
    'exampart',
    '通常業務の無期雇用のパートは週29時間59分、通常の労働者は週40時間。健康診断の対象ですか？',
    { term: 'open', job: 'ordinary', weekly: 1799, usual: 2400 },
  ],
  [
    'exampart',
    'パートは週２０時間、通常の労働者は週３７時間３０分。健診は必要？',
    { weekly: 1200, usual: 2250 },
  ],
  ['exampart', 'アルバイトは週二十時間。健康診断は対象？', { weekly: 1200 }],
  ['exampart', '無期契約のパートも健診対象？', { term: 'open' }],
  ['exampart', '通常業務で期間の定めなし。パートの健康診断は？', { term: 'open', job: 'ordinary' }],
  ['exampart', '通常業務ですが特定業務か不明です。健診の義務は？', {}],
  ['exampart', '週30時間のパートは対象ですか', { weekly: 1800 }],
  ['exampart', '私のパートは週30時間、正社員は週40時間。会社の健診は対象？', { weekly: 1800, usual: 2400 }],
  ['exampart', '正社員は週40時間、私は週30時間のパート。健康診断は対象？', { weekly: 1800, usual: 2400 }],
  ['exampart', '妻のパートは週30時間、私は別会社です。私の健診の話です', {}],
  ['exampart', 'パート週30時間未満なら？', {}],
  ['exampart', 'パートは週30時間から24時間に変わります', {}],
  ['exampart', '私は週30時間ではなく週20時間。健康診断は対象？', {}],
  ['exampart', '週36時間の正社員とパートの違いは？', {}],
  ['exampart', '正社員は週40時間。会社でパートも健診は義務？', { usual: 2400 }],
  ['exampart', '残業週10時間のパートの健康診断', {}],
  ['exampart', '週２９時間６１分のパートの健診', {}],
  ['exampart', 'アルバイトは週約25時間の予定。健康診断は？', {}],
  ['exampart', '週30時間以上のパートは対象？', {}],
  ['exampart', '無期への転換前です。会社は健診を実施する？', {}],
  ['exampart', 'パートは週15時間か週20時間で迷っています', {}],
  ['exampart', '週30時間半のバイトは健診できる？', {}],
  ['exampart', '無期契約の予定はない。週40時間になるかも。健診は対象？', {}],
  [
    'liespace',
    '事務所で常時49人、うち女性30人。休養室は必要ですか？',
    { place: 'office', workers: 49, women: 30 },
  ],
  ['liespace', 'オフィスで常時５０人。休養室が必要？', { place: 'office', workers: 50 }],
  [
    'liespace',
    '工場の現場で常時四十九人、女性二十九人です。休養室の設置義務は？',
    { place: 'floor', workers: 49, women: 29 },
  ],
  ['liespace', '事業場で常時49名、うち女性が30名', { workers: 49, women: 30 }],
  ['liespace', '事業場では常時49名、うち女性29名。休養室は必要？', { workers: 49, women: 29 }],
  ['liespace', '総数が30人で女性０人。休養室は？', { workers: 30, women: 0 }],
  ['liespace', '事務所は総数29人、女性20人です。休養所は？', { place: 'office', workers: 29 }],
  ['liespace', '事務所が49人、うち女性30人で休養所は必要？', { place: 'office', workers: 49, women: 30 }],
  ['liespace', '我が社の会社全体で常時49人です。休養室は？', {}],
  ['liespace', 'うちの職場で常時50人以上なら？', {}],
  ['liespace', '常時50人でも必要ですか', {}],
  ['liespace', '会社の女性30人のときに休養室は必要？', {}],
  ['liespace', '常時49人と女性50人。休養室は？', {}],
  ['liespace', '支店は常時40人、別の支店は20人。休養室は必要？', {}],
  ['liespace', '事務所で常時30人、女性は29人から30人に増員', { place: 'office' }],
  ['liespace', '常時30.5人の事業場に休養室は？', {}],
  ['liespace', '常時40人、女性25人か26人の可能性', {}],
  ['liespace', '去年は常時49人だった', {}],
  ['liespace', '受診者は合計50人で休養室がない', {}],
  ['liespace', '出勤は合計49人。女性は29人。', {}],
  ['liespace', '事務所の食堂に休養室が必要？', {}],
  ['liespace', '事務所か現場かわからない', {}],
  ['examreport', '会社全体が常時50人です。定期健康診断結果報告書は必要ですか？', { kind: 'period' }],
  ['examreport', '事業場では常時50人。定期健診の報告は？', { kind: 'period', workers: 50 }],
  ['examreport', '常時49人の事業場。定期健診結果の報告は必要？', { kind: 'period', workers: 49 }],
  ['examreport', '定期健康診断を受けたのが50人。報告書は？', { kind: 'period' }],
  ['examreport', '有害業務の定期歯科健診は常時5人でも報告が必要？', { kind: 'dental' }],
  ['examreport', '定期健診と歯科健診を実施。報告は？', {}],
  ['examreport', '雇入れ時と定期健診の両方を労基署に報告？', {}],
  ['examtime', '夜中に1度だけ勤務した。職場の健康診断の頻度は？', {}],
  ['examtime', '深夜業に常時従事、年何回健診？', { exam: 'night' }],
  ['examtime', '特定業務従事者の健診は何か月ごと？', { exam: 'night' }],
  ['examtime', '特定業務従事者の健診が必要か分からない', {}],
  ['examrecord', '会社で受けた定期健診の結果は何年保存？', { route: 'company' }],
  ['examrecord', '勤務先の定期健診を指定外で受けた結果の保存は？', {}],
  ['examrecord', '会社の定期健診に代えて別の病院で実施した', {}],
  ['restspace', '事務所で休憩室がありません', { place: 'office' }],
  ['restspace', '工場の現場に休憩室がない', {}],
  ['restspace', '介護施設で働いていますが、休憩室がありません。', {}],
  ['standseat', '座れる仕事か未確認。工場の現場です', { place: 'floor' }],
  ['napspace', 'オフィスの夜勤なら仮眠室は必須？', { place: 'office' }],
  ['napspace', '事務所と工場に仮眠室が必要ですか', {}],
]
const healthGuides = (q: string) =>
  guidesFor(q)
    .filter((g) => 'occupation' in g)
    .map((g) => '@' + g.id)
test('健診と休養設備105問。前置きや空白の有無ごとに、関係のない時間・届出等が加わらない', () => {
  for (const [id, questions] of Object.entries(routes))
    for (const q of questions)
      for (const text of [
        q,
        q.replace(/(健診|健康診断|休憩|休養|会社|職場|仮眠)/g, '　$1 '),
        '教えてください。' + q,
      ]) {
        const actual = observe(text)
        assert.deepEqual([...actual.selected, ...healthGuides(text)], [id], text)
        assert.deepEqual(
          actual.suggestions.filter((x) => occupationIds.has(x)),
          [],
          text,
        )
      }
})
test('周辺80問。健診以外の診療、任意の費用、室温や面積、別の相談の数字では開始しない', () => {
  for (const q of nearby) {
    const r = observe(q)
    assert.deepEqual(
      [...r.selected, ...r.suggestions].filter((x) => occupationIds.has(x)),
      [],
      q,
    )
    assert.deepEqual(healthGuides(q), [], q)
  }
})
test('数と時間の候補65例。概数、閾値、受診者数、企業全体、家族、希望や訂正を取り込まない', () => {
  for (const [id, q, f] of examples) assert.deepEqual(proposals(getRule(id)!, q), f, id + ' ' + q)
})
test('勤務先の健診と休む場所だけのとき、目的を確認。各ボタンの行先も実行する', () => {
  for (const [q, tasks] of [
    [
      '勤務先での健診',
      [['examtime'], ['exampart'], ['examentry'], ['@exam-fee', '@exam-pay'], ['examrecord'], ['examreport']],
    ],
    ['休む場所の設置', [['restspace'], ['liespace'], ['napspace'], ['break']]],
  ] as const) {
    const r = clarify(q)!
    assert.equal(r.subject, 'occupation')
    assert.deepEqual(observe(q).selected, [], q)
    assert.equal(r.options.length, tasks.length)
    for (const [i, o] of r.options.entries()) {
      assert.deepEqual([...observe(o.question).selected, ...healthGuides(o.question)], tasks[i], o.question)
      assert.equal(clarify(o.question), undefined)
    }
  }
})
test('事業場の総数が変われば不要な内数を消去。総数を超える候補を示さない', () => {
  const rule = getRule('liespace')!
  const begun = answer(start(rule), 'place', 'office')
  for (let n = 1; n <= 100; n++) {
    const s = answer(begun, 'workers', n)
    const ask = n >= 30 && n < 50
    assert.equal(progress(s).key, ask ? 'women' : undefined)
    if (!ask) continue
    const opts = optionsFor(rule, 'women', s.facts, '2026-12-18').map((x) => x.value)
    assert.ok([0, 29, 30].every((x) => opts.includes(x)))
    assert.ok(opts.every((v) => typeof v === 'number' && v <= n))
    const ok = answer(s, 'women', 30)
    const changed = answer(ok, 'workers', 50)
    assert.deepEqual(changed.facts, { place: 'office', workers: 50 })
    assert.deepEqual(answer(changed, 'workers', 29).facts, { place: 'office', workers: 29 })
    assert.deepEqual(answer(ok, 'place', 'review').facts, { place: 'review' })
    assert.equal(decide('liespace', { ...s.facts, women: n + 1 }).status, 'invalid')
  }
})
test('勤務時間と総数の比較。1分、1人の切替点と適用法令を確認', () => {
  for (let n = 1; n <= 10080; n++) {
    const t = n - Math.floor(n / 4)
    const base = { job: 'ordinary', term: 'year', usual: n }
    assert.equal(decide('exampart', { ...base, weekly: t }).status, 'met')
    if (t > 1) assert.equal(decide('exampart', { ...base, weekly: t - 1 }).status, 'unmet')
  }
  for (const [place, ref, wrong] of [
    ['office', 'office.21.1', 'safetyRules.618.1'],
    ['floor', 'safetyRules.618.1', 'office.21.1'],
  ]) {
    const d = decide('liespace', { place, workers: 49, women: 30 })
    assert.deepEqual(d.values, { lying: 1 })
    assert.ok(d.refs.includes(ref) && !d.refs.includes(wrong))
  }
})
test('回答済みの時間があっても項目を減らせる。隠れた欄の値を直接渡されたら拒否', () => {
  const s = start(
    getRule('exampart')!,
    '通常業務の無期雇用のパートは週30時間、正社員は週40時間。健康診断の対象？',
  )
  assert.deepEqual(s.facts, { job: 'ordinary', term: 'open', weekly: 1800, usual: 2400 })
  const no = answer(s, 'term', 'half')
  assert.deepEqual(no.facts, { job: 'ordinary', term: 'half' })
  assert.equal(progress(no).decision.status, 'unmet')
  assert.deepEqual(progress(no).decision.values, { minMonths: 12, required: 0 })
  assert.equal(progress(answer(no, 'job', 'night')).key, 'weekly')
  for (const [id, f] of [
    ['exampart', { job: 'ordinary', term: 'half', weekly: 1600 }],
    ['exampart', { job: 'review', term: 'open' }],
    ['examreport', { kind: 'dental', workers: 5 }],
    ['liespace', { place: 'floor', workers: 50, women: 10 }],
    ['liespace', { place: 'review', workers: 44 }],
    ['napspace', { place: 'review', chance: 'nap' }],
    ['standseat', { place: 'review', standing: 'often' }],
  ] as [string, Facts][])
    assert.equal(decide(id, f).status, 'invalid', id)
})
test('健診の証明書面、本人通知、意見聴取日の三経路。提出日と実施日を取り違えない', () => {
  for (const [route, base, limit] of [
    ['company', '健診実施日', 3],
    ['substitute', '証明書面の提出日', 3],
    ['self', '証明書面の提出日', 2],
  ] as const) {
    const d = decide('examrecord', { route })
    assert.deepEqual(d.values, { years: 5, opinionMonths: limit })
    assert.ok(d.detail.includes(base + 'から' + limit + 'か月以内'))
    assert.equal(d.refs.includes('safetyRules.51_4.1'), route === 'company')
    assert.ok(d.refs.includes(route === 'self' ? 'safetyRules.51_2.2' : 'safetyRules.51_2.1'))
    assert.match(d.detail, /異常の所見/)
  }
})
test('業務区分を変えれば法令を切り替える。実際の人数、証拠と再現性を確認', async () => {
  const log = await issue('liespace', { place: 'office', workers: 49, women: 30 }, engineId)
  assert.ok(log.record.decision.refs.includes('office.21.1'))
  const copy = structuredClone(log)
  copy.record.facts = { place: 'office', workers: 49, women: 29 }
  assert.equal(await replay(log, engineId), 'match')
  assert.equal(await replay(copy, engineId), 'modified')
  copy.sha256 = await digest(copy.record)
  assert.equal(await replay(copy, engineId), 'mismatch')
})
