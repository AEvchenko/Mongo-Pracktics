const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { requireAuth } = require('../middleware/auth');

// Показ всех объявлений
router.get('/', async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).lean();

  // Автор поста
  posts.forEach(p => {
    p.isOwner = req.session.username === p.author;
  });

  res.render('index', { posts, username: req.session.username, avatar: req.session.avatar, isHome: true });
});

// Показ формы добавления
router.get('/add', requireAuth, (req, res) => {
  res.render('add', { username: req.session.username, isHome: false });
});

// Обработка формы добавления
router.post('/add', requireAuth, async (req, res) => {
  const { title, body } = req.body;
  const author = req.session.username;
  const post = new Post({ title, body, author });
  await post.save();
  res.redirect('/');
});

// Удаление своих постов
router.post('/delete/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const post = await Post.findById(id);
    if (!post) return res.status(404).send('Пост не найден');

    if (post.author !== req.session.username) {
      return res.status(403).send('Вы не можете удалить чужой пост');
    }

    await Post.findByIdAndDelete(id);
    res.redirect('/');
  } catch (err) {
    res.status(500).send('Ошибка при удалении поста');
  }
});

module.exports = router;
