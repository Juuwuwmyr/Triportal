import { useState } from 'react';
import { FaPlus, FaSearch, FaEdit, FaTrash, FaTimes, FaEye, FaPrint, FaFilter, FaSync } from 'react-icons/fa';
import { mockPermits, mockOperators, mockTricycles, Permit } from '../../data/mockData';

type TabFilter = 'all' | 'active' | 'expiring_soon' | 'expired' | 'pending';

const statusStyle: Record<string, string> = {
  active:        'bg-green-100 text-green-700',
  expiring_soon: 'bg-amber-100 text-amber-700',
  expired:       'bg-red-100 text-red-600',
  pending:       'bg-gray-100 text-gray-500',
};
const statusDot: Record<string, string> = {
  active: 'bg-green-500', expiring_soon: 'bg-amber-400', expired: 'bg-red-500', pending: 'bg-gray-400',
};
const payStyle: Record<string, string> = {
  paid:    'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  unpaid:  'bg-red-100 text-red-600',
};

const tabs: TabFilter[] = ['all','active','expiring_soon','expired','pending'];
const initForm = { operatorId: 0, tricycleId: 0, type: 'new' as 'new'|'renewal', issuedDate: '', expiryDate: '', status: 'active' as Permit['status'], fee: 850, paymentStatus: 'pending' as Permit['paymentStatus'] };

