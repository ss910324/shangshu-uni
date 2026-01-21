<template>
  <view v-if="isload">
    <view class="top-view flex-col">
      <view class="points-view flex-col">
        <view class="points-title-view flex"
          >
		  <image
          class="icon-class"
          :src="getImagePath('icon_img.png')"
          mode="aspectFill"
        />
		  AI消费</view
        >
        <view class="points-num">{{
          dataInfo.should_subsidy_amount || 0
        }}</view>
      </view>
      <view class="top-data-list flex flex-y-center">
        <view class="data-options flex-col">
          <view class="title-text">已释放</view>
          <view class="num-text">{{ dataInfo.total_subsidy_amount || 0 }}</view>
        </view>
        <view class="line-class"></view>
        <view class="data-options flex-col">
          <view class="title-text">累计补贴</view>
          <view class="num-text">{{ dataInfo.total_subsidy_amount || 0 }}</view>
        </view>
        <view class="line-class"></view>
        <view class="data-options flex-col">
          <view class="title-text">剩余数量</view>
          <view class="num-text">{{
            dataInfo.surplus_subsidy_amount || 0
          }}</view>
        </view>
      </view>
    </view>
    <view class="list-title-view"> 补贴日记 </view>
    <block v-for="(item, index) in datalist" :key="index">
      <view class="options-view flex-bt">
        <view class="left-view flex-col">
          <view class="left-title">{{ item.subsidy_title }}</view>
          <view class="time-text">{{ item.created_at }}</view>
        </view>
        <view class="price-view">{{ item.subsidy_amount }}</view>
      </view>
    </block>
    <!-- 添加加载提示 -->
    <view v-if="loading" class="loading-tip">
      <text>正在加载更多...</text>
    </view>
    <view v-if="nomore && datalist.length > 0" class="no-more-tip">
      <text>没有更多数据了</text>
    </view>
  </view>
</template>

<script>
import { getExpenseApi } from "@/pagesD/api/index.js";
import { getImagePath } from "@/utils/imageHelper.js";
export default {
  data() {
    return {
      isload: false,
      datalist: [],
      dataInfo: {},
      page: 1,
      limit: 10,
      order_subsidy_id: "",
      nomore: false,
      loading: false,
    };
  },
  onLoad(item) {
    this.order_subsidy_id = item.id;
    this.getExpense();
  },

  onReachBottom() {
    if (!this.nomore) {
      this.page++;
      this.loadMoreData();
    }
  },
  methods: {
    getImagePath,
    getExpense() {
      this.isload = false;
      this.nomore = false; // 重置无更多数据标志
      getExpenseApi({
        page: this.page,
        limit: this.limit,
        order_subsidy_id: this.order_subsidy_id,
      }).then((res) => {
        if (res.code == 200 && res.data) {
          this.isload = true;
          this.dataInfo = res.data.order_subsidy_info;
          this.datalist = res.data.data;
          // 判断是否还有更多数据
          this.nomore = res.data.data.length < this.limit;
        }
      });
    },
    loadMoreData() {
      this.loading = true;
      getExpenseApi({
        page: this.page,
        limit: this.limit,
        order_subsidy_id: this.order_subsidy_id,
      }).then((res) => {
        this.loading = false;
        if (res.code == 200 && res.data) {
          if (res.data.data.length > 0) {
            this.datalist = [...this.datalist, ...res.data.data];
          }
          // 判断是否还有更多数据
          this.nomore = res.data.data.length < this.limit;
        }
      });
    },
  },
};
</script>

<style>
.top-view {
  width: 100%;
  background: #fc2d41;
  align-items: center;
}
.points-view {
  padding: 40rpx 0rpx;
  width: 100%;
  text-align: center;
}
.points-view .points-title-view {
  font-size: 28rpx;
  color: #fff;
  align-items: center;
  width: 100%;
  justify-content: center;
}
.points-view .points-title-view .icon-class {
  width: 35rpx;
  height: 35rpx;
  margin-right: 5rpx;
}
.points-view .points-num {
  font-size: 62rpx;
  color: #fff;
  margin-top: 10rpx;
}
.top-data-list {
  width: 100%;
  padding: 35rpx 0rpx;
  justify-content: center;
}
.top-data-list .data-options {
  text-align: center;
  max-width: 32%;
  width: auto;
  min-width: 30%;
}
.top-data-list .line-class {
  height: 50rpx;
  border-left: 1rpx #fff solid;
}
.top-data-list .data-options .title-text {
  font-size: 30rpx;
  color: rgba(255, 255, 255, 0.8);
  font-weight: bold;
  white-space: nowrap;
}
.top-data-list .data-options .num-text {
  font-size: 34rpx;
  color: #fff;
  margin-top: 15rpx;
}
.list-title-view {
  font-size: 28rpx;
  color: #828282;
  padding: 30rpx 20rpx;
}
.options-view {
  background: #fff;
  border-bottom: 1px #f6f6f6 solid;
  padding: 30rpx 20rpx;
  align-items: center;
}
.options-view .left-view {
}
.options-view .left-view .left-title {
  font-size: 26rpx;
  color: #333;
  font-weight: bold;
  white-space: nowrap;
}
.options-view .left-view .time-text {
  font-size: 24rpx;
  color: #828282;
  margin-top: 20rpx;
}
.price-view {
  font-size: 30rpx;
  color: #fb443e;
}
.loading-tip {
  text-align: center;
  padding: 20rpx;
  color: #999;
}

.no-more-tip {
  text-align: center;
  padding: 20rpx;
  color: #999;
}
</style>