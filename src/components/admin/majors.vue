<template>
  <div class="major-management">
    <!-- 顶部标题和操作区域 -->
    <div class="header-section">
      <div class="title-container">
        <h1 class="page-title">专业信息管理系统</h1>
        <span class="page-subtitle">共 {{ totalMajors }} 个专业</span>
      </div>
      <div class="action-buttons">
        <el-button type="primary" @click="handleAdd" icon="Plus" class="action-btn">
          新增专业
        </el-button>
      </div>
    </div>

    <!-- 搜索和筛选区域 -->
    <div class="filter-section">
      <el-card shadow="never" class="filter-card glass-card">
        <div class="filter-content">
          <div class="search-input">
            <el-input v-model="searchKeyword" placeholder="请输入专业名称/代码/学院" @keyup.enter="handleSearch"
              suffix-icon="Search" size="large" class="search-box" />
          </div>
          <el-button @click="handleSearchClear" class="reset-btn">重置</el-button>
          <el-button type="primary" @click="handleSearch" icon="Search" class="search-button">搜索</el-button>
        </div>
      </el-card>
    </div>

    <!-- 数据展示区域 -->
    <div class="data-section">
      <el-card shadow="never" class="data-card glass-card">
        <el-table :data="filteredMajors" style="width: 100%" stripe border v-loading="loading"
          :cell-style="{ padding: '16px 0' }" :header-cell-style="{
            background: 'linear-gradient(135deg, #f5f7fa 0%, #e4efff 100%)',
            color: '#2c3e50',
            fontWeight: '600',
            fontSize: '15px'
          }" height="calc(100vh - 390px)" class="data-table">
          <el-table-column prop="name" label="专业名称" align="center">
            <template #header>
              <span class="table-header-text">
                <el-icon class="header-icon">
                  <Collection />
                </el-icon>
                专业名称
              </span>
            </template>
            <template #default="{ row }">
              <div class="major-name">
                <span>{{ row.name }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="code" label="专业代码" align="center">
            <template #header>
              <span class="table-header-text">
                <el-icon class="header-icon">
                  <Ticket />
                </el-icon>
                专业代码
              </span>
            </template>
            <template #default="{ row }">
              <el-tag effect="light" type="primary" class="code-tag">
                {{ row.code }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="deptName" label="所属学院" align="center">
            <template #header>
              <span class="table-header-text">
                <el-icon class="header-icon">
                  <OfficeBuilding />
                </el-icon>
                所属学院
              </span>
            </template>
            <template #default="{ row }">
              <div class="dept-info">
                <span>{{ row.deptName }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column prop="establishedYear" label="成立年份" align="center">
            <template #header>
              <span class="table-header-text">
                <el-icon class="header-icon">
                  <Calendar />
                </el-icon>
                成立年份
              </span>
            </template>
            <template #default="{ row }">
              <el-tag effect="light" type="info" class="year-tag">
                <el-icon>
                  <Clock />
                </el-icon>
                {{ row.establishedYear }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="180" align="center" fixed="right">
            <template #header>
              <span class="table-header-text">
                <el-icon class="header-icon">
                  <Setting />
                </el-icon>
                操作
              </span>
            </template>
            <template #default="{ row }">
              <div class="action-buttons">
                <el-button type="primary" size="small" @click="handleEdit(row)" icon="Edit" plain
                  class="action-icon-btn" />
                <el-button type="danger" size="small" @click="handleDelete(row)" icon="Delete" plain
                  class="action-icon-btn" />
              </div>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页组件 -->
        <div class="pagination-container">
          <el-pagination v-model:current-page="pagination.pageNum" v-model:page-size="pagination.pageSize"
            :total="totalMajors" :page-sizes="[8, 24, 40, 56]" layout="total, sizes, prev, pager, next, jumper"
            background @size-change="fetchMajors" @current-change="fetchMajors" class="custom-pagination" />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" :close-on-click-modal="false" destroy-on-close
      class="major-dialog">
      <MajorForm v-if="dialogVisible" :form-data="currentMajor" @submit="handleSubmit"
        @cancel="dialogVisible = false" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useMajorStore } from '@/stores/majors'
import MajorForm from '../orders/MajorForm.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Collection,
  Ticket,
  OfficeBuilding,
  Calendar,
  Setting,
  Search,
  Edit,
  Delete,
  Plus,
  Document,
  School,
  Clock
} from '@element-plus/icons-vue'

// 使用Pinia存储 
const majorStore = useMajorStore()

// 响应式数据 
const majors = ref([])
const searchKeyword = ref('')
const totalMajors = ref(0)
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const currentMajor = ref(null)

const pagination = ref({
  pageNum: 1,
  pageSize: 8
})

// 修改后的计算属性 - 支持模糊搜索 
const filteredMajors = computed(() => {
  if (!searchKeyword.value.trim()) return majors.value

  const keyword = searchKeyword.value.trim().toLowerCase()
  return majors.value.filter(major =>
    major.name.toLowerCase().includes(keyword) ||
    major.code.toLowerCase().includes(keyword) ||
    major.deptName.toLowerCase().includes(keyword)
  )
})

// 方法 - 获取专业数据 
const fetchMajors = async () => {
  try {
    loading.value = true
    const params = {
      pageSize: pagination.value.pageSize,
      pageNum: pagination.value.pageNum,
      keyword: searchKeyword.value
    }
    const response = await majorStore.major(params)
    if (response.code === 200) {
      majors.value = response.data.result
      totalMajors.value = parseInt(response.data.total)
    }
  } catch (error) {
    console.error(' 获取专业数据出错:', error)
    ElMessage.error(' 获取专业数据失败')
  } finally {
    loading.value = false
  }
}

// 方法 - 执行搜索
const handleSearch = () => {
  pagination.value.pageNum = 1
  fetchMajors()
}

// 方法 - 清除搜索 
const handleSearchClear = () => {
  searchKeyword.value = ''
  fetchMajors()
}

// 方法 - 新增专业 
const handleAdd = () => {
  dialogTitle.value = '新增专业'
  currentMajor.value = {
    name: '',
    code: '',
    deptName: '',
    establishedYear: new Date().getFullYear()
  }
  dialogVisible.value = true
}

// 方法 - 编辑专业
const handleEdit = (major) => {
  dialogTitle.value = '编辑专业'
  currentMajor.value = { ...major }
  // console.log(currentMajor.value)
  dialogVisible.value = true
}

// 方法 - 删除专业 
const handleDelete = async (major) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除专业【${major.name} 】吗？此操作不可恢复！`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    loading.value  = true
    // console.log(major)
    const res = await majorStore.delete(major)
    if (res.code == 200) {
      ElMessage.success(' 删除成功')
      fetchMajors() // 刷新数据 
    } else {
      ElMessage.info(' 删除失败')
    }
  } catch {
    ElMessage.info(' 已取消删除')
  }
}

// 方法 - 表单提交
const handleSubmit = async (formData) => {
  try {
    loading.value = true

    if (dialogTitle.value === '新增专业') {
      // 调用新增接口 
      const result = await majorStore.add(formData)
      if (result.code === 200) {
        ElMessage.success(' 新增专业成功')
      } else {
        throw new Error(result.message || '新增失败')
      }
    } else {
      const result = await majorStore.set(formData)
      if (result.code === 200) {
        ElMessage.success(' 修改专业成功')
      } else {
        throw new Error(result.message || '修改失败')
      }
    }
    dialogVisible.value = false
    await fetchMajors() // 刷新数据 
  } catch (error) {
    ElMessage.error(' 操作失败：' + error.message)
  }
}

onMounted(() => {
  fetchMajors()
})

</script>

<style lang="scss" scoped>
.major-management {
  padding: 24px;
  background: linear-gradient(135deg, #f0f5ff 0%, #f8fbff 100%);
  min-height: 100vh;
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", Arial, sans-serif;

  .header-section {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #ebeef5;

    .title-container {
      .page-title {
        color: #1d2a40;
        margin-bottom: 8px;
        font-size: 26px;
        font-weight: 700;
        letter-spacing: 0.5px;
        position: relative;
        padding-left: 16px;

        &::before {
          content: "";
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          height: 24px;
          width: 5px;
          background: linear-gradient(to bottom, #409EFF, #66b1ff);
          border-radius: 3px;
        }
      }

      .page-subtitle {
        color: #7a8a9b;
        font-size: 15px;
        font-weight: 500;
        padding-left: 16px;
      }
    }

    .action-buttons {
      .action-btn {
        font-weight: 600;
        letter-spacing: 0.5px;
        padding: 12px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(64, 158, 255, 0.25);
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(64, 158, 255, 0.35);
        }
      }
    }
  }

  .filter-section {
    margin-bottom: 24px;
    width: 100%; // 确保宽度占满父容器

    .glass-card {
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(10px);
      border: none;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
      transition: box-shadow 0.3s ease;

      &:hover {
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
      }
    }

    .filter-content {
      display: flex;
      align-items: center;
      padding: 8px;

      .search-input {
        flex: 1;
        margin-right: 12px;

        .search-box {
          :deep(.el-input__inner) {
            height: 44px;
            border-radius: 10px;
            border: 1px solid #dcdfe6;
            font-size: 15px;
            padding-left: 20px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
            transition: all 0.3s ease;

            &:focus {
              border-color: #409EFF;
              box-shadow: 0 2px 12px rgba(64, 158, 255, 0.25);
            }
          }

          :deep(.el-input__suffix) {
            margin-right: 12px;
          }
        }
      }

      .reset-btn {
        padding: 11px 22px;
        border-radius: 10px;
        font-weight: 500;
        margin-right: 12px;
        border: 1px solid #dcdfe6;
        transition: all 0.2s ease;

        &:hover {
          border-color: #409EFF;
          color: #409EFF;
          background: rgba(64, 158, 255, 0.05);
        }
      }

      .search-button {
        padding: 11px 28px;
        border-radius: 10px;
        font-weight: 600;
        letter-spacing: 0.5px;
        background: linear-gradient(135deg, #409EFF, #66b1ff);
        border: none;
        box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(64, 158, 255, 0.4);
        }
      }
    }
  }

  .data-section {
    animation: fadeIn 0.5s ease-out;
    width: 100%; // 确保宽度占满父容器

    .glass-card {
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(8px);
      border: none;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
      transition: box-shadow 0.3s ease;

      &:hover {
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
      }
    }

    .data-table {
      width: 100%; // 确保表格占满整个宽度

      :deep(.el-table__header) {
        th {
          .table-header-text {
            display: flex;
            align-items: center;
            justify-content: center;

            .header-icon {
              font-size: 18px;
              margin-right: 8px;
              color: #409EFF;
            }
          }
        }
      }

      :deep(.el-table__body) {
        tr {
          transition: background-color 0.2s ease;

          &:hover {
            background-color: rgba(236, 245, 255, 0.5) !important;

            td {
              background-color: transparent !important;
            }
          }
        }

        .major-name {
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 500;

          .major-icon {
            margin-right: 8px;
            color: #409EFF;
            font-size: 18px;
          }
        }

        .code-tag {
          padding: 8px 15px;
          font-weight: 600;
          border-radius: 8px;
          font-size: 15px;
          border: none;
          background: rgba(64, 158, 255, 0.1);
          color: #1d2a40;
        }

        .dept-info {
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 500;

          .dept-icon {
            margin-right: 8px;
            color: #67C23A;
            font-size: 18px;
          }
        }

        .year-tag {
          padding: 8px 14px;
          font-weight: 500;
          border-radius: 8px;
          font-size: 14px;
          border: none;

          .el-icon {
            margin-right: 5px;
          }
        }

        .action-buttons {
          display: flex;
          justify-content: center;
          gap: 12px;

          .action-icon-btn {
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: all 0.3s ease;

            &:hover {
              transform: scale(1.1);
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
            }
          }
        }
      }
    }

    .pagination-container {
      margin-top: 24px;
      display: flex;
      justify-content: flex-end;
      padding: 16px 0 8px;

      .custom-pagination {

        :deep(.btn-prev),
        :deep(.btn-next) {
          border-radius: 8px;
        }

        :deep(.el-pager) {
          li {
            border-radius: 8px;
            margin: 0 4px;
            transition: all 0.2s ease;

            &:hover {
              color: #409EFF;
            }

            &.active {
              background: linear-gradient(135deg, #409EFF, #66b1ff);
            }
          }
        }
      }
    }
  }

  .major-dialog {
    :deep(.el-dialog) {
      border-radius: 16px;
      overflow: hidden;
      background: linear-gradient(135deg, #f8fbff 0%, #f0f7ff 100%);

      .el-dialog__header {
        background: linear-gradient(135deg, #409EFF 0%, #66b1ff 100%);
        margin: 0;
        padding: 18px 24px;

        .el-dialog__title {
          color: white;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .el-dialog__headerbtn {
          top: 22px;

          .el-dialog__close {
            color: white;
          }
        }
      }

      .el-dialog__body {
        padding: 30px;
      }
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(15px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>