import { useState } from 'react';
import { FaSave, FaUser, FaLock, FaCog, FaSms, FaShieldAlt, FaCamera, FaEye, FaEyeSlash, FaHistory } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { feeSchedule } from '../../data/mockData';

type Tab = 'profile' | 'security' | 'system' | 'sms' | 'audit';

const AUDIT_ENTRIES: { action: string; user: string; timestamp: string; ip: string }[] = [
  { action: 'Permit TP-2024-001 renewed',               user: 'BPLD Administrator', timestamp: '2026-01-15 09:12:03', ip: '192.168.1.100' },
  { action: 'SMS sent to Juan Dela Cruz',               user: 'BPLD Administrator', timestamp: '2026-01-15 09:14:22', ip: '192.168.1.100' },
  { action: 'Payment PAY-2024-010 confirmed',           user: 'BPLD Administrator', timestamp: '2026-01-14 14:30:11', ip: '192.168.1.102' },
  { action: 'Operator OP-2024-003 status changed',      user: 'BPLD Administrator', timestamp: '2026-01-14 11:05:49', ip: '192.168.1.100' },
  { action: 'Permit TP-2024-004 issued',                user: 'BPLD Administrator', timestamp: '2026-01-13 10:22:00', ip: '192.168.1.100' },
  { action: 'Driver DR-2024-006 deactivated',           user: 'BPLD Administrator', timestamp: '2026-01-12 16:00:35', ip: '192.168.1.103' },
  { action: 'Bulk SMS sent to 3 operators',             user: 'BPLD Administrator', timestamp: '2026-01-12 09:00:01', ip: '192.168.1.100' },
  { action: 'Fee schedule updated',                     user: 'BPLD Administrator', timestamp: '2026-01-11 13:45:00', ip: '192.168.1.100' },
  { action: 'Admin password changed',                   user: 'BPLD Administrator', timestamp: '2026-01-10 08:30:00', ip: '192.168.1.100' },
  { action: 'Report "Q4 2025 Summary" generated',       user: 'BPLD Administrator', timestamp: '2026-01-10 07:55:12', ip: '192.168.1.100' },
];

const Toggle = ({ on, onChange }: { on: boolean; onChange: () => void }) => (
  <button onClick={onChange}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${on ? 'bg-[#1a2e4a]' : 'bg-gray-200'}`}>
    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${on ? 'translate-x-6' : 'translate-x-1'}`}/>
  </button>
);

const ToggleRow = ({ label, sub, on, onChange }: { label: string; sub: string; on: boolean; onChange: () => void }) => (
  <div className="flex items-center justify-between p-4 bg-[#f4f6f9] rounded-lg border border-gray-100">
    <div>
      <p className="text-sm font-semibold text-[#1a2e4a]">{label}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </div>
    <Toggle on={on} onChange={onChange}/>
  </div>
);

