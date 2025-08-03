<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount,ref } from 'vue';
import { setupAutoLogout } from '@/stores/auto-logout.js';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

const router = useRouter();
let logoutControl;

onMounted(() => {
  logoutControl = setupAutoLogout(3600 * 1000, () => { 
    ElMessage.warning('登录超时，请重新登录');
    sessionStorage.clear();
    router.replace('/login');
  });
  logoutControl.start();
});

onBeforeUnmount(() => {
  logoutControl.stop();
});
</script>

<style>
body {
  margin: 0;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  background-color: #f2f2f2;
}
</style>
