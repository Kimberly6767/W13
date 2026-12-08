const { getSessionUser } = require('./_db');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const user = getSessionUser(req);
  if (!user) {
    return res.status(200).json({ user: null });
  }
  return res.status(200).json({ user: { id: user.id, email: user.email } });
};
