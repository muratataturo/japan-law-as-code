// Recognise a legal question about a workplace. Never use a bare medical
// finding, an individual test value or a diagnosis as a trigger.
export const occupationIds = new Set([
  'examtime',
  'examentry',
  'exampart',
  'examreport',
  'examrecord',
  'restspace',
  'liespace',
  'napspace',
  'standseat',
])
export type OccupationGuide =
  | 'exam-fee'
  | 'exam-pay'
  | 'exam-refuse'
  | 'exam-file'
  | 'room-types'
  | 'room-water'
const exam = /健康診断|健康診査|健診|健檢|健診票|歯科検診|定期検診/
const workplace =
  /会社|企業|職場|従業員|勤務先|勤務時間|社員|雇用|雇い?入|雇主|雇い主|入社|労基|労働|労務|事業者|事業場|事業所|監督署|パート(?!ナ|タイム代)|アルバイト|バイト|有期|契約更新|就職時|雇う時|短時間勤務|常時使用|深夜業|夜勤|特定業務|有害業務|就業|安衛|産業医|配置替|入職/
const personal =
  /がん検診|癌検診|乳児|幼児|児童|妊婦|妊娠|乳幼児|母子|産後健診|産婦|特定健診|特定健康診査|人間ドック|予防接種|運転免許|学校|就学|入学|入園|保育園の|園児|市区町村の|市の健診|市民健診|国保の|国民健康保険の|後期高齢|健康保険組合の|扶養家族|ペット|動物|犬の|猫の|クレジット|確定申告|医療費控除|経費|損金|診断書の値段|採用拒否|採用選考|入社試験/
const clinical =
  /治療|治る|療養費|診断名|検査値|生活習慣|数値|再検査|薬|食事|飲酒|飲食|二次健康診断|二次健診|精密検査|精検|じん肺|塵肺|石綿|アスベスト|じんぱい|ストレスチェック/
const part =
  /パート(?:タイム)?(?!ナー)|アルバイト|バイト|有期|契約社員|短時間(?:労働|勤務)|非常勤|週(?:何|\d+)時間|[34]分の[23]|4分の3/
const obligation =
  /対象|適用|実施|義務|受け(?:られ|させ|なきゃ|ないと|てない|ていない|るべき|る必要|る条件)|必[要須]|やらない|してくれ|会社がしな|ないの|がない|何人から|要件|条件/
const freq =
  /何回|何[ヶかカ箇]?月|何年|半年ごと|何度|頻度|間隔|回数|毎年|年[12一二]回|時期|いつ受|いつ実施|何日ごと|配置替え/
const entry =
  /雇い?入(?:れ|時)|採用時|入社(?:日|前|時|した時)|入職(?:前|時)|入社の際|前職の(?:健康診断|健診)|就職時|雇う時/
const records =
  /健康診断個人票|個人票|所見|意見を?(?:聴|聞)|事後措置|就業措置|意見書|保存|保管|年保[管存]|通知|本人へ|社員へ|本人に|本人.*知ら|結果(?:を|が).{0,5}(?:もらえ|教えて(?:もら|くれ)|知らされ|知らせ|渡し|渡す|伝え)|従業員に.{0,9}(?:知ら|渡|伝え)|異常があった/
const reporting =
  /報告書|報告義務|監督署|労基署|労基に|電子申請|定期健(?:康診断|診)結果報告|報告は(?:何人|免除|不要)|報告.{0,5}(?:要否|期限|必要|人未満|いつまで|何日)|(?:人以上|人未満|人以下|人の事業場).{0,15}報告/
const how =
  /提出(?:の)?(?:仕方|方法)|電子申請|書面で|紙で|e-?gov|届出方法|申請方法|提出先|どこに(?:出す|報告|提出)|報告の方法/i
const area =
  /従業員|勤務先|会社|作業場|工場|職場|介護施設|職員|夜勤|事務所|労働|休憩の設備|建設現場|安衛|持続的立業|立ち仕事|立業|立ちっぱなし|労基|休養室|就業|事業場|作業員|スタッフ|勤務中|勤務時間|オフィス/
const visitor =
  /高速道路|駐車場|道の駅|サービスエリア|空港|図書館|ホテル|旅館|公園|病院の患者|患者用|来客|利用者向け|お客様|鉄道|新幹線|キャンプ|公衆浴場|温泉|車中泊|駅の|授乳室|イベント|体育館|散歩|貸し会議室|高校|小学校|学校の|大学の/
