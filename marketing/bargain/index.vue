<template>
  <view class="bargain-page">
    <!-- 顶部横幅（组件化） -->
    <BargainHeader :height="height" :navTitle="headerTitle" :subtitle="headerSubtitle" :bgImage="headerBg"
      @back="goBack">
    </BargainHeader>
    <view class="allContent">
      <!-- 砍价进行中列表 -->
      <view class="list" v-if="progressList.length > 0">
        <view class="listTitle">
          <image class="titleLine" :src="getImagePath('leftLine.png')" mode="aspectFill" />
          <text class="titleText">砍价进行中</text>
          <image class="titleLine" :src="getImagePath('rightLine.png')" mode="aspectFill" />
        </view>
        <view class="card" v-for="item in progressList" :key="item.id" @click="goCutDetail(item)">
          <view class="thumb">
            <image class="thumb_img" :src="getImagePath('bargain_bg.png')" mode="aspectFill" />

            <view class="thumb_left">
              <view v-if="item.coupon && item.coupon.scope_type == 1">通用</view>
              <view v-else-if="item.coupon && item.coupon.scope_type == 2">
                {{ getOrgTabLabel(item.coupon.org_table) }}
              </view>
            </view>
            <view class="thumb_right">
              <view class="thumb_price">￥<text class="thumb_num">{{
                item.coupon ? parseInt(item.coupon.amount) : 0
                  }}</text>
              </view>
              <text class="thumb_value" v-if="item.coupon && item.coupon.min_amount != 0">满￥{{ item.coupon ?
                parseInt(item.coupon.min_amount) : 0 }}可用</text>
              <text class="thumb_value" v-else>无门槛</text>
            </view>
          </view>
          <view class="info">
            <view class="title">{{ item.coupon ? item.coupon.name : '' }}</view>

            <view class="Countdown-row">
              <text class="Countdown">{{
                (itemCountdowns[item.id] && itemCountdowns[item.id].days) || 0
              }}</text>
              天
              <text class="Countdown">{{
                (itemCountdowns[item.id] && itemCountdowns[item.id].hours) || 0
              }}</text>
              小时
              <text class="Countdown">{{
                (itemCountdowns[item.id] && itemCountdowns[item.id].minutes) ||
                0
              }}</text>
              分
              <text class="Countdown">{{
                (itemCountdowns[item.id] && itemCountdowns[item.id].seconds) ||
                0
              }}</text>
              秒 结束
            </view>
            <view class="progressLine">
              <view class="progressBar" :style="{ width: calculateProgress(item) + '%'}">
                <text class="progressText" :style="{  color: calculateProgress(item) > 15 ? '#fff' : '#e02e24', transform: calculateProgress(item) > 15 ? 'translate(-50%,-50%)' : 'translate(100%,-50%)'}">{{ calculateProgress(item) }}%</text>
              </view>
            </view>
            <view class="newPrice">
              <text class="originPrice" v-if="item.coupon && item.coupon.price">￥{{ fmt(item.coupon.price) }}</text>
              <text class="nowPrice">已砍至￥{{ item.remaining_price }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="gapLine" v-if="progressList.length > 0"></view>

      <!-- 未砍价列表 -->
      <view class="list">
        <view class="listTitle" v-if="progressList.length > 0">
          <image class="titleLine" :src="getImagePath('leftLine.png')" mode="aspectFill" />
          <text class="titleText">更多砍价商品</text>
          <image class="titleLine" :src="getImagePath('rightLine.png')" mode="aspectFill" />
        </view>
        <view class="card" v-for="item in list" :key="item.id">
          <view class="thumb">
            <image class="thumb_img" :src="getImagePath('bargain_bg.png')" mode="aspectFill" />

            <view class="thumb_left">
              <view v-if="item.scope_type == 1">通用</view>
              <view v-else-if="item.scope_type == 2">
                {{ getOrgTabLabel(item.org_table) }}
              </view>
            </view>
            <view class="thumb_right">
              <view class="thumb_price">￥<text class="thumb_num">{{
                parseInt(item.amount)
                  }}</text></view>
              <text class="thumb_value" v-if="item.min_amount != 0">满￥{{ parseInt(item.min_amount) }}可用</text>
              <text class="thumb_value" v-else>无门槛</text>
            </view>
          </view>
          <view class="info">
            <view class="title">{{ item.name }}</view>

            <view class="mini-row">
              <text class="mini-tag">最低可砍至￥0元</text>
            </view>

            <view class="price-row">
              <text class="price-origin" v-if="item.price">原价:￥{{ item.price }}</text>
            </view>

            <view class="bottom-row">
              <view class="stat">
                <image class="stat-icon" :src="getImagePath('bargain_icon.png')" mode="aspectFill">
                </image>
                <text class="stat-text">{{ item.invite_count }}人正在砍</text>
                <image class="stat-bargainIcon" :src="getImagePath('price_bg.png')" mode="aspectFill"
                  @tap.stop="bargainDialogShow(item.id)">
                </image>
              </view>
            </view>
          </view>
        </view>
        <view class="load-more">
          <view v-if="loading" class="loading-text">加载中...</view>
          <view v-else-if="!hasMore" class="no-more-text">没有更多数据了</view>
        </view>
      </view>
    </view>

    <!-- 开启提醒弹框 -->
    <view v-if="showRemindModal" class="mask" @tap="cancelEnable">
      <view class="modal" @tap.stop>
        <view class="modal-title">开启砍价提醒</view>
        <view class="modal-desc">我们将在砍价进度、券到期等关键节点提醒您，不错过任何优惠。</view>
        <view class="modal-actions">
          <button class="btn cancel" @tap="cancelEnable">暂不</button>
          <button class="btn confirm" @tap="confirmEnable">立即开启</button>
        </view>
      </view>
    </view>
    <!-- 确认砍价弹窗 -->
    <view class="mask" v-if="showBargain">
      <view class="outBox">
        <view class="bargainModal">
          <image class="bargainBg" :src="getImagePath('bargainBg.png')" mode="aspectFit"></image>
          <view class="content">
            <view class="label">
              <text class="num numRed">1</text>
              <text class="bargainText">选择商品</text>
              <image class="finishIcon" :src="getImagePath('redNick.png')" mode="aspectFill"></image>
            </view>
            <text class="dottedLine dottedLineRed"></text>
            <view class="label">
              <text class="num">2</text>
              <text class="bargainText">邀请好友帮砍</text>
              <image class="finishIcon" :src="getImagePath('greyNick.png')" mode="aspectFill"></image>
            </view>
            <text class="dottedLine"></text>
            <view class="label">
              <text class="num">3</text>
              <text class="bargainText">用券购买</text>
              <image class="finishIcon" :src="getImagePath('greyNick.png')" mode="aspectFill"></image>
            </view>
          </view>
          <view class="comfirmBtn" @click="goCutDetail('no')">
            确认选择此商品
          </view>
        </view>
        <view class="btnBox">
          <image class="bargainClose" :src="getImagePath('bargainClose.png')" mode="aspectFill"
            @click="showBargain = false"></image>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import BargainHeader from "./components/BargainHeader.vue";
import { getImagePath } from "@/utils/imageHelper.js";
import { getAvailableListApi, getProgressListApi } from "./api/bargain.js";
import { getOrgTabStatus } from "@/api/index.js";
export default {
  data() {
    return {
      navTitle: "助力砍价狂欢",
      headerSubtitle: "选择商品—邀请好友帮砍—用券购买",
      headerBg: "banner_bg.png",
      height: 520,
      remindEnabled: false,
      showRemindModal: false,
      subscribeTplIds: [],
      list: [], // 未砍价列表
      page: 1,
      limit: 10,
      hasMore: true,
      loading: false,
      progressList: [], // 砍价中列表
      showBargain: false, // 砍价弹出框显示/隐藏
      bargainIngId: 0, // 砍价中商品id
      couponEndTime: "2025-11-24 14:40:00", // 砍价券结束时间
      countdownDays: 0,
      countdownHours: 0,
      countdownMinutes: 0,
      countdownSeconds: 0,
      countdownTimer: null,
      itemCountdowns: {}, // 存储每个项目的倒计时数据
      orgTabStatus: [],// 订单标识数据
    };
  },
  components: {
    BargainHeader,
  },
  computed: {},
  created() {
    this.getNoBargain();
    this.getProgressList();
    this.loadOrgTabStatus()
  },
  methods: {
    getImagePath,
    // 获取订单标识
    async loadOrgTabStatus() {
      try {
        const response = await getOrgTabStatus({})
        if (response.code === 200) {
          this.orgTabStatus = response.data || []
        } else {
          ElMessage.error('获取订单标识失败')
        }
      } catch (error) {
        console.error('请求订单标识错误:', error)
        // 不显示错误提示，避免影响页面正常显示
      }
    },
    getOrgTabLabel(orgTable) {
      const match = this.orgTabStatus.find(item => item.key == orgTable);
      return match ? match.value : '';
    },
    calculateFinalPrice(item) {
      if (!item || !item.coupon) {
        return "0";
      }
      const amount = Number(item.coupon?.price || 0);
      const discountAmount = Number(item.discount_amount || 0);
      const finalPrice = amount - discountAmount;
      return finalPrice < 0 ? "0" : finalPrice;
    },
    //   // 获取未砍价列表
    getNoBargain(isLoadMore = false) {
      // 如果是加载更多且没有更多数据或正在加载，则直接返回
      if (isLoadMore && (!this.hasMore || this.loading)) return;

      this.loading = true;

      getAvailableListApi({
        page: isLoadMore ? this.page : 1,
        limit: this.limit,
      })
        .then((res) => {
          if (res && res.code == 200) {
            if (isLoadMore) {
              // 加载更多：追加数据
              this.list = [...this.list, ...(res.data.list || [])];

              this.page++;
            } else {
              // 首次加载：替换数据
              this.list = res.data.list || [];

              this.page = 2;
            }

            // 判断是否还有更多数据
            this.hasMore = res.data.list && res.data.list.length === this.limit;
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    //   // 获取砍价中列表
    getProgressList() {
      getProgressListApi().then((res) => {
        if (res && res.code == 200) {
          // 清除之前的定时器
          this.clearAllItemTimers();

          this.progressList = res.data || [];
          // 为每个项目启动独立倒计时
          this.progressList.forEach((item) => {
            this.startItemCountdown(item);
          });
        }
      });
    },
    calculateProgress(item) {
      if (!item || !item.coupon || !item.coupon.price || item.discount_amount == null)
        return 0;

      // 计算砍价进度百分比
      const progress = (item.discount_amount / item.coupon.price) * 100;
      const num = parseFloat(progress);

      // 检查是否为有效数字
      if (isNaN(num)) return 0;

      // 如果进度大于100，返回100；否则返回实际数字
      return num > 100
        ? "100"
        : Number.isInteger(num)
          ? num.toString()
          : num.toFixed(1);
    },
    //   // 砍价弹窗显示
    bargainDialogShow(id) {
      console.log(id);
      this.showBargain = true;
      this.bargainIngId = id;
    },
    toggleRemind(e) {
      const val = !!(e && e.detail && e.detail.value);
      if (val) {
        this.remindEnabled = true;
        this.showRemindModal = true;
      } else {
        // 关闭前二次确认
        uni.showModal({
          title: "关闭提醒？",
          content: "关闭后将不再推送砍价进度与到期提醒。",
          cancelText: "再想想",
          confirmText: "关闭",
          success: (res) => {
            if (res.confirm) {
              this.remindEnabled = false;
              try {
                uni.setStorageSync("bargain_remind", false);
              } catch (e) { }
              uni.showToast({
                title: "已关闭提醒",
                icon: "none",
              });
            } else {
              this.remindEnabled = true;
            }
          },
        });
      }
    },
    fmt(v) {
      if (!v) return v || 0;
      const n = Number(v);
      return Number.isNaN(n) ? v || 0 : n.toFixed(1);
    },
    goCutDetail(item) {
      //   const id = item === "no" ? this.bargainIngId : item;
      let id = 0
      console.log(item);
      if (item === "no") {
        id = this.bargainIngId
        console.log(111, id);
      } else {
        if (item.can_receive == 2) {
          uni.showToast({
            title: "当前优惠券已领至上限",
            icon: "none",
          })
        } else {
          id = item.coupon && item.coupon.id ? item.coupon.id : 0
        }
      }
      uni.navigateTo({
        url: `/marketing/bargain/bargainProgress?id=${id}`,
      });
      this.showBargain = false;
    },
    //   // 为单个项目启动倒计时
    startItemCountdown(item) {
      // 确保项目有结束时间
      if (!item || !item.coupon || !item.coupon.receive_end_time) {
        console.warn('项目缺少倒计时所需的数据', item);
        return;
      }

      // 清除该项目可能已存在的定时器
      if (this.itemCountdowns[item.id]?.timer) {
        clearInterval(this.itemCountdowns[item.id].timer);
      }

      // 初始化该项目的倒计时数据
      this.$set(this.itemCountdowns, item.id, {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        timer: null,
      });

      // 立即更新一次倒计时
      this.updateItemCountdown(item);

      // 启动定时器，每秒更新一次
      const timer = setInterval(() => {
        // 检查项目是否仍然存在于列表中
        const exists = this.progressList.some(progressItem => progressItem.id === item.id);
        if (!exists) {
          // 如果项目已不存在，清除定时器
          if (this.itemCountdowns[item.id]?.timer) {
            clearInterval(this.itemCountdowns[item.id].timer);
            this.$delete(this.itemCountdowns, item.id);
          }
          return;
        }

        this.updateItemCountdown(item);
      }, 1000);

      // 保存定时器引用
      this.$set(this.itemCountdowns[item.id], 'timer', timer);
    },

    //   // 更新单个项目的倒计时
    updateItemCountdown(item) {
      // 确保项目和其 coupon 存在且有结束时间
      if (!item || !item.coupon || !item.coupon.receive_end_time) {
        console.warn('无效的倒计时数据', item);
        return;
      }

      const endTimeStr = item.coupon.receive_end_time;

      // 将 yyyy-MM-dd HH:mm:ss 格式转换为 iOS 兼容格式
      let compatibleEndTime = endTimeStr;
      if (endTimeStr && endTimeStr.includes("-") && endTimeStr.includes(" ")) {
        compatibleEndTime = endTimeStr.replace(" ", "T");
      }

      const endTime = new Date(compatibleEndTime).getTime();
      const now = new Date().getTime();
      const distance = endTime - now;

      if (distance <= 0) {
        // 倒计时结束
        this.$set(this.itemCountdowns, item.id, {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          timer: this.itemCountdowns[item.id]?.timer,
        });
        return;
      }

      // 计算剩余时间
      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      // 使用 $set 确保响应式更新
      this.$set(this.itemCountdowns, item.id, {
        days,
        hours,
        minutes,
        seconds,
        timer: this.itemCountdowns[item.id]?.timer,
      });
    },

    //   // 清除所有项目倒计时定时器
    clearAllItemTimers() {
      Object.values(this.itemCountdowns).forEach((countdown) => {
        if (countdown.timer) {
          clearInterval(countdown.timer);
        }
      });
      this.itemCountdowns = {};
    },
    //   cancelEnable() {
    //     this.showRemindModal = false;
    //     this.remindEnabled = false;
    //   },
    //   confirmEnable() {
    //     // 小程序订阅消息
    //     const finish = (ok) => {
    //       this.showRemindModal = false;
    //       this.remindEnabled = !!ok;
    //       try {
    //         uni.setStorageSync("bargain_remind", !!ok);
    //       } catch (e) { }
    //       uni.showToast({
    //         title: ok ? "已开启提醒" : "未开启提醒",
    //         icon: "none",
    //       });
    //     };
    //     // #ifdef MP-WEIXIN
    //     const ids =
    //       this.subscribeTplIds && this.subscribeTplIds.length
    //         ? this.subscribeTplIds
    //         : [];
    //     if (!ids.length) {
    //       finish(true);
    //       return;
    //     }
    //     uni.requestSubscribeMessage({
    //       tmplIds: ids,
    //       success: () => finish(true),
    //       fail: () => finish(false),
    //     });
    //     // #endif
    //     // #ifndef MP-WEIXIN
    //     finish(true);
    //     // #endif
    //   },
    onReachBottom() {
      if (this.hasMore && !this.loading) {
        this.getNoBargain(true);
      }
    },
    onPullDownRefresh() {
      // 下拉刷新
      this.page = 1;
      this.getNoBargain();
      uni.stopPullDownRefresh();
    },
    goBack() {
      uni.navigateBack({
        delta: 1
      })
    },
  },
  beforeDestroy() {
    this.clearAllItemTimers();
  },
};
</script>

<style scoped>
.bargain-page {
  min-height: 100vh;
  background: #fff;
}

.allContent {
  border-radius: 20rpx 20rpx 0 0;
  position: relative;
  top: -80rpx;
}

.list {
  padding: 30rpx 30rpx 0 30rpx;
  background: #fff;
  top: 520rpx;
  left: 0;
  border-radius: 20rpx 20rpx 0 0;
}

.gapLine {
  height: 20rpx;
  background-color: #f7f7f7;
}

.card {
  display: flex;
  border-radius: 16rpx;
  background: #fff;
  margin-bottom: 30rpx;
}

.thumb {
  width: 230rpx;
  height: 220rpx;
  border-radius: 12rpx;
  background: #f2f2f2;
  color: #e61c2c;
  flex-shrink: 0;
  position: relative;
}

.thumb_img {
  width: 230rpx;
  height: 220rpx;
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  margin: auto;
}

.listTitle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  margin-bottom: 30rpx;
}

.titleText {
  color: #e61c2c;
  font-size: 32rpx;
  font-weight: bold;
}

.titleLine {
  width: 88rpx;
  height: 6rpx;
}

.thumb_left {
  position: absolute;
  left: 35rpx;
  top: 53rpx;
  width: 27rpx;
  height: 116rpx;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.thumb_right {
  position: absolute;
  right: 30rpx;
  top: 62rpx;
  width: 120rpx;
  text-align: center;
}

.thumb_price {
  font-size: 28rpx;
}

.thumb_num {
  font-size: 48rpx;
  font-weight: bolder;
  vertical-align: sub;
}

.thumb_value {
  font-size: 19rpx;
  font-weight: 500;
}

.info {
  flex: 1;
  margin-left: 16rpx;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.title {
  height: 36rpx;
  opacity: 1;
  color: #212121;
  font-size: 30rpx;
  font-weight: bold;
  font-family: "苹方";
  line-height: 36rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex-shrink: 0;
}

.two-line {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}

.mini-row {
  margin-top: 10rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.Countdown-row {
  margin-top: 10rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 26rpx;
}

.Countdown {
  font-size: 24rpx;
  background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
  border-radius: 6rpx;
  display: inline-block;
  color: #fff;
  height: 44rpx;
  width: 44rpx;
  text-align: center;
  line-height: 44rpx;
}

.progressLine {
  margin: 32rpx 0 24rpx;
  height: 20rpx;
  background-color: #fff0f1;
  border-radius: 15rpx;
  overflow: hidden;
}

.progressBar {
  height: 100%;
  background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
  border-radius: 15rpx;
  width: 60%;
  position: relative;
}

.progressText {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #fff;
  font-size: 18rpx;
  font-weight: bold;
  z-index: 2;
  text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.3);
}

.mini-tag {
  color: #e02e24;
  font-size: 28rpx;
  padding: 4rpx 0;
  border-radius: 6rpx;
}

.price-row {
  margin-top: 10rpx;
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.price-low {
  color: #e02e24;
  font-size: 32rpx;
  font-weight: 700;
}

.price-origin {
  color: #9aa0a6;
  font-size: 22rpx;
  text-decoration: line-through;
}

.newPrice {
  margin-top: 10rpx;
  gap: 12rpx;
  font-size: 28rpx;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.originPrice {
  color: #9aa0a6;
}

.nowPrice {
  color: #e61c2c;
}

.bottom-row {
  margin-top: 14rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 32rpx;
}

.stat {
  display: flex;
  align-items: center;
  background-color: #ffe6e8;
  width: 100%;
  height: 60rpx;
  line-height: 60rpx;
  border-radius: 10rpx;
}

.stat-icon {
  width: 26rpx;
  height: 24rpx;
  margin: 18rpx;
}

.stat-text {
  color: #e61c2c;
  font-size: 24rpx;
}

.stat-bargainIcon {
  width: 134rpx;
  height: 60rpx;
  margin-left: auto;
}

.chev {
  margin-left: 6rpx;
  font-size: 30rpx;
}

.mask {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal {
  width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 32rpx 28rpx;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #111;
}

.modal-desc {
  margin-top: 16rpx;
  font-size: 26rpx;
  color: #666;
  line-height: 1.6;
}

.modal-actions {
  margin-top: 28rpx;
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
}

.btn {
  min-width: 160rpx;
  height: 68rpx;
  line-height: 68rpx;
  border-radius: 999rpx;
  font-size: 28rpx;
}

.btn::after {
  border: none;
}

.btn.cancel {
  background: #f2f3f5;
  color: #333;
}

.btn.confirm {
  background: #e02e24;
  color: #fff;
}

.bargainModal {
  width: 620rpx;
  height: 632rpx;
  border-radius: 42rpx;
  opacity: 1;
  border: 2rpx solid #ffffff;
  background: linear-gradient(0deg, #ffffff 0%, #e82e3d 100%);
  position: relative;
}

.bargainBg,
.content {
  width: 548rpx;
  height: 384rpx;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  z-index: 0;
  top: 48rpx;
}

.content {
  box-sizing: border-box;
  padding: 27rpx 48rpx;
}

.label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 86rpx;
}

.num {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  color: #999999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  background-color: #e3e3e3;
  margin-right: 20rpx;
}

.numRed {
  background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
  color: #fff;
}

.bargainText {
  flex: 1;
  color: #999999;
  font-size: 30rpx;
  font-weight: 粗体;
  line-height: 30rpx;
  margin-left: 0 20rpx;
}

.finishIcon {
  width: 40rpx;
  height: 40rpx;
  flex-shrink: 0;
}

.dottedLine {
  border-bottom: 2rpx dashed #999999;
  width: 85rpx;
  transform: rotatez(270deg);
  display: inline-block;
  height: 13rpx;
  position: relative;
  left: -31rpx;
  top: -5rpx;
}

.dottedLineRed {
  border-bottom: 2rpx dashed #e61c2c;
}

.comfirmBtn {
  width: 548rpx;
  height: 90rpx;
  line-height: 90rpx;
  color: #fff;
  border-radius: 104rpx;
  opacity: 1;
  background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
  font-size: 30rpx;
  font-weight: bold;
  text-align: center;
  position: absolute;
  bottom: 58rpx;
  left: 36rpx;
}

.btnBox {
  height: 84rpx;
  text-align: center;
}

.bargainClose {
  width: 84rpx;
  height: 84rpx;
  margin-top: 80rpx;
}

.load-more {
  text-align: center;
  padding: 20rpx 0;
  color: #999;
}

.loading-text,
.no-more-text {
  font-size: 28rpx;
  padding: 20rpx 0;
}
</style>