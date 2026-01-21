<template>
  <view>

    <view v-if="errorCode == 999">
      <!-- 顶部横幅（组件化） -->
      <BargainHeader :height="height" :navTitle="headerTitle" :subtitle="headerSubtitle" :bgImage="headerBg"
        @back="goBack('index')">
      </BargainHeader>
      <view class="noData">
        <view class="errImg">
          <image src="https://plat.gdshangshu.net/storage/uploads/2025/12/F9pyffDEE0BJTZUqQesx8KBtxJW9GvLdVXsdqBbL.png" style="width: 400rpx;height: 400rpx;margin: 0 auto;margin-top: 100rpx;" mode="aspectFill">
          </image>
        </view>
        <view class="errText" style="margin-top: -50rpx;color: #999;">{{ errorMsg }}</view>
      </view>
    </view>
    <view class="progressCard" v-else>
      <!-- 顶部横幅（组件化） -->
      <BargainHeader :height="height" :navTitle="headerTitle" :subtitle="headerSubtitle" :bgImage="headerBg"
        @back="goBack">
      </BargainHeader>

      <view class="cardTop">
        <view class="avatar">
          <image class="photo" :src="userInfo.avatar_url" mode="aspectFill"></image>
        </view>
        <view class="userName">
          {{ userInfo.nickname }}
        </view>
        <view class="userSlogan"> 我正在抢这个宝贝，请助我一臂之力~ </view>
        <view class="card">
          <view class="thumb">
            <image class="bargainIcon" :src="getImagePath('bargain.png')" mode="aspectFill"></image>
            <image class="thumb_img" :src="getImagePath('bargain_bg.png')" mode="aspectFill" />
            <view class="thumb_left">
              <view v-if="couponDetail.scope_type == 1">通用</view>
              <view v-else-if="couponDetail.scope_type == 2">
                {{ getOrgTabLabel(couponDetail.org_table) }}
              </view>
            </view>
            <view class="thumb_right">
              <view class="thumb_price">￥<text class="thumb_num">{{
                parseInt(couponDetail.amount)
              }}</text>
              </view>
              <text class="thumb_value">满{{ parseInt(couponDetail.min_amount) }}可用</text>
            </view>
          </view>
          <view class="info">
            <view class="title">{{ couponDetail.name }}</view>

            <view class="mini-row">
              <text class="mini-tag">最低可砍至￥0</text>
            </view>
            <view class="success" v-if="couponDetail.received_count > 0">
              已砍成功{{ couponDetail.received_count }}次
            </view>
            <view class="price-row" :style="{ marginTop: couponDetail.price > 0 ? '35rpx' : '' }">
              <text class="price-origin">原价:￥{{ couponDetail.price }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="cardMiddle">
        <view class="listTitle">
          <image class="titleLine" :src="getImagePath('leftLine.png')" mode="aspectFill" />
          <text class="titleText">砍价进行中</text>
          <image class="titleLine" :src="getImagePath('rightLine.png')" mode="aspectFill" />
        </view>

        <view class="Countdown-row"
          v-if="countdownDays >= 0 || countdownHours >= 0 || countdownMinutes >= 0 || countdownSeconds >= 0">
          剩余：
          <text class="Countdown">{{ countdownDays }}</text>
          天
          <text class="Countdown">{{ countdownHours }}</text>
          小时
          <text class="Countdown">{{ countdownMinutes }}</text>
          分
          <text class="Countdown">{{ countdownSeconds }}</text>
          秒 结束
        </view>
        <view class="progressLine" v-if="progressPercent > 0">
          <view class="progressBar" :style="{ width: progressPercent + '%' }">
            <text class="progressText">{{ progressPercent }}%</text>
            <view class="progressTooltip">
              已砍至￥{{ couponDetail.invite_progress.remaining_price }}
            </view>
          </view>
        </view>
        <view class="originPrice" v-if="progressPercent > 0">
          {{ couponDetail.price }}元
        </view>
        <!-- 砍价进行中 -->
        <view class="btns">
          <text class="normalBtn yellowBtn" v-if="couponDetail.enable_invite_purchase == 1"
            @tap="onInvitePurchase">直接要了</text>
          <button class="normalBtn redBtn" open-type="share">邀人帮砍</button>
        </view>
        <!-- 砍价成功 -->
        <!-- <text class="bargainSuccess">
				砍价成功，去下单
			</text> -->
      </view>

      <view class="cardBottom">
        <view class="listTitle">
          <image class="titleLine" :src="getImagePath('leftLine.png')" mode="aspectFill" />
          <text class="titleText">砍价记录</text>
          <image class="titleLine" :src="getImagePath('rightLine.png')" mode="aspectFill" />
        </view>

        <view class="list">
          <view class="record" v-for="(item, key) in FriendRecord" :key="key">
            <image :src="item.invited_member.avatar_url" mode="aspectFill"></image>
            <view class="recordInfo">
              <text>{{ item.invited_member.nickname }}</text>
              <text>{{ item.created_at }}</text>
            </view>
            <view class="recordNum">
              砍掉了￥{{ item.discount_amount }}元
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { getImagePath } from "@/utils/imageHelper.js";
import BargainHeader from "./components/BargainHeader.vue";
import { getOrgTabStatus } from "@/api/index.js";
import {
  getCouponInitApi,
  getCouponDetailApi,
  getUserDetailInfoApi,
  getCouponFriendRecordApi,
} from "./api/bargain.js";
import { computed } from "vue";
export default {
  name: "BargainProgress",
  data() {
    return {
      headerTitle: "我的砍价",
      headerBg: "cutDetailHead.png",
      height: 520,
      remindEnabled: false,
      showRemindModal: false,
      subscribeTplIds: [],
      progress: 40, // 当前砍价进度
      currentVal: 158.99, // 已砍至金额
      coupon_id: null, // 砍价券id
      code: '', // 砍价券邀请码（init 接口返回）
      couponDetail: {
        invite_progress: {
          discount_amount: 0,
        },
        price: 0,
      },
      userInfo: {}, // 用户信息
      FriendRecord: [], // 好友砍价列表
      couponEndTime: null, // 砍价券结束时间
      countdownDays: 0,
      countdownHours: 0,
      countdownMinutes: 0,
      countdownSeconds: 0,
      countdownTimer: null,
      orgTabStatus: [],// 订单标识数据
      errorCode: null,
      errorMsg: '',
    };
  },
  components: {
    BargainHeader,
  },
  onLoad(options) {
    this.coupon_id = options.id;
    this.getInitCoupon(this.coupon_id)
    this.getUserDetailInfo();
  },
  computed: {
    progressPercent() {
      if (!this.couponDetail.invite_progress || !this.couponDetail.price) return "0";

      // 计算进度百分比
      const value =
        (this.couponDetail.invite_progress.discount_amount / this.couponDetail.price) * 100;
      const num = parseFloat(value);

      // 检查是否为有效数字
      if (isNaN(num)) return "0";

      // 如果进度大于100，返回100；否则返回实际数字
      return num > 100 ? "100" : Number.isInteger(num) ? num.toString() : num.toFixed(1);
    },
  },
  created() {
    this.loadOrgTabStatus()
  },
  methods: {
    getImagePath,
    // 直接购买（跳转收银台并使用 /api/coupon/invite/purchase 支付）
    onInvitePurchase() {
      if (!(this.couponDetail && Number(this.couponDetail.enable_invite_purchase) === 1)) return
      if (!this.coupon_id) {
        uni.showToast({ title: '参数缺失', icon: 'none' })
        return
      }

      const remaining = this.couponDetail?.invite_progress?.remaining_price
      const payAmount = remaining === undefined || remaining === null || remaining === ''
        ? 0
        : Number(remaining)

      const goodsPrice = Number(this.couponDetail?.price || 0)

      const extraData = {
        coupon_id: this.coupon_id,
        code: this.code || ''
      }

      uni.navigateTo({
        url:
          `/shopEx/components/cashier/cashier?pay_api=${encodeURIComponent('/api/coupon/invite/purchase')}` +
          `&pay_amount=${encodeURIComponent(Number.isFinite(payAmount) ? payAmount : 0)}` +
          `&goods_price=${encodeURIComponent(Number.isFinite(goodsPrice) ? goodsPrice : 0)}` +
          `&extra_data=${encodeURIComponent(JSON.stringify(extraData))}` + `&org_table=coupon_invite_purchase`,
      })
    },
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
    goBack(val) {
      if (val == 'index') {
        uni.switchTab({
          url: '/pages/index/index'
        });
      } else {
        uni.navigateBack({
          delta: 1,
        });
      }
    },
    goHelpPage(item) {
      uni.navigateTo({
        url: `/marketing/bargain/helpBargain?id=${item}`,
      });
    },
    // 砍价初始化
    getInitCoupon(item) {
      getCouponInitApi({
        coupon_id: item
      }).then(res => {
        if (res.code == 200) {
          this.code = res.data.code
          this.getFrienfRecord(this.coupon_id);
          this.getProgress(item, res.data.code)
        }
      }).catch((err) => {
        if (err.code == 999) {
          this.errorCode = err.code
          this.errorMsg = err.message
        } else {
          uni.showToast({
            title: err.message,
            icon: 'none'
          })
        }
      })
    },
    // 获取砍价进度
    getProgress(id, code) {
      getCouponDetailApi({
        id: id,
        code: code
      }).then((res) => {
        if (res.code == 200) {
          this.couponDetail = res.data;
          this.couponEndTime = res.data.receive_end_time;
          this.startCountdown();
        }
      });
    },
    // 获取用户信息
    getUserDetailInfo() {
      getUserDetailInfoApi().then((res) => {
        if (res.code == 200) {
          this.userInfo = res.data;
        }
      });
    },
    // 邀请好友砍价记录
    getFrienfRecord() {
      getCouponFriendRecordApi({
        coupon_id: this.coupon_id,
        code: this.code
      })
        .then((res) => {
          if (res.code == 200) {
            this.FriendRecord = res.data;
          } else {
            uni.showToast({
              title: res.message,
              icon: "none",
            });
            this.FriendRecord = [];
          }
        })
        .catch(() => {
          this.FriendRecord = [];
        });
    },
    // 倒计时
    startCountdown() {
      // 先清理已存在的定时器
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer);
      }

      // 验证时间格式
      if (!this.isValidTimeFormat(this.couponEndTime)) {
        console.error('无效的结束时间格式:', this.couponEndTime);
        return;
      }

      // 立即执行一次倒计时计算
      this.calculateCountdown();

      // 启动定时器，每秒更新一次
      this.countdownTimer = setInterval(() => {
        this.calculateCountdown();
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
    resetCountdown() {
      this.countdownDays = 0;
      this.countdownHours = 0;
      this.countdownMinutes = 0;
      this.countdownSeconds = 0;
    },
    calculateCountdown() {
      if (!this.couponEndTime) {
        console.warn('缺少结束时间');
        this.resetCountdown();
        return;
      }

      // 验证时间格式
      if (!this.isValidTimeFormat(this.couponEndTime)) {
        console.error('无效的结束时间格式:', this.couponEndTime);
        this.resetCountdown();
        return;
      }

      // 将 yyyy-MM-dd HH:mm:ss 格式转换为 iOS 兼容格式
      const compatibleEndTime = this.couponEndTime.replace(' ', 'T');
      const endTime = new Date(compatibleEndTime).getTime();

      // 检查日期是否有效
      if (isNaN(endTime)) {
        console.error('无法解析结束时间:', this.couponEndTime);
        this.resetCountdown();
        return;
      }

      const now = new Date().getTime();
      const distance = endTime - now;

      if (distance <= 0) {
        // 倒计时结束
        this.resetCountdown();
        clearInterval(this.countdownTimer);
        this.countdownTimer = null;
        return;
      }

      // 计算剩余时间
      this.countdownDays = Math.floor(distance / (1000 * 60 * 60 * 24));
      this.countdownHours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      this.countdownMinutes = Math.floor(
        (distance % (1000 * 60 * 60)) / (1000 * 60)
      );
      this.countdownSeconds = Math.floor((distance % (1000 * 60)) / 1000);
    },

    formatNumber(value) {
      if (value === null || value === undefined) return "0";

      const num = parseFloat(value);
      if (isNaN(num)) return "0";

      // 判断是否为整数
      if (Number.isInteger(num)) {
        return num.toString();
      }

      // 有小数则保留最多两位小数，去除末尾0
      return parseFloat(num.toFixed(2)).toString();
    },
    // 砍价时间  10分钟前
    formatExactTimeAgo(timeString) {
      if (!timeString) return "";

      // 兼容不同时间格式
      let compatibleTime = timeString;
      if (timeString.includes("-") && timeString.includes(" ")) {
        compatibleTime = timeString.replace(" ", "T");
      }

      const pastTime = new Date(compatibleTime).getTime();
      const currentTime = new Date().getTime();
      const diffMs = currentTime - pastTime;

      // 转换为秒、分钟、小时、天数
      const diffSeconds = Math.floor(diffMs / 1000);
      const diffMinutes = Math.floor(diffSeconds / 60);
      const diffHours = Math.floor(diffMinutes / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffSeconds < 60) {
        return "刚刚";
      } else if (diffMinutes < 60) {
        return `${diffMinutes}分钟前`;
      } else if (diffHours < 24) {
        return `${diffHours}小时前`;
      } else {
        return `${diffDays}天前`;
      }
    },
    //分享
    // onShareAppMessage() {
    //   return {
    //     path:
    //       "/marketing/bargain/helpBargain?coupon_id=" +
    //       this.coupon_id +
    //       "&invited_member_id=" +
    //       this.userInfo.id,
    //   };
    // },
    onShareAppMessage: function (res) {
      console.log(res);
      //右上角转发菜单
      return {
        title: '帮' + (this.userInfo.nickname || '好友') + '砍一刀',
        path: '/marketing/bargain/helpBargain?coupon_id=' + this.coupon_id + '&invited_member_id=' + this.userInfo.id,
        success: function (res) {
          console.log("分享成功");
        },
        fail: function (res) {
          console.log("分享失败");
        },
      }
    },
  },
  // watch: {
  //   active: { immediate: true, handler() { this.clear(); this.start() } },
  //   helpSuccessAmount(val) {
  //     if (val === null || typeof val === 'undefined') return
  //     this.openHelpSuccess(val)
  //   }
  // },
  beforeDestroy() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  },
};
</script>
<style scoped>
.progressCard {
  padding-bottom: 40rpx;
}

.cardTop {
  width: auto;
  margin: 0 30rpx;
  background: linear-gradient(#ffe0e4 6%, #ffffff 44%);
  border-radius: 16rpx;
  position: relative;
  margin-top: -250rpx;
}

.photo {
  width: 120rpx;
  height: 120rpx;
  opacity: 1;
  border: 4rpx solid #ffffff;
  border-radius: 50%;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  top: -60rpx;
}

.userName {
  font-size: 30rpx;
  font-weight: bold;
  color: #212121;
  text-align: center;
  padding-top: 80rpx;
}

.userSlogan {
  border-radius: 28rpx;
  border: 2rpx solid #ffffff;
  background: #fff0f1;
  color: #e61c2c;
  font-size: 26rpx;
  width: 470rpx;
  height: 56rpx;
  line-height: 56rpx;
  margin: 30rpx auto 36rpx;
  text-align: center;
}

.card {
  display: flex;
  margin-bottom: 30rpx;
  width: auto;
  box-sizing: border-box;
  padding: 20rpx;
  border-bottom-left-radius: 32rpx;
  border-bottom-right-radius: 32rpx;
}

.thumb {
  width: 220rpx;
  height: 220rpx;
  border-radius: 12rpx;
  background: #f2f2f2;
  color: #e61c2c;
  flex-shrink: 0;
  position: relative;
}

.thumb_img {
  width: 220rpx;
  height: 220rpx;
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  margin: auto;
}

.bargainIcon {
  position: absolute;
  left: -20rpx;
  top: 20rpx;
  width: 132rpx;
  height: 44rpx;
  z-index: 1;
}

.thumb_left {
  position: absolute;
  left: 32rpx;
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
  width: 110rpx;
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

.mini-tag {
  color: #e02e24;
  font-size: 28rpx;
  padding: 4rpx 0;
  border-radius: 6rpx;
  margin: 20rpx 46rpx 15rpx 0;
}

.success {
  color: #e02e24;
  font-size: 20rpx;
  width: 140rpx;
  text-align: center;
  border-radius: 10rpx;
  padding: 4rpx 12rpx;
  border: 2rpx solid #e02e24;
}

.mini-row {
  margin-top: 10rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.price-row {
  margin-top: 10rpx;
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.price-origin {
  color: #9aa0a6;
  font-size: 22rpx;
  text-decoration: line-through;
}

.cardMiddle {
  width: auto;
  margin: 0 30rpx;
  border-radius: 16rpx;
  position: relative;
  background-color: #fff;
  padding: 40rpx 20rpx;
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

.Countdown-row {
  margin-top: 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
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
  position: relative;
  margin: 32rpx 0 24rpx;
  height: 36rpx;
  background-color: #fff0f1;
  border-radius: 20rpx;
  box-sizing: border-box;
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
  font-size: 24rpx;
  font-weight: bold;
  z-index: 2;
  text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.3);
}

.progressTooltip {
  position: absolute;
  bottom: -60rpx;
  left: 60%;
  transform: translateX(-50%);
  background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
  color: #fff;
  padding: 0 20rpx;
  height: 40rpx;
  line-height: 40rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  white-space: nowrap;
  z-index: 3;
}

.progressTooltip::after {
  content: "";
  position: absolute;
  top: -10rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 10rpx solid transparent;
  border-right: 10rpx solid transparent;
  border-bottom: 10rpx solid #e62c3b;
}

.progressBar {
  height: 100%;
  background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
  border-radius: 20rpx;
  width: 60%;
}

.originPrice {
  font-size: 28rpx;
  color: #999;
}

.btns {
  display: flex;
  justify-content: space-between;
  margin-top: 40rpx;
}

.normalBtn {
  display: inline-block;
  width: 310rpx;
  height: 90rpx;
  border-radius: 50rpx;
  text-align: center;
  line-height: 90rpx;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: bold;
}

.yellowBtn {
  background: linear-gradient(270deg, #ff8000 0%, #ff962e 99%);
}

.redBtn {
  background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
}

.bargainSuccess {
  display: inline-block;
  width: 650rpx;
  height: 90rpx;
  border-radius: 104rpx;
  text-align: center;
  line-height: 90rpx;
  background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
  font-size: 30rpx;
  font-weight: bold;
  color: #ffffff;
  margin-top: 40rpx;
}

.cardBottom {
  width: auto;
  margin: 20rpx 30rpx 0;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 40rpx 20rpx;
}

.record {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx 0;
}

.record image {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.recordInfo {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.recordInfo text {
  font-size: 28rpx;
  color: #212121;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recordInfo text:last-child {
  color: #999999;
  font-size: 24rpx;
  margin-top: 10rpx;
}

.recordNum {
  width: 200rpx;
  text-align: right;
  font-size: 24rpx;
  color: #e61c2c;
  font-weight: bold;
}

.noData {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  font-size: 28rpx;
}
</style>