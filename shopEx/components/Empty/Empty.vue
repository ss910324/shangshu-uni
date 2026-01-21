<template>
	<view class="empty-container">
		<view>
			<image src="https://lxyp.laiyipiao.com.cn/static/empty.png" mode="aspectFill"></image>
			<view class="name">{{ notice }}</view>
		</view>
	</view>
</template>

<script>
	export default {
		name:"empty",
		props: {
			notice: {
				type: String,
				default: '页面空空如也~~~'
			}
		},
		data() {
			return {
				
			};
		}
	}
</script>

<style lang="scss">
	.empty-container{
		height: 100%;
		padding: 200rpx 0;
		display: flex;
		align-items: center;
		justify-content: center;
		image{
			width: 640rpx;
			height: 480rpx;
		}
		.name{
			padding-top: 10rpx;
			text-align: center;
			font-size: 28rpx;
			color:  #999999;
		}
	}
</style>