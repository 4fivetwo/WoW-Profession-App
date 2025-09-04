'use client';
import React, { useMemo, useState } from 'react';
import type { BulkCalcRow } from '@/lib/api';

function cls(...xs: Array<string | false | null | undefined>) { return xs.filter(Boolean).join(' '); }
const currency = (n: number) => (isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—');
const pct = (n: number) => (isFinite(n) ? `${n.toFixed(2)}%` : '—');

export default function ProfitTable({ rows }: { rows: BulkCalcRow[] }) {
  const [sortKey, setSortKey] = useState<keyof BulkCalcRow>('profit');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [q, setQ] = useState('');

  const data = useMemo(() => {
    const filtered = rows.filter(r => !q || r.input_item.toLowerCase().includes(q.toLowerCase()));
    const s = [...filtered].sort((a, b) => {
      const av = a[sortKey]; const bv = b[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') return sortDir === 'asc' ? av - bv : bv - av;
      return 0;
    });
    return s;
  }, [rows, q, sortKey, sortDir]);

  const SortHeader = ({ label, k }: { label: string; k: keyof BulkCalcRow }) => (
    <th className="px-3 py-2 text-left text-sm font-semibold">
      <button className="hover:underline flex items-center gap-1" onClick={() => {
        if (sortKey === k) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
        else { setSortKey(k); setSortDir('desc'); }
      }}>{label}{sortKey === k && (<span className="text-xs opacity-70">{sortDir === 'asc' ? '▲' : '▼'}</span>)}</button>
    </th>
  );

  return (
    <div className="bg-white rounded-2xl shadow">
      <div className="p-3">
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search input item" className="w-full rounded-xl border border-slate-300 px-3 py-2" />
      </div>
      <div className="overflow-x-auto rounded-2xl">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <SortHeader label="Input" k="input_item" />
              <SortHeader label="Process" k="process_type" />
              <SortHeader label="Gross (after cut)" k="gross_after_cut" />
              <SortHeader label="Input Cost" k="input_cost" />
              <SortHeader label="Profit" k="profit" />
              <SortHeader label="ROI %" k="roi_pct" />
              <th className="px-3 py-2 text-left text-sm font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.length === 0 && (<tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">No results</td></tr>)}
            {data.map((r, i) => (<Row key={i} row={r} />))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Row({ row }: { row: BulkCalcRow }) {
  const [open, setOpen] = useState(false);
  return (
    <tr className="hover:bg-slate-50">
      <td className="px-3 py-2 text-sm font-medium">{row.input_item}</td>
      <td className="px-3 py-2 text-sm">{row.process_type}</td>
      <td className="px-3 py-2 text-sm">{currency(row.gross_after_cut)}</td>
      <td className="px-3 py-2 text-sm">{currency(row.input_cost)}</td>
      <td className={cls('px-3 py-2 text-sm font-semibold', row.profit >= 0 ? 'text-emerald-700' : 'text-rose-700')}>{currency(row.profit)}</td>
      <td className={cls('px-3 py-2 text-sm', row.roi_pct >= 0 ? 'text-emerald-700' : 'text-rose-700')}>{pct(row.roi_pct)}</td>
      <td className="px-3 py-2 text-sm">
        <button onClick={()=>setOpen(!open)} className="px-3 py-1 rounded-full border border-slate-300 hover:bg-slate-100">{open ? 'Hide' : 'View'}</button>
        {open && (
          <div className="mt-3 bg-slate-50 rounded-xl p-3 border border-slate-200">
            <p className="text-xs text-slate-600 mb-2">Outputs</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {row.outputs.map((o, i) => (
                <div key={i} className="text-xs bg-white border border-slate-200 rounded-lg p-2 flex justify-between">
                  <div className="font-medium">{o.output_item}</div>
                  <div className="text-right">
                    <div>qty {o.expected_qty_per_input.toFixed(4)}</div>
                    <div>@ {currency(o.unit_price)}</div>
                    <div className="font-semibold">= {currency(o.expected_value)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </td>
    </tr>
  );
}