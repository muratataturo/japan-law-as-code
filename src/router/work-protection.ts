export const workProtectionIds = new Set([
  'wagecut',
  'workpenalty',
  'paydeduct',
  'paycycle',
  'exitproof',
  'dismissproof',
])

const contract =
  /労働契約|雇用契約|働く|職場|社員|派遣|従業員|労働者|雇用主|仕事|会社|就業規則|アルバイト|バイト|パート先|辞め|退職|欠勤|遅刻/
const otherContract =
  /スマホ|携帯|消費者契約|解約|ネット回線|賃貸|キャンセル|業務委託|請負契約|取引先|個人事業|フリーランス|住宅ローン|利用規約|債務不履行/
const tax =
  /納付書|納税通知|税額通知|徴収税額|普通徴収|特別徴収|市民税|町民税|村民税|区民税|都民税|県民税|府民税|道民税|市町村税|地方税|森林環境税|所得控除|所得税|確定申告|住民税|年末調整|源泉徴収|年金|保険料|社保|税金|ふるさと納税|扶養控除/
const terms =
  /あらかじめ|予め|前もって|事前|約束|契約|定額|決め|決ま|定め|[1一]回(?:あたり|につき)|規則|(?:辞め|やめ|退職し|遅刻し|休ん)(?:たら|ると|だら).{0,9}罰金|違約金|賠償(?:金)?額(?:の)?予定|罰金(?:を科|制度|を取|の規定|は)/
const fee = /違約金|罰金|ペナルティ|弁償|損害(?:の)?賠償|賠償(?:金)?額/
const deduction = /天引き?|控除|差し?引|給与から.{0,7}引[かくいき]|給料から.{0,7}引[かくいき]/
const basis =
  /賃金控除協定|(?:労使|書面|控除)(?:の)?協定|法令の根拠|過半数(?:組合|代表)|(?:社宅|寮|親睦会|食事|組合|共済|食堂|給食|積立|制服|旅行|互助会|駐車場|社内販売)(?:費|代|料|金|掛金|会費|の費用)/
const pay = /給与|給料|賃金|月給|お給金|お給料/
const frequency =
  /一定(?:の)?期日|毎月(?:[1一]回|払|第|末|\d{1,2}日)|隔月|[二2](?:か|ヶ|カ|ケ|箇)?月(?:に|毎|ごと|分まとめ)|支払(?:い)?日.{0,8}(?:いつ|決め|決ま|定め|定ま|幅|範囲|曜日)|支払い?(?:の)?回数|(?:月|月に)何回|払う日.{0,6}決め/
const proof =
  /退職(?:時の?|の)?証明(?:書)?|退職(?:事由|理由)(?:を|の)?証明|(?:勤務期間|働いた期間|在職期間|使用期間)(?:だけ|のみ)?(?:を|の)?証明/
const reason =
  /解雇(?:の)?(?:理由(?:の)?|事由(?:の)?)?証明(?:書)?|(?:解雇|クビ)(?:の)?(?:理由|事由).{0,14}(?:文書|書面|証明|書類)|(?:解雇|クビ).{0,16}理由.{0,7}(?:書面|証明)|予告期間中の理由の証明/
const mail =
  /郵送|発送|送料|届かない|メールで|英文|再発行|書式|フォーマット|様式|ひな形|書き方|ハローワークに出す/
const content = /義務|請求でき|載せ|書いて|記載|交付でき|いつまで|必要|含め|項目/

