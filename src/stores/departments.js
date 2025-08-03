import { defineStore } from 'pinia';
import axios from 'axios';

export const usedept = defineStore('departments', {
    state: () => ({
        dept: [],
        total: 0
    }),
    actions: {
        // 获取部门数据
        async fetchDepartments(pageNum = 1, pageSize = 8, keyword = '') {
            try {
                const res = await axios.post('/dep/dept', {
                    pageNum,
                    pageSize,
                    keyword
                });

                if (res.data.code === 200) {
                    this.dept = res.data.data.result;
                    this.total = Number(res.data.data.total);
                    return {
                        success: true,
                        data: {
                            result: this.dept,
                            total: this.total
                        }
                    };
                } else {
                    return { success: false, message: res.data.msg || '请求失败' };
                }
            } catch (err) {
                return { success: false, message: err.message || '网络错误' };
            }
        },

        // 添加部门
        async addDept(dept) {
            const res = await axios.post('/dep/addDept', dept);
            return res.data;
        },

        // 更新部门
        async updateDept(dept) {
            const res = await axios.put('/dep/updateDept', dept);
            return res.data;
        },

        // 删除部门
        async delDept(deptName) {
            const res = await axios.delete('/dep/delDept', { data: { deptName } });
            return res.data;
        },
        async Department(){
            const res = await axios.post('/dep/dept-i')
            return res.data
        }
    }
});
