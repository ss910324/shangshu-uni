<template>
	<view class="order-center-page">
		<!-- 顶部tabs：切换全部/已完成/已取消订单 -->
		<view class="tabs">
			<view class="tab-item" :class="{ active: currentTab === -1 }" @click="switchTab(-1)">全部</view>
			<view class="tab-item" :class="{ active: currentTab === 0 }" @click="switchTab(0)">已完成</view>
			<view class="tab-item" :class="{ active: currentTab === 1 }" @click="switchTab(1)">已取消</view>
		</view>

		<!-- 订单列表容器 -->
		<view class="order-list">
			<!-- 空状态：无订单时显示 -->
			<view class="empty-state" v-if="orders.length === 0">
				<text class="empty-text">暂无相关订单</text>
			</view>

			<!-- 订单项：循环渲染订单数据 -->
			<view class="order-item" v-for="(order, index) in orders" :key="order.order_number"
				@click="goOrderDetail(order)">
				<!-- 订单信息容器 -->
				<view class="order-info">
					<!-- 订单编号 + 状态：修复小程序可选链报错，用短路判断替代 -->
					<view class="order-header">
						<view class="order-id" :title="order.order_number">订单编号：{{ order.order_number }}</view>
						<view class="order-status" :style="{ 
							backgroundColor: statusConfig[order.statusText] && statusConfig[order.statusText].bg, 
							color: statusConfig[order.statusText] && statusConfig[order.statusText].color 
						  }">
							{{ order.statusText }}
						</view>
					</view>

					<!-- 核心内容区：小屏幕纵向排列，避免挤压 -->
					<view class="order-content">
						<!-- 左侧：加油站图标 + 基础信息 -->
						<view class="content-left">
							<image class="order-icon" :src="imgUrl + '/static/images/jiayouzhan.png'"
								mode="widthFix"></image>
							<view class="station-info">
								<!-- 加油站名称：超出隐藏，避免换行 -->
								<view class="station-name" :title="order.shopName">{{ order.shopName }}</view>
								<!-- 油型 + 下单时间：横向紧凑排列 -->
								<view class="oil-time-wrap">
									<text
										class="oil-type">{{ order.products && getOilType(order.products.oilId) || '未知油型' }}</text>
									<view class="order-time">{{ formatTime(order.created_at) }}</view>
								</view>
							</view>
						</view>

						<!-- 右侧：价格信息 + 退款按钮 -->
						<view class="content-right">
							<view class="oil-detail">
								<text class="price-unit">¥{{ order.products && order.products.price || 0 }}/L</text>
							</view>
							<view class="oil-volume">
								<text>×{{ order.products && order.products.quantity || 0 }}L</text>
							</view>
							<!-- 实付金额：突出显示 -->
							<view class="pay-amount">实付：¥{{ order.pay_price || 0 }}</view>
							<!-- 退款详情按钮：仅“订单已付”状态显示，传递订单参数 -->
							<view v-if="order.refund_status == 1" class="refund-btn"
								@click.stop="goRefundDetail(order)">
								退款详情
							</view>
						</view>
					</view>
				</view>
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
				currentTab: -1, // -1=全部，0=已完成，1=已取消
				oilTypes: ['92#', '95#', '0#', '98#', 'CNG', 'LNG'], // 油型映射列表
				// 订单状态样式配置：背景色+文字色
				statusConfig: {
					'等待支付': {
						bg: '#ffe6cc',
						color: '#faad14'
					},
					'订单已付': {
						bg: '#d9f5d9',
						color: '#52c41a'
					},
					'订单成功': {
						bg: '#d9f5d9',
						color: '#52c41a'
					},
					'已取消': {
						bg: '#ffe6cc',
						color: '#faad14'
					},
					'下单失败': {
						bg: '#ffe6f7',
						color: '#f5222d'
					},
					'全部退款': {
						bg: '#ffe6f7',
						color: '#f5222d'
					},
					'退款申请驳回': {
						bg: '#ffe6cc',
						color: '#faad14'
					}
				},
				orders: [], // 订单列表数据
			}
		},
		// 页面加载时获取初始订单列表
		onLoad() {
			this.getOrderList()
		},
		methods: {
			/**
			 * 根据油型ID获取油型文本（如1→92#）
			 * @param {Number/String} oil - 油型ID
			 * @returns {String} 油型文本（未知油型为默认值）
			 */
			getOilType(oil) {
				if (!oil) return '未知油型'; // 空值处理
				const index = Number(oil) - 1; // ID转数组索引（ID从1开始，数组从0开始）
				return this.oilTypes[index] || '未知油型'; // 索引异常处理
			},

			/**
			 * 切换Tab标签：更新当前Tab并重新获取订单
			 * @param {Number} tabIndex - 目标Tab索引（-1/0/1）
			 */
			switchTab(tabIndex) {
				this.currentTab = tabIndex;
				this.getOrderList(); // 切换后刷新订单列表
			},

			/**
			 * 获取订单列表：调用接口，根据当前Tab筛选状态
			 */
			getOrderList() {
				app.post('three.ApiOil/myOrder', {
					brandCode: "JYZ", // 品牌编码（固定）
					status: this.currentTab // 筛选状态（-1/0/1）
				}, (res) => {
					if (res.code == 200 && res.data.length) {
						// 格式化订单：添加状态文本（如0→等待支付）
						const formatOrders = res.data.map(order => ({
							...order,
							statusText: this.mapStatusToText(order.status)
						}));
						this.orders = formatOrders;
					} else {
						// 接口无数据时，清空订单列表（显示空状态）
						this.orders = [];
					}
				});
			},

			/**
			 * 状态码转文本：将接口返回的数字状态（如0）转为文字（如等待支付）
			 * @param {Number} statusCode - 接口返回的状态码
			 * @returns {String} 状态文本（未知状态为默认值）
			 */
			mapStatusToText(statusCode) {
				const statusMap = {
					0: '等待支付',
					1: '订单已付',
					2: '订单成功',
					3: '已取消',
					4: '下单失败',
					5: '全部退款',
					6: '退款申请驳回'
				};
				return statusMap[statusCode] || '未知状态';
			},

			/**
			 * 时间格式化：将接口返回的时间（如2024-05-01T12:00:00）转为本地格式（2024-05-01 12:00:00）
			 * @param {String} time - 接口返回的时间字符串
			 * @returns {String} 格式化后的时间（空时间返回“暂无时间”）
			 */
			formatTime(time) {
				return time ? time.slice(0, 19).replace('T', ' ') : '暂无时间';
			},

			/**
			 * 跳转订单详情页：携带订单ID
			 * @param {Object} order - 当前点击的订单对象
			 */
			goOrderDetail(order) {
				uni.navigateTo({
					url: `/shopEx/gasStation/order/orderDetail?orderId=${order.id}`
				});
			},

			/**
			 * 跳转退款详情页：携带订单ID（仅“订单已付”状态显示）
			 * @param {Object} order - 当前点击的订单对象
			 */
			goRefundDetail(order) {
				uni.navigateTo({
					url: `/pagesExt/money/moneylog?orderId=${order.id}`
				});
			}
		}
	}
