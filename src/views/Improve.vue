<template>
    <div class="profile-container">
        <!-- 顶部导航栏 -->
        <div class="header">
            <el-button type="primary" plain @click="goBack" class="back-btn">
                <el-icon>
                    <ArrowLeft />
                </el-icon> 返回
            </el-button>
            <div class="logo">编辑个人资料</div>
            <div class="user-info">
                <el-dropdown trigger="hover">
                    <span class="el-dropdown-link">
                        <el-avatar :size="40" :src="avatarUrl" class="avatar" />
                    </span>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item @click="goToProfile">返回资料</el-dropdown-item>
                            <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </div>
        </div>

        <!-- 编辑资料卡片 -->
        <div class="profile-card-container">
            <el-card class="profile-card">
                <div class="profile-header">
                    <el-upload class="avatar-uploader" action="#" :show-file-list="false" :auto-upload="false"
                        :disabled="true">
                        <el-avatar :size="120" :src="avatarUrlPreview" class="main-avatar" />
                    </el-upload>
                    <div class="profile-info">
                        <h1 class="profile-name">{{ form.name }}</h1>
                        <p class="profile-role">{{ roleName }}</p>
                        <el-tag type="success" size="large" effect="dark">已认证</el-tag>
                    </div>
                </div>
                <el-divider />

                <!-- 动态表单 -->
                <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" label-position="top"
                    class="profile-form">
                    <!-- 基础信息 -->
                    <div class="form-section">
                        <h2 class="section-title">基本信息</h2>
                        <el-row :gutter="24">
                            <el-col :span="12">
                                <el-form-item label="姓名" prop="name">
                                    <el-input v-model="form.name" placeholder="请输入您的姓名" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="性别" prop="sex">
                                    <el-select v-model="form.sex" placeholder="请选择性别">
                                        <el-option label="男" value="M" />
                                        <el-option label="女" value="F" />
                                    </el-select>
                                </el-form-item>
                            </el-col>
                        </el-row>

                        <el-row :gutter="24">
                            <el-col :span="12">
                                <el-form-item label="邮箱" prop="email">
                                    <el-input v-model="form.email" placeholder="请输入您的邮箱" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="手机号" prop="phone">
                                    <el-input v-model="form.phone" placeholder="请输入您的手机号" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </div>

                    <!-- 教师信息 -->
                    <div v-if="role === 'T'" class="form-section">
                        <el-divider>教师信息</el-divider>
                        <el-row :gutter="24">
                            <el-col :span="12">
                                <el-form-item label="教师编号" prop="teaNum">
                                    <el-input v-model="form.teaNum" disabled placeholder="教师编号" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="部门" prop="deptName">
                                    <el-input v-model="form.deptName" disabled placeholder="部门" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </div>

                    <!-- 学生信息 -->
                    <div v-if="role === 'S'" class="form-section">
                        <el-divider>学生信息</el-divider>
                        <el-row :gutter="24">
                            <el-col :span="12">
                                <el-form-item label="学号" prop="mark">
                                    <el-input v-model="form.mark" disabled placeholder="学号" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="班级" prop="className">
                                    <el-input v-model="form.className" disabled placeholder="班级" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row :gutter="24">
                            <el-col :span="12">
                                <el-form-item label="年级" prop="grade">
                                    <el-input v-model="form.grade" disabled placeholder="年级" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="专业" prop="majorName">
                                    <el-input v-model="form.majorName" disabled placeholder="专业" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </div>

                    <!-- 管理员信息 -->
                    <div v-if="role === 'A'" class="form-section">
                        <el-divider>管理员信息</el-divider>
                        <el-row :gutter="24">
                            <el-col :span="12">
                                <el-form-item label="管理工号" prop="mark">
                                    <el-input v-model="form.mark" disabled placeholder="管理工号" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="部门" prop="className">
                                    <el-input v-model="form.deptName" disabled placeholder="部门" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </div>

                    <el-divider />

                    <div class="form-actions">
                        <el-button type="primary" @click="submitForm">保存修改</el-button>
                        <el-button @click="resetForm">重置</el-button>
                        <el-button type="info" @click="goBack">取消</el-button>
                    </div>
                </el-form>
            </el-card>
        </div>

        <!-- 装饰元素 -->
        <div class="decoration-circle circle-1"></div>
        <div class="decoration-circle circle-2"></div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import axios from 'axios'
import { ElMessage } from 'element-plus';
const router = useRouter()
import { useUserStore } from '@/stores/userStore';

// 获取 userStore
const userStore = useUserStore();

// 使用 Pinia 中的 computed 属性
const avatarUrl = sessionStorage.getItem('avatar');
// console.log(avatarUrl)
// 获取当前用户角色
const num = sessionStorage.getItem('num')
const role = sessionStorage.getItem('role')

