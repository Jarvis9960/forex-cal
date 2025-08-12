import React from 'react'

const PAIRS = ['EUR/USD','GBP/USD','USD/JPY','GBP/JPY','AUD/USD','USD/CHF']
const ACCOUNT_CURRENCIES = ['USD','EUR','JPY']

export default function CurrencyForm({ state, update, exchangeRates, setState }) {
  return (
    <div>
      <h2 className="text-md font-medium mb-3">Trade inputs</h2>

      <div className="grid grid-cols-1 gap-4">
        <label>
          <div className="text-sm text-gray-700 mb-1">Currency pair</div>
          <select value={state.pair} onChange={e => update({ pair: e.target.value })} className="w-full p-3 border rounded">
            {PAIRS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>

        <label>
          <div className="flex justify-between text-sm"><span className="text-gray-700">Account currency</span><span className="text-xs text-gray-400">Used to convert pip value</span></div>
          <select value={state.accountCurrency} onChange={e => update({ accountCurrency: e.target.value })} className="w-full p-3 border rounded">
            {ACCOUNT_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>

      </div>
    </div>
  )
}
