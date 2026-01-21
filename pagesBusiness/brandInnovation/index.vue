<template>
  <view class="brand-innovation-page">
    <view class="pinchuang_kind">
      <!-- 顶部标签栏 -->
      <view class="tab-bar">
        <view class="tab-item" :class="{ active: currentTab == '2' }" @click="switchTab('2')">
          待认领商品<text>({{ userInfo.available_num }})</text>
        </view>
        <view class="tab-item" :class="{ active: currentTab == '1' }" @click="switchTab('1')">
          我的商品
        </view>
      </view>

      <view class="banner" v-if="currentTab == '2'">
        <image class="banner-img"
          src="https://plat-api.gdshangshu.net/storage/uploads/2026/01/mhhlfgRkDu7EZfwsR3PufQXXmgdDa602yjr98yGR.png"
          mode="aspectFill"></image>
      </view>

      <!-- 分类 -->
      <view class="category-section" v-if="currentTab == '2'">
        <view class="category-list">
          <view class="category-item" :class="{ active: currentCategoryId == 0 }" @click="selectCategory(0)">
            全部
          </view>
          <view class="category-item" :class="{ active: currentCategoryId === item.category_id_1 }"
            v-for="(item, index) in categoryList" :key="index" @click="selectCategory(item.category_id_1)">
            {{ item.category_name_1 }}
          </view>
        </view>
      </view>

      <view class="top-stats" v-if="currentTab == '1'">
        <view class="stat-item">
          <text class="stat-number">{{ userInfo.goods_count }}</text>
          <text class="stat-label">商品数量</text>
        </view>
        <view class="stat-item">
          <text class="stat-number">{{ userInfo.commission_money }}</text>
          <text class="stat-label">累计佣金</text>
        </view>
      </view>
    </view>

    <view class="2">
      <!-- 商品列表 -->
      <scroll-view class="product-list" scroll-y="true" @scrolltolower="loadMore" :lower-threshold="100"
        :style="'height:calc(100vh - ' + (kinbHeight + 40) + 'px); padding-bottom:100rpx;'">
        <view class="productItem" v-for="(item, index) in productList" :key="index">
          <view class="product-item">
            <view class="product-content">
              <view class="product-image">
                <image class="product-img" :src="item.sku_image_url" mode="aspectFill"></image>
              </view>
              <view class="product-info">
                <view class="product-name">{{ item.sku_name }}</view>
                <view class="product-price">
                  <text class="price-label">价格</text>
                  <text class="price-value">¥{{ item.platform_price }}</text>
                </view>
                <view class="product-price" v-if="currentTab == '2' && item.estimate_commission > 0">
                  <text class="commission-label">预估佣金</text>
                  <text class="commission-value">¥{{ item.estimate_commission }}</text>
                </view>
                <view class="product-price" v-if="currentTab == '1' && item.estimate_commission > 0">
                  <text class="commission-label">佣金</text>
                  <text class="commission-value">¥{{ item.estimate_commission }}</text>
                </view>
              </view>
            </view>
            <view class="product-action">
              <button class="claim-btn" @click="claimProduct(item.sku_id)" v-if="currentTab == '2'">
                认领
              </button>
              <view class="sales-tag" v-if="currentTab == '1'">
                销量<text>x{{ item.goods_sales }}</text>
              </view>
              <button class="claim-btn" style="margin-top: 100rpx;" :data-info="item" open-type="share" v-if="currentTab == '1'">
                分享
              </button>
            </view>
          </view>
          <!-- 倒计时 -->
          <view class="countdown" v-if="currentTab == '1'">
            <text class="countdown-text">倒计时 {{ formatCountdown(item.expired_at_time) }} 后过期</text>
          </view>
        </view>
        <!-- 加载更多提示 -->
        <view class="loading-more" v-if="loading">
          <text>加载中...</text>
        </view>
        <view class="no-more" v-else-if="noMore">
          <text>没有更多数据了</text>
        </view>
      </scroll-view>
    </view>

    <view class="getBg" v-if="userInfo.total_num == 0">
      <view class="getBox">
        <!-- 提示赠送一个名额 -->
        <view class="getText">
          送你一个商品认领名额！
        </view>
        <view class="getBtn" @click="getGiveGood">
          领取
        </view>
      </view>
    </view>
      <tabbar :current="currentTabbar" @change="onTabChange"></tabbar>
  </view>
</template>

