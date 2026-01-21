<template>
	<view class="order-list-page">
		<!-- 顶部标签栏 -->
		<view class="tab-bar">
			<view v-for="(tab, index) in tabs" :key="index" class="tab-item" :class="{ active: currentTab === index }"
				@click="switchTab(index, tab.status)">
				{{ tab.name }}
				<view class="tab-indicator" v-if="currentTab === index"></view>
			</view>
		</view>

		<!-- 订单列表 -->
		<view class="order-list">
			<!-- 加载中状态 -->
			<view class="loading-state" v-if="isShowLoading">
				<uni-loading-icon size="24" color="#409eff"></uni-loading-icon>
				<text class="loading-text">加载中...</text>
			</view>

			<!-- 订单项 -->
			<view v-for="(order, orderIndex) in filteredOrders" :key="order.id" class="order-item"
				@click="handleViewOrder(order)">
				<!-- 订单状态 & 订单号 -->
				<view class="order-header">
					<text class="order-sn">订单编号: {{ order.order_number }}</text>
					<text class="order-status" :style="{ color: getStatusColor(order.status) }">
						{{ order.statusText }}
					</text>
				</view>

				<!-- 订单内容（酒店信息） -->
				<view class="order-body">
					<!-- 酒店图片：优先用products.images，无则用默认图 -->
					<image class="hotel-img" :src="getHotelImg(order)" mode="aspectFill"></image>
					<view class="hotel-info">
						<!-- 酒店名称 -->
						<view class="hotel-name">{{ order.shopName }}</view>
						<!-- 房型：适配products为对象/空数组的情况 -->
						<view class="room-type">
							标准房型 ×1间
						</view>
						<!-- 入住日期：解析后的日期 -->
						<view class="stay-date">
							<text class="iconfont icon-date"></text>
							{{ order.checkInDate }} - {{ order.checkOutDate }}
							<text class="days">{{ order.stayDays }}晚</text>
						</view>
						<!-- 住客数量 -->
						<view class="guest-info">
							<text class="iconfont icon-user"></text>
							{{ order.guestCount }}位住客
						</view>
					</view>
					<!-- 订单金额 -->
					<view class="order-price">
						<view class="price-total">
							<text class="price-label">合计</text>
							<text class="price">¥{{ getFormattedPrice(order.pay_price) }}</text>
						</view>
						<!-- 操作按钮：通过计算属性判断显示 -->
						<view class="order-footer">
							<button v-if="isShowPayBtn(order.status)" class="operate-btn primary"
								@click.stop="handlePay(order)">
								去付款
							</button>
							<!-- <button v-if="isShowCheckInBtn(order.status)" class="operate-btn primary"
								@click.stop="handleCheckIn(order)">
								核销入住
							</button> -->
							<button v-if="isShowDetailBtn(order.status)" class="operate-btn secondary"
								@click.stop="handleViewOrder(order)">
								查看详情
							</button>
							<button v-if="isShowRefundBtn(order.status)" class="operate-btn secondary"
								@click.stop="handleRefundDetail(order)">
								退款详情
							</button>
						</view>
					</view>
				</view>
			</view>

			<!-- 空状态 -->
			<view class="empty-state" v-if="isShowEmpty">
				<image src="/static/images/empty-order.png" class="empty-img" mode="widthFix"></image>
				<text class="empty-text">暂无相关订单</text>
			</view>
		</view>
	</view>
</template>

