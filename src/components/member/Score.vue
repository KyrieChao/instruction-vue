<template>
    <!-- 教师视图 -->
    <div class="score-management-container" v-if="role == 'T'">
        <div class="teacher-view">
            <div class="header glassmorphism">
                <div class="header-content">
                    <h2><i class="fas fa-chalkboard-teacher"></i> 学生成绩管理</h2>
                    <div class="header-actions">
                        <el-select v-model="selectedCourse" placeholder="选择课程" clearable class="course-select"
                            popper-class="select-dropdown" style="width: 120px;">
                            <el-option v-for="course in Object.keys(teacherScoreData)" :key="course" :label="course"
                                :value="course" />
                        </el-select>
                    </div>
                </div>
            </div>

            <div class="content animated fadeIn">
                <div v-if="teacherLoading" class="loading-state">
                    <div class="loader">
                        <div class="spinner"></div>
                        <p>加载中...</p>
                    </div>
                </div>

                <template v-else>
                    <div v-if="filteredStudents.length === 0" class="empty-state">
                        <i class="fas fa-user-graduate"></i>
                        <h3>暂无学生数据</h3>
                        <p>当前课程没有学生信息</p>
                    </div>

                    <el-table v-else :data="filteredStudents" border style="width: 100%" class="grade-table"
                        :header-cell-style="{ background: '#f8f9fa', color: '#495057' }">
                        <el-table-column prop="studentName" label="学生姓名" align="center" fixed>
                            <template #header>
                                <div class="table-header">
                                    <i class="fas fa-user"></i> 学生姓名
                                </div>
                            </template>
                        </el-table-column>
                        <el-table-column prop="courseName" label="课程名称" align="center">
                            <template #header>
                                <div class="table-header">
                                    <i class="fas fa-book"></i> 课程名称
                                </div>
                            </template>
                        </el-table-column>
                        <el-table-column prop="courseCode" label="课程代码" align="center">
                            <template #header>
                                <div class="table-header">
                                    <i class="fas fa-hashtag"></i> 课程代码
                                </div>
                            </template>
                        </el-table-column>
                        <el-table-column label="成绩" align="center" width="150">
                            <template #header>
                                <div class="table-header">
                                    <i class="fas fa-star"></i> 成绩
                                </div>
                            </template>
                            <template #default="{ row }">
                                <el-input-number v-model="row.score" :min="0" :max="100" :controls="false"
                                    placeholder="成绩" @change="handleScoreChange(row)" class="score-input" :class="{
                                        'score-excellent': row.score >= 90,
                                        'score-good': row.score >= 80 && row.score < 90,
                                        'score-average': row.score >= 60 && row.score < 80,
                                        'score-poor': row.score < 60 && row.score != null
                                    }" />
                            </template>
                        </el-table-column>
                        <el-table-column label="操作" width="150" fixed="right" align="center">
                            <template #header>
                                <div class="table-header">
                                    <i class="fas fa-cog"></i> 操作
                                </div>
                            </template>
                            <template #default="{ row }">
                                <el-button type="primary" size="small" @click="saveScore(row)" :loading="row.saving"
                                    class="save-btn" :disabled="row.score === null || row.score === ''">
                                    <i class="fas fa-save"></i> 保存
                                </el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </template>
            </div>
        </div>
    </div>

    <!-- 学生视图 -->
    <div class="student-grade-table" v-if="role == 'S'">
        <div class="student-view">
            <div class="header glassmorphism">
                <div class="header-content">
                    <h2><i class="fas fa-graduation-cap"></i> 我的成绩单</h2>
                </div>
            </div>

            <div class="content animated fadeIn">
                <div v-if="studentLoading" class="loading-state">
                    <div class="loader">
                        <div class="spinner"></div>
                        <p>加载中...</p>
                    </div>
                </div>

                <template v-else>
                    <div v-if="filteredCourses.length === 0" class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <h3>暂无成绩数据</h3>
                        <p>本学期尚未录入任何成绩</p>
                    </div>

                    <el-table v-else :data="filteredCourses" style="width: 100%" border class="grade-table"
                        :header-cell-style="{ background: '#f8f9fa', color: '#495057' }">
                        <el-table-column prop="courseCode" label="课程代码" align="center">
                            <template #header>
                                <div class="table-header" style="justify-content: center;">
                                    <i class="fas fa-hashtag"></i> 课程代码
                                </div>
                            </template>
                        </el-table-column>
                        <el-table-column prop="courseName" label="课程名称" align="center">
                            <template #header>
                                <div class="table-header" style="justify-content: center;">
                                    <i class="fas fa-book"></i> 课程名称
                                </div>
                            </template>
                        </el-table-column>
                        <el-table-column prop="semester" label="季节" align="center">
                            <template #header>
                                <div class="table-header" style="justify-content: center;">
                                    <i class="fas fa-chalkboard-teacher"></i> 季节
                                </div>
                            </template>
                            <template #default="{ row }">
                                <el-tag v-if="row.semester !== undefined && row.semester !== null" :type="row.semester === 'Spring' ? 'success'
                                    : (row.semester === 'Autumn' ? 'warning' : 'danger')" size="small">
                                    {{ row.semester === 'Spring' ? '春季' : (row.semester === 'Autumn' ? '秋季' : '未知') }}
                                </el-tag>
                            </template>
                        </el-table-column>
                        <el-table-column prop="teacherName" label="教师" align="center">
                            <template #header>
                                <div class="table-header" style="justify-content: center;">
                                    <i class="fas fa-chalkboard-teacher"></i> 教师
                                </div>
                            </template>
                        </el-table-column>

                        <el-table-column prop="time" label="学时" align="center">
                            <template #header>
                                <div class="table-header" style="justify-content: center;">
                                    <i class="fas fa-clock"></i> 学时
                                </div>
                            </template>
                        </el-table-column>
                        <el-table-column prop="credit" label="学分" align="center">
                            <template #header>
                                <div class="table-header" style="justify-content: center;">
                                    <i class="fas fa-award"></i> 学分
                                </div>
                            </template>
                        </el-table-column>
                        <el-table-column prop="score" label="成绩" align="center">
                            <template #header>
                                <div class="table-header" style="justify-content: center;">
                                    <i class="fas fa-star"></i> 成绩
                                </div>
                            </template>
                            <template #default="{ row }">
                                <div class="score-display" :class="getScoreClass(row.score)"
                                    style="justify-content: center;">
                                    {{ row.score || '暂无成绩' }}
                                </div>
                            </template>
                        </el-table-column>
                        <el-table-column prop="pass" label="及格标志" align="center">
                            <template #header>
                                <div class="table-header" style="justify-content: center;">
                                    <i class="fas fa-award"></i> 及格标志
                                </div>
                            </template>
                            <template #default="{ row }">
                                <el-tag v-if="row.score !== undefined && row.score !== null"
                                    :type="row.score >= 60 ? 'success' : 'danger'" size="small">
                                    {{ row.score >= 60 ? '及格' : '不及格' }}
                                </el-tag>
                                <el-tag v-else type="info" size="small">
                                    暂无成绩
                                </el-tag>
                            </template>
                        </el-table-column>
                    </el-table>

                    <div class="summary-card">
                        <div class="summary-item">
                            <div class="summary-icon">
                                <i class="fas fa-book-open"></i>
                            </div>
                            <div class="summary-content">
                                <h3>总课程数</h3>
                                <p>{{ filteredCourses.length }}</p>
                            </div>
                        </div>

                        <div class="summary-item">
                            <div class="summary-icon">
                                <i class="fas fa-star-half-alt"></i>
                            </div>
                            <div class="summary-content">
                                <h3>平均成绩</h3>
                                <p>{{ averageScore || '-' }}</p>
                            </div>
                        </div>

                        <div class="summary-item">
                            <div class="summary-icon">
                                <i class="fas fa-graduation-cap"></i>
                            </div>
                            <div class="summary-content">
                                <h3>已修学分</h3>
                                <p>{{ totalCredits }}</p>
                            </div>
                        </div>
                    </div>
                </template>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import { ElMessage, ElTable, ElTableColumn, ElInput, ElSelect, ElOption, ElButton, ElInputNumber } from 'element-plus'

