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

-- Independent proleptic Gregorian arithmetic. Month indices are year * 12 + (month - 1).
-- Count leap days before March, then March-based months of alternating length.
-- Offsets are measured from 1970-01-01. Only dates after that epoch occur below.
def firstOfMonth (index : Nat) : Nat :=
  let yr := (index - 2) / 12
  let mon := (index - 2) % 12
  yr * 365 + yr / 4 - yr / 100 + yr / 400 + (153 * mon + 2) / 5 - 719468

def monthSize (index : Nat) := firstOfMonth (index + 1) - firstOfMonth index

def advanceMonths (index day count : Nat) :=
  monthEnd (firstOfMonth (index + count)) (monthSize (index + count)) day

def excludeInitial (index day count : Nat) :=
  if day = monthSize index then advanceMonths (index + 1) 1 count
  else advanceMonths index (day + 1) count

def comparePeriods : IO Unit := do
  for month in [2022*12:2028*12] do
    for d in [1:monthSize month + 1] do
      let event := firstOfMonth month + d - 1
      for count in [1,2,3,6,12,13] do
        emit "period" [event,count,advanceMonths month d count,excludeInitial month d count]
      for days in [1,14,99] do
        emit "period-days" [event,days,timeEnd event days true,timeEnd event days false]
      for gap in [0,1,6,9,12,14] do
        let learnedDay := min d (monthSize (month + gap))
        let learned := firstOfMonth (month + gap) + learnedDay - 1
        let byAction := excludeInitial month d 12
        for count in [3,6] do
          let byKnowledge := excludeInitial (month + gap) learnedDay count
          emit "dual" [event,learned,count,byAction,byKnowledge,earlier byKnowledge byAction]
  for month in [2005*12:2009*12] do
    for d in [1:monthSize month + 1] do
      let born := firstOfMonth month + d - 1
      for age in [18,25,30] do
        let last := advanceMonths month d (age * 12)
        for check in [last-1:last+2] do
          emit "age" [born,age,last,check,bit (atStart last check),bit (duringDay last check)]

def compareHolidays (path : String) : IO Unit := do
  let some national := (← IO.FS.lines path).toList.mapM String.toNat?
    | throw (IO.userError "Invalid holiday list")
  let start := firstOfMonth (2022*12)
  let stop := firstOfMonth (2028*12)
  let isNational := fun day => national.contains day
  let dow := fun (day : Nat) => (day+4)%7
  let mut subs := []
  for day in national do
    if dow day == 0 then
      let some next := firstOpen isNational (day + 1) (stop - day - 1)
        | throw (IO.userError "Substitute holiday beyond calendar")
      subs := next :: subs
  let classify := fun (day : Nat) =>
    if isNational day then 1
    else if bridgeDay (isNational (day-1)) (isNational day) (isNational (day+1)) then 3
    else if subs.contains day then 2
    else 0
  let yearBreaks := (List.range 7).flatMap fun i =>
    let jan := firstOfMonth ((2022+i)*12)
    [jan-3,jan-2,jan-1,jan,jan+1,jan+2]
  let weekend := fun (day : Nat) => dow day == 0 || dow day == 6
  let notTrading := fun (day : Nat) => weekend day || classify day != 0
  let closed := fun (day : Nat) => notTrading day || yearBreaks.contains day
  let empRoll := fun due => (firstOpen closed due (stop-due)).getD 0
  for m in [2022*12:2028*12] do
    let inDate := empTenth (firstOfMonth (m+1))
    for d in [:(monthSize m)] do
      let event := firstOfMonth m + d
      emit "jobenter" [event,inDate,empRoll inDate]
      emit "jobshift" [event,empTen event,empRoll (empTen event)]
      emit "hirein" [event,0,event,empFive event true,empFive event false]
      for resign in [false,true] do
        let loss := empLoss event resign
        emit "jobexit" [event,bit resign,loss,empTen loss,empRoll (empTen loss)]
        emit "hireout" [event,bit resign,loss,empFive loss true,empFive loss false]
  -- Bank closures on New Year's Eve and January 1-3 are not court recesses.
  let bankBreaks := (List.range 7).flatMap fun i =>
    let jan := firstOfMonth ((2022+i)*12)
    [jan-1,jan,jan+1,jan+2]
  let bankClosed := fun (day : Nat) => notTrading day || bankBreaks.contains day
  for m in [2022*12:2028*12] do
    let nominal := firstOfMonth (paymentMonth m) + 14
    let prevClosed := fun offset => bankClosed (nominal - offset)
    let adjustment := (firstOpen prevClosed 0 20).getD 0
    let limit := contributionEnd (firstOfMonth (m+2))
    let due := (firstOpen bankClosed limit (stop-limit)).getD 0
    if nominal < stop then
      emit "pensionpay" [firstOfMonth m,nominal,nominal-adjustment]
    if 0 < due then
      emit "pensiondue" [firstOfMonth m,limit,due]
      if 2024*12+2 ≤ m ∧ m < 2025*12+2 then
        let base := if due < firstOfMonth (m+2) then m+1 else m+2
        let anniversary := firstOfMonth (base+24) + (due - firstOfMonth base)
        let retreat := (penReverse bankClosed anniversary 16).getD 16
        for day in [firstOfMonth m:firstOfMonth (m+1)] do
          emit "penlimit" [day,due,anniversary,anniversary-retreat]
  -- Use the same dates as court closures for ordinary domestic tax filings.
  -- The independent enumeration is limited to consecutive, verified calendar years.
  for yr in [2021:2027] do
    let due := firstOfMonth (taxWindowLastMonth yr) + 14
    emit "giftfile" [yr,firstOfMonth (taxWindowStart yr),due,(firstOpen closed due (stop-due)).getD 0]
  for m in [2021*12:2028*12] do
    for d in [1:monthSize m+1] do
      let event := firstOfMonth m + d - 1
      for n in [4,10] do
        let due := excludeInitial m d n
        let next := if due < start then 0 else (firstOpen closed due (stop-due)).getD 0
        emit (if n = 4 then "lastreturn" else "estatefile") [event,due,next]
  for m in [2022*12:2028*12] do
    for d in [1:monthSize m + 1] do
      let beginDay := firstOfMonth m + d - 1
      for length in [2,4] do
        let due := firstOfMonth (filingMonth m d length + 1) - 1
        let next := if due ≥ stop then 0 else (firstOpen closed due (stop-due)).getD 0
        emit (if length = 4 then "leavefile" else "carefile") [beginDay,due,next]
  -- Explicit adjacent months, including an unsupported month at each edge.
  -- The usual counter window and the specially shortened non-local one differ.
  for m in [2022*12-1:2028*12+1] do
    for d in [1:monthSize m + 1] do
      let birthday := firstOfMonth m + d - 1
      let first := firstOfMonth (m-1) + d - 1
      let due := firstOfMonth (m+1) + d - 1
      let adjusted := if d > monthSize (m-1) ∨ d > monthSize (m+1) ∨ due < start ∨ due ≥ stop then 0
        else (firstOpen closed due (stop-due)).getD 0
      for channel in [:4] do
        let limit := renewalEnd channel birthday adjusted
        emit "renewwindow" [birthday,channel,if limit = 0 then 0 else first,limit]
  for endDay in [start:stop] do
    let court := (firstOpen closed endDay (stop-endDay)).getD 0
    let civil := (firstOpen notTrading endDay (stop-endDay)).getD 0
    emit "holiday" [endDay,classify endDay,court,civil]

def outcomeBit (value : Option Bool) : Nat :=
  match value with
  | none => 0
  | some true => 1
  | some false => 2

def compareContracts : IO Unit := do
  let actions : List MinorAction := [.purchase,.benefit,.allowed,.business,.disputed]
  for action in actions, index in [:5] do
    emit "minor" [index,outcomeBit (consent action)]
  for months in [1:1201] do
    for kind in [some true,some false,none], index in [:3] do
      emit "building" [months,index,outcomeBit (noFixedTerm months kind)]
  for r in [:100001] do
    emit "consumer-delay" [r,(consumerRate r true).getD 0,bit (consumerRate r false).isNone]
  for bound in [0,1,1000,100000,1000000,7006000,999999999999] do
    for actual in [0,bound-1,bound,bound+1,1000000000000] do
      emit "cancellation" [actual,bound,overLimit actual bound]
  for a in [:151] do
    for b in [:151] do
      emit "marriage" [a,b,bit (decide (18 ≤ min a b))]
  for seats in [1:501] do
    for present in [third seats-1,third seats,seats] do
      for yes in [twoThirds present-1,twoThirds present] do
        emit "parliament" [seats,present,yes,bit (decide (third seats ≤ present)),
          bit (repeatVote seats present yes)]
  for hasSpouse in [false,true] do
    for n in [:101] do
      for g in [1:101] do
        let branch := (if hasSpouse then 2 else 1) * (n + 1)
        emit "represented" [n,g,bit hasSpouse,branch,branch * g]
      for h in [:101] do
        if n + h > 0 then
          let denominator := (if hasSpouse then 4 else 1) * (2*n+h)
          emit "siblings" [n,h,bit hasSpouse,denominator]
  for i in [:367] do
    emit "registry" [i,inclusiveEnd i 14,inclusiveEnd i 7]

-- Enumerate the applicable, resolved alternatives. Unknown facts and malformed
-- inputs are checked separately in the typed input contract and scenario suite.
def compareRoadDuties : IO Unit := do
  for i in [:5] do
    let x := walkSide (decide (i < 3)) (i == 2 || i == 4)
    emit "walkedge" [i, bit x.1, bit x.2.1, bit x.2.2, bit (i == 1)]
  for i in [:4] do
    for j in [:3] do
      for k in [:3] do
        let loc := i == 1 || i == 3
        let angle := j == 2
        let f := footProhibited loc angle (k != 0) (i == 0) (k == 1)
        let close := footProhibited false false (k != 0) (i == 0) (k == 1)
        emit "footcross" [i, j, k, bit f, bit loc, bit angle, bit close]
  for i in [:3] do
    for b in [false,true] do
      emit "bikestrip" [i, bit b, bit (stripOk (i != 1) (i == 2) b)]
  for i in [:5] do
    let marked := i == 2 || i == 3 || i == 4
    let x := cycleSidewalk marked (i != 4) (i == 1 || i == 3)
    emit "bikefoot" [i, bit marked, bit x.1, bit x.2]
  for i in [:3] do
    let x := passCycle (i == 2) (i == 1)
    emit "bikepass" [i, bit x.1, bit x.1, bit x.2]
  for i in [:4] do
    let x := yieldCrossing (i == 0) (i == 1) (i == 2)
    emit "crossyield" [i, bit x.1, bit x.2, bit x.2]
  for b in [false,true] do
    emit "crossblind" [bit b, bit (passStopped true true b)]
  for cm in [:100001] do
    for o in [true,false] do
      for b in [false,true] do
        emit "crosspass" [cm, if o then 0 else if b then 2 else 1, bit (passMoving cm o b), 30*100]
  for i in [:3] do
    emit "unmarked" [i, bit (unmarkedDuty (i != 2) (i != 1))]
  for i in [:4] do
    let x := signedStop (i == 3) (i != 2) (i != 1)
    emit "stopline" [i, bit x.1, bit x.2]
  for i in [:8] do
    let slow := slowAt (i == 0) (i == 1 || i == 2 || i == 3) (i == 4 || i == 5 || i == 6) (i == 6) (i == 5)
    emit "slowzone" [i, bit slow]
  for i in [:3] do
    for j in [:3] do
      let x := railDuty (i != 2) (j == 1) (j == 2)
      emit "railstop" [i, j, bit x.1, bit x.2]
  for i in [:2] do
    for j in [:3] do
      let x := makeWay (i == 0) (j != 0) (j == 2)
      emit "emergency" [i, j, bit x.1, bit x.2]
  for i in [:5] do
    let x := hornDuty (i == 0 || i == 1) (i == 2) (i == 3)
    emit "horn" [i, bit x.1, bit x.2]
  for i in [:6] do
    let x := blockedEntry (i == 0 || i == 1) (i != 5) (i == 0) (i == 2 || i == 3 || i == 4)
    emit "jamblock" [i, bit x]
  for i in [:3] do
    let duty := busDuty (i != 2) (i != 1) true
    emit "schoolbus" [i, bit duty, bit duty]
  for i in [:4] do
    for j in [:2] do
      let x := junctionDuty (i == 0) (i == 1) (i == 2) (j == 0)
      emit "junction" [i, j, bit x.1, bit x.2]

