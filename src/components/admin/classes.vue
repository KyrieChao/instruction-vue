<template>
  <div class="class-container">
    <!-- 页面标题和搜索区域 -->
    <header class="header">
      <h1 class="title">班级管理系统</h1>
      <div class="action-bar">
        <div class="search-area">
          <el-input v-model="searchQuery" placeholder="搜索班级名称或专业..." clearable @input="handleSearch"
            @clear="handleSearch">
            <template #prefix>
              <el-icon>
                <Search />
              </el-icon>
            </template>
          </el-input>
        </div>
        <el-button type="primary" @click="showAddDialog" class="add-button">
          <el-icon>
            <Plus />
          </el-icon> 新增班级
        </el-button>
      </div>
      <!-- <div class="filter-area">
        <el-select v-model="gradeFilter" placeholder="选择年级" clearable @change="fetchClasses">
          <el-option v-for="grade in gradeOptions" :key="grade" :label="grade" :value="grade" />
        </el-select>
        <el-select v-model="deptFilter" placeholder="选择学院" clearable @change="fetchClasses">
          <el-option v-for="dept in deptOptions" :key="dept.deptCode" :label="dept.deptName" :value="dept.deptCode" />
        </el-select>
        <el-select v-model="majorFilter" placeholder="选择专业" clearable @change="fetchClasses">
          <el-option v-for="major in filteredMajors" :key="major.major" :label="major.majorName" :value="major.major" />
        </el-select>
      </div> -->
    </header>

    <!-- 统计卡片 -->
    <div class="stats-container">
      <div class="stat-card">
        <div class="stat-number">{{ total }}</div>
        <div class="stat-label">总班级数</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ uniqueMajors }}</div>
        <div class="stat-label">专业数量</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ uniqueGrades }}</div>
        <div class="stat-label">年级数量</div>
      </div>
    </div>

    <!-- 班级列表 -->
    <div class="class-list">
      <div v-for="cls in classList" :key="cls.classCode" class="class-card">
        <div class="class-header">
          <span class="class-code">{{ cls.classCode }}</span>
          <el-tag :style="{ backgroundColor: getDeptColor(cls.deptCode), color: '#fff' }" effect="dark">
            {{ getDeptName(cls.deptCode) }}
          </el-tag>

        </div>
        <div class="class-body">
          <h3>{{ cls.className }}</h3>
          <div class="class-info">
            <div class="info-item">
              <el-icon>
                <User />
              </el-icon>
              <span>年级: {{ cls.grade }}级</span>
            </div>
            <div class="info-item">
              <el-icon>
                <School />
              </el-icon>
              <span>专业: {{ cls.majorName }}</span>
            </div>
          </div>
        </div>
        <div class="class-actions">
          <el-button type="primary" size="small" plain @click="showEditDialog(cls)">
            <el-icon>
              <Edit />
            </el-icon> 编辑
          </el-button>
          <el-button type="danger" size="small" plain @click="confirmDelete(cls)">
            <el-icon>
              <Delete />
            </el-icon> 删除
          </el-button>
          <el-button type="success" size="small" plain @click="viewStudents(cls)">
            <el-icon>
              <View />
            </el-icon> 查看
          </el-button>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize" :total="total"
        :page-sizes="[5, 10, 20, 50]" layout="total, sizes, prev, pager, next, jumper" background
        @size-change="handleSizeChange" @current-change="handleCurrentChange" />
    </div>

    <!-- 添加/编辑班级对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" :rules="rules" ref="classForm" label-width="100px">
        <el-form-item label="所属学院" prop="deptCode">
          <el-select v-model="form.deptCode" placeholder="选择学院" @change="updateMajors">
            <el-option v-for="dept in deptOptions" :key="dept.deptCode" :label="dept.deptName" :value="dept.deptCode" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属专业" prop="major">
          <el-select v-model="form.major" placeholder="选择专业">
            <el-option v-for="major in majorOptions" :key="major.code" :label="major.name" :value="major.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="年级" prop="grade">
          <el-input-number v-model="form.grade" :min="2000" :max="21000" placeholder="如: 2025" />
        </el-form-item>
        <el-form-item label="班级名称" prop="className">
          <el-input v-model="form.className" placeholder="如: 计科一班" />
        </el-form-item>
        <el-form-item label="辅导员" prop="headTeacher">
          <el-input v-model="form.headTeacher" placeholder="导员姓名或者教师编号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted ,watch } from 'vue'
