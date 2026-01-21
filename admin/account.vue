
<template>
  <view class="page">
    <!-- 顶部横幅（组件化） -->
    <Header :navTitle="headerTitle" @back="goBack"> </Header>

    <!-- 我的账户卡片 -->
    <view class="outBox">
      <view class="boxTop">
        <view class="account-label"
          >我的账户
          <image
            class="eyes"
            :src="getImagePath('look.png')"
            mode="aspectFill"
            @click="toggleBalanceVisibility"
          />
        </view>
      </view>
      <view class="account-top">
        <view class="account-top-header">
          <view class="account-title">店铺余额</view>
        </view>

        <view class="balance"
          >{{ isBalanceVisible ? info.balance : "****"
          }}<text class="getMoneny" @click="goWithdrawal">提现</text></view
        >
        <view class="summary-row">
          <view class="summary-item">
            <view class="summary-label">累计收款</view>
            <view class="summary-value">{{
              isBalanceVisible ? info.total_turnover : "****"
            }}</view>
          </view>
          <view class="summary-item">
            <view class="summary-label">待结算</view>
            <view class="summary-value">{{
              isBalanceVisible ? info.pending_withdraw_amount : "****"
            }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 操作入口 -->
    <view class="actions">
      <view class="action" @click="goBalance">
        <view class="action-icon">
          <image
            class="imgItem"
            :src="getImagePath('moneys.png')"
            mode="aspectFill"
        /></view>
        <view class="action-text"> 余额明细 </view>
      </view>
      <view class="action" @click="goDetail">
        <view class="action-icon">
          <image
            class="imgItem"
            :src="getImagePath('list.png')"
            mode="aspectFill"
        /></view>
        <view class="action-text"> 提现明细 </view>
      </view>
      <!-- <view class="action">
        <view class="action-icon">
          <image
            class="imgItem"
            :src="getImagePath('operate.png')"
            mode="aspectFill"
          />
        </view>
        <view class="action-text"> 结算信息 </view>
      </view> -->
    </view>

    <!-- 明细列表 -->
    <view class="list-wrapper">
      <view class="list">
        <view class="list-title">账户明细</view>
        <view class="list-item" v-for="(it, idx) in detailList" :key="idx">
          <view class="item-left">
            <view class="item-title">{{ it.title || '' }}</view>
            <view class="item-time">{{ it.pay_time }}</view>
          </view>
          <view class="item-right">
            {{ it.real_pay_money }}
          </view>
        </view>
      </view>
      <!-- 加载提示 -->
      <view class="load-more">
        <view v-if="loading" class="loading-text">加载中...</view>
        <view v-else-if="finished" class="no-more-text">没有更多数据了</view>
      </view>
    </view>
  </view>
</template>

<script>
import Header from "./component/header.vue";
import { getImagePath } from "@/utils/imageHelper.js";
import { businessInfoApi, getMaidanApi } from "./api/index.js";
export default {
  name: "account",
  data() {
    return {
      headerTitle: "账户",
      info: {},
      detailList: [], // 明细列表
      currentPage: 1,
      pageSize: 10,
      hasMore: true,
      loading: false,
      finished: false,
      isBalanceVisible: true,
    };
  },
  components: {
    Header,
  },
  onLoad() {},
  created() {
    this.getList();
    this.getInfo();
  },
  methods: {
    getImagePath,
    goBack() {
      // 在 uni-app 中返回
      if (typeof uni !== "undefined" && uni.navigateBack) {
        uni.navigateBack();
      } else {
        window.history.back();
      }
    },
    async getInfo() {
      const res = await businessInfoApi();
      if (res.code == 200 && res.data) {
        this.info = res.data;
      }
    },
    // 获取列表数据
    async getList() {
      if (this.loading || this.finished) return;

      this.loading = true;
      try {
        const res = await getMaidanApi({
          page: this.currentPage,
          limit: this.pageSize,
        });

        if (res.code === 200) {
          if (this.currentPage === 1) {
            this.detailList = res.data.list || [];
          } else {
            this.detailList = [...this.detailList, ...(res.data.list || [])];
          }

          // 判断是否还有更多数据
          if (!res.data.list || res.data.list.length < this.pageSize) {
            this.finished = true;
          }
        }
      } catch (error) {
        console.error("获取列表失败:", error);
      } finally {
        this.loading = false;
      }
    },
    // 加载更多
    onReachBottom() {
      if (!this.finished) {
        this.currentPage++;
        this.getList();
      }
    },
    toggleBalanceVisibility() {
      this.isBalanceVisible = !this.isBalanceVisible;
    },
    goWithdrawal() {
      uni.navigateTo({
        url: "/admin/Withdrawal",
      });
    },
    goBalance() {
      uni.navigateTo({
        url: "/admin/BalanceList",
      });
    },
    goDetail() {
      uni.navigateTo({
        url: "/admin/detail",
      });
    },
  },
};
</script>

<style scoped>
.page {
  background: linear-gradient(180deg, #ffcccc 0%, #ffcccc00 23%);
  min-height: 100vh;
}

/* 账户卡片 */
.outBox {
  margin: 50rpx 24rpx 0;
  background: linear-gradient(270deg, #e62c3b 0%, #ff5462 100%);
  border-radius: 18rpx;
  color: #fff;
}
.boxTop {
  height: 80rpx;
  line-height: 80rpx;
  padding: 0 20rpx;
}
.account-top {
  background: linear-gradient(180deg, #f9707b -41%, #ffffff 35%);
  border-radius: 18rpx;
  padding: 20rpx;
}
.account-top-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10rpx;
}
.account-label {
  font-size: 24rpx;
  opacity: 0.95;
}
.account-title {
  font-size: 24rpx;
  color: #666666;
}
.withdraw-btn {
  background: rgba(255, 255, 255, 0.12);
  padding: 6rpx 20rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
}

/* 余额 */
.balance {
  font-size: 60rpx;
  font-weight: 700;
  margin: 6rpx 0 18rpx;
  color: #e72d3c;
}

/* 摘要小卡 */
.summary-row {
  display: flex;
  gap: 16rpx;
}
.summary-item {
  background: #f7f7f7;
  padding: 16rpx;
  border-radius: 12rpx;
  flex: 1;
  text-align: left;
}
.summary-value {
  font-size: 40rpx;
  font-weight: 700;
  color: #212121;
}
.summary-label {
  font-size: 24rpx;
  opacity: 0.9;
  margin-top: 6rpx;
  color: #666666;
}

/* 操作入口 */
.actions {
  display: flex;
  justify-content: space-around;
  margin: 22rpx 24rpx;
  background: #fff;
  border-radius: 12rpx;
  padding: 18rpx 12rpx;
  box-shadow: 0 6rpx 18rpx rgba(0, 0, 0, 0.04);
}
.action {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 120rpx;
}
.action-icon {
  font-size: 34rpx;
  margin-bottom: 8rpx;
}
.action-text {
  font-size: 24rpx;
  color: #666666;
}

/* 列表 */
.list-wrapper {
  margin: 20rpx 24rpx;
}
.list-title {
  font-size: 28rpx;
  color: #212121;
  font-weight: 700;
  margin: 8rpx 0 14rpx 16rpx;
  border-left: 4px solid #e61c2c;
  padding-left: 10rpx;
}
.list {
  background: #fff;
  border-radius: 12rpx;
  padding: 10rpx 8rpx;
  box-shadow: 0 6rpx 16rpx rgba(0, 0, 0, 0.04);
}
.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18rpx 16rpx;
  border-bottom: 1rpx solid #f2f2f2;
}
.list-item:last-child {
  border-bottom: none;
}
.item-left {
  max-width: 70%;
}
.item-title {
  font-size: 24rpx;
  color: #212121;
}
.item-time {
  font-size: 22rpx;
  color: #999;
  margin-top: 6rpx;
}
.item-right {
  font-size: 28rpx;
  font-weight: 700;
  color: #e61c2c;
}
.item-right.negative {
  color: #e61c2c;
}
.item-right.positive {
  color: #e61c2c;
}
.getMoneny {
  width: 96rpx;
  height: 44rpx;
  line-height: 44rpx;
  border-radius: 44rpx;
  display: inline-block;
  text-align: center;
  font-size: 28rpx;
  color: #fff;
  opacity: 1;
  background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
  vertical-align: top;
  margin-top: 20rpx;
  margin-left: 20rpx;
}
.eyes {
  width: 32rpx;
  height: 32rpx;
  vertical-align: middle;
  margin-left: 10rpx;
}
.imgItem {
  width: 66rpx;
  height: 66rpx;
}
.load-more {
  text-align: center;
  padding: 20rpx 0;
  color: #999;
}

.loading-text,
.no-more-text {
  font-size: 24rpx;
  padding: 20rpx 0;
}
</style>