<template>

    <div class="teacher-course-view" v-if="role === 'A'">
        <!-- 头部信息 -->
        <div class="header-section">
            <h2 class="title">
                <span class="icon">📚</span>
                <span>课程：<span class="highlight">{{ courseListAdmin.length }}</span>门</span>
            </h2>
            <div class="semester-tag">
                <el-tag type="primary" size="large">
                    <el-icon>
                        <Calendar />
                    </el-icon>
                    {{ currentMonth || '当前学期' }}
                </el-tag>
            </div>
        </div>

        <!-- 课程表格 -->
        <el-card v-if="courseListAdmin.length" class="course-card">
            <el-table :data="courseListAdmin" border stripe style="width: 100%;" highlight-current-row
                :header-cell-style="{ background: '#f5f7fa', color: '#606266' }" @row-click="handleCourseClick">

                <!-- 课程代码列 -->
                <el-table-column prop="courseCode" label="课程代码" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Document />
                            </el-icon> 课程代码
                        </span>
                    </template>
                </el-table-column>

                <!-- 课程名称列 -->
                <el-table-column prop="courseName" label="课程名称" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Notebook />
                            </el-icon> 课程名称
                        </span>
                    </template>
                </el-table-column>

                <!-- 学期列 -->
                <el-table-column prop="semester" label="学期" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Calendar />
                            </el-icon> 学期
                        </span>
                    </template>
                    <template #default="{ row }">
                        <el-tag :type="getSemesterTagType(row.semester)">
                            {{ row.semester }}
                        </el-tag>
                    </template>
                </el-table-column>

                <!-- 学时列 -->
                <el-table-column prop="time" label="学时" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Clock />
                            </el-icon> 学时
                        </span>
                    </template>
                </el-table-column>

                <!-- 学分列 -->
                <el-table-column prop="credit" label="学分" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Star />
                            </el-icon> 学分
                        </span>
                    </template>
                    <template #default="{ row }">
                        <el-tag :type="getCreditTagType(row.credit)">
                            {{ row.credit }}
                        </el-tag>
                    </template>
                </el-table-column>
                <!-- 状态列 -->
                <el-table-column prop="courseStatus" label="课程状态" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Flag />
                            </el-icon> 课程选课状态
                        </span>
                    </template>
                    <template #default="{ row }">
                        <el-tag :type="getStatusTagType(row.courseStatus)">
                            {{ getStatusText(row.courseStatus) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="status" label="" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <User />
                            </el-icon> 学期学级码
                        </span>
                    </template>
                </el-table-column>
            </el-table>
        </el-card>

        <!-- 无数据提示 -->
        <el-card v-else class="empty-card">
            <el-empty description="暂无授课课程数据">
                <el-button type="primary" @click="fetchAdminCourses">刷新数据</el-button>
            </el-empty>
        </el-card>
    </div>

    <div class="teacher-course-view" v-if="role === 'T'">
        <!-- 头部信息 -->
        <div class="header-section">
            <h2 class="title">
                <span class="icon">📚</span>
                <span>我的授课课程：<span class="highlight">{{ courseListTea.length }}</span>门</span>
            </h2>
            <div class="semester-tag">
                <el-tag type="primary" size="large">
                    <el-icon>
                        <Calendar />
                    </el-icon>
                    {{ currentMonth || '当前学期' }}
                </el-tag>
            </div>
        </div>

        <!-- 课程表格 -->
        <el-card v-if="courseListTea.length" class="course-card">
            <el-table :data="courseListTea" border stripe style="width: 100%;" highlight-current-row
                :header-cell-style="{ background: '#f5f7fa', color: '#606266' }" @row-click="handleCourseClick">

                <!-- 课程代码列 -->
                <el-table-column prop="courseCode" label="课程代码" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Document />
                            </el-icon> 课程代码
                        </span>
                    </template>
                </el-table-column>

                <!-- 课程名称列 -->
                <el-table-column prop="courseName" label="课程名称" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Notebook />
                            </el-icon> 课程名称
                        </span>
                    </template>
                </el-table-column>

                <!-- 学期列 -->
                <el-table-column prop="semester" label="学期" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Calendar />
                            </el-icon> 学期
                        </span>
                    </template>
                    <template #default="{ row }">
                        <el-tag :type="getSemesterTagType(row.semester)">
                            {{ row.semester }}
                        </el-tag>
                    </template>
                </el-table-column>

                <!-- 学时列 -->
                <el-table-column prop="time" label="学时" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Clock />
                            </el-icon> 学时
                        </span>
                    </template>
                </el-table-column>

                <!-- 学分列 -->
                <el-table-column prop="credit" label="学分" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Star />
                            </el-icon> 学分
                        </span>
                    </template>
                    <template #default="{ row }">
                        <el-tag :type="getCreditTagType(row.credit)">
                            {{ row.credit }}
                        </el-tag>
                    </template>
                </el-table-column>
                <!-- 学生容量列 -->
                <!-- <el-table-column prop="capacity" label="学生人数" align="center" width="120">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <User />
                            </el-icon> 学生人数
                        </span>
                    </template>
                    <template #default="{ row }">
                        <el-tag :type="getCapacityTagType(row.capacity)">
                            {{ row.capacity }}
                        </el-tag>
                    </template>
                </el-table-column> -->

                <!-- 状态列 -->
                <el-table-column prop="courseStatus" label="课程状态" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Flag />
                            </el-icon> 课程选课状态
                        </span>
                    </template>
                    <template #default="{ row }">
                        <el-tag :type="getStatusTagType(row.courseStatus)">
                            {{ getStatusText(row.courseStatus) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="status" label="" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <User />
                            </el-icon> 学期学级码
                        </span>
                    </template>
                </el-table-column>
                <!-- 操作列 -->
                <!-- <el-table-column label="操作" align="center" width="150">
                    <template #default="{ row }">
                        <el-button size="small" type="primary" @click.stop="viewCourseDetail(row)">
                            查看详情
                        </el-button>
                    </template>
                </el-table-column> -->
            </el-table>

            <!-- 统计信息 -->
            <!-- <div class="summary-section">
                <el-statistic title="总学分" :value="totalCredits" />
                <el-statistic title="总学时" :value="totalHours" />
                <el-statistic title="总学生数" :value="totalStudents" />
            </div> -->
        </el-card>

        <!-- 无数据提示 -->
        <el-card v-else class="empty-card">
            <el-empty description="暂无授课课程数据">
                <el-button type="primary" @click="fetchTeacherCourses">刷新数据</el-button>
            </el-empty>
        </el-card>
    </div>
    <div class="course-view" v-if="role == 'S'">
        <div class="header-section">
            <h2 class="title">
                <span class="icon">📚</span>
                <span>当前课程总数：<span class="highlight">{{ courseList.length }}</span></span>
            </h2>
            <div class="semester-tag">
                <el-tag type="primary" size="large">
                    <el-icon>
                        <Calendar />
                    </el-icon>
                    {{ currentMonth || '当前学期' }}
                </el-tag>
            </div>
        </div>

        <el-card v-if="courseList.length" class="course-card1">
            <el-table :data="courseList" border stripe style="width: 100%;" highlight-current-row
                :header-cell-style="{ background: '#f5f7fa', color: '#606266' }" class="course-po">
                <el-table-column prop="courseCode" label="课程代码" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Document />
                            </el-icon> 课程代码
                        </span>
                    </template>
                </el-table-column>
                <el-table-column prop="courseName" label="课程名称" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Notebook />
                            </el-icon> 课程名称
                        </span>
                    </template>
                </el-table-column>
                <el-table-column prop="teacherName" label="授课教师" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <User />
                            </el-icon> 授课教师
                        </span>
                    </template>
                </el-table-column>
                <el-table-column prop="time" label="学时" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Clock />
                            </el-icon> 学时
                        </span>
                    </template>
                </el-table-column>
                <el-table-column prop="credit" label="学分" align="center">
                    <template #header>
                        <span class="column-header">
                            <el-icon>
                                <Star />
                            </el-icon> 学分
                        </span>
                    </template>
                    <template #default="{ row }">
                        <el-tag :type="'success'">
                            {{ row.credit }}
                        </el-tag>
                    </template>
                </el-table-column>
            </el-table>

            <div class="summary-section">
                <el-statistic title="总学分" :value="totalCredits" />
                <el-statistic title="总学时" :value="totalHours" />
            </div>
        </el-card>

        <el-card v-else class="empty-card">
            <el-empty description="暂无课程数据">
                <!-- <template #image>
                    <img src="https://shadow.elemecdn.com/app/element/hamburger.9cf7b091-55e9-11e9-a976-7f4d0b07eef6.png"
                        class="empty-image">
                </template>
                <el-button type="primary" @click="fetchCourses">刷新数据</el-button> -->
            </el-empty>
        </el-card>
    </div>

</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import {
    Calendar, Document, Notebook, User, Clock, Star
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
const num = sessionStorage.getItem('num')
const role = sessionStorage.getItem('role')
const name = sessionStorage.getItem('name')
const courseList = ref([])
const date = new Date()
const year = date.getFullYear()
const month = date.getMonth() + 1
const currentMonth = `${year}年${month}月`
// 教师课程列表 
const courseListTea = ref([])
const courseListAdmin = ref([])
// 计算总学分
const totalCredits = computed(() => {
    return courseList.value.reduce((sum, course) => sum + (parseFloat(course.credit) || 0), 0)
})

// 计算总学时
const totalHours = computed(() => {
    return courseList.value.reduce((sum, course) => sum + (parseFloat(course.time) || 0), 0)
})

const fetchCourses = async () => {
    if (role == 'S') {
        try {
            const { data } = await axios.post('/stu/list', { studentNum: num })
            if (data.code === 200) {
                courseList.value = data.data || []
                ElMessage.success(' 课程数据加载成功')
            }
        } catch (error) {
            console.error(' 获取课程失败:', error)
            ElMessage.error(' 获取课程数据失败')
        }
    }
}
// 获取教师课程
const fetchTeacherCourses = async () => {
    try {
        if (role === 'T') {
            const res = await axios.post('/course/tea', { teaName: name })
            if (res.data.code === 200) {
                courseListTea.value = res.data.data || []
            }
        }
    } catch (error) {
        console.error(' 获取教师课程失败:', error)
        ElMessage.error(' 获取课程数据失败')
    }
}

const fetchAdminCourses = async () => {
    try {
        if (role === 'A') {
            const res = await axios.post('/course/admin')
            if (res.data.code === 200) {
                courseListAdmin.value = res.data.data || []
            }
        }
    } catch (error) {
        console.error(' 获取教师课程失败:', error)
        ElMessage.error(' 获取课程数据失败')
    }
}


// 学期标签类型 
const getSemesterTagType = (semester) => {
    if (semester.includes('Spring')) return 'success'
    if (semester.includes('Autumn')) return 'warning'
    return 'info'
}

// 学分标签类型
const getCreditTagType = (credit) => {
    if (credit >= 4) return 'danger'
    if (credit >= 3) return 'warning'
    return 'success'
}

// 状态标签类型
const getStatusTagType = (s) => {
    if (s === 'open') return 'primary'
    if (s === 'off') return 'info'
    return ''
}

// 状态文本
const getStatusText = (status) => {
    const statusMap = {
        'open': '进行中',
        'off': '已关闭'
    }
    return statusMap[status] || status
}

onMounted(() => {
    fetchAdminCourses()
    fetchTeacherCourses()
    fetchCourses()
})
</script>

<style scoped lang="scss">
.course-view {
    padding: 20px;
    max-width: 1800px;
    margin: auto;
    margin-top: 30px;
    background-color: #f8fafc;
}

.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 40px;
    margin-bottom: 24px;
    padding: 0 10px;
}

.title {
    display: flex;
    align-items: center;
    font-size: 24px;
    font-weight: 600;
    color: #2c3e50;
    margin: 0;

    .icon {
        margin-right: 12px;
        font-size: 28px;
    }
}

.highlight {
    color: #409EFF;
    font-size: 26px;
    font-weight: 700;
}

.course-card {
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    margin-bottom: 24px;
    height: 800px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: #888 #f1f1f1;
    scrollbar-color: transparent transparent;
    transition: scrollbar-color 0.3s ease;

    :deep(.el-card__body) {
        padding: 20px;
    }
}

.course-card1 {
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    margin-bottom: 24px;
    :deep(.el-card__body) {
        padding: 20px;
    }
}
.course-po{
    height: 540px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: #888 #f1f1f1;
    scrollbar-color: transparent transparent;
    transition: scrollbar-color 0.3s ease;
}
.empty-card {
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    text-align: center;

    .empty-image {
        width: 200px;
        height: 200px;
        object-fit: contain;
    }
}

.column-header {
    display: flex;
    justify-content: center;
    align-items: center;
    font-weight: 500;
    font-size: 14px;

    .el-icon {
        margin-right: 6px;
        font-size: 16px;
        color: #409EFF;
    }
}

:deep(.el-table__cell) {
    text-align: center !important;
}

.summary-section {
    display: flex;
    justify-content: space-around;
    margin-top: 24px;
    padding: 16px;
    background-color: #f5f7fa;
    border-radius: 8px;

    :deep(.el-statistic) {
        text-align: center;

        .el-statistic__head {
            font-size: 14px;
            color: #909399;
            margin-bottom: 8px;
        }

        .el-statistic__content {
            font-size: 24px;
            font-weight: 600;
            color: #409EFF;
        }
    }
}

.semester-tag {
    .el-tag {
        padding: 0 16px;
        height: 36px;
        line-height: 36px;
        font-size: 14px;

        .el-icon {
            margin-right: 6px;
        }
    }
}

:deep(.el-table) {
    .el-table__row {
        transition: all 0.3s;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
    }

    .current-row {
        background-color: rgba(64, 158, 255, 0.1) !important;
    }
}
</style>