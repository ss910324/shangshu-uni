<template>
	<view class="back-container" :style="{top: statusBarHeight + 'px'}">
		<uni-icons type="left" size="24" color="#fff" @click="goBack"></uni-icons>
	</view>
</template>

<script>
	import { getStatusBarHeight, getNavbarHeight } from '../common/setting.js'
	
	export default {
		name: 'Back',
		data() {
			return {
				statusBarHeight: 0,
				navBarHeight: 0
			}
		},
		created() {
			this.getSystemInfo()
		},
		methods: {
			async getSystemInfo() {
				this.statusBarHeight = await getStatusBarHeight();
				// 导航栏固定高度
				this.navBarHeight = getNavbarHeight();
			},
			goBack() {
				uni.navigateBack();
			}
		}
	}
</script>

<style lang="scss" scoped>
	.back-container{
		position: fixed;
		left: 10px;
		width: 40px;
		height: 40px;
		line-height: 40px;
		z-index: 2;
	}
</style>