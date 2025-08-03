<template>
    <div class="dashboard-layout">
        <!-- 左侧导航栏 -->
        <div class="sidebar">
            <el-menu default-active="card" @select="(key) => activePanel = key" class="el-menu-vertical"
                style="margin-top: 55px;">
                <el-menu-item index="card">📦 卡片显示管理</el-menu-item>
                <!-- <el-menu-item index="setting">⚙️ 选课设置</el-menu-item> -->
                <el-menu-item index="status">📊 课程状态管理</el-menu-item>
                <el-menu-item index="final">🚀 正选启动</el-menu-item>
                <el-menu-item index="global">📅 全局课程设置</el-menu-item> <!-- ✅ 新增 -->
                <el-menu-item index="check">📝 选课审核管理</el-menu-item>
                <!-- <el-menu-item index="stats">📈 选课统计分析</el-menu-item> -->
                <!-- <el-menu-item index="notice">📢 公告通知管理</el-menu-item> -->
                <el-menu-item index="backup">💾 数据备份与恢复</el-menu-item>
                <!-- <el-menu-item index="log">🧾 操作日志查询</el-menu-item> -->
                <!-- <el-menu-item index="admin">🛠️ 管理员权限设置</el-menu-item> -->
                <el-menu-item index="user">👤 学生信息维护</el-menu-item>
                <!-- <el-menu-item index="batch">📥 批量导入导出</el-menu-item> -->
                <el-menu-item index="time">⏰ 时间段设置</el-menu-item>
            </el-menu>
        </div>

        <div class="main-content">
            <div v-if="activePanel === 'card'">
                <h2>📦 卡片显示管理</h2>
                <div class="management-panel">
                    <h3>卡片显示管理</h3>
                    <div v-for="(card, index) in allCards" :key="index" class="card-control">
                        <span>{{ card.title }}</span>
                        <el-switch v-model="card.visible" active-color="#13ce66" inactive-color="#ff4949"
                            @change="handleVisibilityChange(card)" />
                    </div>
                </div>
            </div>

            <!-- <div v-if="activePanel === 'setting'">
                <h2>⚙️ 选课设置</h2>
                <div class="setting-panel">
                    <h3>选课设置</h3>
                    <div class="setting-item">
                        <span>启用春季学期（关闭为秋季）</span>
                        <el-switch v-model="semesterSwitch" active-color="#13ce66" inactive-color="#ff4949" />
                    </div>
                </div>
            </div> -->

            <div v-if="activePanel === 'status'">
                <h2>📊 课程状态管理</h2>
                <div class="setting-panel">
                    <h3>课程状态管理</h3>
                    <div class="setting-row">
                        <el-input v-model="courseName" placeholder="请输入课程名" style="width: 270px; margin-right: 12px;" />
                        <el-button @click="handStatus" style="margin-right: 12px;">获取状态</el-button>
                        <el-switch v-model="statusSwitch" active-color="#13ce66" inactive-color="#ff4949"
                            @change="changeStatus" style="margin-right: 12px;" />
                        <el-button type="primary" @click="resetStatus">重置</el-button>
                    </div>
                </div>
            </div>

            <div v-if="activePanel === 'final'">
                <h2>🚀 正选启动</h2>
                <div class="setting-panel">
                    <h3>正选启动</h3>
                    <el-button type="primary" @click="handUD">预选结束、正选开始</el-button>
                </div>
            </div>

            <div v-if="['check', 'backup', 'user', 'time'].includes(activePanel)" style=" padding: 40px 20px;">
                <h2>🛠️ 更多设置</h2>
                <div class="setting-panel">
                    <h3 style="font-size: 20px; margin-bottom: 10px;">🧾</h3>
                    <el-empty description="暂无课程描述" :image-size="100" />
                </div>
            </div>

            <div v-if="activePanel === 'global'">
                <h2>📅 全局课程设置</h2>
                <div class="setting-panel">
                    <h3>全局课程状态控制</h3>

                    <!-- 设置当前课程状态 -->
                    <div class="setting-row">
                        <div class="setting-item">
                            <span>启用春季学期（关闭为秋季）</span>
                            <el-switch v-model="semesterSwitch" active-color="#13ce66" inactive-color="#ff4949" />
                        </div>
                        <span style="margin-left: 20px;">课程状态：</span>
                        <!-- <el-switch v-model="globalStatusSwitch" active-text="开启" inactive-text="关闭" active-color="#13ce66" inactive-color="#ff4949" @change="submitGlobalStatus" /> -->
                        <el-button type="success" @click="submitGlobalStatus('open')">
                            开启
                        </el-button>
                        <el-button type="danger" @click="submitGlobalStatus('off')">
                            关闭
                        </el-button>
                    </div>

                    <!-- 批量关闭某日之前课程 -->
                    <div class="setting-row">
                        <el-date-picker v-model="selectedDate" type="date" placeholder="选择截止日期"
                            style="margin-right: 12px;" />
                        <el-button type="danger" @click="submitOffBeforeDate">课程状态设为 off（分季度）</el-button>
                        <el-button type="primary" @click="submitOffBeforeDate2">课程状态设为 open（分季度）</el-button>
                    </div>
                </div>
            </div>
        </div>

    </div>
</template>

<script setup>
import { onMounted, computed, ref } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { ElMessage } from 'element-plus'
import axios from 'axios'


