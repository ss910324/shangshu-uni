<template>
	<view class="first-gold">
		<view class="first-gold-item" v-for="value in 10" :key="value" @click="goToFirstGoldDetail">
			<text>第一课：月入过万！推广奖励规则详解</text>
			<view>
				<image :src="baseURL+'/business/image/business/firstGold.png'" mode="scaleToFill" />
			</view>
		</view>
	</view>
</template>

<script>
const app = getApp();
import {baseURL} from '../../utils/index.js'
export default {
	data() {
		return {
			baseURL: baseURL,
		};
	},
	methods: {
		goToFirstGoldDetail() {
			uni.navigateTo({
				url: '/pagesBusiness/business/businessSchool/firstGoldDetail'
			});
		}
	}
}
</script>

<style lang="scss" scoped>
.first-gold {
	padding: 0 30rpx 30rpx;
	background-color: #f7f7f7;
	line-height: 1;

	&-item {	
		margin-top: 40rpx;
		color: #212121;
		font-size: 26rpx;
		>view{
			margin-top: 20rpx;
		}
		image{
			height: 240rpx;
			width: 100%;
		}
	}
}
</style>