<script>
	const app = getApp()
	export default {
		data() {
			return {
				tabs: [{
						name: '全部',
						status: -1
					},
					{
						name: '待付款',
						status: 0
					},
					{
						name: '已付款',
						status: 1
					},
					{
						name: '已完成',
						status: 2
					},
					{
						name: '退款/售后',
						status: 3
					}
				],
				status: -1,
				currentTab: 0,
				statusMap: {
					0: {
						text: '等待支付',
						group: '待付款'
					},
					1: {
						text: '订单已付',
						group: '已付款'
					},
					2: {
						text: '订单成功',
						group: '已完成'
					},
					3: {
						text: '已取消',
						group: '已完成'
					},
					4: {
						text: '部分退单',
						group: '退款/售后'
					},
					5: {
						text: '全部退单',
						group: '退款/售后'
					},
					9: {
						text: '退款审核中',
						group: '退款/售后'
					}
				},
				statusColorMap: {
					0: '#E60012',
					1: '#FF7D00',
					2: '#00B42A',
					3: '#888888',
					4: '#FF7D00',
					5: '#888888',
					9: '#FF7D00'
				},
				orders: [],
				isLoading: false,
				page: 1,
				pageSize: 10,
				hasMore: true
			}
		},
		onShow() {
			this.loadOrders()
		},
		onLoad() {
			this.loadOrders()
		},
		onReachBottom() {
			if (this.hasMore && !this.isLoading) {
				this.page++
				this.loadOrders()
			}
		},
		computed: {
			// 筛选后的订单列表
			filteredOrders() {
				if (this.currentTab === 0) {
					return this.orders
				}
				const tabGroup = this.tabs[this.currentTab].name
				return this.orders.filter(order => {
					return this.statusMap[order.status].group === tabGroup
				})
			},
			// 显示加载中：加载状态且无订单
			isShowLoading() {
				return this.isLoading && this.orders.length === 0
			},
			// 显示空状态：非加载状态且筛选后无订单
			isShowEmpty() {
				return !this.isLoading && this.filteredOrders.length === 0
			}
		},
		methods: {
			// 切换标签
			switchTab(index, status) {
				if (this.currentTab === index) return
				this.currentTab = index
				this.status = status
				this.page = 1
				this.orders = []
				this.loadOrders()
				uni.pageScrollTo({
					scrollTop: 0,
					duration: 300
				})
			},
			// 加载订单数据
			loadOrders() {
				this.isLoading = true
				app.post('three.ApiHotel/myOrder', {
					brandCode: 'HOTEL',
					status: this.status,
					page: this.page,
					pageSize: this.pageSize
				}, (res) => {
					this.isLoading = false
					if (res.code === 200 && res.data) {
						const orderList = res.data
						const formattedOrders = orderList.map(item => {
							// 解析日期
							let checkInDate = '2025-08-27',
								checkOutDate = '2025-08-28'
							if (item.products && typeof item.products === 'object' && item.products.data) {
								const dateArr = item.products.data.split('-')
								if (dateArr.length) {
									checkInDate = `${dateArr[0]}-${dateArr[1]}`
									checkOutDate = `${dateArr[2]}-${dateArr[3]}`
								}
							}
							// 计算入住天数
							const stayDays = this.calculateStayDays(checkInDate, checkOutDate)
							// 格式化订单数据
							return {
								...item,
								statusText: this.statusMap[item.status].text,
								checkInDate: checkInDate,
								checkOutDate: checkOutDate,
								stayDays: stayDays,
								guestCount: 1,
								pay_price: item.pay_price || 0
							}
						})
						// 分页处理
						if (this.page === 1) {
							this.orders = formattedOrders
						} else {
							this.orders = [...this.orders, ...formattedOrders]
						}
						// 判断是否有更多数据
						this.hasMore = formattedOrders.length === this.pageSize
					} else {
						uni.showToast({
							title: res.message || '获取订单失败',
							icon: 'none'
						})
					}
				}, (err) => {
					this.isLoading = false
					uni.showToast({
						title: '网络异常，请重试',
						icon: 'none'
					})
					console.error('加载订单失败:', err)
				})
			},
			// 计算入住天数
			calculateStayDays(checkIn, checkOut) {
				const inDate = new Date(checkIn)
				const outDate = new Date(checkOut)
				if (isNaN(inDate.getTime()) || isNaN(outDate.getTime())) {
					return 1
				}
				return Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24))
			},
			// WXML 专用：获取状态颜色（避免WXML中复杂逻辑）
			getStatusColor(status) {
				return this.statusColorMap[status] || '#888888'
			},
			// WXML 专用：获取酒店图片（避免WXML中三元嵌套）
			getHotelImg(order) {
				if (order.products && typeof order.products === 'object' && order.products.images) {
					return order.products.images
				}
				return '/static/images/default-hotel.png'
			},
			// WXML 专用：格式化金额（避免WXML中toFixed调用）
			getFormattedPrice(price) {
				return (price || 0).toFixed(2)
			},
			// WXML 专用：是否显示支付按钮
			isShowPayBtn(status) {
				return status === 0
			},
			// WXML 专用：是否显示核销按钮
			isShowCheckInBtn(status) {
				return status === 1
			},
			// WXML 专用：是否显示详情按钮
			isShowDetailBtn(status) {
				return status === 2 || status === 3
			},
			// WXML 专用：是否显示退款按钮
			isShowRefundBtn(status) {
				return [4, 5, 9].includes(status)
			},
			// 去付款
			handlePay(order) {
				uni.navigateTo({
					url: `/shopEx/hotel/order/orderDetail?orderId=${order.id}`
				})
			},
			// 核销入住
			handleCheckIn(order) {
				uni.navigateTo({
					url: `/shopEx/hotel/order/orderDetail?orderId=${order.id}`
				})
			},
			// 查看订单详情
			handleViewOrder(order) {
				uni.navigateTo({
					url: `/shopEx/hotel/order/orderDetail?orderId=${order.id}`
				})
			},
			// 查看退款详情
			handleRefundDetail(order) {
				uni.navigateTo({
					url: `/shopEx/hotel/order/orderDetail?orderId=${order.id}`
				})
			}
		}
	}
