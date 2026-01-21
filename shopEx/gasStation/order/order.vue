<template>
	<view class="refuel-page">
		<!-- 加油站头部信息 -->
		<view class="station-header">
			<view class="station-info">
				<image class="station-logo" :src="stationInfo.logo" mode="aspectFill"></image>
				<view class="station-text">
					<view class="station-name">{{ stationInfo.stationName }}</view>
					<view class="station-price">¥{{ getMinPrice(stationInfo.oilList) }}/L</view>
				</view>
			</view>
			<view class="station-distance">{{ stationInfo.distance ? stationInfo.distance.toFixed(1) : '' }}KM</view>
		</view>

		<view class="station-header address">
			<view class="address-name">{{ stationInfo.address }}</view>
			<view class="go-address" @click="onLocation">
				<text class="btn-address">去这里</text>
				<uni-icons style="margin-left: 5px" type="location" size="26" color="#666"></uni-icons>
			</view>
		</view>

		<!-- 内容容器（添加滚动，避免被底部遮挡） -->
		<view class="content-container">
			<!-- 油号选择 -->
			<view class="section">
				<view class="section-title">选择油号</view>
				<view class="oil-type-list">
					<view class="oil-type-item" v-for="(type, index) in oilTypes" :key="index"
						@click="selectOilType(type)" :class="{ active: selectedOilType === type }">
						{{ type }}
					</view>
				</view>
			</view>

			<!-- 油枪选择 -->
			<view class="section">
				<view class="section-title">选择油枪</view>
				<view class="oil-gun-list">
					<view class="oil-gun-item" v-for="(gun, index) in oilGuns" :key="index" @click="selectOilGun(gun)"
						:class="{ active: selectedOilGun === gun }">
						{{ gun }}号枪
					</view>
				</view>
			</view>
			<!-- 金额选择（含手动输入） -->
			<view class="section" v-if="moneys && moneys.length > 0">
				<view class="section-title">选择金额</view>
				<view class="liter-container">
					<view class="liter-item" v-for="(item, index) in moneys" :key="index" @click="selectMoney(item)"
						:class="{ active: selectedMoney === item.money }">
						{{ item.money }}
					</view>
				</view>
			</view>
			<!-- 升数选择（含手动输入） -->
			<!-- 			<view class="section">
				<view class="section-title">选择升数</view>
				<view class="liter-container">
					<view class="liter-item" v-for="(liter, index) in liters" :key="index" @click="selectLiter(liter)"
						:class="{ active: selectedLiter === liter }">
						{{ liter }}
					</view>
					<view class="liter-input-wrap">
						<input class="liter-input" type="number" placeholder="请输入升数" v-model.number="manualLiter"
							 @input="handleManualLiterInput" />
					</view>
				</view>
			</view> -->

			<!-- 手机号输入区域（优化样式，避免遮挡） -->
			<view class="section phone-section">
				<view class="section-title">手机号</view>
				<view class="phone-input-container">
					<input type="number" class="phone-input" v-model="phone" placeholder="请输入您的手机号"
						placeholder-style="color:#999;font-size:14px;" maxlength="11" />
				</view>
			</view>
			<!-- 福利宝 -->
			<view class="fuliBao">
				<view class="tip1 flex">
		
					<view class="left-info flex">
						<text class="title">福利宝</text>
						<text v-if="selectedMoney"
							class="helpInfo">最高补贴{{(selectedMoney + serviceFee).toFixed(2)}}绿色消费券(积分)</text>
						<uni-icons type="help" size="18" @click="goInfo" color="#999999" style="margin-top: 4rpx;"></uni-icons>
					</view>
					<view class="amount flex">
						<text>￥{{serviceFee ? serviceFee : 0}}</text>
						<radio class="fuli-radio" :checked="fuliChecked" color="#E61C2C" @click="handleRadioClick">
						</radio>

					</view>
				</view>
				<view class="tip2 red">
					将为您默认开启福利宝，此单尊享福利补贴。
				</view>
			</view>
			<!-- 底部留白，确保最后一个元素不被底部按钮遮挡 -->
			<view class="bottom-padding"></view>
		</view>

		<!-- 底部结算（固定定位，不随滚动移动） -->
		<view class="footer">
			<view class="prices">
