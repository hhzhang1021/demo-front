<template>
  <div class="page1">
    <h1>页面1 - 数据表格</h1>
    <p>这是第一个功能页面，展示三组表格数据。</p>
    
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card>
          <div slot="header">
            <span data-chart-id="page1-table1">产品信息表</span>
          </div>
          <el-table :data="tableData1" style="width: 100%">
            <el-table-column prop="id" label="ID" width="50"></el-table-column>
            <el-table-column prop="name" label="产品名称"></el-table-column>
            <el-table-column prop="price" label="价格" width="80"></el-table-column>
            <el-table-column prop="category" label="类别" width="80"></el-table-column>
          </el-table>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <div slot="header">
            <span data-chart-id="page1-table2">员工信息表</span>
          </div>
          <el-table :data="tableData2" style="width: 100%">
            <el-table-column prop="id" label="ID" width="50"></el-table-column>
            <el-table-column prop="employee" label="员工"></el-table-column>
            <el-table-column prop="department" label="部门"></el-table-column>
            <el-table-column prop="salary" label="薪资" width="80"></el-table-column>
          </el-table>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <div slot="header">
            <span data-chart-id="page1-table3">订单信息表</span>
          </div>
          <el-table :data="tableData3" style="width: 100%">
            <el-table-column prop="id" label="ID" width="50"></el-table-column>
            <el-table-column prop="order" label="订单号"></el-table-column>
            <el-table-column prop="customer" label="客户"></el-table-column>
            <el-table-column prop="amount" label="金额" width="80"></el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import tableData from '../data/tableData.json'

export default {
  name: 'Page1',
  data() {
    return {
      tableData1: tableData.table1,
      tableData2: tableData.table2,
      tableData3: tableData.table3
    }
  }
}
</script>

<style scoped>
.el-row {
  margin-bottom: 20px;
}

.el-card {
  height: 100%;
}
</style>