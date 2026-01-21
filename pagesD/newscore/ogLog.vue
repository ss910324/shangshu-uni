<template>
  <view>
    <!-- 	<view class="navigation">
				<view class='navcontent' :style="{marginTop:navigationMenu.top+'px',width:(navigationMenu.right)+'px'}">
					<view class="header-location-top" :style="{height:navigationMenu.height+'px'}">
						<view class="header-back-but" @tap="goback">
							<image :src="`${pre_url}/static/img/hotel/fanhui.png`"></image>
						</view>
						<view class="header-page-title">
							{{t('新积分')}}
						</view>
					</view>
				</view>
			</view> -->
    <view class="top-view flex-col">
      <view class="top-data-list flex flex-y-center">
        <view class="top-column">
          <view class="data-options flex-col">
            <view class="title-text">用户健康金</view>
            <view class="num-text">{{ health_money }}</view>
          </view>
          <view class="data-options flex-col" style="margin: 30rpx 0">
            <view class="line-class-width"></view>
          </view>
          <view class="data-options flex-col">
            <view class="title-text">累计释放</view>
            <view class="num-text">{{ total_subsidy_money || 0 }}</view>
          </view>
        </view>
        <view class="line-class"></view>
        <view class="top-column">
          <view class="data-options flex-col">
            <view class="title-text">店长健康金</view>
            <view class="num-text">{{ store_should_subsidy_amount || 0  }}</view>
          </view>
          <view class="data-options flex-col" style="margin: 30rpx 0">
            <view class="line-class-width"></view>
          </view>
          <view class="data-options flex-col">
            <view class="title-text">累计释放</view>
            <view class="num-text">{{ store_total_subsidy_amount || 0  }}</view>
          </view>
        </view>
      </view>
      <view class="banner-content" v-if="wait_claimed_amount > 0">
        <image
          class="settingIcon"
          :src="getImagePath('icon.png')"
          mode="aspectFill"
          @click="goSetting"
          style="width: 88rpx; height: 88rpx"
        />
        <view class="banner-text">
          <view class="title">{{ wait_claimed_amount }}个健康金待领取</view>
          <view class="subtitle">请尽快领取</view>
        </view>
        <button class="claim-btn" @click="getCoin">一键领取</button>
      </view>
      <view> </view>
    </view>
    <!-- 选项卡 -->
    <view class="tabs-container">
      <view class="tab-item" :class="{ active: is_business == 0 }" @click="switchTab(0)">用户AI消费</view>
      <view class="divider"></view>
      <view class="tab-item" :class="{ active: is_business == 1 }" @click="switchTab(1)">店长AI消费</view>
    </view>
    <view class="content" id="listData" v-if="isload">
      <block v-for="(item, index) in listData" :key="index">
        <view class="list-item">
          <view class="item-row">
            <view class="column">
              <text>发放数量: {{ item.should_subsidy_amount }}</text>
              <text>剩余数量: {{ item.surplus_subsidy_amount }}</text>
            </view>
            <view class="column">
              <text>释放数量: {{ item.total_subsidy_amount || 0 }}</text>
              <text>累计补贴: {{ item.total_subsidy_amount || 0 }}</text>
            </view>
          </view>
          <view class="item-row highlight">
            <text v-if="item.status != 2"
              >上期释放: {{ item.last_subsidy_amount || 0 }}</text
            >
            <text v-if="item.issue_status == 1">已取消</text>
            <text v-if="item.issue_status == 2">已发放</text>
            <text v-if="item.issue_status == 3">已领取</text>
          </view>
          <view>{{ item.subsidy_title }}</view>
          <view class="item-row">
            <text class="time">{{ item.created_at }}</text>
            <block>
              <!-- <button @tap="goto" :data-url="'/pagesD/newscore/toScore?id='+item.id" v-if="set.to_score_status==1" class="btn-mini2">转为{{t('积分')}}</button> -->
              <button @click="goto(item)" class="btn-mini2">查看明细</button>
            </block>
          </view>
        </view>
      </block>
      <view>
        <view v-if="loading" class="loading-tip">
          <loading></loading>
          <text>正在加载更多...</text>
        </view>

        <!-- 没有更多数据提示 -->
        <view v-if="nomore && listData.length > 0" class="no-more-tip">
          <text>没有更多数据了</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getExpenseRecordApi, getCoinApi, getSubsidyInfoApi } from "../api/index.js";
