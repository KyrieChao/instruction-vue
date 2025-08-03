<template>
    <div class="space-y-6">
        <!-- 课程操作栏 -->
        <div class="flex justify-between">
            <div class="flex gap-2">
                <el-button type="primary" icon="Plus" @click="openDialog" id="po">新建课程</el-button>
                <el-dialog v-model="showDialog" title="新建课程" width="480" destroy-on-close @close="resetForm">
                    <el-form ref="formRef" :model="form" label-width="80">
                        <el-form-item label="课程代码" prop="courseCode">
                            <el-input v-model="form.courseCode" placeholder="例：CS101" />
                        </el-form-item>
                        <el-form-item label="课程名称" prop="courseName">
                            <el-input v-model="form.name" placeholder="例：Java 程序设计" />
                        </el-form-item>
                        <el-form-item label="学分" prop="credit">
                            <el-input-number v-model="form.credit" :min="0.5" :max="10" :step="0.5" />
                        </el-form-item>
                        <el-form-item label="课时" prop="time">
                            <el-input-number v-model="form.time" :min="1" />
                        </el-form-item>
                        <el-form-item label="授课教师" prop="teaName">
                            <el-input v-model="inputValue" placeholder="教师姓名或者教师编号" @input="handleTeaInput" />
                        </el-form-item>
                        <el-form-item label="学期" prop="semester">
                            <el-select v-model="form.semester" placeholder="请选择" class="w-60">
                                <el-option v-for="option in semesterOptions" :key="option.value" :label="option.label"
                                    :value="option.value" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="学级学期码" prop="status">
                            <el-select v-model="form.status" placeholder="请选择学级学期码" :teleported="false">
                                <el-option v-for="item in filteredStatusOptions" :key="item.value" :label="item.label"
                                    :value="item.value" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="容量" prop="capacity">
                            <el-input-number v-model="form.capacity" :min="1" />
                        </el-form-item>
                    </el-form>

                    <template #footer>
                        <el-button @click="showDialog = false">取消</el-button>
                        <el-button type="primary" @click="submitCourse">确定</el-button>
                    </template>
                </el-dialog>
                <el-dialog v-model="showEditDialog" title="编辑课程" width="480" destroy-on-close @close="resetEditForm">
                    <el-form ref="editFormRef" :model="editForm" label-width="80">
                        <el-form-item label="课程代码" prop="courseCode">
                            <el-input v-model="editForm.courseCode" />
                        </el-form-item>
                        <el-form-item label="课程名称" prop="name">
                            <el-input v-model="editForm.name" />
                        </el-form-item>
                        <el-form-item label="学分" prop="credit">
                            <el-input-number v-model="editForm.credit" :min="0.5" :max="10" :step="0.5" />
                        </el-form-item>
                        <el-form-item label="课时" prop="time">
                            <el-input-number v-model="editForm.time" :min="1" />
                        </el-form-item>
                        <el-form-item label="授课教师" prop="teaName">
                            <el-input v-model="editForm.teaNum" placeholder="教师编号或者名字" />
                        </el-form-item>
                        <el-form-item label="学期" prop="semester">
                            <el-select v-model="editForm.semester" placeholder="请选择">
                                <el-option v-for="option in semesterOptions" :key="option.value" :label="option.label"
                                    :value="option.value" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="学级学期码" prop="status">
                            <el-select v-model="editForm.status" placeholder="请选择学级学期码">
                                <el-option v-for="item in filteredEditStatusOptions" :key="item.value"
                                    :label="item.label" :value="item.value" />
                            </el-select>
                        </el-form-item>

                        <el-form-item label="容量" prop="capacity">
                            <el-input-number v-model="editForm.capacity" :min="1" />
                        </el-form-item>
                    </el-form>

                    <template #footer>
                        <el-button @click="showEditDialog = false">取消</el-button>
                        <el-button type="primary" @click="submitEdit">确定</el-button>
                    </template>
                </el-dialog>
                <el-dropdown @command="handleBatch">
                    <el-button>
                        批量操作<el-icon class="ml-1">
                            <ArrowDown />
                        </el-icon>
                    </el-button>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item command="export">导出课程</el-dropdown-item>
                            <el-dropdown-item command="archive">归档课程</el-dropdown-item>
                            <el-dropdown-item command="qwert">导入课程</el-dropdown-item>
                            <el-button type="danger" @click="batchDelete" :disabled="selectedCourses.length === 0"
                                v-if="selectedCourses.length > 0">
                                批量删除
                            </el-button>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </div>
            <el-input v-model="searchKey" placeholder="搜索课程名称/代码" class="w-64" clearable @keyup.enter="doSearch">
                <template #suffix>
                    <el-button size="small" @click="doReset" style="margin-right: 4px;">重置</el-button>
                    <el-button size="small" type="primary" @click="doSearch">确定</el-button>
                </template>
            </el-input>
        </div>

        <!-- 课程表格 -->
        <el-table :data="courseStore.courses" v-loading="loading" @selection-change="handleSelectionChange"
            :row-key="row => row.courseCode">
            <el-table-column type="selection" width="27" />
            <el-table-column prop="courseCode" label="课程代码" sortable align="center" />
            <el-table-column prop="courseName" label="课程名称" align="center" />
            <el-table-column prop="credit" label="学分" width="80" align="center" />
            <el-table-column prop="time" label="课时" width="100" align="center" />
            <el-table-column prop="teaName" label="授课教师" align="center" />
            <el-table-column prop="teaNum" label="教师编号" align="center" />
            <el-table-column prop="semester" label="春秋季度" align="center" sortable />
            <el-table-column prop="status" label="学级学期码" align="center" sortable/>
            <el-table-column prop="capacity" label="容量" width="120" align="center">
            </el-table-column>
            <el-table-column label="操作" width="180" align="center">
                <template #default="{ row }">
                    <el-button type="text" icon="Edit" @click="editCourse(row)">编辑</el-button>
                    <el-button type="text" icon="Delete" class="text-red-500"
                        @click="deleteCourse(row.courseCode)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <div class="flex justify-end">
            <el-pagination v-model:current-page="courseStore.pages.page" :page-size="courseStore.pages.size"
                :total="courseStore.pages.total" layout="total, prev, pager, next" @current-change="handlePageChange" id="pe"/>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive, watch,nextTick} from 'vue'
