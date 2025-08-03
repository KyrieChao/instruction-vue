<template>
    <div class="minimal-exception">
        <div class="exception-container">
            <!-- 简洁的错误代码 -->
            <div class="error-code">
                {{ errorCode }}
            </div>

            <!-- 简约卡片 -->
            <el-card class="clean-card">
                <div class="error-content">
                    <!-- 简约图标 -->
                    <div class="simple-icon">
                        <svg width="80" height="80" viewBox="0 0 24 24">
                            <path fill="#ff6b6b"
                                d="M12,2C6.48,2,2,6.48,2,12s4.48,10,10,10s10-4.48,10-10S17.52,2,12,2z M13,17h-2v-2h2V17z M13,13h-2V7h2V13z" />
                        </svg>
                    </div>
                    <h2 class="error-title">系统遇到问题</h2>
                    <p class="error-description">
                        抱歉，我们遇到了一些技术问题<br>
                        请尝试以下操作或稍后再试
                    </p>
                    <!-- 操作面板 -->
                    <div class="action-panel">
                        <el-button type="primary" class="clean-button" @click="handleRefresh">
                            <el-icon>
                                <Refresh />
                            </el-icon>
                            刷新页面
                        </el-button>

                        <el-button class="clean-button" @click="goHome">
                            <el-icon>
                                <HomeFilled />
                            </el-icon>
                            返回首页
                        </el-button>

                        <el-button class="clean-button" @click="showSupport = true">
                            <el-icon>
                                <Service />
                            </el-icon>
                            联系支持
                        </el-button>
                    </div>
                    <!-- 错误详情（可折叠） -->
                    <div class="error-details">
                        <el-collapse v-model="activeNames">
                            <el-collapse-item title="错误详情" name="1">
                                <div class="detail-content">
                                    <p><strong>时间：</strong>{{ currentDateTime }}</p>
                                    <p><strong>类型：</strong>{{ errorType }}</p>
                                    <p><strong>参考ID：</strong>{{ errorId }}</p>
                                </div>
                            </el-collapse-item>
                        </el-collapse>
                    </div>
                </div>
            </el-card>
        </div>

        <!-- 支持对话框 -->
        <el-dialog v-model="showSupport" title="联系技术支持" width="30%">
            <div class="support-content">
                <p>请通过以下方式联系我们：</p>
                <p><el-icon>
                        <Message />
                    </el-icon> chao893760@163.com</p>
                <p><el-icon>
                        <Phone />
                    </el-icon> 180-4749-6538</p>
                <p><el-icon>
                        <Clock />
                    </el-icon> 工作日 9:00-18:00</p>
            </div>
            <template #footer>
                <el-button @click="showSupport = false">关闭</el-button>
            </template>
        </el-dialog>
    </div>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
    HomeFilled, Refresh, Service,
    Message, Phone, Clock
} from '@element-plus/icons-vue'
const router = useRouter()
const errorCode = ref(500)
const activeNames = ref([])
const showSupport = ref(false)
// 获取当前日期时间 
const currentDateTime = computed(() => {
    const now = new Date()
    return now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    })
})
// 获取当前路径 
const currentPath = computed(() => window.location.pathname)
// 错误信息 
const errorType = computed(() => {
    return errorCode.value === 404 ? '页面未找到' :
        errorCode.value === 403 ? '访问被拒绝' : '服务器错误'
})
// 生成错误ID 
const errorId = computed(() => {
    return `ERR-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
})
// 刷新页面 
const handleRefresh = () => {
    window.location.reload()
}
// 返回首页 
const goHome = () => {
    router.push('/')
}
</script>
<style scoped lang="scss">
.minimal-exception {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background-color: #f8f9fa;
    padding: 20px;
}

.exception-container {
    width: 100%;
    max-width: 600px;

    .error-code {
        font-size: 8rem;
        font-weight: 300;
        text-align: center;
        color: #e9ecef;
        line-height: 1;
        margin-bottom: -40px;
    }
}

.clean-card {
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    border: none;

    :deep(.el-card__body) {
        padding: 30px;
    }
}

.error-content {
    text-align: center;

    .simple-icon {
        margin-bottom: 20px;
    }

    .error-title {
        color: #343a40;
        font-size: 1.75rem;
        font-weight: 500;
        margin-bottom: 15px;
    }

    .error-description {
        color: #6c757d;
        font-size: 1.1rem;
        line-height: 1.6;
        margin-bottom: 30px;
    }
}

.action-panel {
    display: flex;
    justify-content: center;
    gap: 15px;
    margin-bottom: 30px;
    flex-wrap: wrap;

    .clean-button {
        padding: 10px 20px;
        border-radius: 8px;
        transition: all 0.2s ease;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
        }
    }
}

.error-details {
    background-color: #f8f9fa;
    border-radius: 8px;
    padding: 15px;

    .detail-content {
        p {
            margin: 8px 0;
            color: #495057;
            text-align: left;

            strong {
                color: #343a40;
                font-weight: 500;
            }
        }
    }
}

.support-content {
    p {
        display: flex;
        align-items: center;
        margin: 15px 0;
        font-size: 1.1rem;

        .el-icon {
            margin-right: 10px;
            font-size: 1.2rem;
        }
    }
}

@media (max-width: 768px) {
    .exception-container {
        .error-code {
            font-size: 6rem;
        }
    }

    .action-panel {
        flex-direction: column;
        align-items: center;

        .clean-button {
            width: 100%;
            max-width: 300px;
        }
    }
}
</style>