import JapanLaw
open JapanLaw

-- Export an independent stream of finite witnesses to the TypeScript differential checker.
def emit (kind : String) (fields : List Nat) : IO Unit :=
  IO.println (String.intercalate "," (kind :: fields.map toString))

def bit (b : Bool) : Nat := if b then 1 else 0

-- Data file has 47 rows. Region number, first day, last day, then descending effective days.
-- Days are integers counted from 1970-01-01. Unknown or incomplete rows stop the check.
def compareWages (path : String) : IO Unit := do
  for line in (← IO.FS.lines path) do
    let some fields := (line.splitOn " ").mapM String.toNat?
      | throw (IO.userError "Non-numeric rate table")
    let code :: firstDay :: lastDay :: dates := fields
      | throw (IO.userError "Incomplete rate table")
    for day in [firstDay:lastDay+1] do
      let some key := newest day dates
        | throw (IO.userError "Missing rate date")
      emit "wage" [code, day, key]
  for days in [1:367] do
    for minutes in [359, 450, 480] do
      for daily in [0, 3750, 6000] do
        for monthly in [25000, 159999, 160000, 180000] do
          for rate in [950, 1000, 1280] do
            emit "wage-conversion" [daily,monthly,days,minutes,rate,
              bit (fixedAndDaily daily monthly days minutes rate)]
  for hours in [1:745] do
    for scheduled in [9673, 10200] do
      for fixed in [0, 136000, 169915] do
        for variablePay in [100, 50000, 168000] do
          for rate in [950, 1000] do
            emit "wage-commission" [fixed,variablePay,scheduled,hours*60,rate,
              bit (mixedPay fixed variablePay scheduled (hours*60) rate)]

def main (args : List String) : IO Unit := do
  let [path] := args | throw (IO.userError "Expected one input path")
  compareWages path
  for m in [:1441] do
    emit "break" [m, breakMinutes m]
  for n in [:3651] do
    emit "notice" [n, notice n]
  for n in [1:367] do
    for a in [:n+1] do
      emit "attendance" [n, a, bit (attendance n a)]
    for mins in [300, 1799, 1800, 1801] do
      emit "band" [n, mins, annualBand mins n]
  for n in [:21] do
    for used in [:41] do
      emit "designation" [n, used, designate n used]
  for n in [1:121] do
    for count in [1:n+1] do
      emit "conversion" [n, count, bit (convertible n count)]
  for n in [1:366] do
    for asked in [false,true] do
      for doctor in [false,true] do
        emit "postpartum" [n, bit asked, bit doctor, bit (restricted n asked doctor)]
  for p in [1, 2, 99998, 99999, 100000, 100001, 999998, 999999, 1000000, 1000001, 1000000000000] do
    emit "interest" [p, cap p, defaultRate p false, defaultRate p true]
  for n in [1:10001] do
    emit "votes" [n, third n, twoThirds n, majority n]
  for n in [1:501] do
    for v in [twoThirds n - 1, twoThirds n] do
      emit "stock" [n, v, bit (stock n n v true)]
      emit "amendment" [n, v, bit (amendment n v 248 166)]
  for n in [:101] do
    emit "allowance" [n, allowance n]
    for y in [10,20,30] do
      emit "land" [y,n,landTerm y n]
  for y in [:10001] do
    emit "round" [y,rounded y]
  for k in [:50001] do
    emit "tax" [k,income k,generalGift k,specialGift k,estateTax k]
  for k in [50001:1000001:137] do
    emit "estate" [k,estateTax k]
  for k in [99999,100000,100001,199999,200000,200001,299999,300000,300001,599999,600000,600001,1000000000] do
    emit "estate" [k,estateTax k]
  for i in [:367] do
    for days in [8,20] do
      emit "window" [i,days,inclusiveEnd i days]
