<!-- 可用优惠券 -->

<template>
  <view class="coupon-page">
    <!-- 优惠券列表 -->
    <radio-group @change="onRadioGroupChange" :value="safeSelectedCouponId">
      <scroll-view class="coupon-list" scroll-y>
        <!-- 可用优惠券 -->
        <view
          v-for="(item, index) in sortedCouponsList"
          :key="index"
          class="coupon-item available"
           v-if="item.is_usable === true"
        >
          <view class="coupon-left bg color">
            <text class="price"
              ><text class="num">¥</text>{{ (item.coupon && item.coupon.amount) || '' }}</text
            >
            <text class="desc">平台优惠券</text>
            <text class="condition">满{{ (item.coupon && item.coupon.min_amount) || '' }}可用</text>
          </view>
          <view class="coupon-right">
            <text class="title">{{ (item.coupon && item.coupon.name) || '' }}</text>
            <text class="usage color">限小程序购物使用</text>
            <text class="expire"><text v-if="item.coupon.expire_hours">
            {{ item.expire_at }}前使用</text>
            <text v-else>有效期：{{ (item.coupon && item.coupon.start_time) || '' }} 至 {{ (item.coupon && item.coupon.end_time) || '' }}</text>
          </text>
            <view class="status-tag">当前可用</view>
            <radio
              class="radio"
              :value="item.id.toString()"
              :disabled="item.is_usable == false"
              :checked="selectedCouponId == item.id"
              color="#E61C2C"
            />
          </view>
        </view>
      </scroll-view>
    </radio-group>

    <!-- 不可用优惠券（初始隐藏） -->
    <view
      v-for="(item, index) in couponsList"
      :key="index"
      class="coupon-item unavailable"
      v-if="item.is_usable == false && showUnavailable"
    >
      <view class="coupon-left bg color">
        <text class="price"><text class="num">¥</text>{{ (item.coupon && item.coupon.amount) || '' }}</text>
        <text class="desc">平台优惠券</text>
        <text class="condition">满{{ (item.coupon && item.coupon.min_amount) || '' }}可用</text>
      </view>
      <view class="coupon-right">
        <text class="title color">{{ (item.coupon && item.coupon.name) || '' }}</text>
        <text class="usage color">限小程序购物使用</text>
        <text class="expire"><text v-if="item.coupon.expire_hours">
            {{ item.expire_at }}前使用</text>
            <text v-else>有效期：{{ (item.coupon && item.coupon.start_time) || '' }} 至 {{ (item.coupon && item.coupon.end_time) || '' }}</text>
          </text>
        <view class="status-tag">不可用</view>
        <radio class="radio" disabled="true" />
      </view>
    </view>

    <!-- 不可用优惠券统计 -->
    <view class="unavailable-count">
      <text>{{ unavailableCount || 0 }}张不可用</text>
       <uni-icons :type="showUnavailable ? 'top' : 'bottom'" size="20" color="#CCCCCC" @click="toggleUnavailable"></uni-icons>
    </view>
  </view>
</template>

