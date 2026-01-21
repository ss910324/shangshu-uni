<!-- 提现明细 -->
<template>
  <view class="page">
    <view class="list-wrapper" v-if="isload">
      <view class="list">
        <view class="list-item" v-for="(it, idx) in detailList" :key="idx">
          <view class="item-left">
            <view class="item-title">提现金额:{{ it.withdraw_amount }}</view>
            <view class="item-time">提现费用:{{ it.fee_amount }}</view>
            <view class="item-sub">实际到账: {{ it.actual_amount }}</view>
            <view class="item-sub">提现时间: {{ it.created_at }}</view>
          </view>
          <view class="item-right">
            {{ it.status_text }}
          </view>
        </view>

        <view class="load-more">
          <view v-if="loading" class="loading-text">加载中...</view>
          <view v-else-if="finished" class="no-more-text">没有更多数据了</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getDetailApi } from "./api/index.js";
export default {
  name: "balanceList",
  data() {
    return {
      info: {},
      isload: false,
      detailList: [], // 列表数据（静态模拟）
      currentPage: 1,
      pageSize: 10,
      loading: false,
      finished: false,
    };
  },
  created() {
    // 初始静态数据
    this.getDetailList();
  },
  onReachBottom() {
    // 上拉触底加载更多
    if (!this.finished && !this.loading) {
      this.loading = true;
      this.getDetailList();
    }
  },
  methods: {
    // 获取明细
    getDetailList() {
      this.loading = true;
      getDetailApi({
        page: this.currentPage,
        limit: this.pageSize,
      })
        .then((res) => {
          if (res.code === 200 && res.data) {
            this.isload = true;
            const list = res.data.list || [];
            // 拼接数据
            this.detailList = this.detailList.concat(list);
            // 判断是否有更多数据
            if (list.length < this.pageSize) {
              this.finished = true;
            } else {
              this.currentPage += 1;
            }
          }
          this.loading = false;
        })
        .catch((error) => {
          console.error("获取余额明细失败:", error);
          this.loading = false;
        });
    },
  },
};
</script>

<style scoped>
.list-wrapper {
  margin: 20rpx 24rpx;
}
.list {
  padding: 10rpx 8rpx;
}
.list-title {
  font-size: 28rpx;
  color: #212121;
  font-weight: 700;
  margin: 8rpx 0 14rpx 16rpx;
  border-left: 4px solid #e61c2c;
  padding-left: 10rpx;
}
.list-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 18rpx 16rpx;
  background: #fff;
  margin-bottom: 20rpx;
  border-radius: 18rpx;
}
.item-left {
  max-width: 70%;
}
.item-title {
  font-size: 26rpx;
  color: #212121;
}
.item-time {
  font-size: 22rpx;
  color: #999;
  margin-top: 6rpx;
}
.item-sub {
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

.load-more {
  text-align: center;
  padding: 20rpx 0;
}
.loading-text,
.no-more-text {
  font-size: 24rpx;
  color: #999;
  padding: 12rpx 0;
}
.load-btn {
  background: #fff;
  color: #e61c2c;
  border: 1rpx solid #fdecef;
  padding: 12rpx 18rpx;
  border-radius: 8rpx;
}
</style>