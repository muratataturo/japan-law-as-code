import { mkdtempSync, cpSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { examples } from '../src/examples/index.ts'
import { decide, rules } from '../src/registry.ts'

// Deliberately wrong changes in throwaway copies. No engine fingerprint or snapshot is used to kill them.
const changes = [
  ['wages', 'entry.from <= day', 'entry.from < day', '最低賃金を発効日の翌日から適用する'],
  ['wages', 'hourly >= floor', 'hourly > floor', '最低賃金ちょうどを不足とする'],
  ['wages', 'monthly - excluded', 'monthly + excluded', '除外賃金を二重に足す'],
  ['wages', 'variable * scheduled', 'variable * actual', '歩合給も所定時間で割る'],
  [
    'wages',
    'numerator >= rate * denominator',
    'Math.round(numerator / denominator) >= rate',
    '時間額を四捨五入してから比較する',
  ],
  ['labor', 'work > 480 ? 60', 'work >= 480 ? 60', '8時間ちょうども60分にする'],
  ['labor', 'work > 360 ? 45', 'work >= 360 ? 45', '6時間ちょうども45分にする'],
  ['labor', 'attended * 5 >= total * 4', 'attended * 5 > total * 4', '出勤率80%を除外'],
  ['labor', 'grant < 10 ? 0', 'grant <= 10 ? 0', '10日の付与を年5日の対象外にする'],
  ['labor', '30 - notice', '29 - notice', '予告日数を1日減らす'],
  ['labor', 'contracts >= 2 && months > 60', 'contracts >= 2 && months >= 60', '通算5年ちょうども対象にする'],
  ['labor', 'if (day > 42)', 'if (day >= 42)', '産後の例外を1日早く認める'],
  ['calendar', 'lastDay(born, 18 * 12)', 'lastDay(born, 20 * 12)', '成年を20歳に戻す'],
  ['calendar', 'on >= reached', 'on > reached', '選挙の年齢到達日を除外'],
  [
    'calendar',
    "start === 'midnight' ? event : dayAfter(event)",
    "start === 'midnight' ? event : event",
    '日中も初日算入する',
  ],
  ['calendar', 'birth ? 14 : 7', 'birth ? 15 : 7', '出生届の期間を1日長くする'],
  ['calendar', 'byKnowledge < byAction', 'byKnowledge > byAction', '二つの期間の遅い方をとる'],
  [
    'holidays',
    'national.get(dayAfter(current, 2))',
    'national.get(dayAfter(current, 3))',
    '祝日に挟まれる条件を1日ずらす',
  ],
  ['inheritance', 'f.full * 2 + f.half', 'f.full + f.half', '全血と半血の重みを誤る'],
  ['inheritance', 'rest * branches * f.grandchildren', 'rest * branches', '孫ごとに枝全体を割り当てる'],
  ['tax', '[1950000, 5]', '[1950000, 6]', '所得税の最低税率を1ポイント増やす'],
  [
    'tax',
    'Math.floor((tax * 21) / 1000)',
    'Math.round((tax * 21) / 1000)',
    '復興特別所得税の円未満を四捨五入する',
  ],
  ['tax', 'total - 1100000', 'total - 600000', '贈与税で特別措置を見落とす'],
  ['tax', 'Math.min(adopted, limit)', 'adopted', '養子の算入上限を外す'],
  ['interest', 'principal < 100000 ?', 'principal <= 100000 ?', '元本10万円を下の区分に含める'],
  ['interest', 'principal < 1000000 ?', 'principal <= 1000000 ?', '元本100万円を下の区分に含める'],
  ['contracts', 'dayAfter(start, days - 1)', 'dayAfter(start, days)', 'クーリング・オフの初日を除外'],
  ['contracts', 'dayAfter(received, 7)', 'dayAfter(received, 8)', '通信販売の引渡日を除外'],
  ['contracts', 'months < 12 &&', 'months <= 12 &&', '借家で1年ちょうどを含める'],
  ['contracts', 'Math.min(first, second) >= 18', 'Math.max(first, second) >= 18', '婚姻適齢で片方だけを確認'],
  ['votes', 'Math.ceil(count / 3)', 'Math.floor(count / 3)', '定足数を切り捨てる'],
  ['votes', 'Math.ceil((2 * count) / 3)', 'Math.floor((2 * count) / 3)', '3分の2を切り捨てる'],
  ['votes', 'Math.floor(count / 2) + 1', 'Math.ceil(count / 2)', '過半数に半数ちょうどを含める'],
  ['tax', 'tax += part * p.count', 'tax += part', '相続税の仮計算で同じ割合の相続人を1人分しか足さない'],
  ['interest', 'Math.max(0, fee - average)', 'Math.max(0, fee)', '解約料を全額超過として扱う'],
  [
    'interest',
    'return compared(rate, 1460)',
    'return compared(rate, 1500)',
    '消費者契約の遅延損害金の上限を年15%とする',
  ],
  [
    'contracts',
    "if (action === 'purchase')",
    "if (action === 'allowed')",
    '未成年者の通常購入と処分を許された財産を取り違える',
  ],
  [
    'contracts',
    "stage === 'renew' ? 20 : 10",
    "stage === 'renew' ? 10 : 10",
    '普通借地の初回更新を2回目と同じ10年にする',
  ],
  [
    'votes',
    'needed = twoThirds(present)',
    'needed = twoThirds(seats)',
    '再可決の分母を出席議員から総議員に変える',
  ],
  ['tax', 'Math.floor(n / 1000) * 1000', 'Math.round(n / 1000) * 1000', '課税標準の千円未満を四捨五入する'],
  [
    'labor',
    "request === 'yes' && doctor === 'yes'",
    "request === 'yes' || doctor === 'yes'",
    '産後の例外を本人の請求か医師の判断の片方で認める',
  ],
  ['road', 'age < 6', 'age <= 6', '6歳にも幼児用補助装置の使用を義務づける'],
  ['road', 'age < 13 || age >= 70', 'age <= 13 || age > 70', '歩道通行の年齢の両端を誤る'],
  [
    'road',
    "bicycle === 'directed')\n      return result(",
    "bicycle === 'directed' && ground !== 'sign')\n      return result(",
    '警察官等の禁止より通行可の標識を優先する',
  ],
  [
    'road',
    '{ role, effort: 1 }',
    '{ role, effort: role === "rider" ? 0 : 1 }',
    '同乗者への着用の努力義務を外す',
  ],
  ['road', 'age >= 16', 'age > 16', '16歳を青切符の年齢要件から外す'],
  ['road', 'total >= 210', 'total >= 216', '受験可能年齢を取得可能年齢と混同する'],
  ['road', 'total >= 216', 'total >= 210', '受験可能なら交付の年齢も満たすとする'],
  ['road', 'continuous || away', 'continuous && away', '継続停止と車を離れた状態の両方を要求する'],
  ['road', 'crossing: 500', 'crossing: 499', '横断歩道の端からちょうど5mを許容する'],
  ['road', 'entrance: 300', 'entrance: 299', '車庫出入口からちょうど3mを許容する'],
  ['road', 'width >= 350', 'width > 350', '右側余地3.5mちょうどを不足とする'],
  ...['飲酒', '喫煙'].map((label) => [
    'restrictions',
    "age >= 20\n    step(\n      '" + label + "の年齢制限'",
    "age >= 18\n    step(\n      '" + label + "の年齢制限'",
    label + 'を民法の成年年齢と取り違える',
  ]),
  ['restrictions', 'age < 14', 'age <= 14', '14歳の行為にも刑法41条の除外を適用する'],
  ['calendar', "suffix >= '12-29'", "suffix >= '12-30'", '裁判の期間で12月29日を年末の休日から外す'],
  ['interest', 'business ? 2000 :', 'business ? 2920 :', '営業貸付にも個人間の小口貸付と同じ遅延上限を使う'],
  ['workplace', 'workers >= 10', 'workers > 10', '10人の事業場を作成届出義務から外す'],
  ['workplace', 'elapsed <= 30', 'elapsed < 30', '休業終了後30日目を解雇制限から外す'],
  ['workplace', 'longest - 480', 'longest - 481', '1日8時間1分を超過なしとする'],
  [
    'workplace',
    'weekOver = Math.max(0, weekly - 2400)',
    'weekOver = Math.max(0, weekly - 2640)',
    '週44時間制を一般の制度に誤適用する',
  ],
  ['workplace', "cycle === 'week' ? 1 : 4", "cycle === 'week' ? 1 : 5", '4週制の必要休日を5日にする'],
  [
    'workplace',
    'annual ? 42 : 45',
    'annual ? 45 : 45',
    '対象期間3か月超の1年単位の変形制にも月45時間を適用する',
  ],
  ['workplace', 'combined < limit :', 'combined <= limit :', '休日労働込みの単月100時間を許容する'],
  ['workplace', ': combined <= limit', ': combined < limit', '複数月の月平均80時間を上限超過とする'],
  [
    'workplace',
    'over: 50, holiday: 35',
    'over: 25, holiday: 35',
    '月60時間を超える部分を通常の時間外割増とする',
  ],
  ['workplace', 'base + midnight', 'Math.max(base, midnight)', '深夜の割増を加算せず高い方だけにする'],
  ['workplace', 'paid * 5 >= numerator', 'paid * 5 > numerator', '平均賃金の60％ちょうどで不足とする'],
  ['workplace', 'afterRequest <= 7', 'afterRequest < 7', '退職後の請求から7日目を期限超過にする'],
  ['workplace', '? 14 : 6', '? 6 : 6', '多胎妊娠にも産前6週間を適用する'],
  ['workplace', 'infantMonths < 12', 'infantMonths <= 12', '満1歳も育児時間の対象とする'],
  ['workplace', 'retirementAge >= 60', 'retirementAge > 60', '定年60歳を下限未満とする'],
  ['workplace', 'retirementAge < 65', 'retirementAge <= 65', '定年65歳にも65歳までの雇用確保措置を課す'],
  ['workplace', 'childrenCount >= 2', 'childrenCount > 2', '子が2人の看護等休暇を5日とする'],
  [
    'workplace',
    'familyCount === 1 ? 5 : 10',
    'familyCount === 1 ? 5 : familyCount * 5',
    '対象家族3人の介護休暇を15日とする',
  ],
  ['workplace', 'careTimes,\n      93,', 'careTimes,\n      92,', '介護休業の通算を1日短くする'],
  [
    'workplace',
    'birthTimes,\n      28,\n      2,',
    'birthTimes,\n      28,\n      3,',
    '出生時育児休業の分割を3回までにする',
  ],
  ['insurance', 'age >= 20 && age < 60', 'age > 20 && age < 60', '20歳を国民年金の加入年齢から外す'],
  ['insurance', 'age < 70', 'age <= 70', '70歳の人も厚生年金の強制加入に含める'],
  ['insurance', 'years >= 65', 'years > 65', '65歳ちょうどを老齢年金から外す'],
  ['insurance', 'covered >= 1', 'covered > 1', '厚生年金の被保険者期間1か月を無視する'],
  [
    'insurance',
    'lastDay(born, 65 * 12)',
    'dayAfter(lastDay(born, 65 * 12))',
    '1日生まれの年金開始を1か月遅らせる',
  ],
  ['insurance', 'shiftOpen(nominal, -1)', 'shiftOpen(nominal, 1)', '休日に当たる年金振込を翌営業日にする'],
  [
    'insurance',
    'lastDay(first(coveredDay), 2)',
    'lastDay(first(coveredDay), 1)',
    '国民年金の納付を当月末に早める',
  ],
  ['insurance', '(before + 5) / 10', 'before / 10', '保険料の10円単位の丸めを全て切り捨てにする'],
  ['insurance', 'weekly >= 1200', 'weekly > 1200', '週20時間ちょうどを加入条件から外す'],
  ['insurance', 'paidMinutes >= 4800', 'paidMinutes > 4800', '賃金支払基礎時間ちょうど80時間を外す'],
  ['insurance', 'recentOne >= 6', 'recentOne > 6', '離職前1年で6か月を外す'],
  ['insurance', '7 - idle', '8 - idle', '失業の待期を1日増やす'],
  [
    'insurance',
    '[90, 180, 240, 270, 330]',
    '[90, 180, 240, 270, 300]',
    '特定受給資格者の日数上限を300日に減らす',
  ],
  [
    'insurance',
    'seniorMonths >= 12 ? 50 : 30',
    'seniorMonths > 12 ? 50 : 30',
    '高年齢求職者給付金の満1年を30日分とする',
  ],
  ['medical', 'remuneration >= lower', 'remuneration > lower', '健康保険の各等級の下限を除外'],
  ['medical', 'absent - 3', 'absent - 2', '傷病手当金の待期を1日短縮'],
  ['medical', '1 - prior', '0 - prior', '出産手当金で出産日を日数に含めない'],
  ['medical', '488000 + additional', '488000 - additional', '出産育児一時金の加算を減算'],
  ['medical', 'lastDay(start, 24)', 'lastDay(start, 23)', '健康保険給付の消滅時効を1か月短縮'],
  ['medical', 'continuous >= 2', 'continuous > 2', '任意継続でちょうど2か月を除く'],
  ['medical', 'dayAfter(start, 13)', 'dayAfter(start, 14)', '国保で資格取得日を算入しない'],
  ['medical', 'serviceDay <= schoolEnd ? 20', 'serviceDay < schoolEnd ? 20', '就学前の区分から年度末を除外'],
  ['medical', 'age >= 75 ||', 'age > 75 ||', '後期高齢者医療の開始年齢を1年遅らせる'],
  ['medical', "'middle' ? 20 : 10", "'middle' ? 10 : 10", '所得に応じた2割負担を除く'],
  ['medical', 'age >= 40 &&', 'age > 40 &&', '介護保険の第2号から40歳を除く'],
  ['medical', '2 - siblings', '2 + siblings', '年長者がいるときの児童手当の順位を下げる'],
  [
    'medical',
    "born.endsWith('-01') ? dayAfter(third) : third",
    "born.endsWith('-01') ? third : third",
    '児童手当で初日生まれの3歳の特例を除外',
  ],
  ['medical', 'applied <= fifteenth', 'applied < fifteenth', '児童手当の15日特例の最終日を除外'],
  ['medical', '% 2 === 1 ? 1 : 2', '% 2 === 1 ? 2 : 1', '児童手当の定期払いを奇数月に変更'],
  ['succession', 'lastDay(first, 3)', 'lastDay(first, 4)', '相続放棄の熟慮期間を4か月に変更'],
  ['succession', 'shortEnd < longEnd', 'shortEnd > longEnd', '遺留分の2つの期間の遅い方を採る'],
  ['succession', 'income ? 4 : 10', 'income ? 3 : 10', '準確定申告の期間を1か月短縮'],
  ['succession', 'income ? 4 : 10', 'income ? 4 : 12', '相続税の申告を1年に変更'],
  ['succession', "next + '-03-15'", "next + '-03-14'", '贈与税の申告期限を1日早める'],
  ['succession', "md >= '12-29'", "md >= '12-30'", '12月29日を国税の繰延べから除外'],
  [
    'succession',
    'known > acquired ? known : acquired',
    'known < acquired ? known : acquired',
    '取得の認識と相続の認識の早い方を使う',
  ],
  ['succession', 'day < effective', 'day <= effective', '施行日の日中の変更も施行時起算に含める'],
  [
    'succession',
    "reported && divided < '2024-04-01'",
    "false && divided < '2024-04-01'",
    '相続人申告登記の施行前に分割があった入力を通す',
  ],
  ['succession', 'address ? 2 : 3', 'address ? 3 : 3', '住所等変更登記に相続登記の期間を適用'],
  ['succession', 'dayAfter(first, 13)', 'dayAfter(first, 14)', '転入・転居・世帯変更の届出期間を15日に延長'],
  ['succession', 'submitted < leaving', 'submitted > leaving', '転出後の日付を事前の届出とする'],
  ['inheritanceTax', 'Math.max(0, net - amount)', 'net - amount', '基礎控除後にマイナスを許す'],
  ['inheritanceTax', '5_000_000 * count', '6_000_000 * count', '死亡保険金の枠を1人600万円に変える'],
  [
    'inheritanceTax',
    'eligible ? 5_000_000',
    '(eligible || !life) ? 5_000_000',
    '放棄した人の死亡退職金にも枠を付ける',
  ],
  ['inheritanceTax', 'ageRelief(age, 18', 'ageRelief(age, 20', '未成年者控除を20歳までとする'],
  [
    'inheritanceTax',
    "kind === 'special' ? 200_000",
    "kind === 'special' ? 100_000",
    '特別障害者の年額を半減',
  ],
  [
    'inheritanceTax',
    'Math.max(160_000_000 * d',
    'Math.min(160_000_000 * d',
    '配偶者軽減の基準額を小さい方に変更',
  ],
  [
    'inheritanceTax',
    "['spouse', 'direct', 'represent']",
    "['spouse', 'direct', 'adopted']",
    '代襲した孫と代襲のない孫養子を逆転',
  ],
  [
    'inheritanceTax',
    "'wake', 'religious'].includes(expense)",
    "'wake', 'religious', 'return'].includes(expense)",
    '香典返しを葬式費用に含める',
  ],
  ['inheritanceTax', "use === 'worship'", "use !== 'stock'", '投資目的の仏具も非課税とする'],
  [
    'inheritanceTax',
    'year <= 2026 ? recentStart',
    'year < 2026 ? recentStart',
    '相続開始前3年の経過措置の最終年を1年短縮',
  ],
  [
    'inheritanceTax',
    'Math.min(earlier, 1_000_000)',
    'Math.min(earlier, 1_100_000)',
    '生前贈与の加算時の100万円を贈与税の基礎控除と混同',
  ],
  [
    'parenting',
    'const elementary = dayAfter(fiscalEnd(six))',
    'const elementary = fiscalEnd(six)',
    '小学校の就学開始を新年度前日にずらす',
  ],
  [
    'parenting',
    'const ninth = lastDay(born, 108)',
    'const ninth = lastDay(born, 109)',
    '9歳到達日を1か月遅くする',
  ],
  [
    'parenting',
    "cause !== 'event' && cause !== 'storm'",
    "cause !== 'event'",
    '台風だけで看護休暇の理由に含める',
  ],
  [
    'parenting',
    'const ok = !fixedOut && !excluded',
    'const ok = !fixedOut || !excluded',
    '契約条件と除外協定のいずれかを無視',
  ],
  ['parenting', 'const ok = parts <= 2', 'const ok = parts < 2', '2回目の分割を認めない'],
  [
    'parenting',
    "stage === 'first' ? 18 : 24",
    "stage === 'first' ? 17 : 24",
    '1歳半までの育休を1か月短くする',
  ],
  [
    'parenting',
    'personalEnd < ageEnd ? personalEnd : ageEnd',
    'personalEnd > ageEnd ? personalEnd : ageEnd',
    '両親の特例で2つの上限の遅い方を選ぶ',
  ],
  ['parenting', 'planned >= latest', 'planned > latest', '1か月前ちょうどの申出を遅いと判定'],
  ['parenting', 'scheduledMinutes > 360', 'scheduledMinutes >= 360', '6時間ちょうどを時短措置の対象にする'],
  ['parenting', 'measures >= 2', 'measures >= 1', '柔軟な働き方を1種類で足りるとする'],
  [
    'parenting',
    'dayCount(remoteDays, true, step)',
    'dayCount(remoteDays - 1, true, step)',
    'テレワークの月日数を1日少なく数える',
  ],
  [
    'parenting',
    'dayCount(supportDays, false, step)',
    'dayCount(supportDays + 1, false, step)',
    '養育両立支援休暇の年日数を水増しする',
  ],
  ['parenting', 'spanMonths <= 12', 'spanMonths < 12', '残業免除の12か月を除外する'],
  ['parenting', 'extended <= limit', 'extended < limit', '時間外制限ちょうどを違反にする'],
  ['parenting', 'spanMonths <= 6', 'spanMonths <= 12', '深夜業制限の上限を残業免除と同じにする'],
  ['parenting', 'employees > 300', 'employees >= 300', '常時300人も育休公表義務の対象とする'],
  [
    'parenting',
    'careMonths >= 36 && uses >= 2',
    'careMonths >= 36 || uses >= 2',
    '介護時短の期間か回数だけ満たせばよいとする',
  ],
  [
    'parenting',
    'Number(at.slice(5, 7)) < yearStart',
    'Number(at.slice(5, 7)) <= yearStart',
    '年度開始月の40歳到達日を前年度に入れる',
  ],
  ['parentBenefits', 'insuredMonths >= 12', 'insuredMonths > 12', '被保険者期間が12か月ちょうどを除外する'],
  ['parentBenefits', 'dayAfter(reaches, -1)', 'dayAfter(reaches, 0)', '休業と給付の最終日を等しくする'],
  [
    'parentBenefits',
    "unitKind === 'final' ? calendarDays : 30",
    "unitKind === 'final' ? calendarDays : calendarDays",
    '継続中の2月も実日数を使う',
  ],
  [
    'parentBenefits',
    'workDays <= 10 || workMinutes <= 4800',
    'workDays <= 10 && workMinutes <= 4800',
    '育休の就業日数と時間の両方を必須にする',
  ],
  [
    'parentBenefits',
    'Math.floor(workMinutes / 60)',
    'Math.ceil(workMinutes / 60)',
    '出生時の勤務時間を切り上げる',
  ],
  [
    'parentBenefits',
    'workDays <= 10 && rest >= 1',
    'workDays <= 10 && rest >= 0',
    '介護休業の全日就業を認める',
  ],
  ['parentBenefits', '180 - priorDays', '181 - priorDays', '育休の67％対象を1日延ばす'],
  [
    'parentBenefits',
    'adjusted(daily, birthDays, birthDays, unitPay,',
    'adjusted(daily, birthDays, birthDays, 0,',
    '出生時休業中の賃金による調整を無効にする',
  ],
  ['parentBenefits', 'supportDays >= 14', 'supportDays > 14', '14日取得の上乗せを除く'],
  [
    'parentBenefits',
    'dailyAmount(wageDay, 18220',
    'dailyAmount(wageDay, 16540',
    '介護休業の日額を育休と同じ上限にする',
  ],
  ['parentBenefits', 'limited <= 2562', 'limited < 2562', '時短給付の最低限度額と同額を支払う'],
  [
    'parentBenefits',
    '90_000_000 - 9000 * pct',
    '90_000_000 - 8999 * pct',
    '調整した支給率を0.01ポイント上げる',
  ],
  [
    'parentBenefits',
    'excluded: benefit, included: 0',
    'excluded: benefit, included: benefit',
    '給付額を合計所得に足す',
  ],
  [
    'parentBenefits',
    'application(fromDay, 4,',
    'application(fromDay, 3,',
    '育休給付の初回申請を1か月前倒しする',
  ],
  [
    'parentBenefits',
    'application(dayAfter(endDay), 2,',
    'application(dayAfter(endDay), 1,',
    '介護休業給付の申請を1か月短縮する',
  ],
  ['parentBenefits', "md < '12-29'", "md < '12-32'", '年末の行政機関の閉庁を無視する'],
  [
    'parentBenefits',
    '!maternal && calendarDays >= 14',
    '!maternal && calendarDays > 14',
    '同月14日の育休の免除を取りこぼす',
  ],
  [
    'parentBenefits',
    'throughDay > oneMonth',
    'throughDay >= oneMonth',
    '1か月ちょうどで賞与の保険料を免除する',
  ],
  [
    'parentBenefits',
    'monthPremium(fromDay, throughDay, true,',
    'monthPremium(fromDay, dayAfter(throughDay,-1), true,',
    '産休最終日が月末の月を除く',
  ],
  [
    'parentBenefits',
    'lastDay(first(applied), -24)',
    'lastDay(first(applied), -25)',
    '年金特例を25か月遡及させる',
  ],
  ['roadDuties', "route === 'none'", "route !== 'path'", '歩道工事や危険時も右端を必須にする'],
  [
    'roadDuties',
    "position === 'close' && place !== 'on'",
    "position === 'close'",
    '横断歩道でも車の直前直後の禁止を適用する',
  ],
  [
    'roadDuties',
    "direction === 'diagonal'",
    "direction !== 'straight'",
    '標識で認められた斜め横断を禁止する',
  ],
  [
    'roadDuties',
    "strip === 'left' && crowd === 'clear'",
    "strip === 'left'",
    '著しく妨げるときにも自転車の路側帯通行を認める',
  ],
  ['roadDuties', "situation !== 'empty'", "situation === 'marked'", '指定部分のない歩道でも徐行を不要にする'],
  ['roadDuties', "action === 'short'", "action !== 'wide'", '追越しにも第18条第3項を適用する'],
  [
    'roadDuties',
    "state !== 'clear'",
    "state !== 'clear' && state !== 'hidden'",
    '横断者が見えないだけで接近時の速度義務を外す',
  ],
  [
    'roadDuties',
    "state === 'crossing' || state === 'intent'",
    "state === 'crossing'",
    '渡ろうとする歩行者への一時停止を除く',
  ],
  [
    'roadDuties',
    "signal === 'open'",
    "signal !== 'review'",
    '信号等で横断禁止でも停止車の前で第38条第2項を適用する',
  ],
  ['roadDuties', 'distance <= 3000', 'distance < 3000', '横断歩道手前30mちょうどの追抜きを除く'],
  ['roadDuties', "within && action !== 'closed'", 'within', '横断側の信号による追抜きの例外をなくす'],
  [
    'roadDuties',
    "scene === 'crossing'",
    "scene !== 'away'",
    '横断歩道のない交差点で横断開始前も第38条の2に含める',
  ],
  [
    'roadDuties',
    "sign === 'line' || sign === 'none'",
    "sign === 'line'",
    '止まれの指定があっても停止線なしなら不要にする',
  ],
  [
    'roadDuties',
    "'crest', 'downhill', 'blind'",
    "'crest', 'downhill', 'blind', 'priority'",
    '優先道路でも見通しだけで第42条の徐行を課す',
  ],
  [
    'roadDuties',
    "condition !== 'clear' || signal === 'red'",
    "condition === 'alarm' || signal === 'red'",
    '踏切の先の渋滞による進入禁止を無視する',
  ],
  ['roadDuties', "way === 'right'", "way !== 'both'", '一方通行なら常に緊急自動車に右へ寄って譲る'],
  [
    'roadDuties',
    "use === 'courtesy'",
    "use === 'courtesy' || use === 'danger'",
    '危険防止でやむを得ない警音器も禁止する',
  ],
  ['roadDuties', "['crossing', 'rail', 'marked']", "['crossing', 'rail']", '標示の停止禁止部分へ進入させる'],
  ['roadDuties', "bus === 'boarding'", "bus !== 'other'", '路線バスにも通学通園バスの特則を適用する'],
  [
    'roadDuties',
    "road === 'equal' && side === 'left'",
    "side === 'left'",
    '自分が優先道路を走行中でも左方の車を一律に優先する',
  ],
  [
    'travel',
    "lamp === 'blinkRed' && !pedestrian",
    "lamp === 'blinkRed'",
    '歩行者にも赤点滅で一時停止を命じる',
  ],
  [
    'travel',
    " || lamp === 'walkBlink' || lamp === 'amber'",
    " || lamp === 'amber'",
    '人形の青点滅で横断開始を認める',
  ],
  ['travel', "zone === 'local' ? 30", "zone === 'local' ? 60", '生活道路の改正前の上限を使う'],
  [
    'travel',
    "zone === 'motorway' ? 100",
    "zone === 'motorway' || zone === 'twoWay' ? 100",
    '対面通行の本線にも100km/hを適用する',
  ],
  [
    'travel',
    "(driver && beltCase === 'backing')",
    "beltCase === 'backing'",
    '後退なら同乗者も着用義務を免除する',
  ],
  [
    'travel',
    "!stopped && (phoneUse === 'call' || phoneUse === 'screen')",
    "phoneUse === 'call' || phoneUse === 'screen'",
    '完全停止している車にも通話・注視の禁止を適用する',
  ],
  ['travel', "scene === 'lend' ? 2", "scene === 'lend' ? 3", '酒と車両の提供を同じ項にする'],
  ['travel', "sudden && necessity === 'avoidable'", 'sudden', 'やむを得ない急ブレーキも禁止する'],
  [
    'travel',
    "tooMany || mixed || permission === 'no'",
    "mixed || permission === 'no'",
    '並進可の指定があれば3台でも許す',
  ],
  ['resident', 'moved <= cutoff', 'moved < cutoff', '元日に新住所が確定した転居も旧住所で課税する'],
  ['resident', 'incomeYear: fiscal - 1', 'incomeYear: fiscal + 1', '対象所得の年を前年から翌年に変える'],
  ['resident', 'split(annual, 4, 1000', 'split(annual, 4, 100', '普通徴収を百円単位で丸める'],
  ['resident', 'split(annual, 12, 100', 'split(annual, 12, 1000', '給与天引きを千円単位で丸める'],
  ['resident', 'amount - later * (periods - 1)', 'later', '各回の端数を初回に加算せず捨てる'],
  ['resident', 'annual - provisional', 'annual + provisional', '公的年金の仮徴収額を二重に取る'],
  ['resident', 'provisional > annual', 'provisional >= annual', '年税額と仮徴収が同額のときも精算不能にする'],
  [
    'resident',
    'payable > balance',
    'payable >= balance',
    '5月末までの支払額と残額が同額でも一括徴収を義務付ける',
  ],
  ['resident', "if (timing === 'absent')", "if (timing === 'requested')", '申出の有無を反転させる'],
  [
    'familyChange',
    'if (divorce < reform)',
    'if (divorce <= reform)',
    '施行日当日に離婚した場合も法定養育費を除外する',
  ],
  ['familyChange', 'minors * 20_000', 'minors * 80_000', '法定養育費を先取特権の上限と取り違える'],
  ['familyChange', 'Math.min(due, cap)', 'cap', '定期金が上限に届かなくても先取特権を上限まで認める'],
  ['familyChange', 'if (arose < reform)', 'if (arose <= reform)', '先取特権の対象期を施行日の翌日からにする'],
  [
    'familyChange',
    'day < reform ? 2 : 5',
    'day <= reform ? 2 : 5',
    '施行日成立の離婚にも改正前の2年を用いる',
  ],
  [
    'familyChange',
    "if (applicability === 'review') return property.stop(step)",
    "if (applicability === 'standard') return property.stop(step)",
    '財産分与で特別事情の確認を逆にする',
  ],
  [
    'familyChange',
    "if (applicability === 'review') return pension.stop(step)",
    "if (applicability === 'standard') return pension.stop(step)",
    '年金分割で死亡や手続の特例を通常期間で処理する',
  ],
  [
    'familyChange',
    "if (f.act === 'major')",
    "if (f.act === 'major' || f.act === 'urgent')",
    '子の利益のための急迫時も必ず共同での親権行使を求める',
  ],
]
function failures(evaluate: typeof decide) {
  return examples.flatMap((e) => {
    const d = evaluate(e.rule, e.facts)
    const values = Object.entries(e.expected)
      .filter(([k, v]) => d.values[k] !== v)
      .map(([key, expected]) => ({ key, expected, actual: d.values[key] ?? null }))
    if (d.status === e.status && !values.length) return []
    return [{ id: e.id, rule: e.rule, status: { expected: e.status, actual: d.status }, values }]
  })
}
assert.deepEqual(failures(decide), [])
const output = []
const parent = mkdtempSync(join(tmpdir(), 'jp-law-mutations-'))
try {
  for (const [i, [file, before, after, title]] of changes.entries()) {
    const dir = join(parent, 'case' + i)
    mkdirSync(join(dir, 'data'), { recursive: true })
    cpSync('src', join(dir, 'src'), { recursive: true })
    cpSync('data/provisions.json', join(dir, 'data/provisions.json'))
    cpSync('data/family-transition.json', join(dir, 'data/family-transition.json'))
    cpSync('data/wages.json', join(dir, 'data/wages.json'))
    writeFileSync(join(dir, 'package.json'), '{"type":"module"}')
    const ruleFile = join(dir, 'src/rules/' + file + '.ts')
    const source = readFileSync(ruleFile, 'utf8')
    assert.equal(source.split(before).length, 2, 'Expected exactly one target: ' + before)
    writeFileSync(ruleFile, source.replace(before, after))
    const changed = await import(pathToFileURL(join(dir, 'src/registry.ts')).href)
    const differences = failures(changed.decide)
    const caught = differences.map((d) => d.id)
    output.push({ file, title, before, after, caught, differences })
    console.log(i + 1, title, caught.length, caught[0] ?? 'MISSED')
  }
} finally {
  rmSync(parent, { recursive: true, force: true })
}
assert.ok(
  output.every((x) => x.caught.length > 0),
  'Mutation was not caught',
)
const covered = new Set(output.flatMap((m) => m.differences.map((d) => d.rule)))
assert.deepEqual(covered, new Set(rules.map((r) => r.id)), '検出に使われないルールがあります。')
console.log('差を検出したルール', covered.size, '/', rules.length)
const result = JSON.stringify(output, null, 2) + '\n'
if (process.argv.includes('--update')) writeFileSync('checks/mutations.json', result)
else assert.equal(readFileSync('checks/mutations.json', 'utf8'), result)
