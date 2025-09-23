
const mongoose = require('mongoose');
const mustacheExpress = require('mustache-express');
const bodyParser = require('body-parser');
const path = require('path');

const express = require('express');
const app = express();
const session = require('express-session');
const MongoStore = require('connect-mongo');
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const attachUser = require('./middleware/attachUser');

//Все сессии
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'rally-group-b-secret', // лучше потом вынести в .env
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: 'mongodb://localhost:27017/rally-board', // ПОСТАВИТЬ СВОЙ ДРУГОЙ URL
    collectionName: 'sessions'
  }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 день
}));
//Кореша
app.use(authRoutes);
app.use('/', postRoutes);
app.use(attachUser);

// ------------ Подключение к MongoDB ------------
mongoose.connect('mongodb://localhost:27017/rally_board')
.then(() => console.log('✅ MongoDB подключена!'))
.catch((err) => console.error('❌ Ошибка подключения к MongoDB:', err));

// ------------ Настройка Mustache ------------
app.engine('mustache', mustacheExpress());
app.set('view engine', 'mustache');
app.set('views', path.join(__dirname, 'views'));

// ------------ Middleware ------------
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'))); // Папка для статики (CSS, JS, картинки)
app.use((req, res, next) => {
  res.locals.currentUser = req.session.userId;
  next();
});

// ------------ Простой маршрут для проверки ------------
app.get('/', (req, res) => {
  res.render('index', { title: 'Добро пожаловать на доску объявлений Rally Group B' });
});

// ------------ Запуск сервера ------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен: http://localhost:${PORT}`),
  console.log('To KILL💀💀💀 the programm press "CTRL+C."');
});
