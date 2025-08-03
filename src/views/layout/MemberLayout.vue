<template>
    <div class="student-container">
        <main class="student-main">
            <router-view></router-view>
        </main>
    </div>
</template>

<script>
export default {
    name: 'StudentLayout'
}
</script>

<style scoped>
.student-container {
    width: 100%;
    min-height: 100vh;
    background-color: #f5f7fa;
}

.student-main {
    max-width: 1400px;
    margin: 0 auto;
    padding: 20px;
}
</style>