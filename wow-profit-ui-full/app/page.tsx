'use client';
import React, { useEffect, useState } from 'react';
import ProfitTable from '@/components/ProfitTable';
import { calcAll, fetchInputs } from '@/lib/api';

export default function Page() {
  const [inputsCount, setInputsCount] = useState<number>(0);
  const [rows, setRows] = useState([] as any[]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [ahCut, setAhCut] = useState(0.05);
  const [depositLoss, setDepositLoss] = useState(0);
  const [strategy, setStrategy] = useState<'price' | 'custom'>('price');

  const [priceMapText, setPriceMapText] = useState(`{\n  "Hammer": 1000,\n  "Blue": 2500,\n  "Bismuth": 120,\n  "Storm Dust": 20,\n  "Greater Shard": 200,\n  "Lesser Shard": 45,\n  "Crystal": 700\n}`);
  const [customCostsText, setCustomCostsText] = useState(`{\n  "Hammer": 1375\n}`);
  const [filters, setFilters] = useState<string[]>(['SHUFFLE','PROSPECTING','MILLING']);

  useEffect(() => {
    fetchInputs().then(d => setInputsCount(d.count)).catch(()=>{});
  }, []);

  const parseJSON = (txt: string, fallback: any) => { try { return JSON.parse(txt); } catch { return fallback; } };

  const run = async () => {
    setLoading(true); setError(null);
    try {
      const body = {
        price_map: { prices: parseJSON(priceMapText, {}) },
        profile: { ah_cut_pct: ahCut, deposit_loss_pct: depositLoss },
        process_filter: filters,
        input_cost: {
          strategy,
          custom_costs: strategy === 'custom' ? parseJSON(customCostsText, {}) : undefined,
        },
      };
      const data = await calcAll(body);
      setRows(data);
    } catch (e: any) { setError(e?.message || 'Failed to calculate'); }
    finally { setLoading(false); }
  };

  const toggleFilter = (k: string) => setFilters(prev => prev.includes(k) ? prev.filter(x=>x!==k) : [...prev, k]);

  return (
    <main className="mx-auto max-w-6xl p-6 space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">WoW Profession Profitability</h1>
          <p className="text-sm text-slate-600">FastAPI base: <code>{process.env.NEXT_PUBLIC_API_BASE}</code></p>
        </div>
        <button onClick={run} disabled={loading} className="rounded-2xl px-4 py-2 bg-slate-900 text-white shadow hover:bg-slate-800">
          {loading ? 'Calculating…' : 'Calculate All'}
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow p-4 space-y-3">
          <h2 className="font-semibold">Process Filters</h2>
          <div className="flex flex-wrap gap-2">
            {['SHUFFLE','PROSPECTING','MILLING'].map(p => (
              <button key={p} onClick={() => toggleFilter(p)} className={\`px-3 py-1 rounded-full border text-sm \${filters.includes(p) ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'}\`}>{p}</button>
            ))}
          </div>
          <p className="text-xs text-slate-500">Inputs loaded: {inputsCount}</p>
        </div>

        <div className="bg-white rounded-2xl shadow p-4 space-y-3">
          <h2 className="font-semibold">Profile & Costs</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">AH Cut
              <input type="number" step={0.001} min={0} max={1} value={ahCut} onChange={e=>setAhCut(parseFloat(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
            <label className="text-sm">Deposit Loss
              <input type="number" step={0.001} min={0} max={1} value={depositLoss} onChange={e=>setDepositLoss(parseFloat(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
            </label>
          </div>
          <div className="pt-1">
            <label className="text-sm block">Input Cost Strategy</label>
            <div className="flex gap-3 pt-1">
              {(['price','custom'] as const).map(opt => (
                <label key={opt} className="flex items-center gap-2 text-sm">
                  <input type="radio" checked={strategy===opt} onChange={()=>setStrategy(opt)} /> {opt}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-4 space-y-3">
          <h2 className="font-semibold">Tips</h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
            <li>Set <code>NEXT_PUBLIC_API_BASE</code> in Vercel env to your FastAPI URL.</li>
            <li>Paste your live price map JSON below (from your AH fetcher).</li>
            <li>Use <strong>custom</strong> input costs for crafted inputs.</li>
          </ul>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow p-4">
          <label className="text-sm font-medium">Price Map (JSON)</label>
          <textarea value={priceMapText} onChange={e=>setPriceMapText(e.target.value)} className="mt-2 w-full h-48 rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs" />
        </div>
        <div className="bg-white rounded-2xl shadow p-4">
          <label className="text-sm font-medium">Custom Craft Costs (JSON)</label>
          <textarea value={customCostsText} onChange={e=>setCustomCostsText(e.target.value)} className="mt-2 w-full h-48 rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs" />
        </div>
      </section>

      {error && <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl p-3"><p className="font-medium">Error</p><p className="text-sm">{error}</p></div>}
      <ProfitTable rows={rows as any} />
    </main>
  );
}