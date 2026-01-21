<template>
	<view class="order-pay-page">
		<!-- 收货地址区域 -->
		<view class="address-section" @click="addMyAddress">
			<view v-if="address.area">
				<view class="address-header">
					<text class="default-tag" v-if="address.isdefault == 1">默认</text>
					<text class="default-area">{{address.area}}</text>
				</view>
				<view class="address-detail">
					<text>{{address.address}}</text>
				</view>
				<view class="contact-info">
					{{address.name }} {{address.tel}}

				</view>
			</view>
			<view v-else class="address-detail">
				请选择配送地址
			</view>
			<view>
				<uni-icons type="right" size="18" color="#999999"></uni-icons>
			</view>
		</view>

		<!-- 商品信息区域 -->
		<view class="goods-section">
			<view class="goods-item" v-for="item in cart" :key="item.id">
				<image class="goods-img" :src="item.imageUrl"></image>
				<view class="goods-desc">
					<text class="goods-name">{{item.productName}}</text>
					<view class="price-row">
						<text class="price">¥{{item.selPrice}}</text>
						<text class="count">x{{item.quantity}}</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 订单详情区域 -->
		<view class="order-detail-section">
			<view class="detail-item" v-if="cart.length == 1">
				<text class="label">商品规格</text>
				<text class="value">{{cart[0].specName}}</text>
			</view>
			<view class="detail-item">
				<text class="label">商品金额</text>
				<text class="value">¥{{total_price}}</text>
			</view>
			<view class="detail-item">
				实付：<text class="amount">¥{{total_price}}</text>
			</view>
			<!-- <view class="detail-item">
				<text class="label">总运费</text>
				<text class="value">{{orderDetail.freight}}</text>
			</view> -->
		</view>

		<!-- 支付方式选择区域 -->
		<view class="pay-type-section">
			<view class="pay-type-item" v-for="(item, index) in payTypes" :key="index" @click="selectPayType(index)">
				<image class="pay-icon" :src="pre_url+item.icon"></image>
				<view class="pay-name">
					{{item.name}}
					<!-- 可用余额 -->
					<view v-if="item.name == '健康金支付'">
						<text>可用余额</text>
						<text class="available">{{balance}}</text>
					</view>
				</view>
				<radio class="pay-radio" :checked="item.checked" color="#E61C2C"></radio>
			</view>
		</view>

		<!-- 实付金额与支付按钮区域 -->
		<view class="footer-section">
			<button class="pay-btn" type="primary" @click="handlePay">立即支付</button>
		</view>

		<!-- 弹窗内容 -->
		<div class="popup-content" v-if="showPopup">
			<!-- 弹窗标题 -->
			<h3 class="popup-title">温馨提示</h3>
			<!-- 弹窗内容 -->
			<div class="popup-message">
				本服务为集品说+自营专属补贴产品<span class="highlight-text">不支持退换货</span>，如有问题请联系在线客服!
			</div>
			<!-- 确认按钮 -->
			<button class="confirm-btn" @click="closePopup">
				我已同意并知晓
			</button>
		</div>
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
	var app = getApp();
	export default {
		data() {
			return {
				pre_url: app.globalData.pre_url,
				// 收货地址数据，实际可从接口或缓存获取
				address: {
					isdefault: 0,
					name: '',
					tel: '',
					area: ''
				},
				// 商品信息数据
				goodsInfo: {},
				// 订单详情数据
				orderDetail: {},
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
				cartIds: '',
				cart: [],
				balance: '',
				total_price: 0,
				showPopup: true,
				// 防止重复点击确认支付
				_confirmingPay: false
			};
		},
		onShow() {
			this.getOrderDetail()
			this.getBalance()
		},
		onLoad(options) {
			this.cartIds = options.cartIds
			this.getOrderDetail()
			this.getBalance()
		},
		methods: {
			// 关闭弹窗并去支付
			closePopup() {
				this.showPopup = false;
			},
			applay() {
				const selectedPay = this.payTypes.find((item) => item.checked);
				if (!this.address.area) {
					uni.showToast({
						title: `请选择配送地址`,
						icon: "none",
					});
					return
				}
				if (!selectedPay) {
					uni.showToast({
						title: `请选择支付方式`,
						icon: "none",
					});
					return
				}
				if (selectedPay.name == '微信支付') {
					app.post('three.ApiShopjd/getJdAddressCode', {
						address: `${this.address.area}${this.address.address}`
					}, res => {
						if (res.code == 200 && res?.data?.data) {
							uni.showLoading({
								mask: true
							});
							const {
								data
							} = res.data
							app.post('three.ApiShopjd/preOrder', {
								province: data.provinceName,
								provinceId: data.provinceId,
								cityId: data.cityId,
								city: data.cityName,
								countyId: data.countyId,
								district: data.countyName,
								townId: data.townId,
								consigneeAddress: this.address.address,
								consigneeName: this.address.name,
								consigneeMobile: this.address.tel,
								pay_type: selectedPay.name == '微信支付' ? 1 : 2,
								cartIds: this.cart.map(item => item.id).join(',')
							}, res => {
								if (res.code === 200) {

									uni.requestPayment({
										provider: 'wxpay',
										nonceStr: res.data.nonceStr,
										package: res.data.package,
										paySign: res.data.paySign,
										timeStamp: res.data.timeStamp,
										signType: res.data.signType,
										success: (payRes) => {
											uni.hideLoading();
											uni.showToast({
												title: '支付成功',
												icon: 'success',
												duration: 1500
											});

											// 跳订单中心
											uni.navigateTo({
												url: `/pagesExt/order/orderlist?code=1`
											});
										},
										fail: (payErr) => {
											uni.hideLoading();
											if (payErr.errmessage ===
												'requestPayment:fail cancel') {
												uni.showToast({
													title: '支付已取消',
													icon: 'none'
												});
												uni.navigateBack();
											} else {
												uni.showToast({
													title: '支付失败，请重试',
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
			// 关闭弹窗
			closeModal() {
				this.$refs.customModal.close();

			},
			// 确认支付
			confirmPay() {
				// 防止连点
				if (this._confirmingPay) return
				this._confirmingPay = true
				const selectedPay = this.payTypes.find((item) => item.checked);
				app.post('three.ApiShopjd/getJdAddressCode', {
					address: `${this.address.area}${this.address.address}`
				}, res => {
					if (res.code == 200 && res?.data?.data) {
						uni.showLoading({
							mask: true
						});
						const {
							data
						} = res.data
						app.post('three.ApiShopjd/preOrder', {
							province: data.provinceName,
							provinceId: data.provinceId,
							cityId: data.cityId,
							city: data.cityName,
							countyId: data.countyId,
							district: data.countyName,
							townId: data.townId,
							consigneeAddress: this.address.address,
							consigneeName: this.address.name,
							consigneeMobile: this.address.tel,
							pay_type: selectedPay.name == '微信支付' ? 1 : 2,
							cartIds: this.cart.map(item => item.id).join(',')
						}, res => {
							if (res.code === 200) {
								uni.hideLoading();
								uni.showToast({
									title: '支付成功',
									icon: 'success',
									duration: 1500
								});
								// 跳订单中心
								uni.navigateTo({
									url: `/pagesExt/order/orderlist?code=1`
								});
								this._confirmingPay = false
							} else {
								uni.showToast({
									icon: 'none',
									title: res.message
								})
							}
							this.$refs.customModal.close();
							this._confirmingPay = false
						})
					} else {
						uni.hideLoading();
						uni.showToast({
							icon: 'none',
							title: res.message
						})
						this._confirmingPay = false
					}
				})
				// 如果外层逻辑未触发回调，设置一个容错清理定时（例如 8s 后）
				setTimeout(() => { this._confirmingPay = false }, 8000)
			},

			// 订单详情
			getOrderDetail() {
				app.post('three.ApiShopjd/buy', {
					cartIds: this.cartIds
				}, res => {
					this.getCount()
					if (res.code == 200 && res.data) {
						this.address = res.data.address || {
							isdefault: 0,
							name: '',
							tel: '',
							area: '',
						}
						this.cart = res.data.cart || []
					} else {
						this.address = {
							isdefault: 0,
							name: '',
							tel: '',
							area: '',
						}
						this.cart = []
					}
				})
			},
			// 获取购物车商品总额
			getCount() {
				app.post('three.ApiShopjd/calculateOrder', {
					cartIds: this.cartIds
				}, res => {
					if (res.code == 200 && res.data) {
						this.total_price = res.data.total_price
					}
				})
			},
			// 选择支付方式
			selectPayType(index) {
				this.payTypes.forEach((item, i) => {
					item.checked = i === index;
				});
			},
			// 立即支付逻辑
			handlePay() {
				this.applay()
			},
			addMyAddress() {
				// app.goto("/pagesB/address/addressadd?type=0")
				app.goto('/pagesB/address/address?fromPage=buy&type=0');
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
		},
	};
</script>

<style scoped lang="scss">
	.order-pay-page {
		min-height: 100vh;
		padding: 10px;
		box-sizing: border-box;
	}

	/* 收货地址区域样式 */
	.address-section {
		background-color: #fff;
		padding: 10px;
		margin-bottom: 10px;
		border-radius: 8px;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.address-header {
		display: flex;
		align-items: center;
		margin-bottom: 5px;
		color: #212121;
	}

	.default-tag {
		color: #fff;
		background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
		padding: 2px 6px;
		border-radius: 4px;
		font-size: 12px;
		margin-right: 8px;
	}

	.default-area {
		font-size: 14px;
	}

	.contact-info {
		font-size: 14px;
		color: #212121;
	}

	.address-detail {
		font-size: 16px;
		color: #212121;
		margin: 5px 0;
	}

	/* 商品信息区域样式 */
	.goods-section {
		background-color: #fff;
		padding: 10px;
		margin-bottom: 10px;
		border-radius: 8px;
	}

	.goods-item {
		display: flex;
		align-items: center;
	}

	.goods-img {
		width: 80px;
		height: 80px;
		margin-right: 10px;
		border-radius: 4px;
		max-width: 80px;
		/* 限定最大宽度 */
		min-width: 80px;
		/* 限定最小宽度 */
		max-height: 80px;
		/* 限定最大高度 */
		min-height: 80px;
		/* 限定最小高度 */
		object-fit: cover;
		/* 图片填充方式，cover 会裁剪图片以填满容器，保持比例 */
	}

	.goods-desc {
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	.goods-name {
		font-size: 14px;
		color: #333;
		font-weight: bold;
		margin-bottom: 4px;
	}

	.goods-spec {
		text-decoration: line-through;
		font-size: 12px;
		color: #666;
		margin-bottom: 4px;
	}

	.price-row {
		display: flex;
		align-items: center;
	}

	.price {
		font-size: 14px;
		color: #e60012;
		margin-right: 10px;
	}

	.count {
		font-size: 12px;
		color: #666;
	}

	/* 订单详情区域样式 */
	.order-detail-section {
		background-color: #fff;
		padding: 10px;
		margin-bottom: 10px;
		border-radius: 8px;
	}

	.detail-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 14px;
		color: #333;
		margin-bottom: 8px;
	}

	.label {
		color: #999;
	}

	.coupon-item {
		color: #007aff;
	}

	/* 支付方式选择区域样式 */
	.pay-type-section {
		background-color: #fff;
		padding: 10px;
		margin-bottom: 10px;
		border-radius: 8px;
	}

	.pay-type-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 8px;
		padding: 8px 0;
		border-bottom: 1px solid #f5f5f5;
	}

	.pay-icon {
		width: 24px;
		height: 24px;
		margin-right: 8px;
	}

	.pay-name {
		flex: 1;
		font-size: 14px;
		color: #333;
	}

	.pay-radio {
		transform: scale(0.8);
	}

	/* 底部实付与支付按钮区域样式 */
	.footer-section {
		position: fixed;
		bottom: 0;
		left: 0;
		width: 100%;
		/* display: flex;
		justify-content: space-between;
		align-items: center; */
		background-color: #fff;
		padding: 10px;
		border-radius: 8px;
	}

	.real-pay {
		font-size: 14px;
		color: #333;
		margin-bottom: 20px;
	}

	.amount {
		color: #E61C2C;
		font-weight: bold;
	}

	.pay-btn {
		height: 45px;
		line-height: 45px;
		border-radius: 61px;
		opacity: 1;
		background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
		color: #fff;
	}

	.available {
		color: #FC5729;
		padding-left: 10px;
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
			cursor: pointer;
			transition: background-color 0.3s;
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