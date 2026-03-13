import expressRateLimit from 'express-rate-limit';

// 登录和注册的速率限制
const authLimiter = expressRateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 10, // 每个IP最多10次请求
  message: '请求过于频繁，请稍后再试',
  standardHeaders: true,
  legacyHeaders: false,
});

// 投票的速率限制
const voteLimiter = expressRateLimit({
  windowMs: 60 * 60 * 1000, // 1小时
  max: 5, // 每个IP最多5次投票请求
  message: '投票过于频繁，请稍后再试',
  standardHeaders: true,
  legacyHeaders: false,
});

export { authLimiter, voteLimiter };