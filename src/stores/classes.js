import { defineStore } from 'pinia'
import axios from 'axios'
export const useClass = defineStore('classes', {
    state: () => ({
        class: [],
    }),
    actions: {
        async class({ page, size, keyword }) {
            const response = await axios.post('/class/info', {
                page: page,
                size: size,
                keyword: keyword
            })
            return response.data
        }, async classO() {
            const response = await axios.post('/class/info-i')
            return response.data
        }, 
        async addClass(c) {
            // console.log(c)
            const res = await axios.post('/class/add', c)
            return res.data
        },
        async setClass(c) {
            // console.log(c)
            const res = await axios.put('/class/update', c)
            return res.data
        },

        async delClass(c) {
            // console.log(c)
            const res = await axios.delete('/class/del', { data: c })
            return res.data
        },
        async major(m) {
            // console.log(m)
            const res = await axios.post('/major/info-i',m)
            return res.data
        }
    }
});