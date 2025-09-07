const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { requireAuth } = require('../middleware/auth');

// Показ всех объявлений
router.get('/', async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 });
  res.render('index', { posts, username: req.session.username, avatar: req.session.avatar });
});

// Показ формы добавления
router.get('/add', (req, res) => {
  res.render('add', { username: req.session.username });
});

// Обработка формы добавления
router.post('/add', requireAuth, async (req, res) => {
  const { title, body } = req.body;
  const author = req.session.username;
  const post = new Post({ title, body, author });
  await post.save();
  res.redirect('/');
});

//Удаляй при мне
router.post('/delete/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    await Post.findByIdAndDelete(id);
    res.redirect('/');
  } catch (err) {
    res.status(500).send('Ошибка при удалении поста');
  }
});

module.exports = router;
