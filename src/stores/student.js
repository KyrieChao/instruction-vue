// src/stores/student.js  
import { defineStore } from 'pinia'
import axios from 'axios'

export const useStudentStore = defineStore('student', {
    state: () => ({
        students: [],
        pagination: { page: 1, size: 14, total: 0 ,keyword:null}
    }),
    actions: {
        async fetchStudents() {
            const res = await axios.post('/admin/all-info', {
                role: 'S',
                pageNum: this.pagination.page,
                pageSize: this.pagination.size,
                keyword:this.pagination.keyword
            })
            if (res.data.code == 200) {
                this.students = (res.data.data.result || []).map(s => ({
                    ...s,
                    sex: s.sex === 'M' ? '男' : (s.sex === 'F' ? '女' : s.sex)
                }))
                this.pagination.total = parseInt(res.data.data.total) || 0
            }
        },
        async addStudent(stu) {
            const res = await axios.post('/admin/add', stu)
            // console.log(stu,res.data)
            return res.data
        },
        async updateStudent(stu){
            // console.log(stu)
            const res = await axios.post('/admin/set', stu)
            // console.log(stu,res.data)
            return res.data
        },
        async deleteStudent(data) {
            const res = await axios.delete('/admin/delUser', {
                data: {
                    list: [data.mark],
                    role: 'S'
                }
            })
            return res.data
        },
        async deleteStudents(data) {
            // console.log(data.ids)
            const res = await axios.delete('/admin/delUser', {
                data: {
                    list: data.ids,
                    role: 'S'
                }
            })
            return res.data
        },
        async setClass(data) {
            // console.log(data.ids,data.className)
            const res = await axios.post('/admin/batch-class', {list: data.ids,className:data.className})
            return res.data
        }
    }
})