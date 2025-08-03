<template>
  <div class="home-container">
    <!-- 管理员模式切换浮窗 -->
    <transition name="fade">
      <div v-if="role === 'A'" class="admin-toggle" @click="toggleAdminMode">
        <el-tooltip effect="dark" content="切换管理员模式" placement="left">
          <div class="toggle-icon">
            <el-icon :size="24">
              <component :is="adminMode ? 'User' : 'Setting'" />
            </el-icon>
          </div>
        </el-tooltip>
        <transition name="slide-fade">
          <div v-if="adminMode" class="toggle-text">
            管理员模式已激活
          </div>
        </transition>
      </div>
    </transition>

    <!-- 个人通知浮窗 -->
    <transition name="fade">
      <div class="personal-float" @click="openDialog(true)">
        <el-tooltip content="查看个人通知" placement="left">
          <div class="bell-wrapper">
            <el-icon size="22" color="#fff">
              <BellFilled />
            </el-icon>
            <!-- 只有存在未读消息才显示红点 -->
            <span v-if="unreadCount > 0" class="red-dot"></span>
          </div>
        </el-tooltip>
      </div>
    </transition>


    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="logo">教务管理系统</div>
      <div class="user-info">
        <el-dropdown trigger="hover">
          <span class="el-dropdown-link">
            <el-avatar :size="40" :src="avatarUrl" class="avatar" />
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="goToProfile">
                <el-icon>
                  <User />
                </el-icon> 个人资料
              </el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">
                <el-icon>
                  <SwitchButton />
                </el-icon> 退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="main-content">
      <h1 class="welcome-title">欢迎回来，{{ user.name }}！</h1>
      <p class="welcome-subtitle">今天是{{ currentDate }}，祝您有愉快的一天！<span class="suggestion">建议把页面调到缩放到90%最佳</span></p>
      <!-- 功能卡片区域 -->
      <div class="dashboard-cards">
        <el-card v-for="(card, index) in visibleCards" :key="index" shadow="hover" class="dashboard-card"
          style="cursor: pointer;" @click="card.action">
          <div class="card-icon" :style="{ backgroundColor: card.color }">
            <el-icon :size="28" color="#fff">
              <component :is="card.icon" />
            </el-icon>
          </div>
          <h3>{{ card.title }}</h3>
          <p class="card-desc">{{ card.description }}</p>
          <el-button type="primary" plain @click="card.action" size="small">立即使用</el-button>
        </el-card>
      </div>

      <!-- 通知区域 -->
      <el-card class="notification-card">
        <template #header>
          <div class="card-header">
            <el-icon>
              <BellFilled />
            </el-icon>
            <span>系统通知</span>
          </div>
        </template>
        <el-scrollbar height="300px">
          <el-timeline>
            <el-timeline-item v-for="(notice, index) in notices" :key="index" :timestamp="notice.time"
              :color="notice.color" placement="top" @click="showNoticeDetail(notice)">
              <el-tag :type="notice.type" size="small">{{ notice.tag }}</el-tag>
              <p>{{ notice.content }}</p>
            </el-timeline-item>
          </el-timeline>
        </el-scrollbar>
      </el-card>
    </div>

    <!-- 装饰元素 -->
    <div class="decoration-circle circle-1"></div>
    <div class="decoration-circle circle-2"></div>
  </div>
  <!-- 写私信 -->
  <el-dialog v-model="dialogVisible" title="通知详情" width="500px">
    <template #default>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="时间">{{ selectedNotice?.time }}</el-descriptions-item>
        <el-descriptions-item label="标签">
          <el-tag :type="selectedNotice?.type">{{ selectedNotice?.tag }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="内容">{{ selectedNotice?.content }}</el-descriptions-item>
      </el-descriptions>
    </template>
  </el-dialog>

  <el-dialog v-model="dialogVisible2" width="550px" :before-close="handleClose" class="custom-notice-dialog">
    <!-- 顶部标题栏 + 切换按钮 -->
    <template #header>
      <div class="dialog-header">
        <span class="dialog-title">
          <el-icon>
            <Bell />
          </el-icon>
          {{ isReceiverMode ? '接收通知' : '已发送通知' }}
        </span>
        <div class="dialog-switch" style="margin-top: 20px; margin-right: 20px;">
          <el-button size="small" :type="isReceiverMode ? 'primary' : 'default'" @click="switchMode(true)">
            接收通知
          </el-button>
          <el-button size="small" :type="!isReceiverMode ? 'primary' : 'default'" @click="switchMode(false)">
            已发送通知
          </el-button>
          <el-button size="small" type="primary" @click="writeDialogVisible = true, dialogVisible2 = false">
            ✉️ 写私信
          </el-button>
        </div>
      </div>
    </template>

    <!-- 通知列表 -->
    <div class="dialog-body">
      <div v-if="loading">
        <el-skeleton rows="4" animated />
      </div>

      <el-timeline v-else-if="noticeList.length > 0">
        <el-timeline-item v-for="item in noticeList" :key="item.id" :timestamp="formatDate(item.sendTime)"
          type="primary">
          <p class="notice-title">
            {{ isReceiverMode ? item.senderName + ' ' + item.senderMark + ' 发来：' : '发给 ' + item.receiverName +
              ' ' + item.receiverMark + '：' }} - {{ item.status === '1' ? '已读' : '未读' }}
          </p>
          <el-popconfirm v-if="!isReceiverMode" title="确认删除这条通知吗？" @confirm="deleteNotice(item.id)"
            confirm-button-text="确认" cancel-button-text="取消">
            <template #reference>
              <el-button type="danger" text size="small" icon="Delete" style="margin-left: 400px;margin-top: -10px;" />
            </template>
          </el-popconfirm>
          <p class="notice-content" style="font-size: 16px;margin-top: -3px;">{{ item.content }} </p>
        </el-timeline-item>
      </el-timeline>
      <el-empty v-else description="暂无通知" />
    </div>
  </el-dialog>

  <!-- 写私信对话框 -->
  <el-dialog v-model="writeDialogVisible" title="✉️ 写私信" width="480px" :before-close="() => writeDialogVisible = false">
    <el-form :model="formData" label-width="90px">
      <el-form-item label="收信人编号">
        <el-input v-model="formData.receiverNum" placeholder="请输入对方编号" />
      </el-form-item>

      <el-form-item label="消息内容">
        <el-input v-model="formData.content" type="textarea" :rows="4" placeholder="输入你要发送的内容" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="writeDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="sendMessage">发送</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { BellFilled, User, SwitchButton } from '@element-plus/icons-vue'
import axios from 'axios'
import { useUserStore } from '../stores/userStore'

const router = useRouter()
const userStore = useUserStore();
const adminMode = ref(false)
const selectedNotice = ref(null)
const dialogVisible = ref(false)
const dialogVisible2 = ref(false)
const isReceiverMode = ref(true)
const noticeList = ref([])
const loading = ref(false)
const notices = ref({})
const writeDialogVisible = ref(false)
const formData = ref({ receiverNum: '', content: '' })
const user = ref({ name: '', sex: '' })

const num = sessionStorage.getItem('num')
const role = sessionStorage.getItem('role')

// 当前日期 
const currentDate = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const date = now.getDate()
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const day = weekdays[now.getDay()]
  return `${year}年${month}月${date}日 ${day}`
})