// 头像处理 
const avatarUrlPreview = ref(avatarUrl)
const avatarFile = ref(null)

// 计算角色名称
const roleName = computed(() => {
    switch (role) {
        case 'S': return '学生'
        case 'T': return '教师'
        case 'A': return '管理员'
        default: return '未知角色'
    }
})

// 表单数据 
const form = reactive({
    name: '',
    sex: '',
    email: '',
    phone: '',
    // 教师字段 
    teaNum: '',
    deptName: '',
    title: '',
    researchArea: '',
    // 学生字段 
    mark: '',
    className: '',
    grade: '',
    majorName: '',
    // 管理员字段 
    adminNum: '',
})

// 表单验证规则
const rules = reactive({
    name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    email: [
        { required: true, message: '请输入邮箱', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱格式', trigger: ['blur', 'change'] }
    ],
    phone: [
        { required: true, message: '请输入手机号', trigger: 'blur' },
        { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
    ]
})

// 更新角色或性别时，可以调用 store 中的方法
const updateRoleAndSex = () => {
  userStore.updateSex('F');   // 更新为女性
};
// 获取用户信息
onMounted(async () => {
    try {
        const res = await axios.post('/api/info', { num, role })
        if (res.data.code === 200) {
            const userData = res.data.data
            Object.assign(form, {
                mark: userData.mark,
                name: userData.name,
                sex: userData.sex || 'M',
                email: userData.email,
                phone: userData.phone,
                grade: userData.grade,
                teaNum: userData.teaNum,
                majorName: userData.majorName,
                className: userData.className,
                deptName: userData.deptName
            })
            // console.log(form)
        }
    } catch (error) {
        console.error(' 获取用户信息失败:', error)
    }
})
// 表单提交
const formRef = ref(null)
const submitForm = async () => {
    if (!formRef.value) return
    let flag = null;
    const jude = await axios.post('/api/judge', { num: num, role: role })
    if (jude.data.code == 200) {
        flag = jude.data.data
    }
    try {
        const s = {
            num: num,
            role: role,
            name: form.name,
            sex: form.sex,
            email: form.email,
            phone: form.phone,
            deptName: form.deptName
        };
        // 提交请求 
        let res;
        // console.log(s)
        if (flag === '1') {
            res = await axios.put('/api/update', s);
        } else {
            res = await axios.post('/api/improve', s);
        }
        // console.log(s, res.data)
        if (res.data.code === 200) {
            ElMessage.success(flag === 1 ? '资料更新成功' : '资料完善成功');
            goBack();
        } else {
            ElMessage.error(`失败: ${res.data.msg}`);
        }
    } catch (error) {
        console.error(' 表单验证或提交失败:', error)
        if (!error.response) {
            ElMessage.error(' 请填写完整的表单信息')
        }
    }
}

// 表单重置
const resetForm = () => {
    if (formRef.value) {
        formRef.value.resetFields()
        avatarFile.value = null
    }
}

// 导航功能 
const goBack = () => {
    router.push('/profile')
}

const goToProfile = () => {
    router.push('/profile')
}

const handleLogout = () => {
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
        overflow-x: hidden;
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
                position: relative;

                .avatar-uploader {
                    position: relative;
                    cursor: pointer;

                    .avatar-overlay {
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        border-radius: 50%;
                        background: rgba(0, 0, 0, 0.4);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        opacity: 0;
                        transition: opacity 0.3s;

                        .el-icon {
                            color: white;
                        }
                    }

                    &:hover .avatar-overlay {
                        opacity: 1;
                    }
                }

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

            .profile-form {
                padding: 20px 40px;

                .form-section {
                    margin-bottom: 30px;

                    .section-title {
                        font-size: 18px;
                        color: #3498db;
                        margin-bottom: 20px;
                        padding-bottom: 10px;
                        border-bottom: 1px solid #eee;
                    }
                }

                .form-actions {
                    display: flex;
                    justify-content: center;
                    gap: 20px;
                    margin-top: 20px;

                    .el-button {
                        padding: 12px 30px;
                        border-radius: 8px;
                        font-weight: 500;
                        font-size: 16px;
                    }
                }
            }
        }
    }
}

/* 响应式调整 */
@media (max-width: 768px) {
    .profile-card-container {
        margin: 20px auto;

        .profile-card {
            .profile-header {
                flex-direction: column;
                text-align: center;
                padding: 30px 20px;

                .profile-info {
                    margin-left: 0;
                    margin-top: 20px;
                }
            }

            .profile-form {
                padding: 15px;

                .el-row .el-col {
                    // span: 24 !important;
                    width: 100% !important;
                }
            }
        }
    }

    .form-actions {
        flex-direction: column;
        align-items: center;

        .el-button {
            width: 100%;
            margin-bottom: 10px;
        }
    }
}
</style>