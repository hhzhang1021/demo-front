<template>
  <div id="app">
    <el-container style="height: 100vh;">
      <el-aside width="200px">
        <el-menu :default-active="$route.path" router>
          <el-menu-item index="/">首页</el-menu-item>
          <el-menu-item index="/page1">页面1</el-menu-item>
          <el-menu-item index="/page2">页面2</el-menu-item>
          <el-menu-item index="/page3">页面3</el-menu-item>
        </el-menu>
      </el-aside>
      
      <el-container>
        <el-header style="background-color: #409EFF; color: white; display: flex; align-items: center;">
          AI助手演示系统
        </el-header>
        
        <el-main>
          <router-view/>
        </el-main>
      </el-container>
    </el-container>
    
    <!-- 悬浮AI助手组件 -->
    <FloatingAI/>
  </div>
</template>

<script>
import FloatingAI from './components/FloatingAI.vue'

export default {
  name: 'App',
  components: {
    FloatingAI
  }
}
</script>

<style>
#app {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
}

.el-header {
  font-size: 20px;
}
</style>