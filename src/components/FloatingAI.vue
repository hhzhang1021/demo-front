<template>
  <div>
    <!-- 悬浮球 -->
    <div
      v-if="!isExpanded"
      class="floating-ball"
      @click="toggleExpand"
    >
      <div class="main-icon">🤖</div>
    </div>

    <!-- 展开的AI助手界面 -->
    <div
      v-if="isExpanded"
      class="ai-container"
      :style="{ width: aiWidth + 'px', height: aiHeight + 'px', bottom: aiBottom + 'px', right: aiRight + 'px' }"
    >
      <div
        class="ai-header"
        @mousedown="startDrag"
      >
        <span>AI助手</span>
        <i class="el-icon-close" @click="toggleExpand"></i>
      </div>

      <!-- 模式切换按钮 -->
      <div class="mode-switch">
        <el-button 
          size="mini" 
          :type="currentMode === '智能问答' ? 'primary' : 'default'"
          @click="switchMode('智能问答')"
        >
          智能问答
        </el-button>
        <el-button 
          size="mini" 
          :type="currentMode === '数据分析' ? 'primary' : 'default'"
          @click="switchMode('数据分析')"
        >
          数据分析
        </el-button>
      </div>

      <!-- 智能问答模式内容 -->
      <div class="chat-container" ref="chatContainer" v-if="currentMode === '智能问答'">
        <div
          v-for="(message, index) in messages"
          :key="index"
          :class="['message', message.type]"
        >
          <div class="message-content">
            <div v-if="message.type === 'received' && message.content.type === 'location-result'">
              <el-table :data="message.content.results" style="width: 100%">
                <el-table-column prop="title" label="图表标题"></el-table-column>
                <el-table-column prop="location" label="位置"></el-table-column>
                <el-table-column label="操作">
                  <template slot-scope="scope">
                    <el-button
                      size="mini"
                      @click="goToChart(scope.row.path)"
                    >
                      查看
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div v-else>
              <div v-if="message.type === 'received'" v-html="formatMessage(message.content)"></div>
              <div v-else v-html="formatMessage(message.content)"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 数据分析模式内容 -->
      <div class="analysis-container" v-else>
        <!-- 数据分析模式的消息显示区域 -->
        <div class="chat-container" ref="analysisChatContainer" v-if="analysisMessages.length > 0">
          <div
            v-for="(message, index) in analysisMessages"
            :key="index"
            :class="['message', message.type]"
          >
            <div class="message-content">
              <div v-if="message.type === 'received'" v-html="formatMessage(message.content)"></div>
              <div v-else v-html="formatMessage(message.content)"></div>
            </div>
          </div>
        </div>
        
        <div class="no-charts-placeholder" v-else>
          <p>请输入问题开始分析</p>
        </div>
      </div>

      <!-- 图表选择区域 -->
      <el-collapse v-model="activeNames" v-if="currentMode === '数据分析'">
        <el-collapse-item title="📊 选择图表进行分析" name="1">
          <div class="chart-selection-container">
            <!-- 图表选择下拉框 -->
            <div class="chart-select-container">
              <el-select
                v-model="selectedCharts"
                placeholder="请选择要分析的图表"
                popper-class="chart-select-dropdown"
                multiple
                style="width: 100%; margin-bottom: 10px;"
              >
                <el-option
                  v-for="chart in currentRouteCharts"
                  :key="chart.identifiers"
                  :label="chart.identifiers"
                  :value="chart.identifiers"
                ></el-option>
              </el-select>
            </div>

          </div>
        </el-collapse-item>
      </el-collapse>

      <div class="input-container">
        <!-- 智能问答模式的输入区域 -->
        <div v-if="currentMode === '智能问答'">
          <el-input
            type="textarea"
            :rows="3"
            placeholder="请输入问题..."
            v-model="inputMessage">
          </el-input>
          <div style="margin-top: 10px;">
            <el-button
              type="primary"
              @click="sendMessage"
              style="float: right;"
            >
              发送
            </el-button>
            <el-button
              @click="startNewConversation"
              style="float: right; margin-right: 10px;"
            >
              新对话
            </el-button>
          </div>
        </div>
        
        <!-- 数据分析模式的输入区域 -->
        <div v-else>
          <el-input
            type="textarea"
            :rows="2"
            placeholder="请输入您想了解的关于图表的问题..."
            v-model="analysisInputMessage"
            style="margin-bottom: 10px;">
          </el-input>
          <div style="margin-bottom: 10px;">
            <el-button
              type="primary"
              @click="sendAnalysisQuestion"
              style="float: right;"
            >
              发送
            </el-button>
            <el-button
              @click="startNewConversation"
              style="float: right; margin-right: 10px;"
            >
              新对话
            </el-button>
            <el-button
              @click="clearSelectedCharts"
            >
              清空图表
            </el-button>
          </div>
        </div>
      </div>

      <!-- 调整大小的手柄 -->
      <div
        class="resize-handle-top"
        @mousedown="startResizeTop"
      ></div>
      <div
        class="resize-handle-right"
        @mousedown="startResizeRight"
      ></div>
      <div
        class="resize-handle-bottom"
        @mousedown="startResizeBottom"
      ></div>
      <div
        class="resize-handle-left"
        @mousedown="startResizeLeft"
      ></div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import routeChartMapping from '../data/routeChartMapping.json'
