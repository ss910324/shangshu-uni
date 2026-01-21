<template>
	<view class="announcement">
		<view class="announcement-item" v-for="value in 10" :key="value">
			<view class="announcement-item-content">
				<text class="fs-30">公告标题公告标题公告标题公告标题公告标题</text>
				<text class="fs-24 color-999">2024-08-24 15:36:21</text>
			</view>
			<view>
				<image :src="baseURL+'/business/image/business/announcementDetail.png'" mode="cover" />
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
	}
}
</script>

<style lang="scss">
@import '../../static/style/common.css';
.announcement {
	padding: 0 30rpx 30rpx;
	background-color: #f7f7f7;
	line-height: 1;

	&-item {
		display: flex;
		justify-content: space-between;
		gap: 54rpx;
		margin-top: 20rpx;
		padding: 28rpx 14rpx;
		background: #fff;
		margin-bottom: 20rpx;
		border-radius: 16rpx;

		&-content {
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			text:first-child {
				line-height: 44rpx;
			}
		}

		image {
			width: 188rpx;
			height: 136rpx;
		}
	}
}
</style>
