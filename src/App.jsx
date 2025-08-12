
import React, { useMemo, useState } from 'react'
import sampleRates from './lib/sampleRates'
import {
  calculatePipValue,
  pipsToPriceDelta,
  convertPropToReal,
  computePLFromPips,
  pipSize
} from './lib/calculations'
import './App.css'

function formatNum(n, d=5) {
  if (!Number.isFinite(Number(n))) return '—'
  return Number(Number(n)).toFixed(d)
}

export default function App() {
  // Overall state (reflects sheet)
  const [pair, setPair] = useState('EUR/USD')
  const [accountCurrency, setAccountCurrency] = useState('USD')
  const [rates] = useState(sampleRates)

  // STEP 1 - commission
  const [commissionPF, setCommissionPF] = useState(5)
  const [commissionReal, setCommissionReal] = useState(7)

  // Journal & phases (Phase 1 / Phase 2) and trades (1st / 2nd)
  const [phase, setPhase] = useState('Phase 1') // 'Phase 1' | 'Phase 2'
  const [tradeNumber, setTradeNumber] = useState(1) // 1 or 2
  // Journal matrix - track if trade entered in prop/real
  const [journal, setJournal] = useState({
    'Phase 1': { '1': { prop: false, real: false }, '2': { prop: false, real: false } },
    'Phase 2': { '1': { prop: false, real: false }, '2': { prop: false, real: false } }
  })
  const [firstTradeWasLoss, setFirstTradeWasLoss] = useState(false)

  // Step 3 - lots & open prices
  const [lotPF, setLotPF] = useState(10)
  const [propOpen, setPropOpen] = useState(1.15001)
  const [lotReal, setLotReal] = useState(1.32)
  const [realOpen, setRealOpen] = useState(1.15003)

  // Step 4 - real AC selector buy/sell
  const [direction, setDirection] = useState('Buy') // 'Buy' | 'Sell'

  // Step 5 - Prop TP/SL pips
  const [propTPpips, setPropTPpips] = useState(22)
  const [propSLpips, setPropSLpips] = useState(10)

  // Derived values
  const spread = useMemo(() => Number(realOpen) - Number(propOpen), [realOpen, propOpen])
  const pipInfo = useMemo(() => calculatePipValue(pair, 1, accountCurrency, rates), [pair, accountCurrency, rates])
  const pipPerPip1lot = pipInfo.value

  // PROPFIRM TP/SL prices
  const propDeltaTP = pipsToPriceDelta(pair, propTPpips)
  const propDeltaSL = pipsToPriceDelta(pair, propSLpips)
  const propTPPrice = direction === 'Buy' ? Number(propOpen) + propDeltaTP : Number(propOpen) - propDeltaTP
  const propSLPrice = direction === 'Buy' ? Number(propOpen) - propDeltaSL : Number(propOpen) + propDeltaSL

  // PROP $ values
  const propTP_PL = computePLFromPips(propTPpips, pipPerPip1lot, lotPF, commissionPF)
  const propSL_PL = computePLFromPips(-propSLpips, pipPerPip1lot, lotPF, commissionPF)

  // STEP 6: Spread & higher/lower sides on PF and Real
  const propHigher = Math.max(propTPPrice, propSLPrice)
  const propLower = Math.min(propTPPrice, propSLPrice)
  const propSpreadRange = propHigher - propLower

  // convert prop to real using spread between opens
  const realTPPrice = convertPropToReal(propTPPrice, spread, direction)
  const realSLPrice = convertPropToReal(propSLPrice, spread, direction)

  const realHigher = Math.max(realTPPrice, realSLPrice)
  const realLower = Math.min(realTPPrice, realSLPrice)
  const realSpreadRange = realHigher - realLower

  const realTPpips = Math.abs((realTPPrice - Number(realOpen)) / pipSize(pair))
  const realSLpips = Math.abs((realSLPrice - Number(realOpen)) / pipSize(pair))

  const pipInfoReal = calculatePipValue(pair, 1, accountCurrency, rates)
  const realTP_PL = computePLFromPips(realTPpips, pipInfoReal.value, lotReal, commissionReal)
  const realSL_PL = computePLFromPips(-realSLpips, pipInfoReal.value, lotReal, commissionReal)

  // Journal helpers
  function toggleJournalCell(phaseName, tradeIdx, which) {
    setJournal(j => {
      const copy = JSON.parse(JSON.stringify(j))
      copy[phaseName][String(tradeIdx)][which] = !copy[phaseName][String(tradeIdx)][which]
      return copy
    })
  }

  function clearIfFundedOrLoopOver() {
    // This clears journal entries for current phase and trade
    setJournal(j => {
      const copy = JSON.parse(JSON.stringify(j))
      copy[phase][String(tradeNumber)] = { prop: false, real: false }
      return copy
    })
  }

  function markEnteredInPropIfLoss() {
    // If tradeNumber is 1, and user indicated firstTradeWasLoss, then set journal prop true; otherwise leave false
    if (tradeNumber === 1 && firstTradeWasLoss) {
      setJournal(j => {
        const copy = JSON.parse(JSON.stringify(j))
        copy[phase]['1'].prop = true
        return copy
      })
    }
  }

  return (
    <div className="min-h-screen p-6 bg-white">
      <div className="max-w-[1200px] mx-auto">
        

        {/* STEP 1 - Commission */}
        <section className="mb-4 border rounded p-4 grid grid-cols-12 gap-4 items-center">
          <div className="col-span-2 font-medium">STEP 1</div>
          <div className="col-span-5">
            <div className="text-xs text-gray-600">COMMISSION ON P.F AC</div>
            <input className="w-28 p-2 border rounded bg-blue-50" value={commissionPF} onChange={e=>setCommissionPF(Number(e.target.value))} />
          </div>
          <div className="col-span-5">
            <div className="text-xs text-gray-600">COMMISSION ON REAL AC</div>
            <input className="w-28 p-2 border rounded bg-blue-50" value={commissionReal} onChange={e=>setCommissionReal(Number(e.target.value))} />
          </div>
        </section>

        {/* Journal + Phase selector (Step 2) */}
        <section className="mb-4 border rounded p-4 grid grid-cols-12 gap-4">
          <div className="col-span-12 font-medium">JOURNAL & PHASES (STEP 2)</div>
          <div className="col-span-6">
            <div className="flex items-center gap-3">
              <label className="text-sm">Phase</label>
              <select value={phase} onChange={e=>setPhase(e.target.value)} className="p-2 border rounded bg-white">
                <option>Phase 1</option>
                <option>Phase 2</option>
              </select>

              <label className="text-sm ml-4">Trade</label>
              <select value={tradeNumber} onChange={e=>setTradeNumber(Number(e.target.value))} className="p-2 border rounded bg-white">
                <option value={1}>1st Trade</option>
                <option value={2}>2nd Trade</option>
              </select>
            </div>

            <div className="mt-3 text-xs text-gray-700">Note: Enter the 1st trade in PROP side only if it's a loss.</div>
            <div className="mt-2 flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={firstTradeWasLoss} onChange={e=>setFirstTradeWasLoss(e.target.checked)} /> 1st trade was loss</label>
              <button className="ml-4 px-3 py-1 border rounded text-sm" onClick={markEnteredInPropIfLoss}>Enter 1st trade in PROP (if loss)</button>
              <button className="ml-2 px-3 py-1 border rounded text-sm bg-gray-100" onClick={clearIfFundedOrLoopOver}>Clear cells if funded / loop over</button>
            </div>
          </div>

          <div className="col-span-6">
            <div className="text-sm font-medium">Journal</div>
            <div className="grid grid-cols-4 gap-2 mt-2 text-xs">
              <div className="font-semibold">Phase</div><div className="font-semibold">Trade</div><div className="font-semibold">PROP</div><div className="font-semibold">REAL</div>
              {['Phase 1','Phase 2'].map(ph => (
                ['1','2'].map(tr => (
                  <React.Fragment key={`${ph}-${tr}`}>
                    <div className="text-xs">{ph}</div>
                    <div className="text-xs">{tr}st</div>
                    <div>
                      <input type="checkbox" checked={journal[ph][tr].prop} onChange={()=>toggleJournalCell(ph,tr,'prop')} />
                    </div>
                    <div>
                      <input type="checkbox" checked={journal[ph][tr].real} onChange={()=>toggleJournalCell(ph,tr,'real')} />
                    </div>
                  </React.Fragment>
                ))
              ))}
            </div>
          </div>
        </section>

        {/* STEP 3 - Lot & open prices */}
        <section className="mb-4 border rounded p-4 grid grid-cols-12 gap-4 items-center">
          <div className="col-span-12 font-medium">STEP 3 — LOTS & OPEN PRICES</div>

          <div className="col-span-6 bg-blue-50 p-3 rounded">
            <div className="text-xs font-medium">PROP FIRM</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <div>
                <div className="text-xs">LOT</div>
                <input className="w-full p-2 border rounded" type="number" value={lotPF} onChange={e=>setLotPF(Number(e.target.value))} />
              </div>
              <div>
                <div className="text-xs">P.F OPEN PRICE</div>
                <input className="w-full p-2 border rounded" type="number" step="0.00001" value={propOpen} onChange={e=>setPropOpen(Number(e.target.value))} />
              </div>
              <div>
                <div className="text-xs"> </div>
              </div>
            </div>
          </div>

          <div className="col-span-6 bg-blue-50 p-3 rounded">
            <div className="text-xs font-medium">REAL ACCOUNT</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <div>
                <div className="text-xs">LOT</div>
                <input className="w-full p-2 border rounded" type="number" value={lotReal} onChange={e=>setLotReal(Number(e.target.value))} />
              </div>
              <div>
                <div className="text-xs">REAL OPEN PRICE</div>
                <input className="w-full p-2 border rounded" type="number" step="0.00001" value={realOpen} onChange={e=>setRealOpen(Number(e.target.value))} />
              </div>
              <div>
                <div className="text-xs"> </div>
              </div>
            </div>
          </div>
        </section>

        {/* STEP 4 - Real Account selector Buy/Sell */}
        <section className="mb-4 border rounded p-4 grid grid-cols-12 gap-4 items-center">
          <div className="col-span-12 font-medium">STEP 4 — REAL AC</div>
          <div className="col-span-4">
            <div className="text-xs">Direction</div>
            <select className="w-full p-2 border rounded" value={direction} onChange={e=>setDirection(e.target.value)}>
              <option>Buy</option>
              <option>Sell</option>
            </select>
          </div>
          <div className="col-span-8 text-xs text-gray-600">
            Use the Real AC direction for mapping Prop TP/SL to Real TP/SL.
          </div>
        </section>

        {/* STEP 5 - Prop TP & SL */}
        <section className="mb-4 border rounded p-4">
          <div className="font-medium">STEP 5 — PROP FIRM TP / SL</div>
          <div className="mt-2 grid grid-cols-12 gap-4">
            <div className="col-span-3">
              <div className="text-xs">PROP FIRM TP (pips)</div>
              <input className="w-full p-2 border rounded bg-green-50" type="number" value={propTPpips} onChange={e=>setPropTPpips(Number(e.target.value))} />
              <div className="text-xs mt-2">PROP TP Price</div>
              <div className="font-mono">{formatNum(propTPPrice,5)}</div>
              <div className="text-xs mt-1">Value: {propTP_PL.formattedAfter}</div>
            </div>
            <div className="col-span-3">
              <div className="text-xs">PROP FIRM SL (pips)</div>
              <input className="w-full p-2 border rounded bg-red-50" type="number" value={propSLpips} onChange={e=>setPropSLpips(Number(e.target.value))} />
              <div className="text-xs mt-2">PROP SL Price</div>
              <div className="font-mono">{formatNum(propSLPrice,5)}</div>
              <div className="text-xs mt-1">Value: {propSL_PL.formattedAfter}</div>
            </div>

            <div className="col-span-6 p-3 border rounded bg-blue-50">
              <div className="text-xs font-medium">PIP INFO</div>
              <div className="mt-2 text-xs">Pip value (1 lot): {pipInfo.formatted}</div>
              <div className="mt-2 text-xs">For Prop lot ({lotPF}): {accountCurrency} {(pipPerPip1lot*lotPF).toFixed(2)} / pip</div>
            </div>
          </div>
        </section>

        {/* STEP 6 - Use exit calculator to find Real TP and SL */}
        <section className="mb-4 border rounded p-4">
          <div className="font-medium">STEP 6 — Use exit calculator to find Real TP and Real SL</div>

          <div className="mt-3 grid grid-cols-12 gap-3">
            <div className="col-span-6 p-3 border rounded bg-white">
              <div className="text-xs font-medium">PROP FIRM — Higher side / Lower side / Spread on P.F</div>
              <div className="mt-2 text-xs">Higher: <span className="font-mono">{formatNum(propHigher,5)}</span></div>
              <div className="mt-1 text-xs">Lower: <span className="font-mono">{formatNum(propLower,5)}</span></div>
              <div className="mt-1 text-xs">Spread on P.F: <span className="font-mono">{formatNum(propSpreadRange,5)}</span></div>
            </div>

            <div className="col-span-6 p-3 border rounded bg-white">
              <div className="text-xs font-medium">REAL AC — Higher side / Lower side / Spread on Real</div>
              <div className="mt-2 text-xs">Higher: <span className="font-mono">{formatNum(realHigher,5)}</span></div>
              <div className="mt-1 text-xs">Lower: <span className="font-mono">{formatNum(realLower,5)}</span></div>
              <div className="mt-1 text-xs">Spread on Real: <span className="font-mono">{formatNum(realSpreadRange,5)}</span></div>
            </div>
          </div>
        </section>

        {/* STEP 7 - Final Real AC TP / SL */}
        <section className="mb-6 border rounded p-4 grid grid-cols-12 gap-4">
          <div className="col-span-12 font-medium">STEP 7 — Final Real AC TP / SL</div>
          <div className="col-span-6 p-3 bg-green-100 rounded border">
            <div className="text-xs text-green-800 font-medium">REAL AC TP</div>
            <div className="mt-1 font-mono text-lg">{formatNum(realTPPrice,5)}</div>
            <div className="text-xs mt-1">Pips: {realTPpips.toFixed(2)}</div>
            <div className="text-xs mt-1">Value: {realTP_PL.formattedAfter}</div>
          </div>
          <div className="col-span-6 p-3 bg-red-100 rounded border">
            <div className="text-xs text-red-800 font-medium">REAL AC SL</div>
            <div className="mt-1 font-mono text-lg">{formatNum(realSLPrice,5)}</div>
            <div className="text-xs mt-1">Pips: {realSLpips.toFixed(2)}</div>
            <div className="text-xs mt-1">Value: {realSL_PL.formattedAfter}</div>
          </div>
        </section>

        
      </div>
    </div>
  )
}
