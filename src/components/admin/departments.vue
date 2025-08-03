<template>
    <div class="department-container">
        <!-- 页面标题和统计信息 -->
        <header class="header">
            <h1 class="title">学院部门管理系统</h1>
            <div class="action-bar">
                <div class="stats">
                    <div class="stat-card">
                        <span class="stat-number">{{ total }}</span>
                        <span class="stat-label">总部门数</span>
                    </div>
                    <div class="stat-card">
                        <span class="stat-number">{{ latestDepartment }}</span>
                        <span class="stat-label">最新部门代码</span>
                    </div>
                </div>
                <el-button type="primary" @click="showAddDialog" class="add-button">
                    <el-icon>
                        <Plus />
                    </el-icon> 新建部门
                </el-button>
            </div>
            <div class="search-area">
                <el-input v-model="searchQuery" placeholder="搜索部门名称或代码..." clearable @input="handleSearch"
                    @clear="handleSearch">
                    <template #prefix>
                        <el-icon>
                            <Search />
                        </el-icon>
                    </template>
                </el-input>
            </div>
        </header>

        <!-- 部门列表展示 -->
        <div class="department-list">
            <div v-for="dept in departmentList" :key="dept.deptCode" class="department-card">
                <div class="badge">ID: {{ dept.deptCode }}</div>
                <div class="dept-name">{{ dept.deptName }}</div>
                <div class="dept-meta">
                    <div class="meta-item">
                        <el-icon>
                            <User />
                        </el-icon>
                        <span>教师: {{ dept.teacherCount }}人</span>
                    </div>
                    <div class="meta-item">
                        <el-icon>
                            <School />
                        </el-icon>
                        <span>学生: {{ dept.studentCount }}人</span>
                    </div>
                </div>
                <div class="action-buttons">
                    <el-button type="primary" size="small" plain @click="showEditDialog(dept)">
                        <el-icon>
                            <Edit />
                        </el-icon> 编辑
                    </el-button>
                    <el-button type="danger" size="small" plain @click="confirmDelete(dept)">
                        <el-icon>
                            <Delete />
                        </el-icon> 删除
                    </el-button>
                </div>
            </div>
        </div>

        <!-- 修改后的分页控件 -->
        <div class="pagination">
            <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize" :total="total"
                :page-sizes="[6, 12, 18, 24]" layout="total, sizes, prev, pager, next, jumper" background
                @size-change="fetchDepartments" @current-change="fetchDepartments" :hide-on-single-page="false" />
        </div>

        <!-- 底部信息 -->
        <footer class="footer">
            <div>数据更新时间: {{ currentDateTime }}</div>
            <div>© 2025 学院管理系统 - 当前共 {{ total }} 个部门</div>
        </footer>

        <!-- 添加/编辑部门对话框 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
            <el-form :model="form" :rules="rules" ref="departmentForm">
                <!-- <el-form-item label="部门代码" prop="deptCode">
                    <el-input v-model="form.deptCode" placeholder="请输入部门代码" :disabled="isEditMode" />
                </el-form-item> -->
                <el-form-item label="部门名称" prop="deptName">
                    <el-input v-model="form.deptName" placeholder="请输入部门名称" />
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
import { ref, computed, onMounted } from 'vue';
import { Search, User, School, Plus, Edit, Delete } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';
import { usedept } from '@/stores/departments'
// 响应式数据
const departmentList = ref([]);
const searchQuery = ref('');
const currentDateTime = ref('');
const total = ref(0);
const dept = usedept()
// 分页相关 
const currentPage = ref(1);
const pageSize = ref(8); // 默认每页13条，与后端一致

// 对话框相关 
const dialogVisible = ref(false);
const dialogTitle = ref('');
const isEditMode = ref(false);
const form = ref({
    deptCode: '',
    deptName: ''
});

// 表单验证规则
const rules = {
    deptCode: [
        { required: true, message: '请输入部门代码', trigger: 'blur' },
        { pattern: /^\d{2}$/, message: '部门代码必须是2位数字', trigger: 'blur' }
    ],
    deptName: [
        { required: true, message: '请输入部门名称', trigger: 'blur' },
        { min: 2, max: 20, message: '长度在2到20个字符', trigger: 'blur' }
    ]
};

// 计算属性 - 最新部门代码 
const latestDepartment = computed(() => {
    if (departmentList.value.length > 0) {
        return departmentList.value[departmentList.value.length - 1].deptCode;
    }
    return '00';
});

// 获取部门数据 
const fetchDepartments = async () => {
    const result = await dept.fetchDepartments(currentPage.value, pageSize.value, searchQuery.value);
    if (result.success) {
        // console.log(result.data.result)
        departmentList.value = result.data.result;
        total.value = result.data.total;
        updateTime();
    } else {
        ElMessage.error('获取部门数据失败: ' + (result.message || ''));
    }
};

