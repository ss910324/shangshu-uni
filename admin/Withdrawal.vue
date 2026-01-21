<template>
  <view class="container" v-if="isLoad">
    <form>
      <view class="mymoney" style="background: #e61c2c">
        <view class="f1">可提现余额</view>
        <view class="f2">
          <text style="font-size: 26rpx">￥</text>
          {{ info.balance ? info.balance : 0 }}
        </view>
        <view class="f3" @click="goDetail">
          <text>提现记录</text>
          <text class="iconfont iconjiantou" style="font-size: 20rpx"></text>
        </view>
      </view>

      <view class="content2">
        <view class="item2">
          <view class="f1">提现金额(元)</view>
        </view>
        <view class="item3">
          <view class="f1">￥</view>
          <view class="f2">
            <input
              class="input"
              type="digit"
              name="money"
              v-model="amount"
              placeholder="请输入提现金额"
              placeholder-style="color:#999;font-size:40rpx"
            />
          </view>
        </view>
        <view class="tips"
          >最低提现{{ info.note.min_amount }}元,提现手续费{{
            info.note.fee_percent
          }}%</view
        >
      </view>

      <button
        class="btn"
        form-type="submit"
        :style="{ background: info.balance > 0 ? '#E61C2C' : '#ccc' }"
        @click="withdraw"
        :disabled="info.balance <= 0"
      >
        立即提现
      </button>
    </form>

    <view class="withdraw_desc">
      <view class="title">说明</view>
      <textarea :value="info.text"></textarea>
    </view>
  </view>
</template>

<script>
import { getWithdrawInfoApi, getWithdrawApi } from "./api/index.js";

export default {
  data() {
    return {
      info: {},
      amount: "",
      isLoad: false,
    };
  },

  created() {
    this.getInfo();
  },

  methods: {
    async getInfo() {
      try {
        const res = await getWithdrawInfoApi();
        if (res.code == 200 && res.data) {
          this.isLoad = true;
          this.info = res.data;
        }
      } catch (error) {
        console.error("获取商户信息失败:", error);
      }
    },

    withdraw() {
      // 二次确认前先校验金额
      const amountNum = parseFloat(String(this.amount).replace(/,/g, ''))
      const minAmount = Number(this.info?.note?.min_amount ?? 0)
      const feePercent = Number(this.info?.note?.fee_percent ?? 0)
      const balance = Number(this.info?.balance ?? 0)

      if (!isFinite(amountNum) || amountNum <= 0) {
        uni.showToast({ title: '请输入有效的提现金额', icon: 'none' })
        return
      }
      if (amountNum < minAmount) {
        uni.showToast({ title: `最低提现 ${minAmount} 元`, icon: 'none' })
        return
      }
      if (amountNum > balance) {
        uni.showToast({ title: '提现金额不能大于可提现余额', icon: 'none' })
        return
      }

      const fee = +(amountNum * (feePercent / 100)).toFixed(2)
      const arrival = +(amountNum - fee).toFixed(2)
      const content = `是否确认提交申请？提现申请提交后将进入审核流程。`

      uni.showModal({
        title: '提现确认',
        content,
        confirmText: '确认提现',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            this.doWithdraw(amountNum)
          }
        }
      })
    },

    async doWithdraw(amountNum) {
      try {
        uni.showLoading({ title: '提交中...', mask: true })
        const res = await getWithdrawApi({ amount: amountNum })
        uni.hideLoading()
        if (res && res.code === 200) {
          uni.showToast({ title: '您已提交成功，请等待审核', icon: 'none' })
          // 返回并刷新上页由上层处理
          setTimeout(() => uni.navigateBack(), 800)
        } else {
          uni.showToast({ title: (res && res.message) || '提现失败', icon: 'none' })
        }
      } catch (error) {
        uni.hideLoading()
        uni.showToast({ title: error.message || '提现失败', icon: 'none' })
      }
    },

    goDetail() {
      uni.navigateTo({
        url: "/admin/detail",
      });
    },
  },
};
</script>

<style scoped lang="scss">
.container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.mymoney {
  width: 94%;
  margin: 20rpx 3%;
  border-radius: 10rpx 56rpx 10rpx 10rpx;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 70rpx 0;
  color: #fff;
}

.mymoney .f1 {
  margin: 0 0 0 60rpx;
  color: rgba(255, 255, 255, 0.8);
  font-size: 24rpx;
}

.mymoney .f2 {
  margin: 20rpx 0 0 60rpx;
  color: #fff;
  font-size: 64rpx;
  font-weight: bold;
}

.mymoney .f3 {
  height: 56rpx;
  padding: 0 10rpx 0 20rpx;
  border-radius: 28rpx 0px 0px 28rpx;
  background: rgba(255, 255, 255, 0.2);
  font-size: 20rpx;
  font-weight: bold;
  color: #fff;
  display: flex;
  align-items: center;
  position: absolute;
  top: 94rpx;
  right: 0;
}

.content2 {
  width: 94%;
  margin: 10rpx 3%;
  border-radius: 10rpx;
  display: flex;
  flex-direction: column;
  background: #fff;
  padding: 20rpx 0;
}

.content2 .item2 {
  display: flex;
  width: 100%;
  padding: 0 30rpx;
  padding-top: 10rpx;
}

.content2 .item2 .f1 {
  height: 80rpx;
  line-height: 80rpx;
  color: #999999;
  font-size: 28rpx;
}

.content2 .item3 {
  display: flex;
  width: 100%;
  padding: 0 30rpx;
  padding-bottom: 20rpx;
}

.content2 .item3 .f1 {
  height: 100rpx;
  line-height: 100rpx;
  font-size: 60rpx;
  color: #333333;
  font-weight: bold;
  margin-right: 20rpx;
}

.content2 .item3 .f2 {
  display: flex;
  align-items: center;
  font-size: 60rpx;
  color: #333333;
  font-weight: bold;
  flex: 1;
}

.content2 .item3 .f2 .input {
  font-size: 60rpx;
  height: 100rpx;
  line-height: 100rpx;
  width: 100%;
}

.tips {
  border-top: 1px solid #999;
  padding-top: 20rpx;
  color: #999;
  font-size: 24rpx;
  width: auto;
  margin: 0 30rpx;
}

.btn {
  height: 100rpx;
  line-height: 100rpx;
  width: 90%;
  margin: 30rpx auto;
  border-radius: 50rpx;
  color: #fff;
  font-size: 30rpx;
  font-weight: bold;
  border: none;
}

.withdraw_desc {
  padding: 30rpx;
  margin: 20rpx 3%;
  border-radius: 10rpx;
}

.withdraw_desc .title {
  font-size: 30rpx;
  color: #5e5e5e;
  font-weight: bold;
  padding: 10rpx 0;
}

.withdraw_desc textarea {
  width: 100%;
  line-height: 46rpx;
  font-size: 24rpx;
  color: #222222;
  border: none;
  resize: none;
  background: transparent;
}
.btn {
  height: 100rpx;
  line-height: 100rpx;
  width: 90%;
  margin: 30rpx auto;
  border-radius: 50rpx;
  color: #fff;
  font-size: 30rpx;
  font-weight: bold;
  border: none;
}

.btn:disabled {
  background: #ccc !important;
  color: #999;
}
</style>