</script>

<style scoped>
	/* 页面基础样式 */
	.order-list-page {
		background-color: #f5f5f5;
		min-height: 100vh;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
	}

	/* 标签栏样式 */
	.tab-bar {
		display: flex;
		flex-direction: row;
		background-color: #ffffff;
		padding: 0 10rpx;
		border-bottom: 1px solid #eeeeee;
		white-space: nowrap;
		overflow-x: auto;
		-webkit-overflow-scrolling: touch;
	}

	.tab-bar::-webkit-scrollbar {
		display: none;
	}

	.tab-item {
		flex: 1;
		min-width: 120rpx;
		text-align: center;
		padding: 20rpx 0;
		font-size: 30rpx;
		color: #333333;
		position: relative;
		margin: 0 10rpx;
	}

	.tab-item.active {
		color: #409eff;
		font-weight: 500;
	}

	.tab-indicator {
		position: absolute;
		bottom: 0;
		left: 50%;
		transform: translateX(-50%);
		width: 40rpx;
		height: 6rpx;
		background-color: #409eff;
		border-radius: 3rpx;
	}

	/* 订单列表样式 */
	.order-list {
		padding: 16rpx;
	}

	.order-item {
		background-color: #ffffff;
		border-radius: 16rpx;
		padding: 24rpx;
		margin-bottom: 16rpx;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
	}

	/* 加载中状态 */
	.loading-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 100rpx 0;
	}

	.loading-text {
		font-size: 28rpx;
		color: #888888;
		margin-top: 20rpx;
	}

	/* 订单头部 */
	.order-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 20rpx;
	}

	.order-sn {
		font-size: 26rpx;
		color: #888888;
	}

	.order-status {
		font-size: 28rpx;
		font-weight: 500;
	}

	/* 订单主体 */
	.order-body {
		display: flex;
		margin-bottom: 24rpx;
	}

	.hotel-img {
		width: 160rpx;
		height: 150rpx;
		border-radius: 8rpx;
		margin-right: 20rpx;
		flex-shrink: 0;
		background-color: #f5f5f5;
	}

	.hotel-info {
		flex: 1;
		min-width: 0;
	}

	.hotel-name {
		font-size: 30rpx;
		color: #333333;
		font-weight: 500;
		margin-bottom: 8rpx;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.room-type {
		font-size: 26rpx;
		color: #666666;
		margin-bottom: 8rpx;
	}

	.stay-date,
	.guest-info {
		font-size: 24rpx;
		color: #888888;
		display: flex;
		align-items: center;
		margin-bottom: 4rpx;
	}

	.iconfont {
		margin-right: 6rpx;
		font-size: 24rpx;
	}

	.days {
		margin-left: 10rpx;
		color: #666666;
	}

	.order-price {
		text-align: right;
		min-width: 140rpx;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.price-label {
		font-size: 24rpx;
		color: #888888;
	}

	.price {
		font-size: 30rpx;
		color: #f53f3f;
		font-weight: 500;
	}

	/* 订单底部操作按钮 */
	.order-footer {
		display: flex;
		justify-content: flex-end;
		gap: 16rpx;
	}

	.operate-btn {
		padding: 8rpx 24rpx;
		font-size: 26rpx;
		border-radius: 6rpx;
		height: auto;
		line-height: 1.4;
	}

	.operate-btn.primary {
		background-color: #409eff;
		color: #ffffff;
		border: none;
	}

	.operate-btn.secondary {
		background-color: #f5f7fa;
		color: #409eff;
		border: 1px solid #e4e7ed;
	}

	/* 空状态 */
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 100rpx 0;
	}

	.empty-img {
		width: 200rpx;
		height: 200rpx;
		margin-bottom: 30rpx;
	}

	.empty-text {
		font-size: 28rpx;
		color: #888888;
		margin-bottom: 40rpx;
	}
</style>