def familyLastDay (year month : Nat) : Nat :=
  if month = 2 then
    if (year % 4 = 0 ∧ year % 100 ≠ 0) ∨ year % 400 = 0 then 29 else 28
  else if [4, 6, 9, 11].contains month then 30 else 31

def compareResident : IO Unit := do
  for y in [1901:2100] do
    for d in [(y-1)*10000+1231, y*10000+101, y*10000+102, y*10000+401, y*10000+1231] do
      emit "resplace" [y,d,bit (newMunicipality y d)]
  for x in [1:10001] do
    let a := x * 100
    if x ≥ 40 then
      let p := assessedParts a 4 1000
      emit "resbill" [a,p.1,p.2]
    if x ≥ 12 then
      let p := assessedParts a 12 100
      emit "respay" [a,p.1,p.2]
    for paid in [0,a / 200 * 100,a-100,a,a+100] do
      let p := pensionParts a paid
      let r := p.getD (0,0)
      emit "respension" [a,paid,bit p.isSome,r.1,r.2]
  for m in [1:13] do
    for asked in [false,true] do
      for t in [1:101] do
        let b := t*100
        for pay in [0,b-1,b,b+1,b*2] do
          emit "resexit" [m,bit asked,b,pay,bit (lumpOwed m asked b pay)]

def compareDivorce : IO Unit := do
  for y in [2008:2027] do
    for m in [1:13] do
      let last := familyLastDay y m
      for d in [1:last+1] do
        let date := y*10000+m*100+d
        if 20080401 ≤ date ∧ date ≤ 20261218 then
          let years := divorceYears date
          let first := if d < last then date + 1 else
            if m < 12 then y*10000+(m+1)*100+1 else (y+1)*10000+101
          let endDay := divorceEndDay d last (familyLastDay (y+years) m)
          let finish := (y+years)*10000+m*100+endDay
          for name in ["assetlimit","splitlimit"] do
            emit name [date, years, first, finish]
  for num in [1:101] do
    for date in [20260331,20260401,20261218] do
      for fixed in [false,true] do
        let amount := legalSupport date fixed num
        emit "legalcare" [date, num, bit fixed, bit amount.isSome, amount.getD 0]
      let cap := num*80000
      for p in [1, cap-1, cap, cap+1, 99999999] do
        let amount := priorityAmount 20250201 20250202 date p num
        emit "carepriority" [date, num, p, bit amount.isSome, amount.getD 0]
  for i in [:4] do
    emit "jointcare" [i, bit (oneParent (i == 0) (i == 1) (i == 2))]

def compareRoad : IO Unit := do
  for y in [:126] do
    emit "thresholds" [y, bit (oldEnough y 20), bit (oldEnough y 16), bit (oldEnough y 14)]
    for exempt in [false, true] do
      emit "childseat" [y, bit exempt, bit (seatDuty y exempt)]
    for g in [:4] do
      for blocked in [false, true] do
        emit "sidewalk" [y, g, bit blocked, bit (sidewalkOk y (g != 0) blocked)]
    for m in [:12] do
      emit "license" [y, m, bit (examAge y m), bit (issueAge y m)]
  for role in [1,2,3] do
    let duties := helmetDuties role
    emit "helmet" [role, bit (duties.contains 1), bit (duties.contains 2), bit (duties.contains 3)]
  for seconds in [1,299,300,301,600] do
    for purpose in [:3] do
      for away in [false,true] do
        emit "stoptype" [purpose, seconds, bit away,
          bit (parking (purpose == 0) (purpose == 1) seconds away)]
  for cm in [:1201] do
    emit "clearance" [cm, clearanceGap cm]
    for metres in [1,3,5,10] do
      emit "zone" [cm, metres, bit (inZone cm metres)]

def compareWork : IO Unit := do
  for n in [:366] do
    if n > 0 then
      emit "regulations" [n, bit (rulesNeeded n)]
    emit "protection" [n, bit (dismissalBar n)]
    emit "finalpay" [n, requestGap n]
    if n > 0 && n ≤ 125 then
      emit "retirement" [n, bit (retirementFloor n), bit (retention n)]
    if n ≤ 240 then
      emit "feeding" [n, feedingPeriods n]
  for d in [:1441] do
    for w in [d, d*5, d*7, 2399, 2400, 2401] do
      if d ≤ w && w ≤ d*7 then
        let s := normalExcess d w
        emit "hours" [d, w, s.1, s.2]
  for four in [false,true] do
    for n in [:if four then 29 else 8] do
      emit "dayoff" [bit four, n, restGap four n]
  for year in [false,true] do
    for varied in [false,true] do
      let minutes := extensionMinutes year varied
      for n in [:minutes+61] do
        emit "overtime" [bit year, bit varied, n, minutes, n - minutes]
  for months in [1:7] do
    let bound := if months = 1 then 6000 else months*4800
    for total in [:bound+61] do
      emit "workload" [months, total, bit (combinedLimit months total)]
  for night in [false,true] do
    for k in [:4] do
      emit "premium" [k, bit night, premiumPercent k night]
    emit "prenatal" [bit night, prenatalWeeks night]
  for avg in [1:20001] do
    let minPay := minimumPaid avg
    for paid in [minPay-1,minPay,minPay+1] do
      emit "suspension" [avg,paid,bit (decide (minPay ≤ paid))]
  for count in [1:101] do
    let limit := familyDays count
    for used in [:limit+1] do
      emit "familydays" [count,used,limit,limit-used]
  for birth in [false,true] do
    for days in [1:121] do
      for n in [1:min days 6 + 1] do
        emit "leaveperiod" [bit birth,days,n,bit (withinPeriod birth days n)]

def compareInsurance : IO Unit := do
  for age in [:131] do
    emit "national" [age,domesticClass age false,domesticClass age true,bit (staffMember age)]
  for age in [50:91] do
    for count in [1:481] do
      emit "pensionbase" [age,count,bit (basePension age count)]
      for work in [0,1,12] do
        emit "pensionwork" [age,count,work,bit (staffPension age count work)]
  for month in [1970*12:2041*12] do
    for d in [1:monthSize month + 1] do
      let born := firstOfMonth month + d - 1
      emit "pensionstart" [born,advanceMonths month d 780,firstOfMonth (firstBenefitMonth month d)]
  for later in [false,true] do
    for extra in [false,true] do
      emit "pensionfee" [bit later,bit extra,pensionContribution later extra]
  for m in [:3601] do
    for p in [0,1,29,30,31,32,365] do
      emit "jobcover" [m,p,bit (employmentEntry m p)]
  for n in [:32] do
    for m in [:min (1440*n+1) 6001:13] do
      emit "jobmonth" [n,m,bit (monthCredit n m false),bit (monthCredit n m true)]
    if 4 ≤ n then
      for m in [4799,4800,4801] do
        emit "jobmonth" [n,m,bit (monthCredit n m false),bit (monthCredit n m true)]
  for earlier in [:13] do
    for recent in [:13] do
      let n := earlier + recent
      emit "jobqual" [n,recent,bit (insuredDuration n recent false),bit (insuredDuration n recent true)]
  for d in [:1462] do emit "jobwait" [d,waitRemaining d]
  for age in [15:65] do
    for years in [:age-13] do
      emit "jobdays" [age,years,ordinaryDays years,specialDays age years,difficultDays age years]
  for m in [6:49] do
    for d in [1:367] do
      emit "jobsenior" [m,d,seniorBenefit m d]

-- Bounds in thousands of yen. The Japanese source table is independently
-- read by checks/medical.ts for tests on the standard amounts and endpoints.
def healthBounds : List Nat :=
  [63,73,83,93,101,107,114,122,130,138,146,155,165,175,185,195,210,230,250,270,290,310,330,
    350,370,395,425,455,485,515,545,575,605,635,665,695,730,770,810,855,905,955,
    1005,1055,1115,1175,1235,1295,1355].map (· * 1000)

def compareMedical : IO Unit := do
  for y in healthBounds do
    for r in [y-1,y,y+1] do
      emit "standardpay" [r,healthGrade healthBounds r]
  for avg in [58000:1390001:50] do
    emit "sick" [avg,allowanceBase avg,allowanceDaily avg]
  for n in [1:366] do
    emit "absence" [n,absenceDays n]
  for many in [false,true] do
    for actual in [19800:20201] do
      emit "maternity" [actual,bit many,maternityStart 20000 actual many,maternityDays 20000 actual many,
        allowanceDaily 170000]
  for n in [1:11] do
    emit "baby" [n,birthGrant n false,birthGrant n true]
  for m in [2024*12:2029*12] do
    let last := firstOfMonth (m+1) - 1
    for d in [1:monthSize m + 1] do
      let start := firstOfMonth m + d - 1
      emit "benefitlimit" [start,claimStart start last false,excludeInitial m d 24,
        claimStart start last true,advanceMonths (m+1) 1 24]
  for retire in [firstOfMonth (2026*12):firstOfMonth (2027*12)] do
    emit "retired" [retire,afterRetirement retire 14,afterRetirement retire 20]
  for age in [:131] do
    emit "medicalAge" [age,bit (seniorInsurance age false),bit (seniorInsurance age true),
      careClass age false,careClass age true]
  for g in [:3] do emit "seniorrate" [g,elderShare g]
  for p in [:31] do
    for a in [:31] do
      for b in [:31] do
        emit "childamount" [p,a,b,laterChildren p a b,childTotal p a b]
  for month in [2000*12:2005*12] do
    for d in [1:monthSize month + 1] do
      let born := firstOfMonth month + d - 1
      let base := schoolYear (month / 12) (month % 12 + 1) d
      let finish := firstOfMonth ((base+6)*12+3) - 1
      let older := firstOfMonth (month + 840 + (if d = 1 then 0 else 1))
      for visit in [finish,finish+1,older-1,older] do
        emit "copay" [born,visit,coPercent finish older visit false,finish,older]
      emit "childage" [born,firstOfMonth (month+37),firstOfMonth ((base+18)*12+3)-1,
        firstOfMonth ((base+22)*12+3)-1]
  for m in [2024*12+9:2050*12] do
    emit "childmonth" [firstOfMonth m,firstOfMonth (paymentMonth m)]
    for d in [1:monthSize m + 1] do
      let event := firstOfMonth m + d - 1
      for n in [0,1,14,15,16] do
        let crossed := decide (event+n ≥ firstOfMonth (m+1))
        let early := lateFiling event (event+n) crossed
        let add := if crossed && !early then 2 else 1
        emit "childrequest" [event,event+n,bit early,firstOfMonth (m+add)]