export function workProtectionRequests(question: string) {
  const s = question.normalize('NFKC').replace(/\s/g, '')
  const found = new Map<string, string>()
  function add(id: string, phrase?: string) {
    if (phrase && !found.has(id)) found.set(id, phrase)
  }
  const provisional = s.split(/[。!?;]+/).filter(Boolean)
  for (const [index, q] of provisional.entries()) {
    if (/外国法|国外の会社|海外勤務|地方公務員|国家公務員/.test(q)) continue
    const cut = /減給(?:処分|の制裁|の限度|の上限)?/.exec(q)
    if (
      cut &&
      /制裁|懲戒|減給処分|就業規則|何(?:円|割|%)|いくら|平均賃金|上限|どこまで|限度|合計|最大(?:額)?|減給額|減給.{0,9}金額/.test(
        q,
      ) &&
      (!/欠勤控除|降格|減給同意|ベースダウン|賃金改定/.test(q) || /懲戒|制裁/.test(q))
    )
      add('wagecut', cut[0])
    if (
      (/賠償(?:金)?額(?:の)?予定/.test(q) || (contract.test(q) && terms.test(q))) &&
      (!otherContract.test(q) || /労働契約|雇用契約/.test(q)) &&
      (!deduction.test(q) || /違約金|(?:あらかじめ|事前|就業規則|契約|予定|約束|定額)/.test(q))
    )
      add('workpenalty', q.match(fee)?.[0])
    if (/賃金(?:の)?全額払|賃金控除協定/.test(q))
      add('paydeduct', q.match(/賃金(?:の)?全額払[い原則]*|賃金控除協定/)?.[0])
    else if (
      pay.test(q) &&
      deduction.test(q) &&
      ((basis.test(q) && (!tax.test(q) || /書面|労使協定|法令の根拠/.test(q))) ||
        (!tax.test(s) &&
          !/社内預金|強制貯蓄|強制貯金|欠勤|遅刻|相殺|差押|過払|前借|損害|罰金|ペナルティ|ミス|事故|修理|レジ|弁償|無断欠勤|制裁|減給|不良品|破損|ノルマ|交通費|通勤手当|手取り/.test(
            q,
          ) &&
          /天引|(?:一部|勝手|無断|賃金から).{0,7}(?:差し?引|控除)|(?:控除|差し?引).{0,7}(?:例外|根拠|条件|可能)/.test(
            q,
          )))
    )
      add('paydeduct', q.match(deduction)?.[0])
    if (pay.test(q) && !/(?:休業手当|社会保険料|年金|失業給付|基本手当|住民税|児童手当)(?:の)?支払/.test(q)) {
      const hit =
        q.match(
          /(?:給料|給与)(?:日|の支払日).{0,7}(?:決め|決ま|一定|第|毎月|末日|何回|曜日)|毎月払(?:い)?と一定期日|一定期日払/,
        ) ?? q.match(frequency)
      if (
        hit &&
        (!/支払期限|支払われ|遅れ|振込|祝日|休日|土日|締め日|締日|手取り|年収|年末調整|確定申告|住民税/.test(
          q,
        ) ||
          /一定期日|毎月第|隔月|毎月(?:\d{1,2}日|末).{0,8}(?:契約|決ま|規定|定め|規則)/.test(q))
      )
        add('paycycle', hit[0])
    }
    if (!mail.test(q) || content.test(q)) {
      const exit = q.match(proof)?.[0]
      if (exit && (!/在職証明|離職票|失業手当/.test(q) || /退職(?:時の?|の)?証明/.test(q)))
        add('exitproof', exit)
      const previous = provisional[index - 1] ?? ''
      const continued =
        /解雇|クビ/.test(previous) &&
        !/解雇を撤回|解雇撤回|他の人|別の会社|一方で|外国法|公務員/.test(previous + q) &&
        !/退職(?:の)?理由|欠勤|自己都合|離職票|不採用|理由なく/.test(q)
          ? q.match(
              /^(?:その|また|さらに|会社(?:から|に)|退職(?:日)?(?:までに|前に)|その場合(?:は|も|、)?|予告期間(?:中|内)に)?(?:その)?理由(?:の証明(?:書)?|を.{0,6}(?:書面|証明|文書))/,
            )?.[0]
          : undefined
      const why = q.match(reason)?.[0] ?? continued
      if (why && (continued || !exit || /解雇(?:の)?理由(?:の)?証明書|解雇予告|両方/.test(q)))
        add('dismissproof', why)
    }
  }
  return found
}
