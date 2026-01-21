<template>
	<view class="order-detail-page">
		<view class="banner" style="background:linear-gradient(180deg, #e61c2c 0%, #e61f2f00 100%);">
			<uni-icons type="left" size="24" @click="goBack" class="leftIcon" color="#fff"></uni-icons>
			
		</view>
		<view class="con">
			<!-- 顶部状态栏 -->
			<view class="status-bar">
				<text class="status-text">{{ statusText }}</text>
				<text class="status-desc" v-if="statusDesc">{{ statusDesc }}</text>
			</view>
			<view class="hotel-tips">
				<view class="">

					<text style="margin-right:30rpx;">入住必读 </text>
					<text>请您携带所有入住人的身份证或有效证件</text>
				</view>
				<view class="" v-if="order.three_base && order.three_base.three_free_cancel_latest_time">
					<view class="cancel-policy" v-if="order.three_base">
						<!-- 1. 不可取消 -->
						<text v-if="order.three_base.three_cancel_type === 1" class="cancel-type--forbid">
							取消政策：不可取消
						</text>

						<!-- 2. 限时取消（需显示截止时间） -->
						<text v-else-if="order.three_base.three_cancel_type === 2" class="cancel-type--limited">
							取消政策：限时取消（截止{{ order.three_base.three_free_cancel_latest_time || '未设置' }}前可免费取消）
						</text>

						<!-- 3. 收费取消（若有额外收费说明可补充） -->
						<text v-else-if="order.three_base.three_cancel_type === 3" class="cancel-type--paid">
							取消政策：收费取消（取消将产生手续费，具体以实际规则为准）
						</text>
					</view>
				</view>
			</view>
			<!-- 酒店信息 & 房型信息 -->
			<view class="hotel-info">
				<image class="hotel-img" :src="order.three_base.images" mode="aspectFill"></image>
				<view class="hotel-desc">
					<view class="hotel-name">{{ order.shopName }}</view>
					<view class="room-info">
						<text class="room-type">{{order.three_base.room_name}}</text> ×{{ order.three_base.room_num }}间
					</view>
					<view class="price-info">
					 ¥{{order.pay_price}}
					</view>
				</view>
			</view>

			<!-- 日期 & 住客信息 -->
			<view class="order-meta">
				<!-- 日期信息 -->
				<view class="meta-item-header">
					您的行程安排
				</view>
				<view class="meta-item flex-center full-width">

					<view class="meta-item-start">
						<text class="iconfont icon-date"></text>
						<view class="meta-content">
							<view class="title">到店</view>
							<view class="value">{{ order.three_base.start }}</view>
						</view>
					</view>
					<view class="meat-item-days">
						{{order.three_base.stayDays ? '共' + order.three_base.stayDays + '晚': '未知'}}
					</view>
					<view class="meta-item-end">
						<text class="iconfont icon-date"></text>
						<view class="meta-content">
							<view class="title">离店</view>
							<view class="value">{{ order.three_base.end }}</view>
						</view>
					</view>
				</view>

				<!-- 住客信息 -->
				<view class="meta-item full-width">
					<text class="iconfont icon-user"></text>
					<view class="meta-content multi-col">
						<view class="col">
							<view class="value">
								{{order.three_base && order.three_base.room_name}}{{ (order.three_base && order.three_base.room_num) || 1 }}间
							</view>
						</view>
						<view class="col">
							{{order.three_base && (order.three_base.bed_type == null ? '' : order.three_base.bed_type)}}
						</view>
					</view>
				</view>
			</view>

			<!-- 订单信息（编号、创建时间等） -->
			<view class="order-info">
				<view class="info-item">
					<text class="label">住户姓名</text>
					<text class="value">{{ (order.three_base && order.three_base.guest_names) || '未填写'}}</text>
				</view>
				<view class="info-item">
					<text class="label">联系电话</text>
					<text class="value">{{order.phone }}</text>
				</view>
				<view class="info-item">
					<text class="label">订单编号</text>
					<text class="value">{{ order.order_number }}</text>
				</view>
				<view class="info-item">
					<text class="label">创建时间</text>
					<text class="value">{{ order.created_at }}</text>
				</view>
				<view class="info-item">
					<text class="label">支付方式</text>
					<text class="value">
						{{ order.pay_type === 2 ? '健康金支付' : (order.pay_type === 1 ? '微信支付' : '未支付') }}
					</text>
				</view>
				<view class="info-item">
					<text class="label">付款时间</text>
					<text class="value">{{ order.pay_time == null ? '未支付' : order.pay_time}}</text>
				</view>
			</view>


		</view>
		<!-- 操作按钮（根据订单状态显示） -->
		<view class="action-bar">
			<button v-if="canPayOrder" class="pay-btn" @click="showPaySelectPopup" :disabled="isLoading">
				{{ isLoading ? '加载中...' : '立即支付' }}
			</button>
		</view>

		<!-- 支付方式选择弹窗 -->
		<view class="popup-mask" v-if="showPayPopup">
			<view class="popup-container">
				<view class="popup-title">选择支付方式</view>

				<!-- 支付方式列表 -->
				<view class="pay-type-list">
					<view class="pay-type-item" v-for="(item, index) in payTypes" :key="index"
						@click="selectPayType(index)">
						<image class="pay-icon" :src="imgUrl + item.icon" mode="widthFix"></image>
						<view class="pay-name">
							{{ item.name }}
							<!-- 健康金显示余额 -->
							<view v-if="item.name === '健康金支付'">
								<text>可用余额</text>
								<text class="available">¥{{ balance.toFixed(2) }}</text>
							</view>
						</view>
						<radio class="pay-radio" :checked="item.checked" color="#409eff"></radio>
					</view>
				</view>

				<!-- 弹窗底部按钮 -->
				<view class="popup-buttons">
					<button class="cancel-btn" @click="closePayPopup">取消</button>
					<button class="confirm-btn" @click="handleConfirmPay" :disabled="isPaying"
						:class="{ disabled: isPaying }">
						{{ isPaying ? '支付处理中...' : '确认支付' }}
					</button>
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
				pre_url: app.globalData.pre_url,
				imgUrl: baseURL,
				order: {},
				checkInDate: '',
				checkOutDate: '',
				// 支付相关状态
				showPayPopup: false,
				payTypes: [{
						icon: "/static/img/withdraw-weixin.png",
						name: "微信支付",
						checked: true,
						type: 1
					},
					{
						icon: "/static/img/pay-money.png",
						name: "健康金支付",
						checked: false,
						type: 2
					}
				],
				balance: 0,
				isLoading: false,
				isPaying: false,
				// 订单状态映射
				statusMap: {
					0: {
						text: '等待支付',
						desc: '请在30分钟内完成支付，超时订单将自动取消',
						bg: '#E60012'
					},
					1: {
						text: '订单已付',
						desc: '已付款，待核销入住',
						bg: '#FF7D00'
					},
					2: {
						text: '订单成功',
						desc: '已完成入住',
						bg: '#00B42A'
					},
					3: {
						text: '已取消',
						desc: '订单已取消',
						bg: '#888888'
					},
					4: {
						text: '部分退单',
						desc: '部分退款处理中',
						bg: '#FF7D00'
					},
					5: {
						text: '全部退单',
						desc: '已全额退款',
						bg: '#888888'
					},
					9: {
						text: '退款审核中',
						desc: '退款申请审核中',
						bg: '#FF7D00'
					}
				}
			}
		},
		onLoad(options) {
			console.log(options, 'options')
			this.fetchOrderDetail(options.orderId)
			this.getBalance()
		},
		computed: {
			statusText() {
				return this.statusMap[this.order.status]?.text || '未知状态'
			},
			statusDesc() {
				return this.statusMap[this.order.status]?.desc
			},
			statusBgColor() {
				return this.statusMap[this.order.status]?.bg || '#888888'
			},
			canPayOrder() {
				return this.order.status === 0
			}
		},
		methods: {
			goBack() {
				uni.navigateBack({
					delta: 1
				});

			},
			// 获取订单详情
			fetchOrderDetail(orderId) {
				this.isLoading = true
				app.post('/api/hotel/getOrderDetail', {
					order_id: orderId
				}, (res) => {
					this.isLoading = false
					if (res.code === 200 && res.data) {
						this.order = res.data
						this.parseDate(res.data)
					} else {
						uni.showToast({
							title: '获取订单详情失败',
							icon: 'none'
						})
					}
				}, (err) => {
					this.isLoading = false
					uni.showToast({
						title: '网络异常',
						icon: 'none'
					})
					console.error(err)
				})
			},
			// 解析日期
			parseDate(order) {
				if (order.products && order.products.data) {
					const dateArr = order.products.data.split('-')
					if (dateArr.length === 6) {
						this.checkInDate = `${dateArr[0]}-${dateArr[1]}-${dateArr[2]}`
						this.checkOutDate = `${dateArr[3]}-${dateArr[4]}-${dateArr[5]}`
					} else if (dateArr.length === 4) {
						this.checkInDate = `${dateArr[0]}-${dateArr[1]}`
						this.checkOutDate = `${dateArr[2]}-${dateArr[3]}`
					} else {
						this.checkInDate = '未知日期'
						this.checkOutDate = '未知日期'
					}
				} else {
					this.checkInDate = '未知日期'
					this.checkOutDate = '未知日期'
				}
			},
			// 获取房型数量
			getRoomCount(order) {
				return 1
			},
			// 格式化时间
			formatTime(timeStr) {
				if (!timeStr) return ''
				const timeArr = timeStr.split(' ')
				return `${timeArr[0]} ${timeStr.split(' ')[1].slice(0, 5)}`
			},
			// 复制订单编号
			copyOrderSn() {
				uni.setClipboardData({
					data: this.order.order_number,
					success: () => uni.showToast({
						title: '订单编号已复制',
						icon: 'none'
					})
				})
			},
			// 查健康金余额
			getBalance() {
				app.get('/api/member/getBalance', {}, (res) => {
					this.balance = res.code === 200 ? Number(res.data.health_money) || 0 : 0
				}, (err) => {
					this.balance = 0
					uni.showToast({
						title: '余额查询失败，不影响支付',
						icon: 'none'
					})
					console.error('余额接口错误：', err)
				})
			},
			// 显示支付弹窗
			showPaySelectPopup() {
				if (this.order.pay_price <= 0) {
					uni.showToast({
						title: '订单金额异常，请重试',
						icon: 'none'
					})
					return
				}
				uni.navigateTo({
				url: `/shopEx/components/cashier/cashier?order_no=${encodeURIComponent(this.order.order_no)}` +
					`&org_table=${encodeURIComponent('hotel_order')}` +
					`&goods_price=${encodeURIComponent(this.order.three_base.order_amount || 0)}`  
					+`&coupon_amount=${encodeURIComponent(this.order.coupon_amount || 0)}`+
					`&coupon_id=${encodeURIComponent(this.order.member_coupon_id||0 )}`
				});
				// this.showPayPopup = true
			},
			// 选择支付方式
			selectPayType(index) {
				this.payTypes.forEach((item, i) => {
					item.checked = i === index
				})
			},
			// 关闭支付弹窗
			closePayPopup() {
				this.showPayPopup = false
				this.isPaying = false
			},
			// 确认支付
			handleConfirmPay() {
				const selectedPay = this.payTypes.find(item => item.checked)
				if (!selectedPay) {
					uni.showToast({
						title: '请选择支付方式',
						icon: 'none'
					})
					return
				}
				// 健康金余额校验
				if (selectedPay.type === 2 && this.balance < this.order.pay_price) {
					uni.showToast({
						title: '健康金余额不足，无法支付',
						icon: 'none'
					})
					return
				}
				if (this.isPaying) return
				this.isPaying = true
				// 构造订单数据
				const orderData = {
					pay_type: selectedPay.type,
					order_id: this.order.id
				}
				// 调用支付接口
				app.post('/api/hotel/autoPay', orderData, (res) => {
					this.isPaying = false
					if (res.code === 200 && res.data) {
						const orderId = res.data.orderId || this.order.id
						// 微信支付
						if (selectedPay.type === 1 && res.data) {
							const {
								appId,
								nonceStr,
								package: pkg,
								paySign,
								timeStamp,
								signType
							} = res.data
							uni.requestPayment({
								provider: 'wxpay',
								appId,
								nonceStr,
								package: pkg,
								paySign,
								timeStamp,
								signType,
								success: () => {
									this.closePayPopup()
									uni.showToast({
										title: '支付成功',
										icon: 'success',
										duration: 1500
									})
									setTimeout(() => this.fetchOrderDetail(orderId), 1500)
									setTimeout(() => {
										uni.navigateTo({
											url: `/shopEx/hotel/order/orderList`
										});
									}, 500);
								},
								fail: (payErr) => {
									this.closePayPopup()
									const tip = payErr.errmessage.includes('cancel') ? '你已取消支付' :
										'微信支付失败，请重试'
									uni.showToast({
										title: tip,
										icon: 'none'
									})
									setTimeout(() => {
										uni.navigateTo({
											url: `/shopEx/hotel/order/orderList`
										});
									}, 1500);
								}
							})
						}
						// 健康金支付
						else if (selectedPay.type === 2) {
							this.closePayPopup()
							uni.showToast({
								title: '健康金支付成功',
								icon: 'success',
								duration: 1500
							})
							setTimeout(() => {
								uni.navigateTo({
									url: `/shopEx/hotel/order/orderList`
								});
							}, 1500);
						}
					} else {
						this.closePayPopup()
						uni.showToast({
							title: `支付失败：${res.message || '系统异常'}`,
							icon: 'none'
						})
					}
				}, (err) => {
					this.isPaying = false
					this.closePayPopup()
					uni.showToast({
						title: '网络异常，支付失败',
						icon: 'none'
					})
				})
			}
		}
	}
