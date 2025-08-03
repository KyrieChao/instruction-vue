<template>
    <div class="class-detail-container">
        <!-- 班级信息头部 -->
        <div class="class-header">
            <h1>{{ classData.className }} ({{ classData.classCode }})</h1>
            <div class="class-meta">
                <div class="meta-item">
                    <span class="meta-label">专业：</span>
                    <span class="meta-value">{{ classData.majorName }}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">班主任：</span>
                    <span class="meta-value">{{ classData.name }} (编号：{{ classData.teaNum }})</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">学生人数：</span>
                    <span class="meta-value">{{ classData.studentCount }}人</span>
                </div>
                <el-tooltip content="点击此处可编辑或删除班级信息" placement="top">
                    <button @click="navigateToEdit" class="jump-button">
                        更改或者删除请跳转
                    </button>
                </el-tooltip>
            </div>
        </div>

        <!-- 学生列表区域 -->
        <div class="student-section">
            <h2>学生名单</h2>

            <!-- 学生表格 -->
            <div class="student-table-container">
                <table class="student-table">
                    <thead>
                        <tr>
                            <th>学号</th>
                            <th>姓名</th>
                            <th>性别</th>
                            <th>联系方式</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="student in paginatedList" :key="student.mark">
                            <td>{{ student.mark }}</td>
                            <td>{{ student.name }}</td>
                            <td>{{ student.sex === 'M' ? '男' : '女' }}</td>
                            <td>
                                <div v-if="student.phone || student.email" class="contact-info">
                                    <span v-if="student.phone"><i class="fas fa-phone"></i> {{ student.phone }}</span>
                                    <span v-if="student.email"><i class="fas fa-envelope"></i> {{ student.email
                                    }}</span>
                                </div>
                                <span v-if="!student.phone && !student.email"> 无联系方式</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div v-if="classData.list?.length === 0" class="empty-message">
                    暂无学生数据
                </div>
            </div>

            <!-- 分页控件 -->
            <div class="pagination-controls" v-if="classData.list?.length > 0">
                <button @click="prevPage" :disabled="currentPage === 1" class="page-button">
                    上一页
                </button>

                <template v-for="page in pageRange" :key="page">
                    <span v-if="showPageEllipsis(page)" class="ellipsis">...</span>
                    <span @click="goToPage(page)" :class="{ 'current-page': page === currentPage }" class="page-number">
                        {{ page }}
                    </span>
                </template>

                <button @click="nextPage" :disabled="currentPage === totalPages" class="page-button">
                    下一页
                </button>

                <div class="page-size-selector">
                    <span>每页显示：</span>
                    <select v-model="pageSize" @change="resetPage">
                        <option v-for="size in pageSizeOptions" :key="size" :value="size">
                            {{ size }}
                        </option>
                    </select>
                    <span>共 {{ totalPages }} 页 / {{ classData.list.length }} 条记录</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import axios from 'axios';

