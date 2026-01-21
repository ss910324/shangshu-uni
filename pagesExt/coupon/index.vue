<!-- 我的优惠券 -->
<template>
  <view class="coupon-page">
    <!-- 导航栏 -->
    <view class="nav-bar">
      <view class="tabs">
        <text
          class="tab"
          :class="{ active: receive_status == '1' }"
          @click="switchTab('1')"
          >未使用</text
        >
        <text
          class="tab"
          :class="{ active: receive_status == '2' }"
          @click="switchTab('2')"
          >已使用</text
        >
        <text
          class="tab"
          :class="{ active: receive_status == '3' }"
          @click="switchTab('3')"
          >已过期</text
        >
      </view>
    </view>

    <!-- 优惠券列表 -->
    <scroll-view class="coupon-list" scroll-y>
      <view class="coupon-item" v-for="(item, index) in coupons" :key="index"  :class="{ 'fontGrey': item.receive_status == 2 || item.receive_status == 3 }">
        <view class="coupon-left" :class="{ 'bgGrey1': item.receive_status == 2 || item.receive_status == 3 }">
          <text class="price" :class="{ 'fontGrey': item.receive_status == 2 || item.receive_status == 3 }"
            ><text class="rember">¥</text>{{ item.coupon.amount }}</text
          >
          <text class="desc" :class="{ 'fontGrey': item.receive_status == 2 || item.receive_status == 3 }">平台优惠券</text>
          <text class="condition" :class="{ 'fontGrey': item.receive_status == 2 || item.receive_status == 3 }">满{{ item.coupon.min_amount }}可用</text>
        </view>
        <view class="coupon-right">
          <view class="title" :class="{ 'fontGrey': item.receive_status == 2 || item.receive_status == 3 }"
            >【<text v-if="item.coupon&&item.coupon.scope_type == 1">通用</text>
            <text v-else-if="item.coupon&&item.coupon.scope_type == 2">
              {{ getOrgTabLabel(item.coupon.org_table) }}</text>】{{ item.coupon.name }}</view
          >
          <text class="usage" :class="{ 'fontGrey': item.receive_status == 2 || item.receive_status == 3 }">限小程序购物使用</text>
          <text class="expire"><text v-if="item.coupon.expire_hours">
            {{ item.expire_at }}前使用</text>
            <text v-else>有效期：{{ item.coupon.start_time }} 至 {{ item.coupon.end_time }}</text>
          </text>
          <!-- <button class="use-btn" :class="{ 'bgGrey2': item.receive_status == 2 || item.receive_status == 3 }">
            {{ item.receive_status === 1 ? '去使用' : item.receive_status === 2 ? '已使用' : '已过期' }}
          </button> -->
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { getCouponListApi } from "../api/index";
import { getOrgTabStatus } from "@/api/index.js";
export default {
  data() {
    return {
      receive_status: "1",
      coupons: [],
      orgTabStatus: [],// 订单标识数据
    };
  },
  mounted() {
    this.getCouponList();
    this.loadOrgTabStatus();
  },
  methods: {
    // 获取订单标识
    async loadOrgTabStatus() {
      try {
        const response = await getOrgTabStatus({})
        if (response.code === 200) {
          this.orgTabStatus = response.data || []
        } else {
          ElMessage.error('获取订单标识失败')
        }
      } catch (error) {
        console.error('请求订单标识错误:', error)
        // 不显示错误提示，避免影响页面正常显示
      }
    },
    getOrgTabLabel(orgTable) {
      const match = this.orgTabStatus.find(item => item.key == orgTable);
      return match ? match.value : '';
    },
    getCouponList() {
      getCouponListApi({
        receive_status: this.receive_status
      })
        .then((res) => {
          if (res.code == 200) {
            this.coupons = res.data.list;
          }
        })
        .catch((err) => {
          uni.showToast({
            title: err.message,
            icon: "none",
          });
        });
    },
    // 可以添加点击“去使用”按钮的处理逻辑
    goToUse(coupon) {
      console.log("使用优惠券:", coupon);
    },
    switchTab(tab) {
      console.log("切换到:", tab);
      this.receive_status = tab;
      this.getCouponList()
    },
  },
};
</script>

<style scoped>
.coupon-page {
  background: #f5f5f5;
  min-height: 100vh;
}

.nav-bar {
  display: flex;
  flex-direction: column;
  padding: 20rpx;
  background-color: #fff;
  border-bottom: 1px solid #eee;
}

.tabs {
  display: flex;
  justify-content: space-around;
}

.tab {
  font-size: 28rpx;
  color: #999;
  position: relative;
}

.tab.active {
  color: #333;
  font-weight: bold;
}

.tab.active ::after {
  content: "";
  display: block;
  position: absolute;
  bottom: 1rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  height: 8rpx;
  background: linear-gradient(270deg, #e61c2c 0%, #e61c2ca3 100%);
}

.coupon-list {
  padding: 20rpx;
}

.coupon-item {
  display: flex;
  border-radius: 15rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.coupon-left {
  width: 200rpx;
  background-color: #ffe4e4;
  padding: 30rpx 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-right: 1px solid #eee;
  border-top-right-radius: 15rpx;
  border-bottom-right-radius: 15rpx;
}

.price {
  font-size: 40rpx;
  font-weight: bold;
  color: #e61c2c;
}

.desc {
  font-size: 24rpx;
  margin-top: 10rpx;
  color: #e61c2c;
}

.condition {
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
  color: #e61c2c;
}

.coupon-right {
  flex: 1;
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: #fff;
  border-top-left-radius: 15rpx;
  border-bottom-left-radius: 15rpx;
  position: relative;
}

.title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.usage {
  font-size: 24rpx;
  color: #666;
  margin-top: 10rpx;
  color: #e61c2c;
}

.expire {
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
}

.use-btn {
  width: 120rpx;
  height: 50rpx;
  background-color: #e61c2c;
  color: white;
  border-radius: 4rpx;
  font-size: 28rpx;
  line-height: 48rpx;
  text-align: center;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  right: 20rpx;
}
.rember {
  font-size: 26rpx;
  display: inline-block;
  margin-right: 5rpx;
}
.fontGrey {
  color: #999 !important;
}
.bgGrey1 {
  background: #ededed;
}
.bgGrey2 {
  background: #cccccc;
}
</style>