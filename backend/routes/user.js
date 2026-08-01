const express = require('express');
const pool = require('../config/db');
const response = require('../utils/response');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, role, create_time FROM user ORDER BY id'
    );
    response.success(res, rows);
  } catch (err) {
    console.error(err);
    response.error(res, '查询用户列表失败');
  }
});

router.post('/', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
      return response.fail(res, '账号、密码、角色不能为空');
    }
    if (!['admin', 'doctor'].includes(role)) {
      return response.fail(res, '角色值无效');
    }
    const [exist] = await pool.query('SELECT id FROM user WHERE username = ?', [username]);
    if (exist.length > 0) {
      return response.fail(res, '账号已存在');
    }
    const [result] = await pool.query(
      'INSERT INTO user (username, password, role) VALUES (?, ?, ?)',
      [username, password, role]
    );
    response.success(res, { id: result.insertId }, '创建账号成功');
  } catch (err) {
    console.error(err);
    response.error(res, '创建账号失败');
  }
});

router.put('/password', verifyToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return response.fail(res, '旧密码和新密码不能为空');
    }
    const [rows] = await pool.query('SELECT password FROM user WHERE id = ?', [req.user.id]);
    if (rows.length === 0) {
      return response.fail(res, '用户不存在');
    }
    if (rows[0].password !== oldPassword) {
      return response.fail(res, '旧密码不正确');
    }
    await pool.query('UPDATE user SET password = ? WHERE id = ?', [newPassword, req.user.id]);
    response.success(res, null, '密码修改成功');
  } catch (err) {
    console.error(err);
    response.error(res, '修改密码失败');
  }
});

router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (userId === req.user.id) {
      return response.fail(res, '不能删除自己');
    }
    const [result] = await pool.query('DELETE FROM user WHERE id = ?', [userId]);
    if (result.affectedRows === 0) {
      return response.fail(res, '用户不存在');
    }
    response.success(res, null, '删除账号成功');
  } catch (err) {
    console.error(err);
    response.error(res, '删除账号失败');
  }
});

router.put('/:id/password', verifyToken, requireAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { newPassword } = req.body;
    if (!newPassword) {
      return response.fail(res, '新密码不能为空');
    }
    const [result] = await pool.query('UPDATE user SET password = ? WHERE id = ?', [newPassword, userId]);
    if (result.affectedRows === 0) {
      return response.fail(res, '用户不存在');
    }
    response.success(res, null, '重置密码成功');
  } catch (err) {
    console.error(err);
    response.error(res, '重置密码失败');
  }
});

module.exports = router;
