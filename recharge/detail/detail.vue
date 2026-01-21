<template>
	<view class="detail-container">



		<!-- 核心信息卡片（手机号+金额，大字体突出） -->
		<view class="core-info-card">
			<view class="center-image">
				<image :src="imgUrl + '/upload/recharge/img_3.png'"></image>
			</view>
			<view class="phone-section flex">
				<text class="phone-number">{{ info.recharge_amount ? info.recharge_amount  : 0}}元话费</text>
				<text class="amount-value">{{ info.phone }}</text>
			</view>

		</view>

		<!-- 详细信息列表（订单号、时间等，统一布局） -->
		<view class="detail-list-card">
			<view class="detail-item">
				<text class="item-label">订单编号</text>
				<text class="item-value">{{ info.order_number }}</text>
			</view>
			<view class="detail-item">
				<text class="item-label">订单类型</text>
				<text class="item-value">话费充值</text>
			</view>
			<view class="detail-item">
				<text class="item-label">下单时间</text>
				<text class="item-value">{{info.created_at ?  info.created_at  : '-'}}</text>
			</view>
			<!-- <view class="detail-item" >
				<text class="item-label">到账时间</text>
				<text class="item-value">{{ info.create_time ? formatTime(info.create_time + 600000)  : '未知'}}</text>
			</view> -->
			<view class="detail-item">
				<text class="item-label">订单状态</text>
				<text class="item-value">{{ info.status_text }}</text> 
			</view>
			<view class="detail-item">
				<text class="item-label">支付方式</text>
				<text class="item-value">{{ info.pay_type == 1 ? '微信支付':'余额支付' }}</text>
			</view>
			<view class="detail-item">
				<text class="item-label">福利宝</text>
				<text class="item-value">{{info.sales}}%</text>
			</view>
			<view class="detail-item">
				<text class="item-label">支付金额</text>
				<text class="item-value">¥{{ info.pay_price ? info.pay_price : 0}}</text>
			</view>
		</view>
	</view>
</template>

<script>
	const app = getApp();
	import {
		baseURL
	} from '@/common/comUrl.js';

	export default {
		data() {
			return {
				imgUrl: baseURL,
				// 订单详情数据（默认值，实际项目中从接口获取）
				info:{},
				orderInfo: {
					id: '',
					type: '',
					status: '', // success-成功，pending-处理中
					amount: 0,
					orderNo: '',
					phone: '',
					operator: '',
					createTime:0,
					payType: '' // 补充支付方式字段
				}
			};
		},
		onLoad(options) {
			// 接收列表页传递的订单ID，获取订单详情
			const orderId = options.id;
			if (orderId) {
				this.getOrderDetail(orderId);
			}
		},
		methods: {

			// 格式化时间（与列表页保持一致，增加秒数显示）
			formatTime(timestamp) {
				const date = new Date(timestamp);
				const year = date.getFullYear();
				const month = this.padZero(date.getMonth() + 1);
				const day = this.padZero(date.getDate());
				const hour = this.padZero(date.getHours());
				const minute = this.padZero(date.getMinutes());
				const second = this.padZero(date.getSeconds());
				return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
			},
			// 数字补零（复用列表页逻辑）
			padZero(num) {
				return num < 10 ? `0${num}` : num;
			},
			// 获取订单详情（实际项目中替换为接口请求）
			getOrderDetail(orderId) {
				let _this = this;
					app.showLoading();
					app.get("/api/phone/getOrderDetail", {order_id:orderId},  function(data) {
					  app.showLoading(false);
					  console.log(data);
					  if (data.code == 200) {
					    let list = data.data || {};
						_this.info = list;
						console.log(list);
					  } else {
					    app.error(data.msg);
					  }
					});

			}
		}
	};
</script>

