const jwt = require('jsonwebtoken');
const response = require('../utils/response');

const SECRET = 'medical_record_secret_2024';

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return response.fail(res, '未登录，请先登录', 401);
  }
  const token = authHeader.split(' ')[1];
  if (!token) {
    return response.fail(res, 'token格式错误', 401);
  }
  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return response.fail(res, 'token已过期或无效，请重新登录', 401);
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return response.fail(res, '无权限，仅管理员可操作', 403);
  }
  next();
}

module.exports = { verifyToken, requireAdmin, SECRET };
