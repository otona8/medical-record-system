const express = require('express');
const pool = require('../config/db');
const response = require('../utils/response');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

function generateMedicalId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const r = Math.floor(1000 + Math.random() * 9000);
  return `M${y}${m}${d}${r}`;
}

async function getUniqueMedicalId() {
  for (let i = 0; i < 10; i++) {
    const mid = generateMedicalId();
    const [rows] = await pool.query('SELECT id FROM patient WHERE medical_id = ?', [mid]);
    if (rows.length === 0) return mid;
  }
  return `M${Date.now()}`;
}

router.get('/all', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, medical_id, name, gender, age, phone FROM patient ORDER BY id DESC'
    );
    response.success(res, rows);
  } catch (err) {
    console.error(err);
    response.error(res, '查询患者列表失败');
  }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    const { keyword, page = 1, pageSize = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(pageSize);
    let where = '';
    let params = [];
    if (keyword) {
      where = 'WHERE name LIKE ? OR medical_id LIKE ? OR phone LIKE ?';
      params = [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`];
    }
    const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM patient ${where}`, params);
    const total = countRows[0].total;
    const [rows] = await pool.query(
      `SELECT * FROM patient ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(pageSize), offset]
    );
    response.success(res, { list: rows, total, page: parseInt(page), pageSize: parseInt(pageSize) });
  } catch (err) {
    console.error(err);
    response.error(res, '查询患者列表失败');
  }
});

router.get('/:id', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM patient WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return response.fail(res, '患者不存在');
    }
    response.success(res, rows[0]);
  } catch (err) {
    console.error(err);
    response.error(res, '查询患者详情失败');
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, gender, age, phone, id_card, allergy, past_illness } = req.body;
    if (!name || !gender || age === undefined || age === null) {
      return response.fail(res, '姓名、性别、年龄不能为空');
    }
    if (!['男', '女'].includes(gender)) {
      return response.fail(res, '性别值无效');
    }
    const medicalId = await getUniqueMedicalId();
    const [result] = await pool.query(
      'INSERT INTO patient (medical_id, name, gender, age, phone, id_card, allergy, past_illness) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [medicalId, name, gender, age, phone || null, id_card || null, allergy || null, past_illness || null]
    );
    response.success(res, { id: result.insertId, medical_id: medicalId }, '新增患者成功');
  } catch (err) {
    console.error(err);
    response.error(res, '新增患者失败');
  }
});

router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { name, gender, age, phone, id_card, allergy, past_illness } = req.body;
    if (!name || !gender || age === undefined || age === null) {
      return response.fail(res, '姓名、性别、年龄不能为空');
    }
    if (!['男', '女'].includes(gender)) {
      return response.fail(res, '性别值无效');
    }
    const [result] = await pool.query(
      'UPDATE patient SET name=?, gender=?, age=?, phone=?, id_card=?, allergy=?, past_illness=? WHERE id=?',
      [name, gender, age, phone || null, id_card || null, allergy || null, past_illness || null, req.params.id]
    );
    if (result.affectedRows === 0) {
      return response.fail(res, '患者不存在');
    }
    response.success(res, null, '更新患者成功');
  } catch (err) {
    console.error(err);
    response.error(res, '更新患者失败');
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM patient WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return response.fail(res, '患者不存在');
    }
    response.success(res, null, '删除患者成功');
  } catch (err) {
    console.error(err);
    response.error(res, '删除患者失败');
  }
});

module.exports = router;