const name = sessionStorage.getItem('name')
const role = sessionStorage.getItem('role')
const num = sessionStorage.getItem('num')

// 教师相关状态 
const teacherLoading = ref(true)
const teacherScoreData = ref({})
const selectedCourse = ref('')
const teacherSearchQuery = ref('')

// 学生相关状态 
const studentLoading = ref(true)
const studentScoreData = ref([])
const studentSearchQuery = ref('')

// 教师方法 
const fetchTeacherScores = async () => {
    try {
        teacherLoading.value = true
        const response = await axios.post('/score/s-t', {
            name: name
        })
        if (response.data.code === 200) {
            teacherScoreData.value = response.data.data
        }
    } catch (error) {
        ElMessage.error(' 获取成绩数据失败')
        console.error(error)
    } finally {
        teacherLoading.value = false
    }
}

const filteredStudents = computed(() => {
    let students = []
    if (!selectedCourse.value) {
        for (const course in teacherScoreData.value) {
            students = students.concat(teacherScoreData.value[course])
        }
    } else {
        students = teacherScoreData.value[selectedCourse.value] || []
    }

    if (teacherSearchQuery.value) {
        const query = teacherSearchQuery.value.toLowerCase()
        students = students.filter(student =>
            student.studentName.toLowerCase().includes(query)
        )
    }

    return students
})