<script>
import { getBrandCategoryApi, getBrandProductApi, getUserInfoApi, claimProductApi, giveGoodApi } from '../api/brand.js';
import tabbar from "../components/tabbar/tabbar";
// import { nextTick } from 'vue/types/umd';
export default {
  components: {
    tabbar,
  },
  data() {
    return {
      currentTabbar: 2,
      currentTab:2,
      productList: [],
      categoryList: [],
      userInfo: {},
      currentCategoryId: 0,
      page: 1,
      limit: 10,
      loading: false,
      noMore: false,
      kinbHeight: 0,
      countdownTimer: null,
      currentTime: Date.now(),
    }
  },
  onReady() {
    this.getHeight()
  },
  mounted() {
    this.startGlobalTimer();
  },
  created() {
    this.getBrandCategory();
    this.getUserInfo()
    this.getBrandProduct();
  },
  methods: {
     onTabChange(index) {
      this.currentTabbar = index;
    },
    getHeight() {
      uni.createSelectorQuery().select('.pinchuang_kind').boundingClientRect(data => {
        this.kinbHeight = data.height
      }).exec()
    },
    startGlobalTimer() {
      this.countdownTimer = setInterval(() => {
        this.currentTime = Date.now();
      }, 1000);
    },

    isValidTimeFormat(timeStr) {
      if (!timeStr) return false;

      // 检查基本格式 YYYY-MM-DD HH:mm:ss
      const regex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
      if (!regex.test(timeStr)) {
        return false;
      }

      // 尝试创建日期对象验证
      const date = new Date(timeStr.replace(' ', 'T'));
      return !isNaN(date.getTime());
    },
    formatCountdown(expiredTime) {
      if (!expiredTime) return '无过期时间';
      const remaining = expiredTime - this.currentTime;
      if (remaining <= 0) return '已过期';
      const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
      const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
      return `${days} 天 ${hours} 小时 ${minutes} 分 ${seconds} 秒`;
    },
    switchTab(tab) {
      this.currentTab = tab;
      this.page = 1;
      this.noMore = false;
      this.productList = [];
      this.getBrandProduct();
      this.$nextTick(() => {
        this.getHeight();
      });
    },
    claimProduct(productId) {
      // 处理认领商品逻辑
      claimProductApi({ sku_id: productId }).then(res => {
        if (res.code == 200) {
          this.page = 1;
          this.noMore = false;
          this.productList = [];
          this.getUserInfo()
          this.getBrandProduct();
          uni.showToast({
            title: `已成功认领商品`,
            icon: 'success'
          });
        }
      }).catch(err => {
        uni.showToast({
          title: err.message,
          icon: 'none'
        })
      });
    },
    // 获取分类
    getBrandCategory() {
      getBrandCategoryApi().then(res => {
        if (res.code === 200) {
          this.categoryList = res.data;
        }
      }).catch(err => {
        uni.showToast({
          title: err.message,
          icon: 'none'
        })
      });
    },
    selectCategory(categoryId) {
      this.currentCategoryId = categoryId;
      this.page = 1;
      this.noMore = false;
      this.productList = [];
      this.getBrandProduct();
    },
    // 获取产品列表
    getBrandProduct() {
      if (this.loading || this.noMore) return;

      this.loading = true;
      const params = {
        type: this.currentTab,
        page: this.page,
        limit: this.limit,
      };

      // 只有待认领商品（type=2）且有选中的分类ID时才传递分类参数
      if (this.currentTab == '2' && this.currentCategoryId) {
        params.classify_id = this.currentCategoryId;
      } else {
        params.classify_id = 0;
      }

      getBrandProductApi(params).then(res => {
        if (this.page === 1) {
          this.productList = res.data.data;
        } else {
          this.productList = this.productList.concat(res.data.data);
        }

        // 判断是否还有更多数据
        if (res.data.data.length < this.limit) {
          this.noMore = true;
        } else {
          this.noMore = false;
        }
      }).catch(err => {
        uni.showToast({
          title: err.message,
          icon: 'none'
        })
      }).finally(() => {
        this.loading = false;
      });
    },
    loadMore() {
      if (!this.noMore && !this.loading) {
        this.page++;
        this.getBrandProduct();
      }
    },
    // 获取我的信息
    getUserInfo() {
      getUserInfoApi().then(res => {
        if (res.code === 200) {
          this.userInfo = res.data;
        }
      });
    },
    // 领取赠送认领商品名额
    getGiveGood() {
      giveGoodApi().then(res => {
        if (res.code === 200) {
          this.getUserInfo();
          uni.showToast({
            title: '领取成功',
            icon: 'success'
          });
        }
      }).catch(err => {
        uni.showToast({
          title: err.message,
          icon: 'none'
        })
      });
    },
    onShareAppMessage: function (res) {
      const item = res.target.dataset.info;
      const shareId = uni.getStorageSync('user_info').id;
      return {
        title: item.sku_name,
        path: '/shopEx/jdShop/details/details?skuId=' + item.sku_id + '&share_mid=' + shareId,
        imageUrl: item.sku_image_url,
        success: function (res) {
          console.log("分享成功");
        },
        fail: function (res) {
          console.log("分享失败");
        },
      }
    },
  },

  beforeDestroy() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
    }
  },
}
</script>