const sit = /立ち仕事|立ちっぱなし|立ち作業|立業|立ったままの仕事/
const chair = /椅子|イス|いす|座れ|座る|腰掛/
const room =
  /休[憩け](?:い)?(?:用)?(?:の)?(?:室|所|場所|場|設備|スペース|施設)|休める場所|休む場所|休憩の?できる(?:部屋|場所|所)|ひと休みする場所/
const bed =
  /休養(?:室|所|設備)|横にな(?:れる|って休(?:める|む)?|れるための|るための)(?:場所|部屋|スペース|設備|ところ)|が床できる/
const sleep =
  /仮眠室|仮眠(?:用)?の?(?:設備|場所|スペース|寝具|部屋)|仮眠(?:できる|する)(?:所|部屋|場所)|睡眠(?:又は仮眠)?の?(?:場所|設備)|仮眠.{0,8}(?:男女別|寝具)/
const timeOnly =
  /仮眠.{0,12}(?:労働時間|残業|手当|時給|賃金)|休憩.{0,12}(?:賃金|残業|時給|労働時間)|仮眠.{0,16}給料|仮眠後|電話当番|当直明け/
function analyze(raw: string) {
  const checks = new Map<string, string>(),
    guides = new Set<OccupationGuide>()
  const text = raw.normalize('NFKC').replace(/[^\S\n]/g, '')
  if (
    /^(?:(?:職場|勤務先|会社|工場)(?:での|の|で|に)?)?(?:休む場所|休める場所|休憩の場所|休憩場所|休むための設備|休憩施設|休憩と休養)(?:の設置|がない|を設ける|について|は必要|の決まり|の義務)?(?:は義務|ですか)?[。?]*$/.test(
      text,
    )
  )
    return { checks, guides }
  // Carry a declarative job description into the very next question.
  // Do not cross a question mark or borrow a different person's job.
  const sections = text.split(/(?<=[。!?\n;])/)
  for (const [i, section] of sections.entries()) {
    const pre = sections[i - 1] ?? ''
    const context =
      exam.test(section) &&
      pre.endsWith('。') &&
      part.test(pre) &&
      pre.length <= 64 &&
      !exam.test(pre) &&
      !/配偶者|家族|別の|妻|夫|子供|息子|娘|父|母|他社|転職|友人|社長|以前|前職|辞め|退職/.test(pre + section)
        ? pre.slice(0, -1) + '、'
        : ''
    // A follow-up about the same examination can omit its noun. Only
    // carry the subject, not its facts or another person's test result.
    const continuation =
      exam.test(pre) &&
      (workplace.test(pre) || /定期健|特定業務/.test(pre)) &&
      !personal.test(pre) &&
      !clinical.test(pre) &&
      /^(?:あと|また|それと|また、)?(?:その|この|受診の|健診|検査|本人への|本人に)?(?:健診結果|結果|通知|医師の意見|報告|保存|受診時間|費用)/.test(
        section,
      ) &&
      !/入試|試験|採用|税|支払|人事|評価|決算|年収|別の/.test(section)
    const q =
      (continuation ? (exam.test(section) ? '職場の' : '職場の健診の') : context) +
      section.replace(/[。!?\n;]+$/, '')
    if (!q) continue
    if (
      exam.test(q) &&
      !personal.test(q) &&
      (!clinical.test(q) ||
        (entry.test(q) &&
          /診断書|書面|前の健診|前職の結果/.test(q) &&
          /再検査/.test(q) &&
          !/費用|自費|お金|負担|精密/.test(q) &&
          !clinical.test(q.replaceAll('再検査', '')))) &&
      (workplace.test(q) ||
        /定期健康診断|雇入|健康診断個人票|自発的健康診断|定期健診|健康診断結果報告|特殊健康診断|一般健康診断|健診の対象者|有所見者|意見聴取/.test(
          q,
        ))
    ) {
      const cost = /費用|負担|自費|自腹|料金|お金|自己負担|誰が払う/.test(q)
      const pay = /受診時間|健診中|賃金|給料|時給|労働時間(?:に|と|か|ですか)|勤務時間扱い|有給扱い/.test(q)
      const refuse =
        /拒[否めむ]|断れる|断る|行かない|受けたくない|受けなくて|受けないと(?:処分|だめ|ダメ)|指定(?:外|以外|の病院以外|した健診機関以外)|別の(?:医師|病院)|他の病院|他院/.test(
          q,
        )
      if (cost) guides.add('exam-fee')
      if (pay) guides.add('exam-pay')
      if (refuse) guides.add('exam-refuse')
      const file = reporting.test(q)
      if (file && how.test(q)) guides.add('exam-file')
      if (file && (!how.test(q) || /必要|義務|何人|期限|いつまで|要否/.test(q)))
        checks.set('examreport', reporting.exec(q)?.[0] ?? '健診結果の報告')
      const history =
        records.test(q) && !/保険証|マイナ|証明書を提出|通知書の発行|本人に(?:費用|払|負担)/.test(q)
      if (history) checks.set('examrecord', records.exec(q)?.[0] ?? '健康診断の結果')
      const limited = cost || pay || refuse || file || history
      const first = entry.test(q)
      const target = part.test(q) && (!limited || /対象|受けられる|受けさせ|受診できる|週何/.test(q))
      if (target) checks.set('exampart', part.exec(q)?.[0] ?? '短時間・有期雇用の健診')
      if (
        first &&
        (!limited || /省略|免除|前職の|使え/.test(q)) &&
        (!target || /省略|書面|代用|健診結果|診断書/.test(q))
      )
        checks.set('examentry', entry.exec(q)?.[0] ?? '雇入れ時健診')
      if (
        !/特殊健診|特殊健康診断|派遣元|派遣先|罰則|解雇|内定取消|採用拒否|採用しな|個人情報|プライバシー|給与天引|漏洩|漏えい|持病|検査項目|再検査|検診車/.test(
          q,
        ) &&
        ((!limited &&
          !target &&
          !first &&
          (obligation.test(q) ||
            freq.test(q) ||
            /定期健(?:康診断|診)|夜勤|深夜業|特定業務|歯科健診/.test(q))) ||
          (freq.test(q) &&
            (!limited || /実施時期|何回|いつ受|間隔|頻度|毎年|受ける時期/.test(q)) &&
            (!first || /定期|何回|頻度|間隔/.test(q))) ||
          (first && /と定期|定期(?:健診|健康診断)と/.test(q)))
      )
        checks.set(
          'examtime',
          /定期健(?:康診断|診)|健診の間隔|健診の頻度|実施時期|健康診断|歯科健診|健診/.exec(q)?.[0] ??
            '職場の健康診断',
        )
    }
    if (
      visitor.test(q) ||
      /広さ|面積|平方|何畳|大きさ|天井高|収容人数|定員|何平米|何㎡|広く|狭い|何人まで|何人入|内装|冷蔵庫|エアコン|空調|温度|パワハラ|セクハラ|嫌がらせ/.test(
        q,
      ) ||
      /予約|貸し出し|何階|どこにあります|営業時間|喫煙|落とし物|防犯カメラ|盗撮|飲酒|感染対策|立入禁止|掃除|清掃|混雑/.test(
        q,
      )
    )
      continue
    if (!(area.test(q) || /義務|必[要須]|基準|男女別|設置|法律|設ける|何人|違法|用意|ルール/.test(q)))
      continue
    if (/多量の発汗|多量の汗|大量の汗|多量に汗|大量に汗/.test(q) && /塩|飲料水/.test(q) && area.test(q))
      guides.add('room-water')
    if (sit.test(q) && chair.test(q)) checks.set('standseat', sit.exec(q)?.[0] ?? '立ち仕事のいす')
    if (room.test(q) && bed.test(q) && /違い|ちがい|区別|同じ|どう違/.test(q)) guides.add('room-types')
    else if (!timeOnly.test(q) || /置く|設置|義務|必要|用意|設け/.test(q)) {
      if (sleep.test(q)) checks.set('napspace', sleep.exec(q)?.[0] ?? '睡眠・仮眠の設備')
      if (bed.test(q)) checks.set('liespace', bed.exec(q)?.[0] ?? '横になれる休養室')
      if (
        room.test(q) &&
        (!bed.test(q) ||
          /休憩(?:室|所|設備|場所|の設備|スペース).{0,6}(と|や|も|・|、)|休養(?:室|所).{0,7}(と|や|も|・|、)休憩(?:室|所|設備|場所|の設備|スペース)/.test(
            q,
          )) &&
        !/仮眠を取れる休憩室/.test(q)
      )
        checks.set('restspace', room.exec(q)?.[0] ?? '休憩の設備')
    }
  }
  return { checks, guides }
}
export const occupationRequests = (q: string) => analyze(q).checks
export const occupationGuides = (q: string) => analyze(q).guides
