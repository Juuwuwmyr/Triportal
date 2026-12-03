import { useState } from 'react';
import { FaDownload, FaFileCsv, FaFilePdf, FaChartBar, FaArrowUp, FaArrowDown, FaSync, FaCalendarAlt, FaPrint } from 'react-icons/fa';
import { mockPermits, mockPayments, mockOperators } from '../../data/mockData';

type DateRange = 'last6' | 'last12' | 'ytd';

const Reports = () => {
  const [dateRange, setDateRange] = useState<DateRange>('last6');

  const now = new Date();
  const rangeCutoff: Date = (() => {
    if (dateRange === 'last6')  { const d = new Date(now); d.setMonth(d.getMonth() - 6); return d; }
    if (dateRange === 'last12') { const d = new Date(now); d.setMonth(d.getMonth() - 12); return d; }
    return new Date(now.getFullYear(), 0, 1);
  })();

  const confirmedPayments = mockPayments.filter(p =>
    p.status === 'confirmed' && new Date(p.date) >= rangeCutoff
  );
  const totalRevenue      = confirmedPayments.reduce((s, p) => s + p.amount, 0);

  const rangePermits  = mockPermits.filter(p => new Date(p.issuedDate) >= rangeCutoff);
  const expiringSoon  = rangePermits.filter(p => p.status === 'expiring_soon').length;
  const expired       = rangePermits.filter(p => p.status === 'expired').length;
  const activePermits = rangePermits.filter(p => p.status === 'active').length;
  const renewalRate   = Math.round((mockPermits.filter(p => p.type === 'renewal').length / (mockPermits.length || 1)) * 100);

  // Collection efficiency
  const paidPermits   = mockPermits.filter(p => p.paymentStatus === 'paid').length;
  const efficiencyPct = Math.round((paidPermits / (mockPermits.length || 1)) * 100);

  /* Monthly permit counts (last 6 months — static mock) */
  const monthlyData = [
    { month: 'Aug', count: 2, revenue: 1700 },
    { month: 'Sep', count: 1, revenue: 850 },
    { month: 'Oct', count: 2, revenue: 1700 },
    { month: 'Nov', count: 1, revenue: 1050 },
    { month: 'Dec', count: 3, revenue: 2550 },
    { month: 'Jan', count: 3, revenue: 2250 },
  ];
  const maxCount   = Math.max(...monthlyData.map(m => m.count), 1);

  /* Revenue by method */
  const byMethod = (['gcash','maya','cash','bank'] as const).map(m => ({
    method: m,
    amount: confirmedPayments.filter(p => p.method === m).reduce((s, p) => s + p.amount, 0),
  }));
  const maxMethod = Math.max(...byMethod.map(m => m.amount), 1);

  const methodStyle: Record<string, string> = {
    gcash: 'bg-blue-500', maya: 'bg-green-500', cash: 'bg-gray-400', bank: 'bg-indigo-500',
  };

  /* Barangay breakdown (derived from operators) */
  const barangays = ['Poblacion','Bancuro','Buhangin','Nag-Iba','Tagumpay','Mabini','Masagana','Matingain'];
  const barangayData = barangays.map(b => {
    const ops = mockOperators.filter(o => o.address.includes(b));
    const opIds = ops.map(o => o.id);
    const perms = mockPermits.filter(p => opIds.includes(p.operatorId));
    return {
      barangay: b,
      operators: ops.length,
      active: perms.filter(p => p.status === 'active').length,
      expired: perms.filter(p => p.status === 'expired').length,
      revenue: mockPayments.filter(p =>
        opIds.includes(p.operatorId) && p.status === 'confirmed' && new Date(p.date) >= rangeCutoff
      ).reduce((s, p) => s + p.amount, 0),
    };
  }).filter(r => r.operators > 0);

  /* Top 5 operators by revenue */
  const operatorRevenue = mockOperators.map(op => ({
    op,
    total: mockPayments
      .filter(p => p.operatorId === op.id && p.status === 'confirmed')
      .reduce((s, p) => s + p.amount, 0),
  }))
  .sort((a, b) => b.total - a.total)
  .slice(0, 5);
  const maxOpRevenue = Math.max(...operatorRevenue.map(o => o.total), 1);

  const archiveReports = [
    { name: 'Q4 2025 Permit Summary Report',       date: '2026-01-10', type: 'Quarterly', size: '1.8 MB' },
    { name: 'December 2025 Collection Report',     date: '2026-01-05', type: 'Monthly',   size: '920 KB' },
    { name: 'FY 2025 Annual BPLD Report',           date: '2026-01-02', type: 'Annual',    size: '4.2 MB' },
    { name: 'November 2025 Permit Issuance Report', date: '2025-12-05', type: 'Monthly',   size: '780 KB' },
    { name: 'Q3 2025 Permit Summary Report',        date: '2025-10-10', type: 'Quarterly', size: '1.6 MB' },
    { name: 'SMS Notifications Audit Log Q4 2025',  date: '2025-12-31', type: 'Audit',     size: '340 KB' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1a2e4a]">Reports & Analytics</h1>
          <p className="text-gray-500 text-sm mt-0.5">Permit issuance, collection, and compliance analytics.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 border border-gray-200 bg-white rounded-lg px-3 py-1.5">
            <FaCalendarAlt className="text-gray-400" size={12}/>
            <select className="text-xs font-medium text-gray-700 bg-transparent outline-none cursor-pointer"
              value={dateRange} onChange={e => setDateRange(e.target.value as DateRange)}>
              <option value="last6">Last 6 months</option>
              <option value="last12">Last 12 months</option>
              <option value="ytd">Year to date</option>
            </select>
          </div>
          <button className="inline-flex items-center gap-1.5 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">
            <FaSync size={10}/> Refresh
          </button>
          <button className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">
            <FaFileCsv size={12}/> CSV
          </button>
          <button className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">
            <FaFilePdf size={12}/> PDF
          </button>
          <button onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-[#1a2e4a] hover:bg-[#243d60] text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">
            <FaPrint size={12}/> Print Report
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue (YTD)',    value: `₱${totalRevenue.toLocaleString()}`, trend: '+18%', up: true,  cls: 'bg-emerald-50 text-emerald-600' },
          { label: 'Active Permits',         value: activePermits,                        trend: '+5',   up: true,  cls: 'bg-green-50 text-green-600' },
          { label: 'Expiring / Expired',     value: `${expiringSoon} / ${expired}`,       trend: '',     up: false, cls: 'bg-amber-50 text-amber-600' },
          { label: 'Renewal Rate',           value: `${renewalRate}%`,                    trend: '+3%',  up: true,  cls: 'bg-blue-50 text-blue-600' },
        ].map(c => (
          <div key={c.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-start justify-between mb-2">
              <div className={`p-2 rounded-lg ${c.cls}`}><FaChartBar size={16}/></div>
              {c.trend && (
                <span className={`text-xs font-bold flex items-center gap-0.5 ${c.up ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {c.up ? <FaArrowUp size={9}/> : <FaArrowDown size={9}/>}{c.trend}
                </span>
              )}
            </div>
            <p className="text-2xl font-extrabold text-[#1a2e4a] mt-2">{c.value}</p>
            <p className="text-xs font-semibold text-gray-600 mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Monthly bar chart */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-bold text-[#1a2e4a] text-sm flex items-center gap-2">
                <FaChartBar className="text-[#c9a84c]"/> Monthly Permit Issuances
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">Number of permits issued per month</p>
            </div>
            <span className="text-xs bg-[#f4f6f9] text-gray-500 px-3 py-1 rounded-full border border-gray-200">
              Aug 2025 – Jan 2026
            </span>
          </div>
          <div className="flex items-end gap-4 h-44">
            {monthlyData.map((m, i) => {
              const h      = Math.round((m.count / maxCount) * 100);
              const isLast = i === monthlyData.length - 1;
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-xs font-bold text-[#1a2e4a]">{m.count}</span>
                  <div className="w-full flex items-end" style={{ height: '120px' }}>
                    <div className={`w-full rounded-t-md ${isLast ? 'bg-[#c9a84c]' : 'bg-[#1a2e4a]'} hover:opacity-80 transition-opacity cursor-default`}
                      style={{ height: `${h}%` }}
                      title={`${m.month}: ${m.count} permits · ₱${m.revenue.toLocaleString()}`}
                    />
                  </div>
                  <span className="text-xs text-gray-500 font-medium">{m.month}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-5 mt-4 pt-3 border-t border-gray-100">
            <span className="flex items-center gap-1.5 text-xs text-gray-500"><span className="w-3 h-3 rounded-sm bg-[#1a2e4a] inline-block"/> Previous months</span>
            <span className="flex items-center gap-1.5 text-xs text-gray-500"><span className="w-3 h-3 rounded-sm bg-[#c9a84c] inline-block"/> Current month</span>
          </div>
        </div>

        {/* Revenue by method */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-[#1a2e4a] text-sm mb-4">Revenue by Payment Method</h2>
          <div className="space-y-4">
            {byMethod.map(m => {
              const pct = Math.round((m.amount / maxMethod) * 100);
              return (
                <div key={m.method}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold text-gray-700 uppercase">{m.method}</span>
                    <span className="font-bold text-[#1a2e4a]">₱{m.amount.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className={`h-2.5 rounded-full ${methodStyle[m.method]}`} style={{ width: `${pct}%` }}/>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500">Total confirmed</p>
            <p className="text-xl font-extrabold text-[#1a2e4a]">₱{totalRevenue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Permit status distribution */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-[#1a2e4a] text-sm mb-4">Permit Status Distribution</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Active',        count: activePermits,  bar: 'bg-green-500',  bg: 'bg-green-50 text-green-700' },
            { label: 'Expiring Soon', count: expiringSoon,   bar: 'bg-amber-400',  bg: 'bg-amber-50 text-amber-700' },
            { label: 'Expired',       count: expired,        bar: 'bg-red-500',    bg: 'bg-red-50 text-red-700' },
            { label: 'Total',         count: mockPermits.length, bar: 'bg-[#1a2e4a]', bg: 'bg-[#f4f6f9] text-[#1a2e4a]' },
          ].map(s => {
            const pct = Math.round((s.count / (mockPermits.length || 1)) * 100);
            return (
              <div key={s.label} className={`rounded-xl p-4 border border-gray-100 ${s.bg}`}>
                <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">{s.label}</p>
                <p className="text-3xl font-extrabold">{s.count}</p>
                <div className="w-full bg-white/60 rounded-full h-1.5 mt-2">
                  <div className={`h-1.5 rounded-full ${s.bar}`} style={{ width: `${pct}%` }}/>
                </div>
                <p className="text-xs opacity-60 mt-1">{pct}% of total</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top 5 Operators by Revenue */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-[#1a2e4a] text-sm mb-4">Top 5 Operators by Revenue</h2>
        <div className="space-y-3">
          {operatorRevenue.map((item, idx) => {
            const pct = Math.round((item.total / maxOpRevenue) * 100);
            return (
              <div key={item.op.id} className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-400 w-4">{idx + 1}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-[#1a2e4a]">{item.op.firstName} {item.op.lastName}</span>
                    <span className="font-bold text-[#1a2e4a]">₱{item.total.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="h-2 rounded-full bg-[#c9a84c]" style={{ width: `${pct}%` }}/>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Collection Efficiency */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-[#1a2e4a] text-sm mb-3">Collection Efficiency</h2>
        <p className="text-xs text-gray-500 mb-3">{paidPermits} of {mockPermits.length} issued permits have been paid</p>
        <div className="w-full bg-gray-100 rounded-full h-4 relative">
          <div className="h-4 rounded-full bg-[#1a2e4a] transition-all" style={{ width: `${efficiencyPct}%` }}/>
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-white">{efficiencyPct}%</span>
        </div>
      </div>

      {/* Barangay breakdown */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-[#1a2e4a] text-sm">Permit Breakdown by Barangay</h2>
          <p className="text-xs text-gray-400 mt-0.5">Distribution of registered operators per barangay in Naujan.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f4f6f9] border-b border-gray-100">
              <tr>
                {['Barangay','Operators','Active Permits','Expired','Revenue'].map(h => (
                  <th key={h} className="text-left text-gray-500 font-semibold px-5 py-3 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {barangayData.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-400">No data.</td></tr>
              ) : barangayData.map(r => (
                <tr key={r.barangay} className="hover:bg-[#f9fafb] transition-colors">
                  <td className="px-5 py-3 font-semibold text-[#1a2e4a]">Brgy. {r.barangay}</td>
                  <td className="px-5 py-3 text-gray-600 font-medium">{r.operators}</td>
                  <td className="px-5 py-3">
                    <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-semibold">{r.active}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.expired > 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>{r.expired}</span>
                  </td>
                  <td className="px-5 py-3 font-bold text-[#1a2e4a]">₱{r.revenue.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report archive */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-[#1a2e4a] text-sm">Report Archive</h2>
            <p className="text-xs text-gray-400 mt-0.5">Previously generated reports available for download.</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f4f6f9] border-b border-gray-100">
              <tr>
                {['Report Name','Type','Generated On','Size','Status','Action'].map(h => (
                  <th key={h} className="text-left text-gray-500 font-semibold px-5 py-3 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {archiveReports.map((r, i) => (
                <tr key={i} className="hover:bg-[#f9fafb] transition-colors">
                  <td className="px-5 py-3 font-semibold text-[#1a2e4a]">{r.name}</td>
                  <td className="px-5 py-3">
                    <span className="bg-[#1a2e4a]/10 text-[#1a2e4a] px-2 py-0.5 rounded font-semibold">{r.type}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap">
                    {new Date(r.date).toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric'})}
                  </td>
                  <td className="px-5 py-3 text-gray-500">{r.size}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full"/> Ready
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button className="inline-flex items-center gap-1.5 text-[#1a2e4a] hover:text-[#c9a84c] font-semibold transition-colors">
                      <FaDownload size={11}/> Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
