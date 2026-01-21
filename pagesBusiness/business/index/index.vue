<template>
  <view class="container">
    <view class="page-wrapper">
      <view class="header">
        <!-- 导航栏组件 -->
        <customNav
          :title="title"
          titleColor="#ffffff"
          :showBackEmit="false"
          @goBack="goBack"
        ></customNav>
        <!-- 头部卡片 -->
        <view class="header-card">
          <view class="header-card-left">
            <text class="fw-bold fs-36 color-212">{{ cardData.name }}</text>
            <view>
              <text class="fs-26 color-999">部门：</text>
              <text class="fs-26">{{ cardData.department }}</text>
            </view>
            <view>
              <text class="fs-26 color-999">岗位：</text>
              <text class="fs-26">{{ cardData.position }}</text>
            </view>
          </view>
          <view class="header-card-right">
            <image
              :src="baseURL + '/business/image/business/code.svg'"
              mode="aspectFill"
              @tap="getQrcode"
              data-url="/activity/commission/poster"
            ></image>
            <view
              class="upgrade-btn"
              @click="toUpgrade"
              v-if="identity == 2 || cardData.agent.audit_status == 2"
              >升级为区域代理</view
            >
            <view
              class="upgrade-btn"
              @click="toProxy(false)"
              v-if="identity == 1 && cardData.agent.audit_status != 2"
              >切换代理</view
            >
          </view>
        </view>
      </view>
      <view class="pl-30 pr-30 pb-30">
        <!-- 公告 -->
        <!-- <view class="mt-34" v-if="false">
                    <uni-notice-bar show-icon scrollable :text="text1" color="#212121" background-color="#ffffff;"
                        @click="toNoticeDetail" />
                </view> -->
        <!-- 月度业绩总览 -->
        <view class="month-board mt-34">
          <headerTitle title="月度业绩总览"></headerTitle>
          <view class="pl-30 pr-30">
            <view class="month-board-content">
              <view class="month-board-content-item line-right mt-30">
                <text class="fs-28 color-212">指标(仅团队)</text>
                <view class="item-count fs-28 color-212 border-red">
                  <text>达成率</text>
                  <text class="color-red mt-20"
                    >{{ performance.team.completion_rate }}%</text
                  >
                </view>
                <view class="item-footer fs-28 mt-20">
                  <text>￥{{ performance.team.performance_total }}</text>
                  <text class="color-999 mt-20">本月当前业绩</text>
                </view>
              </view>
              <view class="month-board-content-item mt-30">
                <text class="fs-28 color-212">指标(仅个人)</text>
                <view class="item-count fs-28 color-212 border-yellow">
                  <text>达成率</text>
                  <text class="color-yellow mt-20"
                    >{{ performance.personal.completion_rate }}%</text
                  >
                </view>
                <view class="item-footer fs-28 mt-20">
                  <text>￥{{ performance.personal.performance_total }}</text>
                  <text class="color-999 mt-20">本月当前业绩</text>
                </view>
              </view>
            </view>
            <view
              class="check-btn text-center btn-primary fs-28 mt-40"
              @click="toPerformanceDetail"
              >查看业绩明细
            </view>
          </view>
        </view>
        <!-- 历史业绩趋势 -->
        <view class="month-board history-trend mt-20" v-if="false">
          <headerTitle title="历史业绩趋势"></headerTitle>
          <view class="history-trend-content">
            <view class="history-trend-content-header">
              <view class="history-trend-content-header-item">
                <text class="fs-28 color-999">年度累计(团队)</text>
                <text class="mt-20 fs-32 color-212 fw-bold"
                  >￥{{ 39610.0 }}</text
                >
              </view>
              <view class="history-trend-content-header-item">
                <text class="fs-28 color-999">年度累计(个人)</text>
                <text class="mt-20 fs-32 color-212 fw-bold">￥39610.00</text>
              </view>
            </view>
            <view>
              <!-- <l-echart ref="chart" @finished="init" class="charts-box"
                                :customStyle="customStyle"></l-echart> -->
            </view>
          </view>
        </view>
        <!-- 团队业绩排行榜 -->
        <view class="month-board placement team-rank mt-20">
          <headerTitle
            title="团队业绩排行榜"
            showDateSwitch
            @switchDateTab="switchDateTeamTab"
          ></headerTitle>
          <view class="placement-content" v-if="teamList.length > 0">
            <view
              class="placement-content-item"
              v-for="(item, index) in teamList"
              :key="index"
            >
              <image
                :src="
                  baseURL +
                  '/business/image/business/top' +
                  (index + 1) +
                  '.png'
                "
                mode="scaleToFill"
              />
              <text>{{ item.depart_name }}</text>
              <!-- <text>{{ item.department }}</text> -->
              <text>{{ item.total_pay_money }}</text>
            </view>
            <view
              class="placement-content-detail"
              @click="toTeamPerformance"
              v-if="teamList.length > 0"
            >
              <text class="fs-26 color-999">查看详情</text>
              <uni-icons type="right" color="#999999" size="15" />
            </view>
          </view>
          <view class="placement-content-detail" v-else>
            <o-empty imgSize="100" height="100" text="暂无团队业绩" />
          </view>
        </view>

        <!-- 个人业绩排行榜 -->
        <view class="month-board placement personal-rank mt-20">
          <headerTitle
            title="个人业绩排行榜"
            showDateSwitch
            @switchDateTab="switchDatePersonalTab"
          ></headerTitle>
          <view class="placement-content" v-if="personalList.length > 0">
            <view
              class="placement-content-item"
              v-for="(item, index) in personalList"
              :key="index"
            >
              <image
                :src="
                  baseURL +
                  '/business/image/business/top' +
                  (index + 1) +
                  '.png'
                "
                mode="scaleToFill"
              />
              <text>{{ item.nickname }}</text>
              <!-- <text>{{ item.department }}</text> -->
              <text>{{ item.total_pay_money }}</text>
            </view>
            <view
              class="placement-content-detail"
              @click="toPersonalPerformance"
              v-if="personalList.length > 0"
            >
              <text class="fs-26 color-999">查看详情</text>
              <uni-icons type="right" color="#999999" size="15" />
            </view>
          </view>
          <view class="placement-content-detail" v-else>
            <o-empty imgSize="100" height="100" text="暂无个人业绩" />
          </view>
        </view>
      </view>
      <tabbar :current="currentTab" @change="onTabChange"></tabbar>
      <!-- 悬浮按钮 -->
      <fab v-show="identity != 0"></fab>
    </view>
    <uni-popup ref="popup" background-color="#fff" @close="iscode = false">
      <view class="code-popup">
        <!-- <view class="text-center fs-32 color-212 fw-bold pt-40 pb-20">邀请二维码</view> -->
        <image
          v-if="codeUrl"
          :src="codeUrl"
          mode="widthFix"
          class="code-image"
        ></image>
      </view>
    </uni-popup>
  </view>