import { useCourseStore } from '@/stores/course'
import { ElMessage } from 'element-plus'
const courseStore = useCourseStore()
const searchKey = ref('')
const loading = ref(false)
const showDialog = ref(false)
const formRef = ref()
const showEditDialog = ref(false)
const editFormRef = ref()
const selectedCourses = ref([])
const form = reactive({
    mark: '',
    courseCode: '',
    name: '',
    credit: '',
    teaName: '',
    teaNum: '',
    semester: '',
    capacity: '',
    time: '',
    status: '',
    keyword: ''
})
const editForm = reactive({
    courseCode: '',
    name: '',
    credit: '',
    teaName: '',
    teaNum: '',
    semester: '',
    capacity: '',
    time: '',
    status: ''
})
const pairedOptions = [
    { label: 'S1', value: 'S1' },
    { label: 'A1', value: 'A1' },
    { label: 'S2', value: 'S2' },
    { label: 'A2', value: 'A2' },
    { label: 'S3', value: 'S3' },
    { label: 'A3', value: 'A3' },
    { label: 'S4', value: 'S4' },
    { label: 'A4', value: 'A4' }
]
const inputValue = ref('')
// 输入变化时自动判断
const handleTeaInput = (val) => {
    inputValue.value = val
    if (/^\d+$/.test(val)) {
        // 纯数字 → 教师编号
        form.teaNum = val
        form.teaName = ''
    } else {
        // 汉字或英文 → 教师姓名
        form.teaName = val
        form.teaNum = ''
    }
}
const handlePageChange = (newPage) => {
    courseStore.pages.page = newPage
    fetchCourses()
}

