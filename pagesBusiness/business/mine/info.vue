<template>
	<view class="info">
		<!-- 头像 -->
		<view class="info-avatar">
			<text>头像</text>
			<view>
				<image :src="avatar_url" mode="scaleToFill" />
				<uni-icons type="right" color="#999" size="18" />
			</view>
		</view>
		<!-- 姓名 -->
		<view class="info-name">
			<text>名称</text>
			<text class="info-name-text">{{nickName}}</text>
		</view>
		<!-- 手机号 -->
		<view class="info-name">
			<text>手机号</text>
			<text>{{phone}}</text>
		</view>
	</view>
</template>

<script>
import {baseURL} from '../../utils/index.js'
import { getMyInfo } from '../../utils/postCommonData.js'
const app = getApp();
export default {
	data() {
		return {
			baseURL: baseURL,
			nickName: '',
			avatar_url: '',
			phone: '',
		};
	},
	onLoad() {
		this.initData()
	},
	methods: {
		initData() {
			getMyInfo().then(data=>{
				if(data) {
					this.nickName = data.member.nickname || ''
					this.avatar_url = data.member.avatar_url || ''
					this.phone = data.member.phone || ''
				}
			})
		}
	}
}
</script>

<style lang="scss" scoped>
@import '../../static/style/common.css';

.info {
	padding: 20rpx 30rpx;
	background: #f7f7f7;

	text {
		color: #999;
	}

	.info-avatar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: #fff;
		border-radius: 16rpx;
		padding: 20rpx 0 20rpx 20rpx;

		>view {
			display: flex;
			align-items: center;
			gap: 8rpx;
		}

		image {
			width: 120rpx;
			height: 120rpx;
			border-radius: 50%;
		}
	}

	&-name {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: #fff;
		border-radius: 16rpx;
		padding: 34rpx 20rpx;
		margin-top: 20rpx;
		.info-name-text{
			color: #212121;
		}
	}
}
</style>
