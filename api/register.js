const { getSql, ensureSchema, hashPassword, setSessionCookie } = require('./_db');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ error: '請輸入有效的 Email' });
    }
    if (cleanPassword.length < 6) {
      return res.status(400).json({ error: '密碼至少需要 6 個字元' });
    }

    await ensureSchema();
    const sql = getSql();
    const existing = await sql`SELECT id FROM users WHERE email = ${cleanEmail}`;
    if (existing.length > 0) {
      return res.status(409).json({ error: '此 Email 已經註冊過了' });
    }

    const passwordHash = hashPassword(cleanPassword);
    const [user] = await sql`
      INSERT INTO users (email, password_hash)
      VALUES (${cleanEmail}, ${passwordHash})
      RETURNING id, email
    `;

    setSessionCookie(res, user);
    return res.status(201).json({ user });
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({ error: '註冊失敗，請稍後再試' });
  }
};
