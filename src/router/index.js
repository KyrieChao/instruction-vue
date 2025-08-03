import { createRouter, createWebHashHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Home from '../views/Home.vue'
import Profile from '../views/Profile.vue'
import Improve from '../views/Improve.vue'
import DashboardPanel from '../components/admin/DashboardPanel.vue'
import StudentManager from '../components/admin/StudentManager.vue'
import AnnouncementCenter from '../components/admin/AnnouncementCenter.vue'
import CourseManager from '../components/admin/CourseManager.vue'
import TeacherManager from '../components/admin/TeacherManager.vue'
import departments from '../components/admin/departments.vue'
import classes from '../components/admin/classes.vue'
import majors from '../components/admin/majors.vue'
import AdminLayout from '../views/layout/AdminLayout.vue'
import demo from '../demo.vue'
import cohort from '../components/admin/cohort.vue'
import Control from '../components/admin/Control.vue'
import MemberLayout from '../views/layout/MemberLayout.vue'
import Dashboard from '../components/member/Dashboard.vue'
import Course_Selection from '../components/member/Course_Selection.vue'
import View_Courses from '../components/member/View_Courses.vue'
import HomeWork from '../components/member/HomeWork.vue'
import Score from '../components/member/Score.vue'
import Repas from '../components/admin/Repas.vue'

// 路由配置
const routes = [
    {
        path: '/login',
        name: 'Login',
        component: Login
    },
    {
        path: '/',
        redirect: '/login' // 当访问根路径时，自动重定向到 /login
    },
    {
        path: '/home',
        name: 'Home',
        component: Home
    },
    {
        path: '/profile',
        name: 'Profile',
        component: Profile
    },
    {
        path: '/improve',
        name: 'Improve',
        component: Improve
    },
    {
        path: '/admin',
        name: 'AdminRoot',
        component: AdminLayout,
        children: [
            { path: '', name: 'AdminLayout', redirect: 'dashboard' },
            { path: 'dashboard', component: DashboardPanel },
            { path: 'students', component: StudentManager },
            { path: 'teachers', component: TeacherManager },
            { path: 'courses', component: CourseManager },
            { path: 'announcement', component: AnnouncementCenter },
            { path: 'classes', component: classes },
            { path: 'majors', component: majors },
            { path: 'departments', component: departments },
            { path: 'cohort', component: cohort },
            { path: 'control', component: Control },
            { path: 're-pas', component: Repas },
        ]
    },
    {
        path: '/demo',
        name: 'demo',
        component: demo
    },
    {
        path: '/me',
        name: 'student',
        component: MemberLayout,
        children: [
            { path: '', name: 'MemberLayout', redirect: 'dashboard' },
            { path: 'dashboard', component: Dashboard },
            { path: 'course-selection', component: Course_Selection },
            { path: 'view-course', component: View_Courses },
            { path: 'home-work', component: HomeWork },
            { path: 'score', component: Score },
        ]
    }
]

// 创建路由实例
const router = createRouter({
    history: createWebHashHistory(),
    routes
})

// 导航守卫：确保未登录用户不能访问登录页面
router.beforeEach((to, from, next) => {
    const isLoggedIn = sessionStorage.getItem('num') && sessionStorage.getItem('role');
    // 如果是访问登录页面并且已经登录，重定向到首页
    if (to.name === 'Login' && isLoggedIn) {
        next({ name: 'Home' }); // 登录后访问登录页会被重定向到首页
    } else if (to.name !== 'Login' && !isLoggedIn) {
        next({ name: 'Login' }); // 未登录时访问非登录页面，跳转到登录页面
    } else {
        next(); // 允许继续访问
    }
})
export default router