const userStore = useUserStore()
const courseName = ref(''); // 用于绑定输入框的课程名
const activePanel = ref('card')
// 所有卡片 
const allCards = computed(() => userStore.cards)
const globalStatusSwitch = ref(false)
const selectedDate = ref(null)
// 学期切换状态
const semesterSwitch = computed({
    get: () => userStore.semester === 'Spring',
    set: (val) => {
        const semester = val ? 'Spring' : 'Autumn'
        userStore.setSemester(semester)
        // console.log(` 学期设置为：${semester}`)
    }
})

const statusSwitch = computed({
    get: () => userStore.courseStatus === 'open',
    set: (val) => {
        const s = val ? 'open' : 'off'
        // console.log('设置为：', s, courseName.value)
        userStore.setStatus(courseName.value, s); // 当状态切换时，更新后端状态
    }
})

// 卡片可见性变化处理 
const handleVisibilityChange = (card) => {
    userStore.setCardVisibleByTitle(card.title, card.visible)
    // console.log(`${card.title}  状态更新为：${card.visible ? '显示' : '隐藏'}`)
}

const handStatus = async () => {
    if (courseName.value) {
        await userStore.status(courseName.value); // 使用 await 确保状态更新完成后再执行后续操作
    } else {
        console.error('请输入课程名');
    }
}
const handUD = async () => {
    await userStore.UD();
    ElMessage.success(userStore.ud)
    // console.log(userStore.ud)
}
const resetStatus = async () => {
    if (!courseName.value) {
        ElMessage.warning('课程名为空，无法重置状态');
        return;
    }
    courseName.value = ''
    await userStore.status(courseName.value); // 从后端重新获取课程状态
}

const changeStatus = async (value) => {
    const status = value ? 'open' : 'off';
    await userStore.setStatus(courseName.value, status); // 更新课程状态
}

const semesterSwitch1 = computed({
    get: () => userStore.semester === 'Spring',
    set: (val) => {
        const semester = val ? 'Spring' : 'Autumn'
        userStore.setSemester(semester)
    }
})

const statusSwitch1 = computed({
    get: () => userStore.courseStatus === 'open',
    set: (val) => {
        const s = val ? 'open' : 'off'
        userStore.setStatus(courseName.value, s)
    }
})

const submitGlobalStatus = async (status) => {
    const semester = semesterSwitch.value ? 'Spring' : 'Autumn'
    // const status = globalStatusSwitch.value ? 'open' : 'off'
    // console.log(semester, status)
    const res = await axios.post('/admin/set-co-status', { semester: semester, status: status })
    // console.log(res.data.data)
    if (res.data.code === 200) {
        ElMessage.success('全局状态设置成功')
    } else {
        ElMessage.error(res.data.msg || '设置失败')
    }
}

const submitOffBeforeDate = async () => {
    const status = 'off'
    const time = selectedDate.value ? new Date(selectedDate.value).toISOString().split('T')[0] : ''
    const semester = semesterSwitch.value ? 'Spring' : 'Autumn'
    if (!time) {
        ElMessage.warning('请选择有效日期')
        return
    }
    try {
        const res = await axios.post('/admin/set-co-time', {status: status, time: time, semester: semester})
        if (res.data.code === 200) {
            ElMessage.success('状态批量更新成功')
        } else {
            ElMessage.error(res.data.msg || '操作失败')
        }
    } catch (err) {
        ElMessage.error('请求失败')
    }
}

const submitOffBeforeDate2 = async () => {
    const status = 'open'
    const time = selectedDate.value ? new Date(selectedDate.value).toISOString().split('T')[0] : ''
    const semester = semesterSwitch.value ? 'Spring' : 'Autumn'
    if (!time) {
        ElMessage.warning('请选择有效日期')
        return
    }
    try {
        const res = await axios.post('/admin/set-co-time', {status: status, time: time, semester: semester})
        if (res.data.code === 200) {
            ElMessage.success('状态批量更新成功')
        } else {
            ElMessage.error(res.data.msg || '操作失败')
        }
    } catch (err) {
        ElMessage.error('请求失败')
    }
}
// 挂载时初始化数据
onMounted(() => {
    userStore.fetchCards()
    userStore.fetchSem()
})
</script>

<style scoped>
.dashboard-container {
    max-width: 900px;
    margin: auto;
    padding: 20px;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.management-panel,
.setting-panel {
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
    padding: 24px;
    border-left: 5px solid #409EFF;
}

h2 {
    margin-top: 0;
    font-size: 1.4em;
    color: #fff;
    padding-bottom: 12px;
    border-bottom: 1px solid #eee;
}

h3 {
    margin-top: 0;
    font-size: 1.4em;
    color: #333;
    padding-bottom: 12px;
    border-bottom: 1px solid #eee;
}

.card-control,
.setting-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #f5f5f5;
}

.card-control:last-child,
.setting-item:last-child {
    border-bottom: none;
}

.setting-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 16px;
}

.dashboard-layout {
    display: flex;
    height: 86vh;
}

.sidebar {
    width: 220px;
    background-color: #f5f7fa;
    border-right: 1px solid #dcdfe6;
    height: 610px;
    border-radius: 55px;
}

.main-content {
    flex: 1;
    padding: 20px;
}
</style>
