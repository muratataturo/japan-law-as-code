// e-Gov の Article.Num。枝番は "_"、条のない本則は "body"。
// 収録は条単位。実際の適用範囲は各ルールの参照項と前提で限定する。
export const asOf = '2026-12-17'
export const selection = {
  constitution: ['321CONSTITUTION', '56 59 96'],
  civil: ['129AC0000000089', '4 5 6 21 138 139 140 141 142 143 731 887 889 890 900 901 939'],
  age: ['135AC1000000050', 'body'],
  labor: ['322AC0000000049', '19 20 21 32 34 39 41 41_2 65'],
  workrules: ['322M40000100023', '24_3'],
  contract: ['419AC0000000128', '18'],
  holiday: ['323AC1000000178', '2 3'],
  foundation: ['341CO0000000376', 'body'],
  election: ['325AC1000000100', '9 10 11'],
  interest: ['329AC0000000100', '1 2 3 4 5 6 7 8 9'],
  consumer: ['412AC0000000061', '9 11'],
  lease: ['403AC0000000090', '3 4 9 22 23 25 29 38 40'],
  sale: ['351AC0000000057', '9 15_3 24 26 40 48 58 58_14'],
  income: ['340AC0000000033', '89'],
  estate: ['325AC0000000073', '15 16 21_5 21_7'],
  tax: ['337AC0000000066', '118 119'],
  special: ['332AC0000000026', '70_2_4 70_2_5'],
  registry: ['322AC0000000224', '43 49 86'],
  company: ['417AC0000000086', '309'],
  appeals: ['426AC0000000068', '18'],
  admin: ['337AC0000000139', '7 14'],
  procedure: ['408AC0000000109', '95'],
} as const satisfies Record<string, readonly [lawId: string, articles: string]>