</script>

<style scoped lang="scss">
	/* 页面整体样式：全屏背景+内边距 */
	.order-center-page {
		width: 100%;
		min-height: 100vh;
		background-color: #f7f7f7;
		padding: 8px;
		box-sizing: border-box;
	}

	/* Tabs导航栏：横向均分+白底阴影 */
	.tabs {
		display: flex;
		background-color: #fff;
		border-radius: 8px;
		overflow: hidden;
		margin-bottom: 10px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

		.tab-item {
			flex: 1;
			text-align: center;
			padding: 10px 0;
			font-size: 13px;
			color: #333;
			transition: all 0.3s;

			/* 激活态样式：红色背景+白色文字 */
			&.active {
				background-color: #ff3336;
				color: #fff;
			}

			/* 点击反馈：透明度降低 */
			&:active {
				opacity: 0.8;
			}
		}
	}

	/* 订单列表容器：移除多余内边距 */
	.order-list {
		background-color: #f7f7f7;
		border-radius: 8px;
		padding: 5px 0;
	}

	/* 空状态：居中显示+灰色文字 */
	.empty-state {
		padding: 40px 0 60px;
		text-align: center;

		.empty-text {
			color: #999;
			font-size: 13px;
		}
	}

	/* 订单项：白底阴影+圆角+溢出控制 */
	.order-item {
		background-color: #fff;
		border-radius: 8px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
		margin-bottom: 10px;
		padding: 10px;
		transition: all 0.2s;
		overflow: hidden;
		/* 防止内部元素溢出 */

		&:last-child {
			margin-bottom: 0;
		}

		/* 点击反馈：轻微缩放+阴影变浅 */
		&:active {
			transform: scale(0.99);
			box-shadow: 0 1px 4px rgba(0, 0, 0, 0.02);
		}
	}

	/* 订单信息容器：纵向排列+间距控制 */
	.order-info {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	/* 订单头部：编号+状态横向排列 */
	.order-header {
		display: flex;
		justify-content: space-between;
		align-items: center;

		.order-id {
			font-size: 12px;
			color: #666;
			white-space: nowrap;
			/* 禁止编号换行 */
			overflow: hidden;
			/* 超出隐藏 */
			text-overflow: ellipsis;
			/* 省略号替代 */
			max-width: 65%;
			/* 限制宽度，避免挤压状态 */
		}

		/* 订单状态标签：最小宽度+居中文字 */
		.order-status {
			padding: 3px 6px;
			border-radius: 4px;
			font-size: 11px;
			line-height: 1.2;
			min-width: 55px;
			text-align: center;
		}
	}

	/* 核心内容区：默认横向，小屏幕纵向 */
	.order-content {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 8px;

		/* 小屏幕适配（≤375px）：纵向排列+宽度100% */
		@media (max-width: 375px) {
			flex-direction: column;
		}
	}

	/* 左侧内容：图标+加油站信息横向排列 */
	.content-left {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		flex: 1;
		/* 占满剩余宽度，避免文字挤压 */
	}

	/* 加油站图标：固定尺寸+禁止缩小 */
	.order-icon {
		width: 45px;
		height: 45px;
		border-radius: 4px;
		flex-shrink: 0;
	}

	/* 加油站信息：纵向排列 */
	.station-info {
		flex: 1;

		.station-name {
			max-width: 180px;
			font-size: 14px;
			font-weight: 600;
			color: #333;
			margin-bottom: 3px;
			line-height: 1.2;
			white-space: nowrap;
			/* 禁止名称换行 */
			overflow: hidden;
			text-overflow: ellipsis;
		}
	}

	/* 油型+时间：横向紧凑排列 */
	.oil-time-wrap {
		display: flex;
		align-items: center;
		gap: 8px;

		.oil-type {
			font-size: 12px;
			color: #666;
		}

		.order-time {
			font-size: 12px;
			color: #999;
		}
	}

	/* 右侧内容：价格+按钮纵向排列（小屏幕横向） */
	.content-right {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 5px;

		/* 小屏幕适配：横向排列+换行+两端对齐 */
		@media (max-width: 375px) {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: space-between;
			width: 100%;
			margin-top: 5px;
		}
	}

	/* 价格信息：红色文字突出 */
	.oil-detail {
		.price-unit {
			font-size: 12px;
			color: #ff3336;
		}
	}

	/* 数量信息：灰色文字 */
	.oil-volume {
		font-size: 12px;
		color: #666;
	}

	/* 实付金额：加粗红色文字 */
	.pay-amount {
		// min-width: 81px; 
		font-size: 13px;
		color: #ff3336;
		font-weight: 500;
	}

	/* 退款按钮：红色背景+白色文字+点击反馈 */
	.refund-btn {
		padding: 4px 10px;
		background-color: #ff3336;
		color: #fff;
		font-size: 12px;
		border-radius: 4px;
		margin-top: 2px;
		box-shadow: 0 2px 4px rgba(64, 150, 255, 0.2);
		transition: all 0.2s;
		white-space: nowrap;
		/* 禁止按钮文字换行 */

		&:active {
			background-color: #e0282b;
			transform: scale(0.95);
		}

		/* 小屏幕适配：移除顶部边距 */
		@media (max-width: 375px) {
			margin-top: 0;
		}
	}
</style>