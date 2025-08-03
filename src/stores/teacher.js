// stores/teacher.js  
import { defineStore } from 'pinia'
import axios from 'axios'

export const useTeacherStore = defineStore('teacher', {
    state: () => ({
        teachers: [],
        localPagination: { page: 1, size: 14, total: 0, keyword: null }
    }),
    actions: {
        async fetchTeachers() {
            const res = await axios.post('/admin/all-info', {
                role: 'T',
                pageNum: this.localPagination.page,
                pageSize: this.localPagination.size,
                keyword: this.localPagination.keyword
            })
            if (res.data.code == 200) {
                this.teachers = (res.data.data.result || []).map(s => ({
                    ...s,
                    sex: s.sex === 'M' ? '男' : (s.sex === 'F' ? '女' : s.sex),
                }))          // ← 直接赋值
                this.localPagination.total = parseInt(res.data.data.total) || 0
            }
        },
        async addTeacher(tea) {
            const res = await axios.post('/admin/add', tea)
            // console.log(tea, res.data)
            return res.data
        },
        async updateTeacher(tea) {
            const res = await axios.post('/admin/set', tea)
            // console.log(tea, res.data)
            return res.data
        },
        async deleteTeacher(data) {
            const res = await axios.delete('/admin/delUser', {
                data: {
                    list: [data.mark],
                    role: 'T'
                }
            })
            return res.data
        },
        async deleteTeachers(data) {
            // console.log(data.ids)
            const res = await axios.delete('/admin/delUser', {
                data: {
                    list: data.ids,
                    role: 'T'
                }
            })
            return res.data
        }
    }
})