def compareSuccession : IO Unit := do
  let april := firstOfMonth (2024 * 12 + 3)
  let address := firstOfMonth (2026 * 12 + 3)
  for m in [2022*12:2028*12] do
    for d in [1:monthSize m+1] do
      let event := firstOfMonth m + d - 1
      let nextM := followingMonthIndex m d (monthSize m)
      let nextD := if nextM = m then d+1 else 1
      emit "renounce" [event,advanceMonths nextM nextD 3]
      let absEnd := excludeInitial m d 120
      for offset in [0, 107, 108, 109, 120] do
        let lateDay := min d (monthSize (m+offset))
        let learned := firstOfMonth (m+offset) + lateDay - 1
        let shortEnd := excludeInitial (m+offset) lateDay 12
        emit "legitime" [event,learned,shortEnd,absEnd,firstClaimLimit shortEnd absEnd]
      let titleEnd := if event < april then firstOfMonth (2027*12+3)-1 else excludeInitial m d 36
      for earlier in [event-1, event-90, event] do
        emit "landheir" [earlier,event,propertyFirst april earlier event,titleEnd]
      emit "landdivide" [event,registrationFirst april event,titleEnd]
      let changeEnd := if event < address then firstOfMonth (2028*12+3)-1 else excludeInitial m d 24
      emit "landname" [event,registrationFirst address event,changeEnd]
      emit "residents" [event,residenceWindow event]
      for filed in [event-1,event,event+1] do
        emit "moveout" [event,filed,earlierNotice event filed]

def compareInheritanceTax : IO Unit := do
  for n in [:103] do
    let base := allowance n
    for net in [0, base - 1000, base, base + 1000, 1000000000000] do
      emit "estateprice" [net,n,base,estateResidue net n]
    for h in [false,true] do
      let cap := deathLimit n h
      for a in [0, cap - 1, cap, cap + 1, 1000000000000] do
        if n > 0 || !h || a = 0 then
          emit "deathBenefit" [a,n,bit h,cap,deathIncluded a n h]
  for a in [:126] do
    emit "credits" [a,underageLimit a,disabilityLimit a false,disabilityLimit a true]
  for k in [:4] do
    for i in [:1500] do
      let total := i*701
      let cap := spouseAllowance k total
      for acq in [0,cap-1,cap,cap+1,total] do
        if acq ≤ total then emit "spousecap" [k,total,acq,cap,bit (decide (acq ≤ cap))]
  for k in [:7] do
    emit "surcharge" [k,taxIncrease k]
    emit "funeral" [k,validExpense k]
  for k in [:3] do
    emit "ritualasset" [k,worshipExempt k]
  for m in [2024*12:2036*12] do
    for d in [1:monthSize m+1] do
      let stamp := m/12*10000 + (m%12+1)*100 + d
      if stamp % 10000 != 229 then
        emit "giftperiod" [stamp,lookbackStart stamp,stamp-30000]
  for earlier in [0,1,999999,1000000,1000001,3000000,1000000000000] do
    for recent in [0,1,1100000,3000000,1000000000000] do
      emit "giftadd" [recent,earlier,giftIncluded recent earlier]

def compareParenting : IO Unit := do
  for m in [2024*12:2028*12] do
    for d in [1:monthSize m + 1] do
      let born := firstOfMonth m + d - 1
      let base := schoolYear (m / 12) (m % 12 + 1) d
      let (a,b,c) := schoolTerms base
      emit "schoolstart" [born,firstOfMonth (a*12+3),firstOfMonth (b*12+3),firstOfMonth (c*12+3)-1]
      let cutoff := nurseYear (m / 12) (m % 12 + 1) d
      emit "nurseage" [born,advanceMonths m d 108,firstOfMonth (cutoff*12+3)-1]
      let one := advanceMonths m d 12
      let maxAge := advanceMonths m d 14
      let available := one - born + 1
      for off in [0,60,62,available,available+1] do
        let planned := born+off
        let used := min 28 off
        let final := if plusDates one born planned then plusCap maxAge planned available used else 0
        emit "parentplus" [born,planned,used,available-used,final]
      for stage in [:3] do
        let n := parentalMonths stage
        emit "parentend" [born,stage,n,advanceMonths m d n]
        let applied := born-1
        let boundary := applied + applicationWindow stage (advanceMonths m d 1 - applied)
        emit "parentnotice" [applied,stage,boundary]
  for r in [:9] do
    emit "nursecause" [r,nurseResult r]
  for e in [:3] do
    for excluded in [false,true] do
      emit "parententry" [e,bit excluded,bit (workEntry (e == 2) excluded)]
  for n in [1:101] do
    emit "parentparts" [n,partBalance n]
  for n in [1:1441] do
    emit "shortshift" [n,shorter n]
  for n in [:6] do
    emit "flexwork" [n,choiceShortfall n]
  for n in [:367] do
    emit "flexdays" [n,flexibleGap n]
  for n in [1:121] do
    emit "familySpan" [n,bit (allowedSpan false n),bit (allowedSpan true n)]
  for n in [:9002] do
    emit "familyhours" [n,careExtra false n,careExtra true n]
  for n in [:1001] do
    emit "parentpublish" [n,bit (mustDisclose n)]
  for n in [:121] do
    for times in [:5] do
      emit "careoptions" [n,times,bit (careAccess n times)]
  for m in [1986*12:1990*12] do
    for d in [1:monthSize m+1] do
      let born := firstOfMonth m + d - 1
      let next := advanceMonths m d 480 + 1
      let atMonth := m+480-(if d = 1 then 1 else 0)
      for start in [:12] do
        let initial := employerStart atMonth start
        let activeStart := if initial < 2025*12+3 then 0 else firstOfMonth initial
        emit "careinfo" [born,start+1,activeStart,firstOfMonth (initial+12)-1,next]

def compareBenefits : IO Unit := do
  for n in [:25] do
    emit "benefitqual" [n,insuredGap n]
  for finalPeriod in [true,false] do
    for n in [(if finalPeriod then 1 else 28):32] do
      emit "benefitdays" [bit finalPeriod,n,unitDays finalPeriod n]
  for d in [:32] do
    for m in [d,4799,4800,4801,4860] do
      if m ≤ d*1440 then
        emit "childwork" [d,m,bit (withinWork d m)]
    for n in [1:32] do
      if d ≤ n then emit "carework" [n,d,bit (careAllowed n d)]
    for n in [1:29] do
      if d ≤ n then
        let cutoff := (80*n/28 + 1)*60
        for m in [d,cutoff-60,cutoff-1,cutoff,cutoff+1] do
          if d ≤ m ∧ m ≤ d*1440 then
            emit "birthwork" [n,d,m,birthLimit n,bit (birthAllowed n d m)]
  for wage in [1,3202,3203,9979,10000,16540,16541,18220,19215] do
    let base := wageWithLimits false wage
    let care := wageWithLimits true wage
    for days in [1:31] do
      for pay in [0,base * days * 13 / 100,base * days / 2,base * days * 4 / 5] do
        if days ≤ 28 then
          emit "birthpay" [wage,days,pay,leaveBenefit base days days pay]
        emit "carepay" [wage,days,pay,leaveBenefit care days days pay]
        for used in [0,149,150,159,170,178,179,180,181] do
          emit "leavepay" [wage,days,pay,used,leaveBenefit base days (highDays used days) pay]
    for days in [:61] do
      for partner in [false,true] do
        let n := supportedDays partner days
        emit "supportpay" [wage,days,bit partner,n,base*n*13/100]
  for base in [96090,300000,496200] do
    for w in [0:500001:109] do
      let rate := shortRate w base
      emit "shortpay" [base,w,rate,shortDue (w*rate/10000) w]
  for w in [0,2562,2563,18004,201000,332454,100000000] do
    emit "benefitfree" [w,taxWithoutBenefit 0 w]
  for m in [2024*12:2028*12] do
    for d in [1:monthSize m + 1] do
      let fromDay := firstOfMonth m + d - 1
      for stage in [:3] do
        let last := advanceMonths m d (parentalMonths stage)
        emit "benefitend" [fromDay,stage,last,childBenefitEnd last]
      for n in [1,13,14,15,28,29,30,31,32,62] do
        let last := fromDay + n - 1
        let ends := ((List.range 4).filter fun j =>
          decide (firstOfMonth (m+j+1) ≤ last+1)).length
        emit "leavepremium" [fromDay,last,premiumMonths false ends n]
        emit "motherpremium" [fromDay,last,premiumMonths true ends n]
        let oneMonth := advanceMonths m d 1
        for k in [1,2] do
          let bonusEnd := firstOfMonth (m+k)-1
          emit "leavebonus" [fromDay,last,bonusEnd,oneMonth,bit (bonusExempt fromDay last oneMonth bonusEnd)]
      for gap in [1,12,23,24,25,36,37,59,60] do
        let stop := if d ≤ monthSize (m+36) then m+36 else m+37
        emit "carepension" [fromDay,firstOfMonth (m+gap),pensionBack m stop (m+gap)]

def compareMobile : IO Unit := do
  for u in [:7] do
    for k in [:6] do
      for v in [:8] do
        let h := (mobilePenalty u k v 0).getD (0,0)
        let d := (mobilePenalty u k v 1).getD (0,0)
        emit "phonefine" [u,k,v,mobileState u k v,(mobileCharge u k v).getD 0,
          (mobileBase u k v 0).getD 0,(mobileBase u k v 1).getD 0,h.1,h.2,d.1,d.2]

def compareLicfine : IO Unit := do
  for u in [:7] do
    for k in [:6] do
      for v in [:7] do
        let fields := [licenceYen,licencePoints,licenceMax,licenceMonths]
        let outputs := [0,1,2].flatMap fun b => fields.map fun f => (f u k v b).getD 0
        emit "licfine" ([u,k,v,licenceState u k v] ++ outputs)

