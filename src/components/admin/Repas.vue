<template>
    <div class="container">
        <!-- 修改用户密码 -->
        <el-card class="box-card">
            <template #header>
                <div class="card-header">修改用户密码</div>
            </template>
            <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" @submit.prevent="submit">
                <el-form-item label="目标账号" prop="mark">
                    <el-input v-model.trim="form.mark" placeholder="请输入账号（mark）" autocomplete="off" />
                </el-form-item>

                <el-form-item label="新密码" prop="newPwd">
                    <el-input v-model="form.newPwd" type="password" placeholder="请输入新密码" show-password
                        autocomplete="new-password" />
                </el-form-item>

                <el-form-item label="随机密码" readonly style="height: 40px; font-family: monospace; letter-spacing: 1px;">
                    <el-input v-model="form.randomPwd" placeholder="随机密码" readonly>
                        <template #append>
                            <el-button type="text" @click="copyPassword" :disabled="!form.randomPwd">复制</el-button>
                        </template>
                    </el-input>
                </el-form-item>

                <el-form-item label="密码位数" class="password-length-row">
                    <el-input-number v-model="form.length" :min="1" :max="100000" style="width: 120px;" />
                    <el-button type="primary" @click="fetchPasswordFromBackend" style="margin-left: 12px;">
                        生成密码
                    </el-button>
                    <el-button type="default" @click="useGeneratedPassword" :disabled="!form.randomPwd"
                        style="margin-left: 8px;">
                        使用此密码
                    </el-button>
                </el-form-item>

                <el-form-item class="form-footer">
                    <el-button type="primary" @click="submit" :loading="loadingSubmit">
                        确认修改
                    </el-button>
                    <el-button @click="resetForm">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- 注册新用户 -->
        <el-card class="box-card">
            <template #header>
                <div class="card-header">注册新用户</div>
            </template>
            <el-form :model="registerForm" :rules="registerRules" ref="registerRef" label-width="100px"
                @submit.prevent="registerUser">
                <el-form-item label="账号" prop="mark">
                    <el-input v-model.trim="registerForm.mark" placeholder="请输入账号" autocomplete="off" />
                </el-form-item>

                <el-form-item label="密码" prop="password">
                    <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" show-password
                        autocomplete="new-password" />
                </el-form-item>

                <el-form-item label="部门" prop="deptCode">
                    <el-input v-model="registerForm.deptCode" type="text" placeholder="请输入部门" />
                </el-form-item>

                <el-form-item label="角色" prop="role">
                    <el-select v-model="registerForm.role" placeholder="请选择角色" clearable>
                        <el-option label="学生" value="S" />
                        <el-option label="教师" value="T" />
                        <el-option label="管理员" value="A" />
                    </el-select>
                </el-form-item>
                
                <el-form-item class="form-footer">
                    <el-button type="primary" @click="registerUser" :loading="loadingRegister">注册</el-button>
                    <el-button @click="resetRegister">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const num = sessionStorage.getItem('num')

// 状态管理
const loadingSubmit = ref(false)
const loadingRegister = ref(false)

// 修改密码
const formRef = ref(null)
const form = ref({ mark: '', newPwd: '', randomPwd: '', length: 12 })

// 注册功能
const registerRef = ref(null)
const registerForm = ref({ mark: '', password: '', role: '' ,deptCode:''})

const registerRules = {
    mark: [{ required: true, message: '请输入账号', trigger: 'blur' }],
    password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
    role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}
const rules = {
    mark: [{ required: true, message: '请输入目标用户账号', trigger: 'blur' }],
    newPwd: [{ required: true, message: '请输入新密码', trigger: 'blur' }]
}

const submit = () => {
    formRef.value.validate(async valid => {
        if (!valid) return
        loadingSubmit.value = true
        try {
            const res = await axios.post('/admin/setPas', {
                num,
                mark: form.value.mark,
                newPwd: form.value.newPwd
            })
            if (res.data.code === 200) {
                ElMessage.success(res.data.data || '修改成功')
                resetForm()
            } else {
                ElMessage.error(res.data.msg || '修改失败')
            }
        } catch {
            ElMessage.error('请求失败')
        } finally {
            loadingSubmit.value = false
        }
    })
}

const resetForm = () => {
    formRef.value.resetFields()
    form.value.randomPwd = ''
    form.value.length = 12
}

const copyPassword = () => {
    if (!form.value.randomPwd) return ElMessage.warning('请先生成密码')
    navigator.clipboard.writeText(form.value.randomPwd)
        .then(() => ElMessage.success('密码已复制'))
        .catch(() => ElMessage.error('复制失败'))
}

const fetchPasswordFromBackend = async () => {
    try {
        const res = await axios.post('/admin/pas', { length: form.value.length })
        if (res.data.code === 200) {
            form.value.randomPwd = res.data.data
            // ElMessage.success('已生成随机密码')
        } else {
            ElMessage.error(res.data.msg || '获取密码失败')
        }
    } catch {
        ElMessage.error('获取失败，请重试')
    }
}

const useGeneratedPassword = () => {
    if (!form.value.randomPwd) return ElMessage.warning('请先生成随机密码')
    form.value.newPwd = form.value.randomPwd
    ElMessage.success('已使用随机密码')
}

const registerUser = () => {
    registerRef.value.validate(async valid => {
        if (!valid) return
        loadingRegister.value = true
        try {
            // console.log(registerForm.value)
            const res = await axios.post('/api/register', registerForm.value)
            if (res.data.code === 200) {
                ElMessage.success(res.data.data || '注册成功')
                resetRegister()
            } else {
                ElMessage.error(res.data.data || '注册失败')
            }
        } catch {
            ElMessage.error('请求失败')
        } finally {
            loadingRegister.value = false
        }
    })
}

const resetRegister = () => {
    registerRef.value.resetFields()
}
</script>

<style scoped>
.container {
    display: flex;
    justify-content: center;
    gap: 48px;
    flex-wrap: wrap;
    margin-top: 40px;
    padding-bottom: 40px;
    max-width: 1100px;
    margin-left: auto;
    margin-right: auto;
}

.box-card {
    width: 480px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
    border-radius: 8px;
    transition: box-shadow 0.3s ease;
}

.box-card:hover {
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.18);
}

.card-header {
    font-weight: 600;
    font-size: 18px;
    color: #409eff;
    user-select: none;
}

.password-length-row {
    display: flex;
    align-items: center;
    gap: 8px;
}

.form-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 10px;
}

.el-input-number {
    width: 90px;
}
</style>