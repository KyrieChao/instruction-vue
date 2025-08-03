<!-- TeacherManager.vue  -->
<template>
    <div class="space-y-6">
        <!-- 操作工具栏 -->
        <div class="flex justify-between items-center">
            <div class="flex gap-2">
                <el-button type="primary" icon="Plus" @click="openDialog('create')" id="po">新增教师</el-button>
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
                            <el-button type="danger" @click="batchDelete" :disabled="selectedteacher.length === 0"
                                v-if="selectedteacher.length > 0">
                                批量删除
                            </el-button>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </div>
            <el-input v-model="searchQuery" placeholder="搜索教师姓名/工号" class="w-64" clearable @keyup.enter="doSearch">
                <template #suffix>
                    <el-button size="small" @click="doReset" style="margin-right: 4px;">重置</el-button>
                    <el-button size="small" type="primary" @click="doSearch">确定</el-button>
                </template>
            </el-input>
        </div>

        <!-- 数据表格 -->
        <el-table :data="teacherStore.teachers" v-loading="loading" @selection-change="handleSelectionChange"
            :row-key="row => row.mark">
            <<el-table-column type="selection" width="27" />
            <el-table-column prop="mark" label="工号" width="120" sortable align="center" />
            <el-table-column prop="name" label="姓名" width="150" align="center" />
            <el-table-column prop="sex" label="性别" width="120" align="center" />
            <el-table-column prop="deptName" label="院系" sortable align="center" />
            <el-table-column prop="courseName" label="授课科目" align="center" />
            <el-table-column prop="teaNum" label="教师编号" align="center" />
            <el-table-column label="操作" width="180" align="center">
                <template #default="{ row }">
                    <el-button type="text" icon="Edit" @click="openDialog('edit', row)">编辑</el-button>
                    <el-button type="text" icon="Delete" class="text-red-500"
                        @click="deleteTeacher(row.mark)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <!-- 分页控件 -->
        <div class="flex justify-end">
            <el-pagination v-model:current-page="teacherStore.localPagination.page"
                :page-size="teacherStore.localPagination.size" :total="teacherStore.localPagination.total"
                layout="total, prev, pager, next" @current-change="handlePageChange" id="pe" />
        </div>
    </div>
    <!-- 新增学生弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="50%">
        <el-form :model="teacherForm" label-width="120px" ref="teacherFormRef">
            <el-form-item label="学号" prop="mark">
                <el-input v-model="teacherForm.mark" placeholder="请输入学号" />
            </el-form-item>
            <el-form-item label="密码" prop="password" v-if="dialogType === 'create'">
                <el-input v-model="teacherForm.password" placeholder="请输入密码" />
            </el-form-item>
            <el-form-item label="姓名" prop="name">
                <el-input v-model="teacherForm.name" placeholder="请输入姓名" />
            </el-form-item>
            <el-form-item label="性别" prop="sex">
                <el-select v-model="teacherForm.sex" placeholder="请选择性别">
                    <el-option label="男" value="男" />
                    <el-option label="女" value="女" />
                </el-select>
            </el-form-item>
            <el-form-item label="所属学院" prop="deptCode">
                <el-select v-model="teacherForm.deptName" placeholder="选择学院">
                    <el-option v-for="dept in deptOptions" :key="dept.deptCode" :label="dept.deptName":value="dept.deptName" />
                </el-select>
            </el-form-item>
            <el-form-item label="教师编号" prop="teaNum">
                <el-input v-model="teacherForm.teaNum" placeholder="请输入教师编号" />
            </el-form-item>
            <el-form-item label="授课科目" prop="courseName">
                <el-input v-model="teacherForm.courseName" placeholder="请输入授课科目" />
            </el-form-item>
            <el-form-item label="手机" prop="phone">
                <el-input v-model="teacherForm.phone" placeholder="请输入手机" />
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
                <el-input v-model="teacherForm.email" placeholder="请输入邮箱" />
            </el-form-item>
        </el-form>
        <template #footer>
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitForm">确定</el-button>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useTeacherStore } from '@/stores/teacher'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usedept } from '@/stores/departments'
const dept = usedept()
const teacherStore = useTeacherStore()

