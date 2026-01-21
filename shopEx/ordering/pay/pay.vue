<template>
	<view class="ordering-pay-content">
		<view class="ordering-wrapper" v-if="data.length > 0">
			<view class="list">
				<view class="item flex aItem-center" v-for="(item, index) in data" :key="index">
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
			</view>
			<view class="pay-form-content">
				<uni-forms ref="form" :modelValue="formData" label-position="top" label-width="120">
					<uni-forms-item label="是否打包" required name="eatType">
						<uni-data-checkbox v-model="formData.eatType" :localdata="eatTypeList" />
					</uni-forms-item>
					<uni-forms-item label="联系人手机号" required name="phone">
						<uni-easyinput v-model="formData.phone" type="number" maxlength="11" placeholder="请输入联系人手机号"
							:clearable="false" />
					</uni-forms-item>
				</uni-forms>
			</view>
			<PayForm :pay_type="pay_type" :balance="balance" @onSelectPayType="onSelectPayType" />
			<view style="height: 50px;"></view>
			<view class="footer flex aItem-center">
				<view class="price flex-1">
					合计:
					<text>¥{{ total_price }}</text>
				</view>
				<view class="btn" @click="onPay">去支付</view>
			</view>
		</view>
		<!-- 健康金支付弹窗 -->
		<uni-popup ref="customModal" type="center">
			<view class="custom-modal">
				<view class="modal-content">
					<text>订单总金额为：</text>
					<text class="price">¥{{ total_price }}</text>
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
	import PayForm from '../../components/PayForm/PayForm.vue';
	import uniDataCheckbox from '../../components/uni-data-checkbox/components/uni-data-checkbox/uni-data-checkbox.vue'
	const app = getApp()
	export default {
		components: {
			PayForm,
			uniDataCheckbox
		},
		data() {
			return {
				ajaxFlag: true,

				brandCode: '',

				data: [],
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

				balance: 0,
				pay_type: 1,

				total_price: 0,
				productId:0,
			}
		},
		onLoad(options) {
			this.brandCode = options.brandCode || ''
			if (uni.getStorageSync('orderingPayInfo')) {
				this.data = JSON.parse(uni.getStorageSync('orderingPayInfo'))
				uni.removeStorageSync('orderingPayInfo')

				this.getOrderPrice()
				this.getBalance()
			}
			this.formData.phone = uni.getStorageSync('threephone')
		},
		methods: {
			onSelectPayType(type) {
				if (type === this.pay_type) return
				this.pay_type = type
			},
			// 关闭弹窗
			closeModal() {
				this.$refs.customModal.close();

			},

			// 确认支付
			confirmPay() {
				let ids = ''
				this.data.forEach(item => {
					ids += item.id + ','
				})
				ids = ids.slice(0, ids.length - 1)
				app.post('three.ApiFood/createOrder', {
					cartIds: ids,
					eatType: this.formData.eatType,
					phone: this.formData.phone,
					pay_type: this.pay_type,
					province: uni.getStorageSync('province') || '',
					city: uni.getStorageSync('city') || '',
					district: uni.getStorageSync('district') || ''
				}, res => {
					this.ajaxFlag = true
					this.closeModal();
					if (res.code === 200) {
						uni.showToast({
							icon: "success",
							title: "支付成功"
						})
						uni.navigateTo({
							url: `/pagesExt/order/orderlist?code=3`
						});
						
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
					
				})
			},
			onPay() {
				// 手机号码正则表达式
				const phoneRegex = /^1[3-9]\d{9}$/;
				if (this.formData.phone === '') {
					uni.showToast({
						icon: 'none',
						title: '请输入手机号码'
					})
					return
				}
				if (!phoneRegex.test(this.formData.phone)) {
					uni.showToast({
						icon: 'none',
						title: '请输入有效的手机号码'
					})
					return
				} else {
					uni.setStorageSync('threephone', this.formData.phone)
				}
				let ids = ''
				this.data.forEach(item => {
					ids += item.id + ','
				})
				ids = ids.slice(0, ids.length - 1)
				const that = this
				if (!this.ajaxFlag) return
				this.ajaxFlag = false
				if (this.pay_type === 1) {
					app.post('three.ApiFood/createOrder', {
						cartIds: ids,
						eatType: this.formData.eatType,
						phone: this.formData.phone,
						pay_type: this.pay_type,
						province: uni.getStorageSync('province') || '',
						city: uni.getStorageSync('city') || '',
						district: uni.getStorageSync('district') || ''
					}, res => {
						this.ajaxFlag = true
						this.closeModal();
						if (res.code === 200) {
							that.pay(res.data)
						} else {
							uni.showToast({
								icon: 'none',
								title: res.message
							})
						}
					})
				} else {
					this.ajaxFlag = true
					this.$refs.customModal.open();
				}
			},

			pay(data) {
				const that = this
				uni.requestPayment({
					timeStamp: data.timeStamp,
					nonceStr: data.nonceStr,
					package: data.package,
					signType: data.signType,
					paySign: data.paySign
				}).then(res => {
					console.log('requestPayment', res)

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
							uni.navigateTo({
								url: "/shopEx/ordering/myOrder/myOrder?status=1&brandCode=" + that
									.brandCode
							})
						}, 2000)
					} else {
						uni.showToast({
							icon: "none",
							title: "用户取消支付"
						})
						// 支付失败后停留1秒返回上一页
						setTimeout(() => {
							uni.navigateTo({
								url: "/shopEx/ordering/myOrder/myOrder?status=0&brandCode=" + that
									.brandCode
							})
						}, 1000)
					}

				}).catch(err => {
					console.log("requestPayment", err)
					uni.showToast({
						icon: "none",
						title: "支付失败"
					})
				})
			},

			getOrderPrice() {
				let ids = ''
				this.data.forEach(item => {
					ids += item.id + ','
				})
				ids = ids.slice(0, ids.length - 1)

				let that = this
				app.post('three.ApiFood/calculateOrder', {
					cartIds: ids
				}, res => {
					if (res.code === 200) {
						that.total_price = res.data.total_price || 0
					}
				})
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
<style>
	::v-deep .ordering-pay-content .uni-select {
		border: none;
		text-align: right;
	}
</style>
<style lang="scss" scoped>
	.flex-1 {
		flex: 1;
	}

	.ordering-pay-content {
		.ordering-wrapper {
			padding: 10px;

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
							padding-top: 5px;
							color: #666666;
							font-size: 12px;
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
				border-radius: 15px;
				background-color: #FFFFFF;
			}

			.connect-info {
				padding: 10px;

				.lab {
					padding-bottom: 10px;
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