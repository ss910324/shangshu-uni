<template>
  <view class="page">
    <view class="container">
      <!-- 头像 & 名称 -->
      <view class="profile-row" @tap="goProfile">
        <image class="avatar" :src="avatar" mode="aspectFill"></image>
        <view class="profile-info">
          <view class="name">{{ name }}</view>
        </view>
        <view class="arrow"><image
                :src="getImagePath('arrowright.png')"
                style="width: 30rpx; height: 30rpx"
            /></view>
      </view>

      <!-- 设置列表卡片 -->
      <view class="card">
        <view class="row">
          <view class="row-left">
            <view class="row-title">店铺休息</view>
            <view class="row-sub">休息时不接单</view>
          </view>
          <view class="row-right">
            <switch :checked="isClosed" @change="toggleClose"></switch>
          </view>
        </view>

        <view class="divider"></view>

        <view class="row" @tap="goTo('storeSetting')">
          <view class="row-left">
            <view class="row-title">店铺设置</view>
          </view>
          <view class="row-right">
            <view class="arrow" @click="goEdit"
              ><image
                :src="getImagePath('arrowright.png')"
                style="width: 30rpx; height: 30rpx"
            /></view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import Header from "./component/header.vue";
export default {
  name: "setting",
  components: { Header },
  data() {
    return {
      name: "sun",
      avatar: "/static/avatar-placeholder.png",
      isClosed: false,
    };
  },
  methods: {
    goBack() {
      if (typeof uni !== "undefined" && uni.navigateBack) {
        uni.navigateBack();
      } else {
        window.history.back();
      }
    },
    goProfile() {
      // 跳转到个人信息页面（占位）
      this.goTo("profile");
    },
    toggleClose(e) {
      // uni switch 返回事件 e.detail.value
      const val =
        e && e.detail && typeof e.detail.value !== "undefined"
          ? e.detail.value
          : !this.isClosed;
      this.isClosed = val;
      // TODO: 调用接口保存店铺状态
      console.log("店铺休息状态:", this.isClosed);
    },
    goTo(route) {
      // 占位跳转，实际项目请替换为真实路由或页面路径
      console.log("跳转到:", route);
      if (typeof uni !== "undefined" && uni.navigateTo) {
        // 示例： uni.navigateTo({url: '/pages/store/setting'})
      }
    },
    goEdit() {
      uni.navigateTo({
        url: "/admin/storeSet",
      });
    },
  },
};
</script>

<style scoped>
.page {
  background: #f5f5f6;
  min-height: 100vh;
}

.container {
  padding: 16rpx;
}

/* 头像行 */
.profile-row {
  background: #fff;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  padding: 20rpx;
  margin-bottom: 20rpx;
}
.avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: #eee;
}
.profile-info {
  flex: 1;
  padding-left: 20rpx;
}
.name {
  font-size: 28rpx;
  color: #333;
  font-weight: 600;
}
.arrow {
  font-size: 36rpx;
  color: #999;
}

/* 卡片 */
.card {
  background: #fff;
  border-radius: 12rpx;
  padding: 8rpx 0;
  overflow: hidden;
  box-shadow: 0 6rpx 16rpx rgba(0, 0, 0, 0.03);
}

.row {
  display: flex;
  align-items: center;
  padding: 22rpx 24rpx;
  justify-content: space-between;
}
.row-left {
  display: flex;
  flex-direction: column;
}
.row-title {
  font-size: 26rpx;
  color: #212121;
}
.row-sub {
  font-size: 20rpx;
  color: #999;
  margin-top: 6rpx;
}
.row-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

/* 分割线 */
.divider {
  height: 1rpx;
  background: #f2f2f2;
}
</style>