const selectedteacher = ref([])
const deptOptions = ref([]);
const searchQuery = ref('')
const dialogType = ref('') // 新增一个变量来区分操作类型
const loading = ref(false); // 定义 loading 变量
const dialogVisible = ref(false)
const dialogTitle = ref('')
const teacherForm = ref({
    mark: '',
    name: '',
    password: '',
    sex: '',
    email: '',
    phone: '',
    teaNum: '',
    deptName: '',
    courseName: '',
    keyword: ''
})
async function getDeptOptions() {
  const res = await dept.Department()
  if (res.code == 200) {
    deptOptions.value = res.data;
  }
}
onMounted(() => {
    teacherStore.fetchTeachers()
    getDeptOptions()
})
function fetchTeachers() {
    loading.value = true
    // 同步 keyword 到分页参数
    teacherStore.localPagination.keyword = searchQuery.value.trim() || null;
    teacherStore.fetchTeachers()
        .finally(() => { loading.value = false })
}
function doSearch() {
    teacherStore.localPagination.page = 1
    fetchTeachers()
}

function doReset() {
    searchQuery.value = ''
    teacherStore.localPagination.page = 1
    fetchTeachers()
}
const handlePageChange = (newPage) => {
    teacherStore.localPagination.page = newPage
    teacherStore.localPagination.keyword = searchQuery.value.trim() || null;
    teacherStore.fetchTeachers()
}

// 弹窗逻辑
const openDialog = (type, row) => {
    dialogTitle.value = type === 'create' ? '新增学生' : '编辑学生'
    dialogVisible.value = true
    dialogType.value = type; // 设置操作类型
    if (type === 'create') {
        teacherForm.value = {
            mark: '',
            name: '',
            password: '',
            sex: '',
            email: '',
            phone: '',
            teaNum: '',
            deptName: '',
            courseName: ''
        }
    } else {
        teacherForm.value = {
            mark: row.mark,
            name: row.name,
            sex: row.sex,
            email: row.email,
            phone: row.phone,
            teaNum: row.teaNum,
            deptName: row.deptName,
            courseName: row.courseName
        }
    }
}
async function submitForm() {
    const { mark, name, sex, deptName, courseName, password, teaNum, role = 'T', email, phone } = teacherForm.value;
    const formattedSex = sex === '男' ? 'M' : (sex === '女' ? 'F' : sex);
    const res = { mark, name, sex: formattedSex, deptName, courseName, teaNum, password, role, email, phone };
    try {
        let result;
        if (!password) {
            result = await teacherStore.updateTeacher(res);
        } else {
            result = await teacherStore.addTeacher(res);
        }
        if (result.code === 200) {
            ElMessage.success(result.data || (mark ? '编辑成功' : '新增成功'));
            dialogVisible.value = false;
            teacherStore.fetchTeachers()
        } else {
            ElMessage.error(result.msg || '操作失败');
        }
    } catch (error) {
        ElMessage.error('提交失败：' + (error.response?.data?.msg || error.message));
    }
}
function handleSelectionChange(val) {
    selectedteacher.value = val
}
async function batchDelete() {
    if (selectedteacher.value.length === 0) {
        ElMessage.warning('请先选择要删除的课程')
        return
    }

    const ids = selectedteacher.value.map(item => item.mark)
    // console.log(ids)
    const result = await teacherStore.deleteTeachers({ ids })
    if (result.code === 200) {
        ElMessage.success('删除成功')
        teacherStore.fetchTeachers()
    } else {
        ElMessage.error(result.msg || '删除失败')
    }
}
async function deleteTeacher(mark) {
    const result = await teacherStore.deleteTeacher({ mark })
    if (result.code === 200) {
        ElMessage.success('删除成功')
        teacherStore.fetchTeachers()
    } else {
        ElMessage.error(result.msg || '删除失败')
    }
}
</script>
<style>
#po {
    margin-bottom: 14px;
    margin-right: 10px;
}

#pe {
    margin-top: 14px;
}
</style>