<template>
  <el-container class="course-system-container">
    <el-header class="system-header">
      <div class="header-content">
        <h1>🎓 选课系统</h1>
        <div class="user-info">
          <span>{{ name }}</span>
          <el-tag type="success" v-if="role === 'A'">管理</el-tag>
          <el-tag type="success" v-if="role === 'S'">{{ grade }}级 &nbsp;{{ major }}</el-tag>
          <el-tag type="success" v-if="role === 'T'">教师</el-tag>
        </div>
      </div>
    </el-header>

    <el-main v-loading="loading" class="main-content">
      <el-card shadow="hover" class="toolbar-card">
        <div class="toolbar">
          <el-input v-model="searchQuery" placeholder="搜索课程（课程名/教师/课程码）" clearable class="search-input"
            @input="filterCourses">
            <template #prefix>
              <el-icon>
                <Search />
              </el-icon>
            </template>
          </el-input>

          <el-button v-if="role === 'S'" type="primary" @click="dialogVisible = true" class="selected-courses-btn">
            <el-icon>
              <Document />
            </el-icon>
            查看已选课程 ({{ selectedCourses.length }})
          </el-button>
        </div>
      </el-card>

      <!-- 管理员/教师视图：按 S1~S4 分组 -->
      <template v-if="role === 'A' || role === 'T'">
        <template v-if="Object.keys(groupedCourses).length > 0">
          <div v-for="(courses, groupKey) in filteredGroupedCourses" :key="groupKey" class="grouped-course-table">
            <h3 class="group-title">{{ getGradeName(groupKey) }}</h3>
            <el-table :data="courses" stripe border class="course-table"
              :header-cell-style="{ background: '#f5f7fa', fontWeight: 'bold' }">
              <el-table-column prop="courseCode" label="课程码" align="center" sortable />
              <el-table-column prop="courseName" label="课程名" align="center">
                <template #default="scope">
                  <el-tooltip effect="light" placement="top">
                    <template #content>
                      <h4>{{ scope.row.courseName }}</h4>
                      <p>{{ scope.row.description || '暂无课程描述' }}</p>
                    </template>
                    <span class="course-name">{{ scope.row.courseName }}</span>
                  </el-tooltip>
                </template>
              </el-table-column>
              <el-table-column prop="teacherName" label="教师" align="center" />
              <el-table-column prop="time" label="学时" align="center" />
              <el-table-column prop="credit" label="学分" align="center" />
              <el-table-column prop="capacity" label="人数" align="center" />
              <el-table-column prop="stuCount" label="已选人数" align="center" />
              <el-table-column label="操作" align="center" width="120" v-if="role === 'S'">
                <template #default="scope">
                  <el-button
                    :type="isCourseSelected(scope.row) ? 'primary' : (scope.row.courseStatus === 'off' ? 'danger' : 'success')"
                    size="small" :disabled="isCourseSelected(scope.row) || scope.row.courseStatus === 'off'"
                    @click="isCourseSelected(scope.row) || scope.row.courseStatus === 'off' ? null : selectCourse(scope.row)">
                    {{ isCourseSelected(scope.row) ? '已选' : (scope.row.courseStatus === 'off' ? '已 满' : '选课') }}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </template>
        <el-empty v-else description="暂无课程数据" />
      </template>

      <!-- 学生视图：统一展示 -->
      <template v-else>
        <el-card shadow="never" class="table-card">
          <template v-if="filteredCourses.length > 0">
            <el-table :data="filteredCourses" stripe border class="course-table":header-cell-style="{ background: '#f5f7fa', fontWeight: 'bold' }">
              <el-table-column prop="courseCode" label="课程码" align="center" />
              <el-table-column prop="courseName" label="课程名" align="center">
                <template #default="scope">
                  <el-tooltip effect="light" placement="top">
                    <template #content>
                      <h4>{{ scope.row.courseName }}</h4>
                      <p>{{ scope.row.description || '暂无课程描述' }}</p>
                    </template>
                    <span class="course-name">{{ scope.row.courseName }}</span>
                  </el-tooltip>
                </template>
              </el-table-column>
              <el-table-column prop="teacherName" label="教师" align="center" />
              <el-table-column prop="time" label="学时" align="center" />
              <el-table-column prop="credit" label="学分" align="center" />
              <el-table-column prop="capacity" label="人数" align="center" />
              <el-table-column prop="stuCount" label="已选人数" align="center" />
              <el-table-column label="操作" align="center" width="120">
                <template #default="scope">
                  <el-button
                    :type="isCourseSelected(scope.row) ? 'primary' : (scope.row.courseStatus === 'off' ? 'danger' : 'success')"
                    size="small" :disabled="isCourseSelected(scope.row) || scope.row.courseStatus === 'off'"
                    @click="isCourseSelected(scope.row) || scope.row.courseStatus === 'off' ? null : selectCourse(scope.row)">
                    {{ isCourseSelected(scope.row) ? '已选' : (scope.row.courseStatus === 'off' ? '已关闭' : '选课') }}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </template>
          <el-empty v-else description="未找到相关课程" />
        </el-card>
      </template>
    </el-main>

    <!-- 已选课程弹窗 -->
    <el-dialog v-model="dialogVisible" title="📚 已选课程列表" destroy-on-close>
      <el-table :data="selectedCourses" border stripe>
        <el-table-column prop="courseCode" label="课程码" align="center" />
        <el-table-column prop="courseName" label="课程名" align="center" />
        <el-table-column prop="credit" label="学分" align="center" />
        <el-table-column prop="teacherName" label="教师" align="center" />
        <el-table-column label="操作" align="center" width="100">
          <template #default="scope">
            <el-button type="danger" size="small" @click="dropCourse(scope.row)" icon="Delete">
              退课
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="selected-summary">
        <el-tag type="success">已选课程: {{ selectedCourses.length }} 门</el-tag>
        <el-tag type="warning">总学分: {{ totalCredits }} 分</el-tag>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </el-container>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Document, Delete } from '@element-plus/icons-vue'
