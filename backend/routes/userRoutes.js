import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { authLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

// 应用速率限制
router.use('/login', authLimiter);
router.use('/register', authLimiter);

// 注册
router.post('/register', 
  body('username').isLength({ min: 3 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password, role } = req.body;

    try {
      // 检查用户是否已存在
      let user = await User.findOne({ email });
      if (user) {
        return res.status(400).json({ message: '用户已存在' });
      }

      user = await User.findOne({ username });
      if (user) {
        return res.status(400).json({ message: '用户名已存在' });
      }

      // 创建新用户
      user = new User({
        username,
        email,
        password,
        role: role || 'user'
      });

      await user.save();

      // 生成JWT
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      res.json({ token, user: { id: user._id, username: user.username, email: user.email, role: user.role } });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: '服务器错误' });
    }
  }
);

// 登录
router.post('/login', 
  body('email').isEmail(),
  body('password').exists(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      // 查找用户
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ message: '邮箱或密码错误' });
      }

      // 验证密码
      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(400).json({ message: '邮箱或密码错误' });
      }

      // 生成JWT
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      res.json({ token, user: { id: user._id, username: user.username, email: user.email, role: user.role } });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: '服务器错误' });
    }
  }
);

export default router;