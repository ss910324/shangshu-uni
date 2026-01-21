<template>
  <view class="header" style="height: 160rpx;">
    <view class="nav" style="padding-top:100rpx;">
      <view class="nav-left" @tap="$emit('back')">
        <uni-icons type="left" size="20" color="#212121"></uni-icons>
      </view>
      <view class="nav-title">{{ navTitle || '商家中心' }}</view>
      <view class="nav-right">
        <slot name="right"></slot>
      </view>
    </view>
  </view>
 </template>

<script>
	
export default {
  name: 'Header',
  props: {
    navTitle: { type: String, default: '商家中心' }
  },
  data(){
    return { 
     }
  },
  computed: {
  },
  mounted(){
  },
  methods: {
  }
}
 </script>


<style scoped>
.header{ position:relative; overflow:hidden; padding: 0 24rpx 28rpx; }
.bg{ position:absolute; left:0; top:0; width:100%; height:100%; z-index:0; }
.nav{ position: relative; display:flex; align-items:center; justify-content:space-between; z-index:1; }
.nav-left{ width:60rpx; height:60rpx; display:flex; align-items:center; }
.icon-back{ color:#212121; font-size:48rpx; line-height:60rpx; }
.nav-title{ position:absolute; left:50%; transform:translateX(-50%); max-width:60%; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#212121; font-size:36rpx; }
.nav-right{ min-width:1px; }
.hero{ padding: 24rpx 0 8rpx; }
.headline{ color:#fff; font-size:44rpx; font-weight:900; text-shadow:0 2rpx 4rpx rgba(0,0,0,.15); }
.subline{ margin-top:10rpx; color:#ffeae9; font-size:24rpx; }
</style>
