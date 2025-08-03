// announcement.js 
import { defineStore } from 'pinia';
import axios from 'axios';
// 公告状态管理
export const useAnnouncementStore = defineStore('announcement', {
  state: () => ({
    students: [],
    aoc: { title: '',content: '',targets: ''}
  }),
  actions: {
    async publish(form) {
      const res = await axios.post('/admin/Announcement', {
        title:form.title,
        content:form.content,
        target_group:form.targets
      })
      // console.log(res.data, form)
      return res.data
    }
  }
});

