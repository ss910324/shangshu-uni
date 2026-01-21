<template>
  <view class="page">
    <!-- 顶部横幅（组件化） -->
    <Header :navTitle="headerTitle" @back="goBack"> </Header>
    <!-- 个人信息 -->
    <view class="profile">
      <view class="avatar">
        <view class="avatar-inner">
          <image
            class="avatar-img"
            :src="logo"
            mode="aspectFill"
            style="width: 76rpx; height: 76rpx"
          ></image>
        </view>
      </view>
      <view class="profile-info">
        <view class="name">{{ name }}</view>
        <view class="id">ID:{{ id }}</view>
      </view>
      <view class="setting">
        <uni-icons type="shop" size="25" @click="goSetting"></uni-icons>
      </view>
    </view>

    <!-- 账户卡片 -->
    <view class="account-card">
      <image
        class="bgSection"
        :src="getImagePath('bg.png')"
        mode="aspectFill"
      />
      <view class="content">
        <view class="card-left">
          <view class="balance-label"
            >店铺余额
            <image
              class="eyes"
              :src="getImagePath('look.png')"
              mode="aspectFill"
              @click="toggleBalanceVisibility"
            />
          </view>
          <view class="balance">{{ isBalanceVisible ? balance : "****" }}</view>
        </view>
        <view class="card-right">
          <button class="my-account" @click="goAccount">我的账户</button>
        </view>

        <view class="stats">
          <view class="stat">
            <view class="stat-label">今日营业额</view>
            <view class="stat-value">{{
              isBalanceVisible ? today_turnover : "****"
            }}</view>
          </view>
          <view class="stat">
            <view class="stat-label">昨日营业额</view>
            <view class="stat-value">{{
              isBalanceVisible ? yesterday_turnover : "****"
            }}</view>
          </view>
          <view class="stat">
            <view class="stat-label">总营业额</view>
            <view class="stat-value">{{
              isBalanceVisible ? total_turnover : "****"
            }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 收款码 -->
    <view class="qr-section">
      <view class="section-title">店铺收款码</view>

      <view class="qr-card" v-if="poster_url">
        <view class="listTitle">
          <image
            class="titleLine"
            :src="getImagePath('leftLine.png')"
            mode="aspectFill"
          />
          <view class="qr-title">我的店铺收款码</view>
          <image
            class="titleLine"
            :src="getImagePath('rightLine.png')"
            mode="aspectFill"
          />
        </view>
        <view class="qr-box" @longpress="saveImg">
          <view class="qr-image">
            <image :src="poster_url" class="qr-img" mode="aspectFit" />
          </view>
        </view>
      </view>
    </view>
    <view class="qr_bg">
      <view class="qr-hint" @click="downloadImage">保存图片</view>
    </view>
  </view>
</template>

<script>
import Header from "./component/header.vue";
import { getImagePath } from "@/utils/imageHelper.js";
import { businessInfoApi, generateQrCodeApi } from "./api/index.js";
export default {
  name: "adminIndex",
  data() {
    return {
      headerTitle: "商家中心",
      isBalanceVisible: true,
      balance: 0,
      today_turnover: 0,
      total_turnover: 0,
      yesterday_turnover: 0,
      poster_url: "",
      logo: "",
      name: "",
      id: "",
      isDownloading: false,
    };
  },
  components: {
    Header,
  },
  onShow() {
    this.getGenerateQrCode();
    this.getInfo();
  },
  methods: {
    getImagePath,
    async getInfo() {
      const res = await businessInfoApi();
      if (res.code == 200 && res.data) {
        this.balance = res.data.balance;
        this.today_turnover = res.data.today_turnover;
        this.total_turnover = res.data.total_turnover;
        this.yesterday_turnover = res.data.yesterday_turnover;
        this.logo = res.data.logo;
        this.name = res.data.name;
        this.id = res.data.id;
      }
    },
    // 获取商户收款码
    getGenerateQrCode() {
      generateQrCodeApi()
        .then((res) => {
          if (res.code == 200 && res.data) {
            this.poster_url = res.data.poster_url;
          }
        })
        .catch((error) => {
          uni.showToast({
            title: error.message,
            icon: "none",
          });
        });
    },
    goAccount() {
      uni.navigateTo({
        url: "/admin/account",
      });
    },
    goSetting() {
      uni.navigateTo({
        url: "/admin/storeSet",
      });
    },
    toggleBalanceVisibility() {
      this.isBalanceVisible = !this.isBalanceVisible;
    },
    goBack() {
      uni.switchTab({
        url: "/pages/mine/mine",
      });
    },
    saveImg() {
      this.downloadImage();
    },
    debounce(fn, delay) {
      let timer = null;
      return function (...args) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          fn.apply(this, args);
        }, delay);
      };
    },
    downloadImage() {
      // 防抖逻辑
      if (!this.debounceDownloadImage) {
        this.debounceDownloadImage = this.debounce(this._downloadImage, 2000); // 2秒内只能触发一次
      }
      this.debounceDownloadImage();
    },
    _downloadImage() {
      // 原始下载逻辑
      let that = this;
      that.isDownloading = true;
      uni.showLoading({
        title: "正在下载图片...",
        mask: true, // 防止用户重复点击
      });
      uni.downloadFile({
        url: that.poster_url, // 替换为实际图片URL
        success: (downloadRes) => {
          if (downloadRes.statusCode === 200) {
            uni.saveImageToPhotosAlbum({
              filePath: downloadRes.tempFilePath,
              success: () => {
                uni.showToast({
                  title: "图片保存成功",
                  icon: "success",
                });
              },
              fail: (saveErr) => {
                console.error("保存失败:", saveErr);
              },
              complete: () => {
                // 隐藏加载提示
                that.isDownloading = false;
                uni.hideLoading();
              },
            });
          }
        },
        fail: (downloadErr) => {
          uni.showToast({
            title: "下载失败，请检查网络",
            icon: "error",
          });
          console.error("下载失败:", downloadErr);
        },
      });
    },
  },
};
</script>

