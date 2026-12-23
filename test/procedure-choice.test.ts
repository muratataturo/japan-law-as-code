import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { clarify } from '../src/consult/clarify.ts'
import { garageFacts } from '../src/consult/garage-inputs.ts'
import { procedureChoice } from '../src/consult/procedure-choice.ts'
import { streetGuides, streetPoints } from '../src/consult/street-guides.ts'
import { licenceSteps } from '../src/consult/licence-steps.ts'
import { validGuideView } from '../src/consult/guide-views.ts'

function paths(q: string) {
  return [...observe(q).selected, ...guidesFor(q).map((x) => x.id + (x.view ? '@' + x.view : ''))]
}
const versions = (q: string) => [q, '　' + q.replace('？', '?') + '　', q.split('').join(' ')]
test('本人・窓口・制度が違う断片では、選択後だけ手続に進む。全選択肢が単独で解決し、自己参照しない', () => {
  const examples: [string, string[]][] = [
    [
      '普通車と軽でどう手続が違う？',
      ['garage-certificate garage-light', 'garageproof garagekei', 'garagearea'],
    ],
    ['引っ越した。住所変更は急がないとだめ？', ['licaddress lic-address', 'movewithin', 'movein']],
    ['住所や氏名を変更するときの手続は？', ['lic-address', 'movewithin', 'movein']],
    ['本籍が変わった。何か届出が必要？', ['lic-address', 'wardendoc']],
    ['資格者講習は他県でも受講できるの？', ['warden-class', 'renewaway']],
    ['県外でも講習を受けられますか？', ['warden-class', 'renewaway']],
    ['修了考査はどんな内容の講習ですか？', ['warden-class']],
    ['住所変更を更新のついでにやっていい？', ['renew-papers@renew-move', 'licaddress lic-address']],
    ['海外暮らしで更新は可能？', ['renew-papers@renew-abroad', 'renewearly renew-early-docs']],
    ['窓口に子供を連れていって大丈夫かな', ['renew-place@renew-child']],
    ['本人以外でも再交付の申請はできる？', ['lic-lost@lic-replace', 'copyrequest']],
    ['家族が代理で再発行できるかな', ['lic-lost@lic-replace', 'copyrequest']],
    ['他県の申請用紙も使えますか？', ['garage-certificate', 'garage-certificate']],
    ['運輸支局に提出した書類に誤記。訂正できますか？', ['garage-certificate', 'garage-certificate']],
    ['申請の受付時間は何時まで？', ['renew-place', 'garage-certificate']],
  ]
  for (const [original, expected] of examples)
    for (const q of versions(original)) {
      const c = clarify(q)
      assert.ok(c?.options.length, q)
      assert.deepEqual(paths(q), [], q)
      assert.equal(new Set(c.options.map((o) => o.label)).size, c.options.length)
      assert.equal(new Set(c.options.map((o) => o.question)).size, c.options.length)
      for (const o of c.options) {
        assert.ok(o.hint && o.symbol && o.question && !o.question.includes('群馬県'), q)
        assert.equal(clarify(o.question), undefined, o.question)
      }
      assert.deepEqual(
        c.options.map((o) => paths(o.question).join(' ')),
        expected,
        q,
      )
    }
})
test('住所変更、子連れ、期限や申請でも別の制度を指定した相談には候補を出さない', () => {
  for (const q of [
    '住所変更後の免許証の取り扱い',
    '住民票の写しは住所変更前のも取れますか',
    '住所変更した後いつから児童手当を受給？',
    'パスポートの住所変更',
    '銀行の住所変更',
    '健康保険の住所変更はいつ届ける？',
    '通販の住所変更をしたい',
    '遺言書の住所が変わった',
    '自転車の防犯登録の住所変更がしたい',
    '転居届を郵便局に出すには？',
    '家族の契約更新を海外でできる？',
    '在留カードの更新と住所変更を同時にしたい',
    '郵便の受付時間は？',
    '駐車監視員資格者証を本人以外が再交付できる？',
    '本人以外が海外で旅券の再交付を受けられますか',
    '子供を連れて海外に行くには？',
    '子どもを連れて電車に乗る運賃は？',
    '病院に子連れで行く',
    '大会の申請受付時間は？',
    '申請書はほかの県の税務署にも提出できますか',
    '普通車と軽自動車、窓口の税額はどう違う？',
    '普通車と軽の廃車手続を比べたい',
    '免許更新と住所変更の書類',
  ])
    assert.equal(procedureChoice(q), undefined, q)
})
test('駐車の手続を比較、返還、対象照会、納付済みの確認、弁明に分ける', () => {
  const rows: Record<string, string[]> = {
    'park-user': [
      '青キップの反則金を納めずにいたら、放置違反金の納付書も。両方支払うの？',
      '青切符の反則金が未納。放置違反金も請求。どっちを払う？',
      '放置違反金と反則金を両方払う必要はありますか',
    ],
    'park-refund': ['放置違反金と反則金を両方支払いました'],
    'park-explain': ['弁明通知書って何のことですか？', '弁明通知書とはどのような文書ですか？'],
    'park-inspect': [
      '放置違反金滞納情報を調べたい',
      '放置違反金の滞納情報の照会は電話でいい？',
      '車検証の返付拒否に該当するか確認したい',
      '車検拒否になる理由は？',
      '納付・徴収済確認書の発行をお願いしたい',
      '車検の提出用に納付証明書を再交付してほしい',
    ],
  }
  for (const [id, list] of Object.entries(rows))
    for (const q of list.flatMap(versions)) assert.deepEqual(paths(q), [id], q)
  for (const q of [
    '車検の納税証明書が欲しい',
    '車検時に自賠責の納付証明書が必要？',
    '車検で重量税の納付証明書が要りますか',
    '自動車税の滞納情報の照会',
    '車検を拒否したい',
    '車検証をなくしたので再交付',
    '行政処分の弁明通知書とは？',
    '弁明書の提出先は？',
    '放置自転車の納付証明書がない',
    '工場で車検拒否されました',
    '車検拒否じゃなく車両のリコール情報が必要',
  ]) {
    assert.ok(
      paths(q).every((id) => !id.startsWith('park-')),
      q,
    )
  }
  assert.deepEqual(paths('放置違反金と反則金を両方払ってしまった。還付はある？'), [
    'parkcredit',
    'park-refund',
  ])
  const view = streetGuides['park-inspect']
  for (const word of [
    '督促',
    '取り消',
    '滞納情報',
    '委任状',
    '群馬',
    '福岡',
    '大阪',
    '納付・徴収済確認書',
    '納税証明',
  ])
    assert.ok(view.answer.includes(word))
  assert.ok(view.sources.includes('parkIssue'))
  assert.match(streetGuides['park-user'].answer, /同じ違反/)
  assert.match(streetGuides['park-explain'].answer, /納付を命じる前/)
})
test('私道は承諾の有無だけで判定しない。発行済み証明の誤記と期限は申請要否にしない', () => {
  for (const q of [
    '私有地で人が通る通路を車の保管場所として使えるかな',
    '私道を車庫にできる？',
    '車庫証明の申請場所は私道でも良い？',
  ])
    assert.deepEqual(paths(q), ['garage-conditions'], q)
  for (const q of [
    '車庫証明の申請は他府県の用紙でもいい？',
    '期日が過ぎて古い車庫証明書を運輸支局で断られた',
    '交付後の車庫証明書に記載ミスを見つけたらどこで訂正する？',
  ])
    assert.deepEqual(paths(q), ['garage-certificate'], q)
  for (const q of [
    '私道の通行を拒否できる？',
    '路地の建築に必要な接道の条件',
    '私道を廃止する場合',
    '私有地を自転車の保管場所にする',
    '医薬品の保管場所に路地を使う',
  ])
    assert.ok(!paths(q).some((k) => k.startsWith('garage')), q)
  const event = (s: string) => garageFacts('garageproof', s)
  for (const q of [
    '親から車を譲り受けて名義変更。本拠も車庫も変更なし。車庫証明は？',
    '使用の本拠と保管場所ともにそのままで移転登録。車庫証明がいる？',
    '移転登録です。住所（使用の本拠の位置）も車庫も変わらず。車庫証明は？',
  ])
    assert.deepEqual(event(q), { event: 'same' }, q)
  for (const q of [
    '同居している父から車をもらう。車庫証明は？',
    '本拠も車庫も同じ。名義変更です',
    '住所も駐車場も同じで移転登録',
    '本拠も車庫も同じだが転居。移転登録',
    '本拠はそのまま、車庫を変更して移転登録',
    '本拠も車庫も変更なしで移転登録するかどうか未確認',
    '移転登録の時に本拠も車庫も変更なしだが、実は本拠を移す',
  ])
    assert.equal(event(q)?.event, undefined, q)
})
test('更新と記載事項、紛失、本人以外の申請を分離し、一般案内のIDに専用の根拠を紐付ける', () => {
  const rows: Record<string, string[]> = {
    'lic-address@lic-merge': [
      '本籍と住所が市町村合併で変わった。免許証はすぐに直すの？',
      '免許証の住所は自治体の合併で変わったんだけど、提出書類は？',
      '市町村合併だけで転居はしていない。運転免許証の住所変更はどうする？',
    ],
    'renew-papers@renew-suspension': [
      '免許停止中に運転免許証を更新できますか？',
      '免停期間中の免許更新、持ち物は？',
    ],
    'renew-papers@renew-abroad': [
      '海外在住者の運転免許更新で提出する書類は？',
      '海外に住んでいると日本の免許を代理人が更新できる？',
    ],
    'renew-place@renew-child': [
      '運転免許の更新手続に子ども連れで行ける？',
      '免許の更新に赤ちゃんを連れていける？',
      '子を連れて免許更新に行って大丈夫？',
    ],
    'lic-lost@lic-replace': [
      '免許証の住所が県外のままで再交付は？',
      '本人の代わりに免許証の再交付はできますか？',
    ],
    'lic-quit@lic-proxy-return': ['代理人が免許証を自主返納してもいい？'],
  }
  for (const [answer, list] of Object.entries(rows))
    for (const q of list.flatMap(versions)) {
      assert.deepEqual(paths(q), [answer], q)
      const [id, key] = answer.split('@')
      const g = guidesFor(q)[0]
      assert.equal(validGuideView(id, key), true)
      assert.equal(validGuideView('renew-expired', key), false)
      assert.ok(g.sources.includes(key === 'renew-abroad' ? 'licAbroad' : 'licMerge'), q)
      assert.match(g.limit + g.answer, /群馬|海外/)
    }
  for (const q of [
    '引っ越して住所も変わった。市町村合併があった場合も免許証を変更？',
    '市町村合併ではなく転居で免許証の住所を変更したい',
  ])
    assert.deepEqual(paths(q), ['licaddress'], q)
  for (const q of [
    '運転免許更新と住所変更はまとめてできるの？',
    '運転免許証を更新するときに転居による住所変更もできますか',
  ])
    assert.ok(paths(q).includes('renew-papers@renew-move'), q)
  for (const q of [
    '仕事で一時帰国。運転免許は失効したけど更新したい',
    '免停中だけど契約更新できる？',
    '出国の前に運転免許の期間前更新をしたい',
    '健康保険の更新に免許証は使える？',
    '医師免許の更新に子供を連れて行っていい？',
    '免許状の書換えと住所変更を同時にしたい',
    '祖父が死亡、代理で免許証返納は？',
    '国際運転免許証の再交付は代理人でいい？',
    '海外在住で運転免許を早めに更新できる？',
  ]) {
    assert.ok(!guidesFor(q).some((g) => g.view && Object.hasOwn(licenceSteps, g.view)), q)
  }
  assert.ok(!paths('亡くなった祖父の免許証の代理返納').includes('lic-quit'))
  assert.match(licenceSteps['renew-abroad'].answer, /本人|代理/)
  assert.match(licenceSteps['renew-suspension'].limit, /運転はできません/)
})
test('最初に読む要点だけを変える。複合相談の見出しと単独案内で根拠を一つも落とさない', () => {
  for (const [id, q, heading] of [
    ['park-user', 'どちらを払う？', '同じ違反で'],
    ['park-inspect', '窓口で照会できる？', '自分の車'],
    ['park-inspect', '納付証明書を紛失', '車検時の納付証明'],
    ['garage-conditions', '私道を車庫に？', '私有地'],
    ['garage-conditions', '車庫の自認書は？', '権原'],
    ['garage-certificate', '車庫証明で他県の様式', '他県の様式'],
    ['garage-certificate', '期日が過ぎた車庫証明で登録できなかった', '登録時に'],
  ] as const) {
    const steps = streetPoints(id, q)
    assert.ok(steps[0][0].startsWith(heading), q)
    assert.deepEqual([...steps].sort(), [...streetGuides[id].steps].sort())
    assert.equal(steps.length, streetGuides[id].steps.length)
    for (const [label, body] of steps) assert.ok(streetGuides[id].answer.includes(label + '　' + body))
  }
})
