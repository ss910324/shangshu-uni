<template>
  <view class="performance-detail">
    <view class="performance-detail-header">
      <view class="performance-detail-header-tabs">
        <view v-for="(item, index) in tabsList" :key="index" class="performance-detail-header-tabs-item"
          :class="{ 'tabs-active': item.id === active }" @click="changeTab(item.id)">
          {{ item.name }}
        </view>
      </view>
      <view class="performance-detail-header-filter">
        <view>
          <image :src="baseURL + '/business/image/business/date.png'" mode="scaleToFill" />
          <text>{{ date }}</text>
        </view>
        <view>
          <!-- <text class="color-999">自定义</text>
                    <uni-icons type="down" size="16" color="#999999" /> -->
          <picker mode="date" :value="date" fields="month" :start="startDate" :end="endDate" @change="bindDateChange">
            <text>自定义</text>
            <uni-icons type="down" color="#999"></uni-icons>
          </picker>
        </view>
      </view>
      <view class="performance-detail-header-card">
        <view class="performance-detail-header-card-item">
          <text class="fs-26 fw-500">{{
            active == 1 ? "团队业绩" : "个人业绩"
          }}</text>
          <text class="fs-42 color-red fw-500">￥{{ cardData.performance_total || 0 }}</text>
          <!-- <text class="fs-26 color-666">昨日 +￥1000.00</text> -->
        </view>
        <view class="performance-detail-header-card-item">
          <text class="fs-26 fw-500">完成率</text>
          <text class="fs-42 color-yellow fw-500">{{ completionRate }}%</text>
          <text class="fs-26 color-666">目标￥{{
            active == 1
              ? cardData.business.business_depart
                ? cardData.business.business_depart.team_performance
                : 0
              : cardData.business.business_level
                ? cardData.business.business_level.level_performance
                : 0
          }}</text>
        </view>
      </view>
    </view>
    <view class="performance-detail-content">
      <view class="performance-detail-content-title">
        <text class="fs-32 fw-bold">业绩明细</text>
        <text class="fs-26 color-999">{{ total }}条</text>
      </view>
      <view class="performance-detail-content-table" v-if="performanceList.length > 0">
        <view class="performance-detail-content-table-item" v-for="(item, index) in performanceList" :key="index">
          <view  class="item-top">
            <view>
            <text class="fw-500">
              订单类型：{{ item.org_table_name }}
            </text>
            <text class="fs-24 color-999 mt-20">{{ item.created_at }}</text>
          </view>
          <view class="fw-500">
            <view class="record-type" v-if="item.depart_name || item.nickname" >{{ item.depart_name || item.nickname || '' }}</view>
            <view class="color-red" style="text-align: right;margin-top: 20rpx;"> +{{ item.pay_money }}</view>
          </view>
          </view>
          <view class="fs-24 color-999 mt-20">{{ item.remark }}</view>
        </view>
      </view>
      <view class="performance-detail-content-table" v-else>
        <o-empty />
      </view>
    </view>
  </view>
