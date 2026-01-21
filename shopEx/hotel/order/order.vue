<template>
	<view class="booking-page">

		<Back @click="goBack" style="color: #FFF;" class="leftIcon" />

		<view class="banner" style="background:linear-gradient(180deg, #e61c2c 0%, #e61f2f00 100%);">
		</view>
		<view class="center-page">
			<!-- 酒店信息区域 -->
			<view class="hotel-info">
				<text class="hotel-desc">
					<text class="hotel-date">

						<text>{{checkInDate.formatted}}</text>
						<text>{{checkInDate.weekday}}</text>
					</text>
					<text class="hotel-night">共{{stayDays}}晚</text>
					<text class="hotel-date">
						<text>{{checkOutDate.formatted}}</text>
						<text>{{checkOutDate.weekday}}</text>
					</text>
				</text>

				<text class="hotel-name">{{ hotelName }}</text>
				<text class="hotel-room-desc">
					{{ windowType}} | {{ breakfastDesc }}
				</text>
				<text class="refund-policy">
					<text style="margin-right: 20rpx;">{{ refundPolicy }}</text>
					<text>{{refundPolicyDesc}}</text>
				</text>
			</view>

			<!-- 订单信息区域 -->
			<view class="order-info">
				<!-- 入住信息提示 -->
				<view class="room-count">
					<text class="title">入住信息</text>
					<text class="room-count-info">姓名与身份证件一致，每间仅需填写1位入住人</text>
				</view>

				<!-- 住客信息表单 - 根据房间数量自动生成 -->
				<view class="guest-form">
					<view class="guest-section">

						<view class="roomItem">
							<!-- 为容器添加样式以确保内容左对齐 -->
							<uni-collapse ref="collapse" v-model="expandedItems" accordion
								@change="handleCollapseChange" class="w-full">
								<!-- 自定义标题区域，将标题和1-4选项放在一行 -->
								<uni-collapse-item :name="index" class="room-collapse-item">
									<!-- 标题和1-4选项在同一行，使用space-between实现左右分离 -->
									<view slot="title" class="flex items-center justify-between w-full">
										<text class="font-medium">房间数</text>
										<view class="first-row flex gap-2">
											<view v-for="num in [1,2,3,4]" :key="num" class="room-tag"
												:class="{ active: selectedRooms === num }" @click="selectRoom(num)">
												{{ num }}间
											</view>
										</view>
									</view>

									<!-- 折叠面板内容区域 - 只显示5-10选项 -->
									<view class="room-itemBox p-4 pt-2">
										<!-- 第二行：显示5-10 -->
										<view class="second-row flex flex-wrap gap-3 justify-start pl-0">
											<view v-for="num in [5,6,7,8,9,10]" :key="num" class="room-tag"
												:class="{ active: selectedRooms === num }" @click="selectRoom(num)">
												{{ num }}间
											</view>
										</view>
										<view class="room-tag2 mt-3 text-sm text-gray-500 pl-0">
											预订10间以上请拨打客服电话预定
										</view>
									</view>
								</uni-collapse-item>
							</uni-collapse>
						</view>
						<!-- 动态住户姓名：根据选中的房间数显示对应数量的姓名输入框 -->

						<view class="names-container">
							<view class="form-item" v-for="(guest, gtIndex) in guestList" :key="gtIndex">
								<text class="label" v-if="guestList.length >1">房间{{ gtIndex +1}}</text>
								<text class="label" v-else>住户姓名</text>


								<input class="input" :class="{error: guest.nameError}" placeholder="每间仅需填一人(姓名不可重复)"
									v-model="guest.name" maxlength="20" type="text"
									@blur="checkNameDuplication(gtIndex)" @input="clearNameError(gtIndex)" />
								<text class="error-message" v-if="guest.nameError">姓名已存在，请更换</text>
							</view>
						</view>
						<view class="form-item">
							<text class="label">手机号码</text>
							<input class="input" placeholder="请输入手机号码" v-model="phone" maxlength="11" type="number" />
						</view>
					</view>
				</view>
			</view>

			<view class="guest-desc">
				<view class="guest-desc-info">
					<text class="guest-info-title">入住说明：</text>
					<view class="guest-info-t1">
						订单预订成功后，到酒店前台报订单中填写的入住人姓名办理入住即可(无需报预订渠道和手机号等额外信息)
					</view>
				</view>
				<view class="guest-desc-info">
					<text class="guest-info-title">发票规则：</text>
					<view class="guest-info-t1">
						如需要发票，可向平台索取(平台可开普票、不可开专票)
					</view>
				</view>
				<view class="guest-desc-info">
					<text class="guest-info-title">预定说明：</text>
					<view class="guest-info-t1">
						订单需等酒店或供应商确认后生效，订单确认结果以订单详情中的订单状态或平台预定成功短信为准，如订单确认失败将全额退款至您的付款账户;请在订单生效后再至酒店前台办理入住;预定成功后房间将为您整晚保留，若未入住将收取您全额房费

					</view>
				</view>
				<view class="guest-desc-info">
					<text class="guest-info-title">退订规则：</text>
					<view class="guest-info-t1">
						订单预订成功后不可取消

					</view>
				</view>
			</view>


		</view>

		<!-- 底部操作栏 -->
		<view class="footer-bar">
			<view class="price-info">
				<text class="label">合计：</text>
				<text class="price">¥{{ totalPrice.toFixed(2) }}</text>
			</view>
			<button class="submit-btn" @click="showPaySelectPopup" :disabled="totalPrice <= 0 || isLoading"
				:class="{ disabled: totalPrice <= 0 || isLoading }">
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
						<image class="pay-icon" :src="pre_url+item.icon" mode="widthFix"></image>
						<view class="pay-name">
							{{ item.name }}
							<!-- 绿色消费券显示余额 -->
							<view v-if="item.name === '绿色消费券支付'">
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
	import Back from '../../components/Back.vue'
	import {
		baseURL
	} from '@/common/comUrl.js'
	const app = getApp()
	export default {
		components: {
			Back
		},
		data() {
			return {
				pre_url: baseURL,
				phone: '',
				// 新增：控制每个住户的房间标签是否展开（默认false=收起）
				isRoomExpanded: [],
				expandedItems: [], // 控制折叠面板的展开状态
				roomCount: 1, // 房间数量
				selectedRooms: 1, // 选中的房间数
				// 住户相关
				guestCount: 1,
				guestList: [{
					name: '',
					phone: ''
				}],
				// 本地存储映射字段
				hotelName: '',
				shortDesc: '本酒店提供免费WIFI、免费停车场、免费寄存服务',
				roomGroupName: '',
				roomCode: '',
				checkInDate: '2025-08-26',
				checkOutDate: '2025-08-27',
				price: 0,
				totalPrice: 0,
				guestNum: 2,
				checkInOutDesc: '',
				refundPolicy: '',
				refundPolicyDesc: '',
				breakfastDesc: '',
				stayDays: 1,
				roomArea: '',
				floor: '',
				windowType: '',

				// 支付核心状态
				showPayPopup: false,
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
				balance: 0,
				isLoading: false,
				isPaying: false,
				orderId: '',
				dailyPrices: {}
			}
		},
		onLoad(options) {
			this.getHotelDetailsFromStorage();
			this.calculateTotalPrice();
			this.getBalance();
		},
		methods: {
			goBack() {
				uni.navigateBack({
					delta: 1
				});

			},

			// 处理折叠面板展开/收起
			handleCollapseChange(expanded) {
				this.expandedItems = expanded;
			},

			// 新增：切换房间标签的展开/收起状态
			toggleRoomExpand(guestIndex) {
				// 切换当前住户的展开状态（默认收起，点击后变为展开，再点击变回收起）
				this.$set(this.isRoomExpanded, guestIndex, !this.isRoomExpanded[guestIndex]);
			},
			// 选择房间数
			selectRoom(roomNum) {

				this.selectedRooms = roomNum;
				// 根据房间数更新住户列表
				this.updateGuestNames(roomNum);
				// 关闭折叠面板
				this.expandedItems = [];
				this.calculateTotalPrice();
			},
			// 根据房间数更新姓名输入框
			updateGuestNames(roomCount) {
				const currentCount = this.guestList.length;

				// 增加姓名输入框
				if (roomCount > currentCount) {
					for (let i = currentCount; i < roomCount; i++) {
						this.guestList.push({
							name: '',
						});
					}
				}
				// 减少姓名输入框
				else if (roomCount < currentCount) {
					this.guestList.splice(roomCount);
				}
			},

			// 检查姓名是否重复
			checkNameDuplication(currentIndex) {
				const currentGuest = this.guestList[currentIndex];
				if (!currentGuest.name) return;

				const isDuplicate = this.guestList.some((guest, index) => {
					return index !== currentIndex && guest.name === currentGuest.name;
				});

				this.$set(this.guestList[currentIndex], 'nameError', isDuplicate);
				return !isDuplicate;
			},

			// 清除姓名错误状态
			clearNameError(index) {
				this.$set(this.guestList[index], 'nameError', false);
			},

			// 读本地存储房型数据
			getHotelDetailsFromStorage() {
				try {
					const hotelDetailsStr = uni.getStorageSync('hotelDetails');
					if (!hotelDetailsStr) {
						uni.showToast({
							title: '未找到房型数据',
							icon: 'none'
						});
						return;
					}
					const hotelDetails = JSON.parse(hotelDetailsStr);
					console.log(hotelDetails, 'hotelDetails')
					this.hotelName = hotelDetails.hotel_name
					this.checkInDate = hotelDetails.checkInDate
					this.checkOutDate = hotelDetails.checkOutDate
					this.shortDesc = hotelDetails.shortDesc
					this.roomGroupName = hotelDetails.groupName || '未知房型';
					this.room_id = hotelDetails.room_id || '';
					this.price = Number(hotelDetails.average_price || 0);
					// this.guestNum = Number(hotelDetails.maxGuestNum || hotelDetails.specs[0]?.maxGuestNum || 2);
					this.refundPolicy = hotelDetails.cancel_rule.name;
					this.refundPolicyDesc = hotelDetails.cancel_rule.desc;
					this.breakfastDesc = hotelDetails.breakfast;
					this.stayDays = hotelDetails.stayDays;
					this.roomArea = hotelDetails.roomArea || '未知';
					this.floor = hotelDetails.floor || '未知';
					this.windowType = hotelDetails.window_type || '未知';
					// this.dailyPrices = hotelDetails.dailyPrices[0]
				} catch (error) {
					uni.showToast({
						title: '数据解析失败',
						icon: 'none'
					});
					console.error('本地存储错误：', error);
				}
			},

			// 查绿色消费券余额
			getBalance() {
				this.isLoading = true;
				app.get('/api/member/getBalance', {}, (res) => {
					this.isLoading = false;
					this.balance = res.code === 200 ? Number(res.data.health_money) || 0 : 0;
				}, (err) => {
					this.isLoading = false;
					this.balance = 0;
					uni.showToast({
						title: '余额查询失败，不影响支付',
						icon: 'none'
					});
					console.error('余额接口错误：', err);
				});
			},

			// 显示支付方式弹窗
			showPaySelectPopup() {
				// 当realAuthInfo存在，但is_realname不存在或为0时，都执行认证逻辑
				if (app.globalData.realAuthInfo &&
					(app.globalData.realAuthInfo.is_realname === 0 ||
						app.globalData.realAuthInfo.is_realname === undefined ||
						app.globalData.realAuthInfo.is_realname === null
					)) {
					uni.showModal({
						title: '提示',
						content: '请先完成实名认证',
						confirmText: '去认证',
						cancelText: '暂不',
						success: (res) => {
							if (res.confirm) {
								// 用户点击确定按钮
								uni.navigateTo({
									url: '/my/my/setrealname',
									success: () => {
										console.log('成功跳转到实名认证页面');
									},
									fail: (err) => {
										console.error('跳转失败:', err);
										uni.showToast({
											title: '跳转失败，请稍后再试',
											icon: 'none'
										});
									}
								});
							}
						}
					});
					return;
				}
				if (!this.validateForm()) return;
				if (this.totalPrice <= 0) {
					uni.showToast({
						title: '订单金额异常，请重试',
						icon: 'none'
					});
					return;
				}
				this.showPayPopup = true;
			},

			// 选择支付方式
			selectPayType(index) {
				this.payTypes.forEach((item, i) => {
					item.checked = i === index;
				});
			},

			// 关闭支付弹窗
			closePayPopup() {
				this.showPayPopup = false;
				this.isPaying = false;
			},

			// 确认支付（调创建订单+支付接口）
			handleConfirmPay() {
				const selectedPay = this.payTypes.find(item => item.checked);
				if (!selectedPay) {
					uni.showToast({
						title: '请选择支付方式',
						icon: 'none'
					});
					return;
				}

				if (selectedPay.type === 2 && this.balance < this.totalPrice) {
					uni.showToast({
						title: '健康金余额不足，无法支付',
						icon: 'none'
					});
					return;
				}

				if (this.isPaying) return;
				this.isPaying = true;
				const hotelDetailsStr = uni.getStorageSync('hotelDetails');
				const hotelDetails = JSON.parse(hotelDetailsStr);
				// 提取所有name值并以逗号拼接
				const guests = this.guestList.map(item => item.name).join(',');
				console.log(hotelDetails, 'hotelDetails')

				const orderData = {
					"hotel_id": hotelDetails.hotel_id, //酒店id
					"shop_name": hotelDetails.hotel_name, //酒店名称
					"room_id": hotelDetails.room_id, //房间id
					"rate_plan_id": hotelDetails.rate_plan_id, //产品（价格计划）ID
					"room_num": this.selectedRooms, //房间数量
					"check_in_date": hotelDetails.checkInDate.original, //入住日期（格式：yyyy-MM-dd）
					"check_out_date": hotelDetails.checkOutDate.original, //离店日期（格式：yyyy-MM-dd）
					"guest_names": guests, //房客姓名，每个房间预留一个房客姓名。长度需和房间数量保持一致。用 ","分开
					"order_amount": this.totalPrice, //订单总金额,
					"platform_price": hotelDetails.platform_price, //原先平台价格
					"contact_name": this.guestList[0].name, //订单联系人姓名
					"contact_mobile": this.phone, //订单联系人手机号
					"province": uni.getStorageSync('province'), //酒店所在省
					"city": hotelDetails.city_code, //酒店所在市
					"district": hotelDetails.area_code, //酒店所在区
					"pay_type": selectedPay.type, //支付方式 1微信 2余额
					'short_code':hotelDetails.short_code,
					"three_cancel_type": hotelDetails.cancel_rule.type, //取消政策类型(1不可取销,2限时取消,3收费取消)
					"three_free_cancel_latest_time": hotelDetails.cancel_rule.free_cancel_latest_time ||
						'', //可以免费取消的最晚时间(当取消政策类型为：限时取消，才有值)
					"three_base": {
						"bed_type": hotelDetails.bed_type,
						"order_amount": this.totalPrice,
						"address": hotelDetails.address,
						"stayDays": this.stayDays,
						"start": this.checkInDate.formatted,
						"end": this.checkOutDate.formatted,
						"room_name": hotelDetails.room_name,
						"room_num": this.selectedRooms,
						"images": hotelDetails.main_image,
						"guest_names": guests,
						"three_cancel_type": hotelDetails.cancel_rule.type, //取消政策类型(1不可取销,2限时取消,3收费取消)
						"three_free_cancel_latest_time": hotelDetails.cancel_rule.free_cancel_latest_time ||
							'', //可以免费取消的最晚时间(当取消政策类型为：限时取消，才有值)
					}
				};
				app.post('/api/hotel/createOrder', orderData, (res) => {
					this.isPaying = false;
					if (res.code === 200 && res.data) {
						this.orderId = res.data.order_no;
						uni.navigateTo({
							url: `/shopEx/components/cashier/cashier?order_no=${encodeURIComponent(this.orderId)}` +
								`&goods_price=${encodeURIComponent(this.totalPrice || 0)}` +
								`&org_table=${encodeURIComponent('hotel_order')}`
						});
						// if (selectedPay.type == 1) {
						// 	const {
						// 		appId,
						// 		nonceStr,
						// 		package: pkg,
						// 		paySign,
						// 		timeStamp,
						// 		signType
						// 	} = res.data;
						// 	uni.requestPayment({
						// 		provider: 'wxpay',
						// 		appId,
						// 		nonceStr,
						// 		package: pkg,
						// 		paySign,
						// 		timeStamp,
						// 		signType,
						// 		success: (payRes) => {
						// 			this.closePayPopup();
						// 			uni.showToast({
						// 				title: '支付成功',
						// 				icon: 'success',
						// 				duration: 1500
						// 			});
						// 			uni.navigateTo({
						// 				url: `/pagesExt/myOrder/index?code=5`
						// 			});
						// 		},
						// 		fail: (payErr) => {
						// 			this.closePayPopup();
						// 			if (payErr.errmessage.includes('cancel')) {
						// 				uni.showToast({
						// 					title: '你已取消支付',
						// 					icon: 'none',
						// 					duration: 1500
						// 				});
						// 				uni.navigateTo({
						// 					url: `/pagesExt/myOrder/index?code=5`
						// 				});
						// 			} else {
						// 				uni.showToast({
						// 					title: '微信支付失败，请重试',
						// 					icon: 'none',
						// 					duration: 1500
						// 				});
						// 			}
						// 			console.error('微信支付回调失败：', payErr);
						// 		}
						// 	});
						// } else if (selectedPay.type === 2) {
						// 	this.closePayPopup();
						// 	uni.showToast({
						// 		title: '健康金支付成功',
						// 		icon: 'success',
						// 		duration: 1500
						// 	});
						// 	uni.reLaunch({
						// 		url: `/pagesExt/myOrder/index?code=5`
						// 	});
						// }
					} else {
						this.closePayPopup();
						uni.showToast({
							title: res.message,
							icon: 'none'
						});
					}
				}, (err) => {
					this.isPaying = false;
					this.closePayPopup();
					uni.showToast({
						title: '网络异常，支付失败',
						icon: 'none'
					});
					console.error('创建订单+支付接口错误：', err);
				});
			},

			// 住客表单验证
			validateForm() {
				for (let i = 0; i < this.guestList.length; i++) {
					const guest = this.guestList[i];
					if (!guest.name.trim()) {
						uni.showToast({
							title: `第${i + 1}位住户姓名不能为空`,
							icon: 'none'
						});
						return false;
					}

					if (!/^1[3-9]\d{9}$/.test(this.phone)) {
						uni.showToast({
							title: `手机号格式错误`,
							icon: 'none'
						});
						return false;
					}
				}
				return true;
			},
			// 计算总价
			calculateTotalPrice() {

				this.totalPrice = this.price * this.stayDays * this.selectedRooms;
			},

			// 增减住户
			incrementGuest() {
				if (this.guestCount >= this.guestNum) {
					uni.showToast({
						title: `最多可入住${this.guestNum}人`,
						icon: 'none'
					});
					return;
				}
				this.guestCount++;
				this.guestList.push({
					name: '',
					idCard: '',
					phone: ''
				});
			},
			decrementGuest() {
				if (this.guestCount <= 1) {
					uni.showToast({
						title: '至少1位住户',
						icon: 'none'
					});
					return;
				}
				this.guestCount--;
				this.guestList.pop();
			},
			removeGuest(index) {
				if (this.guestList.length <= 1) {
					uni.showToast({
						title: '至少1位住户',
						icon: 'none'
					});
					return;
				}
				this.guestList.splice(index, 1);
				this.guestCount = this.guestList.length;
			}
		}
	}
