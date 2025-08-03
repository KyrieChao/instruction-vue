<!-- src/views/layout/AdminLayout.vue  -->
<template>
    <div class="quantum-layout">
        <!-- 智能导航系统 -->
        <header class="sticky-header">
            <div class="brand-area">
                <h1 class="neon-title">教务管理系统</h1>
            </div>
        </header>

        <!-- 自适应空间路由器 -->
        <div class="space-router-container">
            <!-- 动态路由视图 -->
            <router-view v-if="!showDashboardCards" />

            <!-- 卡片式仪表盘 -->
            <div v-if="showDashboardCards" class="quantum-dashboard">
                <h2 class="dashboard-title">核心管理面板</h2>
                <p class="dashboard-subtitle">选择模块快速进入管理系统</p>

                <!-- 正方形卡片网格 -->
                <div class="card-grid">
                    <el-card v-for="(card, index) in featureCards" :key="index" shadow="hover"
                        class="square-card quantum-hover" @click="$router.push(card.path)">
                        <div class="card-icon" :style="{ background: card.gradient }">
                            <el-icon :size="32" color="white">
                                <component :is="card.icon" />
                            </el-icon>
                        </div>
                        <h3>{{ card.title }}</h3>
                        <p class="card-desc">{{ card.description }}</p>
                        <el-statistic :title="card.statTitle" :value="card.statValue" class="card-stat" />
                    </el-card>
                </div>

                <!-- 快捷操作面板 -->
                <el-card class="quick-action-panel">
                    <template #header>
                        <div class="panel-header">
                            <el-icon>
                                <MagicStick />
                            </el-icon>
                            <span>快捷操作</span>
                        </div>
                    </template>
                    <div class="action-buttons">
                        <el-button v-for="(action, index) in quickActions" :key="index" :type="action.type"
                            :icon="action.icon" @click="action.handler">
                            {{ action.label }}
                        </el-button>
                    </div>

                </el-card>
            </div>
            <!-- 对话框 -->
            <el-dialog v-model="dialogVisible" title="批量新建用户" width="50%" :before-close="handleClose">
                <el-form ref="registerForm" :model="register" label-width="120px">
                    <el-form-item label="用户角色" prop="role">
                        <el-select v-model="register.role" placeholder="请选择用户角色">
                            <el-option label="教师" value="T" />
                            <el-option label="学生" value="S" />
                        </el-select>
                    </el-form-item>
                    <el-form-item v-if="register.role === 'T'" label="部门名称" prop="deptName">
                        <el-select v-model="register.deptName" placeholder="请输入部门名称">
                            <el-option v-for="dept in deptOptions" :key="dept.deptCode" :label="dept.deptName"
                                :value="dept.deptName" />
                        </el-select>
                    </el-form-item>
                    <el-form-item v-if="register.role === 'S'" label="专业名称" prop="major">
                        <el-select v-model="register.deptCode" placeholder="请输入部门名称">
                            <el-option v-for="dept in deptOptions" :key="dept.deptCode" :label="dept.deptName"
                                :value="dept.deptCode" />
                        </el-select>
                    </el-form-item>
                    <el-form-item v-if="register.role === 'S'" label="专业名称" prop="major">
                        <el-select v-model="register.major" placeholder="选择专业">
                            <el-option v-for="major in majorOptions" :key="major.code" :label="major.name"
                                :value="major.name" />
                        </el-select>
                    </el-form-item>
                    <el-form-item label="用户数量" prop="count">
                        <el-input-number v-model="register.count" :min="1" :max="100000" />
                    </el-form-item>
                    <el-form-item label="用户年级" prop="year">
                        <el-input-number v-model="register.year" :min="1999" :max="100000" />
                    </el-form-item>
                    <el-form-item label="用户密码" prop="password">
                        <el-input v-model="register.password" placeholder="请输入密码" />
                    </el-form-item>
                    <el-form-item label="随机密码" prop="pas">
                        <el-input v-model="register.pas" placeholder="随机密码" readonly class="random-password-input">
                            <template #append>
                                <el-button type="text" @click="copyPassword">复制</el-button>
                            </template>
                        </el-input>
                    </el-form-item>
                    <el-form-item label="随机密码位数" prop="length">
                        <el-input-number v-model="register.length" :min="1" :max="100000" />
                        <el-button type="primary" @click="fetchPasswordFromBackend" style="margin-left: 10px;">
                            显示密码
                        </el-button>
                        <el-button type="default" @click="useGeneratedPassword" :disabled="!register.pas">
                            使用此密码
                        </el-button>
                    </el-form-item>
                </el-form>
                <template #footer>
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="submitBatchRegister">确定</el-button>
                </template>
            </el-dialog>

        </div>
    </div>

    <div class="quantum-float">
        <!-- 悬浮触发器 -->
        <el-button class="float-trigger" type="primary" :icon="More" circle @click="showFunctionPanel = true" />

        <!-- 功能面板 -->
        <el-dialog v-model="showFunctionPanel" title="快捷功能中心" width="600px" custom-class="function-panel"
            :show-close="false">
            <div class="function-grid">
                <div v-for="(item, index) in floatFunctions" :key="index" class="function-item quantum-hover"
                    @click="handleClick(item.path)">
                    <div class="function-icon" :style="{ background: item.gradient }">
                        <el-icon :size="32" color="white">
                            <component :is="item.icon" />
                        </el-icon>
                    </div>
                    <span class="function-label">{{ item.title }}</span>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onUnmounted,watch } from 'vue'
