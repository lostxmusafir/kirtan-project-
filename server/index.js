const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./db');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const artRoutes = require('./routes/arts');
const commentRoutes = require('./routes/comments');
const categoryRoutes = require('./routes/categories');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes.router);
app.use('/api/arts', artRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/categories', categoryRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Artist Tree API is running' });
});

async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`🌳 Artist Tree server running on http://localhost:${PORT}`);
  });
}

start();