<style scoped>
.brand-innovation-page {
  background-color: #f8f8f8;
  box-sizing: border-box;
  padding: 20rpx;
  position: relative;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 顶部标签栏 */
.tab-bar {
  display: flex;
  background-color: #fff;
  border-radius: 10rpx;
  overflow: hidden;
  flex-shrink: 0;
}

.tab-item {
  flex: 1;
  text-align: center;
  font-size: 32rpx;
  padding: 10rpx 0;
  border-bottom: 4rpx solid transparent;
  color: #e61c2c;
}

.tab-item.active {
  color: #fff;
  background-color: #e61c2c;
}

/* 横幅广告 */
.banner {
  width: 100%;
  height: 200rpx;
  margin-top: 20rpx;
  overflow: hidden;
  border-radius: 10rpx;
  flex-shrink: 0;
}

.banner-img {
  width: 100%;
  height: 100%;
}

/* 商品分类 */
.category-section {
  margin: 20rpx 0 0;
  padding: 20rpx;
  background-color: #fff;
  border-top-left-radius: 10rpx;
  border-top-right-radius: 10rpx;
  flex-shrink: 0;
}

.category-title {
  font-size: 32rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.category-list {
  display: flex;
  gap: 20rpx;
  overflow-x: auto;
  white-space: nowrap;
}

.category-item {
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #999;
}

.category-item.active {
  color: #000;
}

/* 商品列表 */
.product-list {
  flex: 1;
  overflow-y: auto;
}

.productItem {
  background-color: #fff;
  border-radius: 10rpx;
  padding: 20rpx;
}

.product-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.product-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
  overflow: hidden;
}

.product-img {
  width: 100%;
  height: 100%;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 24rpx;
  color: #333;
  margin-bottom: 10rpx;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  line-height: 36rpx;
  max-height: 72rpx;
}

.product-price {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 28rpx;
}

.price-label {
  color: #000;
  font-size: 24rpx;
}

.price-value {
  color: #000;
  font-weight: bolder;
  font-size: 28rpx;

}

.commission-label {
  color: #000;
  font-size: 24rpx;
}

.commission-value {
  color: #e61c2c;
  font-weight: bolder;
  font-size: 28rpx;
}

.product-action {
  width: 120rpx;
}

.claim-btn {
  width: 100%;
  height: 50rpx;
  line-height: 50rpx;
  background-color: #e61c2c;
  color: #fff;
  border-radius: 30rpx;
  font-size: 24rpx;
  border: none;
  outline: none;
}

.top-stats {
  display: flex;
  justify-content: space-between;
  margin: 20rpx 0;
  padding: 51rpx 0;
  background-color: #fff;
  border-radius: 10rpx;
  flex-shrink: 0;
}

.stat-item {
  text-align: center;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.stat-number {
  font-size: 34rpx;
  font-weight: bold;
  color: #000000;
  display: block;
}

.stat-label {
  font-size: 26rpx;
  color: #000000;
  margin-top: 20rpx;
  display: block;
}


.share-btn {
  width: 120rpx;
  height: 50rpx;
  line-height: 50rpx;
  background-color: #e61c2c;
  color: #fff;
  border-radius: 20rpx;
  font-size: 24rpx;
  border: none;
  outline: none;
  position: absolute;
  right: 20rpx;
  top: 50%;
  transform: translateY(-50%);
}

.sales-tag {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  color: #000000;
  padding: 6rpx 12rpx;
  font-size: 24rpx;
  min-width: 80rpx;
  text-align: center;
}

.sales-tag text {
  font-size: 24rpx;
  color: #e61c2c;
}

.countdown {
  font-size: 24rpx;
  margin-top: 20rpx;
}

.getBg {
  position: fixed;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
}

.getBox {
  position: inherit;
  width: 500rpx;
  height: 300rpx;
  margin: auto;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #fff;
  border-radius: 20rpx;
  box-sizing: border-box;
  padding: 40rpx;
}

.getText {
  text-align: center;
  font-size: 32rpx;
  margin-top: 20rpx;
  color: #e61c2c;
}

.getBtn {
  margin: 80rpx auto 0;
  width: 200rpx;
  height: 60rpx;
  color: #fff;
  border-radius: 10rpx;
  line-height: 60rpx;
  text-align: center;
  font-size: 28rpx;
  background-color: #e61c2c;
}

.category-item {
  padding: 8rpx 16rpx;
  font-size: 28rpx;
  color: #999;
  /* transition: all 0.3s ease; */
}

.category-item.active {
  color: #000;
  border-bottom: 4rpx solid #e61c2c;
}

.loading-more,
.no-more {
  text-align: center;
  padding: 20rpx;
  color: #999;
  font-size: 28rpx;
}
</style>