const showNoticeDetail = (notice) => {
  selectedNotice.value = notice
  dialogVisible.value = true
}

const handleClose = () => {
  dialogVisible2.value = false
};

function formatDate(time) {
  if (!time) return ''
  const dt = new Date(time)
  const Y = dt.getFullYear()
  const M = String(dt.getMonth() + 1).padStart(2, '0')
  const D = String(dt.getDate()).padStart(2, '0')
  const h = String(dt.getHours()).padStart(2, '0')
  const m = String(dt.getMinutes()).padStart(2, '0')
  const s = String(dt.getSeconds()).padStart(2, '0')
  return `${Y}-${M}-${D} ${h}:${m}:${s}`
};

onMounted(async () => {
  try {
    const res = await axios.post('/api/info', { num, role })
    if (res.data.code === 200) {
      const infoData = res.data.data
      user.value = {
        name: infoData.name,
        sex: infoData.sex
      }
      sessionStorage.setItem('grade', infoData.grade)
      sessionStorage.setItem('major', infoData.majorName)
      sessionStorage.setItem('name', infoData.name)
      if (role == 'T') {
        sessionStorage.setItem('teaNum', infoData.teaNum)
      }

    } else {
      console.error(' 获取用户信息失败：', res.data.msg)
    }

    userStore.fetchCards();
    getAn()
    fetchNotices()
  } catch (error) {
    console.error(' 请求失败：', error)
  }
})
// 打开弹窗
const openDialog = async (receiverMode = true) => {
  isReceiverMode.value = receiverMode
  dialogVisible2.value = true
  await fetchNotices()
  await markAsRead()
}

