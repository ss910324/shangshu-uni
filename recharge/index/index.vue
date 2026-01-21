<template>
	<view class="recharge-page">
		<view class="banner" style="background: linear-gradient(0deg, #fbbabc00 0%, #e83f4d 100%);">
		</view>

		<view class="phone-header">
			<uni-icons type="left" @click="navigateBack" color="#fff" size="24"></uni-icons>
		</view>


		<view class="phonr-con">
			<view class="phone-img2">
				<image :src="imgUrl + '/upload/recharge/img_2.png'"></image>
			</view>
			<view class="phone-box">
				<!-- 手机号码输入区域 -->
				<view class="phone-input-section">
					<view class="input-container flex">
						<input type="number" class="input" placeholder="请输入手机号"
							placeholder-style="color:#BBBBBB;font-size:48rpx" name="tel" v-model="phoneNumber"
							maxlength="11"></input>
						<image :src="imgUrl + '/upload/recharge/img_4.png'"></image>
					</view>
					<view class="tip" v-if="phoneError">
						<text>{{ phoneError }}</text>
					</view>
				</view>

				<!-- 充值金额选择区域 -->
				<view class="amount-section">
					<view class="amount-grid">
						<view class="amount-item" v-for="(amount, index) in defaultAmounts" :key="index"
							:class="{ selected: selectedAmount === amount.value }" @click="selectAmount(amount)">
							<text class="amount">{{ amount.value }}</text>
							<text class="unit">元</text>
						</view>
					</view>
				</view>
				<!-- <view class="tost_title">本笔话费充值将加收 X% 服务费，实付金额以订单为准。</view> -->
			</view>
			<!-- 选择运营商 -->
			<view class="pay_ment same_box">
				<view class="cost_title mb_20">选择运营商</view>
				<view class="amount-section">
					<view class="amount-grid">
						<view class="amount-item" v-for="(amount, index) in getIptype" :key="index"
							:class="act == index ?'selected':''" @click="selectCarrier(index,amount)">
							<text class="amount"
								style="font-weight: 500 !important;font-size: 30rpx !important;">{{ amount.name }}</text>
						</view>
					</view>
				</view>
			</view>
			<view class="fuliBao">
				<view class="tip1 flex">
					<view class="left-info flex">
						<view class="title">福利宝</view>
						<view v-if="selectedAmount" class="helpInfo">
							最高补贴{{(selectedAmount + (selectedAmount * sales_ratio)).toFixed(2)}}健康金(积分)</view>
						<uni-icons type="help" size="18" @click="goInfo" color="#999999"
							style="margin-top: 8rpx;"></uni-icons>
					</view>
					<view class="amount">

						<text>￥{{selectedAmount * sales_ratio}}</text>
						<radio class="fuli-radio" :checked="fuliChecked" color="#E61C2C" @click="handleRadioClick">
						</radio>

					</view>
				</view>
				<view class="tip2 red">
					将为您默认开启福利宝，此单尊享福利补贴。
				</view>
			</view>
			<!-- 优惠券 -->
			<view class="coupon-box flex" style="display: none;">
				<view class="coupon-label">优惠券</view>
				<view class="coupon-value flex" @click="openCoupon">
					<text v-if="selectedCoupon && selectedCoupon.money">
						<text class="tag">{{selectedCoupon.type_txt}}</text>
						<text class="coupon-name">减￥{{selectedCoupon.money}}</text>

					</text>
					<text class="coupon-name" v-else>{{couponTotal}}张可用</text>
					<uni-icons type="right" size="20" color="#999999"></uni-icons>
				</view>
			</view>
			<!-- 选择支付方式   -->
			<!-- <view class="pay_ment same_box ">
				<view class="cost_title">选择支付方式</view>
				<view class="pay-type-section">
					<view class="pay-type-item" v-for="(item, index) in payTypes" :key="index"
						@click="selectPayType(index)">
						<view class="pay-icon-box">
							<image class="pay-icon" :src="imgUrl + item.icon"></image>

						</view>
						<view class="pay-name">
							{{item.name}}
							<view v-if="item.name == '健康金支付'" class="balanceBox">
								<text class="gray">可用余额：</text>
								<text class="available">{{balance}}</text>
							</view>
						</view>
						<radio class="pay-radio" :checked="item.checked" color="#E61C2C"></radio>
					</view>
				</view>
			</view> -->

			<!-- 充值按钮 -->
			<view class="recharge-btn-container">
				<button class="recharge-btn" @click="handleRecharge">
					立即充值
				</button>
			</view>

			<!-- 充值说明 -->
			<view class="recharge-info" v-if="rules">
				<text v-for="(item,index) in rules" :key="index">{{item.number}}. {{item.content}}</text>

			</view>
		</view>
		<liu-drag-button bottomPx="20" right-px="30" @click="goHistory" :canDocking="false">
			<view class="btnFav flex" @click="goHistory">
				<text>充值</text>
				<text>记录</text>
			</view>

		</liu-drag-button>

		<view v-if="couponvisible" class="popup__container">
			<view class="popup__overlay" @tap.stop="handleClickMask"></view>
			<view class="popup__modal">
				<view class="popup__title">
					<text class="popup__title-text">请选择{{t('优惠券')}}</text>
					<image :src="pre_url+'/static/img/close.png'" class="popup__close" style="width:36rpx;height:36rpx"
						@tap.stop="handleClickMask" />
				</view>
				<view class="popup__content">
					<couponlist :couponlist="couponsList" @chooseCoupon="chooseCoupon" :choosecoupon="true"
						:selectedrids="selectedIds"></couponlist>
				</view>
			</view>
		</view>
		<!-- 弹窗内容 -->
		<view class="popup-content" v-if="showPopup">
			<!-- 弹窗标题 -->
			<view class="popup-title">温馨提示</view>
			<!-- 弹窗内容 -->
			<view class="popup-message">
				携号转网根据转网时间有充值失败的可能,若失败请联系客服。
			</view>
			<!-- 确认按钮 -->
			<view class="confirm-btn" @click="closePopup">
				我已同意并知晓
			</view>
		</view>
		<!-- 健康金支付弹窗 -->
		<uni-popup ref="customModal" type="center">
			<view class="custom-modal">
				<view class="modal-content">
					<text>订单总金额为：</text>
					<text class="price">¥{{(selectedAmount + (selectedAmount * sales_ratio)).toFixed(2)}}</text>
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
	import { computed } from 'vue';
