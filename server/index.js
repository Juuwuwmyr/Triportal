import express from 'express';
import cors    from 'cors';
import dotenv  from 'dotenv';
import pool    from './db.js';

dotenv.config();

const app  = express();
const PORT = process.env.API_PORT || 4000;

app.use(cors());
app.use(express.json());

// ── helpers ────────────────────────────────────────────────
const q = (sql, params) => pool.query(sql, params);

// ============================================================
// OPERATORS
// ============================================================
app.get('/api/operators', async (req, res) => {
  try {
    const [rows] = await q('SELECT * FROM operators ORDER BY last_name ASC');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/operators/:id', async (req, res) => {
  try {
    const [rows] = await q('SELECT * FROM operators WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/operators', async (req, res) => {
  try {
    const { operator_no, first_name, last_name, middle_name, email, phone, address, birth_date, status } = req.body;
    const [result] = await q(
      `INSERT INTO operators (operator_no,first_name,last_name,middle_name,email,phone,address,birth_date,status,registered_at)
       VALUES (?,?,?,?,?,?,?,?,?,CURDATE())`,
      [operator_no, first_name, last_name, middle_name, email, phone, address, birth_date, status || 'active']
    );
    const [rows] = await q('SELECT * FROM operators WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/operators/:id', async (req, res) => {
  try {
    const { first_name, last_name, middle_name, email, phone, address, birth_date, status } = req.body;
    await q(
      `UPDATE operators SET first_name=?,last_name=?,middle_name=?,email=?,phone=?,address=?,birth_date=?,status=? WHERE id=?`,
      [first_name, last_name, middle_name, email, phone, address, birth_date, status, req.params.id]
    );
    const [rows] = await q('SELECT * FROM operators WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/operators/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    await q('UPDATE operators SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// DRIVERS
// ============================================================
app.get('/api/drivers', async (req, res) => {
  try {
    const [rows] = await q(
      `SELECT d.*, CONCAT(o.first_name,' ',o.last_name) AS operator_name
       FROM drivers d
       LEFT JOIN operators o ON o.id = d.operator_id
       ORDER BY d.last_name ASC`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/drivers/:id', async (req, res) => {
  try {
    const [rows] = await q('SELECT * FROM drivers WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/drivers', async (req, res) => {
  try {
    const { driver_no, first_name, last_name, middle_name, email, phone, address, license_no, license_expiry, operator_id, status } = req.body;
    const [result] = await q(
      `INSERT INTO drivers (driver_no,first_name,last_name,middle_name,email,phone,address,license_no,license_expiry,operator_id,status,registered_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,CURDATE())`,
      [driver_no, first_name, last_name, middle_name, email, phone, address, license_no, license_expiry, operator_id, status || 'active']
    );
    const [rows] = await q('SELECT * FROM drivers WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/drivers/:id', async (req, res) => {
  try {
    const { first_name, last_name, middle_name, email, phone, address, license_no, license_expiry, operator_id, status } = req.body;
    await q(
      `UPDATE drivers SET first_name=?,last_name=?,middle_name=?,email=?,phone=?,address=?,license_no=?,license_expiry=?,operator_id=?,status=? WHERE id=?`,
      [first_name, last_name, middle_name, email, phone, address, license_no, license_expiry, operator_id, status, req.params.id]
    );
    const [rows] = await q('SELECT * FROM drivers WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/drivers/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    await q('UPDATE drivers SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// TRICYCLES
// ============================================================
app.get('/api/tricycles', async (req, res) => {
  try {
    const [rows] = await q('SELECT * FROM tricycles ORDER BY plate_no ASC');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// PERMITS
// ============================================================
app.get('/api/permits', async (req, res) => {
  try {
    const [rows] = await q(
      `SELECT p.*,
              CONCAT(o.first_name,' ',o.last_name) AS operator_name,
              o.phone  AS operator_phone,
              o.address AS operator_address,
              t.plate_no, t.body_no, t.make, t.model, t.year,
              DATEDIFF(p.expiry_date, CURDATE()) AS days_until_expiry
       FROM permits p
       JOIN operators  o ON o.id = p.operator_id
       JOIN tricycles  t ON t.id = p.tricycle_id
       ORDER BY p.expiry_date ASC`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/permits/:id', async (req, res) => {
  try {
    const [rows] = await q('SELECT * FROM permits WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/permits', async (req, res) => {
  try {
    const { permit_no, operator_id, tricycle_id, type, issued_date, expiry_date, status, fee, payment_status } = req.body;
    const [result] = await q(
      `INSERT INTO permits (permit_no,operator_id,tricycle_id,type,issued_date,expiry_date,status,fee,payment_status)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [permit_no, operator_id, tricycle_id, type, issued_date, expiry_date, status || 'pending', fee || 850, payment_status || 'unpaid']
    );
    const [rows] = await q('SELECT * FROM permits WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/permits/:id', async (req, res) => {
  try {
    const { operator_id, tricycle_id, type, issued_date, expiry_date, status, fee, payment_status } = req.body;
    await q(
      `UPDATE permits SET operator_id=?,tricycle_id=?,type=?,issued_date=?,expiry_date=?,status=?,fee=?,payment_status=? WHERE id=?`,
      [operator_id, tricycle_id, type, issued_date, expiry_date, status, fee, payment_status, req.params.id]
    );
    const [rows] = await q('SELECT * FROM permits WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/permits/:id', async (req, res) => {
  try {
    await q('DELETE FROM permits WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Renew a permit (+1 year)
app.post('/api/permits/:id/renew', async (req, res) => {
  try {
    const [conn] = await pool.getConnection();
    await conn.beginTransaction();
    try {
      await conn.query(
        `UPDATE permits
         SET expiry_date = DATE_ADD(expiry_date, INTERVAL 1 YEAR),
             type        = 'renewal',
             status      = 'active',
             payment_status = 'unpaid',
             updated_at  = NOW()
         WHERE id = ?`,
        [req.params.id]
      );
      await conn.query(
        `INSERT INTO audit_logs (user_email, action, entity_type, entity_id, description)
         VALUES ('admin@naujan.gov.ph','PERMIT_RENEWED','permit',?,'Permit renewed via portal')`,
        [req.params.id]
      );
      await conn.commit();
      conn.release();
      const [rows] = await q('SELECT * FROM permits WHERE id = ?', [req.params.id]);
      res.json(rows[0]);
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Refresh permit statuses based on today's date
app.post('/api/permits/refresh-statuses', async (req, res) => {
  try {
    await q(`UPDATE permits SET status='expired' WHERE expiry_date < CURDATE() AND status NOT IN ('expired','pending')`);
    await q(`UPDATE permits SET status='expiring_soon' WHERE expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(),INTERVAL 30 DAY) AND status NOT IN ('expired','pending','expiring_soon')`);
    await q(`UPDATE permits SET status='active' WHERE expiry_date > DATE_ADD(CURDATE(),INTERVAL 30 DAY) AND status NOT IN ('active','pending')`);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// PAYMENTS
// ============================================================
app.get('/api/payments', async (req, res) => {
  try {
    const [rows] = await q(
      `SELECT py.*,
              pm.permit_no,
              CONCAT(o.first_name,' ',o.last_name) AS operator_name
       FROM payments py
       JOIN permits   pm ON pm.id = py.permit_id
       JOIN operators o  ON o.id  = py.operator_id
       ORDER BY py.payment_date DESC, py.id DESC`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/payments', async (req, res) => {
  try {
    const { permit_id, operator_id, amount, method, ewallet_ref, bank_ref, status, payment_date, remarks } = req.body;
    const year = new Date().getFullYear();
    const [[{ cnt }]] = await q('SELECT COUNT(*) AS cnt FROM payments WHERE YEAR(created_at)=?', [year]);
    const refNo  = `PAY-${year}-${String(Number(cnt) + 1).padStart(3, '0')}`;
    const orNum  = method === 'cash' ? `OR-${year}-${String(Number(cnt) + 1).padStart(5, '0')}` : null;
    const [result] = await q(
      `INSERT INTO payments (reference_no,or_number,permit_id,operator_id,amount,method,ewallet_ref,bank_ref,status,payment_date,remarks)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [refNo, orNum, permit_id, operator_id, amount, method, ewallet_ref || null, bank_ref || null, status || 'confirmed', payment_date || new Date().toISOString().split('T')[0], remarks || null]
    );
    if ((status || 'confirmed') === 'confirmed') {
      await q('UPDATE permits SET payment_status=? WHERE id=?', ['paid', permit_id]);
    }
    const [rows] = await q('SELECT * FROM payments WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/payments/:id/confirm', async (req, res) => {
  try {
    const [[pay]] = await q('SELECT * FROM payments WHERE id=?', [req.params.id]);
    if (!pay) return res.status(404).json({ error: 'Not found' });
    await q('UPDATE payments SET status=? WHERE id=?', ['confirmed', req.params.id]);
    await q('UPDATE permits SET payment_status=? WHERE id=?', ['paid', pay.permit_id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/payments/:id', async (req, res) => {
  try {
    await q('DELETE FROM payments WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// SMS LOGS
// ============================================================
app.get('/api/sms', async (req, res) => {
  try {
    const [rows] = await q('SELECT * FROM sms_logs ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/sms', async (req, res) => {
  try {
    const { recipient, phone, message, type, status, operator_id, permit_no, scheduled_at } = req.body;
    const sentAt = (!scheduled_at && (status === 'sent')) ? new Date().toISOString().slice(0,19).replace('T',' ') : null;
    const [result] = await q(
      `INSERT INTO sms_logs (recipient,phone,message,type,status,operator_id,permit_no,scheduled_at,sent_at)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [recipient, phone, message, type, status || 'sent', operator_id || null, permit_no || null, scheduled_at || null, sentAt]
    );
    const [rows] = await q('SELECT * FROM sms_logs WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/sms/:id/resend', async (req, res) => {
  try {
    const now = new Date().toISOString().slice(0,19).replace('T',' ');
    await q('UPDATE sms_logs SET status=?,sent_at=?,error_msg=NULL WHERE id=?', ['sent', now, req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// REPORTS / DASHBOARD STATS
// ============================================================
app.get('/api/stats', async (req, res) => {
  try {
    const [[ops]]     = await q('SELECT COUNT(*) AS cnt FROM operators');
    const [[drvs]]    = await q('SELECT COUNT(*) AS cnt FROM drivers');
    const [[perms]]   = await q('SELECT COUNT(*) AS cnt FROM permits');
    const [[active]]  = await q("SELECT COUNT(*) AS cnt FROM permits WHERE status='active'");
    const [[expiring]]= await q("SELECT COUNT(*) AS cnt FROM permits WHERE status='expiring_soon'");
    const [[expired]] = await q("SELECT COUNT(*) AS cnt FROM permits WHERE status='expired'");
    const [[rev]]     = await q("SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE status='confirmed'");
    const [[pending]] = await q("SELECT COUNT(*) AS cnt FROM payments WHERE status='pending'");
    res.json({
      totalOperators:  ops.cnt,
      totalDrivers:    drvs.cnt,
      totalPermits:    perms.cnt,
      activePermits:   active.cnt,
      expiringSoon:    expiring.cnt,
      expired:         expired.cnt,
      totalRevenue:    Number(rev.total),
      pendingPayments: pending.cnt,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/reports/monthly-permits', async (req, res) => {
  try {
    const [rows] = await q(
      `SELECT DATE_FORMAT(issued_date,'%b') AS month,
              MONTH(issued_date) AS month_num,
              YEAR(issued_date)  AS year,
              COUNT(*) AS count
       FROM permits
       WHERE issued_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
       GROUP BY YEAR(issued_date), MONTH(issued_date)
       ORDER BY YEAR(issued_date) ASC, MONTH(issued_date) ASC`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/reports/monthly-revenue', async (req, res) => {
  try {
    const [rows] = await q(
      `SELECT DATE_FORMAT(payment_date,'%b') AS month,
              MONTH(payment_date) AS month_num,
              YEAR(payment_date)  AS year,
              SUM(amount) AS revenue
       FROM payments
       WHERE status='confirmed'
         AND payment_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
       GROUP BY YEAR(payment_date), MONTH(payment_date)
       ORDER BY YEAR(payment_date) ASC, MONTH(payment_date) ASC`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/reports/revenue-by-method', async (req, res) => {
  try {
    const [rows] = await q(
      `SELECT method, SUM(amount) AS total
       FROM payments WHERE status='confirmed'
       GROUP BY method`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/reports/barangay-breakdown', async (req, res) => {
  try {
    const [rows] = await q(
      `SELECT
         SUBSTRING_INDEX(SUBSTRING_INDEX(o.address,'Brgy. ',-1),',',1) AS barangay,
         COUNT(DISTINCT o.id)                                           AS operators,
         COUNT(DISTINCT CASE WHEN p.status='active' THEN p.id END)     AS active_permits,
         COUNT(DISTINCT CASE WHEN p.status='expired' THEN p.id END)    AS expired_permits,
         COALESCE(SUM(CASE WHEN py.status='confirmed' THEN py.amount END),0) AS revenue
       FROM operators o
       LEFT JOIN permits  p  ON p.operator_id  = o.id
       LEFT JOIN payments py ON py.operator_id = o.id
       GROUP BY barangay
       ORDER BY operators DESC`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/reports/top-operators', async (req, res) => {
  try {
    const [rows] = await q(
      `SELECT CONCAT(o.first_name,' ',o.last_name) AS name,
              SUM(py.amount) AS total
       FROM payments py
       JOIN operators o ON o.id = py.operator_id
       WHERE py.status = 'confirmed'
       GROUP BY o.id
       ORDER BY total DESC
       LIMIT 5`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// SETTINGS
// ============================================================
app.get('/api/settings', async (req, res) => {
  try {
    const [rows] = await q('SELECT setting_key, value FROM system_settings');
    const obj = {};
    rows.forEach(r => { obj[r.setting_key] = r.value; });
    res.json(obj);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/settings', async (req, res) => {
  try {
    const entries = Object.entries(req.body);
    for (const [key, value] of entries) {
      await q(
        `INSERT INTO system_settings (setting_key, value) VALUES (?,?)
         ON DUPLICATE KEY UPDATE value=VALUES(value)`,
        [key, value]
      );
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/fee-schedule', async (req, res) => {
  try {
    const [rows] = await q(
      `SELECT * FROM fee_schedule
       WHERE effective_dt = (SELECT MAX(effective_dt) FROM fee_schedule fs2 WHERE fs2.fee_type = fee_schedule.fee_type)
       ORDER BY fee_type ASC`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/fee-schedule', async (req, res) => {
  try {
    const { operator_permit, driver_permit, penalty, sticker } = req.body;
    const today = new Date().toISOString().split('T')[0];
    const fees = [
      ['operator_permit','Tricycle Operator Permit Fee', operator_permit],
      ['driver_permit',  'Tricycle Driver Permit Fee',   driver_permit],
      ['penalty',        'Late Renewal Penalty Fee',     penalty],
      ['sticker',        'Sticker Replacement Fee',      sticker],
    ];
    for (const [type, label, amount] of fees) {
      await q(
        `INSERT INTO fee_schedule (fee_type,label,amount,effective_dt) VALUES (?,?,?,?)
         ON DUPLICATE KEY UPDATE amount=VALUES(amount)`,
        [type, label, amount, today]
      );
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// AUDIT LOGS
// ============================================================
app.get('/api/audit-logs', async (req, res) => {
  try {
    const [rows] = await q(
      'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50'
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// AUTH  (simple credential check — no JWT for prototype)
// ============================================================
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email } = req.body;
    const [rows] = await q(
      'SELECT id, name, email, role FROM users WHERE email=? AND status=?',
      [email, 'active']
    );
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    // Password check is handled client-side against the hardcoded list for now
    // In production: compare bcrypt hash here
    await q('UPDATE users SET last_login_at=NOW() WHERE id=?', [rows[0].id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── start ──────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`TRIPORTAL API running on http://localhost:${PORT}`);
});
