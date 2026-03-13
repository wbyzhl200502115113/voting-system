import express from 'express';
import { body, validationResult } from 'express-validator';
import Poll from '../models/Poll.js';
import jwt from 'jsonwebtoken';
import { voteLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

// 验证中间件
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: '未授权' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: '无效的令牌' });
  }
};

// 创建投票
router.post('/create', auth, 
  body('title').notEmpty(),
  body('description').notEmpty(),
  body('options').isArray({ min: 2 }),
  body('startTime').isISO8601(),
  body('endTime').isISO8601(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const poll = new Poll({
        ...req.body,
        createdBy: req.user.id
      });

      await poll.save();
      res.json(poll);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: '服务器错误' });
    }
  }
);

// 获取投票列表
router.get('/', async (req, res) => {
  try {
    const polls = await Poll.find().sort({ createdAt: -1 });
    res.json(polls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取单个投票
router.get('/:id', async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: '投票不存在' });
    }
    res.json(poll);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 投票
router.post('/:id/vote', auth, voteLimiter, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: '投票不存在' });
    }

    // 检查投票是否在有效期内
    const now = new Date();
    if (now < poll.startTime || now > poll.endTime) {
      return res.status(400).json({ message: '投票不在有效期内' });
    }

    // 检查用户是否已经投过票
    const hasVoted = poll.voters.some(voter => voter.userId.toString() === req.user.id);
    if (hasVoted) {
      return res.status(400).json({ message: '您已经投过票了' });
    }

    // 检查投票选项数量是否符合要求
    const { selectedOptions } = req.body;
    if (poll.type === 'single' && selectedOptions.length !== 1) {
      return res.status(400).json({ message: '单选投票只能选择一个选项' });
    }
    if (selectedOptions.length > poll.maxVotesPerUser) {
      return res.status(400).json({ message: `最多只能选择${poll.maxVotesPerUser}个选项` });
    }

    // 更新投票结果
    selectedOptions.forEach(index => {
      if (poll.options[index]) {
        poll.options[index].votes += 1;
      }
    });

    // 记录投票者信息
    poll.voters.push({
      userId: req.user.id,
      selectedOptions
    });

    await poll.save();
    res.json(poll);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新投票
router.put('/:id', auth, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: '投票不存在' });
    }

    // 检查权限
    if (poll.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: '没有权限修改此投票' });
    }

    // 更新投票信息
    Object.assign(poll, req.body);
    await poll.save();
    res.json(poll);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除投票
router.delete('/:id', auth, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: '投票不存在' });
    }

    // 检查权限
    if (poll.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: '没有权限删除此投票' });
    }

    await poll.deleteOne();
    res.json({ message: '投票删除成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

export default router;