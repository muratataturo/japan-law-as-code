// Search forms in addition to names and abbreviations from the official catalog.
// Treat the entire alias as a title. Never turn one of its words into a condition.
export const common = new Map<string, string[]>([
  ['constitution', ['憲法']],
  ['freeWork', ['フリーランス法', 'フリーランス新法']],
  ['partTime', ['パート有期法', 'パートタイム・有期雇用労働法']],
  ['storage', ['車庫法', '自動車保管場所法', '保管場所法']],
  ['storageOrder', ['車庫法施行令', '自動車保管場所法施行令', '保管場所法施行令']],
  ['storageRules', ['車庫法施行規則', '自動車保管場所法施行規則', '保管場所法施行規則']],
  ['carDamage', ['自賠責法']],
  ['carPunishment', ['自動車運転処罰法']],
  ['vehicleSafety', ['車両保安基準']],
  ['roadSign', ['道路標識令']],
  ['childSupport', ['法定養育費の省令', '法定養育費省令']],
  ['privacy', ['個情法']],
  ['condo', ['マンション区分所有法']],
  ['marketOrder', ['金商法施行令']],
  ['medicinesOrder', ['薬機法施行規則', '医薬品医療機器等法施行規則']],
  ['marketTerms', ['金商法定義府令']],
  ['age', ['年齢計算ニ関スル法律']],
  ['sale', ['特商法']],
  ['familycare', ['育介法']],
  ['penal', ['日本刑法']],
  ['drinking', ['未成年者飲酒禁止法', '二十歳未満飲酒禁止法']],
  ['smoking', ['未成年者喫煙禁止法', '二十歳未満喫煙禁止法']],
])

// Names shared by a volume and a second current act in the full catalog.
// Calculating against the smaller full-text subset must not disambiguate them.
// test/read-article.test.ts checks this set against all catalog rows.
export const sharedAliases = new Set([
  '民訴法',
  '成年後見制度等関連四法',
  '情報公開法',
  '保安四法',
  '労働三法',
  '消費者庁関連三法',
])
