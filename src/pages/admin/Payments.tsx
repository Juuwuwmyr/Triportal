import { useState } from 'react';
import { FaPlus, FaSearch, FaEye, FaTimes, FaFilter, FaDownload, FaCheckCircle, FaPrint, FaMoneyBillWave } from 'react-icons/fa';
import { mockPayments, mockOperators, mockPermits, Payment } from '../../data/mockData';

type TabFilter = 'all' | 'confirmed' | 'pending' | 'failed';

const methodStyle: Record<string, string> = {
  gcash: 'bg-blue-100 text-blue-700',
  maya:  'bg-green-100 text-green-700',
  cash:  'bg-gray-100 text-gray-600',
  bank:  'bg-indigo-100 text-indigo-700',
};
const statusStyle: Record<string, string> = {
  confirmed: 'bg-green-100 text-green-700',
  pending:   'bg-amber-100 text-amber-700',
  failed:    'bg-red-100 text-red-600',
};

const tabs: TabFilter[] = ['all','confirmed','pending','failed'];
const initForm = { permitId: 0, operatorId: 0, amount: 850, method: 'cash' as Payment['method'], status: 'confirmed' as Payment['status'], remarks: '' };

const Payments = () => {
  const [payments, setPayments]   = useState<Payment[]>(mockPayments);
  const [activeTab, setActiveTab] = useState<TabFilter>('all');
  const [search, setSearch]       = useState('');
  const [methodF, setMethodF]     = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewItem, setViewItem]   = useState<Payment | null>(null);
  const [form, setForm]           = useState(initForm);
  const [errors, setErrors]       = useState<Record<string, string>>({});
  const [eWalletRef, setEWalletRef] = useState('');
  const [confirmAllOpen, setConfirmAllOpen] = useState(false);

  const getOp     = (id: number) => mockOperators.find(o => o.id === id);
  const getPermit = (id: number) => mockPermits.find(p => p.id === id);

  const filtered = payments
    .filter(p => activeTab === 'all' || p.status === activeTab)
    .filter(p => methodF === 'all' || p.method === methodF)
    .filter(p => {
      const op = getOp(p.operatorId);
      const name = `${op?.firstName??''} ${op?.lastName??''} ${p.referenceNo}`.toLowerCase();
      return name.includes(search.toLowerCase());
    });

  const tabCount  = (t: TabFilter) => t === 'all' ? payments.length : payments.filter(p => p.status === t).length;
  const totalAmt  = payments.filter(p => p.status === 'confirmed').reduce((s, p) => s + p.amount, 0);

  // Today's collection
  const todayISO = new Date().toISOString().split('T')[0];
  const todayCollection = payments
    .filter(p => p.date === todayISO && p.status === 'confirmed')
    .reduce((s, p) => s + p.amount, 0);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.permitId)   e.permitId   = 'Select a permit';
    if (!form.operatorId) e.operatorId = 'Select an operator';
    if (!form.amount)     e.amount     = 'Enter amount';
    if ((form.method === 'gcash' || form.method === 'maya') && !eWalletRef.trim()) {
      e.eWalletRef = 'e-Wallet reference number is required.';
    }
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    let finalRemarks = form.remarks;
    if ((form.method === 'gcash' || form.method === 'maya') && eWalletRef.trim()) {
      finalRemarks = `${form.method.toUpperCase()} Ref: ${eWalletRef}${form.remarks ? ' — ' + form.remarks : ''}`;
    } else if (form.method === 'cash' && form.status === 'confirmed') {
      const digits = String(Math.floor(10000 + Math.random() * 90000));
      const orNo = `OR-${new Date().getFullYear()}-${digits}`;
      finalRemarks = `OR: ${orNo}${form.remarks ? ' — ' + form.remarks : ''}`;
    }

    const next: Payment = {
      id: payments.length + 1,
      referenceNo: `PAY-${new Date().getFullYear()}-${String(payments.length + 1).padStart(3,'0')}`,
      date: new Date().toISOString().split('T')[0],
      ...form,
      remarks: finalRemarks,
    };
    setPayments(prev => [next, ...prev]);
    setEWalletRef('');
    setModalOpen(false);
  };

  const confirmPayment = (id: number) =>
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'confirmed' as const } : p));

  const handleConfirmAll = () => {
    setPayments(prev => prev.map(p =>
      p.status === 'pending' ? { ...p, status: 'confirmed' as const } : p
    ));
    setConfirmAllOpen(false);
  };

  const set = (k: string, v: string | number) => setForm(prev => ({ ...prev, [k]: v }));

  const summaryCards = [
    { label: 'Total Collected',  value: `₱${totalAmt.toLocaleString()}`, cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    { label: 'Confirmed',        value: tabCount('confirmed'),            cls: 'bg-green-50 text-green-700 border-green-100' },
    { label: 'Pending',          value: tabCount('pending'),              cls: 'bg-amber-50 text-amber-700 border-amber-100' },
    { label: 'Failed',           value: tabCount('failed'),               cls: 'bg-red-50 text-red-600 border-red-100' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1a2e4a]">Payment Records</h1>
          <p className="text-gray-500 text-sm mt-0.5">Record and track permit fee collections.</p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-1.5 border border-gray-300 bg-white text-gray-600 px-3 py-2 rounded-lg text-xs font-semibold hover:border-gray-400 transition-colors">
            <FaDownload size={11}/> Export
          </button>
          {tabCount('pending') > 0 && (
            <button onClick={() => setConfirmAllOpen(true)}
              className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors">
              <FaCheckCircle size={11}/> Confirm All Pending
            </button>
          )}
          <button onClick={() => { setForm(initForm); setErrors({}); setEWalletRef(''); setModalOpen(true); }} className="btn-primary text-xs py-2 px-4">
            <FaPlus size={11}/> Record Payment
          </button>
        </div>
      </div>

      {/* Today's collection card */}
      <div className="rounded-xl border-2 border-[#c9a84c] bg-amber-50 p-5 flex items-center justify-between">
        <div>
          <p className="text-xs text-amber-700 font-semibold uppercase tracking-wide">Today's Collection</p>
          <p className="text-3xl font-extrabold text-[#1a2e4a]">₱{todayCollection.toLocaleString()}</p>
          <p className="text-xs text-amber-600 mt-0.5">{new Date().toLocaleDateString('en-PH',{weekday:'long',month:'long',day:'numeric'})}</p>
        </div>
        <FaMoneyBillWave className="text-[#c9a84c]" size={40}/>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {summaryCards.map(c => (
          <div key={c.label} className={`rounded-xl border p-4 text-center ${c.cls}`}>
            <p className="text-2xl font-extrabold">{c.value}</p>
            <p className="text-xs font-semibold mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 pt-3 pb-0 border-b border-gray-100">
          <div className="flex overflow-x-auto">
            {tabs.map(t => (
              <button key={t} onClick={() => setActiveTab(t)}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold capitalize whitespace-nowrap border-b-2 transition-all -mb-px ${
                  activeTab===t ? 'border-[#c9a84c] text-[#1a2e4a]' : 'border-transparent text-gray-500 hover:text-[#1a2e4a]'
                }`}>
                {t}
                <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${activeTab===t?'bg-[#1a2e4a] text-white':'bg-gray-100 text-gray-500'}`}>{tabCount(t)}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pb-3 sm:pb-0 px-1 sm:pr-2">
            <FaFilter className="text-gray-400 flex-shrink-0" size={11}/>
            <select className="input-field text-xs py-1.5 w-28 bg-white" value={methodF} onChange={e=>setMethodF(e.target.value)}>
              <option value="all">All Methods</option>
              <option value="gcash">GCash</option>
              <option value="maya">Maya</option>
              <option value="cash">Cash</option>
              <option value="bank">Bank</option>
            </select>
            <div className="relative">
              <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={11}/>
              <input className="input-field text-xs py-1.5 pl-7 w-44" placeholder="Search name or ref no…"
                value={search} onChange={e=>setSearch(e.target.value)}/>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f4f6f9] border-b border-gray-100">
              <tr>
                {['Ref No.','Operator','Permit No.','Amount','Method','Date','Status','Actions'].map(h => (
                  <th key={h} className="text-left text-gray-500 font-semibold px-5 py-2.5 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-14 text-gray-400">No payments found.</td></tr>
              ) : filtered.map(pay => {
                const op  = getOp(pay.operatorId);
                const per = getPermit(pay.permitId);
                return (
                  <tr key={pay.id} className="hover:bg-[#f9fafb] transition-colors">
                    <td className="px-5 py-3 font-mono font-semibold text-[#1a2e4a]">{pay.referenceNo}</td>
                    <td className="px-5 py-3 font-medium text-[#1a2e4a] whitespace-nowrap">{op?`${op.firstName} ${op.lastName}`:'—'}</td>
                    <td className="px-5 py-3 font-mono text-gray-600">{per?.permitNo ?? '—'}</td>
                    <td className="px-5 py-3 font-bold text-[#1a2e4a]">₱{pay.amount.toLocaleString()}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${methodStyle[pay.method]}`}>{pay.method}</span>
                    </td>
                    <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{new Date(pay.date).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'})}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${statusStyle[pay.status]}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70"/>{pay.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setViewItem(pay)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors" title="View Receipt"><FaEye size={12}/></button>
                        {pay.status === 'pending' && (
                          <button onClick={() => confirmPayment(pay.id)} className="p-1.5 rounded hover:bg-green-50 text-green-500 hover:text-green-700 transition-colors" title="Confirm"><FaCheckCircle size={12}/></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm all dialog */}
      {confirmAllOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-7 text-center">
            <div className="text-4xl mb-3">✅</div>
            <h3 className="font-bold text-[#1a2e4a] text-lg mb-2">Confirm All Pending Payments?</h3>
            <p className="text-gray-500 text-sm mb-6">Confirm all {tabCount('pending')} pending payment(s)?</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setConfirmAllOpen(false)} className="btn-outline text-sm px-5 py-2">Cancel</button>
              <button onClick={handleConfirmAll} className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded text-sm font-semibold transition-colors">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between bg-[#1a2e4a] rounded-t-xl px-6 py-4 no-print">
              <h3 className="text-white font-bold text-sm">Payment Receipt</h3>
              <button onClick={() => setViewItem(null)} className="text-gray-400 hover:text-white"><FaTimes size={15}/></button>
            </div>
            <div className="p-6 font-mono text-sm">
              <div className="text-center border-b border-dashed border-gray-300 pb-4 mb-4">
                <p className="font-bold text-[#1a2e4a] text-xs uppercase tracking-widest">Municipality of Naujan — BPLD</p>
                <p className="text-xs text-gray-500">Official Payment Receipt</p>
              </div>
              {[
                { label: 'Reference No.',   value: viewItem.referenceNo },
                { label: 'Date',            value: new Date(viewItem.date).toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric'}) },
                { label: 'Received From',   value: (() => { const op=getOp(viewItem.operatorId); return op?`${op.firstName} ${op.lastName}`:'—'; })() },
                { label: 'For Permit',      value: getPermit(viewItem.permitId)?.permitNo ?? '—' },
                { label: 'Amount',          value: `₱${viewItem.amount.toLocaleString()}` },
                { label: 'Payment Method',  value: `${viewItem.method.toUpperCase()}` },
                { label: 'Remarks',         value: viewItem.remarks || '—' },
                { label: 'Status',          value: viewItem.status.toUpperCase() },
              ].map(r => (
                <div key={r.label} className="flex justify-between py-1.5 border-b border-dashed border-gray-100 text-xs">
                  <span className="text-gray-500">{r.label}</span>
                  <span className="font-bold text-[#1a2e4a] text-right">{r.value}</span>
                </div>
              ))}
              <p className="text-center text-xs text-gray-400 mt-4">Processed by: BPLD Administrator</p>
            </div>
            <div className="flex justify-end gap-2 px-6 pb-5 no-print">
              <button onClick={() => setViewItem(null)} className="btn-outline text-sm px-5 py-2">Close</button>
              <button onClick={() => window.print()} className="btn-primary text-sm px-5 py-2"><FaPrint size={12}/> Print</button>
            </div>
          </div>
        </div>
      )}

      {/* Record Payment modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between bg-[#1a2e4a] rounded-t-xl px-6 py-4">
              <h3 className="text-white font-bold text-sm">Record New Payment</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white"><FaTimes size={15}/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Operator</label>
                <select className={`input-field text-sm py-2 bg-white ${errors.operatorId?'border-red-400':''}`}
                  value={form.operatorId||''} onChange={e=>set('operatorId',Number(e.target.value))}>
                  <option value="">— Select Operator —</option>
                  {mockOperators.map(o=><option key={o.id} value={o.id}>{o.firstName} {o.lastName}</option>)}
                </select>
                {errors.operatorId && <p className="text-red-500 text-xs mt-0.5">{errors.operatorId}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Permit</label>
                <select className={`input-field text-sm py-2 bg-white ${errors.permitId?'border-red-400':''}`}
                  value={form.permitId||''} onChange={e=>set('permitId',Number(e.target.value))}>
                  <option value="">— Select Permit —</option>
                  {mockPermits.map(p=><option key={p.id} value={p.id}>{p.permitNo}</option>)}
                </select>
                {errors.permitId && <p className="text-red-500 text-xs mt-0.5">{errors.permitId}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Amount (₱)</label>
                  <input type="number" className={`input-field text-sm py-2 ${errors.amount?'border-red-400':''}`} value={form.amount} onChange={e=>set('amount',Number(e.target.value))}/>
                  {errors.amount && <p className="text-red-500 text-xs mt-0.5">{errors.amount}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Method</label>
                  <select className="input-field text-sm py-2 bg-white" value={form.method} onChange={e=>set('method',e.target.value)}>
                    <option value="cash">Cash</option>
                    <option value="gcash">GCash</option>
                    <option value="maya">Maya</option>
                    <option value="bank">Bank Transfer</option>
                  </select>
                </div>
              </div>
              {(form.method === 'gcash' || form.method === 'maya') && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
                    e-Wallet Reference No. <span className="text-red-500">*</span>
                  </label>
                  <input className={`input-field text-sm py-2 ${errors.eWalletRef ? 'border-red-400' : ''}`}
                    value={eWalletRef} onChange={e => setEWalletRef(e.target.value)}
                    placeholder="e.g. GC20260101001"/>
                  {errors.eWalletRef && <p className="text-red-500 text-xs mt-0.5">{errors.eWalletRef}</p>}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Status</label>
                <select className="input-field text-sm py-2 bg-white" value={form.status} onChange={e=>set('status',e.target.value)}>
                  <option value="confirmed">Confirmed</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Remarks / Reference</label>
                <input className="input-field text-sm py-2" value={form.remarks} onChange={e=>set('remarks',e.target.value)} placeholder="Optional remarks"/>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 pb-6">
              <button onClick={() => setModalOpen(false)} className="btn-outline text-sm px-5 py-2">Cancel</button>
              <button onClick={handleSave} className="btn-primary text-sm px-5 py-2">Record Payment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
