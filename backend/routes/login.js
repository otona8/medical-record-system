const express = require('express');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const response = require('../utils/response');
const { verifyToken, SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return response.fail(res, '账号和密码不能为空');
    }
    const [rows] = await pool.query('SELECT * FROM user WHERE username = ?', [username]);
    if (rows.length === 0) {
      return response.fail(res, '账号不存在');
    }
    const user = rows[0];
    if (user.password !== password) {
      return response.fail(res, '密码错误');
    }
    const payload = { id: user.id, username: user.username, role: user.role };
    const token = jwt.sign(payload, SECRET, { expiresIn: '24h' });
    response.success(res, {
      token,
      user: { id: user.id, username: user.username, role: user.role }
    }, '登录成功');
  } catch (err) {
    console.error(err);
    response.error(res, '登录失败');
  }
});

router.get('/check', verifyToken, (req, res) => {
  response.success(res, req.user, 'token有效');
});

module.exports = router;