<style scoped>
.page {
  background: linear-gradient(180deg, #ffcccc 18%, #ffcccc00 36%);
  min-height: 100vh;
  padding-bottom: 100rpx;
}

/* 顶部导航 */
.nav {
  height: 120rpx;
  padding: 30rpx 30rpx 0 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-left,
.nav-right {
  font-size: 42rpx;
  color: #333;
}

.nav-title {
  font-size: 34rpx;
  color: #333;
  font-weight: 600;
}

/* 个人信息 */
.eyes {
  width: 32rpx;
  height: 32rpx;
  vertical-align: bottom;
  margin-left: 10rpx;
}

.profile {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  gap: 20rpx;
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: linear-gradient(180deg, #fff 0, #eee 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid #fff;
  overflow: hidden;
}

.profile-info {
  flex: 1;
}

.name {
  font-size: 30rpx;
  color: #222;
  font-weight: 700;
}

.id {
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
}

.setting {
  font-size: 32rpx;
  color: #999;
}

/* 账户卡片 */
.account-card {
  position: relative;
  margin: 10rpx 30rpx;
  background: linear-gradient(90deg, #ff606b 0%, #ff2b3b 100%);
  border-radius: 20rpx;
  color: #fff;
  padding: 30rpx;
  box-shadow: 0 10rpx 30rpx rgba(246, 54, 68, 0.18);
}

.bgSection {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  border-radius: 20rpx;
  z-index: 0;
}

.card-left {
  display: inline-block;
  position: relative;
  z-index: 1;
}

.balance {
  font-size: 48rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: #fff;
  text-shadow: 0 0 4rpx rgba(0, 0, 0, 0.5);
}

.balance-label {
  font-size: 22rpx;
  opacity: 0.9;
  margin-top: 6rpx;
  color: #fff;
  text-shadow: 0 0 2rpx rgba(0, 0, 0, 0.5);
}

.card-right {
  position: absolute;
  right: 20rpx;
  top: 30rpx;
}

.my-account {
  background: #fff;
  color: #e61c2c;
  border: none;
  padding: 0 20rpx;
  border-radius: 10rpx;
  font-size: 24rpx;
  height: 50rpx;
  line-height: 50rpx;
}

/* 统计行 */
.stats {
  display: flex;
  justify-content: space-between;
  margin-top: 30rpx;
  gap: 12rpx;
  flex: 1;
  text-align: center;
  position: relative;
  z-index: 1;
}

.stat {
  padding: 18rpx;
  border-radius: 12rpx;
  flex: 1;
  text-align: center;
}

.stat + .stat {
  margin-left: 12rpx;
}

.stat-value {
  font-size: 28rpx;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 0 2rpx rgba(0, 0, 0, 0.5);
}

.stat-label {
  font-size: 20rpx;
  margin: 10rpx 0;
  color: #fff;
  text-shadow: 0 0 1rpx rgba(0, 0, 0, 0.5);
}

/* 收款码 */
.qr-section {
  margin: 34rpx 30rpx 60rpx;
}

.section-title {
  font-size: 28rpx;
  color: #999;
  margin-bottom: 18rpx;
}

.qr-card {
  background: linear-gradient(0deg, #ffffff 81%, #ffe0e0 100%);
  border-radius: 16rpx;
  padding: 30rpx;
  text-align: center;
}

.qr-title {
  color: #212121;
  font-weight: 700;
  font-size: 30rpx;
  align-self: center;
}

.qr-box {
  display: flex;
  justify-content: center;
}

.qr-image {
  width: 520rpx;
  height: 780rpx;
  box-shadow: 0 0 8rpx 0 rgba(0, 0, 0, 0.25);
  border-radius: 12rpx;
  overflow: hidden;
}

.qr-img {
  width: 100%;
  height: 100%;
}

.qr_bg {
  background: #fff;
  position: fixed;
  height: 140rpx;
  width: 100%;
  bottom: 0;
  left: 0;
  box-shadow: 0 0 8rpx 0 rgba(0, 0, 0, 0.25);
}

.qr-hint {
  font-size: 30rpx;
  color: #fff;
  margin: 18rpx auto 0;
  width: 90%;
  background: #e61c2c;
  height: 80rpx;
  line-height: 80rpx;
  border-radius: 40rpx;
  text-align: center;
}

.listTitle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  margin-bottom: 10rpx;
  height: 60rpx;
}

.titleLine {
  width: 88rpx;
  height: 6rpx;
  align-self: center;
}
</style>