def compareTerms : IO Unit := do
  for p in [:3] do
    for c in [:5] do
      for y in [:4] do
        let gate := termGate p c y
        for d in [0,29,30,31] do
          emit "termnotice" [p,c,y,d,gate,termCheck p c y d,(termShort p c y d).getD 4000]
        for t in [:2] do
          for r in [:2] do
            emit "termletter" [p,c,y,t,r,gate,(termPart p c y t).getD 0]
        emit "termlong" [p,c,y,termExtend p c y]
  for d in [:3661] do
    emit "termnotice" [0,3,0,d,1,termCheck 0 3 0 d,(termShort 0 3 0 d).getD 4000]
  for s in [:2] do
    for k in [:5] do
      emit "termcap" [s,k,termCap k]
  for a in [:4] do
    for g in [:5] do
      for r in [:3] do
        emit "termrenew" [a,g,r,termDeemed a g r]

def compareLighting : IO Unit := do
  for t in [:5] do
    for r in [:3] do
      for v in [:5] do
        for n in [0, 1, 9999, 10000] do
          emit "carlamp" [t,r,n,v,travelLights t r n v]
        if (t = 1 ∨ t = 4) ∧ r < 2 then
          for n in [2:1001] do
            emit "carlamp" [t,r,n,v,travelLights t r n v]
  for r in [:3] do
    for g in [:4] do
      for a in [:4] do
        for w in [1:1001] do
          emit "parklamp" [w,r,g,a,stoppedLights w r g a]
        emit "parklamp" [100000,r,g,a,stoppedLights 100000 r g a]
  for p in [:5] do
    for k in [:5] do
      for c in [1, 1000000] do
        emit "lowbeam" [p,k,c,beamAction p k c]
      if p < 2 ∧ k < 3 then
        for c in [2:12001] do
          emit "lowbeam" [p,k,c,beamAction p k c]
  for s in [:4] do
    for t in [:4] do
      emit "mudsplash" [s,t,splashAction s t]

def compareLanes : IO Unit := do
  for s in [:4] do
    for v in [:5] do
      for r in [:4] do
        for f in [:4] do
          emit "buslane" [s,v,r,f,busLaneAction s v r f]
  for s in [:3] do
    for v in [:5] do
      for t in [:3] do
        for r in [:4] do
          for d in [:4] do
            emit "arrowlane" [s,v,t,r,d,arrowLaneAction s v t r d]
  for u in [:3] do
    for kg in [1,749,750,751,199999,200000] do
      for road in [:5] do
        for why in [:6] do
          emit "towlane" [u,kg,road,why,trailerLane u kg road why]
  for kg in [1:3001] do
    for road in [:3] do
      for why in [:6] do
        emit "towlane" [0,kg,road,why,trailerLane 0 kg road why]

def compareCredits : IO Unit := do
  for prior in [:37] do
    for span in [:37] do
      for p in [1:6] do
        for q in [:6] do
          emit "pointcarry" [prior,span,p,q,creditKind prior span p,creditSum prior span p q]
  for h in [:4] do
    for p in [1:100] do
      if h < 2 || p = 1 then emit "pointnotice" [h,p,pointLetter h p]
  for k in [:6] do
    emit "pointdoc" [k,pointDocKind k]

def compareOffences : IO Unit := do
  let cases : List (String × List Nat) := [
    ("sigrate", [0,1]),
    ("stoprate", [2,3,4]),
    ("gaprate", [5,6]),
    ("winkrate", [7,8]),
    ("walkrate", [9]),
    ("passrate", [10]),
    ("cutrate", [11]),
    ("busrate", [12]),
    ("tramrate", [13]),
    ("giverate", [14]),
    ("lanerate", [15]),
    ("saferate", [16]),
    ("sectionrate", [17]),
    ("bandrate", [18]), ("arrowrate", [19]), ("priorityrate", [20]), ("towrate", [21])]
  for (id, ks) in cases do
    for u in [1:7] do
      emit id [u,0,0,offenceAllowed ks.head! 0 u,offenceYen ks.head! 0 u,offenceScore ks.head! 0 u]
    for v in [:7] do
      for j in [:ks.length] do
        let k := ks[j]!
        emit id [0,v,j,offenceAllowed k v 0,offenceYen k v 0,offenceScore k v 0]
      if ks.length > 1 then
        let ok := ks.all (fun k => offenceAllowed k v 0 == 1)
        let nums := ks.flatMap (fun k => if ok then [offenceYen k v 0,offenceScore k v 0] else [0,0])
        emit id ([0,v,ks.length,if ok then 1 else 0] ++ nums)

def compareVelocity : IO Unit := do
  for h in [:2] do
    for v in [:6] do
      for x in [1:501] do
        emit "speedfine" [0,h,v,x,speedAllowed h v,speedYen h v x,speedScore h v x]
  for l in [1:301] do
    for a in [:501] do
      let d := speedDelta l a
      emit "speedfine" [1,l,a,d,speedYen 0 0 d,speedScore 0 0 d,speedYen 1 0 d,speedScore 1 0 d]

def compareSpacing : IO Unit := do
  for a in [:3] do
    emit "followgap" [a, gapRelation a]
  for v in [1:301] do
    let domain := v = 80 ∨ v = 100
    for s in [:(if domain then 3 else 1)] do
      for t in [:(if domain ∧ s < 2 then 3 else 1)] do
        emit "highgap" [v,s,t,gapRef v s t]
  for a in [:3] do
    for z in [:(if a = 0 then 3 else 1)] do
      for p in [:(if z = 1 then 3 else 1)] do
        for d in [:(if p = 1 then 10001 else 1)] do
          emit "tramstop" [a,z,p,d,tramDuty a z p d]
  for p in [:3] do
    for s in [:(if p = 0 then 4 else 1)] do
      for a in [:(if p = 0 ∧ s < 2 then 4 else 1)] do
        emit "busstart" [p,s,a,busStartDuty p s a]
  for c in [:4] do
    for s in [:(if c = 3 then 1 else 3)] do
      for a in [:(if c ≤ 2 ∧ s ≤ 1 then 4 else 1)] do
        emit "passcut" [c,s,a,queueDuty c s a]
  for m in [:3] do
    for s in [:(if m = 0 then 1 else 3)] do
      emit "passgain" [m,s,caughtSpeed m s]
  for b in [:3] do
    for r in [:(if b = 1 then 3 else 1)] do
      for m in [:(if r = 1 then 3 else 1)] do
        for s in [:(if m = 0 then 1 else 3)] do
          emit "yieldpass" [b,r,m,s,caughtLeft b r m s]

def comparePassing : IO Unit := do
  for a in [:4] do
    emit "passkind" [a, passingAction a]
  -- 0...100000 for each measured site. No redundant answers to inactive fields.
  for p in [:9] do
    for t in [:(if p = 8 then 1 else 3)] do
      for d in [:(if p ≤ 2 ∧ t = 0 then 100001 else 1)] do
        for e in [:(if t > 0 then 1 else if p = 0 ∧ d ≤ 3000 then 4 else if p = 3 then 3 else 1)] do
          emit "passzone" [p,t,d,e,passingPlace p t d e]
  for m in [:3] do
    for w in [1:(if m = 1 then 10001 else 2)] do
      for v in [:(if m = 1 ∧ w < 600 then 3 else 1)] do
        for r in [:(if m = 1 ∧ w < 600 ∧ v = 0 then 3 else 1)] do
          emit "passcentre" [m,w,v,r,passingCentre m w v r]
  for p in [:6] do
    emit "passside" [p, passingSide p]
    emit "passdouble" [p, passingDouble p]
  for b in [:4] do
    for a in [:(if b < 2 then 4 else 1)] do
      for s in [:(if b = 1 ∧ (a = 1 ∨ a = 2) then 3 else 1)] do
        emit "passkeep" [b,a,s,passingBand b a s]

def compareManoeuvres : IO Unit := do
  for t in [:6] do
    emit "sigturn" [t, turnSideCode t, turnBaseCode t, turnMetres t]
  for d in [:4] do
    emit "siglane" [d, shiftSideCode d, shiftSeconds d]
    emit "siground" [d, ringSide d, ringMoment d]
  for t in [:7] do
    emit "siglamp" [t, lampCode t, lampMoment t]
  for v in [1:121] do
    emit "sigscale" [v, signalDistance v, signalTravelTime v, signalRelation v]
  for p in [:3] do
    for d in [:(if p = 0 then 3 else 1)] do
      for l in [:(if p + d = 0 then 6 else 1)] do
        for x in [:(if p + d = 0 ∧ l < 2 then 5 else 1)] do
          emit "lanechange" [p,d,l,x,laneRestriction p d l x]
  for t in [:6] do
    for a in [:(if t < 2 then 3 else 1)] do
      for s in [:(if (t = 1 ∧ a = 0) ∨ t = 3 then 3 else 1)] do
        emit "turnpath" [t,a,s,turnApproach t a s,turnCourse t a s]
  for m in [:5] do
    for s in [:(if m < 3 then 3 else 1)] do
      for a in [:(if m < 3 ∧ s = 0 then 3 else 1)] do
        emit "laneassist" [m,s,a,followerDuty m s a]

def comparePensionRelief : IO Unit := do
  for c in [:6] do
    for a in [:(if c = 0 then 4 else 1)] do
      for h in [:(if c = 0 then 5 else 1)] do
        for j in [:(if c ≤ 1 then 4 else 1)] do
          let r := penRoute c a h j
          emit "penrelief" [c,a,h,j,r,penWho r h,penWait r h]
  for s in [false,true] do
    for m in [2023*12:2029*12] do
      let last := monthSize m
      for d in [1:last+1] do
        let lost := lossStartMonth m d last
        let event := firstOfMonth m + d - 1
        emit "penwindow" [bit s,event,event+1,firstOfMonth (penInitial lost),
          firstOfMonth (penExclusive lost s) - 1,penLength lost s,penYears lost s]
    for m in [2024*12+2:2027*12+6] do
      let start := penStart m s
      for day in [firstOfMonth m:firstOfMonth (m+1)] do
        emit "penyear" [bit s,day,firstOfMonth start,firstOfMonth (start+12)-1,penIncome m s]

def compareLoss : IO Unit := do
  for p in [:4] do
    for a in [0,14,15,16,30,40,55,63,64,65,66,75,120] do
      for r in [10:100] do
        for c in [:4] do
          emit "nhiloss" [p,a,r,c,lossVerdict p a r c]
  for y in [2024:2029] do
    for m in [1:13] do
      let last := familyLastDay y m
      for d in [1:last+1] do
        let start := lossStartMonth (y*12+m-1) d last
        emit "nhispan" [y,m,d,start,lossMonthCount start,lossExclusive start]
  for k in [:2] do
    for n in [0,645000,650990,1000000,1899990,3599990,6599990,8499990,10000000,49999990] do
      for inc in [:201] do
        let amount := n+inc
        let salary := if k = 0 then amount else taitoIncome amount
        emit "nhiincome" [k,amount,bit (k == 1 && 8500000 < amount),salary,lossDeemedSen salary]