</template>
<script>
import customNav from "../../components/customNav/index.vue";
import headerTitle from "../../components/headerTitle/index.vue";
// import lEchart from '@/echarts/l-echart/l-echart.vue';
import tabbar from "../../components/tabbar/tabbar.vue";
import fab from "../../components/fab/index.vue";
import oEmpty from "../../components/o-empty/components/o-empty/o-empty.vue";
// import * as echarts from '@/echarts/static/echarts.min.js';
import { baseURL } from "../../utils/index.js";
import {
  getMyInfo,
  getPerformanceStats,
  getRankingApi,
} from "../../utils/postCommonData.js";
import { getQrcode } from "../../api/business.js";
const app = getApp();
export default {
  components: {
    oEmpty,
    customNav,
    headerTitle,
    // lEchart,
    tabbar,
    fab,
  },
  data() {
    return {
      baseURL: baseURL,
      currentTab: 0,
      title: "商务中心",
      identity: 0,
      cardData: {
        name: "",
        department: "",
        position: "",
        agent: {},
        business: {},
        member: {},
      },
      completionRate: 0,
      performance: {
        team: {
          performance_total: 0,
          completion_rate: 0,
        },
        personal: {
          performance_total: 0,
          completion_rate: 0,
        },
      },
      text1: "公告：请及时更新个人信息，确保系统正常运行。",
      customStyle: "height: 420rpx;z-index: 1;",
      teamTimeRange: "day",
      personalTimeRange: "day",
      teamList: [],
      personalList: [],
      iscode: false,
      codeUrl: "",
      isRedirecting: false,
      debounceTimer: null,
    };
  },
  onLoad() {
    if (this.identity == 0) {
      this.getInfo();
    }
    // 获取业绩总览
    this.getPerformance();
    // 获取排行榜
    this.getRankingList();
    // 获取个人排行榜
    this.getPersonalRankingList();
  },
  onPullDownRefresh: function () {
    // 获取业绩总览
    this.getPerformance();
    // 获取排行榜
    this.getRankingList();
    // 获取个人排行榜
    this.getPersonalRankingList();
  },
  methods: {
    switchDateTeamTab(timeRange) {
      this.teamTimeRange = timeRange;
      console.log(this.teamTimeRange, "teamTimeRange");
      // 获取团队排行榜
      this.getRankingList();
    },
    switchDatePersonalTab(timeRange) {
      this.personalTimeRange = timeRange;
      console.log(this.personalTimeRange, "personalTimeRange");
      // 获取个人排行榜
      this.getPersonalRankingList();
    },
    onTabChange(index) {
      this.currentTab = index;
    },
    // 获取个人信息
    async getInfo() {
      try {
        const data = await getMyInfo();
        console.log("获取用户信息成功:", data);

        if (!data) {
          console.error("获取用户信息失败: data 为空");
          return;
        }

        this.cardData.agent = data.agent || {};
        this.cardData.business = data.business || {};
        this.cardData.member = data.member || {};

        if (data.business.name) {
          this.cardData.name = data.business.name;
        }
        if (
          data.business.business_depart &&
          data.business.business_depart.name
        ) {
          this.cardData.department = data.business.business_depart.name;
        }
        if (
          data.business.business_level &&
          data.business.business_level.level_name
        ) {
          this.cardData.position = data.business.business_level.level_name;
        }

        this.identity = data.identity || 0;

        console.log("用户信息已更新:", {
          name: this.cardData.name,
          department: this.cardData.department,
          position: this.cardData.position,
          identity: this.identity,
        });
      } catch (error) {
        console.error("获取用户信息失败:", error);
        if (error.code === -1) {
          app.goto("/pages/index/login");
        }
      }
    },
    //获取业绩总览
    getPerformance() {
      const that = this;

      that.getPerformancePost(1);
      that.getPerformancePost(2);
    },
    // 获取业绩总览卡片展示
    getPerformancePost(is_team) {
      const that = this;
      const params = {
        is_team: is_team,
        is_index: 1,
        date: this.date,
        aid: 1,
      };
      getPerformanceStats(params).then((data) => {
        if (data) {
          if (is_team == 1) {
            that.performance.team.performance_total =
              data.performance_total || 0;
            // 添加防护检查
            const teamPerformance =
              data.business?.business_depart?.team_performance || 0;
            if (teamPerformance > 0) {
              that.performance.team.completion_rate =
                parseFloat(
                  (data.performance_total / teamPerformance) * 100
                ).toFixed(2) || 0;
            } else {
              that.performance.team.completion_rate = 0;
            }
          } else {
            that.performance.personal.performance_total =
              data.performance_total || 0;
            // 添加防护检查
            const levelPerformance =
              data.business?.business_level?.level_performance || 0;
            if (levelPerformance > 0) {
              that.performance.personal.completion_rate =
                parseFloat(
                  (data.performance_total / levelPerformance) * 100
                ).toFixed(2) || 0;
            } else {
              that.performance.personal.completion_rate = 0;
            }
          }
        }
      });
    },
    // 获取排行榜
    getRankingList() {
      const that = this;
      const params = {
        is_team: 1, //是否团队 1是，2个人
        date_type: this.teamTimeRange == "day" ? 1 : 2, //年月
        aid: 1,
        session_id: app.globalData.session_id,
        limit: 3,
      };
      getRankingApi(params).then((data) => {
        uni.stopPullDownRefresh();
        if (data) {
          that.teamList = data || [];
        }
      });
    },
    // 获取个人排行榜
    getPersonalRankingList() {
      const that = this;
      const paramsPersonal = {
        is_team: 2, //是否团队 1是，2个人
        date_type: this.personalTimeRange == "day" ? 1 : 2, //年月
        aid: 1,
        session_id: app.globalData.session_id,
        limit: 3,
      };
      uni.stopPullDownRefresh();
      getRankingApi(paramsPersonal).then((data) => {
        if (data) {
          that.personalList = data || [];
        }
      });
    },
    toNoticeDetail() {
      uni.navigateTo({
        url: "/pagesBusiness/business/index/announcement",
      });
    },
    toPerformanceDetail() {
      uni.navigateTo({
        url: "/pagesBusiness/business/index/performanceDetail",
      });
    },
    toTeamPerformance() {
      uni.navigateTo({
        url: "/pagesBusiness/business/index/teamPerformance",
      });
    },
    toPersonalPerformance() {
      uni.navigateTo({
        url: "/pagesBusiness/business/index/personalPerformance",
      });
    },
    toUpgrade() {
      const that = this;
      getMyInfo().then((data) => {
        if (data) {
          that.cardData.agent = data.agent;
          if (data.agent.audit_status == 0) {
            uni.showToast({
              title: "您的代理申请正在审核中，请耐心等待",
              icon: "none",
            });
            return false;
          }
          if (data.agent.audit_status == 1) {
            uni.navigateTo({
              url:
                "/pagesBusiness/regionalAgent/index/proxyGuidance?isShow=" +
                true,
            });
            return false;
          }
          if (data.agent.audit_status == 2 || data.agent.length == 0) {
            uni.navigateTo({
              url: "/pagesBusiness/business/index/applyProxy",
            });
          }
        }
      });
    },
    toProxy(isShow) {
      if (this.isRedirecting || this.debounceTimer) {
        return;
      }

      this.isRedirecting = true;

      // 清除之前的防抖定时器
      if (this.debounceTimer) {
        clearTimeout(this.debounceTimer);
      }

      const that = this;
      getMyInfo()
        .then((data) => {
          if (data) {
            that.cardData.agent = data.agent;
            if (data.agent.audit_status == 0) {
              uni.showToast({
                title: "您的代理申请正在审核中，请耐心等待",
                icon: "none",
              });
              return false;
            }
            if (data.agent.audit_status == 2) {
              uni.showToast({
                title: "您的代理申请未通过审核，无法切换代理身份",
                icon: "none",
              });
              return false;
            }

            const pages = getCurrentPages();
            let url =
              "/pagesBusiness/regionalAgent/index/proxyGuidance?isShow=" +
              isShow;
            if (pages.length >= 9) {
              uni.redirectTo({ url });
            } else {
              uni.navigateTo({ url });
            }
          }
        })
        .finally(() => {
          // 设置防抖定时器，3秒后重置状态
          this.debounceTimer = setTimeout(() => {
            this.isRedirecting = false;
            this.debounceTimer = null;
          }, 3000);
        });
    },
    goBack() {
      uni.reLaunch({
        url: "/pages/index/index",
      });
    },
    // 获取二维码
    getQrcode() {
      console.log(this.cardData, "memberid");

      const data = {
        type: "2",
        scene: "id=" + this.cardData.member.id,
        page: "pagesBusiness/business/index/applyBusiness",
      };
      getQrcode(data).then((res) => {
        if (res && res.data.qrcode_url) {
          this.codeUrl = res.data.qrcode_url;
          this.$refs.popup.open();
        }
      });
    },
  },
};
</script>
<style scoped lang="scss">
@import "../../static/style/common.css";

