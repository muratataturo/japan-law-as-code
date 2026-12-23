import { test } from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { householdFacts } from '../src/consult/household-inputs.ts'
import { householdIds } from '../src/router/households.ts'
import { decide } from '../src/registry.ts'

// Development examples only. The locked evaluation sets live under checks/external.
const requests: Record<string, string[]> = {
  careturn: [
    '65歳の介護保険料は誕生月からの月割りですか',
    '4月1日生まれだと65歳の介護保険料は何月分になる？',
    '1961年4月1日生まれ。第1号の介護保険料はいつからですか',
    '2月29日生まれです。65歳になる介護保険料の算定月は？',
    '母が65歳、介護保険の第1号になると保険料は何か月分？',
    '介護保険料を第１号として払うのは65歳の何月から',
  ],
  nhistart: [
    '扶養を外れたらいつから国保？',
    '健康保険の資格喪失日の当日から国民健康保険に加入できる？',
    '4月1日に扶養を抜けた。国民健康保険はいつから？',
    '国保の加入期限を資格喪失日から数えると何日目？',
    '任意継続が終わった。国保にいつまでに加入する？',
    '被扶養者ではなくなった。国保の手続きの期限を教えて',
    '扶養削除日は令和8年4月1日。国保の加入は何日以内？',
  ],
  nhiexit: [
    '職場の健康保険の加入日に国保は使える？',
    '会社に入って国民健康保険で受診できる最終日を知りたい',
    '勤務先で健保の資格取得。当日は国保で診療を受けられますか？',
    '社保に入ったら国保はいつまで使える？',
    '家族の被扶養者になったら国保での受診はいつまで？',
    '職場の保険の加入日と国保の資格喪失日が違うのはなぜ？',
  ],
  volend: [
    '申出で任意継続をやめるといつ資格を失いますか？',
    '再就職した日から任意継続の健康保険はいつまで使えますか',
    '任意継続の資格取得日は2024年2月29日です。2年間の満了日は？',
    '任意継続を脱退する日はいつ？',
    '2026年3月31日に申出が受理。任意継続の資格喪失はいつ？',
    '任意継続の2年の終了日を確認したい',
  ],
  childmore: [
    '2人目を出産しました。児童手当の申請が翌月でも大丈夫？',
    '児童手当の増額申請、出産から15日目が期限？',
    '児童手当を受給中で第３子が誕生。何月分から増える？',
    '児童手当、第2子の増額請求はいつまでに出す？',
    '下の子が生まれたら児童手当の増額はいつから？',
    '2人目の出生日から15日以内で児童手当はいつから支給？',
  ],
  childrank: [
    '児童手当は上の子の生年月日で多子加算を判定できますか',
    '大学生の生計費を払っています。児童手当の順位の条件は？',
    '働き始めた長女を今月の児童手当の多子加算の人数に含める？',
    '年長の子の日常の世話と仕送り。多子加算の要件は？',
    '2004年4月1日生まれの兄は多子加算で2026年4月分に数える？',
    '上の子の就職で多子加算がなくなるのはいつ？',
    '大学生になった。児童手当の監護相当・生計費の条件で第3子に数える？',
  ],
  childdrop: [
    '上の子が自立。児童手当の減額月を決めるのはいつ？',
    '児童手当の減額は生計費を負担しなくなった月の翌月？',
    '長男が独立したとき多子加算がなくなるのは何月分からですか',
    '監護相当でなくなった日から児童手当はいつ減りますか',
    '児童手当が減額。生活費の支援が終わった翌月という扱い？',
    '生計費を払わなくなったら児童手当の多子加算は何月から減る？',
  ],
}
const notInScope = [
  '65歳の介護保険料はいくら？',
  '40歳の介護保険料は給与からいつ引く？',
  '来月65歳で年金から介護保険料が引き落とされるのはいつから？',
  '65歳の介護保険料の減免は4月から？',
  '65歳になり介護保険料の納付書は何月に届きますか',
  '市外からの転入で介護保険料は何月分から？',
  '65歳からの介護保険料を医療費控除に入れる？',
  '65歳になると雇用保険料はいつから免除？',
  '国保をやめたら国民年金もやめますか',
  '退職日は2026年4月1日。国保はいつまでに手続き？',
  '退職後の健康保険を家族の扶養にするか国保にするかで迷っています',
  '国保から後期高齢者医療へいつ加入する？',
  '国保と国民年金の支払いはどうする？',
  '健康保険の資格喪失証明書がいつ届く？国保に入りたい',
  '労災で受診したい。勤務先の健保や国保は使えるの？',
  '就職後に国保を使ってしまった。いつ返還する？',
  '家族の扶養から外れたら国保税は何月分から？',
  '学校でけがをした。会社の保険と国保を両方使える？',
  '国保組合から職場の健康保険に入る時、どちらで受診できる？',
  '外国の大学から戻って国保の手続きをしたい',
  '任意継続に入るには何日以内に申し出る？',
  '任意継続申請の期限は退職から20日以内ですか',
  '任意継続は不要です。国保の加入手続きはいつから？',
  '2年間の任意の雇用契約をやめるときはいつまで？',
  '車の任意保険は継続か満了か',
  '任意継続をやめるときに必要な書類は？',
  '1人目が生まれたら児童手当をいつ申請する？',
  '公務員の私が第2子を出産。児童手当をいつまでに申請する？',
  '児童扶養手当の2人目の増額申請はいつから？',
  '第2子の児童手当の申請に必要なものは何ですか',
  '児童手当の大学生の多子加算の確認書をどこに提出する？',
  '児童手当が3歳で減るのは何月分から？',
  '多子世帯の大学無償化、兄の生活費を負担する場合も多子加算の対象？',
  '児童手当の増額請求の再発行について',
  '上の子と別居。児童手当を受けるのはどちら？',
  '第2子の児童手当が振り込まれない。いつ確認できますか',
  '児童手当は何月に振り込まれる？',
  '児童手当はいくら？大学生の子が働き始めた',
  '生活保護の多子加算に、大学生の生計費も入れていい？',
  '保育料の多子加算の対象は年長のきょうだい？今月から働き始めた',
  '現在の家庭の状況を申請したい。介護保険は65歳から何号？',
  '国保の資格喪失日を調べる方法。職場の証明書をなくした',
  '交通事故で任意継続の保険証を使用したら、損害賠償の期限はいつ？',
  '生命保険の扶養から外れたらいつ国保に入る？',
]
function forms(q: string) {
  return [
    q,
    q
      .normalize('NFKC')
      .replace(/[0-9]/g, (v) => String.fromCharCode(v.charCodeAt(0) + 0xfee0))
      .replace(/。$/, '？'),
    '  ' + q.replace(/([。「」、])/g, ' $1 ') + '  ',
  ]
}
test('生活の日付を尋ねる44文と表記の変化。別の制度や手続を追加しない', () => {
  assert.equal(new Set(Object.values(requests).flat()).size, 44)
  for (const [id, qs] of Object.entries(requests))
    for (const q of qs.flatMap(forms)) {
      const result = observe(q)
      assert.deepEqual(result.selected, [id], q)
      assert.deepEqual(result.suggestions, [], q)
    }
})
test('近い44文と表記の変化。金額・証明書・労災・別の保険や手当を日付の計算に誘導しない', () => {
  assert.equal(new Set(notInScope).size, 44)
  for (const q of notInScope.flatMap(forms))
    assert.deepEqual(
      observe(q).selected.filter((x) => householdIds.has(x)),
      [],
      q,
    )
})
test('明記された日付の役割だけを拾う。制度の適用条件は本人に聞く', () => {
  for (const q of [
    '令和8年6月30日に第2子が誕生',
    '2026年6月30日に二人目を出産',
    '2026年6月30日に下の子が生まれた',
  ])
    assert.deepEqual(householdFacts('childmore', q), { born: '2026-06-30' }, q)
  assert.deepEqual(householdFacts('careturn', '昭和36年4月2日生まれです'), { born: '1961-04-02' })
  assert.deepEqual(
    householdFacts('childmore', '額改定請求の受理日は令和8年7月15日。出生日は2026年6月30日。'),
    { applied: '2026-07-15', born: '2026-06-30' },
  )
  assert.deepEqual(householdFacts('childrank', '2004年4月2日生まれの長男が就職。2026年4月分に数える？'), {
    born: '2004-04-02',
    coveredDay: '2026-04-01',
  })
  for (const [id, q] of [
    ['careturn', '孫は1961年4月1日生まれ'],
    ['childrank', '下の子の生年月日は2007年3月31日。2026年4月分は？'],
    ['childmore', '私の出生日は1987年1月1日'],
    ['childmore', '2026年6月30日の翌日に生まれました'],
    ['childmore', '額改定請求の受理日は2026年7月15日ではなく2026年7月16日'],
    ['childmore', '2026年6月30日生まれ。額改定請求の受理日は2026年7月32日'],
    ['volend', '任意継続の資格取得日は2024年2月30日'],
    ['volend', '2026年3月31日に申出を郵送した'],
    ['volend', '2026年3月31日に資格喪失申出を受理されなかった'],
    ['nhistart', '国保の資格喪失日は2026年4月1日'],
    ['nhistart', '退職日は2026年4月1日'],
    ['nhiexit', '父の社保の加入日は2026年4月1日'],
    ['nhiexit', '夫婦で2026年4月1日から社会保険に加入'],
    ['childdrop', '2026年4月1日に就職した'],
  ])
    assert.deepEqual(householdFacts(id, q), {}, q)
})
test('出生日の翌日から14・15・16日目、受理の有無と日付の逆転を分ける', () => {
  const base = { applicability: 'standard', born: '2026-06-30' }
  for (const d of [14, 15, 16]) {
    const r = decide('childmore', { ...base, applied: '2026-07-' + d })
    assert.equal(r.status, 'calculated')
    assert.deepEqual(r.values, {
      first: d <= 15 ? '2026-07-01' : '2026-08-01',
      fifteenth: '2026-07-15',
      exception: d <= 15 ? 1 : 0,
    })
  }
  assert.equal(decide('childmore', base).status, 'missing')
  assert.equal(decide('childmore', { ...base, applied: '2026-06-29' }).status, 'invalid')
  assert.equal(decide('volend', { applicability: 'expires', volFrom: '2026-02-29' }).status, 'invalid')
})
test('4月1日と2日生まれ。年齢を超えた月は世話と生活費を聞かず、就職で生計費を推定しない', () => {
  const base = { applicability: 'standard', coveredDay: '2026-04-01', born: '2004-04-01' }
  const care = { dailyCare: 'yes', livingCosts: 'yes' }
  assert.equal(decide('childrank', { ...base, ...care, coveredDay: '2026-03-01' }).values.counted, 1)
  assert.equal(decide('childrank', base).status, 'unmet')
  assert.equal(decide('childrank', base).values.counted, 0)
  const other = { ...base, born: '2004-04-02' }
  assert.equal(decide('childrank', other).status, 'missing')
  assert.equal(decide('childrank', { ...other, ...care }).values.sibling, 1)
  assert.equal(decide('childrank', { ...other, ...care, livingCosts: 'unknown' }).status, 'review')
  assert.equal(decide('childrank', { ...other, dailyCare: 'no' }).status, 'unmet')
})