import { useRoute } from 'vue-router'
import {
    UserFilled, Notebook, Tickets, More,
    User, Document, MagicStick, Avatar, Setting
} from '@element-plus/icons-vue'

import { ElMessage } from 'element-plus';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { usedept } from '@/stores/departments'
import { useClass } from '@/stores/classes'
const dept = usedept()
const deptOptions = ref([]);
const majorOptions = ref([])
const classes = useClass()
const showFunctionPanel = ref(false);
const showPassword = ref(false);
const router = useRouter();
const dialogVisible = ref(false);
const po = ref('')
const register = reactive({
    role: '',
    deptName: '',
    major: '',
    count: 1,
    password: '',
    pas: '',
    length: 10,
    year: 2025,
    deptCode:'',
    major:''
});
// 快捷操作 
const quickActions = [
    {
        label: '批量新建用户',
        icon: User,
        type: 'primary',
        handler: () => {
            // console.log('新建用户');
            dialogVisible.value = true; // 显示对话框
        }

    },
    {
        label: '批量导入',
        icon: Document,
        type: 'success',
        handler: () => console.log(' 批量导入')
    },
    {
        label: '数据备份',
        icon: 'Setting',
        type: 'warning',
        handler: () => console.log(' 数据备份')
    },
    {
        label: '系统诊断',
        icon: MagicStick,
        type: 'danger',
        handler: () => console.log(' 系统诊断')
    }
]

const route = useRoute()
const featureCards = ref([
    {
        icon: UserFilled,
        title: '学生管理',
        description: '管理学生档案、学籍信息及班级分配',
        gradient: 'linear-gradient(135deg, #2af598 0%, #009efd 100%)',
        path: '/admin/students',
        statTitle: '学生信息',
        statValue: 2345
    },
    {
        icon: Avatar,
        title: '教师管理',
        description: '管理教师信息、授课安排与教学资质',
        gradient: 'linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)',
        path: '/admin/teachers',
        statTitle: '教师信息',
        statValue: 1243
    },
    {
        icon: Notebook,
        title: '课程管理',
        description: '维护课程信息、排课计划及教学资源',
        gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)',
        path: '/admin/courses',
        statTitle: '活跃课程',
        statValue: 56
    },
    {
        icon: Tickets,
        title: '公告中心',
        description: '通知教师学生、考试安排及别类的通知',
        gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        path: '/admin/announcement',
        statTitle: '待处理',
        statValue: 23
    }
])

async function getMajor(deptCode) {
  const res = await classes.major({deptCode})
  if (res.code == 200) {
    // console.log(res.data)
    majorOptions.value = res.data;
  }
}
const updateMajors = () => {
  register.major = ''
}
// const filteredCards = computed(() => {
//     if (role.value === 'A') {
//         return featureCards.value.slice(1); // 跳过第一个卡片
//     }
//     return featureCards.value; // 其他角色显示所有卡片
// });    
watch(() => register.deptCode, async (newDeptCode) => {
  po.value = newDeptCode;
  await getMajor(po.value);
  // console.log('学院选择变化:', newDeptCode,po);
});
const useGeneratedPassword = () => {
    if (!register.pas) return ElMessage.warning('请先生成随机密码')
    register.password = register.pas
    ElMessage.success('已使用随机密码')
}
const floatFunctions = ref([
    {
        icon: Document, // 使用 Document 图标
        title: '账户管理 ',
        description: '用于注册管理员和用户忘记密码',
        gradient: 'linear-gradient(135deg, #2196f3 0%, #64b5f6 100%)',
        path: '/admin/re-pas'
    },
    {
        icon: Document, // 使用 Document 图标
        title: '部门管理',
        description: '管理各部门信息及人员分配',
        gradient: 'linear-gradient(135deg, #f44336 0%, #e57373 100%)',
        path: '/admin/departments'
    },
    {
        icon: Notebook, // 使用 Notebook 图标
        title: '专业管理',
        description: '管理各专业课程及学生分配',
        gradient: 'linear-gradient(135deg, #4CAF50 0%, #81C784 100%)',
        path: '/admin/majors', // 假设专业管理的路由是 /admin/majors
        statValue: 30
    },
    {
        icon: UserFilled, // 使用 User 图标
        title: '班级管理',
        description: '管理班级信息及学生分配',
        gradient: 'linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)',
        path: '/admin/classes', // 假设班级管理的路由是 /admin/classes
    },
    {
        icon: Setting,
        title: '控制面板',
        description: '管理班级信息及学生分配',
        gradient: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
        path: '/admin/control', // 假设班级管理的路由是 /admin/classes
    },
    {
        icon: More, // 使用 More 图标
        title: '更多功能',
        description: '管理班级信息及学生分配',
        gradient: 'linear-gradient(135deg, #4dd0e1 0%, #2c7df4 100%)',
        path: '/admin/ordres',
    }
])