</template>
<script>
import { baseURL } from "../../utils/index.js";
import oEmpty from "../../components/o-empty/components/o-empty/o-empty.vue";
import { formatDateToYearMonth } from "../../utils/index.js";
import { orderType, getPerformanceStats } from "../../utils/postCommonData.js";
import { performanceList } from "../../api/business.js";
const app = getApp();
export default {
  components: {
    oEmpty,
  },
  data() {
    return {
      active: 1,
      baseURL: baseURL,
      orderType: orderType,
      date: formatDateToYearMonth(new Date()),
      tabsList: [
        {
          name: "团队业绩",
          id: 1,
        },
        {
          name: "个人业绩",
          id: 2,
        },
      ],
      page: 1,
      limit: 10,
      performanceList: [],
      cardData: {},
      completionRate: 0,
      total: 0,
      loadingPerformance: false,
      hasMore: true,
    };
  },
  onLoad() {
    this.initData();
    console.log(orderType);
  },
  onReachBottom() {
    if (this.loadingPerformance || !this.hasMore) return;
    // 加载更多
    this.getPerformanceDetail(true);
  },
  onPullDownRefresh() {
    this.initData();
  },
  methods: {
    bindDateChange(e) {
      const value = e.detail.value;
      this.date = value;
      this.initData();
    },
    // 切换tab
    changeTab(id) {
      this.active = id;
      this.initData();
    },
    initData() {
      this.getPerformanceDetailCard();
      // reset pagination
      this.page = 1;
      this.hasMore = true;
      this.getPerformanceDetail();
      uni.stopPullDownRefresh();
    },
    // 获取业绩明细
    getPerformanceDetail(isLoadMore = false) {
      if (this.loadingPerformance) return;
      this.loadingPerformance = true;
      const pageToRequest = isLoadMore ? this.page + 1 : 1;
      const params = {
        is_team: this.active, //是否团队 1是，2个人
        page: pageToRequest,
        limit: this.limit,
        aid: 1,
        date: this.date, //年月
      };
      performanceList(params).then(
        (res) => {
          this.loadingPerformance = false;
          if (res && res.code == 200 && res.data) {
            // 直接使用完整的数据列表，不再过滤 type=5
            const list = res.data.list || [];

            if (isLoadMore) {
              this.performanceList = this.performanceList.concat(list);
              this.page = res.data.current_page || pageToRequest;
            } else {
              this.performanceList = list;
              this.page = res.data.current_page || 1;
            }
            this.total = res.data.meta.total;
            const lastPage =
              res.data.last_page ||
              Math.ceil((this.total) / this.limit);
            const currentPage = res.data.current_page || pageToRequest;
            this.hasMore = currentPage < lastPage;
          } else {
            uni.showToast({
              title: (res && res.message) || "获取业绩失败",
              icon: "none",
            });
          }
        },
        () => {
          this.loadingPerformance = false;
          uni.showToast({ title: "网络异常", icon: "none" });
        }
      );;
    },
    // 获取业绩明细卡片展示
    getPerformanceDetailCard() {
      const that = this;
      const params = {
        is_team: this.active, //是否团队 1是，2个人
        is_index: 2, //是否索引 1是，2不是
        date: this.date, //年月
        aid: 1,
      };

      const updateCardData = (data) => {
        if (!data) return;
        that.cardData = data || {};
        const totalPerf = Number(data.performance_total || 0);
        let denom = 1;
        if (that.active == 1) {
          denom =
            (data.business &&
              data.business.business_depart &&
              data.business.business_depart.team_performance) ||
            1;
        } else {
          denom =
            (data.business &&
              data.business.business_level &&
              data.business.business_level.level_performance) ||
            1;
        }
        const rate = denom ? (totalPerf / denom) * 100 : 0;
        // 保持为字符串展示两位小数
        that.completionRate = Number(rate).toFixed(2);
      };

      getPerformanceStats(params)
        .then((data) => {
          if (data) updateCardData(data);
        })
        .catch(() => {
          // ignore
        });
    },
  },
};
</script>
<style scoped lang="scss">
@import "../../static/style/common.css";

.performance-detail {
  line-height: 1;

  &-header {
    &-tabs {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 88rpx;
      line-height: 88rpx;
      text-align: center;
      color: #999999;
      background-color: #fff;
      padding: 0 30rpx;

      &-item {
        flex: 1;
        box-sizing: border-box;
        border-bottom: 4rpx solid transparent;
        font-size: 32rpx;
        font-weight: bold;
      }

      .tabs-active {
        border-bottom: 4rpx solid #e61c2c;
        color: #e61c2c;
      }
    }

    &-filter {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 5rpx;
      padding: 26rpx 30rpx 20rpx;

      view {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 5rpx;

        >image {
          width: 32rpx;
          height: 32rpx;
        }
      }
    }

    &-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 30rpx;

      &-item {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 28rpx 24rpx;
        width: 336rpx;
        height: 200rpx;
        border-radius: 16rpx;
        opacity: 1;
        background: #ffffff;
      }
    }
  }

  &-content {
    padding: 0 30rpx 30rpx;

    &-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 36rpx 0 24rpx;
    }

    &-table {
      &-item {
        padding: 20rpx;
        background: #fff;
        margin-bottom: 20rpx;
        border-radius: 16rpx;

        
      }
    }
    .item-top{
      display: flex;
      justify-content: space-between;
      align-items: center;
      view:first-child {
          display: flex;
          justify-content: space-between;
          flex-direction: column;
        }
    }
  }
}
</style>
