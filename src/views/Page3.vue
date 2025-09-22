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
import axios from 'axios'
import Chart from 'chart.js'

export default {
  name: 'Page3',
  data() {
    return {
      chart1Instance: null,
      chart2Instance: null,
      chart3Instance: null,
      chart1Data: null,
      chart2Data: null,
      chart3Data: null
    }
  },
  async mounted() {
    await this.loadData()
    this.renderChart1()
    this.renderChart2()
    this.renderChart3()
  },
  methods: {
    async loadData() {
      try {
        const [res1, res2, res3] = await Promise.all([
          axios.get('/api/page3/chart1'),
          axios.get('/api/page3/chart2'),
          axios.get('/api/page3/chart3')
        ])
        
        if (res1.data.code === 200) {
          this.chart1Data = res1.data.data
        }
        
        if (res2.data.code === 200) {
          this.chart2Data = res2.data.data
        }
        
        if (res3.data.code === 200) {
          this.chart3Data = res3.data.data
        }
      } catch (error) {
        console.error('获取图表数据失败:', error)
        this.$message.error('获取图表数据失败')
      }
    },
    
    renderChart1() {
      if (!this.chart1Data) return
      
      // 如果已有实例，先销毁
      if (this.chart1Instance) {
        this.chart1Instance.destroy()
      }
      
      const ctx = this.$refs.chart1.getContext('2d')
      const labels = this.chart1Data.data.map(item => item.date)
      const data = this.chart1Data.data.map(item => item.visitors)
      
      this.chart1Instance = new Chart(ctx, {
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
      if (!this.chart2Data) return
      
      // 如果已有实例，先销毁
      if (this.chart2Instance) {
        this.chart2Instance.destroy()
      }
      
      const ctx = this.$refs.chart2.getContext('2d')
      const labels = this.chart2Data.data.map(item => item.hour)
      const data = this.chart2Data.data.map(item => item.users)
      
      this.chart2Instance = new Chart(ctx, {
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
      if (!this.chart3Data) return
      
      // 如果已有实例，先销毁
      if (this.chart3Instance) {
        this.chart3Instance.destroy()
      }
      
      const ctx = this.$refs.chart3.getContext('2d')
      const labels = this.chart3Data.data.map(item => item.quarter)
      const data = this.chart3Data.data.map(item => item.revenue)
      
      this.chart3Instance = new Chart(ctx, {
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
  },
  watch: {
    chart1Data: {
      handler() {
        this.renderChart1()
      },
      deep: true
    },
    chart2Data: {
      handler() {
        this.renderChart2()
      },
      deep: true
    },
    chart3Data: {
      handler() {
        this.renderChart3()
      },
      deep: true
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