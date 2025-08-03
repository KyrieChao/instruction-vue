<template>
    <el-form :model="form" label-width="120px" :rules="rules" ref="formRef">
        <el-form-item label="所属学院" prop="deptName">
            <el-select v-model="form.deptName" placeholder="请选择学院">
                <el-option v-for="dept in deptOptions" :key="dept.deptCode" :label="dept.deptName"
                    :value="dept.deptCode" />
            </el-select>
        </el-form-item>
        <el-form-item label="专业名称" prop="name">
            <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="成立年份" prop="establishedYear">
            <el-input-number v-model="form.establishedYear" :min="190" :max="21000" />
        </el-form-item>

        <el-form-item>
            <el-button @click="$emit('cancel')">取消</el-button>
            <el-button type="primary" @click="submitForm">提交</el-button>
        </el-form-item>
    </el-form>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { usedept } from '@/stores/departments'
const dept = usedept()
// 接收父组件传递的表单数据 
const props = defineProps({
    formData: { type: Object, required: true }
})
const deptOptions = ref([]);
// 表单引用（用于验证）
const formRef = ref(null)

// 表单数据（拷贝父组件传递的值）
const form = ref({ ...props.formData })

async function getDeptOptions() {
    const res = await dept.Department()
    if (res.code == 200) {
        deptOptions.value = res.data;
    }
}

// 表单验证规则
const rules = {
    name: [{ required: true, message: '请输入专业名称', trigger: 'blur' }],
    code: [{ required: true, message: '请输入专业代码', trigger: 'blur' }]
}
const emit = defineEmits(['submit', 'cancel'])
// 提交表单
const submitForm = async () => {
    try {
        console.log(form.value)
        await formRef.value.validate()
        emit('submit', form.value)  // 通知父组件提交
    } catch (error) {
        console.error(' 表单验证失败', error)
    }
}
onMounted(() => {
    getDeptOptions()
})
</script>