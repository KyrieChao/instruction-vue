<template>
  <div class="profile-container">
    <!-- 顶部导航栏 -->
    <div class="header">
      <el-button type="primary" plain @click="goToHome" class="back-btn">
        <el-icon>
          <ArrowLeft />
        </el-icon> 返回首页
      </el-button>
      <div class="logo">个人资料</div>
      <div class="user-info">
        <el-dropdown trigger="hover">
          <span class="el-dropdown-link">
            <el-avatar :size="40" :src="avatarUrl" class="avatar" />
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="goToProfile">编辑资料</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 个人资料卡片 -->
    <div class="profile-card-container">
      <el-card class="profile-card">
        <div class="profile-header">
          <el-avatar :size="120" :src="avatarUrl" class="main-avatar" />
          <div class="profile-info">
            <h1 class="profile-name">{{ user.name }}</h1>
            <p class="profile-role">{{ roleName }}</p>
            <el-tag type="success" size="large" effect="dark">已认证</el-tag>
          </div>
        </div>

        <el-divider />

        <div class="profile-details">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="detail-item">
                <el-icon>
                  <UserFilled />
                </el-icon>
                <div class="detail-content">
                  <span class="detail-label">性别</span>
                  <span class="detail-value">{{ user.sexName }}</span>
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <el-icon>
                  <Message />
                </el-icon>
                <div class="detail-content">
                  <span class="detail-label">邮箱</span>
                  <span class="detail-value">{{ user.email || '未填写' }}</span>
                </div>
              </div>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <div class="detail-item">
                <el-icon>
                  <Iphone />
                </el-icon>
                <div class="detail-content">
                  <span class="detail-label">电话</span>
                  <span class="detail-value">{{ user.phone || '未填写' }}</span>
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <el-icon>
                  <Calendar />
                </el-icon>
                <div class="detail-content">
                  <span class="detail-label">注册日期</span>
                  <span class="detail-value">{{ user.time }}</span>
                </div>
              </div>
            </el-col>
          </el-row>

          <!-- 教师信息 -->
          <div v-if="user.teaNum">
            <el-divider>教师信息</el-divider>
            <el-row :gutter="20">
              <el-col :span="12">
                <div class="detail-item">
                  <el-icon>
                    <Document />
                  </el-icon>
                  <div class="detail-content">
                    <span class="detail-label">教师编号</span>
                    <span class="detail-value">{{ user.teaNum }}</span>
                  </div>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="detail-item">
                  <el-icon>
                    <OfficeBuilding />
                  </el-icon>
                  <div class="detail-content">
                    <span class="detail-label">部门</span>
                    <span class="detail-value">{{ user.deptName }}</span>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>

          <!-- 学生信息 -->
          <div v-if="user.classCode">
            <el-divider>学生信息</el-divider>
            <el-row :gutter="20">
              <el-col :span="12">
                <div class="detail-item">
                  <el-icon>
                    <Document />
                  </el-icon>
                  <div class="detail-content">
                    <span class="detail-label">班级</span>
                    <span class="detail-value">{{ user.className }}</span>
                  </div>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="detail-item">
                  <el-icon>
                    <School />
                  </el-icon>
                  <div class="detail-content">
                    <span class="detail-label">所属学院</span>
                    <span class="detail-value">计算机科学与技术学院</span>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>

        <el-divider />

        <div class="profile-actions">
          <el-button type="primary" icon="Edit" @click="goImprove">编辑资料</el-button>
          <el-button type="warning" icon="Lock" @click="openDialog(true)">修改密码</el-button>
          <el-button type="info" icon="Setting">隐私设置</el-button>
        </div>
      </el-card>
    </div>

    <!-- 装饰元素 -->
    <div class="decoration-circle circle-1"></div>
    <div class="decoration-circle circle-2"></div>
  </div>
  <el-dialog v-model="dialogVisible" title="修改密码" width="500px">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="用户" prop="mark">
        <el-input v-model="form.mark" type="text" />
      </el-form-item>

      <el-form-item label="原密码" prop="oldPassword">
        <el-input v-model="form.oldPassword" type="password" show-password />
      </el-form-item>

      <el-form-item label="新密码" prop="newPassword">
        <el-input v-model="form.newPassword" type="password" show-password />
      </el-form-item>

      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input v-model="form.confirmPassword" type="password" show-password />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitPasswordChange">确认修改</el-button>
    </template>
  </el-dialog>

</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowLeft, UserFilled, Message, Iphone,
  Calendar, Document, OfficeBuilding, School
} from '@element-plus/icons-vue'
import axios from 'axios'
import { ElMessage } from 'element-plus';