import MarkdownIt from 'markdown-it'

export default {
  name: 'FloatingAI',
  data() {
    return {
      isExpanded: false,
      inputMessage: '',
      analysisInputMessage: '',
      selectedCharts: [],
      messages: [
        {
          type: 'received',
          content: '您好！我是您的智能数据分析助手，可以帮您解答问题、分析数据并提供业务洞察。请问有什么我可以帮您的吗？'
        }
      ],
      analysisMessages: [],
      activeNames: ['1'],

      // 可调整大小和位置相关属性
      aiWidth: 400,
      aiHeight: 550,
      aiBottom: 50,
      aiRight: 50,
      isResizing: false,
      isDragging: false,
      lastX: 0,
      lastY: 0,
      resizeDirection: '',
      startWidth: 0,
      startHeight: 0,
      startBottom: 0,
      startRight: 0,
      currentMode: '智能问答',
      md: new MarkdownIt()
    }
  },
  computed: {
    // 获取当前路由下的图表（用于显示可选图表）
    currentRouteCharts() {
      const currentPath = this.$route.path || '/'
      return routeChartMapping[currentPath] || []
    }
  },
  methods: {
    toggleExpand() {
      this.isExpanded = !this.isExpanded
    },
    
    switchMode(mode) {
      this.currentMode = mode
    },
    
    // 滚动到聊天容器底部
    scrollToBottom() {
      this.$nextTick(() => {
        if (this.currentMode === '智能问答' && this.$refs.chatContainer) {
          this.$refs.chatContainer.scrollTop = this.$refs.chatContainer.scrollHeight;
        } else if (this.currentMode === '数据分析' && this.$refs.analysisChatContainer) {
          this.$refs.analysisChatContainer.scrollTop = this.$refs.analysisChatContainer.scrollHeight;
        }
      });
    },
    
    // 格式化消息内容，使用Markdown渲染
    formatMessage(content) {
      if (typeof content !== 'string') return content;
      return this.md.render(content);
    },
    
    sendMessage() {
      if (!this.inputMessage.trim()) return

      // 添加用户消息
      this.messages.push({
        type: 'sent',
        content: this.inputMessage
      })

      // 处理特定查询
      const userMessage = this.inputMessage.toLowerCase()
      const originalMessage = this.inputMessage
      this.inputMessage = ''

      // 检查是否是位置查询
      if (userMessage.includes('在哪') || userMessage.includes('在哪里') || userMessage.includes('位置')) {
        this.handleLocationQuery(userMessage)
        return
      }

      // 调用后端AI接口
      this.callAIInterface(originalMessage)
    },
    
    // 调用后端AI接口
    async callAIInterface(message) {
      try {
        const response = await axios.post('/api/ai/chat', {
          message: message
        })
        
        if (response.data.code === 200) {
          this.messages.push({
            type: 'received',
            content: response.data.data
          })
        } else {
          this.messages.push({
            type: 'received',
            content: '抱歉，AI服务暂时不可用，请稍后再试。'
          })
        }
      } catch (error) {
        console.error('调用AI接口失败:', error)
        this.messages.push({
          type: 'received',
          content: '抱歉，AI服务调用失败，请稍后再试。'
        })
      }
      
      // 滚动到最新消息
      this.scrollToBottom()
    },

    // 开始拖动
    startDrag(event) {
      this.isDragging = true
      this.lastX = event.clientX
      this.lastY = event.clientY

      document.addEventListener('mousemove', this.drag)
      document.addEventListener('mouseup', this.stopDrag)
      event.preventDefault()
    },

    // 拖动过程
    drag(event) {
      if (!this.isDragging) return

      const deltaX = event.clientX - this.lastX
      const deltaY = event.clientY - this.lastY

      // 更新位置
      this.aiRight = Math.max(0, this.aiRight - deltaX)
      this.aiBottom = Math.max(0, this.aiBottom - deltaY)

      this.lastX = event.clientX
      this.lastY = event.clientY
    },

    // 停止拖动
    stopDrag() {
      this.isDragging = false
      document.removeEventListener('mousemove', this.drag)
      document.removeEventListener('mouseup', this.stopDrag)
    },

    // 调整大小相关方法
    startResizeTop(event) {
      this.isResizing = true
      this.resizeDirection = 'top'
      this.lastX = event.clientX
      this.lastY = event.clientY
      // 记录初始状态
      this.startWidth = this.aiWidth
      this.startHeight = this.aiHeight
      this.startBottom = this.aiBottom
      this.startRight = this.aiRight

      document.addEventListener('mousemove', this.resize)
      document.addEventListener('mouseup', this.stopResize)
      event.preventDefault()
    },

    startResizeRight(event) {
      this.isResizing = true
      this.resizeDirection = 'right'
      this.lastX = event.clientX
      this.lastY = event.clientY
      // 记录初始状态
      this.startWidth = this.aiWidth
      this.startHeight = this.aiHeight
      this.startBottom = this.aiBottom
      this.startRight = this.aiRight

      document.addEventListener('mousemove', this.resize)
      document.addEventListener('mouseup', this.stopResize)
      event.preventDefault()
    },

    startResizeBottom(event) {
      this.isResizing = true
      this.resizeDirection = 'bottom'
      this.lastX = event.clientX
      this.lastY = event.clientY
      // 记录初始状态
      this.startWidth = this.aiWidth
      this.startHeight = this.aiHeight
      this.startBottom = this.aiBottom
      this.startRight = this.aiRight

      document.addEventListener('mousemove', this.resize)
      document.addEventListener('mouseup', this.stopResize)
      event.preventDefault()
    },

    startResizeLeft(event) {
      this.isResizing = true
      this.resizeDirection = 'left'
      this.lastX = event.clientX
      this.lastY = event.clientY
      // 记录初始状态
      this.startWidth = this.aiWidth
      this.startHeight = this.aiHeight
      this.startBottom = this.aiBottom
      this.startRight = this.aiRight

      document.addEventListener('mousemove', this.resize)
      document.addEventListener('mouseup', this.stopResize)
      event.preventDefault()
    },

    resize(event) {
      if (!this.isResizing) return
      
      const deltaX = event.clientX - this.lastX
      const deltaY = event.clientY - this.lastY
      
      switch (this.resizeDirection) {
        case 'top':
          // 顶部边框调整：保持底部位置不变
          this.aiHeight = Math.max(300, this.startHeight - deltaY)
          this.aiBottom = this.startBottom
          break
        case 'left':
          // 左侧边框调整：保持右侧位置不变
          this.aiWidth = Math.max(300, this.startWidth - deltaX)
          this.aiRight = this.startRight
          break
      }
    },

    stopResize() {
      this.isResizing = false
      this.resizeDirection = ''
      document.removeEventListener('mousemove', this.resize)
      document.removeEventListener('mouseup', this.stopResize)
    },

    // 开始新的对话
    startNewConversation() {
      this.messages = [
        {
          type: 'received',
          content: '您好！我是您的智能数据分析助手，可以帮您解答问题、分析数据并提供业务洞察。请问有什么我可以帮您的吗？'
        }
      ]
      this.inputMessage = ''
      this.selectedCharts = []
      this.analysisMessages = []
      this.analysisInputMessage = ''
    },

    // 清空选中的图表
    clearSelectedCharts() {
      this.selectedCharts = [];
    },
    
    // 开始分析
    startAnalysis() {
      if (this.selectedCharts.length === 0) {
        this.$message.warning('请先选择要分析的图表');
        return;
      }
      
      this.$message.success(`已选择 ${this.selectedCharts.length} 个图表进行分析`);
    },
    
    // 发送数据分析问题
    sendAnalysisQuestion() {
      if (!this.analysisInputMessage.trim()) {
        this.$message.warning('请输入问题后再发送');
        return;
      }
      
      // 添加用户消息到分析消息列表
      this.analysisMessages.push({
        type: 'sent',
        content: this.analysisInputMessage
      });
      
      const userQuestion = this.analysisInputMessage;
      this.analysisInputMessage = '';
      
      // 调用后端AI接口进行数据分析
      this.callAIAnalysisWithData(userQuestion);
    },
    
    // 调用AI进行数据分析（新方法）
    async callAIAnalysisWithData(question) {
      try {
        // 获取选中的图表ID列表
        const identifiers = this.selectedCharts;
        //弹窗显示选中的图标ID列表
        console.log('选中的图表ID列表:', identifiers);
        const response = await axios.post('/api/ai/chat-with-data', {
          message: question,
          identifiers: identifiers
        })
        
        if (response.data.code === 200) {
          this.analysisMessages.push({
            type: 'received',
            content: response.data.data
          })
        } else {
          this.analysisMessages.push({
            type: 'received',
            content: '抱歉，AI数据分析服务暂时不可用，请稍后再试。'
          })
        }
      } catch (error) {
        console.error('调用AI数据分析接口失败:', error)
        this.analysisMessages.push({
          type: 'received',
          content: '抱歉，AI数据分析服务调用失败，请稍后再试。'
        })
      }
      
      // 滚动到最新消息
      this.scrollToBottom()
    },
    
    // 调用AI进行数据分析（保留原有方法，但不再使用）
    async callAIAnalysis(message) {
      try {
        const response = await axios.post('/api/ai/chat', {
          message: message
        })
        
        if (response.data.code === 200) {
          this.analysisMessages.push({
            type: 'received',
            content: response.data.data
          })
        } else {
          this.analysisMessages.push({
            type: 'received',
            content: '抱歉，AI数据分析服务暂时不可用，请稍后再试。'
          })
        }
      } catch (error) {
        console.error('调用AI数据分析接口失败:', error)
        this.analysisMessages.push({
          type: 'received',
          content: '抱歉，AI数据分析服务调用失败，请稍后再试。'
        })
      }
      
      // 滚动到最新消息
      this.scrollToBottom()
    }
  },

  // 组件销毁前清理事件监听器
  beforeDestroy() {
    document.removeEventListener('mousemove', this.drag)
    document.removeEventListener('mouseup', this.stopDrag)
    document.removeEventListener('mousemove', this.resize)
    document.removeEventListener('mouseup', this.stopResize)
  },
  
  // 监听消息变化，自动滚动到底部
  watch: {
    messages: 'scrollToBottom',
    analysisMessages: 'scrollToBottom'
  },
  
  // 组件更新后确保滚动到底部
  updated() {
    this.scrollToBottom();
  }
}
</script>

