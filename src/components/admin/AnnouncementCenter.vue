<template>
    <el-card class="publish-card" style="max-width: 600px; margin: 40px auto;">
        <template #header>
            <div class="card-header">
                <el-icon>
                    <Edit />
                </el-icon>
                <span>发布新通知</span>
            </div>
        </template>

        <el-form :model="form" :rules="rules" ref="formRef" label-width="90px">
            <el-form-item label="时间" prop="time">
                <el-date-picker v-model="form.time" type="datetime" placeholder="选择时间" />
            </el-form-item>

            <el-form-item label="标签" prop="tag">
                <el-input v-model="form.tag" placeholder="如：重要通知" />
            </el-form-item>

            <el-form-item label="类型" prop="type">
                <el-select v-model="form.type" placeholder="请选择类型">
                    <el-option label="默认" value="info" />
                    <el-option label="成功" value="success" />
                    <el-option label="警告" value="warning" />
                    <el-option label="错误" value="danger" />
                    <el-option label="主要" value="primary" />
                </el-select>
            </el-form-item>

            <el-form-item label="颜色" prop="color">
                <el-color-picker v-model="form.color" />
            </el-form-item>

            <el-form-item label="内容" prop="content">
                <el-input v-model="form.content" type="textarea" :rows="5" placeholder="请输入通知内容" maxlength="500"
                    show-word-limit />
            </el-form-item>

            <el-form-item>
                <el-button type="primary" @click="submitForm">发布</el-button>
                <el-button @click="resetForm">重置</el-button>
            </el-form-item>
        </el-form>
    </el-card>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'

const formRef = ref(null)

const form = ref({
    time: '',
    tag: '',
    content: '',
    type: '',
    color: '',
})

const rules = {
    time: [{ required: true, message: '请选择时间', trigger: 'blur' }],
    tag: [{ required: true, message: '请输入标签', trigger: 'blur' }],
    content: [{ required: true, message: '请输入内容', trigger: 'blur' }],
}

const submitForm = () => {
    formRef.value.validate(async (valid) => {
        if (!valid) return

        try {
            const payload = { ...form.value }
            payload.time = formatDateForBackend(payload.time)
            // console.log(payload)
            const res = await axios.post('/admin/a-n', payload)
            if (res.data.code === 200) {
                ElMessage.success('发布成功')
                resetForm()
            } else {
                ElMessage.error(res.data.msg || '发布失败')
            }
        } catch (error) {
            ElMessage.error('网络错误，请稍后重试')
        }
    })
}
function formatDateForBackend(time) {
  if (!time) return ''
  const dt = new Date(time)
  const Y = dt.getFullYear()
  const M = String(dt.getMonth() + 1).padStart(2, '0')
  const D = String(dt.getDate()).padStart(2, '0')
  const h = String(dt.getHours()).padStart(2, '0')
  const m = String(dt.getMinutes()).padStart(2, '0')
  const s = String(dt.getSeconds()).padStart(2, '0')
  return `${Y}-${M}-${D} ${h}:${m}:${s}`
}

const resetForm = () => {
    form.value = {
        time: '',
        tag: '',
        content: '',
        type: '',
        color: '#409EFF',
    }
}
</script>

<style scoped>
.publish-card {
    box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
}

.card-header {
    display: flex;
    align-items: center;
    font-weight: 600;
    font-size: 20px;
    gap: 8px;
}
</style>