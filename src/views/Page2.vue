<template>
  <div class="page2">
    <h1>页面2 - 柱状图</h1>
    <p>这是第二个功能页面，展示三组柱状图数据。</p>
    
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card>
          <div slot="header">
            <span data-chart-id="page2-chart1">月度销售额</span>
          </div>
          <div class="chart-container">
            <canvas ref="chart1"></canvas>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <div slot="header">
            <span data-chart-id="page2-chart2">部门人数统计</span>
          </div>
          <div class="chart-container">
            <canvas ref="chart2"></canvas>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <div slot="header">
            <span data-chart-id="page2-chart3">产品类别销量</span>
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
import barChartData from '../data/barChartData.json'

export default {
  name: 'Page2',
  data() {
    return {
      chart1Data: barChartData.chart1,
      chart2Data: barChartData.chart2,
      chart3Data: barChartData.chart3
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
      const labels = this.chart1Data.data.map(item => item.month)
      const data = this.chart1Data.data.map(item => item.sales)
      
      // eslint-disable-next-line no-undef
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: '销售额',
            data: data,
            backgroundColor: 'rgba(64, 158, 255, 0.5)',
            borderColor: 'rgba(64, 158, 255, 1)',
            borderWidth: 1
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
      const labels = this.chart2Data.data.map(item => item.department)
      const data = this.chart2Data.data.map(item => item.count)
      
      // eslint-disable-next-line no-undef
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: '人数',
            data: data,
            backgroundColor: 'rgba(255, 159, 64, 0.5)',
            borderColor: 'rgba(255, 159, 64, 1)',
            borderWidth: 1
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
      const labels = this.chart3Data.data.map(item => item.category)
      const data = this.chart3Data.data.map(item => item.sales)
      
      // eslint-disable-next-line no-undef
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: '销量',
            data: data,
            backgroundColor: 'rgba(153, 102, 255, 0.5)',
            borderColor: 'rgba(153, 102, 255, 1)',
            borderWidth: 1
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