const Permits = () => {
  const [permits, setPermits]       = useState<Permit[]>(mockPermits);
  const [activeTab, setActiveTab]   = useState<TabFilter>('all');
  const [search, setSearch]         = useState('');
  const [modalOpen, setModalOpen]   = useState(false);
  const [viewItem, setViewItem]     = useState<Permit | null>(null);
  const [printItem, setPrintItem]   = useState<Permit | null>(null);
  const [editItem, setEditItem]     = useState<Permit | null>(null);
  const [deleteId, setDeleteId]     = useState<number | null>(null);
  const [form, setForm]             = useState(initForm);
  const [errors, setErrors]         = useState<Record<string, string>>({});

  // Renew state
  const [renewItem, setRenewItem]           = useState<Permit | null>(null);
  const [renewMethod, setRenewMethod]       = useState<'cash' | 'gcash' | 'maya'>('cash');
  const [renewBanner, setRenewBanner]       = useState('');
  const [batchConfirmOpen, setBatchConfirmOpen] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiryCountdown = (expiryDate: string): { days: number; label: string; cls: string } => {
    const exp = new Date(expiryDate);
    exp.setHours(0, 0, 0, 0);
    const diff = Math.round((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0)   return { days: diff, label: `${Math.abs(diff)}d ago`, cls: 'bg-red-100 text-red-600' };
    if (diff === 0) return { days: 0,    label: 'Today',                  cls: 'bg-red-100 text-red-600' };
    if (diff <= 30) return { days: diff, label: `${diff}d left`,          cls: 'bg-amber-100 text-amber-700' };
    return           { days: diff, label: `${diff}d left`,                cls: 'bg-green-100 text-green-700' };
  };

  const getOp  = (id: number) => mockOperators.find(o => o.id === id);
  const getTri = (id: number) => mockTricycles.find(t => t.id === id);

  const filtered = permits
    .filter(p => activeTab === 'all' || p.status === activeTab)
    .filter(p => {
      const op = getOp(p.operatorId);
      const name = `${op?.firstName ?? ''} ${op?.lastName ?? ''} ${p.permitNo}`.toLowerCase();
      return name.includes(search.toLowerCase());
    });

  const tabCount = (t: TabFilter) => t === 'all' ? permits.length : permits.filter(p => p.status === t).length;

  const openAdd = () => { setEditItem(null); setForm(initForm); setErrors({}); setModalOpen(true); };
  const openEdit = (p: Permit) => {
    setEditItem(p);
    setForm({ operatorId: p.operatorId, tricycleId: p.tricycleId, type: p.type, issuedDate: p.issuedDate, expiryDate: p.expiryDate, status: p.status, fee: p.fee, paymentStatus: p.paymentStatus });
    setErrors({}); setModalOpen(true);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.operatorId)  e.operatorId  = 'Select an operator';
    if (!form.tricycleId)  e.tricycleId  = 'Select a tricycle';
    if (!form.issuedDate)  e.issuedDate  = 'Required';
    if (!form.expiryDate)  e.expiryDate  = 'Required';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editItem) {
      setPermits(prev => prev.map(p => p.id === editItem.id ? { ...p, ...form } : p));
    } else {
      const next: Permit = {
        id: permits.length + 1,
        permitNo: `TP-${new Date().getFullYear()}-${String(permits.length + 1).padStart(3,'0')}`,
        ...form,
      };
      setPermits(prev => [next, ...prev]);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: number) => { setPermits(prev => prev.filter(p => p.id !== id)); setDeleteId(null); };
  const set = (k: string, v: string | number) => setForm(prev => ({ ...prev, [k]: v }));

  const handleRenew = () => {
    if (!renewItem) return;
    const newExpiry = new Date(renewItem.expiryDate);
    newExpiry.setFullYear(newExpiry.getFullYear() + 1);
    const newExpiryStr = newExpiry.toISOString().split('T')[0];
    setPermits(prev => prev.map(p =>
      p.id === renewItem.id
        ? { ...p, expiryDate: newExpiryStr, status: 'active' as const, type: 'renewal' as const }
        : p
    ));
    setRenewItem(null);
    setRenewBanner(`Permit ${renewItem.permitNo} renewed successfully.`);
    setTimeout(() => setRenewBanner(''), 3000);
  };

  const handleBatchRenew = () => {
    const newExpiry = new Date();
    newExpiry.setFullYear(newExpiry.getFullYear() + 1);
    const newExpiryStr = newExpiry.toISOString().split('T')[0];
    setPermits(prev => prev.map(p =>
      p.status === 'expiring_soon'
        ? { ...p, expiryDate: newExpiryStr, status: 'active' as const, type: 'renewal' as const }
        : p
    ));
    setBatchConfirmOpen(false);
    setRenewBanner('All expiring permits renewed successfully.');
    setTimeout(() => setRenewBanner(''), 3000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1a2e4a]">Permit Registry</h1>
          <p className="text-gray-500 text-sm mt-0.5">Issue and manage tricycle operator permits.</p>
        </div>
        <div className="flex gap-2">
          {tabCount('expiring_soon') > 0 && (
            <button onClick={() => setBatchConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors">
              <FaSync size={11}/> Renew All Expiring
            </button>
          )}
          <button onClick={openAdd} className="btn-primary text-xs py-2 px-4"><FaPlus size={11}/> Issue Permit</button>
        </div>
      </div>

      {renewBanner && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-3 flex items-center gap-2 text-green-700 text-sm font-semibold">
          <FaSync size={13}/> {renewBanner}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label:'Active',        count: tabCount('active'),        cls:'bg-green-50 text-green-700 border-green-100' },
          { label:'Expiring Soon', count: tabCount('expiring_soon'), cls:'bg-amber-50 text-amber-700 border-amber-100' },
          { label:'Expired',       count: tabCount('expired'),       cls:'bg-red-50 text-red-600 border-red-100' },
          { label:'Total',         count: tabCount('all'),           cls:'bg-white text-[#1a2e4a] border-gray-200' },
        ].map(c => (
          <div key={c.label} className={`rounded-xl border p-4 text-center ${c.cls}`}>
            <p className="text-2xl font-extrabold">{c.count}</p>
            <p className="text-xs font-semibold mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs + search */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 pt-3 pb-0 border-b border-gray-100">
          <div className="flex overflow-x-auto">
            {tabs.map(t => (
              <button key={t} onClick={() => setActiveTab(t)}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold capitalize whitespace-nowrap border-b-2 transition-all -mb-px ${
                  activeTab === t ? 'border-[#c9a84c] text-[#1a2e4a]' : 'border-transparent text-gray-500 hover:text-[#1a2e4a]'
                }`}>
                {t.replace('_',' ')}
                <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${activeTab===t?'bg-[#1a2e4a] text-white':'bg-gray-100 text-gray-500'}`}>
                  {tabCount(t)}
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pb-3 sm:pb-0 px-1 sm:pr-2">
            <FaFilter className="text-gray-400 flex-shrink-0" size={11}/>
            <div className="relative">
              <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={11}/>
              <input className="input-field text-xs py-1.5 pl-7 w-48" placeholder="Search permit or operator…"
                value={search} onChange={e => setSearch(e.target.value)}/>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f4f6f9] border-b border-gray-100">
              <tr>
                {['Permit No.','Operator','Tricycle','Type','Issued','Expiry','Status','Payment','Actions'].map(h => (
                  <th key={h} className="text-left text-gray-500 font-semibold px-4 py-2.5 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-14 text-gray-400">No permits found.</td></tr>
              ) : filtered.map(p => {
                const op  = getOp(p.operatorId);
                const tri = getTri(p.tricycleId);
                const cd  = expiryCountdown(p.expiryDate);
                return (
                  <tr key={p.id} className={`hover:bg-[#f9fafb] transition-colors ${p.status==='expiring_soon'?'bg-amber-50/30':p.status==='expired'?'bg-red-50/30':''}`}>
                    <td className="px-4 py-3 font-mono font-semibold text-[#1a2e4a]">{p.permitNo}</td>
                    <td className="px-4 py-3 font-medium text-[#1a2e4a] whitespace-nowrap">{op ? `${op.firstName} ${op.lastName}` : '—'}</td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{tri ? `${tri.plateNo}` : '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${p.type==='new'?'bg-blue-100 text-blue-700':'bg-purple-100 text-purple-700'}`}>{p.type}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{new Date(p.issuedDate).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'2-digit'})}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-gray-500 block">
                        {new Date(p.expiryDate).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'2-digit'})}
                      </span>
                      <span className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-xs font-semibold ${cd.cls}`}>
                        {cd.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${statusStyle[p.status]}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusDot[p.status]}`}/>{p.status.replace('_',' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${payStyle[p.paymentStatus]}`}>{p.paymentStatus}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setViewItem(p)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors" title="View"><FaEye size={12}/></button>
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-blue-50 text-blue-500 hover:text-blue-700 transition-colors" title="Edit"><FaEdit size={12}/></button>
                        <button onClick={() => setPrintItem(p)} className="p-1.5 rounded hover:bg-indigo-50 text-indigo-500 hover:text-indigo-700 transition-colors" title="Print"><FaPrint size={12}/></button>
                        {(p.status === 'expiring_soon' || p.status === 'expired') && (
                          <button onClick={() => { setRenewItem(p); setRenewMethod('cash'); }}
                            className="p-1.5 rounded hover:bg-green-50 text-green-500 hover:text-green-700 transition-colors" title="Renew">
                            <FaSync size={12}/>
                          </button>
                        )}
                        <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors" title="Delete"><FaTrash size={12}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* View modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between bg-[#1a2e4a] rounded-t-xl px-6 py-4">
              <h3 className="text-white font-bold text-sm">Permit Details</h3>
              <button onClick={() => setViewItem(null)} className="text-gray-400 hover:text-white"><FaTimes size={15}/></button>
            </div>
            <div className="p-6 space-y-2">
              <div className="flex items-center justify-between mb-3">
                <p className="font-mono font-bold text-[#1a2e4a] text-lg">{viewItem.permitNo}</p>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle[viewItem.status]}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusDot[viewItem.status]}`}/>{viewItem.status.replace('_',' ')}
                </span>
              </div>
              {[
                { label:'Operator',    value: (() => { const op=getOp(viewItem.operatorId); return op?`${op.firstName} ${op.lastName}`:'—'; })() },
                { label:'Tricycle',    value: (() => { const t=getTri(viewItem.tricycleId); return t?`${t.plateNo} — ${t.make} ${t.model}`:'—'; })() },
                { label:'Type',        value: viewItem.type },
                { label:'Issued',      value: new Date(viewItem.issuedDate).toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric'}) },
                { label:'Expiry',      value: new Date(viewItem.expiryDate).toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric'}) },
                { label:'Fee',         value: `₱${viewItem.fee.toLocaleString()}` },
                { label:'Payment',     value: viewItem.paymentStatus },
              ].map(r => (
                <div key={r.label} className="flex justify-between py-1.5 border-b border-gray-50 text-sm">
                  <span className="text-gray-500 font-medium">{r.label}</span>
                  <span className="text-[#1a2e4a] font-semibold capitalize">{r.value}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 px-6 pb-5">
              <button onClick={() => setViewItem(null)} className="btn-outline text-sm px-5 py-2">Close</button>
              <button onClick={() => { setPrintItem(viewItem); setViewItem(null); }} className="btn-primary text-sm px-5 py-2"><FaPrint size={12}/> Print</button>
            </div>
          </div>
        </div>
      )}

      {/* Print modal */}
      {printItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between bg-[#1a2e4a] rounded-t-xl px-6 py-4 no-print">
              <h3 className="text-white font-bold text-sm">Print Permit</h3>
              <button onClick={() => setPrintItem(null)} className="text-gray-400 hover:text-white"><FaTimes size={15}/></button>
            </div>
            <div className="p-6">
              <div className="border-2 border-[#1a2e4a] rounded-lg p-6 font-serif">
                <div className="text-center border-b border-gray-300 pb-4 mb-4">
                  <p className="text-xs text-gray-500 uppercase tracking-widest">Republic of the Philippines</p>
                  <p className="text-sm font-bold text-[#1a2e4a] uppercase tracking-wider">Municipality of Naujan</p>
                  <p className="text-xs text-gray-600">Province of Oriental Mindoro</p>
                  <p className="text-xs font-semibold text-gray-700 mt-1">Business Permit and License Division</p>
                </div>
                <div className="text-center mb-4">
                  <p className="text-base font-extrabold text-[#1a2e4a] uppercase tracking-widest">Tricycle Operator Permit</p>
                  <p className="text-xs text-gray-500 mt-0.5">Official Document — Not Transferable</p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between border-b border-dashed border-gray-300 pb-1">
                    <span className="text-gray-600 font-medium">Permit No.</span>
                    <span className="font-bold text-[#1a2e4a] font-mono">{printItem.permitNo}</span>
                  </div>
                  <div className="flex justify-between border-b border-dashed border-gray-300 pb-1">
                    <span className="text-gray-600 font-medium">Operator</span>
                    <span className="font-bold text-[#1a2e4a]">{(() => { const op=getOp(printItem.operatorId); return op?`${op.firstName} ${op.lastName}`:'—'; })()}</span>
                  </div>
                  <div className="flex justify-between border-b border-dashed border-gray-300 pb-1">
                    <span className="text-gray-600 font-medium">Plate No.</span>
                    <span className="font-bold text-[#1a2e4a]">{getTri(printItem.tricycleId)?.plateNo ?? '—'}</span>
                  </div>
                  <div className="flex justify-between border-b border-dashed border-gray-300 pb-1">
                    <span className="text-gray-600 font-medium">Vehicle</span>
                    <span className="font-bold text-[#1a2e4a]">{(() => { const t=getTri(printItem.tricycleId); return t?`${t.make} ${t.model} ${t.year}`:'—'; })()}</span>
                  </div>
                  <div className="flex justify-between border-b border-dashed border-gray-300 pb-1">
                    <span className="text-gray-600 font-medium">Date Issued</span>
                    <span className="font-semibold">{new Date(printItem.issuedDate).toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric'})}</span>
                  </div>
                  <div className="flex justify-between border-b border-dashed border-gray-300 pb-1">
                    <span className="text-gray-600 font-medium">Valid Until</span>
                    <span className="font-bold text-[#1a2e4a]">{new Date(printItem.expiryDate).toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric'})}</span>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-gray-300 flex justify-between items-end">
                  <div className="text-center">
                    <div className="w-32 border-b border-gray-400 mb-1"/>
                    <p className="text-xs text-gray-500">Authorized Signature</p>
                    <p className="text-xs font-semibold text-[#1a2e4a]">BPLD Chief</p>
                  </div>
                  <div className="text-center">
                    <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded flex items-center justify-center">
                      <span className="text-xs text-gray-400">Official<br/>Seal</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 px-6 pb-5 no-print">
              <button onClick={() => setPrintItem(null)} className="btn-outline text-sm px-5 py-2">Close</button>
              <button onClick={() => window.print()} className="btn-primary text-sm px-5 py-2"><FaPrint size={12}/> Print</button>
            </div>
          </div>
        </div>
      )}

      {/* Renew modal */}
      {renewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between bg-[#1a2e4a] rounded-t-xl px-6 py-4">
              <h3 className="text-white font-bold text-sm">Renew Permit</h3>
              <button onClick={() => setRenewItem(null)} className="text-gray-400 hover:text-white"><FaTimes size={15}/></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-[#f4f6f9] rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Permit No.</span>
                  <span className="font-bold text-[#1a2e4a] font-mono">{renewItem.permitNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Current Expiry</span>
                  <span className="font-semibold text-red-600">{new Date(renewItem.expiryDate).toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'})}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">New Expiry</span>
                  <span className="font-semibold text-green-600">{(() => {
                    const d = new Date(renewItem.expiryDate);
                    d.setFullYear(d.getFullYear() + 1);
                    return d.toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'});
                  })()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Renewal Fee</span>
                  <span className="font-bold text-[#1a2e4a]">₱850</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Payment Method</label>
                <select className="input-field text-sm py-2 bg-white" value={renewMethod}
                  onChange={e => setRenewMethod(e.target.value as 'cash' | 'gcash' | 'maya')}>
                  <option value="cash">Cash</option>
                  <option value="gcash">GCash</option>
                  <option value="maya">Maya</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 pb-6">
              <button onClick={() => setRenewItem(null)} className="btn-outline text-sm px-5 py-2">Cancel</button>
              <button onClick={handleRenew} className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded text-sm font-semibold transition-colors">Confirm Renewal</button>
            </div>
          </div>
        </div>
      )}

      {/* Batch renew confirm */}
      {batchConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-7 text-center">
            <div className="text-4xl mb-3">🔄</div>
            <h3 className="font-bold text-[#1a2e4a] text-lg mb-2">Renew All Expiring Permits?</h3>
            <p className="text-gray-500 text-sm mb-6">
              Renew {tabCount('expiring_soon')} expiring permit(s)? This will set their expiry to +1 year from today and status to active.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setBatchConfirmOpen(false)} className="btn-outline text-sm px-5 py-2">Cancel</button>
              <button onClick={handleBatchRenew} className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-2 rounded text-sm font-semibold transition-colors">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between bg-[#1a2e4a] rounded-t-xl px-6 py-4 sticky top-0">
              <h3 className="text-white font-bold text-sm">{editItem ? 'Edit Permit' : 'Issue New Permit'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white"><FaTimes size={15}/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Operator</label>
                <select className={`input-field text-sm py-2 bg-white ${errors.operatorId?'border-red-400':''}`}
                  value={form.operatorId||''} onChange={e=>set('operatorId',Number(e.target.value))}>
                  <option value="">— Select Operator —</option>
                  {mockOperators.map(o=><option key={o.id} value={o.id}>{o.firstName} {o.lastName} ({o.operatorNo})</option>)}
                </select>
                {errors.operatorId && <p className="text-red-500 text-xs mt-0.5">{errors.operatorId}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Tricycle</label>
                <select className={`input-field text-sm py-2 bg-white ${errors.tricycleId?'border-red-400':''}`}
                  value={form.tricycleId||''} onChange={e=>set('tricycleId',Number(e.target.value))}>
                  <option value="">— Select Tricycle —</option>
                  {mockTricycles.map(t=><option key={t.id} value={t.id}>{t.plateNo} — {t.make} {t.model}</option>)}
                </select>
                {errors.tricycleId && <p className="text-red-500 text-xs mt-0.5">{errors.tricycleId}</p>}
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Type</label>
                  <select className="input-field text-sm py-2 bg-white" value={form.type} onChange={e=>set('type',e.target.value)}>
                    <option value="new">New</option>
                    <option value="renewal">Renewal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Issued</label>
                  <input type="date" className={`input-field text-sm py-2 ${errors.issuedDate?'border-red-400':''}`} value={form.issuedDate} onChange={e=>set('issuedDate',e.target.value)}/>
                  {errors.issuedDate && <p className="text-red-500 text-xs mt-0.5">{errors.issuedDate}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Expiry</label>
                  <input type="date" className={`input-field text-sm py-2 ${errors.expiryDate?'border-red-400':''}`} value={form.expiryDate} onChange={e=>set('expiryDate',e.target.value)}/>
                  {errors.expiryDate && <p className="text-red-500 text-xs mt-0.5">{errors.expiryDate}</p>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Status</label>
                  <select className="input-field text-sm py-2 bg-white" value={form.status} onChange={e=>set('status',e.target.value)}>
                    <option value="active">Active</option>
                    <option value="expiring_soon">Expiring Soon</option>
                    <option value="expired">Expired</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Fee (₱)</label>
                  <input type="number" className="input-field text-sm py-2" value={form.fee} onChange={e=>set('fee',Number(e.target.value))}/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Payment</label>
                  <select className="input-field text-sm py-2 bg-white" value={form.paymentStatus} onChange={e=>set('paymentStatus',e.target.value)}>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="unpaid">Unpaid</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 pb-6">
              <button onClick={() => setModalOpen(false)} className="btn-outline text-sm px-5 py-2">Cancel</button>
              <button onClick={handleSave} className="btn-primary text-sm px-5 py-2">{editItem ? 'Save Changes' : 'Issue Permit'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-7 text-center">
            <div className="text-4xl mb-3">🗑️</div>
            <h3 className="font-bold text-[#1a2e4a] text-lg mb-2">Delete this permit?</h3>
            <p className="text-gray-500 text-sm mb-6">This action is permanent and cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setDeleteId(null)} className="btn-outline text-sm px-5 py-2">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded text-sm font-semibold transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Permits;