import liuDragButton from '../liu-drag-button/components/liu-drag-button/liu-drag-button.vue'
	var app = getApp();
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		components: {
			liuDragButton
		},
		data() {
			return {
				showPopup: true,
				rules: [],
				fuliChecked: true,
				sales_ratio:null,
				directionStr: '垂直',
				pattern: {
					color: '#7A7E83',
					backgroundColor: '#fff',
					selectedColor: '#007AFF',
					buttonColor: '#007AFF',
					iconColor: '#fff'
				},
				fabContent: {
					text: '充值记录', // 按钮显示的文本
					iconPath: '', // 不显示图标（如需图标可配置路径）
					selectedIconPath: ''
				},
				bid: '',
				pre_url: app.globalData.pre_url,
				selectedCoupon: {},
				selectedIds: [], //已勾选的优惠券id
				couponTotal: 0, //优惠券的数量
				couponsList: [], //优惠券列表
				couponvisible: false, //优惠券弹窗
				imgUrl: baseURL,
				payTypes: [{
						icon: "/static/img/wxImg/icon_W.png",
						name: "微信支付",
						checked: true,
						type: 1
					},
					{
						icon: "/static/img/wxImg/icon_Q.png",
						name: "健康金支付",
						checked: false,
						type: 2
					}
				],
				coupons: [{
					couponname: '5元红包'
				}],
				balance: 0,
				// 手机号码相关
				phoneNumber: '',
				phoneError: '',

				// 金额相关
				defaultAmounts: [],
				selectedAmount: null,
				isCustomAmount: false,
				customAmount: '',

				selectedPayment: 'wechat',

				// 优惠信息
				showDiscount: false,
				discountAmount: 0,
				headHeigth: '',
				isRecharging: false, // 新增：标记是否正在充值
				getIptype: [],
				act: null,
				get_ip_type: null,
				recharge_id: '',
				area_code: '',
				cardid: '',
				inprice:0
			};
		},
		computed: {
			// 判断是否可以充值
			canRecharge() {
				return this.phoneNumber.length === 11 &&
					!this.phoneError &&
					this.selectedAmount !== null &&
					this.selectedAmount > 0;
			}
		},
		watch: {

			// 监听手机号变化，验证格式
			phoneNumber(newVal) {
				this.validatePhoneNumber(newVal);
			}
		},
		onLoad() {
			// 获取健康金余额
			this.getBalance();
			// 查规则

			// 获取未使用优惠券列表
			// this.getCouponList()
		},
		onShow() {
			this.getRules()
		},
		computed: {
			selectedMoney() {
				return this.selectedAmount*this.sales_ratio||0;
			}
		},
		methods: {
			// 关闭弹窗并去支付
			closePopup() {
				this.showPopup = false;
			},
			getRules() {
				var that = this;
				app.get('/api/phone/getPhoneInfo', {},
					function(res) {
						console.log('=====================', res.data.message);
						that.rules = res.data.message || []
						that.defaultAmounts = res.data.recharge_denomination || []
						that.getIptype = res.data.get_ip_type
						that.sales_ratio = Number(res.data.sales_ratio)
					})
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
			// 获取未使用优惠券列表
			getCouponList() {
				var that = this;
				app.post('ApiCoupon/phonecoupon', {
						st: 0, // 0未使用 1已使用 2已过期
						pagenum: '',
						bid: '', //商户id
						fold: 1, //是否折叠 0：不折叠 1：折叠    
					},
					function(res) {
						that.couponsList = res.data || [];
						that.couponTotal = res.data.length || 0
					})
			},
			chooseCoupon(e) {
				var couponkey = e.key;
				this.selectedCoupon = this.couponsList[couponkey]
				this.couponvisible = false;
			},
			// 优惠券选择
			openCoupon() {
				this.couponvisible = true
			},
			handleClickMask: function() {
				this.couponvisible = false;
			},
			// 选择支付方式
			selectPayType(index) {
				this.payTypes.forEach((item, i) => {
					item.checked = i === index;
				});
			},
			// 查健康金余额
			getBalance() {
				app.get('/api/member/getBalance', {}, (res) => {
					this.balance = res.code === 200 ? res.data.health_money || 0 : 0;
				}, (err) => {
					this.balance = 0;
					uni.showToast({
						title: '余额查询失败，不影响支付',
						icon: 'none'
					});
					console.error('余额接口错误：', err);
				});
			},

			// 返回上一页
			navigateBack() {
				uni.navigateBack({
					delta: 1
				});
			},
			// 充值历史
			goHistory() {
				uni.navigateTo({
					url: "/pagesExt/myOrder/index"
				})
			},
			// 限制只能输入数字（阻止非数字输入）
			onlyAllowNumber(e) {
				const keyCode = e.keyCode || e.which;
				// 允许退格键(8)、删除键(46)和数字键(48-57)
				if (!((keyCode >= 48 && keyCode <= 57) || keyCode === 8 || keyCode === 46)) {
					e.preventDefault();
				}
			},

			// 清除手机号码
			clearPhoneNumber() {
				this.phoneNumber = '';
				this.phoneError = '';
			},

			// 验证手机号码
			validatePhoneNumber(phone) {
				const cleaned = phone.replace(/\s/g, ''); // 去除空格
				if (cleaned.length === 11) {
					const reg = /^1[3-9]\d{9}$/;
					if (!reg.test(cleaned)) {
						this.phoneError = '请输入有效的手机号码';
						return false;
					} else {
						this.phoneError = '';
						return true;
					}
				} else if (cleaned.length > 0) {
					this.phoneError = '请输入11位手机号码';
					return false;
				} else {
					this.phoneError = '';
					return false;
				}
			},
			// 选择运营商
			selectCarrier(index, item) {
				this.act = index

				this.get_ip_type = item.id
				this.isRecharging = false;
			},

			// 选择充值金额
			selectAmount(amount) {
				this.selectedAmount = amount.value;
				this.recharge_id = amount.id
				this.isCustomAmount = false;
				this.customAmount = '';
			},

			// 选择支付方式
			selectPayment(method) {
				this.selectedPayment = method;
			},
			// 关闭弹窗
			closeModal() {
				this.$refs.customModal.close();

			},
			// 查询手机归属地/api/phone/phoneLocation
			getphoneLocation() {

			},
			// 检测手机号码是否能充值 /api/phone/telCheck
			ontelCheck() {
				var that = this;

			},
			// 根据手机号和面值查询商品信息 /api/phone/telQuery
			geTelQuery() {
				var that = this;

			},
			confirmPay() {
				var that = this;
				const cleanedPhone = this.phoneNumber.replace(/\s/g, '');
				const selectedPay = this.payTypes.find(item => item.checked);
				const selectedCoupon = this.selectedCoupon;
				let coupon_id = selectedCoupon.id || 0;
				app.post("/api/phone/createOrder", {
					phone: that.phoneNumber,
					inprice: that.inprice, //实际价格
					get_ip_type: that.get_ip_type, //充值卡id
					pay_type: selectedPay.type,
					recharge_id: that.recharge_id,
					area_code: that.area_code,
					cardid:that.cardid
				}, function(data) {
					that.isRecharging = false
					app.showLoading(false);
					that.closeModal(); // 失败时也关闭弹窗
					if (data.code == 200) {
						uni.showToast({
							title: '支付成功',
							icon: 'success',
							duration: 500
						});
						setTimeout(function() {
							uni.navigateTo({
								url: "/pagesExt/myOrder/index"
							})
						}, 1000)
					} else {
						uni.showToast({
							title: data.message,
							icon: 'none',
						});
					}
				})
			},
			// 处理充值
			async handleRecharge() {
				if (this.isRecharging) {
					return;
				}
				this.isRecharging = true;
				if (!this.phoneNumber) {
					uni.showToast({
						title: '请输入手机号码',
						icon: 'none'
					});
					this.isRecharging = false;
					return;
				}
				// 验证手机号
				const cleanedPhone = this.phoneNumber.replace(/\s/g, '');
				if (!this.validatePhoneNumber(cleanedPhone)) {
					this.isRecharging = false;
					return;
				}
				let selectedAmount = this.selectedAmount; //支付方式
				if (!selectedAmount) {
					uni.showToast({
						title: '请选择充值金额',
						icon: 'none'
					});
					this.isRecharging = false;
					return;
				}
				// const selectedPay = this.payTypes.find((item) => item.checked);
				// // 显示加载中
				// if (!selectedPay) {
				// 	uni.showToast({
				// 		title: '请选择支付方式',
				// 		icon: 'none'
				// 	});
				// 	this.isRecharging = false;
				// 	return;
				// }
				let selectedCoupon = this.selectedCoupon;
				let coupon_id = selectedCoupon.id || 0;

				if (!this.get_ip_type) {
					uni.showToast({
						title: '请选择运营商',
						icon: 'none'
					});
					this.isRecharging = false;
					return
				}
				console.log('======================================', this.get_ip_type);

				uni.showLoading({
					title: '处理中...',
					mask: true // 关键：添加遮罩，防止被覆盖
				});

				var that = this;
				app.get('/api/phone/phoneLocation', {
					phone: that.phoneNumber,
					get_ip_type: that.get_ip_type
				}, (res) => {
					if (res.code == 200) {
						// area_code:res.data.area_code
						that.area_code = res.data.area_code
						app.post('/api/phone/telCheck', {
							phone: that.phoneNumber,
							get_ip_type: that.get_ip_type,
							recharge_id: that.recharge_id
						}, (res1) => {
							if (res1.code == 200) {
								app.post('/api/phone/telQuery', {
									phone: that.phoneNumber,
									recharge_id: that.recharge_id,
									get_ip_type: that.get_ip_type, //充值卡id
								}, (res2) => {
									if (res2.code == 200) {
										that.cardid = res2.data.cardid
										that.inprice = res2.data.inprice
										// that.selectedAmount = res2.data.pay_price
										// 预下单
										app.post("/api/phone/createOrder", {
												phone: that.phoneNumber,
												inprice: that.inprice,
												get_ip_type: that.get_ip_type, //充值卡id
												recharge_id: that.recharge_id,
												area_code: that.area_code,
												cardid:that.cardid
											}, function(data) {
												console.log(data,'data+++++++++++++');
												if(data.code == 200){
													that.isRecharging = false
													const orderNo = data.data.order_no;
													uni.hideLoading()
													uni.navigateTo({
														url: `/shopEx/components/cashier/cashier?order_no=${encodeURIComponent(orderNo)}`+
															`&goods_price=${encodeURIComponent(that.selectedAmount || 0)}` +
															`&fuli_bao_amount=${encodeURIComponent(that.selectedMoney || 0)}`+
															`&org_table=${encodeURIComponent('phone_order')}`
													});
												}else{
													uni.showToast({
														title: data.message,
														icon: 'none',
													});
												}
												
											})
										// if (selectedPay.type == 1) {
										// 	// 微信支付
										// 	app.post("/api/phone/createOrder", {
										// 		phone: that.phoneNumber,
										// 		inprice: that.inprice,
										// 		get_ip_type: that.get_ip_type, //充值卡id
										// 		recharge_id: that.recharge_id,
										// 		area_code: that.area_code,
										// 		cardid:that.cardid
										// 	}, function(data) {
										// 		that.isRecharging = false
										// 		uni.hideLoading()
										// 		// if (data.code == 200) {
										// 		// 	uni.requestPayment({
										// 		// 		provider: 'wxpay',
										// 		// 		nonceStr: data.data.nonceStr,
										// 		// 		package: data.data.package,
										// 		// 		paySign: data.data.paySign,
										// 		// 		timeStamp: data.data.timeStamp,
										// 		// 		signType: data.data.signType,
										// 		// 		success: (payRes) => {
										// 		// 			uni.hideLoading();
										// 		// 			uni.showToast({
										// 		// 				title: '支付成功',
										// 		// 				icon: 'success',
										// 		// 				duration: 500
										// 		// 			});

										// 		// 			setTimeout(
										// 		// 				function() {
										// 		// 					uni.navigateTo({
										// 		// 						url: "/pagesExt/myOrder/index"
										// 		// 					})
										// 		// 				}, 1000)
										// 		// 		},
										// 		// 		fail: (payErr) => {
										// 		// 			console.log(
										// 		// 				'支付失败:',
										// 		// 				payErr);
										// 		// 			uni
										// 		// 		.hideLoading();
										// 		// 			if (payErr
										// 		// 				.errMsg ===
										// 		// 				'requestPayment:fail cancel'
										// 		// 			) {
										// 		// 				uni.showToast({
										// 		// 					title: '支付已取消',
										// 		// 					icon: 'none'
										// 		// 				});
										// 		// 			} else {
										// 		// 				uni.showToast({
										// 		// 					title: '支付失败，请重试',
										// 		// 					icon: 'none'
										// 		// 				});
										// 		// 			}
										// 		// 		}
										// 		// 	})

										// 		// } else {
										// 		// 	uni.showToast({
										// 		// 		title: data.message,
										// 		// 		icon: 'none'
										// 		// 	});
										// 		// }
										// 	})
										// } else {
										// 	that.isRecharging = false
										// 	uni.hideLoading();
										// 	// 福利宝支付
										// 	that.$refs.customModal.open();
										// }
									} else {
										uni.showToast({
											title: res2.message,
											icon: 'none'
										});
									}
								}, (err) => {
									console.error('获取任务失败', err);
								});

							} else {
								uni.showToast({
									title: res1.message,
									icon: 'none'
								});
							}
						}, (err) => {
							console.error('获取任务失败', err);
						});
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						});
					}
				}, (err) => {
					console.error('获取任务失败', err);
				});
				// 检验是否可充值
				// app.post("three.ApiPhoneAddMoney/telCheck", {
				// 	phone: cleanedPhone,
				// 	cardnum: selectedAmount
				// }, function(data) {
				// 	if (data.code == 200) {
				// 		data = data.data;
				// 		if (data.code == 200) {
				// 			// 检验运营商
				// 			app.post("three.ApiPhoneAddMoney/telQuery", {
				// 				phone: cleanedPhone,
				// 				cardnum: selectedAmount
				// 			}, function(data) {
				// 				if (data.code == 200) {
				// 					data = data.data;
				// 					if (data.code == 200) {
				// 						let product_id = data.data.cardid;
				// 						that.productId = product_id
				// 						// 预下单
				// 						if (selectedPay.type == 1) {
				// 							// 微信支付
				// 							app.post("three.ApiPhoneAddMoney/phoneOrder", {
				// 								phone: cleanedPhone,
				// 								cardnum: selectedAmount,
				// 								product_id: product_id, //充值卡id
				// 								pay_type: selectedPay.type,
				// 								coupon_id: coupon_id
				// 							}, function(data) {
				// 								that.isRecharging = false
				// 								app.showLoading(false);
				// 								if (data.code == 200) {
				// 									uni.requestPayment({
				// 										provider: 'wxpay',
				// 										nonceStr: data.data
				// 											.nonceStr,
				// 										package: data.data.package,
				// 										paySign: data.data.paySign,
				// 										timeStamp: data.data
				// 											.timeStamp,
				// 										signType: data.data
				// 											.signType,
				// 										success: (payRes) => {
				// 											uni.hideLoading();
				// 											uni.showToast({
				// 												title: '支付成功',
				// 												icon: 'success',
				// 												duration: 500
				// 											});

				// 											setTimeout(
				// 												function() {
				// 													uni.navigateTo({
				// 														url: "/pagesExt/myOrder/index"
				// 													})
				// 												}, 1000)
				// 										},
				// 										fail: (payErr) => {
				// 											console.log(
				// 												'支付失败:',
				// 												payErr);
				// 											uni.hideLoading();
				// 											if (payErr
				// 												.errMsg ===
				// 												'requestPayment:fail cancel'
				// 											) {
				// 												uni.showToast({
				// 													title: '支付已取消',
				// 													icon: 'none'
				// 												});
				// 											} else {
				// 												uni.showToast({
				// 													title: '支付失败，请重试',
				// 													icon: 'none'
				// 												});
				// 											}
				// 										}
				// 									})

				// 								} else {
				// 									app.error(data.msg);
				// 								}
				// 							})
				// 						} else {
				// 							that.isRecharging = false
				// 							uni.hideLoading();
				// 							// 福利宝支付
				// 							that.$refs.customModal.open();
				// 						}

				// 					} else {
				// 						that.isRecharging = false
				// 						app.showLoading(false);
				// 						app.error(data.msg);
				// 					}
				// 				} else {
				// 					that.isRecharging = false
				// 					app.showLoading(false);
				// 					app.error(data.msg);
				// 				}
				// 			});
				// 		} else {
				// 			that.isRecharging = false
				// 			app.showLoading(false);
				// 			app.error(data.msg);
				// 		}
				// 	} else {
				// 		that.isRecharging = false
				// 		app.showLoading(false);
				// 		app.error(data.msg);
				// 	}
				// });

			}



		}
	};
