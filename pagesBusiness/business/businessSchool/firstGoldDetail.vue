<template>
	<view class="first-gold-detail">
		<view class="detail-title">
			<text>第一课：月入过万！推广奖励规则详解</text>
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
			string: '<div><p>月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解。</p><img style="width:345px;margin:10px 0" src="../static/image/firstGold.png"/><p>月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解月入过万！推广奖励规则详解。</p></div>'
		};
	}
}
</script>

<style lang="scss" scoped>
.first-gold-detail {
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
		}

		text:last-child {
			padding-bottom: 30rpx;
			font-size: 24rpx;
			color: #999;
		}
	}
}
</style>