</script>

<style scoped>
	.order-detail-page {
		min-height: 100vh;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
		position: relative;
	}

	.banner {
		width: 100%;
		height: 300px;
	}
	.leftIcon{
		position: absolute;
		top: 6%;
		left: 1%;
	}
	.con {
		width: 100%;
		position: absolute;
		top: 12%;
	}

	/* 顶部状态栏 */
	.status-bar {
		padding: 0rpx 40rpx;
		color: #fff;
		margin: -16rpx -16rpx 16rpx;
	}

	.hotel-tips {
		display: flex;
		flex-direction: column;
		background-color: #fff;
		padding: 24rpx;
		border-radius: 16rpx;
		margin: 0 20rpx;
		margin-bottom: 16rpx;

	}

	.status-text {
		font-size: 32rpx;
		font-weight: bold;
		margin-bottom: 8rpx;
		display: block;
	}

	.status-desc {
		font-size: 24rpx;
		opacity: 0.9;
	}

	/* 酒店信息 */
	.hotel-info {
		display: flex;
		background-color: #fff;
		padding: 24rpx;
		margin: 0 20rpx;
		border-radius: 16rpx;
		margin-bottom: 16rpx;
	}

	.hotel-img {
		width: 200rpx;
		height: 150rpx;
		border-radius: 8rpx;
		margin-right: 20rpx;
		flex-shrink: 0;
		background-color: #f5f5f5;
	}

	.hotel-desc {
		flex: 1;
	}

	.hotel-name {
		font-size: 30rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 8rpx;
	}

	.room-info {
		font-size: 26rpx;
		color: #666;
		margin-bottom: 8rpx;
	}

	.price-info {
		font-size: 26rpx;
		color: #f53f3f;
		font-weight: bolder;
	}

	/* 日期 & 住客信息 */
	.order-meta {
		display: flex;
		flex-wrap: wrap;
		background-color: #fff;
		border-radius: 16rpx;
		padding: 24rpx;
		margin: 0 20rpx;
		margin-bottom: 16rpx;
	}

	.meta-item {
		width: 50%;
		display: flex;
		align-items: center;
		margin-bottom: 16rpx;
	}

	.meta-item-header {
		font-weight: bolder;
		font-size: 30rpx;
	}

	.meat-item-days {
		padding: 5rpx 30rpx;
		border-radius: 100rpx;
		background: #f7f7f7;
		color: #666666;
		margin: 0 30rpx;
	}

	.flex-center {
		display: flex;
		align-items: center;
		flex-direction: row;
		justify-content: center;

	}

	.meta-item.full-width {
		width: 100%;
	}

	.meta-item .iconfont {
		font-size: 28rpx;
		color: #409eff;
		margin-right: 10rpx;
	}

	.meta-content {
		flex: 1;
	}

	.meta-content.multi-col {
		display: flex;
		flex-direction: column;
		flex-wrap: wrap;
		gap: 16rpx;
	}

	.meta-content.multi-col .col {
		flex: 1;
		min-width: 140rpx;
	}

	.meta-content .title {
		font-size: 26rpx;
		color: #212121;
		font-weight: bolder;
		margin-bottom: 4rpx;
		align-items: center;
		text-align: center;
	}

	.meta-content .value {
		font-size: 26rpx;
		color: #333;
	}

	/* 订单信息 */
	.order-info {
		background-color: #fff;
		border-radius: 16rpx;
		padding: 24rpx;
		margin: 0 20rpx;
		margin-bottom: 16rpx;
	}

	.info-item {
		display: flex;
		align-items: center;
		font-size: 26rpx;
		color: #212121;
		margin-bottom: 16rpx;
		padding-bottom: 16rpx;
	}

	.info-item:last-child {
		margin-bottom: 0;
		padding-bottom: 0;
		border-bottom: none;
	}

	.label {
		width: 20%;
		color: #212121;
		margin-right: 10rpx;
	}

	.copy-btn {
		color: #409eff;
		font-size: 24rpx;
		padding: 4rpx 8rpx;
		border: 1px solid #e4e7ed;
		border-radius: 4rpx;
	}

	/* 操作按钮栏 */
	.action-bar {
		width: 100%;
		position: fixed;
		bottom: 15rpx;
		left: 0;
		display: flex;
		justify-content: center;
		padding: 0 24rpx;
		box-sizing: border-box;
	}

	.action-bar button {
		width: 100%;
		border-radius: 8rpx;
		height: 80rpx;
		line-height: 80rpx;
	}

	.pay-btn {
		background-color: #E61C2C;
		color: #fff;
	}

	/* 支付弹窗 */
	.popup-mask {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 999;
		display: flex;
		align-items: flex-end;
	}

	.popup-container {
		width: 100%;
		background-color: #fff;
		border-top-left-radius: 24rpx;
		border-top-right-radius: 24rpx;
		padding: 30rpx 24rpx;
		box-sizing: border-box;
	}

	.popup-title {
		font-size: 32rpx;
		font-weight: 600;
		color: #333;
		text-align: center;
		margin-bottom: 30rpx;
	}

	.pay-type-list {
		margin-bottom: 40rpx;
	}

	.pay-type-item {
		display: flex;
		align-items: center;
		padding: 24rpx 0;
		border-bottom: 1px solid #f5f5f5;
	}

	.pay-type-item:last-child {
		border-bottom: none;
	}

	.pay-icon {
		width: 56rpx;
		height: 56rpx;
		margin-right: 20rpx;
	}

	.pay-name {
		flex: 1;
		font-size: 28rpx;
		color: #333;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
	}

	.pay-name text {
		font-size: 24rpx;
		color: #666;
	}

	.available {
		color: #f53f3f;
		font-weight: 600;
		margin-left: 10rpx;
	}

	.pay-radio {
		width: 32rpx;
		height: 32rpx;
	}

	.popup-buttons {
		display: flex;
		gap: 20rpx;
	}

	.cancel-btn,
	.confirm-btn {
		flex: 1;
		height: 72rpx;
		line-height: 72rpx;
		font-size: 28rpx;
		border-radius: 12rpx;
		border: none;
	}

	.cancel-btn {
		background-color: #f5f5f5;
		color: #333;
	}

	.confirm-btn {
		background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
		color: #fff;
	}

	.confirm-btn.disabled {
		opacity: 0.8;
	}
</style>