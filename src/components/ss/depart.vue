<template>
    <div class="department-dashboard">
        <!-- 导航和时间信息 -->
        <div class="dashboard-header">
            <div class="header-left">
                <h1>学院部门管理系统</h1>
                <div class="datetime-info">
                    <div class="date-display">
                        <span class="date">{{ formattedDate }}</span>
                        <span class="weekday">{{ formattedWeekday }}</span>
                    </div>
                    <div class="lunar-date">{{ lunarDate }}</div>
                    <div class="time">{{ currentTime }}</div>
                </div>
            </div>
            <div class="header-right">
                <div class="search-container">
                    <input v-model="searchQuery" type="text" placeholder="搜索部门..." class="search-input">
                    <span class="search-icon">🔍</span>
                </div>
            </div>
        </div>

        <!-- 徽章式部门展示 -->
        <div class="department-badges">
            <div v-for="(dept, index) in filteredDepartments" :key="dept.deptCode" class="badge-card"
                :class="{ 'admin-badge': dept.deptCode === '01' }" :style="{
                    '--badge-color': badgeColors[index % badgeColors.length],
                    '--animation-delay': `${index * 0.1}s`
                }">
                <div class="badge-header">
                    <div class="dept-code">{{ dept.deptCode }}</div>
                    <div class="department-type">
                        {{ dept.deptCode === '01' ? '管理部门' : '教学单位' }}
                    </div>
                </div>
                <div class="badge-content">
                    <div class="dept-name">{{ dept.deptName }}</div>
                    <div class="staff-count">
                        <span class="icon">👨‍🏫</span>
                        <span>教师: {{ getRandomNumber(15, 120) }}人</span>
                    </div>
                    <div class="student-count">
                        <span class="icon">👨‍🎓</span>
                        <span>学生: {{ getRandomNumber(200, 3000) }}人</span>
                    </div>
                </div>
                <div class="badge-footer">
                    <span class="view-btn">查看详情</span>
                    <span class="edit-btn">编辑</span>
                </div>
            </div>
        </div>

        <!-- 统计信息 -->
        <div class="stats-container">
            <div class="stat-item">
                <div class="stat-value">{{ departmentCount }}</div>
                <div class="stat-label">总部门数</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">{{ teachingDepartments }}</div>
                <div class="stat-label">教学单位</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">{{ totalTeachers }}</div>
                <div class="stat-label">教师总数</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">{{ totalStudents }}</div>
                <div class="stat-label">学生总数</div>
            </div>
        </div>

        <!-- 页脚 -->
        <div class="dashboard-footer">
            <div>© 2025 学院管理系统 | 数据更新时间: {{ currentDateTime }}</div>
            <div>当前展示 {{ filteredDepartments.length }} 个部门</div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';

// 部门数据 
const departments = ref([
    { "deptCode": "01", "deptName": "管理员" },
    { "deptCode": "02", "deptName": "人工智能学院" },
    { "deptCode": "03", "deptName": "艺术设计学院" },
    { "deptCode": "04", "deptName": "工商管理学院" },
    { "deptCode": "05", "deptName": "计算机科学与技术学院" },
    { "deptCode": "06", "deptName": "教育学院" },
    { "deptCode": "07", "deptName": "电子信息工程学院" },
    { "deptCode": "08", "deptName": "外国语学院" },
    { "deptCode": "09", "deptName": "法学院" },
    { "deptCode": "10", "deptName": "机械工程学院" },
    { "deptCode": "11", "deptName": "软件工程学院" }
]);

// 徽章颜色方案 
const badgeColors = ref([
    '#4e73df', '#1cc88a', '#36b9cc', '#f6c23e',
    '#e74a3b', '#5a5c69', '#2e59d9', '#17a673',
    '#2c9faf', '#dda20a', '#e24d42'
]);

// 搜索相关 
const searchQuery = ref('');
const filteredDepartments = ref([...departments.value]);

// 时间信息 
const currentDateTime = ref('');
const currentTime = ref('');
const formattedDate = ref('');
const formattedWeekday = ref('');
const lunarDate = ref('');

// 计算属性 
const departmentCount = computed(() => departments.value.length);
const teachingDepartments = computed(() => departments.value.filter(d => d.deptCode !== '01').length);
const totalTeachers = computed(() => {
    return departments.value.reduce((sum, dept) => sum + getRandomNumber(15, 120), 0);
});
const totalStudents = computed(() => {
    return departments.value.reduce((sum, dept) => sum + getRandomNumber(200, 3000), 0);
});

// 初始化时间 
const initDateTime = () => {
    const now = new Date();

    // 格式化的日期 
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    formattedDate.value = `${year}年${month}月${day}日`;

    // 星期几 
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    formattedWeekday.value = weekdays[now.getDay()];

    // 农历日期 (简化版本)
    lunarDate.value = '农历乙巳蛇年六月廿三';

    // 当前时间 
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    currentTime.value = `${hours}:${minutes}`;

    // 完整日期时间 
    currentDateTime.value = `${year}-${month}-${day} ${hours}:${minutes}`;
};

// 更新当前时间 
const updateTime = () => {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    currentTime.value = `${hours}:${minutes}`;
};

// 部门过滤 
const filterDepartments = () => {
    if (!searchQuery.value.trim()) {
        filteredDepartments.value = [...departments.value];
        return;
    }

    const query = searchQuery.value.toLowerCase();
    filteredDepartments.value = departments.value.filter(dept =>
        dept.deptName.toLowerCase().includes(query) ||
        dept.deptCode.includes(query)
    );
};

