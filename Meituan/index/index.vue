<template>
	<view class="meituan_page">
		<view class="" @click="takEout">美团外卖</view>
		<view class="" @click="groupBuying">美团团购</view>
	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		data() {
			return {
				
			}
		},
		methods: {
			// /three.ApiMeituan/mtWaimai 美团外卖
			takEout(){
				const that = this
				app.get('/api/meituan/mtWaimai',{}, (res)=> {
					if(res.code == 302){
						console.log(res);
						const redirectUrl = res.redirectUrl;
						uni.navigateTo({
							url: '/Meituan/index/webView?redirectUrl='+encodeURIComponent(JSON.stringify(redirectUrl))
						})
					}else{
						uni.showToast({
							title:res.message,
							icon:'none'
						})
					}
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			// /three.ApiMeituan/mtCanyin 美团团购
			groupBuying(){
				const that = this
				app.get('/api/meituan/mtCanyin',{}, (res)=> {
					if(res.code == 302){
						const redirectUrl = res.redirectUrl;
						uni.navigateTo({
							url: '/Meituan/index/webView?redirectUrl='+encodeURIComponent(JSON.stringify(redirectUrl))
						})
					}else{
						uni.showToast({
							title:res.message,
							icon:'none'
						})
					}
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
		}
	}
</script>

<style lang="scss" scoped>
	.meituan_page{
		padding: 30rpx;
		display: flex;
		view{
			margin-right: 60rpx;
			padding: 20rpx 30rpx;
		}
	}
</style>
