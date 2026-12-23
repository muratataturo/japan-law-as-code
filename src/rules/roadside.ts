import { choice, conditionalRule, integer, invalid, review, result, rule, scope } from '../engine.ts'
import { districtChoices, areaFor } from './garage-districts.ts'
import { gate } from './applicability.ts'

export const roadsideSources = {
  hyogo: {
    title: '兵庫県警　駐車できない場所と保管場所法11条',
    url: 'https://www.police.pref.hyogo.lg.jp/online/data/setsumei3.pdf',
  },
  city: {
    title: '姫路市　道路上の迷惑駐車と長時間駐車',
    url: 'https://www.city.himeji.lg.jp/sangyo/0000022848.html',
  },
  niigata: {
    title: '新潟県警　登録車と軽自動車の適用区域',
    url: 'https://www.pref.niigata.lg.jp/site/kenkei/tetuzuki-syako-syako-top.html',
  },
  kita: {
    title: '北海道警　2000年6月1日の区域と軽自動車の届出',
    url: 'https://www.police.pref.hokkaido.lg.jp/guide/jidousya/jidousya.html',
  },
  kng: {
    title: '神奈川県警　合併前の市域と届出地域',
    url: 'https://www.police.pref.kanagawa.jp/tetsuzuki/kotsukankei/mesf1084.html',
  },
}
const s = roadsideSources
const area = '道路交通'
const base = 'storage.root_body.2',
  street = 'storage.root_body.3',
  order = 'storageOrder.root_body.2',
  orderStreet = 'storageOrder.root_body.3'
const substitute = 'storage.11.1',
  duration = 'storage.11.2',
  exemption = 'storage.11.3',
  duty = 'storageOrder.4.1',
  other = 'storageOrder.4.2'
const statute = 'storage.2.1'
const unknown =
  '2000年6月1日時点でどの市町村の区域だったかを都道府県警に確認してください。現在の地名や、検索結果がないことだけでは判断できません。'
export const districtLabel = '2000年6月1日時点の区域'
const garagearea = rule({
  id: 'garagearea',
  area,
  name: '車庫証明・軽の届出と路上保管の適用地域',
  question: '車庫証明と軽の届出の適用地域はどう違いますか？',
  primary: order,
  reading: [s.niigata, s.kita, s.kng],
  scope:
    '適用地域だけを確認します。手続では使用の本拠、路上での行為ではその場所を、それぞれ当時の区域で選択します。現在の住所からの自動変換、手続や違反の最終判断は行いません。',
  fields: {
    district: choice(
      districtLabel,
      districtChoices,
      '当時の市・町・村・特別区を確認します。合併で同じ市になった地域でも違いがあります。住所は入力しないでください。',
    ),
  },
  inputRefs: () => [base, order, street, orderStreet],
  run({ district }, step) {
    step(
      '区域の時点',
      '政令の基準は2000年6月1日です。使用の本拠と路上の行為地は別々に確かめます。',
      base,
      order,
      street,
      orderStreet,
    )
    const zone = areaFor(district)
    if (!zone) return review(unknown)
    step(
      '使用の本拠',
      zone.basis + '。登録車は特別区、市、町と別表第一の村。軽自動車は特別区と別表第二の市です。',
      base,
      order,
    )
    step(
      '行為をした場所',
      '路上保管・長時間駐車の地域は車の区分にかかわらず登録車の証明と同じ区域です。',
      street,
      orderStreet,
      order,
    )
    return result(
      'calculated',
      zone.light
        ? '登録車と軽の両方が対象の地域です'
        : zone.registered
          ? '登録車の証明だけが対象の地域です'
          : '登録車の証明と軽の届出は対象地域外です',
      zone.basis +
        '。手続は使用の本拠で確認します。この場所での路上保管・長時間駐車は保管場所法11条の適用地域' +
        (zone.road ? '内' : '外') +
        'です。道路交通法の規制は別に確認してください。',
      { registeredZone: Number(zone.registered), lightZone: Number(zone.light), roadZone: Number(zone.road) },
    )
  },
})
const confirm = (title: string) => choice(title, { yes: 'はい', no: 'いいえ', unknown: '確認できない' })
const supported = gate(
  '自動車に当たるか、道路上における行為かを確認してください。私有地でも一般の交通に使われる場所があります。',
  statute,
  substitute,
  duration,
)
const checkZone = '実際に駐車した場所が11条の適用地域かを確認してください。車の使用の本拠では決まりません。'
const exceptions = '特別な用務や政令の例外は、必要性、届出や期間などの条件を管轄の警察署に確認してください。'
const noFacts =
  '道路上の場所を車庫代わりに使うか、同一場所での連続した駐車時間がどれだけかを確認してください。'