<style scoped lang="scss">
	.flex {
		display: flex;
		align-items: center;
	}

	/* 基础容器样式 */
	.detail-container {
		min-height: 100vh;
		background-color: #fff;
		padding-bottom: 100rpx;
		/* 给底部按钮留空间 */
	}

	/* 顶部导航栏 */
	.detail-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 100rpx;
		padding: 0 30rpx;
		background-color: #fff;
		border-bottom: 1px solid #eee;

		.back-btn {
			width: 60rpx;
			height: 60rpx;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		.header-title {
			font-size: 32rpx;
			font-weight: 600;
			color: #333;
		}

		.empty-space {
			width: 60rpx;
			/* 与back-btn宽度一致，保持标题居中 */
		}
	}

	/* 状态卡片（成功/处理中两种样式） */
	.status-card {
		margin: 30rpx;
		padding: 30rpx;
		border-radius: 16rpx;
		display: flex;
		align-items: center;
		background-color: #ff4d4f;
		/* 成功状态：红色 */

		&.pending {
			background-color: #ff9800;
			/* 处理中状态：橙色 */
		}

		.status-icon {
			width: 72rpx;
			height: 72rpx;
			border-radius: 50%;
			background-color: rgba(255, 255, 255, 0.2);
			display: flex;
			align-items: center;
			justify-content: center;
			margin-right: 24rpx;
		}

		.status-content {
			flex: 1;

			.status-title {
				font-size: 32rpx;
				color: #fff;
				font-weight: 600;
				margin-bottom: 8rpx;
				display: block;
			}

			.status-desc {
				font-size: 24rpx;
				color: rgba(255, 255, 255, 0.9);
				line-height: 1.4;
			}
		}
	}

	/* 核心信息卡片（手机号+金额） */
	.core-info-card {
		background-color: #fff;
		margin: 0 30rpx 30rpx;
		border-radius: 16rpx;
		padding: 30rpx;
		padding-top: 100rpx;
		display: flex;
		justify-content: center;
		flex-direction: column;

		/* 居中图片容器 */
		.center-image {
			display: flex;
			justify-content: center;
			/* 水平居中 */
			align-items: center;
			/* 垂直居中 */
			margin-bottom: 20rpx;
			/* 与下方内容保持距离 */
			height: 120rpx;
			/* 固定高度，确保图片垂直居中 */
			image {
				width: 88rpx;
				/* 图片宽度（与列表页保持一致） */
				height: 88rpx;
				/* 图片高度 */
				object-fit: contain;
				/* 保持图片比例 */
			}
		}

		

		.phone-section,
		.amount-section {
			margin-bottom: 30rpx;
			flex-direction: column;
		}

		.phone-number {
			font-size: 36rpx;
			color: #333;
			font-weight: 500;
		}
		.amount-value {
			font-size: 28rpx;
			color: #333;
			margin-top: 10rpx;
		}
	}

	/* 详细信息列表卡片 */
	.detail-list-card {
		background-color: #fff;
		margin: 0 30rpx 30rpx;
		border-radius: 16rpx;
		padding: 0 30rpx;

		.detail-item {
			display: flex;
			justify-content: space-between;
			align-items: center;
			height: 100rpx;
			border-bottom: 1px solid #f5f5f5;

			&:last-child {
				border-bottom: none;
			}

			.item-label {
				font-size: 26rpx;
				color: #999;
			}

			.item-value {
				font-size: 26rpx;
				color: #333;
				text-align: right;
				max-width: 500rpx;
				/* 防止文字过长溢出 */
				word-break: break-all;
			}
		}
	}

	/* 底部操作按钮 */
	.action-btn-container {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		background-color: #fff;
		padding: 20rpx 30rpx;
		display: flex;
		gap: 20rpx;
		border-top: 1px solid #f5f5f5;

		.action-btn {
			flex: 1;
			height: 90rpx;
			line-height: 90rpx;
			border-radius: 45rpx;
			font-size: 28rpx;
			font-weight: 500;
			text-align: center;
		}

		.default-btn {
			background-color: #f5f5f5;
			color: #333;
			border: none;
		}

		.primary-btn {
			background-color: #ff4d4f;
			color: #fff;
			border: none;
		}
	}
</style>