import { Search, Plus, Edit, Delete, View, User, School } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usedept } from '@/stores/departments'
import { useClass } from '@/stores/classes'
import { useRouter } from 'vue-router'
const router = useRouter()
// 响应式数据
const classList = ref([])
const classList1 = ref([])
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)
const total1 = ref(0)

const dept = usedept()
const classes = useClass()
// 对话框相关 
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEditMode = ref(false)
const po = ref('')
const form = ref({
  classCode: '',
  className: '',
  major: '',
  grade: '',
  deptCode: '',
  majorName: '',
  headTeacher: ''
})
// 模拟学院和专业数据
const deptOptions = ref([]);
const majorOptions = ref([])


async function getDeptOptions() {
  const res = await dept.Department()
  if (res.code == 200) {
    deptOptions.value = res.data;
  }
}
watch(() => form.value.deptCode, async (newDeptCode) => {
  po.value = newDeptCode;
  await getMajor(po.value);
  // console.log('学院选择变化:', newDeptCode,po);
});

async function getMajor(deptCode) {
  const res = await classes.major({deptCode})
  if (res.code == 200) {
    // console.log(res.data)
    majorOptions.value = res.data;
  }
}

const uniqueMajors = computed(() => {
  const majors = new Set()
  classList1.value.forEach(cls => majors.add(cls.major))
  return majors.size
})

const uniqueGrades = computed(() => {
  const grades = new Set()
  classList1.value.forEach(cls => grades.add(cls.grade))
  return grades.size
})

async function OP() {
  const res = await classes.classO()
    if (res.code == 200) {
    // console.log(res.data)
    classList1.value = res.data.records
    total1.value = res.data.total
  }
}
// 方法 
const fetchClasses = async () => {
  const res = await classes.class({
    page: currentPage.value,
    size: pageSize.value,
    keyword: searchQuery.value
  })
  if (res.code == 200) {
    // console.log(res.data)
    classList.value = res.data.records
    total.value = res.data.total
  } else {
    ElMessage.error(' 获取班级数据失败')
    console.error(' 获取班级数据失败:', error)
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchClasses()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  fetchClasses()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchClasses()
}
/**
 * 
 * @param code 随机颜色生成
 */
const generateUniqueColorFromCode = (code) => {
  let hash = 0;
  // 计算一个基于 code 的哈希值
  for (let i = 0; i < code.length; i++) {
    hash = code.charCodeAt(i) + ((hash << 5) - hash);
  }

  // 用哈希值生成 RGB 颜色
  let r = (hash & 0xFF0000) >> 16;
  let g = (hash & 0x00FF00) >> 8;
  let b = (hash & 0x0000FF);

  // 引入随机因子使得颜色更多样化
  r = (r + Math.floor(Math.random() * 100)) % 256;
  g = (g + Math.floor(Math.random() * 100)) % 256;
  b = (b + Math.floor(Math.random() * 100)) % 256;

  // 保证颜色不为黑色，并增加亮度
  r = Math.min(255, r + 100);  // 增加红色通道的亮度
  g = Math.min(255, g + 100);  // 增加绿色通道的亮度
  b = Math.min(255, b + 100);  // 增加蓝色通道的亮度

  // 保证 RGB 的每个值都在 100 以上，避免深色
  r = Math.max(r, 100);
  g = Math.max(g, 100);
  b = Math.max(b, 100);

  return `rgb(${r}, ${g}, ${b})`;  // 返回 RGB 颜色值
}
/**
 * 
 * @param deptCode 上色
 */
const getDeptColor = (deptCode) => {
  return generateUniqueColorFromCode(deptCode);
}

const getDeptName = (deptCode) => {
  const dept = deptOptions.value.find(d => d.deptCode === deptCode)
  return dept ? dept.deptName : '未知学院'
}

const showAddDialog = () => {
  dialogTitle.value = '新增班级'
  isEditMode.value = false
  form.value = {
    className: '',
    major: '',
    grade: 2025,
    deptCode: '',
    headTeacher: ''
  }
  dialogVisible.value = true
}

const showEditDialog = (cls) => {
  dialogTitle.value = '编辑班级'
  isEditMode.value = true
  form.value = { ...cls }
  dialogVisible.value = true
}

const updateMajors = () => {
  form.value.major = ''
}

const handleSubmit = async () => {
  try {
    if (isEditMode.value) {
      const res = await classes.setClass(form.value)
      if (res.code == 200) {
        ElMessage.success(' 班级信息更新成功')
      }
    } else {
      const res = await classes.addClass(form.value)
      if (res.code == 200) {
        ElMessage.success(' 班级添加成功')
      }
    }
    dialogVisible.value = false
    fetchClasses()
  } catch (error) {
    ElMessage.error(' 操作失败')
    console.error(' 操作失败:', error)
  }
}

const confirmDelete = (cls) => {
  ElMessageBox.confirm(
    `确定要删除班级 "${cls.className}"  吗？此操作不可恢复`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const res = await classes.delClass(cls)
      if (res.code == 200) {
        ElMessage.success(' 班级删除成功')
      }
      fetchClasses()
    } catch (error) {
      ElMessage.error(' 删除失败')
      console.error(' 删除失败:', error)
    }
  }).catch(() => { })
}

