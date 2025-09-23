const { requireAuth } = require('../middleware/auth');
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Post = require('../models/Post');
const bcrypt = require('bcrypt');

// Форма регистрации
router.get('/register', (req, res) => {
  res.render('register');
});

// Обработка регистрации
router.post('/register', async (req, res) => {
  const { username, password, avatar } = req.body;

  const existing = await User.findOne({ username });
  if (existing) return res.send('Имя уже занято');

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hashedPassword, avatar });
  await user.save();

  req.session.userId = user._id;
  req.session.username = user.username;
  req.session.avatar = user.avatar;
  res.redirect('/');
});

// Форма входа
router.get('/login', (req, res) => {
  res.render('login');
});

// Обработка входа
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.send('Пользователь не найден');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.send('Неверный пароль');

  req.session.userId = user._id;
  req.session.username = user.username;
  req.session.avatar = user.avatar;
  res.redirect('/');
});

// Выход
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

// Профиль
router.get('/profile', requireAuth, async (req, res) => {
  const user = await User.findById(req.session.userId).lean();
  const posts = await Post.find({ author: user.username }).sort({ createdAt: -1 }).lean();
  res.render('profile', { user, posts, isHome: false });
});

// Форма редактирования профиля (GET)
router.get('/profile/edit', requireAuth, async (req, res) => {
  const user = await User.findById(req.session.userId).lean();
  res.render('editProfile', { user });
});

// Обновление профиля (POST)
router.post('/profile/edit', requireAuth, async (req, res) => {
  const { avatar } = req.body;
  const user = await User.findById(req.session.userId);
  if (user) {
    user.avatar = avatar || '';
    await user.save();
    req.session.avatar = user.avatar;
  }
  res.redirect('/profile');
});

module.exports = router;
