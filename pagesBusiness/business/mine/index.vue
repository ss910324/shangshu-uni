<template>
  <view class="mine">
    <view class="mine-header">
      <customNav
        :title="title"
        titleColor="#ffffff"
        :isShowBack="false"
      ></customNav>
      <view class="mine-header-card">
        <view class="mine-header-card-left">
          <view class="mine-header-card-left-name">
            <text>{{ nickName }}</text>
            <view>
              <image
                :src="baseURL + '/business/image/business/business.png'"
                mode="aspectFill"
              ></image>
              <text>商务代理</text>
            </view>
          </view>
          <view class="mine-header-card-left-id color-999">NO: {{ id }}</view>
          <view class="mine-header-card-left-text"
            ><text class="color-999">部门：</text>{{ depart_name }}</view
          >
          <view class="mine-header-card-left-text"
            ><text class="color-999">岗位：</text>{{ position_name }}
          </view>
          <!-- <view class="mine-header-card-left-text"><text class="color-999">区域代理等级：</text>{{ proxy_level }}
                    </view> -->
        </view>
        <view class="mine-header-card-right">
          <view class="mine-header-card-right-avatar">
            <image :src="avatar_url" mode="aspectFill"></image>
          </view>
          <view
            class="mine-header-card-right-btn"
            @click="goToUpgradeProxy"
            v-if="identity == 2 || agentInfo.audit_status == 2"
          >
            <!-- <view class="mine-header-card-right-btn" @click="goToUpgradeProxy"> -->
            升级区域代理
          </view>
          <view
            class="mine-header-card-right-btn"
            @click="toProxy(false)"
            v-if="identity == 1 && agentInfo.audit_status !== 2"
            >切换代理</view
          >
        </view>
      </view>
    </view>
    <!-- <view class="content-card"> -->
    <!--            <view>
                <text class="fs-40 fw-bold">{{ businessInfo.can_invite_number }}</text>
                <text class="fs-26 color-999">剩余邀请会员数 </text>
            </view> -->
    <!-- <view @click="goCommission">
                <text class="fs-26 color-999">我的佣金</text><text class="fs-28">￥</text>
                   <text class="fs-40 fw-bold"> {{ businessInfo.business_commission }}</text>
            </view> -->
    <!--            <view>
                <text class="fs-40 fw-bold">{{ businessInfo.business_money }}</text>
                <text class="fs-26 color-999">我的健康金</text>
            </view> -->
    <!-- </view> -->
    <view class="mine-action">
      <view
        v-for="(item, index) in actionList"
        :key="item.name"
        class="mine-action-item"
        @click="goToPage(item.path, index)"
      >
        <view class="mine-action-item-content">
          <view class="mine-action-item-icon">
            <image :src="baseURL + item.icon" mode="aspectFit"></image>
          </view>
          <view class="mine-action-item-name"
            >{{ item.name }}
            <!-- <text v-if="index == 0">
              {{ businessInfo.business_commission || 0 }}</text
            > -->
          </view>
        </view>
        <uni-icons type="right" size="24" color="#999"></uni-icons>
      </view>
    </view>
    <tabbar :current="currentTab" @change="onTabChange"></tabbar>
  </view>
</template>
<script>
import customNav from "../../components/customNav/index.vue";
import tabbar from "../../components/tabbar/tabbar.vue";
import { baseURL } from "../../utils/index.js";
import { getMyInfo } from "../../utils/postCommonData.js";

