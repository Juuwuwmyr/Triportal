import { useState } from 'react';
import { FaPlus, FaSearch, FaEdit, FaBan, FaCheckCircle, FaTimes, FaDownload, FaEye, FaFilter, FaCommentAlt } from 'react-icons/fa';
import { mockOperators, mockPermits, mockSmsLogs, Operator, Permit, SmsLog } from '../../data/mockData';

const ITEMS_PER_PAGE = 8;
const BARANGAYS = ['Poblacion','Bancuro','Buhangin','Nag-Iba','Tagumpay','Mabini','Masagana','Matingain','Bucayao','Concepcion'];
const initForm = { firstName: '', lastName: '', middleName: '', email: '', phone: '', address: '', birthDate: '', status: 'active' as 'active' | 'inactive' };

const Operators = () => {
  const [operators, setOperators] = useState<Operator[]>(mockOperators);
  const [search, setSearch]       = useState('');
  const [statusF, setStatusF]     = useState('all');
  const [permitFilter, setPermitFilter] = useState('all');
  const [page, setPage]           = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewItem, setViewItem]   = useState<Operator | null>(null);
  const [editItem, setEditItem]   = useState<Operator | null>(null);
  const [form, setForm]           = useState(initForm);
  const [errors, setErrors]       = useState<Record<string, string>>({});

  // SMS state
  const [smsLogs, setSmsLogs]       = useState<SmsLog[]>(mockSmsLogs);
  const [smsModalOp, setSmsModalOp] = useState<Operator | null>(null);
  const [smsName, setSmsName]       = useState('');
  const [smsPhone, setSmsPhone]     = useState('');
  const [smsMsgType, setSmsMsgType] = useState<SmsLog['type']>('expiry_reminder');
  const [smsMsg, setSmsMsg]         = useState('');
  const [smsBanner, setSmsBanner]   = useState('');

  // Bulk action state
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const getPermitStatus = (operatorId: number): Permit['status'] | null => {
    const p = mockPermits.find(p => p.operatorId === operatorId);
    return p ? p.status : null;
  };

  const filtered = operators.filter(o => {
    const name = `${o.firstName} ${o.lastName} ${o.operatorNo}`.toLowerCase();
    const matchName   = name.includes(search.toLowerCase());
    const matchStatus = statusF === 'all' || o.status === statusF;
    const ps          = getPermitStatus(o.id);
    const matchPermit = permitFilter === 'all' || (ps !== null && ps === permitFilter);
    return matchName && matchStatus && matchPermit;
  });
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated  = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const openAdd = () => { setEditItem(null); setForm(initForm); setErrors({}); setModalOpen(true); };
  const openEdit = (o: Operator) => {
    setEditItem(o);
    setForm({ firstName: o.firstName, lastName: o.lastName, middleName: o.middleName, email: o.email, phone: o.phone, address: o.address, birthDate: o.birthDate, status: o.status });
    setErrors({}); setModalOpen(true);
  };

  const openSmsModal = (op: Operator) => {
    setSmsModalOp(op);
    setSmsName(`${op.firstName} ${op.lastName}`);
    setSmsPhone(op.phone);
    setSmsMsgType('expiry_reminder');
    setSmsMsg('Your tricycle permit is expiring soon. Please visit the BPLD office to renew. - Naujan BPLD');
  };

  const handleSendSms = () => {
    if (!smsModalOp) return;
    const newLog: SmsLog = {
      id: smsLogs.length + 1,
      recipient: smsName,
      phone: smsPhone,
      message: smsMsg,
      type: smsMsgType,
      status: 'sent',
      sentAt: new Date().toISOString(),
    };
    setSmsLogs(prev => [newLog, ...prev]);
    setSmsModalOp(null);
    setSmsBanner(`SMS sent to ${smsName}`);
    setTimeout(() => setSmsBanner(''), 3000);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.lastName.trim())  e.lastName  = 'Required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Invalid email';
    if (!form.phone.trim())     e.phone     = 'Required';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editItem) {
      setOperators(prev => prev.map(o => o.id === editItem.id ? { ...o, ...form } : o));
    } else {
      const next: Operator = {
        id: operators.length + 1,
        operatorNo: `OP-${new Date().getFullYear()}-${String(operators.length + 1).padStart(3,'0')}`,
        ...form, registered: new Date().toISOString().split('T')[0],
      };
      setOperators(prev => [next, ...prev]);
    }
    setModalOpen(false);
  };

  const toggleStatus = (id: number) =>
    setOperators(prev => prev.map(o => o.id === id ? { ...o, status: o.status === 'active' ? 'inactive' : 'active' } : o));

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const counts = { all: operators.length, active: operators.filter(o => o.status === 'active').length, inactive: operators.filter(o => o.status === 'inactive').length };

  const permitBadgeClass = (status: Permit['status']) => {
    if (status === 'active')        return 'bg-green-100 text-green-700';
    if (status === 'expiring_soon') return 'bg-amber-100 text-amber-700';
    if (status === 'expired')       return 'bg-red-100 text-red-600';
    return 'bg-gray-100 text-gray-500';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1a2e4a]">Operator Management</h1>
          <p className="text-gray-500 text-sm mt-0.5">Register and manage tricycle operators in Naujan.</p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-1.5 border border-gray-300 bg-white text-gray-600 px-3 py-2 rounded-lg text-xs font-semibold hover:border-gray-400 transition-colors">
            <FaDownload size={11}/> Export
          </button>
          <button onClick={openAdd} className="btn-primary text-xs py-2 px-4">
            <FaPlus size={11}/> Register Operator
          </button>
        </div>
      </div>

      {smsBanner && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-3 flex items-center gap-2 text-green-700 text-sm font-semibold">
          <FaCommentAlt size={13}/> {smsBanner}
        </div>
      )}

      {/* Summary chips */}
      <div className="flex flex-wrap gap-3">
        {[{ label:'All Operators', val: counts.all, cls:'bg-white border-gray-200 text-gray-700' },
          { label:'Active',        val: counts.active, cls:'bg-green-50 border-green-200 text-green-700' },
          { label:'Inactive',      val: counts.inactive, cls:'bg-gray-50 border-gray-200 text-gray-500' }
        ].map(c => (
          <div key={c.label} className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${c.cls}`}>
            {c.label} <span className="font-bold">{c.val}</span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={12}/>
          <input className="input-field pl-9 text-sm py-2" placeholder="Search by name or operator no…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}/>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <FaFilter className="text-gray-400" size={12}/>
          <select className="input-field text-sm py-2 w-36 bg-white" value={statusF}
            onChange={e => { setStatusF(e.target.value); setPage(1); }}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select className="input-field text-sm py-2 w-40 bg-white" value={permitFilter}
            onChange={e => { setPermitFilter(e.target.value); setPage(1); }}>
            <option value="all">All Permits</option>
            <option value="active">Active</option>
            <option value="expiring_soon">Expiring Soon</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-[#f4f6f9]">
          <span className="text-xs text-gray-500 font-medium">Showing {paginated.length} of {filtered.length} operators</span>
          <span className="text-xs text-gray-400">Page {page} of {totalPages || 1}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#f4f6f9] border-b border-gray-100">
              <tr>
                <th className="px-3 py-3 w-8">
                  <input type="checkbox"
                    onChange={e => setSelectedIds(e.target.checked ? paginated.map(o => o.id) : [])}
                    checked={selectedIds.length === paginated.length && paginated.length > 0}/>
                </th>
                {['Operator No.','Name','Contact','Address','Status','Permit','Registered','Actions'].map(h => (
                  <th key={h} className="text-left text-xs text-gray-500 font-semibold px-5 py-3 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginated.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-14 text-gray-400 text-sm">No operators found.</td></tr>
              ) : paginated.map(o => {
                const ps = getPermitStatus(o.id);
                return (
                  <tr key={o.id} className="hover:bg-[#f9fafb] transition-colors">
                    <td className="px-3 py-3">
                      <input type="checkbox" checked={selectedIds.includes(o.id)}
                        onChange={e => setSelectedIds(prev => e.target.checked ? [...prev, o.id] : prev.filter(id => id !== o.id))}/>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-[#1a2e4a]">{o.operatorNo}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#1a2e4a] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {o.firstName[0]}{o.lastName[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-xs text-[#1a2e4a] whitespace-nowrap">{o.firstName} {o.lastName}</p>
                          <p className="text-gray-400 text-xs">{o.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500 text-xs">{o.phone}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs whitespace-nowrap">{o.address}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${o.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${o.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`}/>
                        {o.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {ps === null
                        ? <span className="text-gray-400 text-xs">—</span>
                        : <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${permitBadgeClass(ps)}`}>{ps.replace('_',' ')}</span>
                      }
                    </td>
                    <td className="px-5 py-3 text-gray-500 text-xs whitespace-nowrap">
                      {new Date(o.registered).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setViewItem(o)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors" title="View"><FaEye size={13}/></button>
                        <button onClick={() => openEdit(o)} className="p-1.5 rounded hover:bg-blue-50 text-blue-500 hover:text-blue-700 transition-colors" title="Edit"><FaEdit size={13}/></button>
                        <button onClick={() => toggleStatus(o.id)}
                          className={`p-1.5 rounded transition-colors ${o.status === 'active' ? 'hover:bg-red-50 text-red-400 hover:text-red-600' : 'hover:bg-green-50 text-green-500 hover:text-green-700'}`}
                          title={o.status === 'active' ? 'Deactivate' : 'Activate'}>
                          {o.status === 'active' ? <FaBan size={13}/> : <FaCheckCircle size={13}/>}
                        </button>
                        <button onClick={() => openSmsModal(o)} className="p-1.5 rounded hover:bg-indigo-50 text-indigo-400 hover:text-indigo-700 transition-colors" title="Send SMS">
                          <FaCommentAlt size={13}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-[#f4f6f9]">
            <span className="text-xs text-gray-500">{filtered.length} total records</span>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}
                className="px-3 py-1.5 text-xs rounded border border-gray-200 bg-white disabled:opacity-40 hover:bg-[#1a2e4a] hover:text-white hover:border-[#1a2e4a] transition-all">← Prev</button>
              {Array.from({length: totalPages},(_,i)=>i+1).map(p=>(
                <button key={p} onClick={() => setPage(p)}
                  className={`px-3 py-1.5 text-xs rounded border transition-all ${p===page?'bg-[#1a2e4a] text-white border-[#1a2e4a]':'border-gray-200 bg-white hover:bg-gray-100'}`}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}
                className="px-3 py-1.5 text-xs rounded border border-gray-200 bg-white disabled:opacity-40 hover:bg-[#1a2e4a] hover:text-white hover:border-[#1a2e4a] transition-all">Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* View modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between bg-[#1a2e4a] rounded-t-xl px-6 py-4">
              <h3 className="text-white font-bold text-sm">Operator Details</h3>
              <button onClick={() => setViewItem(null)} className="text-gray-400 hover:text-white"><FaTimes size={15}/></button>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                <div className="w-14 h-14 rounded-full bg-[#1a2e4a] flex items-center justify-center text-white text-xl font-bold">{viewItem.firstName[0]}{viewItem.lastName[0]}</div>
                <div>
                  <p className="font-bold text-[#1a2e4a] text-lg">{viewItem.firstName} {viewItem.middleName} {viewItem.lastName}</p>
                  <p className="text-xs font-mono text-gray-500">{viewItem.operatorNo}</p>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${viewItem.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {viewItem.status}
                  </span>
                </div>
              </div>
              {[
                { label: 'Email',       value: viewItem.email },
                { label: 'Phone',       value: viewItem.phone },
                { label: 'Address',     value: viewItem.address },
                { label: 'Birth Date',  value: new Date(viewItem.birthDate).toLocaleDateString('en-PH', { year:'numeric',month:'long',day:'numeric' }) },
                { label: 'Registered',  value: new Date(viewItem.registered).toLocaleDateString('en-PH', { year:'numeric',month:'long',day:'numeric' }) },
              ].map(r => (
                <div key={r.label} className="flex justify-between py-1.5 border-b border-gray-50 text-sm">
                  <span className="text-gray-500 font-medium">{r.label}</span>
                  <span className="text-[#1a2e4a] font-semibold text-right max-w-[220px]">{r.value}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 px-6 pb-5">
              <button onClick={() => setViewItem(null)} className="btn-outline text-sm px-5 py-2">Close</button>
              <button onClick={() => { openEdit(viewItem); setViewItem(null); }} className="btn-primary text-sm px-5 py-2">Edit</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between bg-[#1a2e4a] rounded-t-xl px-6 py-4 sticky top-0">
              <h3 className="text-white font-bold text-sm">{editItem ? 'Edit Operator' : 'Register New Operator'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white"><FaTimes size={15}/></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Personal Information</p>
              <div className="grid grid-cols-2 gap-4">
                {(['firstName','lastName'] as const).map(k => (
                  <div key={k}>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">{k==='firstName'?'First Name':'Last Name'}</label>
                    <input className={`input-field text-sm py-2 ${errors[k]?'border-red-400':''}`} value={form[k]} onChange={e=>set(k,e.target.value)} placeholder={k==='firstName'?'Juan':'Dela Cruz'}/>
                    {errors[k] && <p className="text-red-500 text-xs mt-0.5">{errors[k]}</p>}
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Middle Name</label>
                <input className="input-field text-sm py-2" value={form.middleName} onChange={e=>set('middleName',e.target.value)} placeholder="Santos"/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Email Address</label>
                <input type="email" className={`input-field text-sm py-2 ${errors.email?'border-red-400':''}`} value={form.email} onChange={e=>set('email',e.target.value)} placeholder="juan@example.com"/>
                {errors.email && <p className="text-red-500 text-xs mt-0.5">{errors.email}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Phone</label>
                  <input className={`input-field text-sm py-2 ${errors.phone?'border-red-400':''}`} value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="09XXXXXXXXX"/>
                  {errors.phone && <p className="text-red-500 text-xs mt-0.5">{errors.phone}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Birth Date</label>
                  <input type="date" className="input-field text-sm py-2" value={form.birthDate} onChange={e=>set('birthDate',e.target.value)}/>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Barangay Address</label>
                <select className="input-field text-sm py-2 bg-white" value={form.address} onChange={e=>set('address',e.target.value)}>
                  <option value="">— Select Barangay —</option>
                  {BARANGAYS.map(b=><option key={b} value={`Brgy. ${b}, Naujan`}>Brgy. {b}, Naujan</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Status</label>
                <select className="input-field text-sm py-2 bg-white" value={form.status} onChange={e=>set('status',e.target.value)}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 pb-6">
              <button onClick={() => setModalOpen(false)} className="btn-outline text-sm px-5 py-2">Cancel</button>
              <button onClick={handleSave} className="btn-primary text-sm px-5 py-2">{editItem ? 'Save Changes' : 'Register Operator'}</button>
            </div>
          </div>
        </div>
      )}

      {/* SMS modal */}
      {smsModalOp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between bg-[#1a2e4a] rounded-t-xl px-6 py-4">
              <h3 className="text-white font-bold text-sm">Send SMS to {smsModalOp.firstName} {smsModalOp.lastName}</h3>
              <button onClick={() => setSmsModalOp(null)} className="text-gray-400 hover:text-white"><FaTimes size={15}/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Recipient Name</label>
                <input className="input-field text-sm py-2" value={smsName} onChange={e => setSmsName(e.target.value)}/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Phone</label>
                <input className="input-field text-sm py-2" value={smsPhone} onChange={e => setSmsPhone(e.target.value)}/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Message Type</label>
                <select className="input-field text-sm py-2 bg-white" value={smsMsgType}
                  onChange={e => setSmsMsgType(e.target.value as SmsLog['type'])}>
                  <option value="expiry_reminder">Expiry Reminder</option>
                  <option value="renewal_notice">Renewal Notice</option>
                  <option value="payment_confirmation">Payment Confirmation</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Message</label>
                <textarea className="input-field text-sm py-2 resize-none" rows={4}
                  value={smsMsg} onChange={e => setSmsMsg(e.target.value)}/>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 pb-6">
              <button onClick={() => setSmsModalOp(null)} className="btn-outline text-sm px-5 py-2">Cancel</button>
              <button onClick={handleSendSms} className="btn-primary text-sm px-5 py-2">Send SMS</button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk action floating bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 bg-[#1a2e4a] text-white px-6 py-3 rounded-full shadow-2xl">
          <span className="text-xs font-semibold">{selectedIds.length} selected</span>
          <button className="bg-[#c9a84c] text-[#1a2e4a] px-4 py-1.5 rounded-full text-xs font-bold hover:bg-[#b8963e]">
            Send SMS to {selectedIds.length}
          </button>
          <button className="border border-white/40 px-4 py-1.5 rounded-full text-xs font-bold hover:bg-white/10">
            Export {selectedIds.length}
          </button>
          <button onClick={() => setSelectedIds([])} className="ml-2 text-white/60 hover:text-white"><FaTimes size={12}/></button>
        </div>
      )}
    </div>
  );
};

export default Operators;
