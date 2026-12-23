// An employer's omission, the office's registration and the individual's
// eligibility are separate questions. Keep the entity a user actually named.
const job = /雇用保険|雇保/
const company =
  /厚生年金(?:保険)?|(?<!国民)健康保険(?!証)|(?:勤務先|会社|職場|事業主)(?:の|が|は|で|に)?健保|協会けんぽ|社会保険|社保/
const unknown = /保険(?!証|会社|者|金)|保険料/
const work =
  /勤務先|職場|事業主|雇い主|雇用主|雇主|勤め先|就職先|勤務中|勤務して|会社|バイト先|給与明細|給料|天引き/
const personal =
  /加入(?:手続[き]?)?(?:(?:を|に|が)?(?:(?:してくれ|させてくれ|させてもらえ|させて貰え|してもらえ)(?:な|ま[せ])|していな|してな|になっていな|になってな|させてもらっていな|してもらっていな)|(?:を|が)?(?:拒否|断られ|拒まれ|させない))|未(?:加入|届[け出]?|手続)|資格取得届.{0,14}(?:未|ない|提出され|出してくれ|出してい|出し忘れ|届いてい)|入れ(?:てくれ|てもらえ|て貰え|てい)(?:な|ません)|入れてもらって(?:い)?な|加入させて(?:くれず|くれん)|加入させ(?:てもらえず|ず)|入って(?:い)?ないと言われ|抜けて(?:い)?る|加入漏れ|加入手続き?の漏れ|届出漏れ|届出(?:の)?忘れ/
const lookup =
  /加入(?:手続き?)?(?:が|を|の|は|の有無を?|の確認|状況を?|期間を?|記録を?)?(?:済んで(?:いる|る)?か|されて(?:い)?(?:るか|な)|できて(?:い)?(?:るか|な)|して(?:い)?るか|したか|有無|どうか|確認|調べ|照会|確かめ|間違|違う|見つからな|知りたい)|入って(?:い)?るか|入れてくれたか|適用(?:されて)?(?:い)?るか|被保険者資格(?:の)?確認請求|資格取得届出確認照会|加入記録|被保険者証.{0,8}(?:くれ(?:な|ません)|渡され(?:な|ません)|もらえ(?:な|ません))|保険料.{0,11}(?:引かれ|天引き).{0,10}(?:記録|のに)/
const wrong = /取得日|喪失日|被保険者記録|資格の記録|資格取得届|記録/
const absent =
  /出てこな|表示されな|事実と違|実際と違|誤り|未反映|反映され|間違|違って|誤っ|ずれて|抜け|がない|空白|載っていな/
const office =
  /適用事業所(?:か|の?一覧|を調べ|情報|検索|ですか|を確認)|(?:厚生年金|健保|健康保険|社保|社会保険)の?事業所(?:名|の)?(?:検索|一覧)|(?:会社|勤務先|勤め先|就職先|事業所)(?:自体|そのもの)?(?:は|が|の)?(?:健康保険・?)?(?:厚生年金|社会保険|社保)(?:の|に)?(?:入って|加入して)(?:い)?るか|会社(?:の|自体の)(?:社会保険|厚生年金|健康保険)?(?:への?|の)?加入状況|事業所の適用状況/
const unsuitable =
  /私学共済|公務員|国民年金だけ|法人向け営業|滞納処分|任意継続|健康保険証の再発行|マイナ保険証|証明書の取り方|資格確認書|退職後の国保|海外の会社|外国法|海外勤務|被扶養者|扶養に入|家族の扶養|加入しなくて(?:も)?いい|加入したくない|国保に入|加入させてもらえた|未加入(?:では|じゃ)な|未加入の心配は|加入漏れ(?:では|じゃ|が|は)な|加入漏れはありませ|未加入者への営業|(?:加入記録|記録の照会|加入の有無|加入状況|加入履歴)(?:ではなく|ではな|でなく|じゃな|よりも|以外)|間違い(?:は|が)?(?:な|ありません)|(?:誤り|空白)(?:は|が)(?:な|ありません)|犬の保険|猫の保険|加入していないと仮定/
