const { getSql, ensureSchema, verifyPassword, setSessionCookie } = require('./_db');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (!cleanEmail || !cleanPassword) {
      return res.status(400).json({ error: '請輸入 Email 與密碼' });
    }

    await ensureSchema();
    const sql = getSql();
    const [user] = await sql`
      SELECT id, email, password_hash FROM users WHERE email = ${cleanEmail}
    `;

    if (!user || !verifyPassword(cleanPassword, user.password_hash)) {
      return res.status(401).json({ error: 'Email 或密碼錯誤' });
    }

    setSessionCookie(res, { id: user.id, email: user.email });
    return res.status(200).json({ user: { id: user.id, email: user.email } });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({ error: '登入失敗，請稍後再試' });
  }
};