const app = getApp();
export default {
  components: {
    customNav,
    tabbar,
  },
  data() {
    return {
      baseURL: baseURL,
      currentTab: 4,
      identity: 0,
      title: "我的",
      nickName: "",
      depart_name: "",
      position_name: "",
      proxy_level: "",
      avatar_url: "",
      id: "",
      agentInfo: {},
      businessInfo: {},
      actionList: [
        // {
        //   name: "我的佣金",
        //   icon: `/business/image/business/wallet.png`,
        //   path: "/pagesBusiness/business/mine/commission",
        // },
        {
          name: "推荐商务",
          icon: `/business/image/business/recommend.png`,
          path: "/pagesBusiness/business/mine/recommendBusiness",
        },
        {
          name: "个人信息",
          icon: `/business/image/business/mine.png`,
          path: "/pagesBusiness/business/mine/info",
        },
        {
          name: "退出登录",
          icon: `/business/image/business/exit.png`,
          path: "/pages/index/index",
        },
      ],
      isRedirecting: false,
      debounceTimer: null,
    };
  },
  onLoad() {
    this.getInfo();
  },
  methods: {
    // 获取用户信息
    async getInfo() {
      try {
        const data = await getMyInfo();

        if (!data) {
          console.error("获取用户信息失败: data 为空");
          return;
        }

        this.nickName = data.business?.name || "";
        this.depart_name = data.business?.business_depart?.name || "";
        this.position_name = data.business?.business_level?.level_name || "";
        this.avatar_url = data.member?.avatar_url || "";
        this.agentInfo = data.agent || {};
        this.businessInfo = data.business || {};
        this.id = data.member?.id || "";
        this.identity = data.identity || 0;
      } catch (error) {
        console.error("获取用户信息失败:", error);
        uni.showToast({
          title: "获取用户信息失败",
          icon: "none",
        });
      }
    },
    onTabChange(index) {
      this.currentTab = index;
    },
    goToPage(path, index) {
      if (index == 2) {
        //退出登录
        uni.switchTab({
          url: path,
        });
        return;
      }
      uni.navigateTo({
        url: path,
      });
    },
    toProxy(isShow) {
      if (this.isRedirecting || this.debounceTimer) {
        return;
      }

      // 设置跳转状态
      this.isRedirecting = true;

      // 清除之前的防抖定时器
      if (this.debounceTimer) {
        clearTimeout(this.debounceTimer);
      }
      if (this.agentInfo.audit_status == 0) {
        uni.showToast({
          title: "您的代理申请正在审核中，请耐心等待",
          icon: "none",
        });
        return false;
      }
      uni.navigateTo({
        url:
          "/pagesBusiness/regionalAgent/index/proxyGuidance?isShow=" + isShow,
      });
      this.debounceTimer = setTimeout(() => {
        this.isRedirecting = false;
        this.debounceTimer = null;
      }, 3000);
    },
    // 升级为代理
    goToUpgradeProxy() {
      const that = this;
      uni.navigateTo({
        url: "/pagesBusiness/business/index/applyProxy",
      });
      uni.showModal({
        title: "升级为代理",
        content: "确认升级为代理吗？",
        success: (res) => {
          if (res.confirm) {
            app.post(
              "agent.ApiAgent/applyAgent",
              { session_id: app.globalData.session_id, aid: 1 },
              function (res) {
                if (res.code == 200) {
                  uni.showToast({
                    title: "升级成功",
                    icon: "success",
                    duration: 2000,
                  });
                  setTimeout(() => {
                    that.identity = 1;
                    that.toProxy(true);
                  }, 2000);
                } else {
                  uni.showToast({
                    title: "升级失败",
                    icon: "error",
                    duration: 2000,
                  });
                }
              }
            );
          }
        },
      });
    },

    //跳转佣金
    goCommission() {
      uni.navigateTo({
        url: "/pagesBusiness/business/mine/commission",
      });
    },
  },
};
</script>
<style scoped lang="scss">
@import "../../static/style/common.css";

.mine {
  background: #f7f7f7;
  padding-bottom: 100rpx;
}

.mine-header {
  padding: 0 30rpx;
  width: 750rpx;
  height: 480rpx;
  background: linear-gradient(0deg, #fbbabc00 0%, #e83f4d 100%);
}

.mine-header-card {
  margin-top: 20rpx;
  padding: 40rpx 32rpx;
  display: flex;
  justify-content: space-between;
  height: 336rpx;
  border-radius: 24rpx;
  opacity: 1;
  border: 2rpx solid #ffffff;
  background: linear-gradient(
    14.9deg,
    rgba(255, 255, 255, 1) 20%,
    rgba(251, 206, 208, 0.9) 100%
  );
  backdrop-filter: blur(74rpx);

  &-left {
    display: flex;
    justify-content: center;
    flex-direction: column;
    gap: 12rpx;
    font-size: 26rpx;

    &-id {
      margin-bottom: 8rpx;
    }

    &-name {
      display: flex;
      align-items: center;
      gap: 38rpx;

      > text {
        margin-right: 30rpx;
        font-size: 44rpx;
        font-weight: 700;
      }

      view {
        position: relative;
        border-radius: 0 88rpx 88rpx 0;
        background: #e6f5ff;
        width: 128rpx;
        height: 36rpx;
        line-height: 36rpx;
        font-size: 22rpx;
        color: #76a4b8;
        text-align: center;

        image {
          position: absolute;
          left: -32rpx;
          top: -4rpx;
          width: 44rpx;
          height: 44rpx;
        }
      }
    }
  }

  &-right {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;

    &-avatar {
      width: 132rpx;
      height: 132rpx;
      border-radius: 50%;
      overflow: hidden;

      image {
        width: 100%;
        height: 100%;
      }
    }

    &-btn {
      width: 196rpx;
      height: 58rpx;
      border-radius: 88rpx;
      background: #ffecee;
      color: #e61c2c;
      text-align: center;
      line-height: 58rpx;
    }
  }
}

.content-card {
  margin: 80rpx 30rpx 30rpx;
  display: flex;
  justify-content: space-between;
  background: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx 40rpx;

  > view {
    display: flex;
    justify-items: center;
    align-items: center;
  }

  view:nth-child(2) {
    position: relative;
  }

  view:nth-child(2)::after,
  view:nth-child(2)::before {
    content: "";
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 2rpx;
    height: 40rpx;
    opacity: 1;
    background: #eeeeee;
  }

  view:nth-child(2)::after {
    right: -50%;
  }

  view:nth-child(2)::before {
    left: -50%;
  }
}

.mine-action {
  padding: 30rpx;
  margin-top: 40rpx;

  &-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 100rpx;
    gap: 15rpx;
    background: #ffffff;
    margin-bottom: 20rpx;
    border-radius: 16rpx;
    padding-left: 32rpx;
    padding-right: 20rpx;

    &-content {
      display: flex;
      align-items: center;
      gap: 12rpx;
    }

    &-icon {
      width: 42rpx;
      height: 42rpx;

      > image {
        width: 42rpx;
        height: 42rpx;
      }
    }
    &-name {
      display: flex;
      align-items: center;
      gap: 20rpx;
      line-height: 20rpx;
    }
  }
}
</style>
