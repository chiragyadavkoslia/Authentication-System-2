require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

// Dummy user (for demo purposes)
const user = {
  id: 1,
  username: 'testuser',
  password: 'password123'
};

// =========================================
// 1. Login Route - Returns JWT
// =========================================
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Basic validation
  if (username !== user.username || password !== user.password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Create JWT
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });

  res.json({ message: 'Login successful', token });
});

// =========================================
// 2. Middleware to Verify JWT
// =========================================
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader) return res.status(401).json({ error: 'No token provided' });

  const token = authHeader.split(' ')[1]; // Expected format: "Bearer <token>"

  if (!token) return res.status(401).json({ error: 'Invalid token format' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Failed to authenticate token' });

    req.user = decoded; // Save decoded token to request
    next();
  });
};

// =========================================
// 3. Protected Route Example
// =========================================
app.get('/protected', verifyToken, (req, res) => {
  res.json({
    message: '✅ Access granted to protected route',
    user: req.user
  });
});

// =========================================
// 4. Start Server
// =========================================
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
