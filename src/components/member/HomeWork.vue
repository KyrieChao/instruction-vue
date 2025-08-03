<template>
  <div class="container">

    <div class="homework-container" v-if="role=='A'">
      <h1>作业列表</h1>
      <el-table :data="works" stripe border style="width: 120%" class="homework-table"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266'}">
        <!-- 序号列 -->
        <el-table-column type="index" label="序号" align="center" width="120">
          <template #header>
            <span class="column-header">
              <el-icon>
                <List />
              </el-icon> 序号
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
          <template #default="{ row }">
            <div class="course-cell">
              <span class="course-name">{{ row.courseName }}</span>
              <el-tag size="small" effect="plain">{{ row.courseCode }}</el-tag>
            </div>
          </template>
        </el-table-column>

        <!-- 作业标题列 -->
        <el-table-column prop="title" label="作业标题"  align="center">
          <template #header>
            <span class="column-header">
              <el-icon>
                <Document />
              </el-icon> 作业标题
            </span>
          </template>
        </el-table-column>

        <!-- 作业内容列 -->
        <el-table-column prop="content" label="作业内容"  align="center">
          <template #header>
            <span class="column-header">
              <el-icon>
                <EditPen />
              </el-icon> 作业内容
            </span>
          </template>
        </el-table-column>

        <!-- 教师信息列 -->
        <el-table-column label="任课教师"  align="center">
          <template #header>
            <span class="column-header">
              <el-icon>
                <User />
              </el-icon> 任课教师
            </span>
          </template>
          <template #default="{ row }">
            <div class="teacher-cell">
              <span>{{ row.teaName }}</span>
              <div class="teacher-id">{{ row.teaNum }}</div>
            </div>
          </template>
        </el-table-column>

        <!-- 发布时间列 -->
        <el-table-column prop="time" label="发布时间" align="center">
          <template #header>
            <span class="column-header">
              <el-icon>
                <Clock />
              </el-icon> 发布时间
            </span>
          </template>
          <template #default="{ row }">
            {{ row.time }}
          </template>
        </el-table-column>

        <!-- 截止时间列 -->
        <el-table-column prop="deadline" label="截止时间" align="center">
          <template #header>
            <span class="column-header">
              <el-icon>
                <AlarmClock />
              </el-icon> 截止时间
            </span>
          </template>
          <template #default="{ row }">
            <span :class="{ 'deadline-urgent': isUrgent(row.deadline) }">
              {{ row.deadline }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 教师界面 -->
    <div v-if="role === 'T'" class="teacher-view">
      <div class="homework-list-section">
        <div class="header">
          <h2><i class="fas fa-tasks"></i> 作业管理</h2>
          <button class="primary-btn" @click="showAddDialog = true">
            <i class="fas fa-plus"></i> 发布新作业
          </button>
        </div>

        <div class="search-bar">
          <input v-model="searchQuery" placeholder="搜索作业..." />
          <button class="search-btn" @click="listHomeWorks">
            <i class="fas fa-search"></i>
          </button>
        </div>

        <div v-if="loading" class="loading-spinner">
          <i class="fas fa-spinner fa-spin"></i> 加载中...
        </div>

        <div v-else>
          <div v-if="works.length === 0" class="no-data">
            <i class="fas fa-inbox"></i>
            <p>暂无作业</p>
          </div>

          <div v-else class="homework-grid">
            <div v-for="work in filteredWorks" :key="work.id" class="homework-card" @click="showStudents(work)">
              <div class="card-header">
                <h3>{{ work.title }}</h3>
                <span class="badge" :class="work.courseName.toLowerCase().replace('  ', '-')">
                  {{ work.courseName }}
                </span>
              </div>
              <div class="card-body">
                <p>{{ work.content }}</p>
              </div>
              <div class="card-footer">
                <span><i class="fas fa-calendar-alt"></i> {{ formatDate(work.time) }}</span>
                <span> <i class="fas fa-book"></i>{{ work.courseName }}</span>
                <span><i class="fas fa-user-tie"></i> {{ work.teaName }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 学生界面 -->
    <div v-else class="student-view" v-if="role == 'S'">
      <div class="course-list-section">
        <h2><i class="fas fa-book"></i> 我的课程</h2>
        <div v-if="loading" class="loading-spinner">
          <i class="fas fa-spinner fa-spin"></i> 加载中...
        </div>
        <div v-else>
          <div v-if="courses.length === 0" class="no-data">
            <i class="fas fa-inbox"></i>
            <p>暂无课程信息</p>
          </div>
          <div class="course-list-wrapper">
            <ul class="course-list">
              <li v-for="course in courses" :key="course.courseCode"
                :class="{ 'active': selectedCourse === course.courseName }" @click="selectCourse(course)">
                <div class="course-info">
                  <h4>{{ course.courseName }}</h4>
                  <p><i class="fas fa-chalkboard-teacher"></i> {{ course.teacherName }}</p>
                </div>
                <i class="fas fa-chevron-right"></i>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="student-homework-section">
        <div class="header">
          <h2><i class="fas fa-tasks"></i> 作业列表</h2>
          <button class="refresh-btn" @click="listHomeWorks" v-if="selectedCourse">
            <i class="fas fa-sync-alt"></i> 刷新
          </button>
        </div>

        <div v-if="selectedCourse">
          <div class="course-header">
            <h3>{{ selectedCourse }}</h3>
          </div>

          <div v-if="homeworkLoading" class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i> 加载中...
          </div>

          <div v-else>

            <div v-if="works.length === 0" class="no-data">
              <i class="fas fa-inbox"></i>
              <p>当前课程暂无作业</p>
            </div>

            <div v-else class="homework-list">
              <div class="course-wrapper">
                <div v-for="work in works" :key="work.id" class="homework-item">
                  <div class="homework-header">
                    <h4>{{ work.title }}</h4>
                    <span class="due-date">
                      <i class="fas fa-clock"></i> 截止日期: {{ formatDate(work.deadline) || '无' }}
                    </span>
                  </div>
                  <div class="homework-content">
                    <p>{{ work.content }}</p>
                  </div>
                  <div class="homework-footer">
                    <span><i class="fas fa-user-tie"></i> {{ work.teaName }}</span>
                    <!-- <span><i class="fas fa-calendar-alt"></i> {{ formatDate(work.time) }}</span> -->
                    <el-button type="primary" style="width: 120px;" @click="open(work)">提交</el-button>
                  </div>
                  <!-- 分数显示部分 -->
                  <div class="homework-score" v-if="scores[work.id] !== undefined && scores[work.id] !== null">
                    <i class="fas fa-star"></i> 分数: {{ scores[work.id] }}
                  </div>
                  <div class="homework-score" v-else>
                    <i class="fas fa-star"></i> 暂无分数
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="no-data select-course">
          <i class="fas fa-hand-pointer"></i>
          <p>请从左侧选择课程查看作业</p>
        </div>
      </div>
    </div>

    <!-- 添加作业弹窗 -->
    <div v-if="showAddDialog" class="modal-overlay" @click.self="showAddDialog = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3><i class="fas fa-pen-alt"></i> 发布新作业</h3>
          <button class="close-btn" @click="showAddDialog = false">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body">
          <form @submit.prevent="addHomeWork">
            <div class="form-group">
              <label><i class="fas fa-book"></i> 课程名称</label>
              <select v-model="homeWork.courseName" required>
                <option value="">请选择课程</option>
                <option v-for="course in teacherCourses" :value="course.courseName" :key="course.courseName">
                  {{ course.courseName }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label><i class="fas fa-heading"></i> 作业标题</label>
              <input v-model="homeWork.title" required placeholder="请输入作业标题" />
            </div>

            <div class="form-group">
              <label><i class="fas fa-align-left"></i> 作业内容</label>
              <textarea v-model="homeWork.content" required placeholder="请输入作业详细内容..."></textarea>
            </div>

            <div class="form-group">
              <label><i class="fas fa-clock"></i> 截止日期</label>
              <input type="datetime-local" v-model="homeWork.deadline" />
            </div>

            <div class="form-actions">
              <button type="button" class="cancel-btn" @click="showAddDialog = false">
                取消
              </button>
              <button type="submit" class="submit-btn" :disabled="isSubmitting1">
                <i class="fas fa-paper-plane"></i> 发布作业
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- 学生列表弹窗 -->
    <div v-if="showStudentDialog" class="modal-overlay" @click.self="showStudentDialog = false">
      <div class="modal-content student-modal">
        <div class="modal-header">
          <h3><i class="fas fa-users"></i> {{ selectedHomework?.title }} - 学生提交情况</h3>
          <button class="close-btn" @click="showStudentDialog = false">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body">
          <div class="student-stats">
            <div class="stat-card">
              <div class="stat-value">{{ studentList.length }}</div>
              <div class="stat-label">总学生数</div>
            </div>
            <div class="stat-card submitted">
              <div class="stat-value">{{ submittedCount }}</div>
              <div class="stat-label">已提交</div>
            </div>
            <div class="stat-card unsubmitted">
              <div class="stat-value">{{ unsubmittedCount }}</div>
              <div class="stat-label">未提交</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ averageScore }}</div>
              <div class="stat-label">平均分</div>
            </div>
          </div>

          <!-- <div class="student-search">
            <input v-model="studentSearch" placeholder="搜索学生姓名或学号..." />
          </div> -->

          <div class="student-list-container">
            <table class="student-list">
              <thead>
                <tr>
                  <!-- <th>学号</th> -->
                  <th>姓名</th>
                  <th>作业标题</th>
                  <th>提交状态</th>
                  <th>提交时间</th>
                  <th>分数</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="student in filteredStudents" :key="student.id">
                  <!-- <td>{{ student.studentNum }}</td> -->
                  <td>{{ student.studentName }}</td>
                  <td>{{ student.homeworkTitle }}</td>
                  <td>
                    <span :class="{ 'status-submitted': student.submitted, 'status-unsubmitted': !student.submitted }">
                      {{ student.submitted ? '已提交' : '未提交' }}
                    </span>
                  </td>
                  <td>{{ student.submitted ? formatDate(student.submitTime) : '-' }}</td>
                  <td>{{ student.score !== null ? student.score : '-' }}</td>
                  <td>
                    <button v-if="student.submitted" class="view-btn" @click="viewSubmission(student)">
                      <i class="fas fa-eye"></i> 查看
                    </button>
                    <button v-else class="remind-btn" @click="remindStudent(student)">
                      <i class="fas fa-bell"></i> 提醒
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- 作业详情弹窗 -->
    <div v-if="showSubmissionDialog" class="modal-overlay" @click.self="showSubmissionDialog = false">
      <div class="modal-content submission-modal">
        <div class="modal-header">
          <h3><i class="fas fa-file-alt"></i> {{ selectedStudent?.studentName }} 的作业提交</h3>
          <button class="close-btn" @click="showSubmissionDialog = false">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body">
          <div class="submission-info">
            <!-- <div class="info-row">
              <span class="info-label">学号:</span>
              <span class="info-value">{{ selectedStudent?.studentNum }}</span>
            </div> -->
            <div class="info-row">
              <span class="info-label">姓名:</span>
              <span class="info-value">{{ selectedStudent?.studentName }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">作业标题:</span>
              <span class="info-value">{{ selectedStudent?.homeworkTitle }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">提交时间:</span>
              <span class="info-value">{{ formatDate(selectedStudent?.submitTime) }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">分数:</span>
              <span class="info-value">
                <input v-if="role === 'T'" type="number" v-model="tempScore" min="0" max="100" />
                <span v-else>{{ selectedStudent?.score ?? '未评分' }}</span>
              </span>
            </div>
          </div>

          <div class="submission-content">
            <h4>作业内容:</h4>
            <div class="content-box" v-html="submissionContent"></div>
          </div>

          <div class="submission-actions" v-if="role === 'T'">
            <button class="cancel-btn" @click="showSubmissionDialog = false">
              取消
            </button>
            <button class="submit-btn" @click="saveScore">
              <i class="fas fa-save"></i> 保存评分
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 学生提交作业弹窗 -->
    <div v-if="showDialog" class="modal-overlay" @click.self="closeDialog">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ currentWork?.title }}</h3>
          <button @click="closeDialog" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body">
          <el-input type="textarea" v-model="content" :rows="8" placeholder="请输入作业内容..." resize="none"
            class="content-textarea"></el-input>

          <div class="actions">
            <el-button @click="closeDialog" style="width: 80px; margin-top: 20px;">取消</el-button>
            <el-button type="primary" style="width: 120px;margin-top: 20px;" @click="submit" :loading="isSubmitting">
              {{ content ? '保存修改' : '提交作业' }}
            </el-button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { ElMessage } from 'element-plus'
const name = sessionStorage.getItem('name');
const role = sessionStorage.getItem('role');
const num = sessionStorage.getItem('num');

// 状态管理
const loading = ref(true);
const homeworkLoading = ref(false);
const courses = ref([]);
const teacherCourses = ref([]);
const selectedCourse = ref(null);
const searchQuery = ref('');
const studentSearch = ref('');
const works = ref([]);
const studentList = ref([]);

// 作业相关 
const homeWork = ref({
  courseName: '',
  teaName: name,
  title: '',
  content: '',
  deadline: ''
});

// 弹窗控制 
const showAddDialog = ref(false);
const showStudentDialog = ref(false);
const showSubmissionDialog = ref(false);
const selectedHomework = ref(null);
const selectedStudent = ref(null);
const tempScore = ref(null);
const scores = ref({})

// 弹窗状态 - 确保使用统一的showDialog变量 
const showDialog = ref(false)
const isSubmitting = ref(false)
const content = ref('')
const currentWork = ref(null)
const isSubmitting1 = ref(false)

const submissionContent = ref('')
// 计算属性
const filteredWorks = computed(() => {
  if (!searchQuery.value) return works.value;
  const query = searchQuery.value.toLowerCase();
  return works.value.filter(work =>
    work.title.toLowerCase().includes(query) ||
    work.courseName.toLowerCase().includes(query)
  );
});

const isUrgent = (deadline) => {
  const deadlineDate = new Date(deadline)
  const now = new Date()
  const diffTime = deadlineDate - now
  const diffDays = diffTime / (1000 * 60 * 60 * 24)
  return diffDays <= 3
}

const filteredStudents = computed(() => {
  if (!studentSearch.value) return studentList.value;
  const query = studentSearch.value.toLowerCase();
  return studentList.value.filter(student =>
    student.studentName.toLowerCase().includes(query) ||
    student.studentNum.toLowerCase().includes(query)
  );
});

const submittedCount = computed(() => {
  return studentList.value.filter(s => s.submitted).length;
});

const unsubmittedCount = computed(() => {
  return studentList.value.filter(s => !s.submitted).length;
});

const averageScore = computed(() => {
  const submitted = studentList.value.filter(s => s.submitted && s.score !== null);
  return submitted.length > 0
    ? (submitted.reduce((sum, s) => sum + s.score, 0) / submitted.length).toFixed(1)
    : '-';
});

// 方法 
const addHomeWork = async () => {
  try {
    if (isSubmitting1.value) return; // 如果已经在提交中，直接返回
    isSubmitting1.value = true; // 设置提交状态为 true
    const response = await axios.post('/home/add', {
      courseName: homeWork.value.courseName,
      teaName: name,
      title: homeWork.value.title,
      content: homeWork.value.content,
      deadline: homeWork.value.deadline
    });
    ElMessage.success(response.data.msg);
    homeWork.value = {
      courseName: '',
      teaName: name,
      title: '',
      content: '',
      deadline: ''
    };
    showAddDialog.value = false;
    listHomeWorks();
  } catch (error) {
    console.error(error);
    alert('添加作业失败');
  } finally {
    isSubmitting1.value = false;
  }
};

async function teaCor() {
  const res = await axios.post('/course/tea', { teaName: name })
  if (res.data.code == 200) {
    const courses = res.data.data.map(item => ({
      courseCode: item.courseCode,
      courseName: item.courseName,
    }));
    teacherCourses.value = courses;
  }
};

const fetchScore = async (id) => {
  try {
    const res = await axios.post('/home/se-score', {
      homeworkId: id,
      studentNum: num
    })
    if (res.data.code == 200) {
      scores.value[id] = res.data.data
    }
  } catch (error) {
  }
};

async function listCourse() {
  try {
    loading.value = true;
    const res = await axios.post('/stu/list', { studentNum: num });
    if (res.data.code == 200) {
      courses.value = res.data.data;
    }
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const selectCourse = (course) => {
  selectedCourse.value = course.courseName;
  listHomeWorks();
};
const listHomeWorks = async () => {
  try {
    homeworkLoading.value = true;
    let response;
    if (role == 'A') {
      console.log(role)
      response = await axios.post('/home/list', { teaNum: role });
    } else if (role === 'T') {
      response = await axios.post('/home/list', { teaName: name });
    } else if (role === 'S') {
      if (!selectedCourse.value) return;
      response = await axios.post('/home/stu-list', { courseName: selectedCourse.value });
    }


    if (response && response.data.code === 200) {
      works.value = response.data.data;
    }
    // 获取每个作业的分数
    await Promise.all(works.value.map(work => fetchScore(work.id)))
  } catch (error) {
    console.error(error);
    alert('获取作业列表失败');
  } finally {
    homeworkLoading.value = false;
  }
};
console.log(role, works.value)
const showStudents = async (homework) => {
  try {
    selectedHomework.value = homework;
    const res = await axios.post('/home/v-work-status', { courseName: homework.courseName, homeworkTitle: homework.title })
    if (res.data.code == 200) {
      studentList.value = res.data.data.map(item => ({
        id: item.homeworkId,
        studentNum: item.studentNum,
        studentName: item.studentName,
        submitted: item.homeworkStatus === 'submitted',
        submitTime: item.time,
        homeworkTitle: item.homeworkTitle,
        score: item.score,
        courseName: item.courseName
      }));
    }
    showStudentDialog.value = true;
  } catch (error) {
    console.error(error);
    alert('获取学生列表失败');
  }
};

const viewSubmission = async (student) => {
  try {
    selectedStudent.value = student;
    tempScore.value = student.score;
    if (student.submitted) {
      const res = await axios.post('/home/content', {
        homeworkId: student.id,
        studentNum: student.studentNum
      });

      if (res.data.code === 200) {
        submissionContent.value = res.data.data;
        // console.log(student, res.data.data)
      } else {
        submissionContent.value = '<p>无法加载作业内容</p>';
      }
    } else {
      submissionContent.value = '<p>该学生尚未提交作业</p>';
    }
    showSubmissionDialog.value = true;
    showStudentDialog.value = false;
  } catch (error) {
    console.error('Error  fetching submission content:', error);
    submissionContent.value = '<p>加载作业内容时出错</p>';
    showSubmissionDialog.value = true;
    showStudentDialog.value = false;
  }
};

const remindStudent = async (student) => {
  const c = student.homeworkTitle + ' ' + student.studentName + ' 提醒！';
  // console.log(student)
  const res = await axios.post('/mess/add', {
    senderNum: num,
    receiverNum: student.studentNum,
    content: c
  })
  if (res.data.code == 200) {
    ElMessage.success(c)
  } else {
    ElMessage.error('失败！')
  }
  // console.log(student)
};

const saveScore = async () => {
  try {
    const response = await axios.put('/home/score', {
      homeworkId: selectedStudent.value.id,
      studentNum: selectedStudent.value.studentNum,
      score: tempScore.value
    });
    // console.log(selectedStudent.value.id, selectedStudent.value.studentNum, tempScore.value)
    if (response.data.code === 200) {
      const student = studentList.value.find(s =>
        s.studentNum === selectedStudent.value.studentNum &&
        s.homeworkId === selectedStudent.value.homeworkId
      );
      if (student) {
        student.score = tempScore.value;
      }
      showSubmissionDialog.value = false;
      showStudentDialog.value = true;
      ElMessage.success('分数保存成功');
    } else {
      ElMessage.error('分数保存失败: ' + response.data.msg);
    }
  } catch (error) {
    ElMessage.error('分数保存失败，请重试');
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString();
};
// 打开弹窗 
const open = async (work) => {
  currentWork.value = work
  const res = await axios.post('/home/content', {
    homeworkId: work.id,
    studentNum: num,
  })
  if (res.data.code == 200) {
    content.value = res.data.data || ''
  }

  showDialog.value = true
  // console.log(' 弹窗已打开', work)  // 调试用
};

// 关闭弹窗 
const closeDialog = () => {
  showDialog.value = false
};

// 提交作业 
const submit = async () => {
  if (!content.value.trim()) {
    ElMessage.warning(' 请输入作业内容')
    return
  }

  isSubmitting.value = true
  // console.log(currentWork.value.id,num,content.value)
  try {
    const res = await axios.post('/home/se-work', {
      homeworkId: currentWork.value.id,
      studentNum: num,
      content: content.value
    })

    if (res.data.code === 200) {
      ElMessage.success(' 提交成功')
      closeDialog()
      // 更新本地数据
      if (currentWork.value.content) {
        currentWork.value.content = content.value
      } else {
        // 如果是首次提交，刷新列表
        listHomeWorks()
      }
    } else {
      ElMessage.error(res.data.msg || '提交失败')
    }
  } catch (error) {
    console.error(' 提交失败:', error)
    ElMessage.error(' 提交失败，请重试')
  } finally {
    isSubmitting.value = false
  }
};
// 生命周期钩子 
onMounted(async () => {
  await listCourse();
  if (role === 'T') {
    listHomeWorks();
  }
  teaCor()
  listHomeWorks()
});
</script>

<style>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css');
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap');
</style>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Poppins', sans-serif;
}

.container {
  height: 95vh;
  background-color: #f5f7fa;
  padding: 20px;
}

.teacher-view {
  max-width: 1800px;
  margin: 30px auto;
}

/* 头部样式 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.header h2 {
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 按钮样式 */
.primary-btn {
  padding: 10px 20px;
  background-color: #4e73df;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.3s;
}

.primary-btn:hover {
  background-color: #3b5cb8;
}

.refresh-btn {
  padding: 8px 15px;
  background-color: #f8f9fc;
  color: #4e73df;
  border: 1px solid #d1d3e2;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.3s;
}

.refresh-btn:hover {
  background-color: #e9ecef;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  margin-bottom: 20px;
}

.search-bar input {
  flex: 1;
  padding: 10px 15px;
  border: 1px solid #ddd;
  border-radius: 4px 0 0 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.search-bar input:focus {
  border-color: #4e73df;
  outline: none;
}

.search-btn {
  padding: 0 15px;
  background-color: #4e73df;
  color: white;
  border: none;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
  transition: background-color 0.3s;
}

.search-btn:hover {
  background-color: #3b5cb8;
}

/* 作业卡片网格 */
.homework-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.homework-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  padding: 20px;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.homework-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.card-header h3 {
  font-weight: 500;
  color: #333;
  flex: 1;
}

.badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  color: white;
  margin-left: 10px;
}

.badge.data-structures {
  background-color: #4e73df;
}

.badge.algorithm-analysis {
  background-color: #1cc88a;
}

.badge.database-systems {
  background-color: #f6c23e;
}

.card-body p {
  color: #666;
  margin-bottom: 15px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
}

.card-footer i {
  margin-right: 5px;
}

/* 学生视图布局 */
.student-view {
  display: flex;
  gap: 20px;
}

.student-homework-section {
  flex: 1;
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.course-list-section {
  width: 300px;
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  height: 900px;
}

.course-list-wrapper {
  width: 100%;
  height: 780px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #888 #f1f1f1;
  scrollbar-color: transparent transparent;
  /* 默认滚动条颜色透明（隐藏） */
  transition: scrollbar-color 0.3s ease;
  /* 滚动条颜色渐变过渡 */
}

.course-wrapper {
  width: 1000px;
  height: 780px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #888 #f1f1f1;
  scrollbar-color: transparent transparent;
  /* 默认滚动条颜色透明（隐藏） */
  transition: scrollbar-color 0.3s ease;
  /* 滚动条颜色渐变过渡 */
}

/* 课程列表样式 */
.course-list {
  display: flex;
  flex-direction: column;
}

.course-list li {
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: background-color 0.3s;
}

.course-list li:not(.active):hover {
  background-color: #f8f9fc;
}

.course-list li.active {
  background-color: #f0f3ff;
  border-left: 3px solid #4e73df;
}

.course-info h4 {
  margin-bottom: 5px;
  font-weight: 500;
}

.course-info p {
  font-size: 13px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 5px;
}

/* 作业项样式 */
.homework-item {
  border-left: 4px solid #4e73df;
  padding: 15px;
  margin-bottom: 15px;
  background-color: #f8f9fc;
  border-radius: 4px;
}

.homework-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30px;
}

.homework-header h4 {
  font-weight: 500;
}

.due-date {
  font-size: 13px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 5px;
}

.homework-content p {
  color: #555;
  margin-bottom: 10px;
}

.homework-footer {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #888;
}

/* 空数据提示 */
.no-data {
  text-align: center;
  padding: 40px 0;
  color: #999;
}

.no-data i {
  font-size: 40px;
  margin-bottom: 15px;
  color: #d1d3e2;
}

.no-data p {
  font-size: 16px;
}

.select-course {
  margin-top: 100px;
}

/* 加载状态 */
.loading-spinner {
  text-align: center;
  padding: 30px;
  color: #666;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}

.loading-spinner i {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  animation: fadeIn 0.3s;
}

.student-modal {
  max-width: 800px;
}

.submission-modal {
  max-width: 700px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  background-color: white;
  z-index: 1;
}

.modal-header h3 {
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 10px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 18px;
  color: #999;
  cursor: pointer;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #666;
}

.modal-body {
  padding: 20px;
}

/* 表单组 */
.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #555;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-group label i {
  color: #4e73df;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #4e73df;
  outline: none;
}

.form-group textarea {
  min-height: 120px;
  resize: vertical;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 30px;
}

.cancel-btn {
  padding: 10px 20px;
  background-color: #f8f9fc;
  color: #666;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-btn:hover {
  background-color: #e9ecef;
}

.submit-btn {
  padding: 10px 20px;
  background-color: #4e73df;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.3s;
}

.submit-btn:hover {
  background-color: #3b5cb8;
}

/* 学生统计卡片 */
.student-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
  margin-bottom: 25px;
}

.stat-card {
  text-align: center;
  padding: 15px;
  background-color: #f8f9fc;
  border-radius: 8px;
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-3px);
}

.stat-card.submitted {
  background-color: #e6f7f0;
  border-left: 4px solid #1cc88a;
}

.stat-card.unsubmitted {
  background-color: #fff2f0;
  border-left: 4px solid #e74a3b;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 5px;
}

.stat-card .stat-value {
  color: #4e73df;
}

.stat-card.submitted .stat-value {
  color: #1cc88a;
}

.stat-card.unsubmitted .stat-value {
  color: #e74a3b;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

/* 学生搜索 */
.student-search {
  margin-bottom: 20px;
}

.student-search input {
  width: 100%;
  padding: 10px 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.student-search input:focus {
  border-color: #4e73df;
  outline: none;
}

/* 学生列表表格 */
.student-list-container {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 4px;
}

.student-list {
  width: 100%;
  border-collapse: collapse;
}

.student-list th {
  padding: 12px 15px;
  text-align: left;
  background-color: #f8f9fc;
  font-weight: 500;
  position: sticky;
  top: 0;
  z-index: 1;
}

.student-list td {
  padding: 12px 15px;
  border-bottom: 1px solid #eee;
}

.student-list tr:hover {
  background-color: #f5f7fa;
}

/* 状态标签 */
.status-submitted {
  color: #1cc88a;
  font-weight: 500;
}

.status-unsubmitted {
  color: #e74a3b;
  font-weight: 500;
}

/* 操作按钮 */
.view-btn {
  padding: 5px 10px;
  background-color: #f8f9fc;
  color: #4e73df;
  border: 1px solid #d1d3e2;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.3s;
}

.view-btn:hover {
  background-color: #e9ecef;
}

.remind-btn {
  padding: 5px 10px;
  background-color: #fff8e6;
  color: #f6c23e;
  border: 1px solid #f6c23e;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.3s;
}

.remind-btn:hover {
  background-color: #fef0c7;
}

/* 作业详情样式 */
.submission-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.info-row {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.info-value {
  font-weight: 500;
}

.info-value input {
  width: 80px;
  padding: 5px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.submission-content {
  margin-bottom: 20px;
}

.submission-content h4 {
  margin-bottom: 10px;
  font-weight: 500;
}

.content-box {
  background-color: #f8f9fc;
  border-radius: 4px;
  padding: 15px;
  min-height: 150px;
}

.submission-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .student-view {
    flex-direction: column;
  }

  .course-list-section {
    width: 100%;
    margin-bottom: 20px;
  }

  .homework-grid {
    grid-template-columns: 1fr;
  }

  .modal-content {
    width: 95%;
  }

  .student-stats {
    grid-template-columns: 1fr 1fr;
  }

  .student-list {
    display: block;
    overflow-x: auto;
  }
}

@media (max-width: 480px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .form-actions,
  .submission-actions {
    flex-direction: column;
  }

  .student-stats {
    grid-template-columns: 1fr;
  }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal {
  width: 500px;
  max-width: 90%;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.modal-header {
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
}

.close-btn {
  border: none;
  background: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.modal-body {
  padding: 20px;
}

.content-input {
  width: 100%;
  min-height: 200px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  margin-bottom: 20px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn {
  padding: 8px 15px;
  border-radius: 4px;
  cursor: pointer;
  border: none;
}

.cancel {
  background: #f5f5f5;
  color: #666;
}

.submit {
  background: #409EFF;
  color: white;
}

.submit:disabled {
  background: #a0cfff;
  cursor: not-allowed;
}

.homework-score {
  background-color: #f8f9fc;
  border-radius: 4px;
  color: #6c757d;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.homework-score i {
  color: #ffc107;
}

.homework-container {
  padding: 20px;
  max-width: 1400px;
  /* margin: 0 auto; */
  margin-top: -30px;
}

h1 {
  text-align: center;
  margin-bottom: 24px;
  color: #333;
}

.homework-table {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  height: 830px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #888 #f1f1f1;
  scrollbar-color: transparent transparent;
  /* 默认滚动条颜色透明（隐藏） */
  transition: scrollbar-color 0.3s ease;
}

.column-header {
  display: flex;
  align-items: center;
  gap: 6px;
  justify-content: center;
}

.course-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.course-name {
  font-weight: 500;
}

.teacher-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.teacher-id {
  font-size: 12px;
  color: #909399;
}

.deadline-urgent {
  color: #f56c6c;
  font-weight: 500;
}

.el-table :deep(.el-table__cell) {
  padding: 12px 0;
}
</style>