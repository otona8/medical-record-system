const express = require('express');
const pool = require('../config/db');
const response = require('../utils/response');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
  try {
    const { name, dept, visit_date, page = 1, pageSize = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(pageSize);
    const conditions = [];
    const params = [];

    if (name) {
      conditions.push('p.name LIKE ?');
      params.push(`%${name}%`);
    }
    if (dept) {
      conditions.push('r.dept LIKE ?');
      params.push(`%${dept}%`);
    }
    if (visit_date) {
      conditions.push('r.visit_date = ?');
      params.push(visit_date);
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
    const joinClause = 'FROM medical_record r LEFT JOIN patient p ON r.patient_id = p.id';

    const [countRows] = await pool.query(`SELECT COUNT(*) AS total ${joinClause} ${whereClause}`, params);
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT r.*, p.name AS patient_name, p.medical_id ${joinClause} ${whereClause} ORDER BY r.id DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(pageSize), offset]
    );
    response.success(res, { list: rows, total, page: parseInt(page), pageSize: parseInt(pageSize) });
  } catch (err) {
    console.error(err);
    response.error(res, '查询病历列表失败');
  }
});

router.get('/patient/:patientId', verifyToken, async (req, res) => {
  try {
    const { patientId } = req.params;
    const [rows] = await pool.query(
      `SELECT r.*, p.name AS patient_name, p.medical_id
       FROM medical_record r
       LEFT JOIN patient p ON r.patient_id = p.id
       WHERE r.patient_id = ?
       ORDER BY r.id DESC`,
      [patientId]
    );
    response.success(res, rows);
  } catch (err) {
    console.error(err);
    response.error(res, '查询患者病历失败');
  }
});

router.get('/:id', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, p.name AS patient_name, p.medical_id
       FROM medical_record r
       LEFT JOIN patient p ON r.patient_id = p.id
       WHERE r.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return response.fail(res, '病历不存在');
    }
    response.success(res, rows[0]);
  } catch (err) {
    console.error(err);
    response.error(res, '查询病历详情失败');
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { patient_id, dept, doctor_name, visit_date, main_complaint, present_illness, physical_exam, diagnosis, treatment, check_result, remark } = req.body;
    if (!patient_id || !dept || !doctor_name || !main_complaint) {
      return response.fail(res, '患者、科室、医生姓名、主诉不能为空');
    }
    const [patient] = await pool.query('SELECT id FROM patient WHERE id = ?', [patient_id]);
    if (patient.length === 0) {
      return response.fail(res, '患者不存在');
    }
    const [result] = await pool.query(
      `INSERT INTO medical_record (patient_id, dept, doctor_name, visit_date, main_complaint, present_illness, physical_exam, diagnosis, treatment, check_result, remark)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [patient_id, dept, doctor_name, visit_date || null, main_complaint, present_illness || null, physical_exam || null, diagnosis || null, treatment || null, check_result || null, remark || null]
    );
    response.success(res, { id: result.insertId }, '新增病历成功');
  } catch (err) {
    console.error(err);
    response.error(res, '新增病历失败');
  }
});

router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { dept, doctor_name, visit_date, main_complaint, present_illness, physical_exam, diagnosis, treatment, check_result, remark } = req.body;
    if (!dept || !doctor_name || !main_complaint) {
      return response.fail(res, '科室、医生姓名、主诉不能为空');
    }
    const [result] = await pool.query(
      `UPDATE medical_record SET dept=?, doctor_name=?, visit_date=?, main_complaint=?, present_illness=?, physical_exam=?, diagnosis=?, treatment=?, check_result=?, remark=?
       WHERE id=?`,
      [dept, doctor_name, visit_date || null, main_complaint, present_illness || null, physical_exam || null, diagnosis || null, treatment || null, check_result || null, remark || null, req.params.id]
    );
    if (result.affectedRows === 0) {
      return response.fail(res, '病历不存在');
    }
    response.success(res, null, '更新病历成功');
  } catch (err) {
    console.error(err);
    response.error(res, '更新病历失败');
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM medical_record WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return response.fail(res, '病历不存在');
    }
    response.success(res, null, '删除病历成功');
  } catch (err) {
    console.error(err);
    response.error(res, '删除病历失败');
  }
});

module.exports = router;