async function getDeptOptions() {
    const res = await dept.Department()
    if (res.code == 200) {
        deptOptions.value = res.data;
    }
}
function handleClick(path) {
    router.push(path);
    showFunctionPanel.value = false;
}
// 是否显示卡片视图
const showDashboardCards = computed(() => {
    return route.path === '/admin' || route.path === '/admin/dashboard'
})

// 关闭对话框
function handleClose() {
    dialogVisible.value = false;
}
async function fetchPasswordFromBackend() {
    try {
        const res = await axios.post('/admin/pas', { length: register.length })
        if (res.data.code === 200) {
            register.pas = res.data.data;
            showPassword.value = true;
        } else {
            ElMessage.error(res.data || '获取密码失败');
        }
    } catch (error) {
        ElMessage.error('获取密码失败，请重试');
    }
}
const handleKeyDown = (event) => {
    if (event.ctrlKey && event.key === 'y') {
        event.preventDefault(); // 防止浏览器默认的打开新标签行为
        showFunctionPanel.value = true; // 显示功能面板
    }
};
onMounted(() => {
    window.addEventListener('keydown', handleKeyDown);
    getDeptOptions()
    getMajor()
    updateMajors()
});

// 在组件卸载时移除事件监听
onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown);
});
// 复制密码到剪贴板
function copyPassword() {
    navigator.clipboard.writeText(register.pas).then(() => {
        ElMessage.success('密码已复制到剪贴板');
    }).catch(() => {
        ElMessage.error('复制失败，请手动复制');
    });
}
// 提交批量注册
async function submitBatchRegister() {
    // console.log("Submitting batch register with data: ", {
    //     count: register.count,
    //     role: register.role,
    //     major: register.major,
    //     deptName: register.deptName,
    //     password: register.password,
    //     year: register.year
    // })
    try {
        const res = await axios.post('/admin/batch-register', {
            count: parseInt(register.count),
            role: register.role,
            major: register.major,
            deptName: register.deptName,
            password: register.password,
            year: register.year
        })
        if (res.data.code === 200) {
            ElMessage.success(res.data.data);
            dialogVisible.value = false;
            register.role = ''
            register.major = ''
            register.deptName = ''
            register.password = ''
            register.pas = '',
                register.count = 1,
                register.year = 2025
        } else {
            ElMessage.error(res.data.msg || '批量注册失败');
        }
    } catch (error) {
        ElMessage.error('批量注册失败，请重试');
    }
}
</script>

<style scoped lang="scss">
.quantum-float {
    .float-trigger {
        position: fixed;
        right: 40px;
        bottom: 40px;
        width: 56px;
        height: 56px;
        box-shadow: 0 8px 24px rgba(106, 17, 203, 0.3);
        transition: all 0.3s ease;
        z-index: 2000;

        &:hover {
            transform: scale(1.1) rotate(180deg);
            box-shadow: 0 12px 32px rgba(106, 17, 203, 0.5);
        }
    }

    .function-panel {
        border-radius: 16px;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(12px);

        .el-dialog__header {
            background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);

            .el-dialog__title {
                color: white;
                font-size: 1.3rem;
            }
        }
    }

    .function-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 2rem;
        padding: 1.5rem;
    }

    .function-item {
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        transition: transform 0.3s ease;

        &:hover {
            transform: translateY(-5px);
        }
    }

    .function-icon {
        width: 60px;
        height: 60px;
        border-radius: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 12px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .function-label {
        font-size: 0.95rem;
        color: #2c3e50;
        font-weight: 500;
        text-align: center;
    }
}

@media (max-width: 768px) {
    .function-grid {
        grid-template-columns: repeat(2, 1fr) !important;
    }

    .float-trigger {
        right: 20px;
        bottom: 20px;
    }
}

.action-buttons {
    display: flex;
    gap: 10px;
}