const Settings = () => {
  const { user }             = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [saved, setSaved]    = useState('');

  const triggerSave = (label: string) => {
    setSaved(label); setTimeout(() => setSaved(''), 2500);
  };

  /* Profile */
  const [profile, setProfile] = useState({
    firstName: 'BPLD', lastName: 'Administrator',
    email: user?.email ?? 'admin@naujan.gov.ph',
    phone: '(043) 288-0001',
    position: 'BPLD Staff',
    department: 'Business Permit and License Division',
    bio: 'Administrator of the Naujan Municipal BPLD Tricycle Permit Management Portal.',
  });

  /* Security */
  const [sec, setSec]         = useState({ current: '', newPass: '', confirm: '' });
  const [secErrors, setSecErrors] = useState<Record<string, string>>({});
  const [twoFA, setTwoFA]     = useState(false);
  const [sessionLog, setSessionLog] = useState(true);
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [showNewPass, setShowNewPass] = useState(false);

  const handleSecSave = () => {
    const e: Record<string, string> = {};
    if (!sec.current)              e.current  = 'Enter your current password.';
    if (sec.newPass.length < 8)    e.newPass  = 'Password must be at least 8 characters.';
    if (sec.newPass !== sec.confirm) e.confirm = 'Passwords do not match.';
    setSecErrors(e);
    if (!Object.keys(e).length) {
      setSec({ current: '', newPass: '', confirm: '' });
      triggerSave('Security settings');
    }
  };

  /* System */
  const [sys, setSys] = useState({
    portalName: 'TRIPORTAL',
    municipalityName: 'Naujan',
    provinceName: 'Oriental Mindoro',
    timezone: 'Asia/Manila',
    sessionTimeout: '30',
    maintenanceMode: false,
    allowRegistration: true,
    requireApproval: true,
  });

  /* Fee schedule */
  const [fees, setFees] = useState({
    operatorPermit: feeSchedule.operatorPermit,
    driverPermit:   feeSchedule.driverPermit,
    penalty:        feeSchedule.penalty,
    sticker:        feeSchedule.sticker,
  });

  /* SMS / API */
  const [smsConfig, setSmsConfig] = useState({
    provider: 'Semaphore',
    apiKey: 'sk_live_xxxxxxxxxxxxxxxxxxxx',
    senderName: 'NAUJAN-BPLD',
    testNumber: '',
    autoExpiry: true,
    autoPayment: true,
    balance: 450,
  });
  const [showApiKey, setShowApiKey] = useState(false);
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult]   = useState('');

  /* Email notifications */
  const [emailNotifEnabled, setEmailNotifEnabled] = useState(false);
  const [adminEmail, setAdminEmail]               = useState('admin@naujan.gov.ph');

  const handleTestSMS = () => {
    if (!smsConfig.testNumber.match(/^09\d{9}$/)) { setTestResult('Invalid number. Use 09XXXXXXXXX format.'); return; }
    setTestSending(true); setTestResult('');
    setTimeout(() => {
      setTestSending(false);
      setTestResult(`Test SMS sent to ${smsConfig.testNumber}. Check your phone. (Demo — no actual SMS sent)`);
    }, 1500);
  };

  const tabs = [
    { id: 'profile'  as Tab, label: 'My Profile',  icon: <FaUser size={13}/> },
    { id: 'security' as Tab, label: 'Security',    icon: <FaLock size={13}/> },
    { id: 'system'   as Tab, label: 'System',      icon: <FaCog  size={13}/> },
    { id: 'sms'      as Tab, label: 'SMS / API',   icon: <FaSms  size={13}/> },
    { id: 'audit'    as Tab, label: 'Audit Log',   icon: <FaHistory size={13}/> },
  ];

  const LabelInput = ({ label, value, onChange, type = 'text', placeholder, disabled = false }: {
    label: string; value: string; onChange?: (v: string) => void;
    type?: string; placeholder?: string; disabled?: boolean;
  }) => (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
      <input type={type} disabled={disabled} value={value}
        onChange={e => onChange?.(e.target.value)} placeholder={placeholder}
        className={`input-field text-sm py-2 ${disabled ? 'bg-gray-50 cursor-not-allowed text-gray-400' : ''}`}/>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#1a2e4a]">Settings</h1>
        <p className="text-gray-500 text-sm mt-0.5">Manage your profile, security preferences, and system configuration.</p>
      </div>

      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
          <FaSave size={13}/> {saved} saved successfully.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">

        {/* Sidebar */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 h-fit space-y-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                activeTab === t.id ? 'bg-[#1a2e4a] text-white' : 'text-gray-600 hover:bg-[#f4f6f9] hover:text-[#1a2e4a]'
              }`}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-6">

          {/* Profile */}
          {activeTab === 'profile' && (<>
            <div className="flex items-center gap-4 pb-5 border-b border-gray-100">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-[#1a2e4a] flex items-center justify-center text-white text-2xl font-bold">
                  {profile.firstName[0]}
                </div>
                <button className="absolute -bottom-1 -right-1 bg-[#c9a84c] p-1.5 rounded-full text-[#1a2e4a] hover:bg-[#b8963e] transition-colors">
                  <FaCamera size={10}/>
                </button>
              </div>
              <div>
                <p className="font-bold text-[#1a2e4a] text-base">{profile.firstName} {profile.lastName}</p>
                <p className="text-gray-400 text-sm">{profile.position}</p>
                <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded-full font-semibold mt-1">Administrator</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LabelInput label="First Name"       value={profile.firstName}  onChange={v => setProfile(p => ({...p,firstName:v}))}/>
              <LabelInput label="Last Name"        value={profile.lastName}   onChange={v => setProfile(p => ({...p,lastName:v}))}/>
              <LabelInput label="Email Address"    value={profile.email}      onChange={v => setProfile(p => ({...p,email:v}))} type="email"/>
              <LabelInput label="Phone Number"     value={profile.phone}      onChange={v => setProfile(p => ({...p,phone:v}))}/>
              <LabelInput label="Position / Title" value={profile.position}   onChange={v => setProfile(p => ({...p,position:v}))}/>
              <LabelInput label="Department"       value={profile.department} onChange={v => setProfile(p => ({...p,department:v}))}/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Short Bio</label>
              <textarea className="input-field text-sm py-2 resize-none" rows={3}
                value={profile.bio} onChange={e => setProfile(p => ({...p,bio:e.target.value}))}/>
            </div>
            <button onClick={() => triggerSave('Profile')} className="btn-primary text-sm px-6 py-2.5">
              <FaSave size={12}/> Save Profile
            </button>
          </>)}

          {/* Security */}
          {activeTab === 'security' && (<>
            <div>
              <h3 className="font-bold text-[#1a2e4a] text-sm flex items-center gap-2 mb-4">
                <FaLock className="text-[#c9a84c]"/> Change Password
              </h3>
              <div className="space-y-4 max-w-sm">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Current Password</label>
                  <input type="password" className={`input-field text-sm py-2 ${secErrors.current?'border-red-400':''}`}
                    value={sec.current} onChange={e=>setSec(p=>({...p,current:e.target.value}))} placeholder="••••••••"/>
                  {secErrors.current && <p className="text-red-500 text-xs mt-0.5">{secErrors.current}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">New Password</label>
                  <div className="relative">
                    <input type={showNewPass?'text':'password'} className={`input-field text-sm py-2 pr-10 ${secErrors.newPass?'border-red-400':''}`}
                      value={sec.newPass} onChange={e=>setSec(p=>({...p,newPass:e.target.value}))} placeholder="Min. 8 characters"/>
                    <button type="button" onClick={()=>setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showNewPass ? <FaEyeSlash size={14}/> : <FaEye size={14}/>}
                    </button>
                  </div>
                  {secErrors.newPass && <p className="text-red-500 text-xs mt-0.5">{secErrors.newPass}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Confirm New Password</label>
                  <input type="password" className={`input-field text-sm py-2 ${secErrors.confirm?'border-red-400':''}`}
                    value={sec.confirm} onChange={e=>setSec(p=>({...p,confirm:e.target.value}))} placeholder="••••••••"/>
                  {secErrors.confirm && <p className="text-red-500 text-xs mt-0.5">{secErrors.confirm}</p>}
                </div>
                <button onClick={handleSecSave} className="btn-primary text-sm px-6 py-2.5">
                  <FaSave size={12}/> Update Password
                </button>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-5 space-y-3">
              <h3 className="font-bold text-[#1a2e4a] text-sm flex items-center gap-2 mb-3">
                <FaShieldAlt className="text-[#c9a84c]"/> Security Preferences
              </h3>
              <ToggleRow label="Two-Factor Authentication" sub="Require a verification code on each login." on={twoFA} onChange={()=>setTwoFA(v=>!v)}/>
              <ToggleRow label="Session Activity Log" sub="Log all login events and IP addresses for audit." on={sessionLog} onChange={()=>setSessionLog(v=>!v)}/>
              <ToggleRow label="Login Alerts" sub="Send email notification on new login detected." on={loginAlerts} onChange={()=>setLoginAlerts(v=>!v)}/>
            </div>
            <div className="border-t border-gray-100 pt-5">
              <h3 className="font-bold text-[#1a2e4a] text-sm mb-3">Active Sessions</h3>
              {[
                { device: 'Chrome on Windows 11', ip: '192.168.1.100', time: 'Now · Current session', current: true },
                { device: 'Mobile Browser (iOS)',  ip: '192.168.1.105', time: '3 hours ago',           current: false },
              ].map((s,i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-[#f4f6f9] rounded-lg border border-gray-100 mb-2">
                  <div>
                    <p className="text-sm font-semibold text-[#1a2e4a]">{s.device}</p>
                    <p className="text-xs text-gray-400">{s.ip} · {s.time}</p>
                  </div>
                  {s.current
                    ? <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">Current</span>
                    : <button className="text-xs text-red-500 hover:text-red-700 font-semibold transition-colors">Revoke</button>
                  }
                </div>
              ))}
            </div>
          </>)}

          {/* System */}
          {activeTab === 'system' && (<>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LabelInput label="Portal Name"         value={sys.portalName}        onChange={v=>setSys(p=>({...p,portalName:v}))}/>
              <LabelInput label="Municipality Name"   value={sys.municipalityName}  onChange={v=>setSys(p=>({...p,municipalityName:v}))}/>
              <LabelInput label="Province"            value={sys.provinceName}      onChange={v=>setSys(p=>({...p,provinceName:v}))}/>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Timezone</label>
                <select className="input-field text-sm py-2 bg-white" value={sys.timezone} onChange={e=>setSys(p=>({...p,timezone:e.target.value}))}>
                  <option value="Asia/Manila">Asia/Manila (UTC+8)</option>
                  <option value="UTC">UTC (UTC+0)</option>
                </select>
              </div>
              <LabelInput label="Session Timeout (min)" value={sys.sessionTimeout} type="number" onChange={v=>setSys(p=>({...p,sessionTimeout:v}))}/>
            </div>
            <div className="border-t border-gray-100 pt-5 space-y-3">
              <h3 className="font-bold text-[#1a2e4a] text-sm mb-3">Portal Controls</h3>
              <ToggleRow label="Maintenance Mode"       sub="Disable public access to the portal temporarily."      on={sys.maintenanceMode}   onChange={()=>setSys(p=>({...p,maintenanceMode:!p.maintenanceMode}))}/>
              <ToggleRow label="Allow New Registrations" sub="Let operators and drivers submit permit applications." on={sys.allowRegistration} onChange={()=>setSys(p=>({...p,allowRegistration:!p.allowRegistration}))}/>
              <ToggleRow label="Require Admin Approval"  sub="New applications must be approved before access."     on={sys.requireApproval}   onChange={()=>setSys(p=>({...p,requireApproval:!p.requireApproval}))}/>
            </div>
            <div className="border-t border-gray-100 pt-5 space-y-3">
              <h3 className="font-bold text-[#1a2e4a] text-sm mb-3">Fee Schedule</h3>
              <div className="grid grid-cols-2 gap-4">
                {([
                  { key: 'operatorPermit' as const, label: 'Operator Permit Fee (₱)' },
                  { key: 'driverPermit'   as const, label: 'Driver Permit Fee (₱)' },
                  { key: 'penalty'        as const, label: 'Penalty Fee (₱)' },
                  { key: 'sticker'        as const, label: 'Sticker Fee (₱)' },
                ]).map(f => (
                  <div key={f.key}>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{f.label}</label>
                    <input type="number" className="input-field text-sm py-2"
                      value={fees[f.key]}
                      onChange={e => setFees(prev => ({ ...prev, [f.key]: Number(e.target.value) }))}/>
                  </div>
                ))}
              </div>
              <button onClick={() => triggerSave('Fee schedule')} className="btn-primary text-sm px-6 py-2.5">
                <FaSave size={12}/> Save Fee Schedule
              </button>
            </div>
            <button onClick={() => triggerSave('System settings')} className="btn-primary text-sm px-6 py-2.5">
              <FaSave size={12}/> Save System Settings
            </button>
          </>)}

          {/* SMS / API */}
          {activeTab === 'sms' && (<>
            <div className="bg-[#f4f6f9] rounded-xl p-4 border border-gray-200 flex items-center justify-between mb-2">
              <div>
                <p className="text-sm font-bold text-[#1a2e4a]">SMS Credit Balance</p>
                <p className="text-xs text-gray-500 mt-0.5">Current available credits from your SMS provider</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold text-[#1a2e4a]">{smsConfig.balance}</p>
                <p className="text-xs text-gray-400">credits remaining</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LabelInput label="SMS Provider" value={smsConfig.provider} onChange={v=>setSmsConfig(p=>({...p,provider:v}))} placeholder="e.g. Semaphore"/>
              <LabelInput label="Sender Name"  value={smsConfig.senderName} onChange={v=>setSmsConfig(p=>({...p,senderName:v}))} placeholder="NAUJAN-BPLD"/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">API Key</label>
              <div className="relative">
                <input type={showApiKey?'text':'password'} className="input-field text-sm py-2 pr-10 font-mono"
                  value={smsConfig.apiKey} onChange={e=>setSmsConfig(p=>({...p,apiKey:e.target.value}))} placeholder="sk_live_xxxx"/>
                <button type="button" onClick={()=>setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showApiKey ? <FaEyeSlash size={14}/> : <FaEye size={14}/>}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">Keep this key confidential. Never share it publicly.</p>
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-3">
              <h3 className="font-bold text-[#1a2e4a] text-sm mb-3">Automation Settings</h3>
              <ToggleRow label="Auto-send Expiry Reminders" sub="Automatically send SMS 30 days before permit expiry." on={smsConfig.autoExpiry} onChange={()=>setSmsConfig(p=>({...p,autoExpiry:!p.autoExpiry}))}/>
              <ToggleRow label="Auto-send Payment Confirmation" sub="Send SMS when a payment is confirmed." on={smsConfig.autoPayment} onChange={()=>setSmsConfig(p=>({...p,autoPayment:!p.autoPayment}))}/>
            </div>
            <div className="border-t border-gray-100 pt-4">
              <h3 className="font-bold text-[#1a2e4a] text-sm mb-3">Test SMS</h3>
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <input className="input-field text-sm py-2" value={smsConfig.testNumber}
                    onChange={e=>setSmsConfig(p=>({...p,testNumber:e.target.value}))} placeholder="09XXXXXXXXX"/>
                </div>
                <button onClick={handleTestSMS} disabled={testSending}
                  className="btn-primary text-sm px-4 py-2 flex-shrink-0 disabled:opacity-60">
                  {testSending
                    ? <span className="inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                    : 'Send Test'
                  }
                </button>
              </div>
              {testResult && (
                <p className={`text-xs mt-2 font-medium ${testResult.includes('Invalid')?'text-red-500':'text-green-600'}`}>{testResult}</p>
              )}
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-3">
              <h3 className="font-bold text-[#1a2e4a] text-sm mb-3">Email Notifications</h3>
              <ToggleRow
                label="Enable Email Notifications"
                sub="Receive important alerts via email."
                on={emailNotifEnabled}
                onChange={() => setEmailNotifEnabled(v => !v)}
              />
              {emailNotifEnabled && (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Admin Notification Email</label>
                  <input type="email" className="input-field text-sm py-2"
                    value={adminEmail}
                    onChange={e => setAdminEmail(e.target.value)}
                    placeholder="admin@naujan.gov.ph"/>
                </div>
              )}
            </div>
            <button onClick={() => triggerSave('SMS / API settings')} className="btn-primary text-sm px-6 py-2.5">
              <FaSave size={12}/> Save SMS Settings
            </button>
          </>)}

          {/* Audit Log */}
          {activeTab === 'audit' && (
            <div>
              <h3 className="font-bold text-[#1a2e4a] text-sm flex items-center gap-2 mb-4">
                <FaHistory className="text-[#c9a84c]"/> Audit Log
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#f4f6f9] border-b border-gray-100">
                    <tr>
                      {['Action','User','Timestamp','IP Address'].map(h => (
                        <th key={h} className="text-left text-gray-500 font-semibold px-4 py-2.5 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {AUDIT_ENTRIES.map((e, i) => (
                      <tr key={i} className="hover:bg-[#f9fafb] transition-colors">
                        <td className="px-4 py-3 font-medium text-[#1a2e4a]">{e.action}</td>
                        <td className="px-4 py-3 text-gray-600">{e.user}</td>
                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap font-mono">{e.timestamp}</td>
                        <td className="px-4 py-3 text-gray-500 font-mono">{e.ip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;