::v-deep .uni-noticebar {
  border-radius: 16rpx;
}

::v-deep .uni-noticebar .uni-icons {
  color: #e61c2c !important;
}

.container {
  padding-bottom: 160rpx;
  line-height: 1;
}

.page-wrapper {
  position: relative;
  z-index: 1;
}

.header {
  height: 400rpx;
  text-align: center;
  background: linear-gradient(0deg, #fbbabc00 0%, #e83f4d 100%);
  padding: 0 30rpx;

  &-card {
    display: flex;
    justify-content: space-between;
    margin-top: 18rpx;
    padding: 40rpx 28rpx;
    box-sizing: border-box;
    height: 226rpx;
    border-radius: 16rpx;
    opacity: 1;
    border: 2rpx solid #ffffff;
    background: linear-gradient(16.6deg, #ffffff 60%, #fbced0 100%);
    backdrop-filter: blur(74rpx);
    opacity: 1;

    &-left {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: flex-start;
      flex: 1;
    }

    &-right {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: flex-end;
      flex: 1;

      > image {
        width: 44rpx;
        height: 44rpx;
      }

      .upgrade-btn {
        height: 58rpx;
        border-radius: 88rpx;
        opacity: 1;
        background: #ffecee;
        color: #e61c2c;
        font-size: 28rpx;
        font-weight: 500;
        text-align: center;
        line-height: 58rpx;
        padding: 0 20rpx;
        box-sizing: border-box;
      }
    }
  }
}

.month-board {
  border-radius: 16rpx;
  background-color: #ffffff !important;
  padding-bottom: 28rpx;

  &-content {
    display: flex;
    justify-content: space-between;
    align-items: center;

    &-item {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      flex: 1;
    }

    .item-count {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      margin-top: 20rpx;
      width: 200rpx;
      height: 200rpx;
      border: 14rpx solid;
      border-radius: 50%;
    }

    .line-right {
      position: relative;
    }

    .line-right::after {
      content: "";
      position: absolute;
      top: 0;
      right: 0;
      width: 2rpx;
      height: 292rpx;
      background: #eeeeee;
    }

    .item-footer {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
    }
  }

  .check-btn {
    padding: 20rpx 0;
    border-radius: 90rpx;
  }
}

.history-trend {
  &-content {
    &-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 40rpx;

      &-item {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        flex: 1;
      }
    }
  }
}

.placement {
  &-content {
    padding: 0 30rpx;

    &-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 64rpx;
      margin-top: 30rpx;

      > image {
        width: 64rpx;
        height: 64rpx;
      }
    }

    &-detail {
      margin-top: 26rpx;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
  .code-popup {
    padding: 20rpx;
    text-align: center;
    background-color: #fff;
  }
}
</style>