function fetchCourses(){
    loading.value = true
    // 同步 keyword 到分页参数
    courseStore.pages.keyword = searchKey.value.trim() || null;
    courseStore.fetchCourses()
        .finally(() => { loading.value = false })
}
function doReset() {
    searchKey.value = ''
    courseStore.pages.page = 1
    fetchCourses()
}

function doSearch() {
    courseStore.pages.page = 1
    fetchCourses()
}
//生成学期选项
const semesterOptions = computed(() => {
    const options = []
    options.push({ label: `春季`, value: `Spring` })
    options.push({ label: `秋季`, value: `Autumn` })
    return options
})
function openDialog() {
    formRef.value?.resetFields()
    showDialog.value = true
}
function resetEditForm() {
    editFormRef.value?.resetFields()
}
function resetForm() {
    formRef.value?.resetFields()
}
function handleSelectionChange(val) {
    selectedCourses.value = val
}
async function submitCourse() {
    const result = await courseStore.createCourse({ ...form })
    if (result.code === 200) {
        ElMessage.success('新建成功')
        fetchCourses()
        showDialog.value = false
    } else {
        ElMessage.error(result.msg || '新建失败')
    }
}
async function batchDelete() {
    if (selectedCourses.value.length === 0) {
        ElMessage.warning('请先选择要删除的课程')
        return
    }

    const ids = selectedCourses.value.map(item => item.courseCode)
    // console.log(ids)
    const result = await courseStore.deleteCourses({ ids })
    if (result.code === 200) {
        ElMessage.success('删除成功')
        fetchCourses()
    } else {
        ElMessage.error(result.msg || '删除失败')
    }
}
async function editCourse(row) {
    const season = row.semester.includes('春') ? 'Spring' : 'Autumn'
    Object.assign(editForm, {
        courseCode: row.courseCode,
        name: row.courseName,
        credit: row.credit,
        teaName: row.teaName,
        teaNum: row.teaNum,
        capacity: row.capacity,
        time: row.time,
        semester: ''
    })

    editForm.semester = season
    nextTick(() => {
        editForm.status = row.status
        showEditDialog.value = true
    })

}

async function submitEdit() {
    const result = await courseStore.updateCourse({ ...editForm })
    if (result.code === 200) {
        ElMessage.success('编辑成功')
        fetchCourses()
        showEditDialog.value = false
    } else {
        ElMessage.error(result.msg || '编辑失败')
    }
}

const filteredCourses = computed(() => {
    const kw = (searchKey.value || '')
    return courseStore.courses.filter(c =>
        (c.courseName || '').includes(kw) ||
        (c.semester || '').includes(kw) ||
        (c.teaName || '').includes(kw)||
        (c.courseCode|| '').includes(kw)||
        (c.teaNum || '').includes(kw)
    )
})

onMounted(() => {
    fetchCourses();
})

async function deleteCourse(courseCode) {
    const result = await courseStore.deleteCourse({ courseCode })
    if (result.code === 200) {
        ElMessage.success('删除成功')
        courseStore.fetchCourses()
    } else {
        ElMessage.error(result.msg || '删除失败')
    }
}
// 动态筛选学级学期码
const filteredStatusOptions = computed(() => {
    const semester = form.semester
    if (semester === 'Spring') {
        return pairedOptions.filter(opt => opt.value.startsWith('S'))
    } else if (semester === 'Autumn') {
        return pairedOptions.filter(opt => opt.value.startsWith('A'))
    }
    return pairedOptions
})

const filteredEditStatusOptions = computed(() => {
    const semester = editForm.semester
    if (semester === 'Spring') {
        return pairedOptions.filter(opt => opt.value.startsWith('S'))
    } else if (semester === 'Autumn') {
        return pairedOptions.filter(opt => opt.value.startsWith('A'))
    }
    return pairedOptions
})

// 监听切换后清空 status 防止不合法值
watch(() => form.semester, () => {
    form.status = ''
})
watch(() => editForm.semester, () => {
    editForm.status = ''
})

</script>

<style scoped lang="scss">
#po {
    margin-right: 10px;
    margin-bottom: 10px;
}

.grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 6px;
    padding: 4px;
}
#pe {
    margin-top: 14px;
}
</style>