import { getImagePath } from "@/utils/imageHelper.js";
export default {
  data() {
    return {
      health_money: "", //用户健康金
      total_subsidy_money: "", //累计补贴
      store_should_subsidy_amount: "", // 店长健康金
      store_total_subsidy_amount: "", // 累计释放
      listData: [],
      total: 0,
      isload: false, // 页面是否加载完成
      loading: false, // 是否正在加载中
      nodata: false, // 是否无数据
      nomore: false, // 是否没有更多数据
      page: 1,
      limit: 10,
      is_business: 0, // 0 用户 1 店长
      wait_claimed_amount: 0, //待认领金额
    };
  },
  onLoad: function (opt) {
    this.getdata();
    this.getSubsidyInfo()
  },
  onPullDownRefresh: function () {
    this.getdata();
  },
  onReachBottom: function () {
    if (!this.nodata && !this.nomore) {
      this.page = this.page + 1;
      this.getdata(true);
    }
  },
  methods: {
    getImagePath,
    getSubsidyInfo() {
      getSubsidyInfoApi().then(res => { 
        if(res.code == 200) {
this.store_should_subsidy_amount = res.data.store_should_subsidy_amount || "";
this.store_total_subsidy_amount = res.data.store_total_subsidy_amount || "";
            this.health_money = res.data.health_money || "";
            this.total_subsidy_money = res.data.total_subsidy_money || "";
        }
      });
    },
    switchTab(tabIndex) {
      this.is_business = tabIndex;
      // 重置分页和数据
      this.page = 1;
      this.listData = [];
      this.getdata(); // 重新获取数据
  },
    getdata(isLoadMore = false) {
      // 设置加载状态
      if (!isLoadMore) {
        this.page = 1; // 重置页码
        this.isload = false;
        this.loading = true;
        this.nodata = false;
        this.nomore = false;
      } else {
        this.loading = true; // 分页加载时也显示加载状态
      }

      getExpenseRecordApi({ page: this.page, limit: this.limit, is_business: this.is_business })
        .then((res) => {
          if (res.code == 200 && res.data) {
            // 确保 list 存在且为数组
            const list = Array.isArray(res.data.data) ? res.data.data : [];
            this.wait_claimed_amount = res.data.wait_claimed_amount || 0;

            if (isLoadMore) {
              // 分页加载
              this.listData = [...this.listData, ...list];
              // 判断是否还有更多数据
              this.nomore = this.listData.length >= (res.data.total || 0);
            } else {
              // 首次加载
              this.listData = list;
              this.nodata = list.length === 0;
              this.nomore = list.length >= (res.data.total || 0);
            }
            this.total = res.data.total || 0;
            this.isload = true;
          }
        })
        .catch((error) => {
          console.error("数据加载失败:", error);
          // 加载失败处理
          if (!isLoadMore) {
            this.nodata = true;
          }
        })
        .finally(() => {
          // 无论成功失败都结束加载状态
          this.loading = false;
        });
    },
    getCoin() {
      getCoinApi()
        .then((res) => {
          if (res.code == 200) {
            uni.showToast({
              title: "领取成功",
              duration: 2000,
            });
            this.getdata();
          } else {
            uni.showToast({
              title: res.message,
              duration: 2000,
            });
          }
        })
        .catch((error) => {
          console.error("领取失败:", error);
          uni.showToast({
            title: error.message || "领取失败",
            duration: 2000,
            icon: "none",
          });
        });
    },

    goto(item) {
      uni.navigateTo({
        url: "/pagesD/newscore/releaseLog?id=" + item.id,
      });
    },
  },
};
</script>

