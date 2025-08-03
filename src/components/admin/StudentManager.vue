<!-- src/components/admin/StudentManager.vue  -->
<template>
    <div class="space-y-4">
        <!-- 操作工具栏 -->
        <div class="flex justify-between items-center">
            <div class="flex gap-2">
                <el-button type="primary" icon="Plus" @click="openDialog('create')" id="po">新增学生</el-button>
                <el-dropdown @command="handleBatch">
                    <el-button>
                        批量操作<el-icon class="ml-1">
                            <ArrowDown />
                        </el-icon>
                    </el-button>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item command="export">导出Excel</el-dropdown-item>
                            <el-dropdown-item command="import">数据导入</el-dropdown-item>
                            <el-dropdown-item :disabled="selectedStudent.length === 0">
                                <div @click.stop="open" style="color:#409EFF">批量改班</div>
                            </el-dropdown-item>
                            <el-dropdown-item :disabled="selectedStudent.length === 0">
                                <div @click.stop="batchDelete" style="color:  #f56c6c">批量删除</div>
                            </el-dropdown-item>
                        </el-dropdown-menu>
                    </template>

                </el-dropdown>
            </div>
            <!-- 搜索输入框 + 按钮 -->
            <el-input v-model="searchKeyword" placeholder="搜索学号/姓名" class="w-64" clearable @keyup.enter="doSearch">
                <template #suffix>
                    <el-button size="small" @click="doReset" style="margin-right: 4px;">重置</el-button>
                    <el-button size="small" type="primary" @click="doSearch">确定</el-button>
                </template>
            </el-input>
        </div>

        <!-- 数据表格 -->
        <el-table :data="studentStore.students" v-loading="loading" @selection-change="handleSelectionChange"
            :row-key="row => row.mark">
            <el-table-column type="selection" width="27" />
            <el-table-column prop="mark" label="学号" width="120" sortable align="center" />
            <el-table-column prop="name" label="姓名" align="center" />
            <el-table-column prop="sex" label="性别" width="80" align="center" />
            <el-table-column prop="className" label="班级" align="center" sortable />
            <el-table-column prop="teaName" label="辅导员" align="center" />
            <el-table-column prop="headTeacher" label="教师编号" align="center" />
            <el-table-column label="专业" align="center">
                <template #default="{ row }">
                    {{ row.majorName || row.major }}
                </template>
            </el-table-column>

            <el-table-column label="操作" width="180" align="center">
                <template #default="{ row }">
                    <el-button type="text" icon="Edit" @click="openDialog('edit', row)">编辑</el-button>
                    <el-button type="text" icon="Delete" class="text-red-500"
                        @click="deleteStudent(row.mark)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <!-- 分页控件 -->
        <div class="flex justify-end">
            <el-pagination v-model:current-page="studentStore.pagination.page" :page-size="studentStore.pagination.size"
                :total="studentStore.pagination.total" layout="total, prev, pager, next"
                @current-change="handlePageChange" id="pe" />
        </div>
    </div>
    <!-- 新增学生弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="50%">
        <el-form :model="studentForm" label-width="120px" ref="studentFormRef">
            <el-form-item label="学号" prop="mark">
                <el-input v-model="studentForm.mark" placeholder="请输入学号" />
            </el-form-item>
            <el-form-item label="密码" prop="password" v-if="dialogType === 'create'">
                <el-input v-model="studentForm.password" placeholder="请输入密码" />
            </el-form-item>
            <el-form-item label="姓名" prop="name">
                <el-input v-model="studentForm.name" placeholder="请输入姓名" />
            </el-form-item>
            <el-form-item label="性别" prop="sex">
                <el-select v-model="studentForm.sex" placeholder="请选择性别">
                    <el-option label="男" value="男" />
                    <el-option label="女" value="女" />
                </el-select>
            </el-form-item>
            <el-form-item label="班级" prop="className">
                <el-input v-model="studentForm.className" placeholder="请输入班级 例：计科二班" />
            </el-form-item>
            <el-form-item label="手机" prop="phone">
                <el-input v-model="studentForm.phone" placeholder="请输入手机" />
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
                <el-input v-model="studentForm.email" placeholder="请输入邮箱" />
            </el-form-item>
        </el-form>
        <template #footer>
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitForm">确定</el-button>
        </template>
    </el-dialog>

    <el-dialog v-model="visible" title="批量改班" width="400px">
        <el-form :model="form">
            <el-form-item label="新班级名" label-width="80px">
                <el-input v-model="form.className" placeholder="请输入新班级名"></el-input>
            </el-form-item>
        </el-form>
        <template #footer>
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="handClass">确认</el-button>
        </template>
    </el-dialog>