const handleScoreChange = (student) => {
    // console.log(student, student.score)
}

const saveScore = async (student) => {
    try {
        student.saving = true
        const response = await axios.put('/score/s-score', {
            courseCode: student.courseCode,
            studentNum: student.studentNum,
            score: student.score
        })

        if (response.data.code === 200) {
            ElMessage.success(' 成绩保存成功')
        } else {
            ElMessage.error(response.data.msg || '成绩保存失败')
        }
    } catch (error) {
        ElMessage.error(' 保存失败，请重试')
        console.error(error)
    } finally {
        student.saving = false
    }
};

// 学生方法 
const fetchStudentScores = async () => {
    try {
        studentLoading.value = true
        const response = await axios.post('/stu/list', {
            studentNum: num
        })
        if (response.data.code === 200) {
            studentScoreData.value = response.data.data.map(course => ({
                ...course,
                score: course.score ? parseFloat(course.score) : null
            }))
        }
    } catch (error) {
        ElMessage.error(' 获取成绩数据失败')
        console.error(error)
    } finally {
        studentLoading.value = false
    }
};

const filteredCourses = computed(() => {
    if (!studentSearchQuery.value) return studentScoreData.value

    const query = studentSearchQuery.value.toLowerCase()
    return studentScoreData.value.filter(course =>
        course.courseName.toLowerCase().includes(query) ||
        course.teacherName.toLowerCase().includes(query)
    )
});

const totalCredits = computed(() => {
    return studentScoreData.value.reduce((total, course) => {
        const score = parseFloat(course.score)
        const credit = parseFloat(course.credit)

        // 只有当成绩有效且≥60分时才计入总学分
        if (!isNaN(score) && score >= 60 && !isNaN(credit)) {
            return total + credit
        }
        return total
    }, 0)
});

const averageScore = computed(() => {
    const scoredCourses = studentScoreData.value.filter(course => course.score !== null)
    if (scoredCourses.length === 0) return null

    const total = scoredCourses.reduce((sum, course) => sum + course.score, 0)
    return (total / scoredCourses.length).toFixed(2)
});

