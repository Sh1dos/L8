import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 3001;
const SECRET_KEY = 'lab6-secret-key';

app.use(cors());
app.use(express.json());

// Хранилище в памяти
let users = [
  {
    id: 1,
    email: 'admin@test.com',
    password: bcrypt.hashSync('Admin', 10),
    username: 'Admin',
    role: 'admin',
    isActive: true
  }
];

let feedbacks = [];

// Middleware проверки токена
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);
  
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// 1. АВТОРИЗАЦИЯ
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: 'Пользователь не найден' });
  
  // ПРОВЕРКА НА БЛОКИРОВКУ
  if (user.isActive === false) {
    return res.status(403).json({ error: 'Пользователь заблокирован' });
  }
  
  const validPassword = bcrypt.compareSync(password, user.password);
  if (!validPassword) return res.status(400).json({ error: 'Неверный пароль' });
  
  const token = jwt.sign(
    { id: user.id, email: user.email, username: user.username },
    SECRET_KEY,
    { expiresIn: '24h' }
  );
  
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role
    }
  });
});

// 2. РЕГИСТРАЦИЯ
app.post('/api/register', (req, res) => {
  const { email, password, username } = req.body;
  
  if (users.some(u => u.email === email)) {
    return res.status(400).json({ error: 'Email уже используется' });
  }
  
  const newUser = {
    id: users.length + 1,
    email,
    password: bcrypt.hashSync(password, 10),
    username,
    role: 'user',
    isActive: true
  };
  
  users.push(newUser);
  
  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, username: newUser.username },
    SECRET_KEY,
    { expiresIn: '24h' }
  );
  
  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      email: newUser.email,
      username: newUser.username
    }
  });
});

// 3. ОТЗЫВЫ
app.get('/api/feedbacks', (req, res) => {
  res.json(feedbacks);
});

app.post('/api/feedbacks', authenticateToken, (req, res) => {
  const { name, message} = req.body;
  
  const newFeedback = {
    id: feedbacks.length + 1,
    userId: req.user.id,
    name: name || req.user.username,
    message,
    date: new Date().toISOString().split('T')[0]
  };
  
  feedbacks.push(newFeedback);
  res.status(201).json(newFeedback);
});

app.delete('/api/feedbacks/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id);
  const feedback = feedbacks.find(f => f.id === id);
  
  if (!feedback) return res.status(404).json({ error: 'Отзыв не найден' });
  
  if (feedback.userId !== req.user.id && req.user.id !== 1) {
    return res.status(403).json({ error: 'Нет прав на удаление' });
  }
  
  feedbacks = feedbacks.filter(f => f.id !== id);
  res.json({ success: true });
});

// 4. ПРОФИЛЬ
app.put('/api/users/:id', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.id);
  
  if (req.user.id !== userId) {
    return res.status(403).json({ error: 'Нет прав на обновление' });
  }
  
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) return res.status(404).json({ error: 'Пользователь не найден' });
  
  const { username } = req.body;
  
  users[userIndex] = {
    ...users[userIndex],
    username: username || users[userIndex].username
  };
  
  res.json(users[userIndex]);
});

app.get('/api/users', authenticateToken, (req, res) => {
  const requestingUser = users.find(u => u.id === req.user.id);
  
  if (!requestingUser || requestingUser.role !== 'admin') {
    return res.status(403).json({ error: 'Требуются права администратора' });
  }
  
  const usersWithoutPasswords = users.map(({ password, ...user }) => user);
  res.json(usersWithoutPasswords);
});

app.get('/api/users/:id', authenticateToken, (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
  
  const { password, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

app.listen(PORT, () => {
  console.log(`Сервер на http://localhost:${PORT}`);
});

app.get('/', (req, res) => {
  res.send('Сервер работает.');
});

app.patch('/api/users/:id/block', authenticateToken, (req, res) => {
  const requestingUser = users.find(u => u.id === req.user.id);
  if (!requestingUser || requestingUser.role !== 'admin') {
    return res.status(403).json({ error: 'Требуются права администратора' });
  }

  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) return res.status(404).json({ error: 'Пользователь не найден' });
  
  // Нельзя блокировать себя
  if (userId === req.user.id) {
    return res.status(400).json({ error: 'Нельзя заблокировать себя' });
  }
  
  users[userIndex].isActive = !users[userIndex].isActive;
  
  res.json({
    success: true,
    user: users[userIndex],
    message: users[userIndex].isActive ? 'Пользователь разблокирован' : 'Пользователь заблокирован'
  });
});