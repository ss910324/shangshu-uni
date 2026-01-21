<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img">
			</image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">订单详情</text>
			</view>
		</view>
		<view class="ticket_info"
			:style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44+bottomGeight)+'px);'">

			<!-- 订单状态-已取消 -->
			<view class="order_status flex" v-if="orderDetail.status == 5">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_8.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">已取消</text>
						<text class="flex">主动取消订单，交易已关闭</text>
					</view>
				</view>
			</view>
			<!-- 订单状态-待支付 -->
			<view class="order_status flex" v-else-if="orderDetail.status == 0">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_9.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">待支付 ￥{{orderDetail.pay_price}}</text>
						<text class="flex">请尽快支付订单</text>
					</view>
				</view>
				<!-- 	<view class="status_right">
					<text>支付剩余</text>
					<text>{{countdown}}</text>
				</view> -->
			</view>
			<!-- 订单状态-已出票 -->
			<view class="order_status flex" v-else-if="orderDetail.status == 2">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_9.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">已出票</text>
						<text class="flex">出票成功</text>
					</view>
				</view>
			</view>
			<view class="ticket_list">
				<view class="list_item">

					<view class="list_title">
						<text>航班信息</text>

					</view>
					<view class="air_info">
						<view class="air_title flex">
							<view class="air_city">
								<text>{{orderDetail.air_order_flights.from_city_name}}</text>-<text>{{orderDetail.air_order_flights.to_city_name}}</text>
							</view>
							<view class="air_time">
								<!-- 出发时间：固定显示「MM-DD HH:mm」 -->
								<text>{{ formatFlightTime(orderDetail.air_order_flights.from_date_time) }}</text>
								<text class="mx-2">至</text>
								<text>{{ isCrossDay(orderDetail.air_order_flights.from_date_time, orderDetail.air_order_flights.to_date_time) 
								    ? formatFlightTime(orderDetail.air_order_flights.to_date_time) 
								    : formatFlightTime(orderDetail.air_order_flights.to_date_time, false) 
								}}</text>
							</view>
						</view>
						<view class="air_componey flex">
							<image :src="orderDetail.createDataJson.flights[0].airline_logo_url" mode=""></image>
							<view class="flex">
								<text>{{orderDetail.air_order_flights.airline_company}}</text> <text> | </text>
								<text>{{orderDetail.air_order_flights.flight_no}}</text><text> | </text>
								<text>{{orderDetail.air_order_flights.fly_duration}}</text>
							</view>

						</view>
						<view class="item_line1 flex">

							<view class="flex line_view">
								<text
									class="text_time">{{formatTime(orderDetail.air_order_flights.from_date_time)}}</text>
								<view class="flex">
									<text
										class="text_name">{{orderDetail.air_order_flights.from_airport_name}}{{orderDetail.air_order_flights.from_terminal}}</text>
								</view>
							</view>
							<view class="flex line_view line_time">
								<image :src="imgUrl + '/upload/airticket/flyline.png'" class="plane-icon"></image>
							</view>
							<view class="flex line_view">
								<text class="text_time">{{formatTime(orderDetail.air_order_flights.to_date_time)}}</text>
								<view class="flex">
									<text
										class="text_name">{{orderDetail.air_order_flights.to_airport_name}}{{orderDetail.air_order_flights.to_terminal}}</text>
								</view>
							</view>
						</view>
					</view>

				</view>
				<view class="list_item">
					<view class="list_title">
						<text>出行信息</text>
					</view>
					<view class="list_li flex">
						<view class="list_li_label">乘机人</view>
						<view class="list_li_value">
							<view class="list_passenger" v-for="(item2,index2) in orderDetail.air_order_passengers">
								<text>{{item2.name}}</text>
								<text>{{item2.card_no}}</text>
								<text class="tag" v-if="orderDetail.status == 3">{{item2.psg_status_name}}</text>
							</view>
						</view>
					</view>
					<view class="list_li flex">
						<view class="list_li_label">联系人</view>
						<view class="list_li_value">{{orderDetail.contact_name}}</view>
					</view>
					<view class="list_li flex">
						<view class="list_li_label">联系电话</view>
						<view class="list_li_value">{{orderDetail.contact_mobile}}</view>
					</view>
				</view>
				<view class="list_item">
					<view class="list_title">
						<text>订单信息</text>
					</view>

					<view class="list_li flex">
						<view class="list_li_label">下单时间</view>
						<view class="list_li_value">{{orderDetail.created_at == null || orderDetail.created_at == ''? '未支付':orderDetail.created_at}}</view>
					</view>
					<view class="list_li flex">
						<view class="list_li_label">订单编号</view>
						<view class="list_li_value">{{orderDetail.order_number}}</view>
					</view>
				</view>
			</view>

			<!-- 选择支付方式   -->
			<view class="pay_ment same_box " v-if="false">
				<view class="cost_title">选择支付方式</view>
				<view class="pay_ment_view flex">
					<view class="flex ment_left">
						<image :src="imgUrl + '/upload/train_ticket/order/icon_W.png'" mode=""></image>
						<text>微信支付</text>
					</view>
					<view class="ment_right">
						<image v-if="payTypes == 0" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode="">
						</image>
						<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode="" @click="onChoosepay(0)">
						</image>
					</view>
				</view>
				<view class="pay_ment_view flex">
					<view class="flex ment_left">
						<image :src="imgUrl + '/upload/train_ticket/order/icon_Q.png'" mode=""></image>
						<view class="flex left_cent">
							<text class="color1">健康金支付</text>
							<view class="flex balance">
								<text class="color2">可用余额：</text>
								<text class="color3">{{balance}}</text>
							</view>
						</view>
					</view>
					<view class="ment_right">
						<image v-if="payTypes == 1" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode="">
						</image>
						<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode="" @click="onChoosepay(1)">
						</image>
					</view>
				</view>
			</view>
		</view>

		<!-- 订单状态待支付 支付按钮 -->
		<view class="the_btn2 flex page_btn" v-if="orderDetail.status == 0">
			<view class="flex">
				<text class="flex" @click="onDelete">取消订单</text>
				<text class="flex" @click="onPay">立即支付</text>
			</view>
		</view>

		<view class="the_btn2 flex page_btn" v-if="orderDetail && orderDetail.status == 3 && orderDetail.is_apply_refund != 1"  @click="showRefundModal">
			<view class="flex">
				<text class="flex">申请退款</text>
			</view>
		</view>
		<!-- 退款申请弹窗 -->
		<view class="refund-modal" v-if="refundModalVisible" @click="hideRefundModal">
			<view class="refund-modal-content" @click.stop>
				<view class="refund-modal-header">
					<text class="refund-modal-title">申请退款</text>
					<text class="refund-modal-close" @click="hideRefundModal">×</text>
				</view>

				<view class="refund-form">
					<!-- 退款类型 -->
					<view class="form-item">
						<text class="form-label">退款类型</text>
						<picker mode="selector" :value="refundTypeIndex" :range="refundTypeOptions" range-key="label"
							@change="onRefundTypeChange">
							<view class="picker-input">
								<text class="picker-text">{{ refundTypeOptions[refundTypeIndex].label }}</text>
								<text class="picker-arrow">▼</text>
							</view>
						</picker>
					</view>


					<!-- 退款原因 -->
					<view class="form-item">
						<text class="form-label">退款原因</text>
						<textarea class="reason-input" v-model="refundReason" placeholder="请输入退款原因"
							maxlength="200"></textarea>
					</view>

					<!-- 操作按钮 -->
					<view class="refund-actions">
						<view class="refund-btn cancel" @click="hideRefundModal">
							<text class="refund-btn-text">取消</text>
						</view>
						<view class="refund-btn submit" @click="submitRefund">
							<text class="refund-btn-text">提交申请</text>
						</view>
					</view>
				</view>
			</view>
		</view>
		<!-- 余额支付二次确认弹框 -->
		<uni-popup ref="customModal" type="center">
			<view class="custom-modal">
				<view class="modal-content">
					<text>订单总金额为：</text>
					<text class="price">¥{{orderDetail.pay_price}}</text>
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
	export default {
		data() {
			return {
				countdown: '10分00秒', // 初始倒计时显示
				isTimeout: false, // 是否超时标记
				timer: null, // 定时器实例（用于停止倒计时）
				refundTypeOptions: [{
						value: '1',
						label: '自愿退票'
					},
					// {
					// 	value: '10',
					// 	label: '非自愿退票'
					// },
				],
				refundTypeIndex: 0,
				applyTypeIndex: 0,
				refundReason: '',
				refundModalVisible: false,
				pre_url: app.globalData.pre_url,
				balance: 0,
				paymentAmount: 102.90,
				orderInfo: {
					type: '国内机票订单',
					originalPrice: 0,
					serviceFee: 0
				},
				selectedPaymentMethod: 'wechat',
				// 从上一页传递的完整订单数据
				orderData: null,
				flightInfo: null,
				passengers: [],
				contactPhone: '',
				paymentParams: null,
				// 新增字段
				orderId: '',
				loading: false,
				imgUrl: baseURL,
				headHeigth: '',
				bottomGeight: '',
				payTypes: 0,
				tostShow: false,
				orderNo: '',
				orderDetail: '',
				timeupSecond: null,
				minutes: 0,
				seconds: 0,
				countdown: '10:00', // 初始倒计时显示
				timer: null, // 定时器
				setTimer: null,
				percentage: 0, //百分比数字
				targetNumber: 99, // 目标数值
				duration: 6000, // 动画持续时间(毫秒)
				animationFrame: null

			}
		},
		onReady() {
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			uni.createSelectorQuery().select('.page_btn').boundingClientRect(data => {
				this.bottomGeight = data.height
				console.log(data)
			}).exec()

		},
		onShow() {
		},
		// 页面销毁时清除定时器（防止内存泄漏）
		onUnload() {
			clearInterval(this.timer);
		},
		onLoad(options) {
			if (options.id) {
				this.orderId = options.id
				this.getOrderdetail();
				this.getBalance();
			} else {
				uni.showToast({
					title: '缺少订单ID',
					icon: 'none'
				})
				setTimeout(() => {
					uni.navigateBack()
				}, 1500)
			}
		},

		// 监听下拉刷新动作（UniApp 原生生命周期）
		onPullDownRefresh() {
			uni.showLoading({
				title: '请稍后...'
			})
			console.log("用户触发了下拉刷新");
			// 执行数据刷新逻辑（重置页码 + 重新请求数据）
			this.getOrderdetail();
		},

		methods: {
			// 退款类型选择
			onRefundTypeChange(e) {
				this.refundTypeIndex = e.detail.value
			},

			// 显示退款弹窗
			showRefundModal() {
				if (!this.orderDetail) {
					uni.showToast({
						title: '订单数据异常',
						icon: 'none'
					})
					return
				}
				this.refundModalVisible = true
			},
			// 隐藏退款弹窗
			hideRefundModal() {
				this.refundModalVisible = false
				// 重置表单数据
				this.refundTypeIndex = 0
				this.applyTypeIndex = 0
				this.refundReason = ''
			},

			// 退款类型选择
			onRefundTypeChange(e) {
				this.refundTypeIndex = e.detail.value
			},

			// 申请类型选择
			onApplyTypeChange(e) {
				this.applyTypeIndex = e.detail.value
			},

			// 提交退款申请
			submitRefund() {
				let that = this
				// 验证表单
				if (!that.refundReason) {
					uni.showToast({
						title: '请输入退款原因',
						icon: 'none'
					})
					return
				}

				// 构建请求参数
				const params = that.buildRefundParams()
				if (!params) {
					uni.showToast({
						title: '构建退款参数失败',
						icon: 'none'
					})
					return
				}

				// 显示加载状态
				uni.showLoading({
					title: '提交中...'
				})

				// 调用退款API
				app.post('/api/flight/applyRefund', params, (res) => {
					uni.hideLoading()

					if (res.code === 200) {
						uni.showToast({
							title: '退款申请已提交',
							icon: 'success'
						})
						that.hideRefundModal()
						// 刷新订单详情
						that.getOrderdetail()
					} else {
						uni.showToast({
							title: res.message || '提交失败',
							icon: 'none'
						})
					}
				}, (err) => {
					uni.hideLoading()
					console.error('提交退款申请失败:', err)
					uni.showToast({
						title: '网络错误，请重试',
						icon: 'none'
					})
				})
			},

			// 构建退款请求参数
			buildRefundParams() {
				try {
					const orderData = this.orderDetail
					const createDataJson = orderData.createDataJson || {}
					const orders = createDataJson.orders || {}
					const passengers = orderData.air_order_passengers || []
					// 假设 air_order_passengers 是包含乘客信息的数组
					const passengerIds = orderData.air_order_passengers ?
						orderData.air_order_passengers.map(passenger => passenger?.id || '').filter(Boolean) : [];
					return {
						third_order_number: orderData.third_order_number,
						order_number: orderData.order_number, //订单号
						refund_type: this.refundTypeOptions[this.refundTypeIndex].value, //退票类型：1=自愿退票，10=非自愿退票
						refund_reason: this.refundReason.trim(), //退款原因
						refund_flight_nos: [orderData.air_order_flights.flight_no], //要退的航班号
						involuntary_prove_urls: [], //退款截图
						refund_flights_ids: [orderData.air_order_flights.id], //退款的航班ids
						refund_passengers_ids: passengerIds //退票乘客ids
					}
				} catch (error) {
					console.error('构建退款参数失败:', error)
					return null
				}
			},

		// 格式化时间（仅保留时分）
			formatTime(timeStr) {
				if (!timeStr || typeof timeStr !== 'string') return '';

				// 提取时间部分
				const timePart = timeStr.split(' ')[1] || timeStr;

				// 确保是HH:MM:SS格式后再截取
				if (/^\d{2}:\d{2}:\d{2}$/.test(timePart)) {
					return timePart.slice(0, 5);
				}

				// 如果格式不符合，尝试用Date对象解析
				const date = new Date(timeStr);
				if (!isNaN(date.getTime())) {
					return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
				}

				return '';
			},
			// 格式化时间：将完整时间字符串转为「MM-DD HH:mm」或「HH:mm」
			formatFlightTime(timeStr, isShowDate = true) {
				// 处理不同格式的时间字符串（统一转为标准 Date 可识别的格式）
				const normalizedTime = timeStr.replace(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1-$2-$3 $4:$5');
				const date = new Date(normalizedTime);

				// 补零函数（确保单位数显示为两位数，如 9→09）
				const padZero = (num) => num.toString().padStart(2, '0');

				const month = padZero(date.getMonth() + 1); // 月份从 0 开始，需 +1
				const day = padZero(date.getDate());
				const hour = padZero(date.getHours());
				const minute = padZero(date.getMinutes());

				// 按需返回格式：显示日期则「MM-DD HH:mm」，不显示则「HH:mm」
				return isShowDate ? `${month}-${day} ${hour}:${minute}` : `${hour}:${minute}`;
			},

			// 判断出发/到达是否跨天（跨天则到达时间需显示日期）
			isCrossDay(fromTime, toTime) {
				const normalizedFrom = fromTime.replace(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1-$2-$3 $4:$5');
				const normalizedTo = toTime.replace(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1-$2-$3 $4:$5');

				const fromDate = new Date(normalizedFrom).toDateString(); // 提取「年-月-日」（如 "Thu Sep 19 2024"）
				const toDate = new Date(normalizedTo).toDateString();

				return fromDate !== toDate; // 不同则跨天
			},
			// 查健康金余额
			getBalance() {
				app.post('/api/flight/getBalance', {}, (res) => {
					this.balance = res.code === 200 ? Number(res.data) || 0 : 0;
				}, (err) => {
					this.balance = 0;
					uni.showToast({
						title: '余额查询失败，不影响支付',
						icon: 'none'
					});
					console.error('余额接口错误：', err);
				});
			},
			// 取消订单
			onDelete() {
				const that = this
				uni.showModal({
					title: '取消订单',
					content: '订单取消后无法恢复，确认取消改订单吗？',
					showCancel: true,
					success: function(res) {
						if (res.confirm) {
							app.post('/api/flight/cancelOrder', {
								order_number: that.orderDetail.order_number
							}, (res) => {
								if (res.code == 200) {
									uni.showToast({
										title: '取消成功！',
										icon: 'none'
									})
									setTimeout(() => {
										that.getOrderdetail()
									}, 1000)
								} else {
									uni.showToast({
										title: res.message,
										icon: 'none'
									})
									return
								}
							}, function(err) {
								console.error('获取配置失败', err)
							})
						}
					}
				});


			},
			closeModal() {
				this.$refs.customModal.close();
			},
			confirmPay(){
				// 防重复点击处理
				if (this.loading) {
					return
				}
				
				this.loading = true
				app.post('/api/flight/autoPay', {
					pay_type: 2,
					order_id: this.orderId
				
				}, (res) => {
					this.tostShow = false
					this.loading = false
					if (res.code == 200) {
						uni.showToast({
							title: '支付成功！',
							icon: 'success'
						})
						setTimeout(() => {
							uni.navigateBack()
						}, 1000)
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						})
						return
					}
				}, (err) => {
					this.loading = false
					console.error('获取配置失败', err)
				})
			},
			// 点击支付
			onPay() {
				uni.navigateTo({
					url: `/shopEx/components/cashier/cashier?order_no=${encodeURIComponent(this.orderDetail.order_no)}` +
						`&goods_price=${encodeURIComponent(this.orderDetail.total_pay_price || 0)}` +
						`&org_table=${encodeURIComponent('flight_order')}`  
					+`&coupon_amount=${encodeURIComponent(this.orderDetail.coupon_amount || 0)}`+
					`&coupon_id=${encodeURIComponent(this.orderDetail.member_coupon_id||0 )}`
				});
				// if (this.payTypes == 0) {
				// 	// 微信支付 
				// 	app.post('/api/flight/autoPay', {
				// 		pay_type: 1,
				// 		order_id: this.orderId
				// 	}, (res) => {
				// 		if (res.code == 200) {
				// 			uni.requestPayment({
				// 				provider: 'wxpay',
				// 				timeStamp: res.data.timeStamp,
				// 				nonceStr: res.data.nonceStr,
				// 				package: res.data.package,
				// 				signType: "RSA",
				// 				paySign: res.data.paySign,
				// 				success: function(res) {
				// 					uni.showToast({
				// 						title: '支付成功',
				// 						icon: 'success'
				// 					});
				// 					setTimeout(() => {
				// 						uni.navigateBack()
				// 					}, 1000)
				// 				},
				// 				fail: function(res) {
				// 					//支付失败的操作
				// 					let message = '支付失败';
				// 					if (res.errmessage == 'requestPayment:fail cancel') {
				// 						message = '用户取消支付';
				// 					}
				// 				}
				// 			});
				// 		} else {
				// 			uni.showToast({
				// 				title: res.message,
				// 				icon: 'none'
				// 			})
				// 			return
				// 		}
				// 	}, function(err) {
				// 		console.error('获取配置失败', err)
				// 	})

				// } else if (this.payTypes == 1) {
				// 	this.$refs.customModal.open();
				// }
			},
			getOrderdetail() {
				app.post('/api/flight/orderdetail', {
					id: this.orderId
				}, (res) => {
					if (res.code == 200) {
						this.orderDetail = res.data
						setTimeout(() => {
							uni.hideLoading()
						}, 2000)

					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						})
						return
					}
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			// 点击改签
			onChangeticket() {
				uni.navigateTo({
					url: '/shopEx/trainTicket/order/Changeselectrain'
				})
			},
			onClose() {
				this.$refs.popup.close()
			},
			// 选择支付类型
			onChoosepay(index) {
				this.payTypes = index
			},

			onBack() {
				uni.navigateBack()
			},
		},

	}
</script>

<style lang="scss" scoped>
	.dot {
		width: 10rpx;
		height: 10rpx;
		background-color: #FFF;
		/* 点颜色，可自定义 */
		border-radius: 50%;
		margin: 0 5rpx;
		opacity: 0.3;
		/* 初始透明度 */
		margin-bottom: 24rpx;
	}

	/* 定义跳动动画 */
	@keyframes dot-jump {

		0%,
		100% {
			opacity: 0.3;
			transform: scale(1);
		}

		50% {
			opacity: 1;
			transform: scale(1.2);
		}

		/* 放大增强跳动感 */
	}

	/* 为每个点应用动画，并设置延迟 */
	.dot:nth-child(1) {
		animation: dot-jump 1.2s infinite;
	}

	.dot:nth-child(2) {
		animation: dot-jump 1.2s infinite 0.4s;
		/* 延迟0.4秒 */
	}

	.dot:nth-child(3) {
		animation: dot-jump 1.2s infinite 0.8s;
		/* 延迟0.8秒 */
	}

	.flex {
		display: flex;
		align-items: center;
	}

	.color1 {
		color: #333333;
	}

	.color2 {
		color: #999999;
	}

	.color3 {
		color: #FF8812;
	}

	.to_login {
		.info_header {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			color: #fff;
			
			.header_title {
				position: relative;
				z-index: 22;
				font-size: 36rpx;
				padding: 24rpx 20rpx;

				image {
					width: 40rpx;
					height: 40rpx;
				}

				text {
					margin: auto;
				}
			}

			.top_img {
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				z-index: 0;
			}
		}

		.the_btn {
			position: fixed;
			z-index: 2;
			bottom: 0;
			left: 0;
			width: 100%;
			height: 120rpx;
			opacity: 1;
			background: #fbfdff;
			backdrop-filter: blur(0);
			padding: 0 30rpx;

			view {
				justify-content: space-between;
				color: #ffffff;
				font-size: 30rpx;
				border-radius: 382rpx;
				opacity: 1;
				padding: 16rpx 0;
				width: 100%;

				.flex_left {
					width: 40%;
					font-size: 28rpx;

					text:nth-child(3) {
						font-size: 52rpx;
					}
				}

				.btn_box {
					width: 60%;

					.btn_box_view {
						width: 20%;
					}

					image {
						width: 20rpx;
						height: 20rpx;
					}
				}

				.pay_btn {
					width: 75%;
					height: 90rpx;
					border-radius: 104rpx;
					opacity: 1;
					justify-content: center;
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
				}
			}
		}

		.ins_tructions {
			padding: 22rpx 0;
			color: #999999;
			font-size: 24rpx;

			image {
				width: 28rpx;
				height: 28rpx;
				margin-right: 10rpx;
			}
		}

		.same_box {
			position: relative;
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx 20rpx 0;
			margin-bottom: 220rpx;
		}

		.ticket_info {
			padding: 0 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch;
			/* iOS弹性滚动 */
			position: relative;
			z-index: 1;

			.order_status {
				justify-content: space-between;

				.status_left {
					.img_left {
						width: 84rpx;
						height: 84rpx;
						margin-right: 16rpx;
					}

					.status_cen {
						flex-direction: column;
						align-items: flex-start !important;

						text:nth-child(1) {
							color: #ffffff;
							font-size: 36rpx;
							font-weight: bold;
							margin-bottom: 24rpx;
						}

						text:nth-child(2) {
							color: #ffffff;
							font-size: 24rpx;
						}
					}
				}

				.img_right {
					width: 60rpx;
					height: 60rpx;
				}

				.status_right {
					color: #fff;

					text:nth-child(1) {
						font-size: 24rpx;
					}

					text:nth-child(2) {
						font-size: 32rpx;
					}
				}
			}

			.cancel_order {
				color: #999999 !important;
				font-size: 30rpx;
				padding-bottom: 30rpx !important;
				justify-content: center;
			}

			.ticket_list {
				margin-top: 30rpx;

				.list_item {
					width: 100%;
					min-height: 190rpx;
					border-radius: 16rpx;
					opacity: 1;
					background: #ffffff;
					margin-bottom: 20rpx;
					padding: 30rpx 20rpx;

					.list_title {
						color: #212121;
						font-size: 30rpx;
						font-weight: bolder;
						font-family: "苹方";
					}

					.air_info {
						border-radius: 12rpx;
						opacity: 1;
						border: 2rpx solid #eeeeee;
						background: #ffffff;
						padding: 20rpx 20rpx 0;
						margin-top: 20rpx;

						.air_title {
							justify-content: space-between;
							color: #212121;
							font-size: 24rpx;
							font-weight: 500;

							.air_time {
								color: #FF8812;
							}
						}

						.air_componey {
							padding: 30rpx 0;

							image {
								width: 25rpx;
								height: 28rpx;
								margin-right: 10rpx;
							}

							text {
								color: #999999;
								font-size: 24rpx;
								font-weight: 500;
							}
						}

						.item_line1 {
							justify-content: space-between;
							margin-bottom: 35rpx;

							.line_time {
								text {
									color: #212121 !important;
									font-size: 22rpx !important;
								}

								image {
									width: 120.01rpx;
									height: 4rpx;
									opacity: 1;
									margin: 8rpx 0;
								}
							}

							image {
								width: 26rpx;
								height: 26rpx;
								margin-right: 4rpx;
							}

							.text_time {
								color: #212121;
								font-size: 36rpx;
								font-weight: bold;
								margin-bottom: 8rpx;
							}

							.text_name {
								color: #212121;
								font-size: 24rpx;
								font-weight: 5010;
							}

							.line_view {
								flex-direction: column;
								justify-content: center;
							}
						}

						.item_line2 {
							color: #212121;
							font-size: 24rpx;
							padding: 0 0 36rpx 0;
							border-bottom: 2rpx solid #F7F7F7;
						}
					}

					.outInfo {
						border-radius: 12rpx;
						opacity: 1;
						border: 2rpx solid #eeeeee;
						background: #ffffff;
						padding: 20rpx 20rpx 0;
						margin-top: 20rpx;
					}

					.list_li {
						line-height: 2.5;
						font-size: 26rpx;
						.list_li_label {
							width: 25%;
						}

						.list_li_value {
							flex-direction: column
						}

						.tag {
							border: 1px solid #016ff7;
							border-radius: 8rpx;
							padding:2rpx 4rpx;
							color: #016ff7;
							margin-left: 12rpx;
						}

						.list_passenger {}
					}
				}

				.pass_list {
					.pass_list_item {
						margin-top: 38rpx;

						.item_1 {
							justify-content: space-between;

							.item_1_left {
								text:nth-child(1) {
									color: #212121;
									font-size: 28rpx;
									font-weight: bold;
									margin-right: 12rpx;
								}

								text:nth-child(2) {
									justify-content: center;
									width: 82rpx;
									height: 32rpx;
									border-radius: 4rpx;
									opacity: 1;
									border: 1.4rpx solid #eeeeee;
									color: #999999;
									font-size: 22rpx;
								}
							}

							.item_1_right {
								color: #212121;
								font-size: 26rpx;
							}
						}

						.item_2 {
							color: #ff8812;
							font-size: 26rpx;
							padding-top: 24rpx;

							text {
								margin-right: 20rpx;
							}
						}
					}
				}

				.item_bottom_status {
					justify-content: space-between;
					margin-top: 26rpx;

					.bottom_left {
						color: #016ff7;
						font-size: 26rpx;
					}

					.bottom_right {
						text {
							width: 80rpx;
							height: 44rpx;
							border-radius: 4rpx;
							opacity: 1;
							background: #eeeeee;
							color: #999999;
							font-size: 26rpx;
							justify-content: center;
							margin-left: 20rpx;
						}
					}

					.issued_tickets {
						text:nth-child(1) {
							background: #ebf4ff !important;
							color: #016ff7 !important;
						}

						text:nth-child(2) {
							background: #fff4e8 !important;
							color: #ff8812 !important;
						}
					}
				}
			}

			.cost_details {
				.cost_title {
					color: #212121;
					font-size: 30rpx;
					font-weight: bold;
				}

				.color1 {
					color: #333333;
				}

				.color2 {
					color: #999999;
				}

				.color3 {
					color: #FF8812;
				}

				view {
					// padding: 30rpx 0;
					justify-content: space-between;
					font-size: 30rpx;
				}

				.cost_line1 {
					border-bottom: 2rpx solid #F7F7F7;
					padding: 30rpx 0;
				}

				.cost_line2 {
					padding: 30rpx 0;
				}
			}

			.pay_ment {
				.pay_ment_view:nth-last-child(1) {
					border-bottom: 0 !important;
				}

				.pay_ment_view {
					padding: 30rpx 0;
					justify-content: space-between;
					font-size: 30rpx;
					border-bottom: 2rpx solid #F7F7F7;

					.color1 {
						color: #333333;
					}

					.color2 {
						color: #999999;
					}

					.color3 {
						color: #FF8812;
					}

					.ment_left {

						image {
							width: 44rpx;
							height: 44rpx;
							margin-right: 18rpx;
						}

						.left_cent {
							flex-direction: column;
							align-items: flex-start !important;

							.balance {
								font-size: 24rpx;
								padding-top: 18rpx;
							}
						}
					}

					.ment_right {
						image {
							width: 36rpx;
							height: 36rpx;
						}

						opacity: 1;
					}
				}
			}


		}

		.prompt_box {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			z-index: 2;
			background-color: rgba(0, 0, 0, 0.5);
			justify-content: center;
			padding: 0 68rpx;

			.center_box {
				width: 100%;
				opacity: 1;
				background: rgb(255, 255, 255);
				flex-direction: column;
				border-radius: 16rpx;

				view:nth-child(1) {
					width: 100%;
					color: #212121;
					font-size: 32rpx;
					font-weight: bold;
					padding: 32rpx 0 22rpx 0;
					justify-content: center;
				}

				view:nth-child(2) {
					width: 100%;
					color: #666666;
					font-size: 28rpx;
					padding: 0 44rpx;
					margin-bottom: 10rpx;
				}

				view:nth-child(3) {
					width: 100%;
					border-top: 2rpx solid #F2F2F2;

					text:nth-child(1) {
						border-right: 2rpx solid #F2F2F2;
					}

					text {
						width: 50%;
						height: 100rpx;
						justify-content: center;
					}
				}
			}
		}

		.popup_box {
			width: 100%;
			border-radius: 24rpx 24rpx 0 0;
			opacity: 1;
			background: #ffffff;
			padding: 32rpx 30rpx;

			.popup_cont {
				// -webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
				// overflow-y: scroll;
				// max-height: 50vh;
				margin-bottom: 36rpx;
				justify-content: space-between;

			}

			.font_1 {
				font-size: 30rpx;
				font-weight: bold;
			}

			.font_2 {
				font-size: 28rpx;
				font-weight: 500;
			}

			.font_color_1 {
				color: #212121;
			}

			.font_color_2 {
				color: #FF8812;
			}

			.box_title {
				justify-content: space-between;

				font-size: 28rpx;
				color: #212121;
				margin-bottom: 42rpx;

				text:nth-child(2) {
					font-size: 30rpx !important;
					font-weight: bold;
				}

				image {
					width: 40rpx;
					height: 40rpx;
				}
			}


		}

		/* 退款弹窗样式 */
		.refund-modal {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			background-color: rgba(0, 0, 0, 0.5);
			display: flex;
			justify-content: center;
			align-items: center;
			z-index: 9999;

			.refund-modal-content {
				background-color: #ffffff;
				border-radius: 20rpx;
				width: 90%;
				max-width: 600rpx;
				max-height: 80vh;
				overflow: hidden;

				.refund-modal-header {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding: 30rpx;
					border-bottom: 1rpx solid #f0f0f0;

					.refund-modal-title {
						font-size: 32rpx;
						color: #333333;
						font-weight: 600;
					}

					.refund-modal-close {
						font-size: 40rpx;
						color: #999999;
					}
				}

				.refund-form {
					padding: 30rpx;
					max-height: 60vh;
					overflow-y: auto;

					.form-item {
						margin-bottom: 30rpx;

						.form-label {
							font-size: 28rpx;
							color: #333333;
							font-weight: 500;
							display: block;
							margin-bottom: 15rpx;
						}

						.picker-input {
							display: flex;
							justify-content: space-between;
							align-items: center;
							padding: 20rpx;
							border: 1rpx solid #e0e0e0;
							border-radius: 12rpx;
							background-color: #ffffff;

							.picker-text {
								font-size: 28rpx;
								color: #333333;
								flex: 1;
							}

							.picker-arrow {
								font-size: 24rpx;
								color: #999999;
							}
						}

						.reason-input {
							width: 100%;
							min-height: 120rpx;
							padding: 20rpx;
							border: 1rpx solid #e0e0e0;
							border-radius: 12rpx;
							font-size: 28rpx;
							color: #333333;
							background-color: #ffffff;
							box-sizing: border-box;
						}
					}

					.refund-actions {
						display: flex;
						gap: 20rpx;
						margin-top: 40rpx;

						.refund-btn {
							flex: 1;
							padding: 25rpx 0;
							border-radius: 25rpx;
							text-align: center;

							.refund-btn-text {
								font-size: 30rpx;
								font-weight: 500;
							}

							&.cancel {
								background-color: #f5f5f5;
								border: 1rpx solid #e0e0e0;

								.refund-btn-text {
									color: #666666;
								}
							}

							&.submit {
								background: linear-gradient(135deg, #007aff 0%, #0056cc 100%);

								.refund-btn-text {
									color: #ffffff;
								}
							}
						}
					}
				}
			}
		}

		.the_btn2 {
			position: fixed;
			z-index: 2;
			bottom: 0;
			left: 0;
			width: 100%;
			height: 120rpx;
			opacity: 1;
			background: #fbfdff;
			backdrop-filter: blur(0);
			padding: 0 30rpx;

			view {
				justify-content: space-between;
				color: #ffffff;
				font-size: 30rpx;
				border-radius: 382rpx;
				opacity: 1;
				padding: 16rpx 0;
				width: 100%;

				text {
					width: 48%;
					height: 90rpx;
					border-radius: 104rpx;
					opacity: 1;
					justify-content: center;
				}

				text:nth-child(1) {
					background: #ebebeb;
					color: #666666 !important;
				}

				text:nth-child(2) {

					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
				}
			}
		}
	}
	.custom-modal {
		background: #fff;
		border-radius: 16rpx;
		padding: 40rpx;
		z-index: 1000;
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
