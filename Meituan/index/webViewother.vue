<template>
	<view>
		<!-- <view>获取外部链接：{{redirectUrl}}</view> -->
		<web-view :src='redirectUrl'></web-view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				redirectUrl:''
			}
		},
		onShow() {
			
			let url = uni.getStorageSync('return_url')
			console.log('+++++++++++++++++++++++++++++++++++',uni.getStorageSync('return_url'));
			this.$nextTick(()=>{
				this.redirectUrl = url;
			})
			// this.redirectUrl = url;			
			console.log('-------------------------------------',this.redirectUrl);
		},
		onUnload() {
			uni.removeStorageSync('return_url'); 
		
		},
		methods: {
			
		}
	}
</script>

<style>

</style>