const viewStudents = (cls) => {
  ElMessage.success(` 查看 ${cls.classCode}  的列表`)
  router.push({ path: '/admin/cohort', query: { classCode: cls.classCode } })
}

// 表单验证规则
const rules = {
  classCode: [
    { required: true, message: '请输入班级代码', trigger: 'blur' },
    { pattern: /^[a-z0-9-]+$/, message: '班级代码格式不正确', trigger: 'blur' }
  ],
  className: [
    { required: true, message: '请输入班级名称', trigger: 'blur' }
  ],
  deptCode: [
    { required: true, message: '请选择学院', trigger: 'change' }
  ],
  major: [
    { required: true, message: '请选择专业', trigger: 'change' }
  ],
  grade: [
    { required: true, message: '请输入年级', trigger: 'blur' },
    { pattern: /^\d{4}$/, message: '年级格式为4位数字', trigger: 'blur' }
  ]
}

// 初始化 
onMounted(() => {
  fetchClasses()
  getDeptOptions()
  getMajor()
  updateMajors()
  OP()
})
</script>

<style scoped>
.class-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', Arial, sans-serif;
}

.header {
  margin-bottom: 30px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.title {
  color: #303133;
  margin-bottom: 20px;
  font-size: 28px;
  font-weight: 600;
  text-align: center;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-area {
  width: 300px;
}

.add-button {
  height: 40px;
}

.filter-area {
  display: flex;
  gap: 15px;
  margin-top: 20px;
}

.filter-area .el-select {
  width: 200px;
}

.stats-container {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  flex: 1;
  background: white;
  border-radius: 10px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 10px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.class-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.class-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
}

.class-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

.class-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.class-code {
  font-size: 14px;
  color: #909399;
}

.class-body {
  padding: 15px;
  flex: 1;
}

.class-body h3 {
  margin: 0 0 15px;
  font-size: 18px;
  color: #303133;
}

.class-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
}

.info-item .el-icon {
  color: #409EFF;
}

.class-actions {
  display: flex;
  justify-content: flex-end;
  padding: 15px;
  border-top: 1px solid #f0f0f0;
  gap: 10px;
}

.pagination {
  margin: 30px 0;
  display: flex;
  justify-content: center;
}

@media (max-width: 768px) {
  .action-bar {
    flex-direction: column;
    gap: 15px;
  }

  .search-area {
    width: 100%;
  }

  .filter-area {
    flex-direction: column;
  }

  .filter-area .el-select {
    width: 100%;
  }

  .stats-container {
    flex-direction: column;
  }

  .class-list {
    grid-template-columns: 1fr;
  }
}
</style>