// 根据成绩返回对应的CSS类 
const getScoreClass = (score) => {
    if (score === null) return 'score-missing'
    const num = parseFloat(score)
    if (num >= 90) return 'score-excellent'
    if (num >= 80) return 'score-good'
    if (num >= 60) return 'score-average'
    return 'score-poor'
};

// 监听和生命周期
watch(teacherScoreData, (newVal) => {
    const courses = Object.keys(newVal)
    if (courses.length > 0 && !selectedCourse.value) {
        selectedCourse.value = courses[0]
    }
});

onMounted(() => {
    if (role === 'T') {
        fetchTeacherScores()
    } else if (role === 'S') {
        fetchStudentScores()
    }
});
</script>

<style scoped>
/* 基础样式 */
:root {
    --primary-color: #4e73df;
    --secondary-color: #1cc88a;
    --danger-color: #e74a3b;
    --warning-color: #f6c23e;
    --info-color: #36b9cc;
    --dark-color: #5a5c69;
    --light-color: #f8f9fc;
    --border-radius: 0.35rem;
    --box-shadow: 0 0.15rem 1.75rem 0 rgba(58, 59, 69, 0.15);
    --transition: all 0.3s ease;
}

/* 全局样式 */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

body {
    background-color: #f8f9fc;
}

/* 教师视图 */
.score-management-container {
    min-height: 100vh;
    background-color: #f8f9fc;
    padding: 20px;
}

.teacher-view {
    max-width: 1400px;
    margin: 0 auto;
}

/* 学生视图 */
.student-grade-table {
    height: 95vh;
    background-color: #f8f9fc;
    padding: 20px;
}

.student-view {
    max-width: 1400px;
    margin: 0 auto;
}

/* 头部样式 */
.header {
    border-radius: var(--border-radius);
    margin-bottom: 24px;
    box-shadow: var(--box-shadow);
    transition: var(--transition);
    background: rgba(255, 255, 255, 0.9);
}