<style scoped>
.floating-ball {
  position: fixed;
  bottom: 50px;
  right: 50px;
  width: 60px;
  height: 60px;
  background-color: #409EFF;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 20px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.3);
  z-index: 1000;
  flex-direction: column;
}

.floating-ball .main-icon {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.ai-container {
  position: fixed;
  bottom: 50px;
  right: 50px;
  width: 400px;
  height: 550px;
  background-color: white;
  border-radius: 10px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  z-index: 1000;
  min-width: 300px;
  min-height: 300px;
}

.ai-header {
  height: 50px;
  background-color: #409EFF;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  cursor: move;
}

.mode-switch {
  display: flex;
  justify-content: center;
  padding: 10px 0;
  gap: 10px;
  border-bottom: 1px solid #eee;
}

.ai-header .el-icon-close {
  cursor: pointer;
  font-size: 20px;
}

.chat-container {
  flex: 1;
  padding: 15px;
  overflow-y: auto;
}

.message {
  margin-bottom: 8px;
}

.message.sent {
  text-align: right;
}

.message.received {
  text-align: left;
}

.message-content {
  display: inline-block;
  padding: 5px;
  border-radius: 5px;
  max-width: 80%;
  word-wrap: break-word;
}

.message.sent .message-content {
  background-color: #409EFF;
  color: white;
}

.message.received .message-content {
  background-color: #f0f0f0;
  color: #333;
}

.message-content :deep(h1),
.message-content :deep(h2),
.message-content :deep(h3) {
  margin: 10px 0;
  font-weight: bold;
}

.message-content :deep(h1) {
  font-size: 1.5em;
  border-bottom: 1px solid #ddd;
  padding-bottom: 5px;
}

.message-content :deep(h2) {
  font-size: 1.3em;
}

.message-content :deep(h3) {
  font-size: 1.1em;
}

.message-content :deep(p) {
  margin: 4px 0;
  line-height: 1.5;
}

.message-content :deep(strong) {
  font-weight: bold;
}

.message-content :deep(em) {
  font-style: italic;
}

.message-content :deep(ul),
.message-content :deep(ol) {
  margin: 10px 0;
  padding-left: 20px;
}

.message-content :deep(li) {
  margin: 5px 0;
}

.message-content :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 10px 0;
}

