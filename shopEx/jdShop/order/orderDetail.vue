<template>
	<view class="order-detail-page">
		<view>
			<!-- 订单状态 -->
			<view class="status-bar" :style="{ backgroundColor: statusColor }">
				<view class="status-text" v-if="!orderDetail.refund_status">{{ statusText }}</view>
				<view class="status-desc" v-else>{{ refundStatusTextMap[orderDetail.refund_status] }}</view>
				<view class="" v-if="!orderDetail.refund_status">{{statusDesc}}</view>
			</view>
			<view class="address-info">
				<view>
					<view class="address-value"> {{ orderDetail.receiver_address }}</view>
					<view class="address-value-user">{{ orderDetail.receiver_name }} {{ orderDetail.receiver_mobile }}
					</view>
				</view>
				<view v-if="orderDetail.order_status == 1 || orderDetail.order_status == 2" @tap="toAddress">
					<text style="color: #e60012;font-size: 20;">查看物流</text>
					<uni-icons type="right" size="16" color="#D2D2D2" />
				</view>
			</view>
			<!-- 订单信息区域 -->
			<view class="order-info-section">
				<view class="info-item">
					<view class="info-label">订单编号</view>
					<view class="info-value">{{ orderDetail.order_no }}</view>
				</view>
				<view class="info-item">
					<view class="info-label">创建时间</view>
					<view class="info-value">{{ orderDetail.order_time }}</view>
				</view>
				<view class="info-item" v-if="orderDetail.order_status == 1 || orderDetail.order_status == 2">
					<view class="info-label">支付方式</view>
					<view class="info-value">
						{{ orderDetail.pay_type == 1||!orderDetail.pay_type ? '微信支付' :
							orderDetail.pay_type == 2 ? '健康金支付' : '未选择' }}
					</view>
				</view>
				<view class="info-item" v-if="orderDetail.order_status == 1 || orderDetail.order_status == 2">
					<view class="info-label">支付时间</view>
					<view class="info-value">{{ orderDetail.pay_time || '未支付' }}</view>
				</view>
			</view>

			<!-- 商品列表区域 -->
			<view class="goods-section">
				<view class="section-title">商品信息</view>
				<view class="goods-item" v-for="(item, idx) in orderDetail.products" :key="idx">
					<image class="goods-img" :src="item.product_image" mode="aspectFill"></image>
					<view class="goods-desc">
						<view class="goods-name">{{ item.sku_name }}</view>
						<!-- <view class="goods-spec">{{ item.config }}</view> -->
						<view class="goods-price-row">
							<view class="goods-price">¥{{ orderDetail.paid_amount }}</view>
							<view class="goods-count">x{{ item.quantity }}</view>
						</view>
					</view>
				</view>
			</view>

			<!-- 费用信息区域 -->
			<view class="fee-section">
				<view class="fee-item">
					<view class="fee-label">商品总价</view>
					<view class="fee-value">¥{{ orderDetail.order_amount }}</view>
				</view>
				<view class="fee-item">
					<view class="fee-label">运费</view>
					<view class="fee-value">¥{{ orderDetail.freight }}</view>
				</view>
				<view class="fee-item">
					<view class="fee-label">优惠金额</view>
					<view class="fee-value">¥{{ orderDetail.coupon_amount }}</view>
				</view>
				<view class="fee-item">
					<view class="fee-label">实付金额</view>
					<view class="fee-value total-amount">¥{{ orderDetail.paid_amount }}</view>
				</view>
			</view>

			<!-- 支付方式选择区域（仅待支付状态显示） -->
			<!-- <view class="pay-type-section" v-if="orderDetail.order_status == 0">
				<view class="section-title">选择支付方式</view>
				<view class="pay-type-item" v-for="(item, index) in payTypes" :key="index"
					@click="selectPayType(index)">
					<image class="pay-icon" :src="imgUrl + item.icon" mode="widthFix"></image>
					<view class="pay-name">
						{{ item.name }}
						<view v-if="item.name === '健康金支付'" class="balance-info">
							<text>可用余额：</text>
							<text class="balance-amount">¥{{ balance }}</text>
						</view>
					</view>
					<radio class="pay-radio" :checked="item.checked" color="#e60012"></radio>
				</view>
			</view> -->


		</view>

		<uni-load-more :status="loading"></uni-load-more>
		<!-- 底部操作按钮 -->
		<view class="footer-operation">
			<!-- 待支付（0）显示支付按钮 -->
			 <button class="cancel-btn" v-if="orderDetail.order_status == 0" @click="deleteOrder">
				取消支付
			</button>
			<button class="operate-btn" v-if="orderDetail.order_status == 0" @click="handlePay">
				去支付
			</button>
			<button class="operate-btn" v-if="orderDetail.order_status == 1" @click="handleConfirmReceipt">
				确认收货
			</button>
		</view>
		<!-- 健康金支付弹窗 -->
		<uni-popup ref="customModal" type="center">
			<view class="custom-modal">
				<view class="modal-content">
					<text>订单总金额为：</text>
					<text class="price">¥{{ orderDetail.paid_amount }}</text>
				</view>
				<view class="modal-btns">
					<button class="cancel-btn" @click="closeModal">取消</button>
					<button class="confirm-btn" @click="confirmPay">确认支付</button>
				</view>
			</view>
		</uni-popup>
	</view>