</template>

<script setup>
import { ref, computed, onMounted, watch, reactive } from 'vue'
import { useStudentStore } from '@/stores/student'
import { ElMessage } from 'element-plus'
const studentStore = useStudentStore()
const searchKeyword = ref('')
const selectedStudent = ref([])
const dialogType = ref('') // 新增一个变量来区分操作类型
const dialogVisible = ref(false)
const visible = ref(false)
const dialogTitle = ref('')
const loading = ref(false); // 定义 loading 变量
const form = ref({
    className: ''
})
const studentForm = ref({
    mark: '',
    name: '',
    password: '',
    sex: '',
    className: '',
    role: 'S',
    password: '',
    email: '',
    phone: '',
    keyword: ''
})

onMounted(() => {
    fetchStudents();
})
async function open() {
    if (selectedStudent.value.length === 0) {
        ElMessage.warning('请先选择学生')
        return
    }
    visible.value = true
}

function fetchStudents() {
    loading.value = true
    // 同步 keyword 到分页参数
    studentStore.pagination.keyword = searchKeyword.value.trim() || null
    studentStore.fetchStudents()
        .finally(() => { loading.value = false })
}

function doSearch() {
    studentStore.pagination.page = 1
    fetchStudents()
}

function doReset() {
    searchKeyword.value = ''
    studentStore.pagination.page = 1
    fetchStudents()
}
// 弹窗逻辑
const openDialog = (type, row) => {
    dialogTitle.value = type === 'create' ? '新增学生' : '编辑学生'
    dialogVisible.value = true
    dialogType.value = type; // 设置操作类型
    if (type === 'create') {
        studentForm.value = {
            mark: '',
            name: '',
            password: '',
            sex: '',
            className: '',
            email: '',
            phone: ''
        }
    } else {
        studentForm.value = {
            mark: row.mark,
            name: row.name,
            sex: row.sex,
            className: row.className,
            email: row.email,
            phone: row.phone
        }
    }
}


const handlePageChange = (newPage) => {
    studentStore.pagination.page = newPage
    // 同步关键字并调用查询
    studentStore.pagination.keyword = searchKeyword.value.trim() || null;
    fetchStudents()
}

function handleSelectionChange(val) {
    selectedStudent.value = val
}
async function batchDelete() {
    if (selectedStudent.value.length === 0) {
        ElMessage.warning('请先选择学生')
        return
    }

    const ids = selectedStudent.value.map(item => item.mark)
    // console.log(ids)
    const result = await studentStore.deleteStudents({ ids })
    if (result.code === 200) {
        ElMessage.success('删除成功')
        fetchStudents()
    } else {
        ElMessage.error(result.msg || '删除失败')
    }
}
async function handClass() {
    // console.log(form.value.className)
    if (!form.value.className) {
        ElMessage.warning("请输入班级名")
        return
    }
    const ids = selectedStudent.value.map(item => item.mark)
    // console.log(ids)
    const result = await studentStore.setClass({ ids, className: form.value.className })
    if (result.code === 200) {
        visible.value = false
        form.className = ''
        ElMessage.success('成功')
        fetchStudents()
    } else {
        ElMessage.error(result.data || '删除失败')
    }
}


async function deleteStudent(mark) {
    const result = await studentStore.deleteStudent({ mark })
    if (result.code === 200) {
        ElMessage.success('删除成功')
        fetchStudents()
    } else {
        ElMessage.error(result.msg || '删除失败')
    }
}

async function submitForm() {
    const { mark, name, sex, className, password, role = 'S', email, phone } = studentForm.value;
    const formattedSex = sex === '男' ? 'M' : (sex === '女' ? 'F' : sex);
    const res = { mark, name, sex: formattedSex, className, password, role, email, phone };
    try {
        let result;
        if (!password) {
            result = await studentStore.updateStudent(res);
        } else {
            result = await studentStore.addStudent(res);
        }
        if (result.code === 200) {
            ElMessage.success(result.data || (mark ? '编辑成功' : '新增成功'));
            dialogVisible.value = false;
            fetchStudents();
        } else {
            ElMessage.error(result.msg || '操作失败');
        }
    } catch (error) {
        ElMessage.error('提交失败：' + (error.response?.data?.msg || error.message));
    }
}
</script>
<style>
#pe {
    margin-top: 14px;
}
</style>