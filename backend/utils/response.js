module.exports = {
  success(res, data = null, msg = '操作成功') {
    return res.json({ code: 200, msg, data });
  },
  fail(res, msg = '操作失败', code = 400) {
    return res.json({ code, msg, data: null });
  },
  error(res, msg = '服务器错误', code = 500) {
    return res.json({ code, msg, data: null });
  }
};
