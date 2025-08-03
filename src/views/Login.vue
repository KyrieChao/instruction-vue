<template>
  <div class="login-container">
    <div class="decoration-circle circle-1"></div>
    <div class="decoration-circle circle-2"></div>

    <el-card class="login-card shadow-lg">
      <div class="brand-section">
        <div class="logo-wrapper">
          <div class="logo-circle">
            <el-icon :size="36" color="#fff">
              <UserFilled />
            </el-icon>
          </div>
        </div>
        <h2 class="brand-title">系统登录</h2>
        <p class="brand-subtitle">欢迎回来，请填写登录信息</p>
      </div>

      <el-form :model="loginForm" label-position="top" class="login-form">
        <el-form-item label="用户编号" prop="mark">
          <el-input v-model="loginForm.mark" placeholder="请输入员工编号/学号" :prefix-icon="User" size="large" clearable />
        </el-form-item>

        <el-form-item label="登录密码" prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入登录密码" :prefix-icon="Lock" size="large"
            show-password />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleLogin" class="login-btn" :loading="loading" size="large" round>
            {{ loading ? '登录中...' : '立即登录' }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="footer-links">
        <el-link type="info" @click="writeDialogVisible = true">忘记密码?联系管理员</el-link>
        <el-link type="primary" @click="handE">注册新账号</el-link>
      </div>
    </el-card>

    <div class="copyright">
      © 2025 Chao管理系统 | 当前版本 v1.0.0
    </div>
  </div>
  <!-- 写私信对话框 -->
  <el-dialog v-model="writeDialogVisible" title="✉️ 写私信" width="480px" :before-close="() => writeDialogVisible = false">
    <el-form :model="formData" label-width="90px">
      <!-- <el-form-item label="收信人编号">
        <el-input v-model="formData.receiverNum" placeholder="请输入对方编号" />
      </el-form-item> -->
      <el-form-item label="收信人编号">
        <el-select v-model="formData.receiverNum" filterable allow-create clearable placeholder="请选择或输入收信人编号">
          <el-option v-for="item in receiverOptions" :key="item.mark" :label="`${item.name}  (${item.mark})`"
            :value="item.mark">
            <span style="float: left">{{ item.name }}</span>
            <span style="float: right; color: #8492a6; font-size: 13px">{{ item.mark }}</span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="发信人编号">
        <el-input v-model="formData.senderNum" placeholder="请输入编号" />
      </el-form-item>
      <el-form-item label="消息内容">
        <el-input v-model="formData.content" type="textarea" :rows="4" placeholder="请写你的邮箱 密码会发给你" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="writeDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="sendMessage">发送</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { User, Lock, UserFilled } from '@element-plus/icons-vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(false)
const writeDialogVisible = ref(false)
const loginForm = reactive({mark: '',password: ''})
const formData = ref({ receiverNum: '', senderNum: '', content: '' })
const receiverOptions = ref({})



const sendMessage = async () => {
  if (!formData.value.receiverNum || !formData.value.content) {
    return ElMessage.warning('请填写完整内容')
  }

  try {
    const res = await axios.post('/mess/add', {
      regisNum: formData.value.senderNum,
      mark: formData.value.receiverNum,
      content: formData.value.content
    })

    if (res.data.code === 200) {
      ElMessage.success('发送成功')
      writeDialogVisible.value = false
      formData.value = { receiverNum: '', content: '' }
    } else {
      ElMessage.error(res.data.msg || '发送失败')
    }
  } catch (err) {
    console.error(err)
    ElMessage.error('网络错误')
  }
}

async function handE() {
  ElMessage.info('暂不支持自行注册')
}

async function handleLogin() {
  if (!loginForm.mark.trim()) {
    ElMessage.warning(' 请输入用户编号')
    return
  }

  if (!loginForm.password) {
    ElMessage.warning(' 请输入登录密码')
    return
  }

  loading.value = true

  try {
    const res = await axios.post('/api/login', loginForm)
    if (res.data.code === 200) {
      const { num, role } = res.data.data
      sessionStorage.setItem('num', num)
      sessionStorage.setItem('role', role)
      ElMessage.success(' 登录成功，正在跳转...')
      setTimeout(() => router.push('/home'), 1000)
    } else {
      ElMessage.error(` 登录失败：${res.data.msg || '未知错误'}`)
    }
  } catch (error) {
    ElMessage.error(` 请求异常：${error.message || '网络错误'}`)
  } finally {
    loading.value = false
  }
}

async function reAdmin() {
  const res = await axios.post('/api/a-list')
  if(res.data.code==200){
    receiverOptions.value = res.data.data
  }
}
onMounted(() => {
  reAdmin()
})

</script>

<style scoped lang="scss">
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  position: relative;
  overflow: hidden;

  .decoration-circle {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    z-index: 0;

    &.circle-1 {
      width: 300px;
      height: 300px;
      top: -100px;
      right: -100px;
    }

    &.circle-2 {
      width: 200px;
      height: 200px;
      bottom: -80px;
      left: -80px;
    }
  }

  .login-card {
    width: 420px;
    padding: 30px 25px;
    border-radius: 16px;
    border: none;
    z-index: 1;

    .brand-section {
      text-align: center;
      margin-bottom: 28px;

      .logo-wrapper {
        margin: 0 auto 16px;
        width: 80px;
        height: 80px;
        background: linear-gradient(to right, #3494e6, #ec6ead);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;

        .logo-circle {
          width: 70px;
          height: 70px;
          background: #4a90e2;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }

      .brand-title {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 6px;
      }

      .brand-subtitle {
        font-size: 14px;
        color: #909399;
        margin: 0;
      }
    }

    .login-form {
      :deep(.el-form-item__label) {
        font-weight: 500;
        color: #606266;
        padding-bottom: 6px;
      }

      .el-input {
        :deep(.el-input__wrapper) {
          border-radius: 8px;
          padding: 2px 15px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

          &.is-focus {
            box-shadow: 0 0 0 1px #4a90e2 inset;
          }
        }
      }

      .login-btn {
        width: 100%;
        margin-top: 10px;
        letter-spacing: 2px;
        font-weight: 500;
      }
    }

    .footer-links {
      display: flex;
      justify-content: space-between;
      margin-top: 18px;
      padding-top: 18px;
      border-top: 1px dashed #ebeef5;
    }
  }

  .copyright {
    position: absolute;
    bottom: 20px;
    color: rgba(255, 255, 255, 0.7);
    font-size: 12px;
    z-index: 2;
  }
}
</style>