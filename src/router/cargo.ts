export const cargoIds = new Set(['loadlength', 'loadwidth', 'loadheight', 'loadmass'])
export type CargoGuide = 'cargo-limits' | 'cargo-place' | 'cargo-ride' | 'cargo-secure'
const object =
  /積載(?:物|方法|の制限|重量|量|可能|する|した|できる|して|の高さ|の幅|の長さ|制限|の重|オーバー)|荷物|荷台|載せ(?:る|た|て)|荷を|載る|積(?:む|んだ|める|んで|みたい|めます|み荷|めない)|積荷|運ぶ(?:もの|物)|運びたい|貨物を|過積載|はみ出(?:す|し|て)|制限外積載|設備外積載|道路交通法施行令(?:第)?(?:22|23)条/
const car =
  /普通車|自動車|乗用車|トラック|トレーラ|車両|車検証|車(?:体|両|に|へ|を|の|で|から|より|幅|長|高|と)|荷台|ルーフキャリア|軽バン|軽トラ|バイク|二輪|原付|原動機付|ミニカー|リヤカー|リアカー|小型特殊|道交法|道路交通法|積載装置/
const special =
  /制限外積載|積載物の(?:大きさ|長さ|幅|横幅|左右|前後|高さ|重量|重さ|はみ出し)|最大積載(?:量|重量)|過積載|荷台乗車|設備外積載|積載制限/
const ignore =
  /荷主の?責任|責任は|処分|通報|免許停止|免停|免許取消|車検費用|車両本体|置き忘れ|忘れ物|後ろの席|後部座席|シートベルト|幅広い|ずれる|予約|トンネル|高架下|建築基準法|道路の幅|幅員|渋滞|前後から駐車|保険料|査定|中古車|賃料|レンタカーの料金|配送費|運賃|送料|貨物利用運送|物流倉庫|トラック運賃|タクシー代|免許の?種類|何免許|免許で|免許は|準中型免許|違反点数|罰金|罰則|反則金|取り?締ま|違反金|点数|料金所|盗難|交通事故|誰の責任|弁償|損害賠償|請求でき|海外|外国|台湾|アメリカ|翻訳|英訳|(?<!原動機付)自転車|キックボード|特定小型|飛行機|航空|機内|手荷物|新幹線|列車|電車|バスの荷物|リフト|フォークリフト|運転免許|バス停|船舶|高速料金|高速代|自動車税|重量税|車庫[にの]|駐車スペース|駐車場[のに]|駐車禁止|車庫証明|排気量|レンタル料|輸送費|宅配便|宅急便|積載(?:量|物|制限)?(?:ではなく|は関係ない|の話じゃない)|特車申請|特殊車両(?:通行|の通行)/
const paperwork =
  /許可(?:申請|を申請|の申請|を受け|を取|をと|が必要|は必要|の手続|の窓口|はどこ|証|先|をもら)|添付|窓口|提出先|申請|必要書類|出発地|分割でき|切断でき|許可が要|どうすれば|どうしたら|手続|赤(?:い布|色の布|い旗|旗|色の灯)/
const long = /長さ|長い|全長|車長|前後|前(?:側|方)に?|後(?:ろ|方)|前に|前へ|後に|後へ|縦に|長尺|突き出/
const wide = /左右|横(?:に|幅|方向|へ)|片側|車幅|幅|左(?:側|に|へ)|右(?:側|に|へ)/
const high = /地上(?:から|高)|何メートルの高さ|高さ|全高|車高|高く|何mの高さ|積み上げ/
const heavy = /重量|重さ|積載量|何(?:キロ|kg|トン)|[0-9](?:kg|キロ|トン|t(?![a-z]))|重い|過積載/i
const secure = /固定|飛散|落下防止|転落防止|積み方|荷崩れ|視界|視野|ハンドル|灯火|ナンバー(?:が|を)|ロープ/
function analyze(raw: string) {
  const checks = new Map<string, string>(),
    guides = new Set<CargoGuide>()
  const s = raw.normalize('NFKC').replace(/\s/g, '')
  for (const q of s.split(/別件|ところで|話は変わ|[;]|(?:また|ついでに)[、,]/)) {
    if (ignore.test(q) || !object.test(q) || (!car.test(q) && !special.test(q))) continue
    if (
      /中央線|センターライン|追い?[越こ]|左側部分の?幅|対向車/.test(q) &&
      !object.test(q.replace(/はみ出(?:す|し|て)/g, ''))
    )
      continue
    const bed =
      /荷台に.{0,11}(?:人|作業員|同僚|子供|子ども|乗客|乗っ|乗る)|荷台乗車|(?:人|作業員|従業員)を.{0,6}荷台|貨物を看守/.test(
        q,
      )
    const outside =
      /設備外積載|積載(?:装置|設備)(?:の?場所以外|以外|の外)|荷台以外|設備(?:のない|されていない|がない)場所/.test(
        q,
      )
    if (bed) guides.add('cargo-ride')
    if (outside) guides.add('cargo-place')
    if (secure.test(q)) guides.add('cargo-secure')
    const ask =
      /何(?:キロ|トン|メートル|センチ|mm|cm|m|kg)|どれ(?:だけ|くらい)|何割|何倍|何%|どこまで|まで積|上限|比較|計算|比べ|[0-9](?:mm|cm|m|メートル|キロ|kg|トン)/i.test(
        q,
      )
    const permit = /制限外積載|制限外許可/.test(q)
    if (permit) guides.add('cargo-limits')
    if ((bed || outside || permit) && !ask) continue
    if (
      /^(?:積載|荷台|車の荷物|トラックの荷物)(?:は)?(?:どうすれば|何ですか|とは|について|[?]|$)/.test(q) &&
      !ask &&
      !bed
    ) {
      guides.add('cargo-limits')
      continue
    }
    const axes = [
      ['loadlength', long],
      ['loadwidth', wide],
      ['loadheight', high],
      ['loadmass', heavy],
    ] as const
    let matched = false
    for (const [id, re] of axes) {
      const hint = re.exec(q)
      if (!hint) continue
      // “何キロ走る” and “何キロまで離れて” are distance questions.
      if (
        id === 'loadmass' &&
        !/積載量|重|kg|トン|過積載/i.test(q) &&
        /(?:キロ|km)(?:まで|で)?(?:走|離|出せ|運転|メートル|の距離)|何キロ(?:の)?速度|時速/.test(q)
      )
        continue
      if (id === 'loadlength' && /前に/.test(hint[0]) && /申請前に|出発前に|運転前に|走行前に/.test(q))
        continue
      checks.set(id, hint[0])
      matched = true
    }
    if (
      (matched && paperwork.test(q)) ||
      (!matched &&
        !bed &&
        !outside &&
        !secure.test(q) &&
        /はみ出|積載制限|積載物の大きさ|積載の制限|分割でき|積載の方法|積載許可|積載して運転/.test(q))
    )
      guides.add('cargo-limits')
  }
  return { checks, guides }
}
export const cargoRequests = (q: string) => analyze(q).checks
export const cargoGuideRequests = (q: string) => analyze(q).guides
