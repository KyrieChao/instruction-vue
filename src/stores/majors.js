import { defineStore } from 'pinia'
import axios from 'axios'
export const useMajorStore = defineStore('majors', {
    state: () => ({
    }),
    actions: {
        async major(m) {
            const res = await axios.post('/major/info', {
                pageSize: m.pageSize,
                pageNum: m.pageNum,
                keyword: m.keyword
            })
            return res.data
        },
        async delete(m) {
            // console.log(m)
            const res = await axios.delete('/major/del', { data: m })
            return res.data
        },
        async add(form) {
            // console.log(form)
            const res = await axios.post('/major/add', form)
            return res.data
        },
        async set(form) {
            // console.log(form)
            const res = await axios.put('/major/set', form)
            return res.data
        },
        
    }
})