import axios from 'axios'
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
const selectedSemester = computed(() => userStore.semester)
const dialogVisible = ref(false)
const searchQuery = ref('')
const allCourses = ref([])
const filteredCourses = ref([])
const groupedCourses = ref({})
const selectedCourses = ref([])
const loading = ref(false)
const filteredGroupedCourses = ref({})
const searchKeyword = ref('')

// 登录信息
const grade = sessionStorage.getItem('grade')
const num = sessionStorage.getItem('num')
const major = sessionStorage.getItem('major')
const name = sessionStorage.getItem('name')
const role = sessionStorage.getItem('role')

// 判断课程是否已选
const isCourseSelected = (course) => {
  return selectedCourses.value.some((selected) => selected.courseCode === course.courseCode)
}

// 获取课程数据
const loadAvailableCourses = async () => {
  if (!selectedSemester.value) return
  loading.value = true
  try {
    if (role === 'A' || role === 'T') {
      const res = await axios.post('/stu/se-list', {
        semester: selectedSemester.value
      })
      if (res.data.code === 200) {
        groupedCourses.value = res.data.data
      }
      // console.log(res.data.data)
    } else {
      const res = await axios.post('/stu/selected', {
        grade: grade,
        semester: selectedSemester.value
      })
      if (res.data.code === 200) {
        allCourses.value = res.data.data
        filterCourses()
      }
    }
  } finally {
    loading.value = false
  }
}



const filterCourses = () => {
  if (role === 'A' || role === 'T') {
    // 管理员和教师，过滤 groupedCourses
    const keyword = searchQuery.value.trim().toLowerCase()
    const result = {}
    Object.entries(groupedCourses.value).forEach(([gradeKey, courseList]) => {
      const filtered = courseList.filter(course =>
        course.courseName.toLowerCase().includes(keyword) ||
        course.courseCode.toLowerCase().includes(keyword) ||
        course.teacherName?.toLowerCase().includes(keyword)
      )
      if (filtered.length > 0) {
        result[gradeKey] = filtered
      }
    })
    filteredGroupedCourses.value = result
  } else {
    // 学生，过滤 allCourses
    const keyword = searchQuery.value.trim().toLowerCase()
    filteredCourses.value = allCourses.value.filter(course =>
      course.courseName.toLowerCase().includes(keyword) ||
      course.courseCode.toLowerCase().includes(keyword) ||
      course.teacherName?.toLowerCase().includes(keyword)
    )
  }
}