// 随机数生成 
const getRandomNumber = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

// 初始化 
onMounted(() => {
    initDateTime();

    // 每分钟更新时间 
    setInterval(updateTime, 60000);

    // 设置搜索监听 
    watch(searchQuery, filterDepartments);
});
</script>

<style scoped>
.department-dashboard {
    max-width: 1400px;
    margin: 0 auto;
    padding: 25px;
    background: linear-gradient(135deg, #f8f9fc 0%, #eef2f6 100%);
    min-height: 100vh;
    font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.dashboard-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 40px;
    padding: 20px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.05);
}

.header-left h1 {
    font-size: 2.8rem;
    font-weight: 700;
    color: #2c3e50;
    margin-bottom: 15px;
    background: linear-gradient(90deg, #2e59d9, #4e73df);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

.datetime-info {
    display: flex;
    gap: 25px;
    align-items: center;
}

.date-display {
    display: flex;
    flex-direction: column;
}

.date-display .date {
    font-size: 1.6rem;
    font-weight: 700;
    color: #2e59d9;
}

.date-display .weekday {
    font-size: 1.1rem;
    color: #5a5c69;
    font-weight: 500;
}

.lunar-date {
    font-size: 1.1rem;
    color: #6e707e;
    background: #f8f9fc;
    padding: 8px 15px;
    border-radius: 20px;
    border: 1px solid #e3e6f0;
}

.time {
    font-size: 2.2rem;
    font-weight: 700;
    color: #4e73df;
    letter-spacing: 2px;
}

.search-container {
    position: relative;
    width: 320px;
}

.search-input {
    width: 100%;
    padding: 14px 20px 14px 50px;
    border-radius: 30px;
    border: 2px solid #e3e6f0;
    font-size: 1.1rem;
    transition: all 0.3s;
    background: #f8f9fc;
}

.search-input:focus {
    outline: none;
    border-color: #4e73df;
    box-shadow: 0 0 0 4px rgba(78, 115, 223, 0.2);
}

.search-icon {
    position: absolute;
    left: 20px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 1.3rem;
    color: #6e707e;
}

.department-badges {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 30px;
    margin-bottom: 50px;
}

.badge-card {
    background: white;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    position: relative;
    opacity: 0;
    transform: translateY(30px);
    animation: badgeAppear 0.6s forwards;
    animation-delay: var(--animation-delay);
}

@keyframes badgeAppear {
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.badge-card:hover {
    transform: translateY(-10px) scale(1.03);
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
}

.badge-card.admin-badge {
    border-top: 6px solid #5a5c69;
}

.badge-card:not(.admin-badge) {
    border-top: 6px solid var(--badge-color);
}

.badge-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 25px;
    background: #f8f9fc;
    border-bottom: 1px solid #eaecf4;
}

.dept-code {
    font-size: 1.8rem;
    font-weight: 800;
    color: var(--badge-color);
}

.department-type {
    font-size: 0.9rem;
    font-weight: 600;
    color: #5a5c69;
    background: #eaecf4;
    padding: 5px 12px;
    border-radius: 15px;
}

.badge-content {
    padding: 25px;
}

.dept-name {
    font-size: 1.6rem;
    font-weight: 700;
    color: #2c3e50;
    margin-bottom: 25px;
    min-height: 60px;
}

.staff-count,
.student-count {
    display: flex;
    align-items: center;
    gap: 15px;
    font-size: 1.1rem;
    color: #5a5c69;
    margin-bottom: 15px;
}

.staff-count .icon,
.student-count .icon {
    font-size: 1.5rem;
}

.badge-footer {
    display: flex;
    justify-content: space-between;
    padding: 20px 25px;
    background: #f8f9fc;
    border-top: 1px solid #eaecf4;
}

.view-btn,
.edit-btn {
    padding: 8px 20px;
    border-radius: 30px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
}

.view-btn {
    background: var(--badge-color);
    color: white;
}

.view-btn:hover {
    background: #2e59d9;
}

.edit-btn {
    border: 2px solid #e3e6f0;
    color: #5a5c69;
}

.edit-btn:hover {
    background: #f8f9fc;
    border-color: var(--badge-color);
    color: var(--badge-color);
}

.stats-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 25px;
    margin-bottom: 40px;
}

.stat-item {
    background: white;
    border-radius: 16px;
    padding: 25px;
    text-align: center;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.05);
    transition: transform 0.3s;
}

.stat-item:hover {
    transform: translateY(-8px);
}

.stat-value {
    font-size: 3rem;
    font-weight: 800;
    color: #4e73df;
    margin-bottom: 10px;
}

.stat-label {
    font-size: 1.2rem;
    color: #5a5c69;
    font-weight: 500;
}

.dashboard-footer {
    text-align: center;
    padding: 20px;
    color: #6e707e;
    font-size: 0.95rem;
    background: white;
    border-radius: 16px;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.05);
}

@media (max-width: 1100px) {
    .dashboard-header {
        flex-direction: column;
        gap: 25px;
        align-items: flex-start;
    }

    .header-left,
    .header-right {
        width: 100%;
    }

    .datetime-info {
        justify-content: space-between;
    }
}

@media (max-width: 768px) {
    .department-badges {
        grid-template-columns: 1fr;
    }

    .datetime-info {
        flex-wrap: wrap;
    }

    .time {
        font-size: 1.8rem;
    }

    .search-container {
        width: 100%;
    }
}
</style>