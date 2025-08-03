import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { Document, Notebook, DataBoard } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const iconMap = {
    Document,
    Notebook,
    DataBoard
};

export const useUserStore = defineStore('user', () => {
    const router = useRouter();
    const cards = ref([]);
    const semester = ref('')
    const courseStatus = ref(''); // 用来存储课程状态
    const ud = ref('')

    
    async function fetchCards() {
        try {
            const res = await axios.post('/admin/dash');
            if (res.data.code === 200) {
                cards.value = res.data.data.map(c => ({
                    ...c,
                    icon: iconMap[c.icon],
                    action: () => router.push(c.route)
                }));
            }
        } catch (error) {
            console.error('获取卡片数据失败：', error);
        }
    }

    async function fetchSem() {
        try {
            const res = await axios.post('/stu/sem');
            if (res.data.code === 200) {
                semester.value = res.data.data
            }
        } catch (error) {
            console.error('获取卡片数据失败：', error);
        }
    }
    // 方法三：根据标题设置显示
    async function setCardVisibleByTitle(title, visible) {
        const card = cards.value.find(c => c.title === title);
        if (card) {
            card.visible = visible;
            // console.log(title,visible)
            try {
                const updateRes = await axios.put('/admin/setDash', {
                    title,
                    visible
                });
                if (updateRes.data.code !== 200) {
                    console.error('更新卡片可见性失败：', updateRes.data.msg);
                }
            } catch (error) {
                console.error('更新卡片可见性失败：', error);
            }
        }
    }
    async function setSemester(v) {
        try {
            const res = await axios.put('/stu/setSem', {semester:v})
            if (res.data.code == 200) {
                semester.value = v;
            }else{
                console.error('更新失败：', res.data.msg);
            }
        } catch (error) {
            console.error('更新失败：', error);
        }
    }

    const visibleCards = computed(() => cards.value.filter(card => card.visible));
        
    async function status(s) {
        try {
            const res = await axios.post('/admin/status', {courseName:s})
            if (res.data.code == 200) {
                courseStatus.value = res.data.data; // 更新课程状态
                // console.log('课程状态:', courseStatus.value); // 打印返回的课程状态
            }else{
                console.error('失败：', res.data.msg);
            }
        } catch (error) {
            console.error('失败：', error);
        }
    }

    async function UD() {
        try {
            const res = await axios.post('/admin/udps')
            if (res.data.code == 200) {
                ud.value = res.data.data;
            }else{
                console.error('失败：', res.data.msg);
            }
        } catch (error) {
            console.error('失败：', error);
        }
    }

    async function setStatus(v,s) {
        try {
            // console.log(v,s)
            const res = await axios.put('/admin/setStatus', {courseName:v,courseStatus:s})
            if (res.data.code == 200) {
                courseStatus.value = s;
            }else{
                console.error('更新失败：', res.data.msg);
            }
        } catch (error) {
            console.error('更新失败：', error);
        }
    }
    return {
        cards,
        visibleCards,
        semester,
        courseStatus,
        ud,
        fetchCards,
        setCardVisibleByTitle,
        setSemester,
        fetchSem,
        status,
        setStatus,
        UD
    };
});