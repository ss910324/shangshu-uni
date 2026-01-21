<template>
	<view class="ordering-order-details">
		<view class="ordering-wrapper" v-if="data">
			<view class="list">
				<view class="item flex aItem-center" v-for="(item, index) in data.products" :key="index">
					<view class="img">
						<image :src="item.imageUrl" mode="aspectFill"></image>
					</view>
					<view class="demo flex-1">
						<view class="name">{{ item.productName }}</view>
						<view class="det">{{ item.config }}</view>
					</view>
					<view class="price-num">
						<view class="price"> ¥ {{ item.selPrice }}</view>
						<view class="num">x{{ item.quantity }}杯</view>
					</view>
				</view>
				<view class="item" v-if="data.created_at">
					<view class="demo flex aItem-center">
						<view class="name flex-1">合计</view>
						<view class="det red">¥ {{ data.pay_price }}</view>
					</view>
				</view>
				<view class="item" v-if="data.created_at">
					<view class="demo flex aItem-center">
						<view class="name flex-1">创建时间</view>
						<view class="det">{{ data.created_at }}</view>
					</view>
				</view>
				<view class="item" v-if="data.pay_time">
					<view class="demo flex aItem-center">
						<view class="name flex-1">支付时间</view>
						<view class="det">{{ data.pay_time }}</view>
					</view>
				</view>
				<view class="item" v-if="data.refund_status">
					<view class="demo flex aItem-center">
						<view class="name flex-1"></view>
						<view class="det"><button :plain="true" type="primary" size="mini" @click="gomoneylog">
								退款详情
							</button></view>
					</view>
				</view>
			</view>
			<view class="pay-form-content">
				<view class="title">{{ data.shopName }}</view>
				<view class="det">订单号: {{ data.order_number }}</view>
				<view class="det">联系人手机号: {{data.phone }}</view>
			</view>

			<PayForm v-if="data.status === 0" :pay_type="pay_type" :balance="balance"
				@onSelectPayType="onSelectPayType" />

			<view class="movies-code" v-for="(item, index) in qrCodes" :key="index">
				<view class="con">
					<view class="details">请对准自动取票机识别二维码取票</view>
					<view class="img">
						<canvas style="width: 200px; height: 200px;" :canvas-id="'myQrcode' + index"></canvas>
					</view>
				</view>
			</view>
			<view class="movies-code" v-for="(item, index) in codes" :key="index" v-show="item">
				<view class="con">
					<view class="code">
						{{ item }}
					</view>
				</view>
			</view>

			<view v-if="data.status === 0">
				<view style="height: 50px;"></view>
				<view class="footer flex aItem-center">
					<view class="price flex-1"></view>
					<view class="btn" @click="onPay">去支付</view>
				</view>
			</view>
			<!-- 健康金支付弹窗 -->
			<uni-popup ref="customModal" type="center">
				<view class="custom-modal">
					<view class="modal-content">
						<text>订单总金额为：</text>
						<text class="price">¥{{ data.pay_price }}</text>
					</view>
					<view class="modal-btns">
						<button class="cancel-btn" @click="closeModal">取消</button>
						<button class="confirm-btn" @click="confirmPay">确认支付</button>
					</view>
				</view>
			</uni-popup>
		</view>
	</view>
</template>