.message-content :deep(th),
.message-content :deep(td) {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

.message-content :deep(th) {
  background-color: #f5f5f5;
  font-weight: bold;
}

.message-content :deep(img) {
  max-width: 100%;
  height: auto;
}

.message-content :deep(code) {
  background-color: #f5f5f5;
  padding: 2px 4px;
  border-radius: 3px;
  font-family: monospace;
}

.message-content :deep(pre) {
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 5px;
  overflow-x: auto;
}

.message-content :deep(pre code) {
  background-color: transparent;
  padding: 0;
}

.message-content :deep(blockquote) {
  border-left: 4px solid #ddd;
  padding: 0 15px;
  margin: 10px 0;
  color: #666;
}

.el-collapse-item__content {
  padding-bottom: 10px;
}

.no-charts {
  color: #999;
  font-style: italic;
  text-align: center;
  margin: 10px 0;
}

.input-container {
  padding: 15px;
  border-top: 1px solid #eee;
}

/* 自定义下拉菜单样式 */
.chart-select-dropdown {
  max-height: 150px;
  overflow-y: auto;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.chart-select-container {
  margin: 10px 0;
}

.chart-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.chart-actions .el-button {
  padding: 8px 16px;
}

/* 调整大小手柄样式 */
.resize-handle-top,
.resize-handle-right,
.resize-handle-bottom,
.resize-handle-left {
  position: absolute;
  background-color: transparent;
  z-index: 1001;
}

.resize-handle-top {
  top: -5px;
  left: 0;
  width: 100%;
  height: 10px;
  cursor: n-resize;
}

.resize-handle-right {
  top: 0;
  right: -5px;
  width: 10px;
  height: 100%;
  cursor: e-resize;
}

.resize-handle-bottom {
  bottom: -5px;
  left: 0;
  width: 100%;
  height: 10px;
  cursor: s-resize;
}

.resize-handle-left {
  top: 0;
  left: -5px;
  width: 10px;
  height: 100%;
  cursor: w-resize;
}

.analysis-container {
  flex: 1;
  padding: 15px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.no-charts-placeholder {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #999;
}
</style>