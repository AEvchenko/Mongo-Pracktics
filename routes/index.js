router.get('/', async (req, res) => {
    const posts = await Post.find().sort({ createdAt: -1 });
  
    res.render('index', {
      posts,
      user: req.session.userId ? {
        username: req.session.username,
        avatar: req.session.avatar
      } : null
    });
  });
  