const unrelated =
  /個人年金|火災|損害保険|任意保険|団体保険|会社の車|傷害保険|旅行保険|就業不能保険|学資保険|車両保険|地震保険|賃貸保険|賠償保険|運送保険|生命保険|自動車保険|共済|貸付|労災|医療保険|介護保険|国民年金|国民健康保険|国保|自賠責|入院|自転車|ペット|保険者番号|健康保険証|資格確認書/
const problem = (q: string) => personal.test(q) || lookup.test(q) || (wrong.test(q) && absent.test(q))
export function recordTaxQuestion(q: string) {
  return (
    /税金|住民税|所得税|年収|給与所得|手取り/.test(q) &&
    /影響|保険料控除|社会保険料の控除|所得控除|税金.{0,4}(?:増え|減る|変わる)/.test(q) &&
    !/自動車保険|生命保険|医療保険|損害保険|火災保険|介護保険料|地震保険|個人年金|法人税|社会保険料(?:控除)?(?:は|が|:)?[0-9一二三四五六七八九十百千万億]/.test(
      q,
    )
  )
}
export function unclearEnrollment(q: string) {
  return (
    !company.test(q) &&
    !job.test(q) &&
    unknown.test(q) &&
    !unrelated.test(q) &&
    work.test(q) &&
    problem(q) &&
    !unsuitable.test(q) &&
    (!/給与所得|住民税|所得税|年収|税金|手取り/.test(q) || recordTaxQuestion(q)) &&
    !/保険会社|保険の営業|保険の勧誘/.test(q)
  )
}
export type EnrollmentGuide = 'employee-record' | 'office-record' | 'job-record'
export const recordSubjects = {
  employee: '勤務先の健康保険・厚生年金の加入記録',
  job: '雇用保険の加入記録',
  office: '会社自体の適用事業所検索',
} as const
// A missing past record is a distinct request even without a named employer.
// Use the same corrections, exclusions and eligibility checks as longer enquiries.
const pastJob = (q: string) =>
  /(?:雇用保険|雇保)(?:を|に|の|が|は|も)?(?:加入(?:していた|した|の)?(?:記録|履歴)|加入漏れ|未加入|入って(?:い)?なかった|入れて(?:くれて)?(?:いなかった|もらえなかった)|加入(?:して|できて)(?:い)?なかった|加入させて(?:もらえなかった|くれていなかった)|届出?漏れ|手続き?漏れ|加入し忘れ)/.test(
    q,
  ) &&
  !/仮定|未加入(?:で|だ|の)?(?:も|が|けど).{0,12}(?:入れる|適用|対象|条件)|失業給付|失業手当|封筒|書類の中|記録は不要|未加入でも|加入記録の保存|入っていなかったわけでは|ではありません|以外の|ないわけではな/.test(
    q,
  )
