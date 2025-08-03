// course.js  
import { defineStore } from 'pinia'
import axios from 'axios'
export const useCourseStore = defineStore('course', {
  state: () => ({
    courses: [],
    pages: { page: 1, size: 14, total: 0, keyword: null }
  }),
  actions: {
    async fetchCourses() {
      const res = await axios.post('/admin/course',{
        pageNum:this.pages.page,
        pageSize:this.pages.size,
        keyword: this.pages.keyword
      })
      if (res.data.code == 200) {
        this.courses = (res.data.data.result || []).map(c => ({
          ...c,
          semester: c.semester === 'Spring' ? '春季' : (c.semester === 'Autumn' ? '秋季' : c.semester)
        }))
        this.pages.total = parseInt(res.data.data.total) || 0
        // console.log(res.data.data)
      }
    },
    async createCourse(payload) {
      const res = await axios.post('/admin/addCourse', payload)
      return res.data
    },
    async updateCourse(row){
      // console.log(row)
      const res = await axios.put('/admin/updateCourse',row)
      return res.data
    },
    async deleteCourse(data) {
      const res = await axios.delete('/admin/delCourse',{data:[data.courseCode]})
      return res.data
    },
    async deleteCourses(data){
      // console.log(data.ids)
      const res = await axios.delete('/admin/delCourse',{data:data.ids})
      return res.data
    }
  }
})