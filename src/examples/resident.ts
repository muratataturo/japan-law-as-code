import { residentSources as source } from '../rules/resident.ts'
import {example as e} from './types.ts'

const normal={applicability:'standard'}
const changed={applicability:'review'}
const place={...normal,fiscal:2026}
const prior={cutoff:'2026-01-01',incomeYear:2025,current:0}
const newCity={...prior,current:1}
const exit={...normal,timing:'winter',balance:36000}
const pension={...normal,annual:54000}
const employer={required:1,lump:36000}
const noLump={required:0,lump:0}
const example=(n:number,method:string)=>({...source.bills,note:'新潟市・給与所得者の場合'+n+'。通知済みとする年税額から'+method+'の各回の納付額を照合。給与所得や所得控除の計算は含めない。'})

export const residentExamples=[
 e('resplace','after','1月2日から別の市に居住','table',{...place,moved:'2026-01-02'},'calculated',prior,{...source.move,note:'横浜市の1月2日以降の転出入の説明から、住民票と住まいが一致する例を作成。'}),
 e('resplace','on','元日から新しい住所で登録も一致','edge',{...place,moved:'2026-01-01'},'calculated',newCity),
 e('resplace','prior','年末に転居済み','edge',{...place,moved:'2025-12-31'},'calculated',newCity),
 e('resplace','june','年度途中の6月に転居','ordinary',{...place,moved:'2026-06-01'},'calculated',prior),
 e('resplace','separate','住民票と住所にずれがある','exception',{...changed,fiscal:2026,moved:'2026-04-10'},'review'),
 e('resplace','missing','課税年度が不明','invalid',{...normal,moved:'2026-04-01'},'missing'),
 e('resplace','invalid','2月29日のない年','invalid',{...place,moved:'2026-02-29'},'invalid'),
 e('resbill','first','新潟市・給与所得者①を普通徴収にした場合','official',{...normal,annual:194500},'calculated',{first:50500,later:48000,periods:4,total:194500},example(1,'普通徴収')),
 e('resbill','second','新潟市・給与所得者②を普通徴収にした場合','official',{...normal,annual:119500},'calculated',{first:32500,later:29000,periods:4,total:119500},example(2,'普通徴収')),
 e('resbill','pension','新潟市・年金受給者が普通徴収で納付する場合','official',{...normal,annual:54000},'calculated',{first:15000,later:13000,periods:4,total:54000},{...source.bills,note:'公的年金等を受給している人の計算例の普通徴収欄。年税額54,000円を使用。'}),
 e('resbill','even','4期それぞれちょうど3万円','ordinary',{...normal,annual:120000},'calculated',{first:30000,later:30000,periods:4,total:120000}),
 e('resbill','edge','4期等分して千円単位になる100円手前','edge',{...normal,annual:119900},'calculated',{first:32900,later:29000,periods:4,total:119900}),
 e('resbill','special','納期や条例の扱いが異なる','exception',{...changed,annual:86000},'review'),
 e('resbill','missing','普通徴収の年税額が未確認','invalid',normal,'missing'),
 e('resbill','invalid','年税額を負の値で入力','invalid',{...normal,annual:-100},'invalid'),
 e('respay','first','新潟市・給与所得者①の月割額','official',{...normal,annual:194500},'calculated',{first:16300,later:16200,periods:12,total:194500},example(1,'特別徴収')),
 e('respay','second','新潟市・給与所得者②の月割額','official',{...normal,annual:119500},'calculated',{first:10600,later:9900,periods:12,total:119500},example(2,'特別徴収')),
 e('respay','even','毎月ちょうど1万円','ordinary',{...normal,annual:120000},'calculated',{first:10000,later:10000,periods:12,total:120000}),
 e('respay','edge','月割額が1万円になる100円手前','edge',{...normal,annual:119900},'calculated',{first:11000,later:9900,periods:12,total:119900}),
 e('respay','special','年度途中で特別徴収税額が変更','exception',{...changed,annual:119500},'review'),
 e('respay','missing','月割りしたい税額が不明','invalid',normal,'missing'),
 e('respay','invalid','給与額と通知額を取り違えた疑いのある端数','invalid',{...normal,annual:223456},'invalid'),
 e('respension','ordinary','新潟市・仮徴収後に年金から3回で本徴収','official',{...pension,provisional:24000},'calculated',{first:10000,later:10000,periods:3,total:30000},{...source.bills,note:'公的年金の特別徴収2年目以降。仮徴収8,000円を3回分合算し、10月・12月・翌2月の公表値を確認。'}),
 e('respension','round','端数を10月に加える','edge',{...pension,provisional:24100},'calculated',{first:10100,later:9900,periods:3,total:29900}),
 e('respension','equal','仮徴収額が年税額と同額','edge',{...pension,provisional:54000},'calculated',{first:0,later:0,periods:3,total:0}),
 e('respension','above','仮徴収が年税額を上回った','exception',{...pension,provisional:54100},'review'),
 e('respension','special','年度途中に転出した','exception',{...changed,annual:54000,provisional:24000},'review'),
 e('respension','missing','仮徴収分が未入力','invalid',pension,'missing'),
 e('respension','invalid','仮徴収の額がマイナス','invalid',{...pension,provisional:-1},'invalid'),

 e('resexit','winter','1月の退職で本人からの申出がない','table',{...exit,payable:200000},'calculated',employer,{...source.exit,note:'1〜4月の退職時に本人の申出を必要としない条件から金額を設定。'}),
 e('resexit','request','12月に所定の申出、残額より1円多い','edge',{...exit,timing:'requested',payable:36001},'calculated',employer),
 e('resexit','equal','5月末までの支払額と残額が同額','edge',{...exit,payable:36000},'calculated',noLump),
 e('resexit','below','支払額が残額より1円少ない','edge',{...exit,payable:35999},'calculated',noLump),
 e('resexit','absent','12月退職、本人の申出なし','ordinary',{...normal,timing:'absent'},'unmet',{covers:0}),
 e('resexit','may','退職した月が最終の5月','ordinary',{...normal,timing:'last'},'unmet',{covers:0}),
 e('resexit','move','転職先で継続する','exception',changed,'review'),
 e('resexit','unclear','夏に退職、申出の状況が不明','exception',{...normal,timing:'review'},'review'),
 e('resexit','missing','最終の給与や退職手当等が未入力','invalid',exit,'missing'),
 e('resexit','invalid','残額の入力がマイナス','invalid',{...exit,balance:-100,payable:10000},'invalid')
]