export function enrollmentGuides(text: string) {
  const out = new Map<EnrollmentGuide, number>()
  const s = text.normalize('NFKC').replace(/\s/g, '')
  const add = (id: EnrollmentGuide, n: number) => {
    if (!out.has(id)) out.set(id, n)
  }
  for (const q of s.split(/別件|それとは別|ところで|別の質問|話は変わ|[;]/)) {
    if (!q || unsuitable.test(q)) continue
    const j = job.exec(q),
      c = company.exec(q),
      o = office.exec(q)
    const self =
      /(?:自分の|本人の|私の|個人の|私自身(?:の|も)?|私も)(?:勤務先の)?(?:厚生年金|健康保険|社保|社会保険|加入(?:手続|記録|期間)|資格取得|被保険者)/.exec(
        q,
      )
    if (
      o &&
      !/雇用保険の適用事業所|労災保険の適用事業所|適用事業所(?:になる|に当た|の定義|の条件|の要件)|(?:国保|国民健康保険|介護保険|労働保険|雇用保険).{0,6}適用事業所/.test(
        q,
      )
    )
      add('office-record', s.indexOf(q) + o.index)
    if (j && pastJob(q)) add('job-record', s.indexOf(q) + j.index)
    if (!problem(q)) continue
    if (
      !work.test(q) &&
      !wrong.test(q) &&
      !/確認|照会|記録|手続|証|入れ(?:てくれ|てもらえ)|加入させ|未届|届け?出|加入漏れ|調べ|確かめ|知りたい|加入して(?:い)?るか|加入(?:手続)?され|入って(?:い)?るか/.test(
        q,
      )
    )
      continue
    if (/雇用保険(?:ではな|じゃな|以外|でなく)/.test(q) && !c) continue
    if (
      j &&
      !/雇用保険(?:ではな|じゃな|以外|でなく)|雇用保険.{0,10}入っていない場合の(?:失業|育休)|雇用保険の加入(?:期間|条件|資格).{0,7}(?:何か月|計算|何年)/.test(
        q,
      )
    )
      add('job-record', s.indexOf(q) + j.index)
    if (
      c &&
      (!o || !!self) &&
      !/(?:厚生年金|健康保険|社会保険|社保)(?:ではな|じゃな|以外|でなく)|未加入期間の国民年金|未加入の?月数|加入したいのですが|納付書|保険証の使い方/.test(
        q,
      ) &&
      (work.test(q) ||
        /加入(?:記録|させ|して(?:い)?るか|状況.{0,4}(?:確認|調べ|照会)|手続き?.{0,5}(?:確認|未|されて))|被保険者資格(?:の)?確認請求|未届|未手続|資格取得届|加入漏れ|保険料が引|入って(?:い)?るか|入れ(?:てくれ|てもらえ)|入れて(?:くれ|もらえ)ない/.test(
          q,
        ) ||
        (wrong.test(q) && absent.test(q)))
    )
      add('employee-record', s.indexOf(q) + (o && self ? self.index : c.index))
  }
  return new Set([...out].sort((a, b) => a[1] - b[1]).map(([k]) => k))
}
// A request to inspect a filing does not by itself request an eligibility
// decision. Keep explicit questions about age, hours and benefits.
export function requestedCoverage(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  const records = enrollmentGuides(s)
  const requested = new Map<string, string>()
  const explicitJob =
    /雇用保険.{0,16}(?:加入(?:できる|の|する)?(?:要件|条件|対象|資格|義務)|何時間|対象になる|何日働|入れる条件)|加入(?:の|する)?(?:要件|条件|義務|基準).{0,14}雇用保険/.test(
      s,
    )
  const refusedJob =
    work.test(s) &&
    personal.test(s) &&
    /どうしたら|どうすれば|どうすべき|どうしたもの|どうすんの|これは違法|義務では|対応したい|どう動けば/.test(
      s,
    ) &&
    !/失業|育児|給付|照会|履歴|記録|いつまで|ハローワーク|届出|調べ|確認先/.test(s)
  if (records.has('job-record') && (explicitJob || refusedJob)) requested.set('jobcover', '雇用保険')
  if (
    records.has('employee-record') &&
    /厚生年金(?:保険)?.{0,15}(?:加入(?:の|する)?年齢|何歳まで(?:入|加)|(?:に|へ)入る年齢|対象年齢)|何歳まで.{0,7}厚生年金に(?:加入|入)/.test(
      s,
    )
  )
    requested.set('kosei', '厚生年金')
  return requested
}

export function enrollmentStops(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  const records = enrollmentGuides(s)
  const stop = new Set<string>()
  if (!records.size) return stop
  const asksEligibility =
    /加入(?:の|する)?(?:要件|条件|義務|基準|年齢|資格|対象)|適用(?:の)?(?:基準|条件|要件)|何時間(?:で|から|なら|以上)|加入できる条件|入れる条件|加入対象|加入が必要|加入しないといけな|入る必要|強制加入/.test(
      s,
    )
  if (
    !asksEligibility &&
    !/何歳(?:まで|から|なら|で)|対象年齢/.test(s) &&
    !/(?:厚生年金|社保|社会保険|雇用保険)(?:に|は|も)?(?:入れる|加入できる)(?:か|の|でしょうか|条件)/.test(s)
  ) {
    if (records.has('employee-record') || records.has('office-record')) stop.add('kosei')
    if (records.has('job-record')) stop.add('jobcover')
  }
  if (records.has('job-record') && !/失業|基本手当|受給資格|給付|受給日数|もらえる|受け取れ/.test(s))
    stop.add('jobqual')
  for (const id of requestedCoverage(s).keys()) stop.delete(id)
  return stop
}
