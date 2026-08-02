exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (username === 'admin' && password === 'admin123') {
    req.session.admin = {
      id: 1,
      username: 'admin',
      full_name: 'System Admin'
    };

    return res.json({
      success: true,
      admin: req.session.admin
    });
  }

  return res.status(401).json({
    error: 'Invalid credentials'
  });
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
};

exports.me = (req, res) => {
  res.json({
    admin: req.session?.admin || null
  });
};