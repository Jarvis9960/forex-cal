import React from 'react'
import { calculatePipValue, calculateMarginRequired, pipsToPriceDelta, priceFromPips } from '../lib/calculations'

export default function ResultsPanel({ state, rates }) {
  return (
    <div>
      <div className="text-sm text-gray-500">Pip and margin info will be shown here.</div>
      <div className="mt-4">
        <pre className="text-xs bg-gray-100 p-3 rounded">{JSON.stringify(state, null, 2)}</pre>
      </div>
    </div>
  )
}