.header.glassmorphism {
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.header-content {
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.header h2 {
    color: var(--dark-color);
    font-size: 1.75rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0;
}

.header h2 i {
    color: var(--primary-color);
}

/* 内容区域 */
.content {
    background-color: white;
    border-radius: var(--border-radius);
    padding: 24px;
    box-shadow: var(--box-shadow);
    margin-bottom: 24px;
}

/* 加载状态 */
.loading-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
}

.loader {
    text-align: center;
}

.spinner {
    width: 50px;
    height: 50px;
    border: 5px solid rgba(78, 115, 223, 0.2);
    border-radius: 50%;
    border-top-color: var(--primary-color);
    animation: spin 1s ease-in-out infinite;
    margin: 0 auto 16px;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.loading-state p {
    color: var(--dark-color);
    font-size: 1rem;
    font-weight: 600;
}

/* 空状态 */
.empty-state {
    text-align: center;
    padding: 60px 20px;
    color: var(--dark-color);
}

.empty-state i {
    font-size: 60px;
    color: #ddd;
    margin-bottom: 20px;
}

.empty-state h3 {
    font-size: 1.5rem;
    margin-bottom: 8px;
    font-weight: 600;
}

.empty-state p {
    color: #858796;
    font-size: 1rem;
}

/* 表格样式 */
.grade-table {
    border-radius: var(--border-radius);
    height: 600px;
    margin-bottom: 24px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: #888 #f1f1f1;
    scrollbar-color: transparent transparent;
    /* 默认滚动条颜色透明（隐藏） */
    transition: scrollbar-color 0.3s ease;
}

.grade-table :deep(.el-table__header) th {
    background-color: var(--light-color) !important;
    font-weight: 600;
}

.grade-table :deep(.el-table__row) {
    transition: var(--transition);
}

.grade-table :deep(.el-table__row:hover) {
    background-color: rgba(78, 115, 223, 0.05) !important;
}

.table-header {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 40px;
}

.table-header i {
    font-size: 14px;
    color: var(--primary-color);
}

/* 成绩输入样式 */
.score-input {
    width: 100%;
}

.score-input :deep(.el-input__inner) {
    text-align: center;
    font-weight: 600;
}

.score-excellent :deep(.el-input__inner) {
    color: var(--secondary-color);
    background-color: rgba(28, 200, 138, 0.1);
}

.score-good :deep(.el-input__inner) {
    color: var(--info-color);
    background-color: rgba(54, 185, 204, 0.1);
}

.score-average :deep(.el-input__inner) {
    color: var(--warning-color);
    background-color: rgba(246, 194, 62, 0.1);
}

.score-poor :deep(.el-input__inner) {
    color: var(--danger-color);
    background-color: rgba(231, 74, 59, 0.1);
}

/* 保存按钮 */
.save-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
}

/* 成绩显示样式 */
.score-display {
    padding: 6px 12px;
    border-radius: 20px;
    font-weight: 600;
    text-align: center;
    display: inline-block;
}

.score-excellent {
    color: var(--secondary-color);
    background-color: rgba(28, 200, 138, 0.1);
}

.score-good {
    color: var(--info-color);
    background-color: rgba(54, 185, 204, 0.1);
}

.score-average {
    color: var(--warning-color);
    background-color: rgba(246, 194, 62, 0.1);
}

.score-poor {
    color: var(--danger-color);
    background-color: rgba(231, 74, 59, 0.1);
}

.score-missing {
    color: #858796;
    font-style: italic;
}

/* 汇总卡片 */
.summary-card {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 24px;
    margin-top: 24px;
}

.summary-item {
    background-color: white;
    border-radius: var(--border-radius);
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 20px;
    box-shadow: var(--box-shadow);
    transition: var(--transition);
}

.summary-item:hover {
    transform: translateY(-5px);
    box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1);
}

.summary-icon {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
}

.summary-item:nth-child(1) .summary-icon {
    background-color: rgba(78, 115, 223, 0.1);
    color: var(--primary-color);
}

.summary-item:nth-child(2) .summary-icon {
    background-color: rgba(28, 200, 138, 0.1);
    color: var(--secondary-color);
}

.summary-item:nth-child(3) .summary-icon {
    background-color: rgba(246, 194, 62, 0.1);
    color: var(--warning-color);
}

.summary-content h3 {
    color: #b7b9cc;
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 4px;
    text-transform: uppercase;
}

.summary-content p {
    color: var(--dark-color);
    font-size: 1.5rem;
    font-weight: 700;
    margin: 0;
}

/* 下拉选择框样式 */
.course-select :deep(.el-input__inner) {
    border-radius: 20px;
    padding-left: 15px;
}

/* 动画效果 */
.animated {
    animation-duration: 0.5s;
    animation-fill-mode: both;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.fadeIn {
    animation-name: fadeIn;
}

/* 响应式调整 */
@media (max-width: 768px) {
    .header-content {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
    }

    .summary-card {
        grid-template-columns: 1fr;
    }
}
</style>

<style>
/* 全局下拉菜单样式 */
.select-dropdown {
    border-radius: 0.35rem !important;
    box-shadow: 0 0.15rem 1.75rem 0 rgba(58, 59, 69, 0.15) !important;
    border: none !important;
    padding: 10px 0 !important;
}

.select-dropdown .el-select-dropdown__item {
    padding: 0 20px !important;
    height: 40px !important;
    line-height: 40px !important;
}

.select-dropdown .el-select-dropdown__item.hover {
    background-color: rgba(78, 115, 223, 0.1) !important;
}

.select-dropdown .el-select-dropdown__item.selected {
    color: var(--primary-color) !important;
    font-weight: 600 !important;
    background-color: rgba(78, 115, 223, 0.1) !important;
}
</style>