<script>
import { selectCouponListApi } from "../api/index";
export default {
  data() {
    return {
      selectedCouponId: null, // 当前选中的优惠券 ID
      couponsList: [
        // {
        //   id: 1,
        //   price: 6,
        //   title: "【通用券】京东全场专享",
        //   usage: "限小程序购物使用",
        //   expire: "2020.04.27",
        //   condition: 20,
        //   status: "available",
        //   selected: true,
        // },
        // {
        //   id: 4,
        //   price: 6,
        //   title: "【通用券】京东全场专享",
        //   usage: "限小程序购物使用",
        //   expire: "2020.04.27",
        //   condition: 20,
        //   status: "unavailable",
        //   selected: false,
        // },
      ],
      showUnavailable: false, // 初始化为 false，隐藏不可用优惠券
      org_table: 'hotel_order', // 测试
      total_amount: '0', // 测试
      order_number:''
    };
  },
  computed: {
    unavailableCount() {
      return this.couponsList.filter((coupon) => coupon.is_usable == false)
        .length;
    },
    sortedCouponsList() {
    return this.couponsList
      .filter(item => item.is_usable === true) // 筛选可用优惠券
      .sort((a, b) => Number((b.coupon && b.coupon.amount) || 0) - Number((a.coupon && a.coupon.amount) || 0)); // 按 amount 排序
  },
  safeSelectedCouponId() {
    return this.selectedCouponId ? String(this.selectedCouponId) : null
  },
  },
  onLoad(options) {
    // 支持从跳转参数接收 org_table 和 displayPayAmount（优先使用 displayPayAmount）
    console.log(options,'payloadpayload');
    
    if (options) {
      this.org_table = options.org_table || this.org_table
      this.total_amount = options.displayPayAmount || options.total_amount || this.total_amount
      this.order_number = options.order_number || ''
      this.selectedCouponId = options.coupon_id || 0
      this.coupon_id = options.coupon_id || 0
    }
    this.selectCouponList()
  },
  methods: {
    // 获取可选择的券
selectCouponList() {
  selectCouponListApi({
    org_table: this.org_table,
    total_amount: this.total_amount
  }).then(res => {
    if (res.code == 200) {
      // 对优惠券列表按 amount 值从大到小排序
      const list = Array.isArray(res.data) ? res.data : []
      this.couponsList = list.sort((a, b) => {
        return Number((b && b.coupon && b.coupon.amount) || 0) - Number((a && a.coupon && a.coupon.amount) || 0);
      });
    }
  }).catch(err => {
    uni.showToast({ title: err.message, icon: 'none' });
  });
},
    onRadioGroupChange(e) {
      // 更新选中的优惠券ID
      const selectedId = e.detail.value ? parseInt(e.detail.value) : null;
      this.selectedCouponId = selectedId;
      console.log("Selected coupon ID:", this.selectedCouponId);

      // 把选择结果回传给上一个页面（uni-app 下需要用 prevPage.$vm 取到 Vue 实例）
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      const prevVm = prevPage && (prevPage.$vm || prevPage);

      const selectedItem = this.couponsList.find(it => it && it.id === this.selectedCouponId);
      const payload = {
        couponId: this.selectedCouponId,
        couponAmount: selectedItem && selectedItem.coupon ? Number(selectedItem.coupon.amount || 0) : 0,
        couponName: selectedItem && selectedItem.coupon ? String(selectedItem.coupon.name || '') : ''
      };

      // 美团订单：选券后跳转到指定 H5 页面，并携带券 id 与面值
      if (this.org_table === 'meituan_order') {
        const couponId = payload.couponId || ''
        const couponAmount = payload.couponAmount || 0
        const targetUrl = `https://plat-api.gdshangshu.net/web/meituan/index.html?coupon_id=${encodeURIComponent(String(couponId))}&coupon_amount=${encodeURIComponent(String(couponAmount))}&order_number=${encodeURIComponent(String(this.order_number))}`
        uni.navigateTo({
          url: '/Meituan/index/webView?redirectUrl=' + encodeURIComponent(JSON.stringify(targetUrl))
        })

        return
      }

      if (prevVm && typeof prevVm.onCouponSelected === 'function') {
        prevVm.onCouponSelected(payload);
      }

      uni.navigateBack({ delta: 1 });
    },
    toggleUnavailable() {
      // 切换是否显示不可用优惠券
      this.showUnavailable = !this.showUnavailable;
    },
  },
};
</script>

<style scoped>
.coupon-page {
  min-height: 100vh;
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
  padding: 30rpx 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-top-right-radius: 15rpx;
  border-bottom-right-radius: 15rpx;
}

.coupon-left .num {
  font-size: 24rpx;
  margin-right: 6rpx;
}

.price {
  font-size: 48rpx;
  font-weight: bold;
}

.desc {
  font-size: 24rpx;
  margin-top: 10rpx;
}

.condition {
  font-size: 24rpx;
  margin-top: 10rpx;
}

.coupon-right {
  flex: 1;
  padding: 15rpx 30rpx;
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
}

.expire {
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
}

.status-tag {
  font-size: 24rpx;
  padding: 5rpx 10rpx;
  border-radius: 12rpx;
  margin-top: 10rpx;
  display: inline-block;
  width: 130rpx;
  text-align: center;
}

.available .bg {
  background-color: #ffe6e6;
}

.available .color {
  color: #e61c2c;
}

.available .status-tag {
  border: 2rpx solid #e61c2c;
  color: #e61c2c;
}

.unavailable .bg {
  background-color: #ededed;
}

.unavailable .color {
  color: #999999;
}

.unavailable .status-tag {
  border: 2rpx solid #999999;
  color: #999999;
}

.radio {
  position: absolute;
  top: 43%;
  right: 30rpx;
  transform: translateY(-50%);
  width: 30rpx;
  height: 30rpx;
  border: 2rpx solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: scale(0.65);
}

.radio::after {
  content: "";
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.radio:checked::after {
  opacity: 1;
}

.unavailable-count {
  padding: 20rpx;
  text-align: center;
  color: #999;
  font-size: 28rpx;
}
</style>

