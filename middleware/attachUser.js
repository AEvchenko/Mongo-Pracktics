const User = require('../models/User');

module.exports = async function attachUser(req, res, next) {
  try {
    // Если используете passport, req.user уже установлен
    if (req.user) {
      res.locals.currentUser = req.user;
      return next();
    }
    // Если используете сессии: req.session.userId
    if (req.session && req.session.userId) {
      const user = await User.findById(req.session.userId).lean();
      if (user) res.locals.currentUser = user;
    }
    return next();
  } catch (err) {
    next(err);
  }
};