</template>

<script>
const app = getApp()
import {
	baseURL
} from '@/common/comUrl.js'
import { getLogisticsComponentApi, confirmReceiveApi } from '../../api/jdShopApi'
export default {
	data() {
		return {
			imgUrl: baseURL,
			loading: false,
			// 防止重复点击确认支付
			_confirmingPay: false,
			order_no: '',
			orderDetail: {},
			statusText: '',
			statusColor: '#e60012',
			statusDesc: '',
			deliveryInfo: {},
			showDeliveryInfo: false,
			// 物流跟踪数据
			trackInfoList: [],
			logisticInfoList: [],
			// 状态颜色映射（按新规则）
			statusColorMap: {
				0: '#e60012', // 待支付 - 红色
				1: '#4cd964', // 已支付 - 绿色
				2: '#4cd964', // 已确认 - 绿色
				10: '#007aff', // 订单完成 - 蓝色
				12: '#999', // 订单取消 - 灰色
				13: '#4cd964', // 配送单生成 - 绿色
				14: '#4cd964', // 订单妥投 - 绿色
				16: '#ff9500', // 退款 - 橙色
				119: '#ff9500', // 售后单退款 - 橙色
				11: '#666', // 订单拆分 - 深灰
				15: '#e60012' // 超时未支付 - 红色
			},
			// 状态文本映射（按新规则）
			statusTextMap: {
				0: '待付款',
				1: '待收货',
				2: '已完成',
				3: '退款/售后',
				4: '已取消'
			},
			// 退款映射
			refundStatusTextMap: {
				0: '无退款',
				1: '退款中',
				2: '退款成功',
				3: '退款失败',
			},
			// 状态描述映射（按新规则）
			statusDescMap: {
				0: '请在30分钟内完成支付，超时订单将自动取消',
				1: '商家已接单，正在准备发货',
				2: '订单已完成，感谢您的购买',
				10: '订单已完成，感谢您的购买',
				12: '订单已取消，如有疑问请联系客服',
				13: '配送单已生成，正在安排配送',
				14: '订单已妥投，请查收',
				16: '退款处理中，请耐心等待',
				119: '售后单退款处理中，请耐心等待',
				11: '订单已拆分，将分批次配送',
				15: '订单已超时未支付，即将取消'
			},
			// 支付方式列表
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
			balance: 0, // 健康金余额
			showPopup: true
		}
	},
	onLoad(options) {
		this.order_no = options.order_no
		this.getOrderDetail()
		this.getBalance()
	},
	methods: {
		// 返回上一页
		navigateBack() {
			uni.navigateBack({
				delta: 1
			})
		},
		// 关闭弹窗并去支付
		closePopup() {
			this.showPopup = false;
		},
		// 获取订单详情（核心：按新状态规则更新状态信息）
		getOrderDetail() {
			this.loading = true
			app.post('/api/jd/orders/detail', {
				order_no: this.order_no
			}, (res) => {
				this.loading = false
				if (res.code === 200 && res.data) {
					this.orderDetail = res.data
					console.log(this.orderDetail ,'this.orderDetail ');
					
					const status = res.data.order_status

					// 按新规则设置状态文本、颜色和描述
					this.statusText = this.statusTextMap[status] || '未知状态'
					// this.statusColor = this.statusColorMap[status] || '#999'
					this.statusDesc = this.statusDescMap[status]
					// 同步已选择的支付方式
					if (res.data.pay_type) {
						this.payTypes.forEach(item => {
							item.checked = item.type === res.data.pay_type
						})
					}
				} else {
					uni.showToast({
						title: '获取详情失败',
						icon: 'none'
					})
				}
			})
		},
		// 选择支付方式
		selectPayType(index) {
			this.payTypes.forEach((item, i) => {
				item.checked = i === index
			})
			this.orderDetail.pay_type = this.payTypes[index].type
		},
		// 关闭弹窗
		closeModal() {
			this._confirmingPay = false
			this.$refs.customModal.close();

		},
		// 确认支付
		confirmPay() {
			const that=this
			// 防止连点
			if (this._confirmingPay) return
			this._confirmingPay = true
			// 在方法退出前确保标志被清理
			const selectedPayType = this.payTypes.find(item => item.checked)
			app.post('/api/jd/orders/pay', {
				order_no: this.order_no,
				pay_type: selectedPayType.name === '微信支付' ? 1 : 2,
				pay_money: this.orderDetail.paid_amount
			}, (res) => {
				uni.showLoading({
					mask: true
				});
				if (res.code == 200) {
					uni.hideLoading();
					uni.showToast({
						title: '支付成功',
						icon: 'success',
						duration: 1500
					});
					that.closeModal();
					setTimeout(() => {
						uni.reLaunch({
							url: '/pagesExt/myOrder/index'
						});
					}, 1500);
				} else {
					uni.hideLoading();
					that._confirmingPay = false
					uni.showToast({
						icon: 'none',
						title: res.message
					})
				}
			})
		},
		// 支付调用方式
		applay() {
			const selectedPayType = this.payTypes.find(item => item.checked)
			if (!selectedPayType) {
				uni.showToast({
					title: '请选择支付方式',
					icon: 'none'
				})
				return
			}
			if (selectedPayType.name === '微信支付') {
				app.post('/api/jd/orders/pay', {
					order_no: this.order_no,
					pay_type: selectedPayType.name === '微信支付' ? 1 : 2,
					pay_money: this.orderDetail.paid_amount
				}, (res) => {
					uni.showLoading({
						mask: true
					});
					if (res.code === 200) {
						uni.hideLoading();
						console.log(res.data, 'resData');

						uni.requestPayment({
							provider: 'wxpay',
							nonceStr: res.data.nonceStr,
							package: res.data.package,
							paySign: res.data.paySign,
							timeStamp: res.data.timeStamp,
							signType: res.data.signType,
							success: (payRes) => {
								console.log('支付成功:', payRes);
								uni.hideLoading();
								uni.showToast({
									title: '支付成功',
									icon: 'success',
									duration: 1500
								});
								// uni.navigateBack();
								setTimeout(() => {
									uni.reLaunch({
										url: '/pagesExt/myOrder/index'
									});
								}, 1500);
							},
							fail: (payErr) => {
								console.log('支付失败:', payErr);
								uni.hideLoading();
								if (payErr.errmessage === 'requestPayment:fail cancel') {
									uni.showToast({
										title: '支付已取消',
										icon: 'none'
									});
								} else {
									uni.showToast({
										title: '支付已取消',
										icon: 'none'
									});
								}
							}
						});

					} else {
						uni.hideLoading();
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			} else {
				this.$refs.customModal.open();
			}

		},
		// 去支付（支持待支付和超时未支付状态）
		handlePay() {
			// this.applay()
			uni.navigateTo({
				url: `/shopEx/components/cashier/cashier?order_no=${encodeURIComponent(this.orderDetail.order_no)}` +
					`&goods_price=${encodeURIComponent(this.orderDetail.paid_amount || 0)}`  
					+`&coupon_amount=${encodeURIComponent(this.orderDetail.coupon_amount || 0)}`+
					`&coupon_id=${encodeURIComponent(this.orderDetail.member_coupon_id||0 )}`+
					`&org_table=${encodeURIComponent('jd_order')}`
			});
		},
		// 获取健康金余额
		getBalance() {
			app.post('/api/flight/getBalance', {}, res => {
				if (res.code === 200) {
					this.balance = res.data || 0
				} else {
					uni.showToast({
						icon: 'none',
						title: res.message || '获取余额失败'
					})
				}
			})
		},

		// 格式化时间戳为日期时间
		formatTime(timestamp) {
			if (!timestamp) return ''
			const date = new Date(timestamp)
			const year = date.getFullYear()
			const month = this.padZero(date.getMonth() + 1)
			const day = this.padZero(date.getDate())
			const hours = this.padZero(date.getHours())
			const minutes = this.padZero(date.getMinutes())
			return `${year}-${month}-${day} ${hours}:${minutes}`
		},
		// 数字补零
		padZero(num) {
			return num < 10 ? `0${num}` : num
		},
		// 查看物流信息
		toAddress() {
			uni.navigateTo({
				url: `/shopEx/jdShop/order/logistic?order_no=${encodeURIComponent(this.orderDetail.org_order_number)}`
			})
		},
		deleteOrder() {
			uni.showModal({
				title: '提示',
				content: '确定要取消订单吗？',
				success: (res) => {
					if (res.confirm) {
						app.post('/api/jd/orders/cancel', {
							order_no: this.orderDetail.order_no,
							cancelReason: "不想要了"
						}, (res) => {
							if (res.code === 200) {
								uni.showToast({
									title: '取消成功'
								})
								this.getOrderDetail()
							} else {
								uni.showToast({
									title: res.data.message,
									icon: 'none'
								})
							}
						})
					}
				}
			})
		},
		
		// 确认收货
		handleConfirmReceipt() {
			confirmReceiveApi({ order_no:String(this.orderDetail.org_order_number) }).then(res => {
				if (res.code === 200) {
					uni.showToast({
						title: '收货成功'
					})
					this.getOrderDetail()
				} else {
					uni.showToast({
						title: res.message || '确认收货失败',
						icon: 'none'
					})
				}
			})	
		}	
	}
}
</script>

<style scoped lang="scss">
/* 基础样式保持不变 */
.order-detail-page {
	background-color: #f5f5f5;
	min-height: 100vh;
	padding-bottom: 60px;
}

.status-bar {
	padding: 20px 12px;
	color: #fff;
}

.status-text {
	font-size: 18px;
	font-weight: 500;
	margin-bottom: 6px;
}

.status-desc {
	font-size: 14px;
	opacity: 0.9;
}

.address-info {
	display: flex;
	justify-content: space-between;
	align-items: center;
	background-color: #fff;
	margin: 10px;
	border-radius: 6px;
	padding: 12px;

}

.address-value-user {
	font-size: 14px;
	margin-top: 8rpx;
}

.order-info-section {
	background-color: #fff;
	margin: 10px;
	border-radius: 6px;
	padding: 12px;
}

.info-item {
	display: flex;
	justify-content: space-between;
	padding: 8px 0;
	border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
	border-bottom: none;
}

.info-label {
	font-size: 14px;
	color: #999;
}

.info-value {
	font-size: 14px;
	color: #333;
	text-align: right;
}

.goods-section {
	background-color: #fff;
	margin: 10px;
	border-radius: 6px;
	padding: 12px;
}

.section-title {
	font-size: 14px;
	color: #333;
	font-weight: 500;
	margin-bottom: 12px;
	padding-left: 4px;
	border-left: 2px solid #e60012;
}

.goods-item {
	display: flex;
	padding: 10px 0;
	border-bottom: 1px solid #f0f0f0;
}

.goods-item:last-child {
	border-bottom: none;
}

.goods-img {
	width: 80px;
	height: 80px;
	border-radius: 4px;
	object-fit: cover;
	margin-right: 12px;
}

.goods-desc {
	flex: 1;
	display: flex;
	flex-direction: column;
}

.goods-name {
	font-size: 15px;
	color: #333;
	margin-bottom: 6px;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.goods-spec {
	font-size: 13px;
	color: #999;
	margin-bottom: 8px;
	flex: 1;
}

.goods-price-row {
	display: flex;
	justify-content: space-between;
	align-items: flex-end;
}

.goods-price {
	font-size: 14px;
	color: #e60012;
	font-weight: 500;
}

.goods-count {
	font-size: 13px;
	color: #666;
}

.fee-section {
	background-color: #fff;
	margin: 10px;
	border-radius: 6px;
	padding: 12px;
}

.fee-item {
	display: flex;
	justify-content: space-between;
	padding: 8px 0;
}

.fee-label {
	font-size: 14px;
	color: #999;
}

.fee-value {
	font-size: 14px;
	color: #333;
}

.total-amount {
	color: #e60012;
	font-weight: 500;
	font-size: 15px;
}

.pay-type-section {
	background-color: #fff;
	margin: 10px;
	border-radius: 6px;
	padding: 12px;
}

.pay-type-item {
	display: flex;
	align-items: center;
	padding: 12px 0;
	border-bottom: 1px solid #f0f0f0;
}

.pay-type-item:last-child {
	border-bottom: none;
}

.pay-icon {
	width: 40px;
	height: 40px;
	margin-right: 15px;
}

.pay-name {
	flex: 1;
	font-size: 15px;
	color: #333;
}

.balance-info {
	font-size: 13px;
	color: #999;
	margin-top: 4px;
}

.balance-amount {
	color: #e60012;
	font-weight: 500;
}

.pay-radio {
	width: 22px;
	height: 22px;
}

.footer-operation {
	display: flex;
	justify-content: flex-end;
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 50px;
	background-color: #fff;
	border-top: 1px solid #f0f0f0;
	padding: 8px 12px;
	box-sizing: border-box;
	align-items: center;
	gap: 10px;
}

.operate-btn,.cancel-btn {
	height: 34px;
	line-height: 34px;
	padding: 0 24px;
	background-color: #e60012;
	color: #fff;
	border-radius: 17px;
	font-size: 14px;
	margin: 0;
}
.cancel-btn{
	background-color: #999;
}
/* 配送信息样式 */
.delivery-section {
	background-color: #fff;
	margin: 10px;
	border-radius: 6px;
	padding: 12px;
}

.delivery-item {
	display: flex;
	justify-content: space-between;
	padding: 8px 0;
	border-bottom: 1px solid #f0f0f0;
}

.delivery-item:last-child {
	border-bottom: none;
}

.delivery-label {
	font-size: 14px;
	color: #999;
	width: 80px;
}

.delivery-value {
	font-size: 14px;
	color: #333;
	flex: 1;
	text-align: right;
	word-break: break-all;
	line-height: 1.5;
}

/* 物流跟踪样式 */
.logistics-section {
	background-color: #fff;
	margin: 10px;
	border-radius: 6px;
	padding: 12px;
}

.timeline {
	position: relative;
	padding-left: 24px;
}

.timeline-item {
	position: relative;
	padding-bottom: 20px;
}

.timeline-node {
	position: absolute;
	left: -24px;
	top: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.node {
	width: 16px;
	height: 16px;
	border-radius: 50%;
	background-color: #ddd;
	z-index: 1;
}

.node.active {
	background-color: #e60012;
}

.line {
	width: 1px;
	height: 100%;
	background-color: #ddd;
	margin-top: 8px;
}

.timeline-content {
	padding-left: 16px;
}

.content-text {
	font-size: 14px;
	color: #333;
	line-height: 1.5;
	margin-bottom: 4px;
}

.content-meta {
	display: flex;
	justify-content: space-between;
	font-size: 12px;
	color: #999;
}

.operator {
	max-width: 60%;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.time {
	text-align: right;
}

/* 弹窗内容样式 */
.popup-content {
	position: fixed;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 90%;
	max-width: 400px;
	background-color: white;
	border-radius: 10px;
	padding: 25px 20px;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
	z-index: 99999;

	/* 确认按钮样式（红色） */
	.confirm-btn {
		width: 100%;
		padding: 13px 0 0px 0;
		color: #ff0000;
		border: none;
		font-size: 16px;
		transition: background-color 0.3s;
	}

.confirm-btn[disabled] {
    opacity: 0.6;
    pointer-events: none;
}
}

/* 标题样式 */
.popup-title {
	margin: 0 0 20px 0;
	color: #333;
	font-size: 18px;
	text-align: center;
	font-weight: bold;
}

/* 消息内容样式 */
.popup-message {
	color: #666;
	font-size: 14px;
	line-height: 1.6;
	margin-bottom: 2px;
	text-align: left;
}

/* 红色强调文字样式 */
.highlight-text {
	color: #ff0000;
	font-weight: bold;
}


.custom-modal {
	background: #fff;
	border-radius: 16rpx;
	padding: 40rpx;

	.modal-content {
		text-align: center;
		padding: 20rpx 100rpx;
		font-size: 32rpx;

		.price {
			color: #ff4d4f;
			/* 红色 */
			font-weight: bold;
			font-size: 36rpx;
			margin-left: 10rpx;
		}
	}

	.modal-btns {
		display: flex;
		margin-top: 20rpx;

		.cancel-btn,
		.confirm-btn {
			flex: 1;
			width: 48%;
			height: 80rpx;
			line-height: 80rpx;
			border-radius: 40rpx;
			margin: 0 10rpx;
		}

		.cancel-btn {
			background: #f5f5f5;
			color: #333;
		}

		.confirm-btn {
			background: #E62C3B;
			color: #fff;
		}

	}
}
</style>