const separate = '駐停車禁止の場所、駐車方法、標識や時間制限など道路交通法の規制は別です。'
const stopRefs = [substitute, duration, street, orderStreet] as const
const roadtime = conditionalRule({
  id: 'roadtime',
  name: '道路を車庫にする行為と長時間駐車',
  area,
  question: '路上の同じ場所に駐車し続けると、何時間から長時間駐車に当たりますか？',
  primary: duration,
  reading: [s.hyogo, s.city],
  scope:
    '保管場所法11条の禁止に当たるかを、適用地域内の一般の自動車で確認します。同一の場所での連続した1回が対象です。違反の認定、反則金や罰則、標識による駐車の可否は扱いません。',
  fields: {
    applicability: scope('車と場所', '道路上の自動車（普通車・軽四輪など）', '二輪・道路か不明・その他'),
    zone: choice(
      '駐車場所は11条の適用地域内か',
      { inside: '適用地域内', outside: '適用地域外', unknown: '地域を未確認' },
      '行為の場所が2000年6月1日当時の特別区、市、町または政令別表第一の村かを確認します。軽自動車の届出地域とは異なります。',
    ),
    exception: choice(
      '特別の用務などの例外',
      { none: '例外なし', review: '該当する可能性がある・不明' },
      '災害対応などの特別な用務や、災害で車庫が使えなくなり警察署長に届け出た場合などを確認します。',
    ),
    substitute: confirm('道路上を自動車の保管場所として使うか'),
    minutes: integer(
      '同じ場所で連続して駐車する時間',
      '分',
      0,
      525600,
      '移動を挟んだ時間、別々の日の駐車時間は足しません。',
    ),
    night: integer(
      'そのうち一晩に連続する夜間の駐車時間',
      '分',
      0,
      1440,
      '現地の日没から次の日出までの間に連続して駐車する分だけを数えます。夜をまたぐ全時間とは区別してください。',
    ),
  },
  inactive: (f) =>
    f.zone === 'outside' || f.applicability === 'review'
      ? ['exception', 'substitute', 'minutes', 'night']
      : f.substitute === 'yes'
        ? ['minutes', 'night']
        : f.minutes !== undefined && (f.minutes < 480 || f.minutes >= 720)
          ? ['night']
          : [],
  inputRefs: () => [...stopRefs],
  incompleteReview: (f) =>
    supported.hold(f) ??
    (f.zone === 'unknown'
      ? { reason: '道路の区域が不明です。', detail: checkZone, refs: [street, orderStreet, order] }
      : f.zone === 'inside' && f.exception === 'review'
        ? { reason: '特別の用務等を個別に確認します。', detail: exceptions, refs: [exemption, duty, other] }
        : f.zone === 'inside' && f.substitute === 'unknown'
          ? { reason: '道路上を車庫にするかが未確認です。', detail: noFacts, refs: [substitute, duration] }
          : undefined),
  run(f, step) {
    if (f.applicability === 'review') return supported.stop(step)
    if (f.minutes !== undefined && f.night !== undefined && f.night > f.minutes)
      return invalid('夜間の連続時間が駐車全体の時間を超えています。', 'night', 'minutes')
    step('行為地', '11条の適用は駐車した場所で確認します。', street, orderStreet, order)
    if (!f.zone || f.zone === 'unknown') return review(checkZone)
    if (f.zone === 'outside')
      return result('unmet', 'この場所は保管場所法11条の適用地域外です', separate, { applies: 0 })
    step(
      '例外の有無',
      f.exception === 'none' ? '政令の例外には該当しないものとして確認します。' : exceptions,
      exemption,
      duty,
      other,
    )
    if (f.exception !== 'none') return review(exceptions)
    step(
      '道路を車庫にする行為',
      '道路上を自動車の保管場所にすることは、長時間駐車の時間に達しなくても禁止されます。',
      substitute,
    )
    if (f.substitute === 'yes')
      return result(
        'met',
        '道路を車庫代わりにする行為は禁止です',
        '12時間・夜間8時間の基準に達する必要はありません。' + separate,
        { applies: 1, storage: 1 },
      )
    if (f.substitute !== 'no' || f.minutes === undefined) return review(noFacts)
    const long = f.minutes >= 720
    const checkNight = f.minutes >= 480 && !long
    if (checkNight && f.night === undefined) return review(noFacts)
    const afterDark = checkNight && f.night !== undefined && f.night >= 480
    step('連続時間', f.minutes + '分。道路上の同一場所で連続12時間（720分）以上なら該当します。', duration)
    if (checkNight)
      step(
        '日没から日出まで',
        '夜間に連続して' + f.night + '分。8時間（480分）以上なら該当します。',
        duration,
      )
    const banned = long || afterDark
    return result(
      banned ? 'met' : 'unmet',
      long
        ? '連続12時間以上の長時間駐車に該当します'
        : afterDark
          ? '夜間に連続8時間以上の長時間駐車に該当します'
          : 'この条件では11条の禁止に該当しません',
      (banned
        ? 'この時間まで駐車できるという意味ではありません。'
        : '短時間でも駐車できない場所があります。') + separate,
      {
        applies: 1,
        storage: 0,
        long: Number(long),
        ...(checkNight ? { afterDark: Number(afterDark) } : {}),
        prohibited: Number(banned),
      },
    )
  },
})
export const roadsideRules = [garagearea, roadtime]
