<template>
	<view class="order-detail-page">
		<!-- 顶部加油站信息（严格左右对齐） -->
		<view class="header">
			<!-- 左侧内容 -->
			<view class="left-section">
				<view class="station-img">
					<image class="station-icon" :src="imgUrl + '/static/images/jiayouzhan.png'"></image>
					
				</view>
				<view class="station-info">
					<view class="station-name">{{ order.products.productName }}</view>
					<view class="oil-detail">
						{{ getOilType(order.products.oilId) }}
<!-- 						<text class="volume">x{{ order.products.quantity }}L</text> -->
					</view>
					<view class="price-unit" v-if="order.products.price">¥{{ order.products.price }}/L</view>
					<view class="volume">{{ order.products.oilGun }}号枪</view>
				</view>
			</view>

			<!-- 右侧金额 -->
				<view class="right-section">
				
				<view class="order-amount">
					<text class="amount">¥{{ order.products.orderAmount }}</text>
				</view>
			</view>
		</view>

		<!-- 订单信息列表 -->
		<view class="order-info">
			<view class="info-item">
				<view class="label">订单编号</view>
				<view class="value">
					{{ order.order_number }}
				</view>
			</view>
			<view class="info-item">
				<view class="label">创建时间</view>
				<view class="value">{{ order.created_at }}</view>
			</view>
			<view class="info-item">
				<view class="label">付款时间</view>
				<view class="value">{{ order.pay_time || '无' }}</view>
			</view>
			<view class="info-item">
				<view class="label">支付方式</view>
				<view class="value">{{ order.pay_type == 2 ? '绿色消费券支付' : '微信支付' }}</view>
			</view>
			<view class="info-item">
				<view class="label">实付金额</view>
				<view class="value">{{ order.pay_price }}</view>
			</view>
		</view>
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
					imgUrl: baseURL,
				oilTypes: ['92#', '95#', '0#', '98#', 'CNG', 'LNG'],
				orderId: '',
				order: {}
			}
		},
		onLoad(options) {
			this.orderId = options.orderId
			this.getDetail()
		},
		methods: {
			getOilType(oil) {
				const index = Number(oil) - 1
				return this.oilTypes[index]
			},
			getDetail() {
				app.post('three.ApiOil/getOrderDetail', {
					order_id: this.orderId
				}, (res) => {
					if (res.code == 200 && res.data) {
						this.order = res.data
					} else {
						this.order = {}
					}
				})
			}
		}
	}
</script>

<style scoped lang="scss">
	/* 页面基础样式 */
	.order-detail-page {
		background-color: #f7f7f7;
		min-height: 100vh;
		padding: 15px;
		box-sizing: border-box;
	}

	/* 顶部加油站信息（左右布局） */
	.header {
		display: flex;
		justify-content: space-between;
		/* 核心：左右内容分离 */
		align-items: center;
		background-color: #fff;
		border-radius: 8px;
		padding: 16px;
		margin-bottom: 18px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
	}

	/* 左侧内容（加油站信息） */
	.left-section {
			width: 100%;
		display: flex;
		align-items: center;
		.station-img{
				width: 20%;
				.station-icon {
					width: 52px;
					height: 52px;
					margin-right: 12px;
				}
			}
		

		.station-info {
			width: 60%;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
	
			.station-name {
				font-size: 17px;
				font-weight: 600;
				color: #333;
				margin-bottom: 4px;

				/* 2. 强制文本不换行 */
				white-space: nowrap;

				/* 3. 超出容器的内容隐藏 */
				overflow: hidden;

				/* 4. 超出部分显示省略号 */
				text-overflow: ellipsis;
			}

			.oil-detail {
				font-size: 14px;
				color: #666;
				display: flex;
				align-items: center;
				gap: 6px;

				.volume {
					color: #999;
				}
			}
		}
	}

	/* 右侧内容（价格与金额） */
	.right-section {
		width: 2%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		align-items: flex-end;
		/* 右侧内容靠右对齐 */

		.price-unit {
			font-size: 14px;
			color: #666;
			margin-bottom: 4px;
		}

		.order-amount {
			font-size: 14px;
			color: #333;

			.amount {
				color: #ff3336;
				font-weight: 600;
			}
		}
	}

	/* 订单信息列表 */
	.order-info {
		background-color: #fff;
		border-radius: 8px;
		padding: 16px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);

		.info-item {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 14px 0;
			border-bottom: 1px solid #f2f2f2;

			&:last-child {
				border-bottom: none;
			}

			.label {
				width: 90px;
				font-size: 14px;
				color: #666;
				text-align: left;
			}

			.value {
				flex: 1;
				font-size: 14px;
				color: #333;
				text-align: right;
				padding-right: 8px;
			}

			.copy-btn {
				background-color: #ff3336;
				color: #fff;
				font-size: 12px;
				padding: 6px 12px;
				border-radius: 4px;
				margin-left: 8px;
			}
		}
	}
</style>