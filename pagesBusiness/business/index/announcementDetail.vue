<template>
	<view class="announcement-detail">
		<view class="detail-title">
			<text>公告标题公告标题公告标题公告标题公告标题公告标题公告标题公告标题</text>
			<text>2024-08-24 15:36:21</text>
		</view>
		<view class="detail-content">
			<rich-text :nodes="string"></rich-text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			string: '<div style="line-height: 44rpx;"><p>活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告活动公告推广奖励规则详解月入过万！推广奖励规则详解。</p><img style="width:345px;margin:10px 0" src="../static/image/announcementDetail.png"/><p>月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解。</p></div>'
		};
	}
}
</script>

<style lang="scss" scoped>
.announcement-detail {
	padding: 0 30rpx 30rpx;
	background-color: #f7f7f7;
	line-height: 1;

	.detail-title {
		display: flex;
		flex-direction: column;
		border-bottom: 1rpx solid #f0eded;
		margin-bottom: 18rpx;

		text:first-child {
			padding: 32rpx 0 20rpx;
			font-size: 32rpx;
			font-weight: 700;
            line-height: 44rpx;
		}

		text:last-child {
			padding-bottom: 30rpx;
			font-size: 24rpx;
			color: #999;
		}
	}
}
</style>
