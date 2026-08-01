<template>
  <div>
    <div class="page-header">
      <h2>账号管理</h2>
      <el-button type="primary" @click="showAdd = true">新增账号</el-button>
    </div>
    <el-card>
      <el-table :data="userList" stripe border v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="username" label="账号" min-width="140" />
        <el-table-column prop="role" label="角色" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.role === 'admin' ? 'danger' : 'success'">
              {{ row.role === 'admin' ? '管理员' : '医生' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="create_time" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" @click="handleResetPwd(row)">重置密码</el-button>
            <el-button
              text type="danger"
              :disabled="row.id === currentUserId"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="showAdd" title="新增账号" width="420px" :close-on-click-modal="false">
      <el-form ref="addFormRef" :model="addForm" :rules="addRules" label-width="60px">
        <el-form-item label="账号" prop="username">
          <el-input v-model="addForm.username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="addForm.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="addForm.role" style="width:100%">
            <el-option label="管理员" value="admin" />
            <el-option label="医生" value="doctor" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAdd = false">取消</el-button>
        <el-button type="primary" :loading="addLoading" @click="handleAdd">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '../utils/request'

const loading = ref(false)
const userList = ref([])
const currentUserId = ref(null)

const showAdd = ref(false)
const addLoading = ref(false)
const addFormRef = ref(null)

const addForm = reactive({ username: '', password: '', role: 'doctor' })
const addRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

async function fetchUsers() {
  loading.value = true
  try {
    const res = await request.get('/user')
    if (res.code === 200) {
      userList.value = res.data
    }
  } catch {} finally {
    loading.value = false
  }
}

async function handleAdd() {
  const valid = await addFormRef.value.validate().catch(() => false)
  if (!valid) return
  addLoading.value = true
  try {
    const res = await request.post('/user', addForm)
    if (res.code === 200) {
      ElMessage.success('新增成功')
      showAdd.value = false
      addForm.username = ''
      addForm.password = ''
      addForm.role = 'doctor'
      fetchUsers()
    } else {
      ElMessage.error(res.msg)
    }
  } catch {} finally {
    addLoading.value = false
  }
}

function handleDelete(row) {
  ElMessageBox.confirm(`确定删除账号「${row.username}」吗？`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const res = await request.delete(`/user/${row.id}`)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      fetchUsers()
    } else {
      ElMessage.error(res.msg)
    }
  }).catch(() => {})
}

function handleResetPwd(row) {
  ElMessageBox.prompt('请输入新密码', `重置「${row.username}」的密码`, {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'password',
    inputPattern: /.+/,
    inputErrorMessage: '密码不能为空'
  }).then(async ({ value }) => {
    const res = await request.put(`/user/${row.id}/password`, { newPassword: value })
    if (res.code === 200) {
      ElMessage.success('密码已重置')
    } else {
      ElMessage.error(res.msg)
    }
  }).catch(() => {})
}

onMounted(() => {
  const user = JSON.parse(localStorage.getItem('medical_user') || '{}')
  currentUserId.value = user.id
  fetchUsers()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
