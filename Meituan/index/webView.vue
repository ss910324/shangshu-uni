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
		onLoad(option) {
			console.log(decodeURIComponent(decodeURIComponent(option.redirectUrl)));
			if(option.redirectUrl){
				let url = decodeURIComponent(option.redirectUrl)
				console.log(url,'--------------')
				this.redirectUrl = JSON.parse(url)
			}else if(option.redirectURL){
				let url = decodeURIComponent(decodeURIComponent(option.redirectURL))
				this.redirectUrl = url
			}
			
		},
		//分享
		onShareAppMessage() {
			return {
				path: '/Meituan/index/webView?redirectUrl=' + encodeURIComponent(JSON.stringify(
								this.redirectUrl))
			}
		},
		onShow() {
			
		},
		methods: {
			
		}
	}
</script>

<style>

</style>
