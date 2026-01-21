<template>
  <view class="header" :style="headerStyle">
    <image class="bg" :src="getImagePath(bgImage)" mode="aspectFill" />
    <view class="nav" :style="{ paddingTop: statusPad + 'px' }">
      <view class="nav-left" v-if="showBack" @tap="$emit('back')">
        <uni-icons type="left" size="20" color="#fff"></uni-icons>
      </view>
      <view class="nav-title">{{ navTitle || '砍价' }}</view>
      <view class="nav-right">
        <slot name="right"></slot>
      </view>
    </view>
  </view>
 </template>

<script>
	import {
		getImagePath
	} from '@/utils/imageHelper.js'
	
export default {
  name: 'BargainHeader',
  props: {
    title: { type: String, default: '助力砍价狂欢' },
    subtitle: { type: String, default: '' },
    bgImage: { type: String, default: '' },
    navTitle: { type: String, default: '' },
    showBack: { type: Boolean, default: true },
    height: { type: [Number, String], default: 520 }
  },
  data(){
    return { statusPad: 20,defaultBg: '' }
  },
  computed: {
    headerStyle(){
      const h = typeof this.height === 'number' ? this.height + 'rpx' : this.height
      // 背景图通过 <image> 承载，避免动态 url 无法被打包
      return `height:${h};`
    },
    // resolvedBg(){
    //   const v = this.bgImage
    //   if (typeof v === 'string' && v) {
    //     if (v.startsWith('/static/') || v.startsWith('http')) return v
    //     // 其他本地相对路径不可靠，使用默认图
    //   }
    //   return defaultBg
    // }
  },
  mounted(){
    try {
      const info = uni.getSystemInfoSync()
      this.statusPad = (info.statusBarHeight || 22)
    } catch(e) {}
  },
  methods: {
	  	getImagePath,
  }
}
 </script>

<style scoped>
.header{ position:relative; overflow:hidden; padding: 0 24rpx 28rpx; }
.bg{ position:absolute; left:0; top:0; width:100%; height:100%; z-index:0; }
.nav{ position: relative; display:flex; align-items:center; justify-content:space-between; z-index:1; }
.nav-left{ width:60rpx; height:60rpx; display:flex; align-items:center; }
.icon-back{ color:#fff; font-size:48rpx; line-height:60rpx; }
.nav-title{ position:absolute; left:50%; transform:translateX(-50%); max-width:60%; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#fff; font-size:36rpx; }
.nav-right{ min-width:1px; }
.hero{ padding: 24rpx 0 8rpx; }
.headline{ color:#fff; font-size:44rpx; font-weight:900; text-shadow:0 2rpx 4rpx rgba(0,0,0,.15); }
.subline{ margin-top:10rpx; color:#ffeae9; font-size:24rpx; }
</style>