def compareTaito : IO Unit := do
  let gross := [0,1,550000,550001,650999,651000,1080000,1180000,1650000,1899999,1900000,1903999,1904000,2500000,3599999,3600000,4230000,6599999,6600000,6600001,8499999,8500000,8500001,25950000,25950001,26450000,26450001,26950000,26950001,50000000,330000000]
  let net := [0,429999,430000,430001,530000,530001,739999,740000,740001,1000000,1000001,1050000,1050001,1570000,1570001,24000000,24000001,24500000,24500001,25000000,25000001,48050000,330000000]
  for mode in [:2] do
    let samples := if mode = 0 then gross else net
    for a in samples do
      for b in samples do
        for mask in [:4] do
          for k in [:3] do
            for r in [:k+1] do
              let pair := bit (decide (b ≠ 0 ∨ mask ≥ 2))
              let n := 1 + pair + k
              let x := if mode = 0 then taitoIncome a else a
              let y := if mode = 0 then taitoIncome b else b
              let extra := if mode = 0 then taitoExtra a b else pair * (mask % 2) * 100000
              let cut := taitoCut (x+y) n extra
              let p := taitoBase x
              let q := taitoBase y
              let base := p+q
              let u := mask % 2
              let v := mask / 2
              let care := p*u+q*v
              let m := min 670000 (base*751/10000 + 2380*(10-cut)*(n*2-r))
              let s := min 260000 (base*280/10000 + 880*(10-cut)*(n*2-r))
              let c := min 170000 (care*243/10000 + 1780*(10-cut)*(u+v))
              let d := min 30000 (base*27/10000 + (1+pair)*taitoChild cut)
              let hold := bit (decide (mode = 0 ∧ k > 0 ∧ max a b > 8500000))
              emit "taitofee" [mode,a,b,pair,k,r,u,v,extra,hold,x,y,p,q,base,care,cut,m,s,c,d,
                taitoTotal m s c d,taitoFirst m s c d,taitoLater m s c d]
  for i in [:100] do
    for j in [:100] do
      for k in [0,1,50,99] do
        let m := 424600 + i
        let s := 157800 + j
        let c := 78800 + k
        let d := 13800 + (i+j*k) % 100
        emit "taitopay" [m,s,c,d,m+s+c+d,taitoFirst m s c d,taitoLater m s c d]

def compareBilling : IO Unit := do
  for t in [:5] do
    for r in [:4] do
      for a in [:12] do
        for m in [:12] do
          let b := if r = 2 then 12 else m
          let hold := decide (t = 4 ∨ r = 3 ∨ (r = 1 ∧ (t = 1 ∨ t = 2)))
          let flag := if hold then 2 else if a > b then 1 else 0
          emit "nhimonths" [t,r,a,m,flag,nhiSpan a b,(a+3)%12+1,(b+2)%12+1]
  for n in [:4] do
    for d in [:3] do
      for m in [:3] do
        emit "nhibill" [n,d,m,nhiNotice n d m,bit (decide (d = 1))]
  let samples := List.range 32 ++ [4999,5000,5001,29999,30000,30001,59999,60000,80000,9999999,10000000]
  for a in samples do
    for p in samples do
      for d in samples do
        emit "nhibalance" [a,p,d,nhiOwing a p,nhiExcess a p,nhiOffset a p d,nhiReturn a p d,nhiRemaining a p d]

def compareExchange : IO Unit := do
  for p in [:3] do
    for n in [:40001] do
      emit "swapstay" [p,0,n,swapStay p 0 n,swapDaysLeft n]
  for p in [:7] do
    for c in [:4] do
      for n in [0,89,90] do
        if p ≥ 3 ∨ c ≠ 0 then emit "swapstay" [p,c,n,swapStay p c n,swapDaysLeft n]
  for id in [:38] do
    let origin : SwapOrigin := match id with
      | 37 => .unknown
      | 36 => .regular
      | 35 => .skillWaived
      | _ => .bothWaived
    for k in [:5] do
      emit "swapcheck" [id,k,swapChecks origin (decide (k = 0))]
  for a in [:51] do
    for b in [:101] do
      let gaps := swapGaps a b
      emit "swapmarks" [0,a,b,gaps.1,gaps.2,bit (swapBoth a b)]
    emit "swapmarks" [1,a,70,(swapGaps a 70).1,0,bit (swapBoth a 70)]
  for b in [:101] do
    emit "swapmarks" [2,45,b,0,(swapGaps 45 b).2,bit (swapBoth 45 b)]

def compareVisitors : IO Unit := do
  let countries : Array VisitState := #[.swiss, .german, .french, .belgian, .monaco, .taiwan, .other]
  let translations : Array VisitText := #[.authority, .consulate, .jaf, .zip, .support, .taa, .adac, .unlisted, .missing, .unknown]
  for i in [:countries.size] do
    let some s := countries[i]? | throw (IO.userError "issuer")
    for j in [:translations.size] do
      let some t := translations[j]? | throw (IO.userError "translator")
      emit "visitdocs" [i,j,visitTranslated s t]
  for a in [false,true] do
    for f in [false,true] do
      emit "visitdocs" [7,2*bit a+bit f,bit (visitTreaty a f)]
  for p in [:5] do
    for m in [:3] do
      for b in [:3] do
        for c in [:4] do
          emit "visituse" [p,m,b,c,visitUse p m b c]
  for i in [24000:24384] do
    for day in [1:monthSize i+1] do
      let a := firstOfMonth i + day - 1
      let previous := firstOfMonth (i-11)
      let issueDay := min day (monthSize (i-2))
      let issue := firstOfMonth (i-2) + issueDay - 1
      let idpEnd := advanceMonths (i-2) issueDay 12
      let directEnd := advanceMonths i day 12
      let oldEnd := advanceMonths (i-11) 1 12
      for mode in [:4] do
        let registered := decide (mode ≠ 0)
        let months := if mode = 1 then 3 else 2
        let some start := visitBase registered months (some previous) a | throw (IO.userError "start")
        let l := if start = a then directEnd else oldEnd
        let paper := if mode = 3 then a+120 else idpEnd
        emit "visitperiod" [mode,a,previous,issue,start,l,paper,visitThrough l paper]
      emit "visitperiod" [5,a,a+120,visitThrough directEnd (visitExpiry false idpEnd (a+120))]
      for delta in [:3] do
        let issued := directEnd + delta - 1
        emit "visitperiod" [6,a,issued,bit (visitOverlap a issued directEnd (issued+364))]
  for n in [:6] do
    let a := firstOfMonth 24308
    emit "visitperiod" [4,n,a,(visitBase true n none a).getD 0]

def compareIDP : IO Unit := do
  let domestic : Array IDPDomestic := #[.passenger, .heavy, .eight, .five, .bike, .excluded, .special]
  for i in [:domestic.size] do
    let some c := domestic[i]? | throw (IO.userError "domestic class")
    for s in [:4] do
      for m in [false,true] do
        for t in [false,true] do
          emit "idpissue" [i,s,bit m,bit t,idpMark c (decide (s < 2)) m t]
  let events : Array IDPCause := #[.expiry, .lapse, .suspend, .reclaim]
  for j in [:events.size] do
    let some event := events[j]? | throw (IO.userError "cause")
    for away in [false,true] do
      for back in [false,true] do
        let act := idpAction event away back
        emit "idpreturn" [j,bit away,bit back,act.1,act.2]
  for h in [1, 30, 35, 44, 45, 46, 500] do
    for w in [1, 24, 34, 35, 36, 45, 500] do
      for age in [1:4] do
        for face in [1:4] do
          for note in [1:4] do
            emit "idpphoto" [h,w,age,face,note,idpPicture h w age face note]

def compareJobDaily : IO Unit := do
  for a in [29,30,44,45,59,60,64,65] do
    for w in [1:18222] do
      let selected := ebWage a w
      let band := if 60 ≤ a ∧ a < 65 ∧ 5480 ≤ selected ∧ selected ≤ 12120 then
                    if ebFirstNum selected < ebSecondNum selected then 1
                    else if ebSecondNum selected < ebFirstNum selected then 2 else 3
                  else 0
      emit "jobdaily" [0,a,w,ebCeil a,selected,ebDaily a w,band]
    for m in [1,96089,96090,164399,164400,200000,250000,300000,363600,404700,522001,546600,100000000] do
      let w := ebFixed (6*m)
      emit "jobdaily" [1,a,m,w,ebWage a w,ebDaily a w]
  for a in [29,59,60,64] do
    for x in [0,1,100000,600000,1200000] do
      for y in [1,119999,600000,1200000,1500123] do
        for d in [66,67,100,120,125,126,127,180,186] do
          let w := ebMixed x y d
          emit "jobdaily" [2,a,x,y,d,ebGuarantee x y d,w,ebDaily a w]

def compareRejob : IO Unit := do
  for n in [90,120,150,180,210,240,270,300,330,360] do
    for d in [0:n+1] do
      for age in [29,59,60,64] do
        for w in [2562,4001,5454,5455,6745,6746,7450] do
          emit "rejob" [n,d,age,w,reTier n d,reUsed age w,reAmount age w n d]
  -- A zero age here only tells the checker to leave the field absent.
  -- Both caps agree on 4,000 yen as proved by re_under_same.
  for (n,d) in [(90,90),(270,228),(270,178)] do
    emit "rejob" [n,d,0,4000,reTier n d,reUsed 59 4000,reAmount 59 4000 n d]

def compareWeekExtra : IO Unit := do
  for m in [0,1,419,420,479,480,481,540,600,1440] do
    for x in [0,1,419,420,479,480,481,540,600,1440] do
      for s in [0,1,179,180,479,480,481,600,1440] do
        for h in [0,1,240,480,481,1440] do
          let days := [m,x,x,x,x,s]
          emit "weekextra" [m,x,s,h,days.sum+h,days.sum,shiftDaily days,shiftWeekly days,
            shiftLegal days,shiftOrdinary days]

def compareMonthPay : IO Unit := do
  for b in [1,170000,192000,240000,300000,50000000] do
    for (year,m) in [(false,9600),(false,10200),(true,115200),(true,115201),(true,527040)] do
      let row := fun (k t h n : Nat) => do
        let period := if k == 3 then n else t+h
        let units := payUnits t h n
        let gross := 100*period + units
        let money := payNumerator b year
        emit "paymonth" [bit year,b,m,k,t,h,n,payFirst t,payOver t,period,
          money 60,money units,money gross,money (if k == 3 then units else gross),100*m]
      for t in [0,1,60,600,3599,3600,3601,3900,13020,44160] do
        for n in [0,min t 13020] do
          row 0 t 0 n
          row 1 0 t n
        for n in [0,1,min (t+480) 13020] do
          row 2 t 480 n
      for n in [0,1,60,600,9600] do
        row 3 0 0 n

