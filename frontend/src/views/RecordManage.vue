<template>
  <div>
    <div class="page-header">
      <h2>病历管理</h2>
      <el-button type="primary" @click="openAdd">新增病历</el-button>
    </div>
    <el-card>
      <div class="search-bar">
        <el-input v-model="searchName" placeholder="患者姓名" clearable style="width:160px" @clear="handleSearch" />
        <el-input v-model="searchDept" placeholder="就诊科室" clearable style="width:160px" @clear="handleSearch" />
        <el-date-picker v-model="searchDate" type="date" placeholder="就诊日期" value-format="YYYY-MM-DD" style="width:160px" @change="handleSearch" />
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </div>
      <el-table :data="recordList" stripe border v-loading="loading" style="margin-top:12px">
        <el-table-column prop="patient_name" label="患者姓名" width="100" />
        <el-table-column prop="medical_id" label="病历编号" width="150" />
        <el-table-column prop="dept" label="科室" width="100" />
        <el-table-column prop="doctor_name" label="医生" width="90" />
        <el-table-column prop="visit_date" label="就诊日期" width="110" />
        <el-table-column prop="main_complaint" label="主诉" min-width="160" show-overflow-tooltip />
        <el-table-column prop="diagnosis" label="诊断" min-width="160" show-overflow-tooltip />
        <el-table-column prop="create_time" label="创建时间" width="170" />
        <el-table-column label="操作" width="220" align="center" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" @click="openDetail(row)">查看</el-button>
            <el-button text type="warning" @click="openEdit(row)">编辑</el-button>
            <el-button text type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="page"
          :page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="fetchRecords"
        />
      </div>
    </el-card>

    <el-dialog v-model="formVisible" :title="isEdit ? '编辑病历' : '新增病历'" width="700px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="患者" prop="patient_id">
              <el-select v-model="form.patient_id" filterable placeholder="请选择患者" style="width:100%">
                <el-option v-for="p in patientOptions" :key="p.id" :label="`${p.name} (${p.medical_id})`" :value="p.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="就诊科室" prop="dept">
              <el-input v-model="form.dept" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="接诊医生" prop="doctor_name">
              <el-input v-model="form.doctor_name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="就诊日期" prop="visit_date">
              <el-date-picker v-model="form.visit_date" type="date" value-format="YYYY-MM-DD" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="主诉" prop="main_complaint">
          <el-input v-model="form.main_complaint" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="现病史" prop="present_illness">
          <el-input v-model="form.present_illness" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="体格检查" prop="physical_exam">
          <el-input v-model="form.physical_exam" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="诊断结果" prop="diagnosis">
          <el-input v-model="form.diagnosis" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="治疗方案" prop="treatment">
          <el-input v-model="form.treatment" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="检查结果" prop="check_result">
          <el-input v-model="form.check_result" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="病历详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="患者姓名">{{ detail.patient_name }}</el-descriptions-item>
        <el-descriptions-item label="病历编号">{{ detail.medical_id }}</el-descriptions-item>
        <el-descriptions-item label="就诊科室">{{ detail.dept }}</el-descriptions-item>
        <el-descriptions-item label="接诊医生">{{ detail.doctor_name }}</el-descriptions-item>
        <el-descriptions-item label="就诊日期">{{ detail.visit_date }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detail.create_time }}</el-descriptions-item>
        <el-descriptions-item label="主诉" :span="2">{{ detail.main_complaint }}</el-descriptions-item>
        <el-descriptions-item label="现病史" :span="2">{{ detail.present_illness || '无' }}</el-descriptions-item>
        <el-descriptions-item label="体格检查" :span="2">{{ detail.physical_exam || '无' }}</el-descriptions-item>
        <el-descriptions-item label="诊断结果" :span="2">{{ detail.diagnosis || '无' }}</el-descriptions-item>
        <el-descriptions-item label="治疗方案" :span="2">{{ detail.treatment || '无' }}</el-descriptions-item>
        <el-descriptions-item label="检查结果" :span="2">{{ detail.check_result || '无' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detail.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '../utils/request'

const loading = ref(false)
const recordList = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const searchName = ref('')
const searchDept = ref('')
const searchDate = ref('')

const formVisible = ref(false)
const isEdit = ref(false)
const editId = ref(null)
const submitLoading = ref(false)
const formRef = ref(null)
const patientOptions = ref([])

const form = reactive({
  patient_id: '', dept: '', doctor_name: '', visit_date: '', main_complaint: '',
  present_illness: '', physical_exam: '', diagnosis: '', treatment: '', check_result: '', remark: ''
})

const rules = {
  patient_id: [{ required: true, message: '请选择患者', trigger: 'change' }],
  dept: [{ required: true, message: '请输入就诊科室', trigger: 'blur' }],
  doctor_name: [{ required: true, message: '请输入接诊医生', trigger: 'blur' }],
  main_complaint: [{ required: true, message: '请输入主诉', trigger: 'blur' }]
}

const detailVisible = ref(false)
const detail = ref({})

async function fetchPatients() {
  try {
    const res = await request.get('/patient/all')
    if (res.code === 200) {
      patientOptions.value = res.data
    }
  } catch {}
}

async function fetchRecords() {
  loading.value = true
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (searchName.value) params.name = searchName.value
    if (searchDept.value) params.dept = searchDept.value
    if (searchDate.value) params.visit_date = searchDate.value
    const res = await request.get('/record', { params })
    if (res.code === 200) {
      recordList.value = res.data.list
      total.value = res.data.total
    }
  } catch {} finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  fetchRecords()
}

function resetSearch() {
  searchName.value = ''
  searchDept.value = ''
  searchDate.value = ''
  page.value = 1
  fetchRecords()
}

function openAdd() {
  isEdit.value = false
  editId.value = null
  form.patient_id = ''
  form.dept = ''
  form.doctor_name = ''
  form.visit_date = ''
  form.main_complaint = ''
  form.present_illness = ''
  form.physical_exam = ''
  form.diagnosis = ''
  form.treatment = ''
  form.check_result = ''
  form.remark = ''
  formVisible.value = true
}

function openEdit(row) {
  isEdit.value = true
  editId.value = row.id
  form.patient_id = row.patient_id
  form.dept = row.dept
  form.doctor_name = row.doctor_name
  form.visit_date = row.visit_date
  form.main_complaint = row.main_complaint
  form.present_illness = row.present_illness || ''
  form.physical_exam = row.physical_exam || ''
  form.diagnosis = row.diagnosis || ''
  form.treatment = row.treatment || ''
  form.check_result = row.check_result || ''
  form.remark = row.remark || ''
  formVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    let res
    if (isEdit.value) {
      res = await request.put(`/record/${editId.value}`, form)
    } else {
      res = await request.post('/record', form)
    }
    if (res.code === 200) {
      ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
      formVisible.value = false
      fetchRecords()
    } else {
      ElMessage.error(res.msg)
    }
  } catch {} finally {
    submitLoading.value = false
  }
}

function handleDelete(row) {
  ElMessageBox.confirm(`确定删除该病历记录吗？（患者：${row.patient_name}，日期：${row.visit_date}）`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const res = await request.delete(`/record/${row.id}`)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      fetchRecords()
    } else {
      ElMessage.error(res.msg)
    }
  }).catch(() => {})
}

async function openDetail(row) {
  try {
    const res = await request.get(`/record/${row.id}`)
    if (res.code === 200) {
      detail.value = res.data
      detailVisible.value = true
    }
  } catch {}
}

onMounted(() => {
  fetchRecords()
  fetchPatients()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.search-bar {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}
.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