<script>
	import {
		getQrcode
	} from '../../common/utils';
	import PayForm from '../../components/PayForm/PayForm.vue';
	const app = getApp()
	export default {
		components: {
			PayForm
		},
		data() {
			return {
				ajaxFlag: true,

				order_id: '',

				data: null,

				pay_type: 1,
				balance: 0,

				formData: {
					eatType: 0,
					phone: ''
				},
				eatTypeList: [{
					text: '不打包',
					value: 0
				}, {
					text: '打包',
					value: 1
				}],

				total_price: 0,

				codes: [],
				qrCodes: []
			}
		},
		onLoad(options) {
			this.order_id = options.order_id || ''
			this.getOrderDetail()
			this.getBalance()
		},
		methods: {
			onSelectPayType(type) {
				if (type === this.pay_type) return
				this.pay_type = type
			},
			gomoneylog() {
				uni.navigateTo({
					url: '/pagesExt/money/moneylog'
				})
			},
			// 关闭弹窗
			closeModal() {
				this.$refs.customModal.close();
			},

			// 确认支付
			confirmPay() {
				// 执行支付逻辑...
				app.post('three.ApiFood/pay', {
					order_id: this.order_id,
					pay_type: this.pay_type
				}, res => {
					this.ajaxFlag = true
					uni.showToast({
						icon: "success",
						title: "支付成功"
					})
					this.closeModal(); // 关闭弹窗
					setTimeout(() => {
						uni.navigateBack()
					}, 2000)


				})
			},
			onPay() {
				if (!this.ajaxFlag) return
				this.ajaxFlag = false
				if (this.pay_type === 1) {
					// 微信支付
					app.post('three.ApiFood/pay', {
						order_id: this.order_id,
						pay_type: this.pay_type
					}, res => {
						this.ajaxFlag = true
						this.closeModal();
						this.pay(res.data)

					})


				} else {
					this.ajaxFlag = true
					this.$refs.customModal.open();
				}
			},

			pay(data) {
				uni.requestPayment({
					timeStamp: data.timeStamp,
					nonceStr: data.nonceStr,
					package: data.package,
					signType: data.signType,
					paySign: data.paySign
				}).then(res => {
					let isPaymentSuccess = false
					if (Array.isArray(res)) {
						res.forEach(item => {
							if (item && item.errmessage === 'requestPayment:ok') {
								isPaymentSuccess = true
							}
						})
					}
					if (isPaymentSuccess) {
						uni.showToast({
							icon: "success",
							title: "支付成功"
						})
						setTimeout(() => {
							uni.navigateBack()
						}, 2000)
					} else {
						uni.showToast({
							icon: "none",
							title: "用户取消支付"
						})
						setTimeout(() => {
							uni.navigateBack()
						}, 2000)
					}

				}).catch(err => {
					uni.showToast({
						icon: "none",
						title: "支付失败"
					})
				})
			},

			getOrderDetail() {
				app.post('three.ApiFood/orderDetail', {
					order_id: this.order_id
				}, res => {
					if (res.code === 200) {
						this.data = res.data || null
						this.pay_type = this.data.pay_type || 1
						this.getQrcode(this.data.qrCodes, this.data.codes)
						console.log(this.data, this.qrCodes, this.codes)
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			},

			getQrcode(qrCodes, codes) {
				if (qrCodes) { // && this.data.status === 1
					this.qrCodes = qrCodes.split(',')
					this.qrCodes.forEach(async (item, index) => {
						await getQrcode(item, "myQrcode" + index)
					})
				}
				this.codes = codes.split(',')
			},
			getBalance() {
				app.post('/api/member/getBalance', {}, res => {
					if (res.code === 200) {
						this.balance = res.data || 0
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			}

		}
	}
</script>
<style lang="scss" scoped>
	.flex-1 {
		flex: 1;
	}

	.ordering-order-details {
		.ordering-wrapper {
			padding: 10px;
			background-color: #f6f6f6;

			.list {
				padding: 10px;
				border-radius: 15px;
				background-color: #FFFFFF;

				.item {
					padding: 10px 0;

					.img {
						width: 60px;
						height: 60px;
						overflow: hidden;
						border-radius: 3px;

						image {
							display: block;
							width: 60px;
							height: 60px;
						}
					}

					.demo {
						padding-left: 10px;

						.det {
							color: #666666;
							font-size: 12px;
						}

						.red {
							font-weight: bold;
							color: #E61C2C;
							font-size: 30rpx;
						}
					}

					.price-num {
						.price {
							font-size: 16px;
							font-weight: 600;
							color: #121212;
						}

						.num {
							padding-top: 5px;
							text-align: right;
							color: #666666;
							font-size: 12px;
						}
					}
				}

				.bottom {
					padding-top: 10px;
					border-top: 1px solid rgba(0, 0, 0, 0.1);
					text-align: right;

					text {
						font-size: 18px;
						font-weight: 600;
					}
				}
			}

			.pay-form-content {
				padding: 10px;
				margin-top: 10px;
				margin-bottom: 5px;
				border-radius: 15px;
				background-color: #FFFFFF;

				.det {
					font-size: 13px;
					padding-top: 6px;
				}
			}
		}

		.movies-code {
			padding: 10rpx 20rpx;

			.con {
				padding: 20rpx;
				background-color: white;
				box-shadow: 1px 1px 5px rgba(0, 0, 0, 0.1);
				border-radius: 6px;
				font-size: 13px;

				.details {
					padding: 10rpx;
					text-align: center;
				}

				.img {
					padding: 10px;

					canvas {
						display: block;
						width: 200px;
						height: 200px;
						margin: 0 auto;
					}
				}

				.code {
					padding: 10rpx;
					text-align: center;
				}
			}
		}

		.footer {
			width: 100%;
			position: fixed;
			bottom: 0;
			left: 0;
			z-index: 2;
			background-color: #FFFFFF;

			.price {
				padding-left: 10px;

				text {
					font-size: 18px;
					font-weight: 600;
					color: #FF4C4C;
				}
			}

			.btn {
				line-height: 50px;
				color: #FFFFFF;
				padding-left: 25px;
				padding-right: 25px;
				background-color: #E62C3B;
			}
		}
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