<template>
  <div class="page3">
    <h1>页面3 - 折线图</h1>
    <p>这是第三个功能页面，展示三组折线图数据。</p>
    
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card>
          <div slot="header">
            <span data-chart-id="page3-chart1">网站访问量趋势</span>
          </div>
          <div class="chart-container">
            <canvas ref="chart1"></canvas>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <div slot="header">
            <span data-chart-id="page3-chart2">用户活跃度</span>
          </div>
          <div class="chart-container">
            <canvas ref="chart2"></canvas>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <div slot="header">
            <span data-chart-id="page3-chart3">收入增长趋势</span>
          </div>
          <div class="chart-container">
            <canvas ref="chart3"></canvas>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import lineChartData from '../data/lineChartData.json'

export default {
  name: 'Page3',
  data() {
    return {
      chart1Data: lineChartData.chart1,
      chart2Data: lineChartData.chart2,
      chart3Data: lineChartData.chart3
    }
  },
  mounted() {
    this.renderChart1()
    this.renderChart2()
    this.renderChart3()
  },
  methods: {
    renderChart1() {
      const ctx = this.$refs.chart1.getContext('2d')
      const labels = this.chart1Data.data.map(item => item.date)
      const data = this.chart1Data.data.map(item => item.visitors)
      
      // eslint-disable-next-line no-undef
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: '访问量',
            data: data,
            fill: false,
            borderColor: 'rgba(64, 158, 255, 1)',
            tension: 0.1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            yAxes: [{
              ticks: {
                beginAtZero: true
              }
            }]
          }
        }
      })
    },
    
    renderChart2() {
      const ctx = this.$refs.chart2.getContext('2d')
      const labels = this.chart2Data.data.map(item => item.hour)
      const data = this.chart2Data.data.map(item => item.users)
      
      // eslint-disable-next-line no-undef
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: '用户数',
            data: data,
            fill: false,
            borderColor: 'rgba(255, 159, 64, 1)',
            tension: 0.1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            yAxes: [{
              ticks: {
                beginAtZero: true
              }
            }]
          }
        }
      })
    },
    
    renderChart3() {
      const ctx = this.$refs.chart3.getContext('2d')
      const labels = this.chart3Data.data.map(item => item.quarter)
      const data = this.chart3Data.data.map(item => item.revenue)
      
      // eslint-disable-next-line no-undef
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: '收入',
            data: data,
            fill: false,
            borderColor: 'rgba(153, 102, 255, 1)',
            tension: 0.1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            yAxes: [{
              ticks: {
                beginAtZero: true
              }
            }]
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.el-row {
  margin-bottom: 20px;
}

.chart-container {
  position: relative;
  height: 300px;
}

.el-card {
  height: 100%;
}
</style>