.quantum-layout {
    --header-height: 64px;
    --quantum-z: 100;
    display: grid;
    grid-template-rows: var(--header-height) 1fr;
    min-height: 100vh;
    background: linear-gradient(135deg, #2c3e50 0%, #1a1a2e 100%);
}

.sticky-header {
    position: sticky;
    top: 0;
    z-index: var(--quantum-z);
    backdrop-filter: blur(12px);
    background: rgba(255, 255, 255, 0.88);
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
    display: grid;
    grid-template-columns: 240px 1fr;
    align-items: center;
    padding: 0 2rem;

    .hologram-logo {
        font-size: 2.2rem;
        color: #6a11cb;
        filter: drop-shadow(0 0 8px rgba(106, 17, 203, 0.4));
    }


    .neon-title {
        font-family: 'QuantumFont', sans-serif;
        color: #2575fc;
        text-shadow: 0 0 10px rgba(37, 117, 252, 0.3);
        margin-top: 15px;
    }

    .ai-nav {
        display: flex;
        justify-content: flex-end;
        gap: 1.5rem;

        .nav-link {
            padding: 8px 16px;
            border-radius: 8px;
            color: #2c3e50;
            font-weight: 500;
            transition: all 0.3s ease;

            &:hover {
                background: rgba(106, 17, 203, 0.1);
            }

            &.quantum-active {
                background: linear-gradient(135deg, rgba(106, 17, 203, 0.2) 0%, rgba(37, 117, 252, 0.2) 100%);
                color: #6a11cb;
                font-weight: 600;
            }
        }
    }
}

.space-router-container {
    position: relative;
    overflow-y: auto;
    padding: 2rem;
    height: calc(100vh - var(--header-height)*2);
    // overflow-y: hidden;

}

.quantum-dashboard {
    max-width: 1400px;
    margin: 0 auto;

    .dashboard-title {
        font-size: 1.8rem;
        color: white;
        margin-bottom: 0.5rem;

    }

    .dashboard-subtitle {
        color: rgba(255, 255, 255, 0.75);
        margin-bottom: 2rem;
    }

    .card-grid {
        display: grid;
        gap: 1.8rem;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    }
}

.square-card {
    cursor: pointer;
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    background: rgba(255, 255, 255, 0.95);
    border-radius: 16px;
    overflow: hidden;
    height: 0;
    padding-bottom: 100%;
    position: relative;

    &:hover {
        transform: translateY(-8px) scale(1.03);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
    }

    > :deep(.el-card__body) {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        padding: 1.8rem;
        display: flex;
        flex-direction: column;
    }

    .card-icon {
        width: 70px;
        height: 70px;
        border-radius: 18px;
        margin-bottom: 1.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    h3 {
        font-size: 1.3rem;
        font-weight: 600;
        margin-bottom: 0.8rem;
        color: #2c3e50;
    }

    .card-desc {
        color: #666;
        flex-grow: 1;
        margin-bottom: 1.25rem;
        line-height: 1.5;
        font-size: 0.95rem;
    }

    .card-stat {
        :deep(.el-statistic__content) {
            font-size: 1.5rem;
            font-weight: 700;
            color: #6a11cb;
        }

        :deep(.el-statistic__title) {
            font-size: 0.9rem;
            margin-bottom: 4px;
            color: #888;
        }
    }
}

/* 量子悬停效果 */
.quantum-hover {
    position: relative;
    overflow: hidden;

    &::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: radial-gradient(circle at center, rgba(255, 255, 255, 0.2) 0%, transparent 80%);
        opacity: 0;
        transition: opacity 0.4s ease;
        z-index: 1;
    }

    &:hover::after {
        opacity: 1;
    }
}

/* 响应式适配 */
@media (max-width: 1024px) {
    .card-grid {
        grid-template-columns: repeat(2, 1fr) !important;
    }
}

@media (max-width: 768px) {
    .sticky-header {
        grid-template-columns: 1fr;
        padding: 0 1rem;
        height: auto;
        padding: 12px 1rem;

        .brand-area {
            margin-bottom: 12px;
        }

        .ai-nav {
            justify-content: center;
        }
    }

    .card-grid {
        grid-template-columns: 1fr !important;

        .square-card {
            padding-bottom: 80%;
            /* 移动端调整为矩形 */
        }
    }
}

.quick-action-panel {
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(8px);
    border-radius: 12px;
    overflow: hidden;
    margin-top: 150px;

    .panel-header {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 1.125rem;
        font-weight: 600;
        color: #2c3e50;

        .el-icon {
            color: #6a11cb;
        }
    }

    .action-buttons {
        display: grid;
        gap: 1rem;

        /* 响应式布局 */
        grid-template-columns: 1fr;

        @media (min-width: 480px) {
            grid-template-columns: repeat(2, 1fr);
        }

        @media (min-width: 768px) {
            grid-template-columns: repeat(4, 1fr);
        }

        .el-button {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 12px;
        }
    }
}
</style>