const updateTime = () => {
    const now = new Date();
    currentDateTime.value =
        `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} 
        ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
};
// 搜索方法 
const handleSearch = () => {
    currentPage.value = 1; // 搜索时重置到第一页 
    fetchDepartments();
};

// 生成随机人数 
const getRandomNumber = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

// 显示添加对话框
const showAddDialog = () => {
    dialogTitle.value = '新建部门';
    isEditMode.value = false;
    form.value = {
        deptCode: '',
        deptName: ''
    };
    dialogVisible.value = true;
};

// 显示编辑对话框
const showEditDialog = (dept) => {
    dialogTitle.value = '编辑部门';
    isEditMode.value = true;
    form.value = {
        deptCode: dept.deptCode,
        deptName: dept.deptName
    };
    dialogVisible.value = true;
};

// 提交表单
const handleSubmit = async () => {
    try {
        if (isEditMode.value) {
            // 编辑现有部门 
            const res = await dept.updateDept(form.value)
            if (res.code == 200) {
                // console.log(222)
                fetchDepartments();
                ElMessage.success(' 部门信息更新成功');
            }

        } else {
            // 添加新部门
            const res = await dept.addDept(form.value)
            if (res.code == 200) {
                // console.log(111)
                fetchDepartments();
                ElMessage.success(' 部门添加成功');
            }

        }
        dialogVisible.value = false;
    } catch (error) {
        ElMessage.error(' 操作失败');
        console.error(' 操作失败:', error);
    }
};

// 确认删除 
const confirmDelete = (deptItem) => {
    ElMessageBox.confirm(
        `确定要删除部门 "${deptItem.deptName}" 吗？此操作无法撤销。`,
        '警告',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
        }
    ).then(async () => {
        const res = await dept.delDept(deptItem.deptName);
        if (res.code === 200) {
            ElMessage.success('部门删除成功');
            fetchDepartments();
        } else {
            ElMessage.error('部门删除失败');
        }
    }).catch(() => { });
};


// 初始化获取数据
onMounted(() => {
    fetchDepartments();
});
</script>

<style scoped>
/* 保持原有的样式不变 */
.department-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: linear-gradient(135deg, #f5f7fa 0%, #e4e9f2 100%);
    min-height: 100vh;
}

.header {
    text-align: center;
    margin-bottom: 30px;
    padding: 20px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.title {
    color: #2c3e50;
    margin-bottom: 20px;
    font-size: 2.5rem;
    font-weight: 700;
    background: linear-gradient(90deg, #3498db, #2c3e50);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

.action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 25px 0;
}

.stats {
    display: flex;
    gap: 30px;
}

.add-button {
    height: 40px;
}

.stat-card {
    background: linear-gradient(135deg, #3498db, #2980b9);
    color: white;
    border-radius: 10px;
    padding: 15px 30px;
    min-width: 180px;
    text-align: center;
    box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
    transition: transform 0.3s ease;
}

.stat-card:hover {
    transform: translateY(-5px);
}

.stat-number {
    display: block;
    font-size: 2.2rem;
    font-weight: 700;
    margin-bottom: 5px;
}

.stat-label {
    font-size: 1rem;
    opacity: 0.9;
}

.search-area {
    max-width: 600px;
    margin: 0 auto;
}

.department-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 25px;
    margin-bottom: 40px;
}

.department-card {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 6px 15px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    position: relative;
    padding: 20px;
    display: flex;
    flex-direction: column;
}

.department-card:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 25px rgba(0, 0, 0, 0.15);
}

.department-card.admin-dept {
    background: linear-gradient(135deg, #2c3e50, #1a2530);
    color: white;
}

.department-card.admin-dept .dept-name {
    color: #fff;
}

.department-card.admin-dept .badge {
    background: rgba(255, 255, 255, 0.15);
    color: #fff;
}

.badge {
    position: absolute;
    top: 15px;
    right: 15px;
    background: #eef5ff;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 600;
    color: #3498db;
}

.dept-name {
    font-size: 1.5rem;
    font-weight: 700;
    margin: 15px 0 25px;
    color: #2c3e50;
}

.dept-meta {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 15px;
    border-top: 1px solid #eee;
    margin-bottom: 15px;
}

.meta-item {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.95rem;
    color: #555;
}

.admin-dept .meta-item {
    color: rgba(255, 255, 255, 0.85);
    border-color: rgba(255, 255, 255, 0.1);
}

.action-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: auto;
}

.pagination {
    display: flex;
    justify-content: center;
    margin-bottom: 30px;
}

.footer {
    text-align: center;
    padding: 20px;
    color: #7f8c8d;
    font-size: 0.9rem;
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

@media (max-width: 768px) {
    .action-bar {
        flex-direction: column;
        gap: 20px;
    }

    .stats {
        width: 100%;
        flex-direction: column;
        gap: 15px;
    }

    .stat-card {
        width: 100%;
    }

    .department-list {
        grid-template-columns: repeat(auto-fill, minmax(100%, 1fr));
    }

    .title {
        font-size: 2rem;
    }

    .action-buttons {
        flex-direction: column;
    }
}
</style>