const router = useRouter()
const num = sessionStorage.getItem('num')
const role = sessionStorage.getItem('role')
const dialogVisible = ref(false)
const formRef = ref()
const form = reactive({
  mark: '',
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
// 用户信息 
const user = reactive({
  name: '',
  sexName: '',
  email: '',
  phone: '',
  teaNum: '',
  deptName: '',
  className: '',
  time:''
})

const openDialog = () => {
  dialogVisible.value = true
}

const rules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== form.newPassword) {
          callback(new Error('两次密码输入不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const submitPasswordChange =  () => {
  formRef.value.validate(async(valid) => {
    if (valid) {
      const res = await axios.put('/api/updatePas', {
        mark: form.mark,
        newPwd: form.newPassword,
        oldPwd: form.oldPassword
      })
      // console.log(form)
      if (res.data.code == 200) {
        ElMessage.success('密码修改成功')
      } else {
        ElMessage.error('修改失败');
      }
      dialogVisible.value = false
      form.oldPassword = ''
      form.newPassword = ''
      form.confirmPassword = ''
    }
  })
}
// 头像URL 
const avatarUrl = sessionStorage.getItem('avatar')

// 计算角色名称 
const roleName = computed(() => {
  const role = sessionStorage.getItem('role')
  switch (role) {
    case 'S': return '学生'
    case 'T': return '教师'
    case 'A': return '管理员'
    default: return '未知角色'
  }
})

// 获取用户信息 
onMounted(async () => {
  try {
    const res = await axios.post('/api/info', { num, role })
    if (res.data.code === 200) {
      const infoData = res.data.data
      Object.assign(user, {
        name: infoData.name,
        sexName: infoData.sex === 'M' ? '男' : infoData.sex === 'F' ? '女' : '未知',
        email: infoData.email,
        phone: infoData.phone,
        teaNum: infoData.teaNum,
        deptName: infoData.deptName,
        className: infoData.className,
        time:infoData.time
      })
    } else {
      console.error(' 获取用户信息失败：', res.data.msg)
    }
  } catch (error) {
    console.error(' 请求失败：', error)
  }
})

function goImprove() {
  router.push('/improve')
}
function goPas() {
  router.push('/')
}
// 返回首页 
function goToHome() {
  router.push('/home')
}

// 退出登录 
function handleLogout() {
  sessionStorage.clear();
  router.push('/login')
}
</script>

<style scoped lang="scss">
.profile-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  position: relative;
  overflow-x: hidden;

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

  .header {
    height: 60px;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 30px;
    position: sticky;
    top: 0;
    z-index: 100;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);

    .back-btn {
      position: absolute;
      left: 20px;
    }

    .logo {
      font-size: 20px;
      font-weight: bold;
      color: white;
      letter-spacing: 1px;
      margin: 0 auto;
    }

    .user-info {
      .el-dropdown-link {
        cursor: pointer;
        display: flex;
        align-items: center;

        .avatar {
          background-color: rgba(255, 255, 255, 0.3);
        }
      }
    }
  }

  .profile-card-container {
    max-width: 900px;
    margin: 50px auto;
    padding: 0 20px;
    position: relative;
    z-index: 2;

    .profile-card {
      border-radius: 16px;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.95);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);

      .profile-header {
        display: flex;
        align-items: center;
        padding: 40px;
        background: linear-gradient(to right, #3494e6, #ec6ead);

        .main-avatar {
          border: 4px solid white;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        }

        .profile-info {
          margin-left: 30px;

          .profile-name {
            font-size: 32px;
            margin: 0 0 10px;
            color: white;
          }

          .profile-role {
            margin: 0 0 15px;
            color: rgba(255, 255, 255, 0.9);
            font-size: 18px;
          }
        }
      }

      .profile-details {
        padding: 20px 40px;

        .detail-item {
          display: flex;
          align-items: center;
          padding: 15px 0;
          border-bottom: 1px solid #eee;

          &:last-child {
            border-bottom: none;
          }

          .el-icon {
            font-size: 24px;
            color: #3498db;
            margin-right: 15px;
          }

          .detail-content {
            display: flex;
            flex-direction: column;

            .detail-label {
              font-size: 14px;
              color: #999;
              margin-bottom: 5px;
            }

            .detail-value {
              font-size: 16px;
              font-weight: 500;
            }
          }
        }
      }

      .profile-actions {
        padding: 20px 40px;
        display: flex;
        justify-content: center;
        gap: 20px;

        .el-button {
          padding: 12px 25px;
          border-radius: 8px;
          font-weight: 500;
        }
      }
    }
  }
}
</style>