</script>

<style scoped lang="scss">
	.mb_20 {
		margin-bottom: 20rpx;
	}
	.tost_title{
		color: #ff0000;
		font-size: 20rpx;
		padding-top: 16rpx;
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
		z-index: 22;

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
			text-indent: 2em;
			/* 2em 对应 2 个字的宽度 */
			margin-bottom: 2px;
			text-align: left;
		}

		/* 确认按钮样式（红色） */
		.confirm-btn {
			width: 100%;
			padding: 13px 0 0px 0;
			color: #ff0000;
			border: none;
			font-size: 16px;
			cursor: pointer;
			text-align: center;
			transition: background-color 0.3s;
		}
	}

	.flex {
		display: flex;
		align-items: center;
	}

	.banner {
		position: absolute;
		width: 100%;
		height: 500rpx;
	}

	/* 基础样式 */
	.recharge-page {
		width: 100%;
		min-height: 100vh;
		position: relative;
	}

	.phone-header {
		position: absolute;
		top: 7%;
		left: 1%;
		// font-weight: bold;
		// position: relative;
		z-index: 999999;
		padding: 10rpx;
		margin-right: 10rpx;
		/* 确保点击区域足够大 */
		min-width: 60rpx;
		min-height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	// 优惠券
	.coupon-box {
		margin: 20rpx 0;
		border-radius: 16rpx;
		padding: 30rpx 40rpx;
		background: #fff;
		justify-content: space-between;

		.coupon-value {
			.tag {
				background: rgba(230, 28, 44, 0.1);
				color: #E61C2C;
				padding: 2rpx 10rpx;
				border-radius: 8rpx;
				margin-right: 20rpx;
			}

			.coupon-name {
				color: #E61C2C;
				font-weight: 500;
			}
		}
	}

	.phonr-con {
		width: 100%;
		position: absolute;
		top: 11%;
		padding: 20rpx;
		padding: 20rpx;

		.phone-img2 {
			width: 100%;

			height: 160rpx;

			image {
				width: 100%;
				height: 160rpx;
			}
		}

		.phone-box {
			background-color: #ffffff;
			padding: 40rpx;
			margin-top: 20rpx;
			border-radius: 16rpx;

			.phone-input-section {
				margin-bottom: 30rpx;

				.input-container {
					display: flex;
					align-items: center;
					height: 80rpx;

					input {
						flex: 1;
						height: 100%;
						font-size: 48rpx;
						color: #212121;
						border: none;
					}

					image {
						width: 48rpx;
						height: 48rpx;
					}
				}

				.tip {
					display: flex;
					align-items: center;
					margin-top: 15rpx;
					font-size: 26rpx;
					color: #ff4d4f;
				}

				.icon-warning {
					font-size: 26rpx;
					margin-right: 8rpx;
				}
			}
		}
	}

	.fuliBao {
		margin: 20rpx 0;
		border-radius: 16rpx;
		padding: 30rpx 40rpx;
		background: #fff;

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

	.discount-info {
		color: #999999;
		justify-content: flex-end;
	}

	.recharge-info {
		background: #fff;
		color: #999999;
		padding: 30rpx 40rpx;
		border-radius: 16rpx;

		margin: 20rpx 0;
		line-height: 1.8;
		font-weight: 500;
		display: flex;
		flex-direction: column;
	}

	.amount-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 20rpx;
	}

	.amount-item {
		width: 30%;
		height: 100rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		vertical-align: middle;
		border: 2rpx solid #eeeeee;
		border-radius: 10rpx;
		font-size: 44rpx;
		color: #333333;
		box-sizing: border-box;
		background-color: #ffffff;
	}

	.selected {
		border-color: #ff4d4f;
		color: #ff4d4f;
	}

	.amount {
		margin-right: 5rpx;
		font-weight: bolder;

	}

	.unit {
		font-size: 28rpx;
	}

	.custom-amount input {
		width: 80%;
		height: 80%;
		text-align: center;
		font-size: 32rpx;
		font-weight: 500;
		color: #333333;
	}

	/* 支付方式选择区域 */
	.payment-section {
		background-color: #ffffff;
		padding: 30rpx;
		margin-top: 20rpx;
	}

	/* 充值按钮 */
	.recharge-btn-container {
		padding: 20rpx 30rpx;
		color: #ffffff;
		background-color: #ffffff;
		text-align: center;

		.recharge-btn {
			width: 100%;
			height: 100rpx;
			margin-bottom: 20rpx;

			line-height: 100rpx;
			background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
			font-size: 32rpx;
			font-weight: 500;
			border-radius: 24rpx;
			border: none;
			color: #ffffff;
		}

		.discount-text {
			color: #999999;
			font-size: 24rpx;
			margin-top: 20rpx;
		}

	}

	/* 底部提示 */
	.footer-tip {
		margin-top: 20rpx;
		padding: 0 30rpx;
	}

	.footer-tip text {
		font-size: 24rpx;
		color: #999999;
	}

	.pay_ment {
		background: #fff;
		padding: 30rpx 40rpx 30rpx;
		border-radius: 16rpx;

		.cost_title {
			font-size: 30rpx;
			font-weight: bolder;
		}



		/* 支付方式选择区域样式 */
		.pay-type-section {
			background-color: #fff;
			padding: 20rpx 0 0;
			border-radius: 16rpx;
		}

		.pay-type-item:nth-last-child(1) {
			border-bottom: 0 !important;
		}

		.pay-type-item {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 16rpx;
			padding: 16rpx 0;
			border-bottom: 1px solid #f5f5f5;
		}

		.pay-icon-box {
			border-radius: 50%;
		}

		.pay-icon {
			width: 44rpx;
			height: 44rpx;
			margin-right: 18rpx;
		}

		.pay-name {
			flex: 1;
			font-size: 28rpx;
			color: #212121;

			.balanceBox {
				margin-top: 20rpx;

				.available {
					color: #FF8812;
				}

				.gray {
					color: #666666;
				}
			}

		}

		.pay-radio {
			transform: scale(0.8);
		}
	}

	.btnFav {
		flex-direction: column;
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