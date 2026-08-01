<template>
  <div class="patient-records">
    <div class="left-panel">
      <el-card>
        <template #header><span>患者列表</span></template>
        <el-input
          v-model="searchKeyword"
          placeholder="搜索患者"
          clearable
          style="margin-bottom:12px"
          @keyup.enter="fetchPatients"
          @clear="fetchPatients"
        />
        <el-table
          :data="patientList"
          highlight-current-row
          stripe
          v-loading="patientLoading"
          height="calc(100vh - 280px)"
          @row-click="handleSelectPatient"
        >
          <el-table-column prop="medical_id" label="病历号" width="130" />
          <el-table-column prop="name" label="姓名" width="70" />
          <el-table-column prop="gender" label="性别" width="50" />
          <el-table-column prop="phone" label="电话" width="110" />
        </el-table>
        <div style="margin-top:12px;text-align:right">
          <el-pagination
            v-model:current-page="patientPage"
            :page-size="10"
            :total="patientTotal"
            layout="prev, pager, next"
            size="small"
            @current-change="fetchPatients"
          />
        </div>
      </el-card>
    </div>
    <div class="right-panel">
      <el-card>
        <template #header>
          <span v-if="selectedPatient">病历记录 - {{ selectedPatient.name }}（{{ selectedPatient.medical_id }}）</span>
          <span v-else>请从左侧选择患者</span>
          <div style="float:right">
            <el-button
              type="primary"
              size="small"
              :disabled="!selectedPatient"
              @click="openAddRecord"
            >
              新增病历
            </el-button>
          </div>
        </template>
        <el-table :data="recordList" stripe border v-loading="recordLoading" height="calc(100vh - 280px)">
          <el-table-column prop="visit_date" label="就诊日期" width="110" />
          <el-table-column prop="dept" label="科室" width="100" />
          <el-table-column prop="doctor_name" label="医生" width="90" />
          <el-table-column prop="main_complaint" label="主诉" min-width="160" show-overflow-tooltip />
          <el-table-column prop="diagnosis" label="诊断" min-width="160" show-overflow-tooltip />
          <el-table-column label="操作" width="160" align="center" fixed="right">
            <template #default="{ row }">
              <el-button text type="primary" @click="openDetail(row)">查看</el-button>
              <el-button text type="warning" @click="openEditRecord(row)">编辑</el-button>
              <el-button text type="danger" @click="handleDeleteRecord(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="!selectedPatient" style="text-align:center;padding:40px;color:#909399">
          请在左侧患者列表中点击选择一位患者
        </div>
      </el-card>
    </div>

    <el-dialog v-model="formVisible" :title="isEdit ? '编辑病历' : '新增病历'" width="700px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="就诊科室" prop="dept">
              <el-input v-model="form.dept" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="接诊医生" prop="doctor_name">
              <el-input v-model="form.doctor_name" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="就诊日期" prop="visit_date">
          <el-date-picker v-model="form.visit_date" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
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

const searchKeyword = ref('')
const patientLoading = ref(false)
const patientList = ref([])
const patientTotal = ref(0)
const patientPage = ref(1)
const selectedPatient = ref(null)

const recordLoading = ref(false)
const recordList = ref([])

const formVisible = ref(false)
const isEdit = ref(false)
const editId = ref(null)
const submitLoading = ref(false)
const formRef = ref(null)

const form = reactive({
  dept: '', doctor_name: '', visit_date: '', main_complaint: '',
  present_illness: '', physical_exam: '', diagnosis: '', treatment: '', check_result: '', remark: ''
})

const rules = {
  dept: [{ required: true, message: '请输入就诊科室', trigger: 'blur' }],
  doctor_name: [{ required: true, message: '请输入接诊医生', trigger: 'blur' }],
  main_complaint: [{ required: true, message: '请输入主诉', trigger: 'blur' }]
}

const detailVisible = ref(false)
const detail = ref({})

async function fetchPatients() {
  patientLoading.value = true
  try {
    const params = { page: patientPage.value, pageSize: 10 }
    if (searchKeyword.value) params.keyword = searchKeyword.value
    const res = await request.get('/patient', { params })
    if (res.code === 200) {
      patientList.value = res.data.list
      patientTotal.value = res.data.total
    }
  } catch {} finally {
    patientLoading.value = false
  }
}

async function fetchRecords() {
  if (!selectedPatient.value) return
  recordLoading.value = true
  try {
    const res = await request.get(`/record/patient/${selectedPatient.value.id}`)
    if (res.code === 200) {
      recordList.value = res.data
    }
  } catch {} finally {
    recordLoading.value = false
  }
}

function handleSelectPatient(row) {
  selectedPatient.value = row
  fetchRecords()
}

function openAddRecord() {
  isEdit.value = false
  editId.value = null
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

function openEditRecord(row) {
  isEdit.value = true
  editId.value = row.id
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
    const payload = { ...form, patient_id: selectedPatient.value.id }
    if (isEdit.value) {
      res = await request.put(`/record/${editId.value}`, payload)
    } else {
      res = await request.post('/record', payload)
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

function handleDeleteRecord(row) {
  ElMessageBox.confirm(`确定删除该病历记录吗？`, '确认删除', {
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

onMounted(fetchPatients)
</script>

<style scoped>
.patient-records {
  display: flex;
  gap: 16px;
  height: 100%;
}
.left-panel {
  width: 360px;
  flex-shrink: 0;
}
.right-panel {
  flex: 1;
}
</style>