<!-- 				<view class="total">
					<text>服务费：</text>
					<text class="total-info">¥{{ serviceFee ? serviceFee.toFixed(2) :'-'}}</text>
				</view> -->

				<view class="total">
					<text>合计：</text>
					<text class="total-price">¥{{ price ? price.toFixed(2) : '-'}}</text>
				</view>

			</view>
			<button :disabled="selectedMoney == 0" :class="{disabled:selectedMoney == 0}" class="submit-btn"
				@click="submitOrder">提交订单</button>
		</view>
	</view>
</template>

<script>
	import {
		nav
	} from '../../common/utils';
	import { loadAreaTree, resolveAreaCodesFromNames } from '@/utils/areaHelper.js'
	const app = getApp()
	export default {
		data() {
			return {
				pre_url: app.globalData.pre_url,
				sales_proportion: '',
				// 油型
				oilOptions: ['92#', '95#', '0#', '98#', 'CNG', 'LNG'],
				// 油号选项
				oilTypes: [],
				selectedOilType: '',
				selectedMoney: '',
				moneyId: '',
				// 油枪选项
				oilGuns: [],
				selectedOilGun: '',
				// 升数选项
				liters: [20, 30, 50, 80],
				moneys: [],
				selectedLiter: '',
				// 手动输入升数
				manualLiter: 0,
				orderAmount: 0,
				// 总价
				payableAmount: 0,
				platformSettleAmount: 0, //平台价格
				stationInfo: {},
				stationId: '',

				// 支付相关
				showPayPopup: false, // 支付方式弹窗开关
				payTypes: [{
						icon: "/static/img/withdraw-weixin.png",
						name: "微信支付",
						checked: true,
						type: 1
					},
					{
						icon: "/static/img/pay-money.png",
						name: "绿色消费券支付",
						checked: false,
						type: 2
					}
				],
				phone: '', // 手机号双向绑定
				balance: '',
				serviceFee: 0,
				minPrice: '',
				fuliChecked:true,
				sales_ratio:0,
				areList: []
			}
		},

		onLoad(options) {
			this.phone = uni.getStorageSync('phone') ? uni.getStorageSync('phone') : this.phone
			this.getAreList();
			if (options.info) {
				this.stationInfo = JSON.parse(decodeURIComponent(options.info));
				this.stationId = this.stationInfo.stationId
				this.oilTypes = this.stationInfo.oilList.map(item => item.oilName)
				this.selectedOilType = this.stationInfo.oilList[0].oilName;
				app.post('/api/oil/getStoreDetail', {
					shopId: this.stationId,
					oilId: this.stationInfo.oilList[0].oilId
				}, (res) => {
					this.loading = false
					if (res.code === 200) {
						this.moneys = res.data.oil_money_arr;
						this.sales_ratio = res.data.sales_ratio;
						this.oilGuns=res.data.oilList.reduce((acc, current) => [...acc, ...current.oilGunNoList], [])
						this.calcPrice()
					} else {
						this.moneys = []
						this.sales_proportion = ''
					}
				})
			}
		},
		computed: {
			price() {
				const money = Number(this.selectedMoney) || 0
				if (!money) return
				const fee = Number(this.serviceFee) || 0
				return Number((money + fee).toFixed(2))
			}
		},
		watch: {
			selectedMoney: {
				handler() {
					this.calcPrice();
				},
				immediate: true
			}
		},
		methods: {
			getAreList() {
				loadAreaTree(app)
					.then(list => {
						this.areList = Array.isArray(list) ? list : []
					})
					.catch(err => {
						console.error('获取省市区失败', err)
						this.areList = []
					})
			},
			resolveAreaCodesFromNames(provinceName, cityName, areaName) {
				return resolveAreaCodesFromNames(this.areList, provinceName, cityName, areaName)
			},
			goInfo() {
				uni.navigateTo({
					url: "/shopEx/instructions/index"
				})
			},
			handleRadioClick() {
				if (this.fuliChecked) {
					uni.showToast({
						title: '此选项为必选项！',
						icon: 'none'
					});
					this.fuliChecked = true;
				}
			},
			calcPrice() {
				const money = Number(this.selectedMoney) || 0
				if (!money) {
					this.serviceFee = 0
					return
				}
				const ratio = Number(this.sales_ratio) || 0
				this.serviceFee = Number((money * ratio).toFixed(2))

			},
			onLocation() {
				nav(this.stationInfo.latitude, this.stationInfo.longitude, this.stationInfo.stationName, this
					.stationInfo
					.address)
			},
			// 获取最低油价
			getMinPrice(oilList) {
				if (!Array.isArray(oilList) || oilList.length === 0) return '0.00'
				const prices = oilList.map(oil => parseFloat(oil.price))
				this.minPrice = Math.min(...prices).toFixed(2)
				return this.minPrice
			},

			// 选择油号
			selectOilType(type) {
				console.log(type, 'type')
				this.selectedOilType = type;
				const selectedOil = this.stationInfo.oilList.find(item => item.oilName === type);
				this.oilGuns = selectedOil ? selectedOil.oilGunNoList : [];

			},
			// 选择金额
			selectMoney(item) {
				console.log(item, 'item')
				this.selectedMoney = item.money;
				// 1 100
				// 2 200
				// 3 300
				// 4 500
				this.moneyId = item.id;
			},
			// 选择油枪
			selectOilGun(gun) {
				this.selectedOilGun = gun;
			},

			// // 选择升数（预设）
			// selectLiter(liter) {
			// 	this.selectedLiter = liter;
			// 	this.manualLiter = 0;
			// 	this.calcTotalPrice();
			// },
			// handleManualLiterInput() {
			// 	this.selectedLiter = 0;
			// 	// 确保值不小于5
			// 	if (this.manualLiter < 3) {
			// 		// 可以添加提示信息
			// 		uni.showToast({
			// 			title: '最小输入值为3',
			// 			icon: 'none'
			// 		});
			// 		this.payableAmount = 0
			// 		return;
			// 	} else {
			// 		this.calcTotalPrice();
			// 	}
			// },
			// // 计算总价
			// calcTotalPrice() {
			// 	let liter = 0;
			// 	if (this.selectedLiter) {
			// 		liter = this.selectedLiter;
			// 	} else if (this.manualLiter > 0) {
			// 		liter = this.manualLiter;
			// 	}

			// 	if (this.selectedOilType && liter > 0) {
			// 		const selectedOil = this.stationInfo.oilList.find(item => item.oilName === this.selectedOilType);
			// 		app.post('three.ApiOil/getOrderCalculate', {
			// 			shopId: this.stationId,
			// 			price: selectedOil.price,
			// 			amounts: selectedOil.price * liter,
			// 			quantity: this.selectedLiter || this.manualLiter,
			// 			moneyId:this.moneyId,
			// 			oilId: this.selectedOilType ? this.oilTypes.indexOf(this.selectedOilType) + 1 : ''
			// 		}, (res) => {
			// 			if (res.code === 200) {
			// 				this.price = selectedOil.price
			// 				this.orderAmount = res.data[0].orderAmount || 0;
			// 				this.payableAmount = res.data[0].payableAmount || 0;
			// 			}
			// 		})
			// 	} else {
			// 		this.orderAmount = 0
			// 		this.payableAmount = 0;
			// 	}
			// },

			// 提交订单（显示支付弹窗）
			submitOrder() {
				// if (app.globalData.realAuthInfo &&
				// 	(app.globalData.realAuthInfo.is_realname === 0 ||
				// 		app.globalData.realAuthInfo.is_realname === undefined ||
				// 		app.globalData.realAuthInfo.is_realname === null
				// 	)) {
				// 	uni.showModal({
				// 		title: '提示',
				// 		content: '请先完成实名认证',
				// 		confirmText: '去认证',
				// 		cancelText: '暂不',
				// 		success: (res) => {
				// 			if (res.confirm) {
				// 				// 用户点击确定按钮
				// 				uni.navigateTo({
				// 					url: '/my/my/setrealname',
				// 					success: () => {
				// 						console.log('成功跳转到实名认证页面');
				// 					},
				// 					fail: (err) => {
				// 						console.error('跳转失败:', err);
				// 						uni.showToast({
				// 							title: '跳转失败，请稍后再试',
				// 							icon: 'none'
				// 						});
				// 					}
				// 				});
				// 			}
				// 		}
				// 	});
				// 	return;
				// }
				// 验证手机号
				if (!this.phone) {
					return uni.showToast({
						title: '请输入手机号',
						icon: 'none'
					});
				}
				if (!/^1[3-9]\d{9}$/.test(this.phone)) {
					return uni.showToast({
						title: '请输入正确的手机号',
						icon: 'none'
					});
				}

				// 验证其他表单
				if (!this.selectedOilType) {
					return uni.showToast({
						title: '请选择油号',
						icon: 'none'
					});
				}
				if (!this.selectedOilGun) {
					return uni.showToast({
						title: '请选择油枪',
						icon: 'none'
					});
				}

				// const liter = this.selectedLiter || this.manualLiter;
				// if (liter <= 0) {
				// 	return uni.showToast({
				// 		title: '请选择或输入升数',
				// 		icon: 'none'
				// 	});
				// }
				const that = this;
				const money = this.selectedMoney;
				if (money <= 0) {
					return uni.showToast({
						title: '请选择金额',
						icon: 'none'
					});
				}
				uni.showLoading({
					title: '提交中...'
				});
				uni.setStorageSync('phone', this.phone)
				const areaCodes = this.resolveAreaCodesFromNames(
					this.stationInfo.provinceName,
					this.stationInfo.cityName,
					this.stationInfo.areaName
				)
				app.post('/api/oil/create', {
					shopId: that.stationId,
					orderAmount: that.price,
					oilId: that.oilOptions.indexOf(that.selectedOilType) + 1,
					moneyId: that.moneyId,
					phone: that.phone, // 使用用户输入的手机号
					oilGun: that.selectedOilGun, // 使用选中的油枪
					shopName: that.stationInfo.stationName,
					provinceCode:areaCodes.provinceCode,
					cityCode: areaCodes.cityCode,
					districtCode: areaCodes.districtCode,
					imageUrl: that.stationInfo.logo,
					address: that.stationInfo.address,
				}, (res) => {
					uni.hideLoading();
					if (res.code === 200) {
						const orderNo = (res.data && (res.data.order_no || res.data.orderNo)) || ''
						if (!orderNo) {
							uni.showToast({
								title: '下单成功，但未返回订单号',
								icon: 'none'
							});
							return
						}
						console.log(that.price,'that.price');
						
						uni.navigateTo({
							url: `/shopEx/components/cashier/cashier?order_no=${encodeURIComponent(orderNo)}`+
								`&goods_price=${encodeURIComponent(that.selectedMoney || 0)}` +
								`&fuli_bao_amount=${encodeURIComponent(that.serviceFee || 0)}`+
								`&org_table=${encodeURIComponent('oil_order')}`
						});
					} else {
						uni.showToast({
							title: res.message || '下单失败',
							icon: 'none'
						});
					}
				}, () => {
					uni.hideLoading();
					uni.showToast({
						title: '网络错误',
						icon: 'none'
					});
				})
			},

			// 选择支付方式
			selectPayType(index) {
				this.payTypes.forEach((item, i) => {
					item.checked = i === index;
				});
			},
			// 绿色消费券余额
			getBalance() {
				app.get('/api/member/getBalance', {}, res => {
					if (res.code === 200) {
						this.balance = res.data.health_money || 0
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			},
			// 确认支付
			confirmPay() {
				// 获取选中的支付方式
				const selectedPayType = this.payTypes.find(item => item.checked);
				const areaCodes = this.resolveAreaCodesFromNames(
					this.stationInfo.provinceName,
					this.stationInfo.cityName,
					this.stationInfo.areaName
				)
				
				// 调用支付接口
				uni.showLoading({
					title: '处理中...'
				});
				uni.setStorageSync('phone', this.phone)
				app.post('/api/oil/create', {
					shopId: this.stationId,
					orderAmount: this.price,
					oilId: this.oilOptions.indexOf(this.selectedOilType) + 1,
					moneyId: this.moneyId,
					phone: this.phone, // 使用用户输入的手机号
					oilGun: this.selectedOilGun, // 使用选中的油枪
					shopName: this.stationInfo.stationName,
					provinceCode: areaCodes.provinceCode || this.stationInfo.provinceCode || this.stationInfo.provinceName,
					cityCode: areaCodes.cityCode || this.stationInfo.cityCode || this.stationInfo.cityName,
					districtCode: areaCodes.districtCode || this.stationInfo.districtCode || this.stationInfo.areaName,
					imageUrl: this.stationInfo.logo,
					address: this.stationInfo.address,
				}, (res) => {
					uni.hideLoading();
					if (res.code === 200) {
						if (selectedPayType.name == '微信支付' && res.data?.appId) {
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
										url: '/pagesExt/myOrder/index'
									})
									this.showPayPopup = false;
								},
								fail: (payErr) => {
									console.log('支付失败:', payErr);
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
							uni.showToast({
								title: '支付成功',
								icon: 'success',
								duration: 1500
							});
							uni.navigateTo({
								url: `/pagesExt/myOrder/index`
							})
							this.showPayPopup = false;
						}
					} else {
						uni.showToast({
							title: res.message || '支付失败',
							icon: 'none'
						});
					}
				}, (err) => {
					uni.hideLoading();
					uni.showToast({
						title: '网络错误',
						icon: 'none'
					});
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.flex {
		display: flex;
		align-items: center;
	}

	/* 页面基础样式 */
	.refuel-page {
		background-color: #f9f9f9;
		min-height: 100vh;
		font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", Helvetica, Arial, sans-serif;
		/* 避免内容被顶部状态栏遮挡 */
		padding-top: 0;
		box-sizing: border-box;
	}

	/* 内容容器（核心优化：添加滚动，避免被底部遮挡） */
	.content-container {
		padding: 0 20px 140px;
		/* 底部留出足够空间，防止被固定按钮遮挡 */
		// overflow-y: auto;
		/* 允许内容滚动 */
		// max-height: calc(100vh - 180px);
		/* 限制最大高度，确保能滚动 */
	}

	/* 加油站头部 */
	.station-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: #fff;
		border-radius: 12px;
		padding: 16px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
		margin: 20px 20px 10px;
		/* 调整margin，避免顶边距过大 */

		.station-info {
			display: flex;
			align-items: center;

			.station-logo {
				width: 64px;
				height: 64px;
				background-color: #eee;
				border-radius: 8px;
				margin-right: 12px;
				overflow: hidden;
			}

			.station-text {
				display: flex;
				flex-direction: column;

				.station-name {
					font-size: 17px;
					font-weight: 600;
					color: #333;
					line-height: 1.4;

				}

				.station-price {
					width: 100px;
					font-size: 15px;
					color: #E61C2C;
					margin-top: 2px;
				}
			}
		}

		.station-distance {
			font-size: 14px;
			color: #999;
		}
	}

	.address {
		display: flex;
		align-items: center;
		font-size: 15px;
		color: #666;
		margin-bottom: 20px;
		flex-wrap: wrap;
		/* 允许地址换行 */
		line-height: 1.5;

		.address-name {
			flex: 1;
			min-width: 200px;
			/* 避免地址过短 */
		}

		.go-address {
			display: flex;
			align-items: center;

			.btn-address {
				font-size: 16px;
				color: #0066cc;
			}
		}
	}

	/* 通用section样式 */
	.section {
		background: #fff;
		border-radius: 12px;
		padding: 16px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
		margin-bottom: 16px;
		/* 减小间距，节省空间 */

		.section-title {
			font-size: 15px;
			font-weight: 600;
			color: #333;
			margin-bottom: 14px;
			position: relative;
			padding-left: 4px;

			&::before {
				content: "";
				position: absolute;
				left: 0;
				top: 2px;
				width: 3px;
				height: 15px;
				background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
				border-radius: 2px;
			}
		}
	}

	/* 油号选择 */
	.oil-type-list {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;

		.oil-type-item {
			padding: 9px 16px;
			background-color: #f5f5f5;
			border-radius: 8px;
			font-size: 14px;
			color: #666;
			transition: all 0.3s;

			&.active {
				background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
				color: #fff;
			}

			&:active {
				opacity: 0.85;
			}
		}
	}

	/* 油枪选择 */
	.oil-gun-list {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;

		.oil-gun-item {
			padding: 9px 16px;
			background-color: #f5f5f5;
			border-radius: 8px;
			font-size: 14px;
			color: #666;
			transition: all 0.3s;
			min-width: 80px;

			&.active {
				background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
				color: #fff;
			}
		}
	}

	/* 升数选择 */
	.liter-container {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		align-items: center;
		padding: 5px 0;
	}

	.liter-item {
		padding: 12px 16px;
		background-color: #f5f5f5;
		border-radius: 8px;
		font-size: 14px;
		color: #666;
		transition: all 0.3s;
		display: flex;
		align-items: center;
		justify-content: center;

		&.active {
			background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
			color: #fff;
		}
	}

	.liter-input-wrap {
		flex: 1;
		min-width: 120px;
	}

	.liter-input {
		width: 100%;
		height: 44px;
		padding: 0 15px;
		border: 1px solid #e5e5e5;
		border-radius: 8px;
		font-size: 14px;
		color: #333;
		box-sizing: border-box;
		background-color: #f9f9f9;
		text-align: right;

		&::placeholder {
			color: #c9c9c9;
			font-size: 13px;
		}

		&:focus {
			border-color: #E61C2C;
			outline: none;
			background-color: #fff;
			box-shadow: 0 0 0 3px rgba(255, 77, 79, 0.1);
		}
	}

	/* 手机号输入区域（重点优化） */
	.phone-section {
		/* 增加底部间距，确保在滚动时能完全显示 */
		margin-bottom: 20px;
	}

	.phone-input-container {
		width: 100%;
		padding: 0 5px;
		box-sizing: border-box;
	}

	.phone-input {
		width: 100%;
		height: 48px;
		/* 增加高度，提升输入体验 */
		padding: 0 15px;
		border: 1px solid #e5e5e5;
		border-radius: 8px;
		font-size: 16px;
		/* 增大字体，便于输入查看 */
		color: #333;
		box-sizing: border-box;
		background-color: #f9f9f9;
		transition: all 0.3s;

		&:focus {
			border-color: #E61C2C;
			outline: none;
			background-color: #fff;
			box-shadow: 0 0 0 3px rgba(255, 77, 79, 0.1);
		}
	}

	/* 底部留白，确保最后一个元素可完全滚动到可见区域 */
	.bottom-padding {
		height: 30px;
	}

	/* 底部结算（固定定位优化） */
	.footer {
		position: fixed;
		bottom: 0;
		left: 0;
		width: 100%;
		background: #fff;
		border-top: 1px solid #f2f2f2;
		padding: 16px 20px;
		box-sizing: border-box;
		box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
		/* 限制最大宽度，在大屏幕上更美观 */
		max-width: 600px;
		left: 50%;
		transform: translateX(-50%);
		z-index: 999;

		.prices {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 12px;
		}

		.total {
			display: flex;
			align-items: center;

			text {
				font-size: 15px;
				color: #333;
			}

			.total-price {
				font-size: 17px;
				color: #E61C2C;
				font-weight: 600;
				margin-left: 6px;
			}

			.total-info {
				font-size: 15px;
				margin-left: 6px;
			}
		}

		.submit-btn {
			width: 100%;
			background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
			color: #fff;
			font-size: 16px;
			padding: 12px 0;
			border-radius: 8px;
			transition: all 0.3s;
			border: none;

			&:active {
				opacity: 0.85;
				transform: scale(0.98);
			}

			&.disabled {
				background-color: #ccc;
				/* 灰色背景 */
				color: #fff;
				cursor: not-allowed;
				/* 禁用光标样式 */
				opacity: 0.7;
				/* 轻微透明 */

				&:active {
					opacity: 0.7;
					/* 禁用点击反馈 */
					transform: none;
					/* 禁用点击缩放 */
				}
			}
		}
	}

	/* 支付方式弹窗样式 */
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
		border-top-left-radius: 16px;
		border-top-right-radius: 16px;
		padding: 20px;
		box-sizing: border-box;
	}

	.popup-title {
		font-size: 18px;
		font-weight: 600;
		color: #333;
		text-align: center;
		margin-bottom: 20px;
	}

	.pay-type-list {
		margin-bottom: 30px;

		.available {
			margin-left: 10px;
			color: #E61C2C;
			font-weight: 500;
		}
	}

	.pay-type-item {
		display: flex;
		align-items: center;
		padding: 15px 0;
		border-bottom: 1px solid #f5f5f5;

		&:last-child {
			border-bottom: none;
		}
	}

	.pay-icon {
		width: 40px;
		height: 40px;
		margin-right: 15px;
	}

	.pay-name {
		flex: 1;
		font-size: 16px;
		color: #333;
	}

	.pay-radio {
		width: 24px;
		height: 24px;
	}

	.popup-buttons {
		display: flex;
		gap: 15px;
	}

	.cancel-btn,
	.confirm-btn {
		flex: 1;
		height: 48px;
		line-height: 48px;
		font-size: 16px;
		border-radius: 8px;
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

	.fuliBao {
		
		margin: 20rpx 0;
		border-radius: 16rpx;
		padding: 30rpx 20rpx;
		background: #fff;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
		.tip1 {
			margin-bottom: 10rpx;
			justify-content: space-between;

			.left-info {
				.title {
					color: #212121;
					font-size: 30rpx;
					font-weight: bolder;
				}

				.helpInfo {
					color: #999999;
					font-size: 26rpx;
					font-weight: 500;
					margin-left: 20rpx;
				}
			}

			.amount {
				font-size: 30rpx;
				font-weight: 粗体;

				.fuli-radio {
					transform: scale(0.8);
				}
			}
		}

		.tip2 {
			color: #e61c2c;
			font-size: 24rpx;
			font-weight: 500;
		}
	}
</style>