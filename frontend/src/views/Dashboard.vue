<template>
  <div class="dashboard">
    <h2 style="margin-bottom:20px">系统首页</h2>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="card-item">
            <div class="card-num">{{ stats.patientCount }}</div>
            <div class="card-label">患者总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="card-item">
            <div class="card-num">{{ stats.recordCount }}</div>
            <div class="card-label">病历总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="card-item">
            <div class="card-num">{{ stats.userCount }}</div>
            <div class="card-label">用户总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="card-item">
            <div class="card-num">{{ stats.doctorCount }}</div>
            <div class="card-label">医生数</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-card style="margin-top:20px">
      <template #header><span>系统说明</span></template>
      <p>本系统为患者病历档案管理系统，支持患者信息管理、病历记录管理、用户账号管理等功能。</p>
      <p>当前登录角色：<el-tag :type="isAdmin ? 'danger' : 'success'">{{ isAdmin ? '管理员' : '医生' }}</el-tag></p>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '../stores/user'
import request from '../utils/request'

const userStore = useUserStore()
const isAdmin = userStore.isAdmin

const stats = ref({
  patientCount: 0,
  recordCount: 0,
  userCount: 0,
  doctorCount: 0
})

onMounted(async () => {
  try {
    const [patientRes, recordRes, userRes] = await Promise.all([
      request.get('/patient?pageSize=1'),
      request.get('/record?pageSize=1'),
      request.get('/user')
    ])
    stats.value.patientCount = patientRes.data?.total || 0
    stats.value.recordCount = recordRes.data?.total || 0
    if (userRes.code === 200 && Array.isArray(userRes.data)) {
      stats.value.userCount = userRes.data.length
      stats.value.doctorCount = userRes.data.filter(u => u.role === 'doctor').length
    }
  } catch {}
})
</script>

<style scoped>
.dashboard {
  padding: 10px;
}
.card-item {
  text-align: center;
  padding: 10px 0;
}
.card-num {
  font-size: 36px;
  font-weight: bold;
  color: #409eff;
}
.card-label {
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}
</style>