export default {
    name: 'ClassDetail',
    data() {
        return {
            currentPage: 1,
            pageSize: 10,
            pageSizeOptions: [10, 20, 50],
            classData: {
                classCode: '',
                name: '',
                teaNum: '',
                className: '',
                majorName: '',
                studentCount: '0',
                list: []
            }
        }
    },
    computed: {
        // 分页后的数据
        paginatedList() {
            const start = (this.currentPage - 1) * this.pageSize
            const end = start + this.pageSize
            return this.classData.list?.slice(start, end) || []
        },
        // 总页数
        totalPages() {
            return Math.ceil((this.classData.list?.length || 0) / this.pageSize)
        },
        // 页码范围（带省略号效果）
        pageRange() {
            const range = []
            const maxVisible = 10 // 最多显示10个页码
            const halfVisible = Math.floor(maxVisible / 2)

            let start = Math.max(1, this.currentPage - halfVisible)
            let end = Math.min(this.totalPages, start + maxVisible - 1)

            // 调整起始位置 
            if (end - start + 1 < maxVisible) {
                start = Math.max(1, end - maxVisible + 1)
            }

            // 确保显示第一页和最后一页
            if (start > 1) {
                range.push(1)
            }

            for (let i = start; i <= end; i++) {
                if (i > 1 && i < this.totalPages) {
                    range.push(i)
                }
            }

            if (end < this.totalPages) {
                range.push(this.totalPages)
            }

            return [...new Set(range)].sort((a, b) => a - b)
        }
    },
    methods: {
        async fetchClassData() {
            const classCode = this.$route.query.classCode;
            const res = await axios.post('/admin/cohort', { classCode: classCode });
            if (res.data.code === 200) {
                this.classData = res.data.data;
            }
        },
        navigateToEdit() {
            this.$router.push({
                path: '/admin/students',
                query: { classCode: this.classData.classCode }
            });
        },
        prevPage() {
            if (this.currentPage > 1) this.currentPage--
        },
        nextPage() {
            if (this.currentPage < this.totalPages) this.currentPage++
        },
        goToPage(page) {
            this.currentPage = page
        },
        resetPage() {
            this.currentPage = 1
        },
        showPageEllipsis(page) {
            const index = this.pageRange.indexOf(page)
            return index > 0 && (this.pageRange[index] - this.pageRange[index - 1] > 1)
        }
    },
    created() {
        this.fetchClassData();
    }
}
</script>

<style scoped>
.class-detail-container {
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
    font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
}

.class-header {
    background-color: #f8f9fa;
    padding: 20px;
    border-radius: 8px;
    margin-bottom: 20px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.class-header h1 {
    margin: 0 0 10px 0;
    color: #333;
    font-size: 24px;
}

.class-meta {
    display: flex;
    gap: 30px;
    flex-wrap: wrap;
    align-items: center;
}

.meta-item {
    display: flex;
    align-items: center;
    font-size: 15px;
}

.meta-label {
    font-weight: bold;
    margin-right: 8px;
    color: #555;
}

.meta-value {
    color: #333;
}

.jump-button {
    background-color: #28a745;
    color: white;
    border: none;
    padding: 8px 15px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    margin-left: 500px;
}

.jump-button:hover {
    background-color: #218838;
}

.student-section {
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    padding: 20px;
}

.student-section h2 {
    margin-top: 0;
    color: #333;
    font-size: 20px;
}

.student-table-container {
    overflow-x: auto;
    margin-top: 15px;
    margin-bottom: 20px;
}

.student-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
}

.student-table th,
.student-table td {
    padding: 12px 15px;
    text-align: left;
    border-bottom: 1px solid #ddd;
}

.student-table th {
    background-color: #f8f9fa;
    color: #333;
    font-weight: 600;
}

.student-table tbody tr:hover {
    background-color: #f8f9fa;
}

.contact-info {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.contact-info i {
    margin-right: 5px;
    color: #6c757d;
}

.empty-message {
    text-align: center;
    padding: 20px;
    color: #6c757d;
}

/* 分页样式 */
.pagination-controls {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 20px;
    gap: 8px;
    flex-wrap: wrap;
}

.page-button {
    padding: 6px 12px;
    border: 1px solid #ddd;
    background: #fff;
    cursor: pointer;
    border-radius: 4px;
    min-width: 60px;
}

.page-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.page-number {
    padding: 6px 12px;
    cursor: pointer;
    border-radius: 4px;
    min-width: 30px;
    text-align: center;
    display: inline-block;
}

.page-number:hover {
    background: #f0f0f0;
}

.current-page {
    background: #1890ff;
    color: white;
}

.ellipsis {
    padding: 6px;
    user-select: none;
}

.page-size-selector {
    margin-left: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.page-size-selector select {
    padding: 5px;
    border-radius: 4px;
    border: 1px solid #ddd;
}

@media (max-width: 768px) {
    .pagination-controls {
        flex-direction: column;
        gap: 10px;
    }

    .page-size-selector {
        margin-left: 0;
        margin-top: 10px;
    }
}
</style>