</script>

<style scoped>
	.banner {
		width: 100%;
		height: 300px;
	}

	.booking-page {
		width: 100%;
		position: relative;
		background-color: #f5f5f5;
		min-height: 100vh;
		padding-bottom: 300rpx;
		box-sizing: border-box;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
	}

	.font-medium {
		width: 200rpx;
	}

	/* 标题区域样式 */
	.uni-collapse-item__title {
		height: auto !important;
		/* 允许标题区域自适应高度 */
		padding: 10px 0 !important;
	}

	/* 重写折叠项标题样式 */
	.uni-collapse-item__title {
		height: auto !important;
		padding: 10px 0 !important;
		min-height: auto !important;
		/* 移除默认最小高度限制 */
	}


	/* 标题区域的Flex容器 */
	.uni-collapse-item__title>view {
		width: 100% !important;
		/* 确保占满整个宽度 */
	}

	.second-row {
		justify-content: flex-start !important;
		padding-left: 0 !important;
		margin-left: 0 !important;
	}

	/* 移除折叠面板可能存在的内边距 */
	.room-collapse-item {
		padding-left: 0 !important;
	}




	.center-page {
		width: 100%;
		position: absolute;
		top: 12%;
	}

	/* 酒店信息区域 */
	.hotel-info {
		margin: 0 10px;
		background: #fff;
		padding: 24rpx;
		border-radius: 12rpx;
		margin-bottom: 20rpx;

		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
	}

	.hotel-name {

		font-size: 34rpx;
		font-weight: 600;
		color: #333;
		display: block;
		margin-bottom: 16rpx;
	}

	.hotel-desc {
		font-size: 26rpx;
		color: #666;
		display: block;
		margin-bottom: 12rpx;
		line-height: 1.5;

	}

	.hotel-date {
		color: #1A1A1A;
		font-size: 34rpx;
		font-weight: 500;
	}

	.hotel-night {
		border-radius: 92px;
		opacity: 1;
		width: 82rpx;
		height: 36rpx;
		padding: 2rpx 8rpx;
		border: 0.7px solid #cccccc;
		color: #212121;
		font-size: 24rpx;
		font-weight: 500;
		margin: 0 20rpx;
	}

	.hotel-room-desc {
		font-size: 24rpx;
		color: #666;
		line-height: 1.6;
		display: block;
		margin-bottom: 12rpx;
	}

	.hotel-service {
		font-size: 24rpx;
		color: #999;
		line-height: 1.6;
		display: block;
		margin-bottom: 12rpx;
	}

	.refund-policy {
		font-size: 24rpx;
		color: #E61C2C;
		display: block;
	}

	/* 订单信息区域 */
	.guest-desc,
	.order-info {
		background: #fff;
		padding: 24rpx;
		margin: 0 10px;
		border-radius: 12rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
	}

	.room-count {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-bottom: 20rpx;
		border-bottom: 1px solid #f5f5f5;
		margin-bottom: 24rpx;
	}

	.guest-info-title {
		color: #212121;
		font-size: 28rpx;
		font-weight: bolder;
		line-height: 30rpx;
	}

	.guest-info-t1 {
		margin: 20rpx 0;

		color: #999999;
		font-size: 24rpx;
		line-height: 40rpx;
	}

	.room-count-info {
		color: #999999;
		font-size: 12px;
		font-weight: 中等;
	}

	.title {
		font-size: 30rpx;
		font-weight: 600;
		color: #333;
	}

	.count-control {
		display: flex;
		align-items: center;
	}

	.minus,
	.plus {
		width: 50rpx;
		height: 50rpx;
		line-height: 46rpx;
		text-align: center;
		border: 1px solid #e5e5e5;
		border-radius: 8rpx;
		margin: 0 10rpx;
		font-size: 34rpx;
		color: #333;
		background-color: #f9f9f9;
		transition: all 0.2s;
	}

	.minus.disabled,
	.plus.disabled {
		color: #ccc;
		background-color: #f2f2f2;
		border-color: #eee;
		cursor: not-allowed;
	}

	.count {
		font-size: 28rpx;
		color: #333;
		padding: 0 10rpx;
	}

	.unit {
		font-size: 26rpx;
		color: #666;
		margin-left: 6rpx;
	}

	/* 住客表单 */
	.guest-form {
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	.guest-title {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 16rpx;
		padding-bottom: 12rpx;
		border-bottom: 1px dashed #eee;
	}

	.guest-title text {
		font-size: 26rpx;
		color: #333;
		font-weight: 500;
	}

	.remove-btn {
		color: #f53f3f;
		font-size: 24rpx;
		padding: 4rpx 12rpx;
		border-radius: 4rpx;
		background-color: #fff5f5;
	}

	.form-item {
		width: 98%;
		display: flex;
		align-items: center;
		flex-direction: row;
		margin-bottom: 16rpx;

	}

	.form-item:nth-child(1) {
		border-bottom: 1px solid #ebeef5;
	}

	.roomItem {
		display: flex;
		justify-content: space-between;
	}

	.room-itemBox {
		display: flex;
		justify-content: space-between;
	}

	.guest-desc {
		margin-bottom: 100px;
	}

	.error-message {
		color: #ff4d4f;
		font-size: 24rpx;
		margin-top: 8rpx;
		margin-left: 180rpx;
		display: block;
	}

	/* 房间标签容器 - 确保内容居中 */
	.room-itemBox {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	/* 行容器 - 均匀分布标签并添加间距 */
	.first-row,
	.second-row {
		width: 100%;
		justify-content: space-around;
		margin-bottom: 10px;

	}

	/* 房间标签样式 - 固定尺寸确保布局整齐 */
	.room-tag {
		width: 80rpx;
		/* 固定宽度 */
		height: 50rpx;
		/* 固定高度 */
		line-height: 50rpx;
		/* 垂直居中 */
		text-align: center;
		/* 水平居中 */
		border-radius: 25rpx;
		/* 圆角 */
		font-size: 24rpx;
		color: #333;
		margin: 0 6rpx;
		/* 左右间距 */
		white-space: nowrap;
		transition: all 0.2s ease;
	}

	.room-tag2 {
		border-radius: 2rpx;
		opacity: 1;
		background: #f7f7f7;
		width: 95%;
		height: 50rpx;
		/* 固定高度 */
		font-size: 24rpx;
		text-align: center;
		color: #333;
		line-height: 50rpx;
		margin: 0 6rpx;
		margin-bottom: 20rpx;
	}

	/* 选中状态样式 */
	.room-tag.active {
		border-color: #2563eb;
		background-color: #eff6ff;
		color: #2563eb;
		font-weight: 500;
	}

	/* 点击反馈 */
	.room-tag:active {
		transform: scale(0.95);
	}

	.room-tag {
		width: 45px;
		height: 25px;
		border-radius: 2px;
		opacity: 1;
		background: #f7f7f7;
	}

	.room-tag.active {
		color: #E61C2C;
		border-radius: 2px;
		opacity: 1;
		border: 0.7px solid #e61c2c;
		background: #fff2f2;
	}

	.label {
		width: 20%;
		font-size: 26rpx;
		color: #666;
		margin-bottom: 8rpx;
		display: block;
	}

	.input {
		width: 80%;
		height: 70rpx;
		line-height: 70rpx;
		border-radius: 8rpx;
		padding: 0 16rpx;
		font-size: 26rpx;
		color: #333;
		background-color: #fff;
	}

	.input::placeholder {
		color: #ccc;
	}

	/* 底部操作栏 */
	.footer-bar {
		width: 100%;
		padding: 20rpx 24rpx;
		background: #fff;
		box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		box-sizing: border-box;
		max-width: 600px;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		justify-content: space-between;
	}

	.price-info {
		display: flex;
		align-items: center;
		width: 60%;
	}

	.price {
		font-size: 26px;
		color: #E61C2C;
		font-weight: 600;
		margin: 0 8rpx;
	}

	.submit-btn {
		color: #fff;
		width: 136px;
		height: 45px;
		line-height: 45px;
		border-radius: 52px;
		opacity: 1;
		background: #e61c2c;
	}

	.submit-btn::after {
		border: none;
	}

	.submit-btn.disabled {
		background-color: #ccc;
		color: #fff;
		cursor: not-allowed;
		opacity: 0.7;
	}

	/* 支付方式弹窗 */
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
		background-color: #409eff;
		color: #fff;
	}

	.confirm-btn.disabled {
		background-color: #a0cfff;
		cursor: not-allowed;
		opacity: 0.8;
	}

	.uni-collapse-item__title-box {
		padding: 0px;
		color: #999;
	}
</style>