// 获取已选课程
const selClist = async () => {
  const res = await axios.post('/stu/list', { studentNum: num })
  if (res.data.code === 200) {
    selectedCourses.value = res.data.data
  }
}

// 选课
const selectCourse = async (course) => {
  if (!isCourseSelected(course)) {
    selectedCourses.value.push(course)
    const res = await axios.post('/stu/choose', {
      studentNum: num,
      courseCode: course.courseCode,
      semester:selectedSemester.value
    })
    if (res.data.code === 200) {
      filterCourses()
      ElMessage.success('选课成功')

    } else {
      ElMessage.error('选课失败')
    }
  }
}

// 退课
const dropCourse = async (course) => {
  selectedCourses.value = selectedCourses.value.filter(c => c.courseCode !== course.courseCode)
  const res = await axios.post('/stu/cancel', {
    studentNum: num,
    courseCode: course.courseCode
  })
  if (res.data.code === 200) {
    ElMessage.success('退课成功')
    filterCourses()
  } else {
    ElMessage.error('退课失败')
  }
}

// 年级转换
const getGradeName = (key) => {
  switch (key) {
    case 'S1':
            return '大一春季课程';
        case 'S2':
            return '大二春季课程';
        case 'S3':
            return '大三春季课程';
        case 'S4':
            return '大四春季课程';
        case 'A1':
            return '大一秋季课程';
        case 'A2':
            return '大二秋季课程';
        case 'A3':
            return '大三秋季课程';
        case 'A4':
            return '大四秋季课程';
    default: return '其他'
  }
}

// 总学分
const totalCredits = computed(() =>
  selectedCourses.value.reduce((sum, c) => sum + (parseFloat(c.credit) || 0), 0)
)

onMounted(async () => {
  await userStore.fetchSem()
  await loadAvailableCourses()
  await selClist()
  filteredGroupedCourses.value = groupedCourses.value  // 初始时不过滤
})

watch(selectedSemester, async () => {
  await loadAvailableCourses()
})
watch(searchKeyword, filterCourses)

</script>


<style scoped>
.course-system-container {
  background-color: #f8fafc;
}

.system-header {
  background: linear-gradient(135deg, #409EFF 0%, #337ecc 100%);
  width: 100%;
  height: auto;
  padding: 15px 0;
  color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-content {
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.header-content h1 {
  margin: 0;
  font-size: 26px;
  font-weight: 600;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
}

.main-content {
  margin: 20px auto;
  padding: 0 15px;
}

.toolbar-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-input {
  width: 980px;
}

.selected-courses-btn {
  transition: all 0.3s ease;
}

.selected-courses-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(64, 158, 255, 0.3);
}

.table-card {
  border-radius: 8px;
  overflow: hidden;
}

.course-table {
  border-radius: 8px;
  /* overflow: hidden; */
  margin-bottom: 20px;
}

.course-table :deep(.el-table__row:hover) {
  background-color: #ecf5ff !important;
  cursor: pointer;
}

.course-name {
  color: #409EFF;
  font-weight: 500;
  cursor: pointer;
}

.course-name:hover {
  text-decoration: underline;
}

.course-tooltip {
  max-width: 300px;
  padding: 10px;
}

.course-tooltip h4 {
  margin-top: 0;
  color: #409EFF;
}

.action-btn {
  transition: all 0.2s ease;
}

.action-btn:not(.is-disabled):hover {
  transform: scale(1.05);
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.selected-summary {
  margin-top: 20px;
  display: flex;
  gap: 15px;
  justify-content: center;
}

@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }

  .search-input {
    width: 100%;
  }

  .header-content {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
}
</style>