<style>
.top-view {
  width: 100%;
  background: #e61c2c;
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
  width: 24rpx;
  height: 24rpx;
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
}
.top-data-list .line-class {
  height: 220rpx;
  border-left: 1rpx rgba(255, 255, 255, 0.3) solid;
}
.top-data-list .line-class-width {
  width: 20%;
  border-top: 8rpx #f6f6f6 solid;
  margin: auto;
  border-radius: 20rpx;
}
.top-data-list .data-options .title-text {
  font-size: 30rpx;
  color: #fff;
  font-weight: bold;
  white-space: nowrap;
}
.top-data-list .data-options .num-text {
  font-size: 36rpx;
  color: rgba(255, 255, 255);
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

.tabs {
  display: flex;
  background-color: white;
  margin-top: 20rpx;
}
.tab {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  font-size: 28rpx;
}
.tab.active {
  color: #ff4d4f;
  border-bottom: 4rpx solid #fc2d41;
}

.content {
  margin-top: 20rpx;
}
.list-item {
  background-color: white;
  margin: 20rpx;
  padding: 20rpx;
  border-radius: 10rpx;
}

.item-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10rpx;
  font-size: 30rpx;
}

.item-row:last-child {
  align-items: center; /* 垂直居中对齐最后一行的内容 */
}

.column {
  display: flex;
  flex-direction: column;
}

.column text {
  margin-bottom: 10rpx;
}

.highlight {
  color: #52c41a;
}

.time {
  color: #999;
  font-size: 24rpx;
  flex: 1; /* 让时间占据剩余空间 */
}

.btn-mini2,
.btn-mini3 {
  width: 140rpx;
  height: 50rpx;
  text-align: center;
  border: 1px solid #e6e6e6;
  border-radius: 10rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  margin-left: auto; /* 将按钮推到右侧 */
}

.btn-mini2 {
  background-color: #fc2d41;
  color: white;
  width: auto;
  padding: 0 15rpx;
}

.btn-mini3 {
  background-color: #a5a5a5;
  color: white;
}
.top-column {
  display: flex;
  flex-direction: column;
  width: 50%;
}

.navigation {
  width: 100%;
  overflow: hidden;
  background: #fc2d41;
  border-bottom: 8rpx solid white;
}
.navcontent {
  display: flex;
  align-items: center;
  padding-left: 10px;
  height: 100rpx;
}
.header-location-top {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
}
.header-back-but {
  position: absolute;
  left: 0;
  display: flex;
  align-items: center;
  width: 40rpx;
  height: 45rpx;
  overflow: hidden;
}
.header-back-but image {
  width: 40rpx;
  height: 45rpx;
}
.header-page-title {
  font-size: 36rpx;
  color: #fff;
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
  font-size: 28rpx;
}
.banner-content {
  display: flex;
  align-items: center;
  gap: 20rpx;
  border-radius: 12rpx;
  padding: 18rpx;
  align-items: center;
  width: 95%;
  background: rgba(255, 255, 255, 0.3);
  margin: 0 auto 20rpx;
}
.coin {
  width: 80rpx;
  height: 80rpx;
  border-radius: 8rpx;
}
.banner-text {
  flex: 1;
}
.title {
  color: #fff;
  font-size: 28rpx;
  font-weight: 700;
}
.subtitle {
  color: rgba(255, 255, 255, 0.85);
  font-size: 20rpx;
  margin-top: 6rpx;
}
.claim-btn {
  background: #fff;
  color: #ff2d41;
  border-radius: 24rpx;
  padding: 0 22rpx;
  font-size: 24rpx;
  height: 50rpx;
  line-height: 50rpx;
}

.tabs-container {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  padding: 20rpx 0;
}

.tab-item {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
}

.divider {
  width: 2rpx;
  height: 30rpx;
  background-color: #ccc;
  margin: 0 20rpx;
}
.tab-item.active {
  color: #e61c2c;
  font-weight: bold;
}
</style>