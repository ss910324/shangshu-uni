<template>
  <view class="container">
    <!-- 表单内容 -->
    <view class="form-container">
      <!-- 部门选择 -->
      <view class="form-item">
        <view class="form-label">部门</view>
        <view class="form-select" @click="showDepartment = true">
          <text class="select-text">{{ department || '请选择部门' }}</text>
          <icon class="iconfont iconjiantou"></icon>
        </view>
      </view>
      
      <!-- 岗位选择 -->
      <view class="form-item">
        <view class="form-label">岗位</view>
        <view class="form-select" @click="showPosition = true">
          <text class="select-text">{{ position || '请选择岗位' }}</text>
          <icon class="iconfont iconjiantou"></icon>
        </view>
      </view>
      
      <!-- 手机号输入 -->
      <view class="form-item">
        <view class="form-label">手机号</view>
        <input type="number" class="form-input" placeholder="请输入手机号" v-model="phone" maxlength="11" />
      </view>
      
      <!-- 用户ID输入 -->
      <view class="form-item">
        <view class="form-label">用户ID</view>
        <input type="text" class="form-input" placeholder="请输入用户ID" v-model="userId" />
      </view>
      
      <!-- 商务姓名输入 -->
      <view class="form-item">
        <view class="form-label">商务姓名</view>
        <input type="text" class="form-input" placeholder="请输入商务姓名" v-model="businessName" />
      </view>
      
      <!-- 区域代理ID输入 -->
      <view class="form-item">
        <view class="form-label">区域代理ID</view>
        <input type="text" class="form-input" placeholder="请输入区域代理ID" v-model="agentId" />
      </view>
    </view>
    
    <!-- 提交按钮 -->
    <view class="submit-btn" @click="sendInvitation">
      发出邀请加入
    </view>
    
    <!-- 部门选择器 -->
    <picker v-if="showDepartment" mode="selector" :range="departmentList" @change="changeDepartment">
      <view class="picker-mask"></view>
    </picker>
    
    <!-- 岗位选择器 -->
    <picker v-if="showPosition" mode="selector" :range=" positionList " @change="changePosition">
      <view class="picker-mask"></view>
    </picker>
  </view>
</template>

<script>
export default {
  data() {
    return {
      department: '部门1', // 默认选中部门1
      position: '商务', // 默认选中商务
      phone: '',
      userId: '',
      businessName: '',
      agentId: '',
      showDepartment: false,
      showPosition: false,
      departmentList: ['部门1', '部门2', '部门3'],
      positionList: ['商务', '销售', '市场']
    }
  },
  methods: {
    // 返回上一页
    goBack() {
      uni.navigateBack()
    },
    
    // 改变部门选择
    changeDepartment(e) {
      this.department = this.departmentList[e.detail.value]
      this.showDepartment = false
    },
    
    // 改变岗位选择
    changePosition(e) {
      this.position = this.positionList[e.detail.value]
      this.showPosition = false
    },
    
    // 表单验证
    validateForm() {
      if (!this.phone) {
        uni.showToast({ title: '请输入手机号', icon: 'none' })
        return false
      }
      
      // 简单的手机号验证
      const phoneRegex = /^1[3-9]\d{9}$/
      if (!phoneRegex.test(this.phone)) {
        uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
        return false
      }
      
      return true
    },
    
    // 发出邀请
    sendInvitation() {
      if (!this.validateForm()) {
        return
      }
      
      // 准备请求数据
      const formData = {
        department: this.department,
        position: this.position,
        phone: this.phone,
        userId: this.userId,
        businessName: this.businessName,
        agentId: this.agentId
      }
      
      // 这里应该是实际的API调用，暂时用模拟
      uni.showLoading({ title: '发送中...' })
      
      setTimeout(() => {
        uni.hideLoading()
        // 模拟成功
        uni.showToast({ title: '邀请发送成功' })
        
        // 发送成功后返回上一页
        setTimeout(() => {
          this.goBack()
        }, 1500)
        
        // 实际API调用示例
        /*
        uni.request({
          url: 'your-api-url',
          method: 'POST',
          data: formData,
          success: (res) => {
            uni.hideLoading()
            if (res.data.code === 0) {
              uni.showToast({ title: '邀请发送成功' })
              setTimeout(() => {
                this.goBack()
              }, 1500)
            } else {
              uni.showToast({ title: res.data.message || '发送失败', icon: 'none' })
            }
          },
          fail: (err) => {
            uni.hideLoading()
            uni.showToast({ title: '网络请求失败', icon: 'none' })
          }
        })
        */
      }, 1500)
    }
  }
}
</script>

<style scoped>
.container {
    padding: 20rpx 30rpx;
  min-height: 100vh;
  background-color: #f7f7f7;
}

/* 导航栏样式 */
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 30rpx;
  background-color: #fff;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 10;
}

.nav-back {
  width: 80rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.nav-back .iconfont {
  font-size: 36rpx;
  color: #333;
}

.nav-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  flex: 1;
  text-align: center;
}

.nav-right {
  width: 80rpx;
}

/* 表单容器样式 */
.form-container {
  margin-top: 20rpx;
  padding-bottom: 30rpx;
}

/* 表单项样式 */
.form-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20rpx;
  border-radius: 16rpx;
  height: 96rpx;
  line-height: 96rpx;
  margin-bottom: 20rpx;
  background-color: #fff;
}

.form-label {
  font-size: 30rpx;
  color: #333;
  width: 180rpx;
}

.form-input {
  flex: 1;
  font-size: 30rpx;
  color: #666;
  text-align: right;
  padding: 0;
}

.form-select {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.select-text {
  font-size: 30rpx;
  color: #666;
  margin-right: 10rpx;
}

.form-select .iconfont {
  font-size: 24rpx;
  color: #999;
  transform: rotate(90deg);
}

/* 提交按钮样式 */
.submit-btn {
  height: 88rpx;
  background: linear-gradient(270deg, #E62C3B 0%, #F74352 100%);
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  color: #fff;
  font-weight: bold;
}

.submit-btn:active {
  background: linear-gradient(270deg, #E62C3B 0%, #F74352 100%);
  transform: scale(0.98);
}

/* 选择器遮罩 */
.picker-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: transparent;
  z-index: 100;
}
</style>