// 切换模式
const switchMode = (receiverMode) => {
  if (isReceiverMode.value !== receiverMode) {
    isReceiverMode.value = receiverMode
    fetchNotices()
  }
}
function handleKeyDown(event) {
  if (event.ctrlKey && event.key.toLowerCase() === 'y') {
    toggleAdminMode()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
// 获取通知
const fetchNotices = async () => {
  loading.value = true
  try {
    const url = isReceiverMode.value ? '/mess/r-list' : '/mess/s-list'
    const key = isReceiverMode.value ? 'receiverNum' : 'senderNum'
    const res = await axios.post(url, { [key]: num })

    if (res.data.code === 200) {
      noticeList.value = res.data.data
      // console.log(res.data.data)
    } else {
      noticeList.value = []
    }
  } catch (e) {
    console.error('获取通知失败', e)
    noticeList.value = []
  } finally {
    loading.value = false
  }
}
// 🔹仅当是接收者时才计算未读数量
const unreadCount = computed(() => {
  if (!isReceiverMode.value) return 0
  return noticeList.value.filter(n => n.status === '0').length
})

// 🔹仅当是接收者时才进行已读标记
const markAsRead = async () => {
  if (!isReceiverMode.value) return

  const unreadIds = noticeList.value
    .filter(n => n.status === '0')
    .map(n => n.id)

  if (unreadIds.length > 0) {
    // console.log('标记已读的ID：', unreadIds)
    await axios.post('/mess/read', unreadIds)
    await fetchNotices()
  }
}
const sendMessage = async () => {
  if (!formData.value.receiverNum || !formData.value.content) {
    return ElMessage.warning('请填写完整内容')
  }

  try {
    const res = await axios.post('/mess/add', {
      senderNum: num,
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

const deleteNotice = async (id) => {
  try {
    await axios.delete('/mess/delete', { data: { id } });
    noticeList.value = noticeList.value.filter(item => item.id !== id);
    ElMessage.success('删除成功');
  } catch (err) {
    console.error(err);
    ElMessage.error('删除失败');
  }
};

async function getAn() {
  const res = await axios.post('/admin/g-all')
  if (res.data.code == 200) {
    // console.log(res.data.data)
    notices.value = res.data.data
  }
}

const visibleCards = computed(() => {
  return userStore.visibleCards;
});

const avatarMap = {
  'A': 'https://chao--c.oss-cn-beijing.aliyuncs.com/avatar/%E7%AE%A1%E7%90%86.png',
  'S-M': 'https://chao--c.oss-cn-beijing.aliyuncs.com/avatar/%E5%AD%A6%E7%94%9F%E7%94%B7.png',
  'S-F': 'https://chao--c.oss-cn-beijing.aliyuncs.com/avatar/%E5%A5%B3%E5%AD%A6%E7%94%9F.png',
  'T-M': 'https://chao--c.oss-cn-beijing.aliyuncs.com/avatar/%E6%95%99%E5%B8%88%E7%94%B7.png',
  'T-F': 'https://chao--c.oss-cn-beijing.aliyuncs.com/avatar/%E5%A5%B3%E8%80%81%E5%B8%88.png'
};

/**
  计算头像地址
 */
const avatarUrl = computed(() => {
  if (role === 'A') {
    return avatarMap['A'];
  } else {
    const key = `${role}-${user.value.sex}`;
    return avatarMap[key] ?? 'https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png';
  }
})

watch(avatarUrl, val => sessionStorage.setItem('avatar', val), { immediate: true })

function goToProfile() {
  router.push('/profile')
};

// 切换管理员模式
function toggleAdminMode() {
  adminMode.value = true
  // 添加渐变过渡效果
  document.body.classList.add('admin-transition')
  setTimeout(() => {
    router.push('/admin/dashboard')
    // router.push('/demo')
    setTimeout(() => {
      document.body.classList.remove('admin-transition')
    }, 1200)
  }, 500)
}
// 退出登录 
function handleLogout() {
  sessionStorage.clear();
  router.push('/login')
}
</script>

<style scoped lang="scss">
.home-container {
  height: 100vh;
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  position: relative;
  overflow-x: hidden;
  // overflow-y: hidden;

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

    .logo {
      font-size: 20px;
      font-weight: bold;
      color: white;
      letter-spacing: 1px;
    }

    .user-info {
      .el-dropdown-link {
        cursor: pointer;
        display: flex;
        align-items: center;

        .avatar {
          background-color: rgba(255, 255, 255, 0.3);
          transition: transform 0.3s;

          &:hover {
            transform: scale(1.1);
          }
        }
      }
    }
  }

  .main-content {
    position: relative;
    z-index: 2;
    padding: 30px;
    color: #333;

    .welcome-title {
      font-size: 28px;
      font-weight: 600;
      color: white;
      margin-top: 10px;
      margin-bottom: 8px;
    }

    .welcome-subtitle {
      font-size: 16px;
      color: rgba(255, 255, 255, 0.85);
      margin-bottom: 30px;
    }

    .dashboard-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 30px;

      .dashboard-card {
        border-radius: 10px;
        border: none;
        background: rgba(255, 255, 255, 0.95);
        transition: transform 0.3s, box-shadow 0.3s;

        &:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
        }

        .card-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 15px;
        }

        h3 {
          font-size: 18px;
          margin-bottom: 10px;
        }

        .card-desc {
          color: #666;
          font-size: 14px;
          min-height: 42px;
          margin-bottom: 15px;
        }
      }
    }

    .notification-card {
      border-radius: 10px;
      border: none;
      background: rgba(255, 255, 255, 0.95);

      .card-header {
        display: flex;
        align-items: center;
        font-size: 18px;
        font-weight: 600;

        .el-icon {
          margin-right: 10px;
          color: #3498db;
        }
      }

      :deep(.el-timeline) {
        padding: 0 20px;

        .el-timeline-item__timestamp {
          color: #666;
          font-size: 13px;
          margin-bottom: 5px;
        }

        p {
          margin-top: 8px;
          font-size: 14px;
        }
      }
    }
  }
}

.admin-toggle {
  position: fixed;
  top: 50%;
  right: 20px;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.9);
  border-radius: 30px;
  padding: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  cursor: pointer;
  z-index: 1000;
  transition: all 0.3s ease;
  backdrop-filter: blur(5px);

  &:hover {
    transform: translateY(-50%) scale(1.05);
    box-shadow: 0 6px 25px rgba(0, 0, 0, 0.2);
    background: rgba(255, 255, 255, 0.95);
  }

  .toggle-icon {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
  }

  .toggle-text {
    margin-left: 12px;
    padding-right: 8px;
    font-weight: 600;
    color: #2c3e50;
    white-space: nowrap;
  }
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}
</style>

<style>
/* 全局渐变过渡效果 */
.admin-transition {
  position: relative;
  overflow: hidden;
}

.admin-transition::before {
  content: '';
  position: fixed;
  top: 50%;
  right: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  transform: translateY(-50%);
  animation: adminTransition 1.5s ease-out forwards;
  z-index: 9999;
}

@keyframes adminTransition {
  0% {
    transform: scale(1) translateY(-50%);
    opacity: 1;
    border-radius: 50%;
  }

  50% {
    opacity: 0.9;
    border-radius: 40%;
  }

  100% {
    transform: scale(100) translateY(-50%);
    opacity: 0;
    border-radius: 0;
  }
}

.personal-float {
  position: fixed;
  top: 80px;
  right: 35px;
  background: linear-gradient(135deg, #3498db, #2980b9);
  border-radius: 50%;
  padding: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  z-index: 999;
  transition: transform 0.3s;

  &:hover {
    transform: scale(1.1);
  }
}

.custom-notice-dialog {
  border-radius: 12px;
  padding: 0;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 8px;
  border-bottom: 1px solid #eee;
}

.dialog-title {
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

.dialog-switch {
  display: flex;
  gap: 8px;
}

.dialog-body {
  margin-top: 16px;
  max-height: 400px;
  overflow-y: auto;
}


.custom-notice-dialog .dialog-title {
  font-size: 18px;
  font-weight: 600;
}

.notice-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.notice-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.notice-text {
  max-width: 85%;
}

.notice-title {
  font-weight: 600;
  margin-bottom: 4px;
}

.notice-content {
  color: #555;
  font-size: 14px;
}

.bell-wrapper {
  position: relative;
  display: inline-block;
}

.red-dot {
  position: absolute;
  top: 1px;
  right: -5px;
  width: 8px;
  height: 8px;
  background-color: red;
  border-radius: 50%;
  z-index: 10;
}
.suggestion {
  font-size: 16px; /* 适中的字体大小 */
  font-weight: 500; /* 适中的字重 */
  color: #fff; /* 文字颜色 */
  margin-left: 20px;
  padding: 8px 20px; /* 内边距，给文字留足空间 */
  background: linear-gradient(135deg, #f79c42, #f4d03f); /* 柔和渐变背景 */
  border-radius: 20px; /* 圆角效果 */
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2); /* 精致的阴影效果 */
  text-align: center; /* 文字居中 */
  display: inline-block; /* 使其变成块级元素 */
  opacity: 0; /* 初始透明度 */
  animation: fadeIn 1s forwards, pulse 3s ease-in-out infinite; /* 淡入和呼吸动画 */
}

/* 淡入效果 */
@keyframes fadeIn {
  to {
    opacity: 1;
  }
}

/* 呼吸效果 */
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}



</style>