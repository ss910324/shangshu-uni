<template>
  <view v-if="visible" class="overlay" @tap.self="handleClose">
    <view class="dialog">
      <view class="decor">
        <view class="rp rp-left"></view>
        <view class="rp rp-right"></view>
        <view class="coin">
          <view class="coin-inner">￥</view>
        </view>
      </view>
      <view class="content">
        <view class="title">恭喜你成功帮TA砍价</view>
        <view class="amount"><text class="num">{{ displayAmount }}</text><text>元</text></view>
        <slot name="desc"></slot>
        <button class="cta" @tap="handleConfirm">{{ buttonText }}</button>
      </view>
      <view class="close-area" @tap="handleClose">
        <view class="close-circle">
          <text class="close-x">✕</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'BargainHelpSuccessModal',
  props: {
    visible: { type: Boolean, default: false },
    amount: { type: [Number, String], default: 0 },
    buttonText: { type: String, default: '我也要砍价拿' },
    zIndex: { type: Number, default: 1000 }
  },
  computed: {
    displayAmount() {
      const n = Number(this.amount)
      if (Number.isNaN(n)) return this.amount
      return n.toFixed(2)
    }
  },
  methods: {
    handleClose() { this.$emit('close') },
    handleConfirm() { this.$emit('confirm') }
  }
}
</script>

<style scoped>
.overlay{ position:fixed; left:0; top:0; right:0; bottom:0; background:rgba(0,0,0,.55); display:flex; align-items:center; justify-content:center; z-index:1000; }
.dialog{ width:600rpx; border-radius:20rpx; overflow:visible; }
.decor{ position:relative; height:180rpx; background:linear-gradient(180deg,#ff8a7a 0%, #ff5a4a 100%); border-top-left-radius:20rpx; border-top-right-radius:20rpx; display:flex; align-items:center; justify-content:center; }
.rp{ position:absolute; width:180rpx; height:120rpx; background:linear-gradient(180deg,#ffb29f,#ff7b6b); border-radius:12rpx; opacity:.9; filter:blur(0.5px); }
.rp-left{ left:-20rpx; top:10rpx; transform:rotate(-12deg); }
.rp-right{ right:-20rpx; top:10rpx; transform:rotate(12deg); }
.coin{ width:140rpx; height:140rpx; border-radius:50%; background:radial-gradient(circle at 35% 35%, #ffd979, #ffb93f); display:flex; align-items:center; justify-content:center; box-shadow:0 10rpx 20rpx rgba(0,0,0,.18); border:8rpx solid rgba(255,255,255,.5); }
.coin-inner{ font-size:60rpx; color:#fff; text-shadow:0 4rpx 8rpx rgba(0,0,0,.25); font-weight:700; }
.content{ background:#fff; padding:30rpx 32rpx 26rpx; border-bottom-left-radius:20rpx; border-bottom-right-radius:20rpx; text-align:center; }
.title{ margin-top:20rpx; font-size:28rpx; color:#333; }
.amount{ margin:18rpx 0 26rpx; color:#ff3b2f; font-weight:700; font-size:40rpx; }
.amount .num{ font-size:48rpx; margin-right:8rpx; }
.cta{ margin-top:6rpx; height:80rpx; line-height:80rpx; background:linear-gradient(90deg,#ff5a4a,#ff2d1a); color:#fff; border-radius:999rpx; font-size:28rpx; font-weight:600; }
.cta::after{ border:none; }
.close-area{ display:flex; justify-content:center; }
.close-circle{ width:84rpx; height:84rpx; margin-top:24rpx; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; box-shadow:0 6rpx 20rpx rgba(0,0,0,.18); }
.close-x{ color:#888; font-size:32rpx; }
</style>