def main (args : List String) : IO Unit := do
  compareMobile
  compareLicfine
  compareTerms
  compareLighting
  compareLanes
  compareCredits
  compareOffences
  compareVelocity
  compareSpacing
  comparePassing
  compareManoeuvres
  comparePensionRelief
  compareLoss
  compareTaito
  compareBilling
  compareExchange
  compareVisitors
  compareIDP
  compareJobDaily
  compareRejob
  compareWeekExtra
  compareMonthPay
  let [path, calendarPath] := args | throw (IO.userError "Expected two input paths")
  compareRoad
  compareRoadDuties
  compareDivorce
  compareResident
  compareWork
  compareBenefits
  compareParenting
  compareInheritanceTax
  compareSuccession
  compareMedical
  compareInsurance
  compareContracts
  comparePeriods
  compareHolidays calendarPath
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
    emit "tax" [k,income k,generalGift k,specialGift k,estateTax k,recovery k,nationalBeforeSettlement k]
  for k in [50001:1000001:137] do
    emit "estate" [k,estateTax k]
  for k in [99999,100000,100001,199999,200000,200001,299999,300000,300001,599999,600000,600001,1000000000] do
    emit "estate" [k,estateTax k]
  for i in [:367] do
    for days in [8,20] do
      emit "window" [i,days,inclusiveEnd i days]
  for x in [:5] do
    for y in [:11] do
      emit "lightphase" [x,y,straightLight x y]
  for x in [:8] do
    for y in [:13] do
      emit "speedlimit" [x,y,roadCeiling x y]
  for x in [:4] do
    for y in [:6] do
      emit "seatbelt" [x,y,buckle x y]
  for x in [:5] do
    for y in [:5] do
      emit "drivephone" [x,y,mobileUse x y]
  for x in [:7] do
    emit "drivealcohol" [x,alcoholParagraph x]
  for x in [:4] do
    for y in [:3] do
      emit "hardbrake" [x,y,suddenBrake x y]
  for x in [:5] do
    for y in [:3] do
      emit "sidebyside" [x,y,parallelRiding x y]
  for l in [1:201] do
    for w in [1:71] do
      for k in [:4] do
        emit "cyclefit" [l,w,k,cycleSize l w k]
  for x in [:5] do
    for y in [:4] do
      emit "cyclebrake" [x,y,cycleStopping x y]
  for x in [:3] do
    for y in [:5] do
      emit "cyclelamp" [x,y,cycleLighting x y]
  for x in [:4] do
    for y in [:6] do
      emit "cyclerear" [x,y,cycleRear x y]
  for x in [:4] do
    for y in [:4] do
      emit "cyclepath" [x,y,cycleWay x y]
  for x in [:4] do
    for y in [:4] do
      emit "cyclecross" [x,y,cycleCrossing x y]
  for x in [:3] do
    for y in [:4] do
      emit "cycleturn" [x,y,cycleCorner x y]
  -- Zero represents a hold. Add one to the limit in fourteenths to keep zero assist distinct.
  for speed in [1:201] do
    for kind in [:3] do
      let c := ((assist14 speed kind).map Nat.succ).getD 0
      emit "assistlimit" [speed,kind,c]
      if speed ≤ 25 then
        for percent in [:302] do
          emit "assistcheck" [speed,kind,percent,c,assistVerdict speed kind percent]
  for l in [1,115,189,190,191,9999] do
    for w in [1,46,59,60,61,9999] do
      for r in [1,300,599,600,601,1000000] do
        for v in [1,10,19,20,21,999] do
          for g in [:5] do
            emit "smallmotor" [l,w,r,v,g,smallStructure l w r v g]
  for x in [:3] do
    for y in [:131] do
      emit "smallage" [x,y,smallRider x y]
  for s in [:4] do
    for b in [:5] do
      for p in [:4] do
        emit "smallwalk" [s,b,p,smallSide s b p]
  for k in [:3] do
    for m in [:5] do
      emit "pedaluse" [k,m,pedalDuty k m]
  -- Enumerate consecutive amounts at small limits, realistic amounts and input bounds.
  for s in [:3] do
    for d in [1,2,3,9999,10000,10001,99999999,100000000] do
      for g in [1,9,10,11,199999,200000,200001,999999999,1000000000] do
        for a in [0,1,2,4999,5000,5001,49999999,50000000,50000001,1000000000] do
          for b in [0,1,2,4999,5000,5001,19999,20000,20001,99999999,100000000,100000001,1000000000] do
            emit "wagecut" [s,d,g,a,b,sanctionCode s d g a b,d/2,g/10,a-d/2,b-g/10]
  for k in [:3] do
    for m in [:4] do
      emit "workpenalty" [k,m,penaltyTerm k m]
    for b in [:6] do
      emit "paydeduct" [k,b,payException k b]
  for k in [:4] do
    for p in [:6] do
      emit "paycycle" [k,p,payDays k p]
    for o in [:4] do
      emit "dismissproof" [k,o,reasonRequest k o]
  for k in [:7] do
    for r in [:3] do
      emit "exitproof" [k,r,exitItem k r]
  for a in [:4] do
    for w in [:46] do
      emit "visitweeks" [a,w,appointmentWeeks a w]
    for b in [:4] do
      emit "pregend" [a,b,maternityRule a b]
  for k in [:6] do
    for m in [:4] do
      emit "sexbias" [k,m,sexArticle k m]
      for r in [:3] do
        emit "reportharm" [k,m,r,reportedHarm k m r]
  for a in [:3] do
    for b in [:3] do
      for c in [:3] do
        emit "powercheck" [a,b,c,environmentCount a b c]
        emit "customercheck" [a,b,c,environmentCount a b c]
    for r in [:4] do
      emit "bargain" [a,r,bargainLoss a r]
  for k in [:5] do
    for d in [:3] do
      for c in [:3] do
        emit "equalpart" [k,d,c,equalPart k d c]
    for m in [:4] do
      emit "explainpart" [k,m,explanationLaw k m]
      emit "unionharm" [k,m,unionLoss k m]
    for n in [1:101] do
      for y in [:n+2] do
        emit "strikevote" [k,n,y,strikeMajority k n y,strikeNeed n,strikeNeed n-y]
    for n in [9999999,10000000] do
      for y in [0,4999999,5000000,5000001,9999999,10000000] do
        emit "strikevote" [k,n,y,strikeMajority k n y,strikeNeed n,strikeNeed n-y]
  for p in [1,200000,1499999,1500000,1500001,1799999,1800000,1800001,19999999,20000000,20000001,50000000] do
    for m in [:4] do
      for o in [0,1,50000,100000,199999,200000,200001,500000] do
        for s in [0,1,100000,150000,199999,200000,200001,1500001] do
          for d in [0,1,299999,300000,300001,800000] do
            let cond1 := m = 1 ∧ o ≤ 200000 ∧ 1500000 < p ∧ p ≤ 20000000 ∧ s ≤ p
            emit "payfile" [p,m,o,s,d,payExemption p m o s d,if cond1 then s+o+1 else 0, if cond1 ∧ s+o>200000 then d+1500000 else 0]
  for k in [:4] do
    for p in [1,100000,1300000,3500000,3999998,3999999,4000000,4000001,4000002] do
      for o in [0,1,2,50000,150000,199999,200000,200001,500000] do
        emit "pensionfile" [k,p,o,publicExemption k p o,0,0]
    for i in [:6] do
      emit "townfile" [k,i,separateLocal k i,0,0]
    for y in [2022:2027] do
      emit "fileday" [k,y,if k=0 then 1 else 2,marchEnd y,0]
  for p in [1,600000,19999999,20000000,20000001,30000000,50000000] do
    for j in [:6] do
      for f in [:3] do
        emit "yearadjust" [p,j,f,decemberAdjust p j f,0,0]
  for r in [:5] do
    for n in [1,2,4,5,6,7,2500] do
      for a in [:4] do
        emit "onestop" [r,n,a,donationRoute r n a,0,0]
    for s in [0,1,100000,199999,200000,200001,300000,10000000000] do
      for c in [0,1,99999,100000,200000,200001,800000,10000000000] do
        let diff := miscBalance s c
        emit "sideprofit" [r,s,c,if r = 0 then 1 else 2,diff.natAbs,if diff < 0 then 1 else 0]
  for w in [:3] do
    for c in [:4] do
      emit "acccover" [w,c,workCause w c,0,0,0,0,0,0,0]
      emit "accmed" [w,c,treatmentPaper w c,if c = 0 then 1 else 0,0,0,0,0,0,0]
    for a in [:3] do
      for n in [1:366] do
        for p in [:2] do
          for b in [4350,4351,6521,6522,6523,6524,6525,9999,10000,10000000] do
            let total := if p = 1 then insurancePart n * combinedLoss b else 0
            emit "accdays" [w,a,n,p,b,lostWork w a,waitPart n,insurancePart n,
              companyPart w n,replacement b,lossBonus b,combinedLoss b,total]
    for m in [8:13] do
      for start in [395650,400000] do
        for n in [:401] do
          let p := start + n
          emit "accbase" [w,m,p,if w = 0 then 1 else 2,summerDays m,ceilingWage m p,
            protectedWage m p,0,0,0,0]
    for n in [:366] do
      for m in [1:13] do
        let endMonth := injuryMonthEnd m
        emit "injuryreport" [w,n,m,injuryWhen w n,if endMonth = 13 then 1 else endMonth,
          if endMonth = 13 then 1 else 0,0,0,0,0,0]
  for j in [:4] do
    for s in [:6] do
      emit "commuteway" [j,s,journeyPoint j s,0,0,0,0,0,0,0]
    for b in [4350:15551] do
      let basis := if j = 0 then b else 0
      emit "accpay" [j,b,dayBasis j,replacement basis,lossBonus basis,combinedLoss basis,0,0,0,0]
  for k in [:5] do
    emit "accassist" [k,companyHelp k,0,0,0,0,0,0,0]
    for h in [:3] do
      for c in [1:306] do
        emit "acccharge" [k,h,c,chargePlan k h,if k = 0 then oneCharge h c else 0,
          if h = 1 then 100 else 200,0,0,0,0,0]
  for k in [:7] do
    emit "accclaim" [k,if insuranceYears k = 0 then 2 else 1,insuranceYears k,
      if k ≥ 4 then k-1 else k,0,0,0,0,0]
  for k in [7:10] do
    emit "accclaim" [k,k,insuranceYears 0,insuranceYears 1,insuranceYears 2,
      insuranceYears 3,insuranceYears 4,insuranceYears 5,0]
  for s in [:8] do
    for p in [:4] do
      for u in [:3] do
        for n in [49900:50101] do
          emit "svcqual" [s,p,n,u,qualifiesTerm s p n u,0,0]
        for n in [0,1,10,100000000] do
          emit "svcqual" [s,p,n,u,qualifiesTerm s p n u,0,0]
    for p in [:3] do
      for a in [:2] do
        for t in [0,1,49999,50000,50001,100000,100001,200000,200001,250000,250001,100000000] do
          for u in [0,1,2,10000,10001,200000,200001,100000000] do
            for m in [0,1,19999,20000,20001,49999,50000,50001,100000000] do
              let x := if p = 0 then 0 else lateExitCap s (t-u) m
              let z := if p = 0 then 10 * earlyExitCap s else lateExitTotal s t u m
              emit "svcfee" [s,p,t,u,m,a,exitCheck s p t u a,x,z]
  for c in [:3] do
    for v in [:4] do
      for a in [:2] do
        emit "svcquit" [c,v,a,continuingExit c v a,0,0]
      for price in [1:6001] do
        emit "cashsale" [c,v,price,lowExchange c v price,0,0]
    for i in [:5] do
      for a in [:2] do
        emit "coolnotice" [c,i,a,sentWithdrawal c i a,0,0]
        emit "coolcost" [c,i,a,costOfWithdrawal c i a,0,0]
      for v in [:4] do
        emit "unordered" [i,c,v,oneSidedOffer i c v,0,0]
        emit "svcgoods" [v,c,i,relatedExit v c i,0,0]
    for p in [:4] do
      for o in [:4] do
        emit "visitkind" [p,o,c,visitContract p o c,0,0]
  for a in [:3] do
    for b in [:5] do
      for c in [:3] do
        emit "crashcase" [a,b,c,roadDamage a b c]
  for a in [:5] do
    for b in [:3] do
      for c in [:3] do
        emit "crashaid" [a,b,c,roadHelp a b c]
  for a in [:4] do
    for b in [:3] do
      emit "crashreport" [a,b,roadReport a b]
  for a in [:4] do
    for b in [:4] do
      emit "crashwait" [a,b,roadDirection a b]
  for a in [:6] do
    for b in [:3] do
      for c in [:5] do
        emit "crashresume" [a,b,c,roadContinue a b c]
  for a in [:4] do
    for b in [:4] do
      emit "crashride" [a,b,stopPassenger a b]
  for a in [:5] do
    for b in [:4] do
      for c in [:3] do
        emit "crashcert" [a,b,c,incidentApplication a b c]
  for a in [:3] do
    for b in [:5] do
      emit "crashyears" [a,b,incidentTime a b]
  for a in [:4] do
    for b in [:3] do
      for c in [:3] do
        emit "crashnet" [a,b,c,incidentOnline a b c]
  for a in [:4] do
    for b in [:3] do
      for c in [:4] do
        emit "renewterm" [a,b,c,licenceYears a b c]
  for a in [:4] do
    for b in [:3] do
      emit "renewsenior" [a,b,licenceCourse a b]
  for a in [:4] do
    for b in [:3] do
      emit "renewmind" [a,b,licenceMind a b]
  for a in [:4] do
    for b in [:3] do
      for c in [:3] do
        emit "renewskill" [a,b,c,licenceSkill a b c]
  for a in [:5] do
    for b in [:4] do
      for c in [:9] do
        emit "renewaway" [a,b,c,licenceAway a b c]
  for a in [:7] do
    for b in [:3] do
      emit "renewearly" [a,b,licenceEarly a b]
  for a in [:4] do
    for b in [:3] do
      emit "renewpair" [a,b,licenceBoth a b]
  for a in [:4] do
    for b in [:5] do
      emit "renewexpire" [a,b,licenceLapsed a b]
  for a in [:4] do
    for b in [:7] do
      emit "liccarry" [a,b,licenceCarry a b]
  for a in [:4] do
    for b in [:5] do
      for c in [:3] do
        emit "licshow" [a,b,c,licenceShow a b c]
  for a in [:5] do
    for b in [:8] do
      emit "licreissue" [a,b,licenceReissue a b]
  for a in [:6] do
    emit "licfound" [a,licenceFound a]
  for a in [:4] do
    for b in [:4] do
      for c in [:4] do
        emit "licaddress" [a,b,c,licenceNotify a b c]
  for a in [:5] do
    for b in [:5] do
      emit "licquit" [a,b,licenceQuit a b]
  for a in [:14] do
    for b in [:13] do
      emit "licpartial" [a,b,licenceExchange a b]
  for a in [:5] do
    for b in [:3] do
      for c in [:3] do
        for d in [:3] do
          emit "licproof" [a,b,c,d,licenceHistory a b c d]
  for a in [:5] do
    for b in [:5] do
      for c in [:3] do
        for d in [:3] do
          emit "licagain" [a,b,c,d,licenceAgain a b c d]
  for a in [:4] do
    for b in [:6] do
      for c in [:3] do
        emit "lictemp" [a,b,c,licenceTemporary a b c]
  for a in [:6] do
    for b in [:3] do
      emit "licerasure" [a,b,licenceErase a b]
  for g in [:6] do
    emit "lessontime" [g,courseMinutes g]
    for t in [:6] do
      for r in [:4] do
        for l in [:4] do
          emit "lessonready" [g,t,r,l,courseOnline g t r l]
  for p in [:5] do
    for a in [:3] do
      emit "lessonafter" [p,a,courseCompletion p a]
      for b in [:3] do
        emit "lessonskip" [p,a,b,courseWaiver p a b]
  for p in [:3] do
    for g in [:6] do
      for m in [:4] do
        for h in [:5] do
          let base := coursePrice p g m h
          let alt := courseAlt p g m h
          let renewal := if base > 0 then courseRenew h else 0
          let other := if alt > 0 then courseSum p g 1 h else 0
          emit "lessonfee" [p,g,m,h,base,renewal,courseSum p g m h,alt,other,
            if alt > 0 then base - alt else 0]
  for mon in [24276:24312] do
    for d in [1:monthSize mon + 1] do
      for c in [0,1,10,15,20,25,28] do
        let m := payCut mon d c
        let after := if c = 0 then firstOfMonth (m+1) else firstOfMonth m + c
        let start := if c = 0 then firstOfMonth (m-2) else firstOfMonth (m-3) + c
        emit "avgspan" [firstOfMonth mon + d - 1,c,start,after - 1,after - start]
  for i in [:12] do emit "wageitem" [i,wageClass i]
  for s in [1:93] do
    for f in [0,1,21000,100000000] do
      if f > 0 then emit "avgwage" [f,0,s,0,cashOrdinary f 0 s,0,cashDaily f 0 s 0]
      for d in [1:s+1] do
        for v in [12345,393600,100000000] do
          emit "avgwage" [f,v,s,d,cashOrdinary f v s,cashMinimum f v s d,cashDaily f v s d]
  for yen in [1,5990,9173,10002,100000000] do
    for c in [:100] do
      let t := yen * 100 + c
      for n in [1,2,3,7,20,31,90,366] do
        emit "offamount" [yen,c,n,fullStopPay t n]
      for n in [:32] do
        emit "fireamount" [yen,c,n,shortPay t n]
  for w in [:3] do
    for r in [:8] do
      for p in [:4] do
        for n in [1,6,7,8] do
          emit "advancepay" [w,r,p,n,wageEarly w r p n]
  for w in [:4] do
    for b in [:4] do
      for f in [:5] do emit "fundcase" [w,b,f,wageGate w b f]
  for k in [:4] do
    for form in [:3] do
      for staff in [0,49,50,51,99,100,101,299,300,301] do
        for c in [0,49999999,50000000,50000001,99999999,100000000,100000001,299999999,300000000,300000001] do
          emit "fundsize" [k,form,staff,c,wageSize k form staff c]
  for mon in [2023*12:2026*12] do
    for d in [1:monthSize mon + 1] do
      let eventDay := firstOfMonth mon + d - 1
      for k in [:3] do
        let span := wageMonths k
        emit "fundwhen" [k,eventDay,span,excludeInitial mon d span]
      if d ≤ monthSize (mon-6) then
        let a := firstOfMonth (mon-6) + d - 1
        let b := advanceMonths (mon-6) d 24
        for t in [a-1,a,b,b+1] do
          emit "fundend" [eventDay,t,a,b,(wageLeft a b t).toNat]
        let claim := eventDay + 23
        for t in [a-1,a,claim-1,claim] do
          emit "funditem" [eventDay,t,a,claim,(wageDue a claim t).toNat]
      else
        emit "fundend" [eventDay,eventDay,0,0,2]
        emit "funditem" [eventDay,eventDay,0,eventDay+23,2]
  for age in [:131] do
    for x in [0,1,19999,20000,20001,20002,20003,20004,1099999,1100000,1100001,2199999,2200000,2200001,3699999,3700000,3700001,500000000] do
      emit "fundsum" [age,x,wageCeiling age,guarantee age x]
  for leftDay in [:18] do
    for dueDay in [:18] do
      for finish in [:30] do
        let days := lateWageDays leftDay dueDay finish
        let principal := 1 + (leftDay+2) * (dueDay+11) * 903
        emit "paylate" [leftDay,dueDay,finish,principal,days,wageDailyUnits principal days]
  for k in [:3] do
    for n in [1:5001] do
      let p := 1000000 * k + n
      emit "fundtax" [k,p,retirementWithheld p]
  for pay in [0,1,999,150000,162500,1000000000] do
    for pen in [0,200,30000,150000,1000000000] do
      for own in [0,100,70000,1000000000] do
        for y in [0,1,70000,250000,1000000000] do
          let t := taxNoticeTotal pay pen own
          emit "resmatch" [y,pay,pen,own,t,t-y,y-t]
  for i in [1:10001] do
    let annual := 100*i
    let a := annuityHalf annual
    let s := annual - a
    emit "resstart" [annual,s,a,s-ownAug s,ownAug s,pensionFirst a,pensionRegular a]
    emit "resprior" [annual,a,pensionFirst a,pensionRegular a]
  for age in [:131] do
    for r in [:3] do
      for amt in [0,179999,180000,180001,1000000000] do
        for c in [:3] do
          for s in [:4] do
            emit "resqual" [age,r,amt,c,s,pensionQual age r amt c s]
  for k in [:3] do emit "resmove" [k,pensionAtMove k]
  for d in [:365] do
    for base in [300,10000,84000] do
      for rem in [0,100,200] do
        let oct := base+rem
        for a in [0,100,200,oct,oct+100,oct+base,oct+base*2+100,oct+base*3,1000000000] do
          let times := pensionChanges d
          let dec := if times == 2 then decAdjusted (a-oct) else base
          let feb := if times == 2 then febAdjusted (a-oct) else if times == 1 then a - oct - dec else base
          let total := oct + dec + feb
          emit "resadjust" [d,base,oct,a,dec,feb,times,a-total,total-a]

  for m in [1970*12:2000*12] do
    for d in [1:monthSize m + 1] do
      let start := careMonth m d
      let n := careMonthsLeft start
      emit "careturn" [firstOfMonth m+d-1,advanceMonths m d 780,
        firstOfMonth start,firstOfMonth (start+n)-1,n]
  for m in [2024*12:2032*12] do
    for d in [1:monthSize m + 1] do
      let t := firstOfMonth m+d-1
      emit "nhistart" [t,inclusiveEnd t 14]
      emit "nhiexit" [t,finalNhiUse t,statutoryNhiLoss t]
      for k in [:3] do
        let a := voluntaryLoss k (advanceMonths m d 24) (firstOfMonth (m+1)-1) t
        emit "volend" [k,t,a-1,a]
  for m in [2024*12+9:2035*12+9] do
    for d in [1:monthSize m + 1] do
      let birth := firstOfMonth m+d-1
      emit "childdrop" [birth,firstOfMonth (reducedFrom m)]
      for n in [0,1,7,14,15,16,27] do
        let crossed := decide (birth+n ≥ firstOfMonth (m+1))
        let first := raisedFrom m (m + bit crossed) n
        emit "childmore" [birth,birth+n,birth+15,bit (lateFiling birth (birth+n) crossed),firstOfMonth first]
  for m in [2007*12:2012*12] do
    for d in [1:monthSize m + 1] do
      let born := firstOfMonth m+d-1
      let base := schoolYear (m / 12) (m % 12 + 1) d
      let last := firstOfMonth ((base+18)*12+3)-1
      let cap := firstOfMonth ((base+22)*12+3)-1
      for t in [last,last+1,cap,cap+1] do
        for c in [false,true] do
          for b in [false,true] do
            emit "childrank" [born,t,bit c,bit b,siblingBand t last cap c b,last,cap]
  for r in [:5] do
    for v in [:3] do
      emit "parkamount" [r,v,parkedFee r v]
  for t in [firstOfMonth (2024*12):firstOfMonth (2032*12)] do
    emit "parkday" [t,t+1,markEnd t]
  for h in [:6] do
    for n in [:10] do
      for v in [:3] do
        emit "parkuse" [h,n,v,useThreshold h,if useThreshold h ≤ n then useCeiling v else 0]
  for s in [:4] do
    for e in [:4] do
      emit "parkcredit" [s,e,parkingRelief s e]
  for m in [0,1,999,1998,1999,2000,2001,2002,20000,3000000] do
    for b in [:16] do
      let ok := garageConditions m (b%2 == 1) (b/2%2 == 1) (b/4%2 == 1) (b/8 == 1)
      emit "garagefit" [m,b,bit (m ≤ 2000),bit ok]
  for i in [false,true] do
    for e in [:5] do
      let act := regGarage i e
      emit "garageproof" [bit i,e,act,garageSpan act]
    for e in [:3] do
      if i || e != 2 then
        let act := lightGarage i e
        emit "garagekei" [bit i,e,act,garageSpan act]
  for p in [:6] do
    emit "garagearea" [p, bit (garageRegion p), bit (lightRegion p), bit (streetRegion p)]
  for m in [:1441] do
    for n in [0, min 479 m, min 480 m, m] do
      emit "roadtime" [m,n,0,bit (streetBan false m n)]
    emit "roadtime" [m,0,1,bit (streetBan true m 0)]
  for w in [false,true] do
    for k in [:3] do
      let o := decide (k = 0)
      for b in [9, 10, 100, 400, 1480, 1800, 1999, 2500, 3400, 5000, 6000, 12000] do
        let edge := cargoSide o w b
        let ends := [0, 1, 149, 150, 151, 299, 300, 301, edge-1, edge, edge+1]
        for a in ends do
          for c in ends do
            emit (if w then "loadwidth" else "loadlength") [k,b,a,c,cargoSize o b,edge,
              bit (cargoPass o w b (b+a+c) a c)]
  for k in [:5] do
    for v in [3800,3801,4000,4099,4100] do
      let cap := cargoHeight k v
      for b in [0,400,1200,1550,1800] do
        for h in [cap-b-1,cap-b,cap-b+1] do
          emit "loadheight" [k,v,b,h,cap,cap-b,bit (decide (h ≤ cap-b))]
  for k in [:6] do
    for m in [2,30,350,1500,2000,5000,10000] do
      let g := cargoWeight k m
      for n in [1,g-1,g,g+1,g+999] do
        emit "loadmass" [k,m,n,g,n-g]
  for r in [:4] do
    for c in [:5] do
      for p in [:(if copiesNeed r c then 5 else 1)] do
        emit "copyrequest" [r,c,p,bit (copiesNeed r c),copiesRoute r c p]
  for k in [:6] do
    for i in [:4] do
      emit "copyentry" [k,i,copiesMark k i]
  for f in [false,true] do
    for a in [:(if f then 7 else 5)] do
      let recOK := a < (if f then 3 else 1)
      for b in [:(if recOK then (if f then 7 else 5) else 1)] do
        let applyOK := recOK ∧ b < (if f then 3 else 2)
        for c in [:(if applyOK then 3 else 1)] do
          emit (if f then "familywide" else "copywide") [a,b,c,bit (decide recOK),bit (decide applyOK),copiesDesk f a b c]
  emit "jobshift" [0,0,0]
  for age in [:131] do
    emit "jobletter" [2,age,empAttach true age]
  for q in [0,1] do
    emit "jobletter" [q,0,empAttach false 0]
  for q in [3,4] do
    emit "jobletter" [q,0,empGive (decide (q = 4))]
  emit "jobletter" [5,0,2]
  for k in [:3] do
    let s := decide (k = 1)
    let d := decide (k = 2)
    emit "examtime" [k,occFreq s d,bit (s || d),if s then occFreq false false else 0]
  for k in [:5] do
    let items := occItems (decide (1 < k)) (decide (2 < k)) (decide (2 < k)) (decide (k = 4))
    emit "examentry" [k,bit items.1,bit items.2]
  for s in [false,true] do
    for m in [0,5,6,12] do
      let openTerm := decide (m = 0)
      if occTenure s openTerm m then
        for n in [4:3001] do
          let low := occWeek n
          for h in [low-1,low,low+1] do
            emit "exampart" [bit s,m,n,h,occLimit s,low,bit (occPart s openTerm m h n)]
      else emit "exampart" [bit s,m,0,0,occLimit s,0,0]
  for n in [1:501] do
    emit "examreport" [0,n,bit (occFile true false n)]
  emit "examreport" [1,0,bit (occFile true true 0)]
  emit "examreport" [2,0,bit (occFile false false 0)]
  for k in [:3] do
    emit "examrecord" [k,5,occAdvice (decide (k = 2))]
    emit "restspace" [k,bit (occOutside (decide (k = 0)) (decide (k = 2)))]
  for o in [false,true] do
    for n in [1:101] do
      for w in [:(if occAsk n then n+1 else 1)] do
        emit "liespace" [bit o,n,w,bit (occAsk n),bit (occBed n w)]
    for k in [:4] do
      emit "napspace" [bit o,k,bit (occSleep (decide (k % 2 = 1)) (decide (k ≥ 2)))]
    for k in [:3] do
      emit "standseat" [bit o,k,bit (occChair (decide (k > 0)) (decide (k = 2)))]
  for y in [:126] do
    for m in [:10] do
      for s in [:5] do
        for c in [:4] do
          for a in [:3] do
            emit "ticketperson" [y,m,s,c,a,ticketPerson y m s c a]
  for i in [:5] do
    for r in [:3] do
      emit "ticketnotice" [i,r,ticketNotice i r]
  for k in [:4] do
    for p in [:4] do
      emit "ticketsend" [k,p,ticketPost k p]
  for k in [:6] do
    match ticketAfter k with
    | some (p,r,o) => emit "ticketcredit" [k,1,p,r,o]
    | none => emit "ticketcredit" [k,0,0,0,0]
  for p in [0,1,123,59999,60000,60001,99999,100000,100001,1999999,2000000,
      2000001,2099999,2100000,2100001,1000000000] do
    for i in [0,1,19,20,21,1200000,1200001,1999980,1999999,2000000,2000001,1000000000] do
      match medExact p i with
      | none => emit "medcost" [p,i,0,0]
      | some v => emit "medcost" [p,i,1,v]
  for c in [0,1,50000,99999,100000,100001,999999999,1000000000] do
    for b in [0,1,49999,50000,50001,99999,100000,100001,1000000000] do
      for u in [0,1,13560,50000,100000,1000000000] do
        emit "mednet" [c,b,u,medNet c b u,min b c]
        emit "mednotice" [c,b,u,medPaid c b u]
  for a in [:4] do
    for k in [:2] do
      for p in [0,1,11999,12000,12001,40000,50000,99999,100000,100001,1000000000] do
        emit "medotc" [a,k,p,medAction a k,medOTC p]
  for k in [:5] do
    match medPaper k with
    | some (a,y) => emit "medfile" [k,1,a,y]
    | none => emit "medfile" [k,0,0,0]
    for p in [:3] do
      emit "meditem" [k,p,medKind k p]
  for m in [:4] do
    for n in [:4] do
      for a in [:3] do
        emit "medvisit" [m,n,a,medTravel m n a]
  emit "mednotice" [176584,153300,13560,medPaid 176584 153300 13560]
  for a in [:126] do
    for t in [:4] do
      for c in [:3] do
        for p in [:3] do
          emit "wardencard" [a,t,c,p,wardCard a t c p]
  for j in [:3] do
    for y in [:101] do
      match wardYears j y with
      | none => emit "wardencareer" [j,y,2,0]
      | some (v,n) => emit "wardencareer" [j,y,v,n]
  for d in [:4] do
    for r in [:4] do
      let v := wardPaper d r
      emit "wardendoc" [d,r,v,(wardPhotos v).getD 0]
  for a in [:3] do
    for b in [:3] do
      emit "wardencourse" [a,b,wardCheck a b]
      for c in [:4] do
        for d in [:3] do
          for e in [:3] do
            emit "wardenwork" [a,b,c,d,e,wardField a b c d e]
            if c < 3 then
              for f in [:3] do
                let v := wardFirm a b c d e f
                emit "wardencorp" [a,b,c,d,e,f,v,wardCycle v]
  for d in [20544:23466] do
    let b := payRun true d
    let r := payRun false d
    emit "ticketdays" [0,d,d,0,d,d,b.1,b.2]
    emit "ticketdays" [1,d,d,0,d,d,r.1,r.2]
    for j in [:15] do
      let s := d + 7
      let a := d + j
      let effective := payDate s a
      for release in [none, some (d + 25)] do
        let some base := payFrom s a release
          | throw (IO.userError "Missing payment date")
        let w := payRun false base
        emit "ticketdays" [2,s,a,release.getD 0,effective,base,w.1,w.2]
  for state in [:3] do
    emit "ticketdays" [3,state,payBlue state]
  for k in [:3] do
    for w in [:5] do
      for t in [:2] do
        emit "ticketslip" [k,w,t,paySlip k w t]
  for k in [:4] do
    for p in [:3] do
      emit "ticketpay" [k,p,payOnce k p]
  for b in [:2] do
    for s in [:6] do
      for r in [:5] do
        emit "ticketcase" [b,s,r,payBar b s r]
