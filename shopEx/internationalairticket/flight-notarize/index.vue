<template>
	<view class="order-confirm-container">
		<!-- 主要内容 -->
		<scroll-view class="content-scroll" scroll-y="true">
			<!-- 去程航班信息卡片 -->
			<view class="flight-basic-info">
				<image :src="imgUrl + '/upload/airticket/nav_bg.png'" mode="aspectFill" class="basic_bg"></image>
				<view class="route-info flex">
					<view class="route-left">
						<view class="trip-tag">
							<text class="trip-tag-text">单程</text>
						</view>
					</view>
					<view class="route-right">
						<text class="date-info">{{ flightInfo.date }}</text>
					</view>
					<view class="route-section">
						<text class="route-text">{{ bookingData.flightInfo.fromCity }}</text>
						<text class="route-arrow"> - </text>
						<text class="route-text">{{ bookingData.flightInfo.toCity }}</text>
					</view>
					<view class="summary-info">
						<text class="summary-item">总时长: {{ bookingData.originalData.fly_duration }}</text>
					</view>
				</view>
				<view class="route-air flex">
					<view class="flex">
						<view class="route-left flex">
							<text class="route-time">{{ flightInfo.from_date_time }}</text>
							<text
								class="route-text">{{ flightInfo.from_airport_name }}{{flightInfo.from_terminal}}</text>
						</view>

						<image :src="imgUrl + '/upload/airticket/flyline.png'" class="arrow"></image>

						<view class="route-right flex">
							<text class="route-time">{{ flightInfo.to_date_time }}</text>
							<text
								class="route-text">{{ bookingData.originalData.to_airport_name }}{{bookingData.originalData.to_terminal}}</text>

						</view>

					</view>
					<view class="airFlight flex">
						<image :src="flightInfo.airline_logo_url" mode=""></image>
						<text>{{flightInfo.airline_company}}</text>
						<text>{{flightInfo.flight_no}}</text>
						<text>|</text>
						<text>{{flightInfo.craft_type}}</text>
					</view>
					<view class="route-pass flex">
						<view class="price-item">
							<text>成人：</text>
							<text>￥{{flightInfo.adult_sale_pay_price}}</text>
							<text>+机建燃油</text>
							<text>￥{{flightInfo.adultTaxFuel}}</text>
						</view>
						<view class="price-item" v-if="flightInfo.childRadio">
							<text>儿童：</text>
							<text>￥{{flightInfo.child_sale_pay_price}}</text>
							<text>+机建燃油</text>
							<text>￥{{flightInfo.childTaxFuel}}</text>
						</view>
						<view class="price-item" v-if="flightInfo.babyRadio">
							<text>婴儿：</text>
							<text>￥{{flightInfo.baby_sale_pay_price}}</text>
							<text>+机建燃油</text>
							<text>￥{{flightInfo.babyTaxFuel}}</text>
						</view>
					</view>
				</view>

			</view>
			<!-- 返程航班信息卡片 - 暂时隐藏，只显示单程 -->
			<view v-if="false" class="flight-basic-info">
				<image :src="imgUrl + '/upload/airticket/nav_bg.png'" mode="aspectFill" class="basic_bg"></image>
				<view class="route-info flex">
					<view class="route-left">
						<view class="trip-tag">
							<text class="trip-tag-text">单程</text>
						</view>
					</view>
					<view class="route-right">
						<text class="date-info">{{ flightInfo.date }}</text>
					</view>
					<view class="route-section">
						<text class="route-text">{{ flightInfo.fromCity }}</text>
						<text class="route-arrow">→</text>
						<text class="route-text">{{ flightInfo.toCity }}</text>
					</view>
					<view class="summary-info">
						<text class="summary-item">总时长: {{ flightInfo.fly_duration }}</text>
					</view>
				</view>
				<view class="route-air flex">
					<view class="flex">
						<view class="route-left flex">
							<text class="route-time">{{ flightInfo.from_date_time }}</text>
							<text
								class="route-text">{{ flightInfo.from_airport_name }}{{flightInfo.from_terminal}}</text>
						</view>

						<image :src="imgUrl + '/upload/airticket/flyline.png'" class="arrow"></image>

						<view class="route-right flex">
							<text class="route-time">{{ flightInfo.to_date_time }}</text>
							<text class="route-text">{{ flightInfo.to_airport_name }}{{flightInfo.to_terminal}}</text>

						</view>

					</view>
					<view class="airFlight flex">
						<image :src="flightInfo.airline_logo_url" mode=""></image>
						<text>{{flightInfo.airline_company}}</text>
						<text>{{flightInfo.flight_no}}</text>
						<text>|</text>
						<text>{{flightInfo.craft_type}}</text>
					</view>
				</view>
			</view>

			<!-- 选择乘机人 -->
			<view class="passenger-section">
				<view class="section-title">
					<text class="title-text">乘客信息</text>


				</view>
				<!-- 乘机人列表 -->
				<view v-if="passengers.length > 0" class="passenger-list">
					<view v-for="(passenger, index) in passengers" :key="passenger.id" class="passenger-item">
						<view class="passenger-actions">
							<image :src="imgUrl + '/upload/airticket/icon_2.png'" class="remove-btn"
								@click="onRemove(index)"></image>
						</view>
						<view class="passenger-info">
							<text class="passenger-name">{{ passenger.name }}</text>
							<text class="passenger-type">{{ getPassengerTypeText(passenger.ticket_type) }}</text>
							<text class="passenger-id">{{ passenger.card_no }}</text>
						</view>

					</view>
				</view>
				<view class="add-passenger-btn flex" @click="addPassenger">
					<view class="add-icon">
						<uni-icons type="plusempty" color="#fff" size="12"></uni-icons>

					</view>
					<text class="add-btn-text">添加乘客</text>
				</view>
			</view>
			<!-- 联系人信息 -->
			<view class="contact-section">
				<view class="contact-row">
					<text class="title-text">手机号码</text>
					<input class="phone-input" type="number" placeholder="请输入联系人手机号" v-model="contactPhone" />
				</view>
				<view class="contact-row">
					<text class="title-text">联系人姓名</text>
					<input class="phone-input" type="text" placeholder="请输入联系人姓名" v-model="contactName" />
				</view>
			</view>
			<!-- 保险 -->
			<view class="con-Insurance" v-if="Insurances.length > 0">
				<view class="con-Insurance-item flex" v-for="(item,index) in Insurances" :key="index"
					@click="toggleSelect(item.id)">
					<view class="Insurance-name">
						{{item.product_name}}
					</view>
					<view class="Insurance-right flex">
						<view class="Insurance-price">
							￥{{item.unit_price}}
						</view>

						<view class="radio-button">
							<!-- 使用item的选中状态来判断显示哪个图片 -->
							<image v-if="!item.selected" :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""
								@click.stop="toggleSelect(item.id)"></image>
							<image v-else :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""
								@click.stop="toggleSelect(item.id)"></image>
						</view>
					</view>

				</view>
			</view>
			<!-- 选择支付方式   -->
			<!-- <view class="pay_ment same_box">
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
			</view> -->

		</scroll-view>

		<!-- 底部支付栏 -->
		<view class="bottom-payment-bar">
			<view class="total">
				<view class="total-price">
					<text class="total-label">合计：</text>
					<text class="total-amount">¥{{ totalAmount.toFixed(2) }}</text>
				</view>
				<view class="total-tip">
					<text>(共{{passengers.length}}人)含基建燃油</text>
				</view>
			</view>

			<view class="" @click="showDetailPopup = true" v-if="totalAmount > 0">
				明细
				<uni-icons type="down" size="12"></uni-icons>

			</view>
			<view class="payment-btn" @click="confirmPayment">
				<text class="payment-text">立即支付</text>
			</view>
		</view>
		<view class="detail-popup" v-if="showDetailPopup" @click="closeDetailPopup">
			<view class="popup-content">
				<view class="popup-header">

					<view class="popup-title">
						金额明细
					</view>
					<uni-icons type="closeempty" color="#212121" size="20" @click="closeDetailPopup"
						class="popup-close"></uni-icons>
				</view>
				<view class="popup-section">
					<view class="popup-item" v-for="(item,index) in passengers" :key="index">
						<!-- 总金额行 -->
						<view class="popup-cost bold flex">
							<text>{{getPassengerTypeText(item.ticket_type)}}</text>
							<text>
								<text>￥{{flightInfo[getAmountField(item.ticket_type,'amount')]}} </text>
								<text v-if="item.ticket_type == 1">×{{audltNum}}人</text>
								<text v-if="item.ticket_type == 2">×{{childtNum}}人</text>
								<text v-if="item.ticket_type == 3">×{{babyNum}}人</text>
							</text>
						</view>

						<!-- 机票费用行 -->
						<view class="popup-cost flex">
							<text>机票</text>
							<text>￥{{flightInfo[getAmountField(item.ticket_type,'fly')]}}</text>
						</view>

						<!-- 机建费用行 -->
						<view class="popup-cost flex">
							<text>机建</text>
							<text>￥{{flightInfo[getAmountField(item.ticket_type,'tax')]}}</text>
						</view>

						<!-- 燃油费用行 -->
						<view class="popup-cost flex">
							<text>燃油</text>
							<text>￥{{flightInfo[getAmountField(item.ticket_type,'fuel')]}}</text>
						</view>

					</view>
					<view class="popup-item" v-if="selectedInsurances && selectedInsurances.length > 0">
						<view class="popup-cost bold flex" v-for="(item2,index2) in selectedInsurances" :key="index2">
							<text>{{item2.product_name}}</text>
							<text>
								<text>￥{{item2.unit_price}}</text>
								<text v-if="passengers.length">×{{passengers.length}}人</text>
							</text>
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
					<text class="price">¥{{totalAmount}}</text>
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
		name: 'FlightNotarize',
		data() {
			return {
				payTypes: 0,
				balance: 0,
				sexAct: 0,
				sex: 0,
				insurance_amount: 0, //保险金额
				insurance_code: '',
				selectedIds: [], // 用数组存储多个选中的保险ID
				flightInfo: {
					departure: '',
					arrival: '',
					date: '',
					totalDuration: '',
					transferCount: 0,
					segments: [],
					productName: '',
					productDesc: ''
				},
				showDetailPopup: false,
				toCity: '',
				fromCity: '',
				imgUrl: baseURL,
				// 弹窗控制
				showPassengerPopup: false,
				// 联系人手机号
				contactPhone: '',
				contactName: '',
				// 联系人邮箱
				contactEmail: '',
				passengers: [],
				// 从上一页面传递的预订数据
				bookingData: null,
				Insurances: [], //保险
				audltNum: 0,
				childtNum: 0,
				babyNum: 0,
				codeType1: false,
				codeType2: false,
				originalData: null,
				totalAmount: 0,
			}
		},
		watch: {
			// 深度监听 passengers 数组变化（添加、删除、修改元素均触发）
			passengers: {
				deep: true, // 深度监听（数组内部元素变化也能检测到）
				handler() {
					// 1. 重新计算总价（触发底部支付栏价格更新）
					this.calculateTotalPrice();

					// 2. 若明细弹窗已打开，强制更新弹窗内的乘客价格明细
					if (this.showDetailPopup) {
						// 通过 $forceUpdate 强制组件重新渲染，确保明细数据同步
						this.$forceUpdate();
					}
				}
			}
		},
		onShow() {
			// uni.$on('childToParent', (item) => {
			// 	console.log('上个页面数据',item);
			// 	item.forEach((res) => {
			// 		this.passengers.push(res)
			// 	})
			// })
			if(uni.getStorageSync('checkList')){
				let checkList = uni.getStorageSync('checkList')
				console.log('上个页面数据',uni.getStorageSync('checkList'))
				checkList.forEach((res) => {
					this.passengers.push(res)
				})
				let uniqueArr = [...new Set(this.passengers.map(item => JSON.stringify(item)))].map(item => JSON.parse(item));
				this.passengers = uniqueArr
				console.log('最终数据',this.passengers);
			}
			

		},
		onUnload() {
			uni.removeStorageSync('checkList')
			uni.$off('childToParent'); // 页面卸载时移除事件监听，避免内存泄漏
		},

		onLoad(options) {

			// 接收并解析预订数据
			if (options.bookingData) {
				this.bookingData = JSON.parse(decodeURIComponent(options.bookingData));
				// 更新页面显示数据
				this.updateOrderInfoFromBookingData(this.bookingData);
			}
			let userInfo = app.globalData.realAuthInfo
			if (userInfo) {
				this.contactPhone = userInfo.tel
				this.contactName = userInfo.realname
			}
			this.getInsurance()
			this.getBalance()
		},
		methods: {
			// 查健康金余额
			getBalance() {
				app.post('/api/flight/getBalance', {}, (res) => {
					this.balance = res.code === 200 ? Number(res.data) || 0 : 0;
				}, (err) => {
					this.balance = 0;
					this.showToast('余额查询失败，不影响支付');
					console.error('余额接口错误：', err);
				});
			},
			// 选择支付类型
			onChoosepay(index) {
				this.payTypes = index
			},
			getDate(type) {
				const date = new Date();
				let year = date.getFullYear();
				let month = date.getMonth() + 1;
				let day = date.getDate();

				if (type === 'start') {
					year = year - 10;
				} else if (type === 'end') {
					year = year + 10;
				}
				month = month > 9 ? month : '0' + month;
				day = day > 9 ? day : '0' + day;
				return `${year}-${month}-${day}`;
			},
			// 获取保险
			getInsurance() {
				const that = this;
				app.get('/api/insurance/getInsurance', {}, function(res) {
					console.log('航班搜索结果:', res);

					if (res.code === 200 && res.data && Array.isArray(res.data)) {
						// 当获取到数据后
						that.Insurances = res.data.map(item => {
							if (item.insurance_code == 'flight001') {
								// 航空意外险默认选中
								item.selected = true
							} else {
								item.selected = false
							}
							// 为每个保险项添加selected属性，默认设为false
							return {
								...item, // 保留原有的属性（id、product_name等）
							};
						});
					} else {
						that.showToast(res.message || '请求失败，请重试');
					}
				});
			},

			// 切换选中状态
			toggleSelect(id) {
				this.Insurances = this.Insurances.map(item => {
					// 如果是当前点击的项，切换选中状态；否则保持未选中
					return item.id === id ? {
							...item,
							selected: !item.selected
						} :
						item;
				});
				this.calculateTotalPrice()
			},
			// 点击移除乘客
			onRemove(index) {
				this.passengers.splice(index, 1)
			},
			// 根据乘客类型获取对应的金额字段名
			getAmountField(type, stype) {
				if (stype == 'amount') {
					const map = {
						'1': 'adultAmount',
						'2': 'childAmount',
						'3': 'babyAmount'
					}
					return map[type]
				} else if (stype == 'fly') {
					const map = {
						'1': 'adult_sale_pay_price',
						'2': 'child_sale_pay_price',
						'3': 'baby_sale_pay_price'
					}
					return map[type]
				} else if (stype == 'tax') {
					const map = {
						'1': 'adult_tax',
						'2': 'child_tax',
						'3': 'baby_tax'
					}
					return map[type]
				} else if (stype == 'fuel') {
					const map = {
						'1': 'adult_fuel',
						'2': 'child_fuel',
						'3': 'baby_fuel'
					}
					return map[type]
				}
			},

			// 根据预订数据更新订单信息
			updateOrderInfoFromBookingData() {
				if (!this.bookingData) return;
				const {
					flightInfo,
					originalData
				} = this.bookingData;

				// 格式化时间（仅保留时分）
				const formatTime = (timeStr) => {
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
				};


				// // 格式化日期显示
				const formatDate = (dateStr) => {
					if (!dateStr) return '';
					const date = new Date(dateStr);
					const month = String(date.getMonth() + 1).padStart(2, '0');
					const day = String(date.getDate()).padStart(2, '0');
					const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
					const week = weekNames[date.getDay()];
					return `${month}-${day}周${week}`;
				};
				// 提取通用计算函数
				const calculateTotal = (price, fuel, tax) => {
					return Number(price) + Number(fuel) + Number(tax);
				};

				const calculateTaxFuel = (fuel, tax) => {
					return Number(fuel) + Number(tax);
				};


				// 更新订单信息
				this.flightInfo = {
					from_airport_name: originalData.from_airport_name || '',
					to_airport_name: originalData.to_airport_name || '',
					date: formatDate(originalData.to_date_time),
					from_date_time: formatTime(originalData.from_date_time),
					to_date_time: formatTime(originalData.to_date_time),
					stop_num: originalData.stop_num,
					fly_duration: originalData.fly_duration,
					to_terminal: originalData.to_terminal,
					from_terminal: originalData.from_terminal,
					flight_no: originalData.flight_no,
					craft_type: originalData.craft_type,
					airline_logo_url: originalData.airline_logo_url,
					airline_company: originalData.airline_company,
					toCity: flightInfo.toCity,
					fromCity: flightInfo.fromCity,
					adult_fuel: originalData.adult_fuel, //成人燃油
					adult_tax: originalData.adult_tax, //成人机建
					baby_fuel: originalData.baby_fuel, //baby燃油
					baby_tax: originalData.baby_tax, //baby机建
					child_fuel: originalData.child_fuel, //child燃油
					child_tax: originalData.child_tax, //child机建
					// 然后使用函数计算
					adultTaxFuel: calculateTaxFuel(originalData.adult_fuel, originalData.adult_tax),
					adultAmount: calculateTotal(flightInfo.cabin_price.adult_sale_pay_price, originalData.adult_fuel,
						originalData.adult_tax),

					babyTaxFuel: calculateTaxFuel(originalData.baby_fuel, originalData.baby_tax),
					babyAmount: calculateTotal(flightInfo.cabin_price.baby_sale_pay_price, originalData.baby_fuel,
						originalData
						.baby_tax),

					childTaxFuel: calculateTaxFuel(originalData.child_fuel, originalData.child_tax),
					childAmount: calculateTotal(flightInfo.cabin_price.child_sale_pay_price, originalData.child_fuel,
						originalData.child_tax),
					adult_sale_pay_price: flightInfo.cabin_price.adult_sale_pay_price,
					baby_sale_pay_price: flightInfo.cabin_price.baby_sale_pay_price,
					child_sale_pay_price: flightInfo.cabin_price.child_sale_pay_price,
					childRadio: flightInfo.childRadio,
					babyRadio: flightInfo.babyRadio,
				};
			},

			// 获取乘客类型文本
			getPassengerTypeText(type) {
				switch (type) {
					case 1:
						return '成人';
					case 2:
						return '儿童';
					case 3:
						return '婴儿';
					default:
						return '成人';
				}
			},


			// 根据选择的乘机人计算总价
			calculateTotalPrice() {
				const datas = this.bookingData

				if (!datas || !datas.flightInfo.cabin_price.adult_sale_pay_price) {
					return 0;
				}

				// 获取所有选中的保险及其单价和代码
				const selectedInsurances = this.Insurances
					.filter(item => item.selected)
					.map(item => ({
						price: Number(item.unit_price),
						code: item.insurance_code // 收集保险代码
					}));
				this.selectedInsurances = this.Insurances
					.filter(item => item.selected);
				// 只收集选中的保险代码，放到数组里
				this.insurance_code = this.Insurances
					.filter(item => item.selected)
					.map(item => item.insurance_code);
				// 计算基础总费用（机票+税费）
				let total = 0;
				const passengerCount = this.passengers.length; // 总人数
				// 初始化计数器
				const count = {
					type1: 0,
					type2: 0,
					type3: 0
				};

				// 遍历数组统计
				this.passengers.forEach(passenger => {
					if (count.hasOwnProperty(`type${passenger.ticket_type}`)) {
						count[`type${passenger.ticket_type}`]++;
					}
				});

				// 赋值给数据属性
				this.audltNum = count.type1;
				this.childtNum = count.type2;
				this.babyNum = count.type3;
				this.passengers.forEach(passenger => {
					let pay_price = 0;
					let airportTax = 0;
					let fuelTax = 0;

					// 转换为数字类型（防止字符串拼接）
					switch (passenger.ticket_type) {
						case 1:
							pay_price = Number(datas.flightInfo.cabin_price.adult_sale_pay_price);
							airportTax = Number(datas.originalData.adult_tax);
							fuelTax = Number(datas.originalData.adult_fuel);
							break;
						case 2:
							pay_price = Number(datas.flightInfo.cabin_price.child_sale_pay_price);
							airportTax = Number(datas.originalData.child_tax);
							fuelTax = Number(datas.originalData.child_fuel);
							break;
						case 3:
							pay_price = Number(datas.flightInfo.cabin_price.baby_sale_pay_price);
							airportTax = Number(datas.originalData.baby_tax);
							fuelTax = Number(datas.originalData.baby_fuel);
							break;
					}

					total += pay_price + airportTax + fuelTax;
				});
				// 计算保险总费用：人数 × 每个选中的保险单价之和
				const insuranceTotal = selectedInsurances.reduce((sum, ins) => {
					return sum + (ins.price * passengerCount);
				}, 0);
				this.insurance_amount = insuranceTotal;
				// 累加保险费用
				total += insuranceTotal;
				console.log(total, 'this.total')
				this.totalAmount = total
				return total.toFixed(2);
			},
			// 添加乘机人
			addPassenger() {
				uni.navigateTo({
					url: `/shopEx/internationalairticket/addpassengers/list`
				});

			},

			// 明细弹窗
			closeDetailPopup() {
				this.showDetailPopup = false
			},
			// 确认支付
			confirmPayment() {
				// 验证是否已添加乘机人
				if (!Array.isArray(this.passengers) || this.passengers.length === 0) {
					// // 确保在UI线程执行提示
					this.showToast('请添加乘机人');

					return;
				}
				// 验证联系人手机号
				if (!this.contactPhone) {
					this.showToast('请输入联系人手机号');
					return;
				}
				// 验证联系人手机号
				if (!this.contactName) {
					this.showToast('请输入联系人姓名');
					return;
				}
				// 验证手机号格式
				const app = getApp();
				if (!app.isPhone(this.contactPhone)) {
					this.showToast('请输入正确的手机号格式');
					return;
				}
				// 验证是否已勾选航空意外险(flight001)
				const hasFlightInsurance = this.Insurances.some(
					item => item.selected && item.insurance_code == 'flight001'
				);

				// if (!hasFlightInsurance) {
				// 	this.showToast('请勾选航空意外险');
				// 	return;
				// }

				// 调用预下单接口
				this.callPreOrderAPI();
			},
			// 统一的提示函数，避免重复调用冲突
			showToast(title) {
				const message = (title ?? '').toString();
				// uni.showToast 的宽度/样式在各端基本不可控，长文案用 showModal 承载
				const shouldUseModal = message.length > 14 || message.includes('\n');
				if (shouldUseModal) {
					uni.hideToast();
					uni.showModal({
						title: '提示',
						content: message,
						showCancel: false,
						confirmText: '我知道了'
					});
					return;
				}

				// 先隐藏可能存在的提示
				uni.hideToast();
				// 稍作延迟再显示新提示
				setTimeout(() => {
					uni.showToast({
						title: message,
						icon: 'none',
						duration: 2000 // 延长显示时间到2秒
					});
				}, 100);
			},
			closeModal() {
				this.$refs.customModal.close();
			},
			// 构建预下单接口参数
			buildPreOrderParams() {
				console.log(this.flightInfo, this.bookingData, 'this.flightIqwwwwnfo')
				if (!this.bookingData || !this.flightInfo) {
					return null;
				}

				const {
					flightInfo,
					originalData
				} = this.bookingData;
				// 创建originalData的深拷贝，避免修改原对象
				const originalDataCopy = JSON.parse(JSON.stringify(originalData));

				// 在副本上添加新的cabins属性
				originalDataCopy.cabins = flightInfo.cabins;
				originalDataCopy.from_city_name = flightInfo.fromCity
				originalDataCopy.to_city_name = flightInfo.toCity
				// 使用处理后的副本
				const selectFlights = [originalDataCopy];
				const passengers = this.passengers.map(item => ({
					birthday: item.birthday,
					card_no: item.card_no,
					card_type: item.card_type,
					mobile: item.mobile,
					name: item.name,
					sex: item.sex,
					ticket_type: item.ticket_type
				}));

				// 构建完整参数
				const params = {
					contact_mobile: this.contactPhone, //联系人电话
					contact_name: this.contactName, //联系人
					insurance_codes: this.insurance_code, //保险编码
					insurance_amount: this.insurance_amount, //保险金额
					passengers: passengers, //乘坐人信息
					is_apply_reimbursement: 0, //是否申请发票 0否 1是
					flight_range_type: 0, //航程类型 单程 = 0, 往返 = 1
					flights: selectFlights,

				};
				return params;
			},
			// 调用预下单接口
			callPreOrderAPI() {
				const params = this.buildPreOrderParams();
				if (!params) {
					uni.showToast({
						title: '构建订单参数失败',
						icon: 'none'
					});
					return;
				}

				// 显示加载提示
				uni.showLoading({
					title: '提交订单中...'
				});

				const app = getApp();
				if (this.payTypes == 0) {
					//微信支付
					app.post('/api/flight/createOrder', params, (res) => {
						uni.hideLoading();
						if (res.code === 200 && res.data) {
							// 预下单成功，处理支付流程
							// 微信支付 
							this.orderId = res.data.order_no;
							uni.navigateTo({
								url: `/shopEx/components/cashier/cashier?order_no=${encodeURIComponent(this.orderId)}` +
									`&goods_price=${encodeURIComponent(this.totalAmount || 0)}` +
									`&org_table=${encodeURIComponent('flight_order')}`
							});
							// app.post('/api/flight/autoPay', {
							// 	pay_type: 1,
							// 	order_id: res.data.order_id
							// }, (res) => {
							// 	if (res.code == 200) {
							// 		uni.requestPayment({
							// 			provider: 'wxpay',
							// 			timeStamp: res.data.timeStamp,
							// 			nonceStr: res.data.nonceStr,
							// 			package: res.data.package,
							// 			signType: "RSA",
							// 			paySign: res.data.paySign,
							// 			success: function(res) {
							// 				uni.showToast({
							// 					title: '支付成功',
							// 					icon: 'success'
							// 				});
							// 				setTimeout(() => {
							// 					uni.navigateTo({
							// 						url: '/shopEx/internationalairticket/flight-order/index'
							// 					})
							// 				}, 1000)
							// 			},
							// 			fail: function(res) {
							// 				//支付失败的操作
							// 				let message = '支付失败';
							// 				if (res.errmessage == 'requestPayment:fail cancel') {
							// 					message = '用户取消支付';
							// 				}
							// 			}
							// 		});
							// 	} else {
							// 		uni.showToast({
							// 			title: res.message,
							// 			icon: 'none'
							// 		})
							// 		return
							// 	}
							// }, function(err) {
							// 	console.error('获取配置失败', err)
							// })



						} else {
							// 预下单失败
							// console.error('预下单失败:', res);
							// uni.showToast({
							// 	title: res.message || '订单提交失败，请重试',
							// 	icon: 'none',
							// 	duration: 3000
							// });
							this.showToast(res.message || '订单提交失败，请重试');
						}
					}, (error) => {
						uni.hideLoading();
						this.showToast(res.message || '订单提交失败，请重试');
						// console.error('预下单接口调用失败:', error);
						// uni.showToast({
						// 	title: '网络请求失败，请检查网络连接',
						// 	icon: 'none',
						// 	duration: 3000
						// });
					});

				} else {
					uni.hideLoading();
					// 余额支付
					this.$refs.customModal.open();
				}
			},
			confirmPay() {
				uni.showLoading({
					title: '请稍后...'
				})

				const params = this.buildPreOrderParams();
				app.post('/api/flight/createOrder', params, (res) => {
					uni.hideLoading()
					if (res.code === 200 && res.data) {
						app.post('/api/flight/autoPay', {
							pay_type: 2,
							order_id: res.data.order_id

						}, (res) => {
							this.tostShow = false
							if (res.code == 200) {
								uni.showToast({
									title: '支付成功！',
									icon: 'success'
								})
								setTimeout(() => {
									uni.navigateTo({
										url: '/shopEx/internationalairticket/flight-order/index'
									})
								}, 1000)
							} else {
								this.showToast(res.message || '订单提交失败，请重试');
								// uni.showToast({
								// 	title: res.message,
								// 	icon: 'none'
								// })
								return
							}
							this.$refs.customModal.close();
						}, function(err) {
							console.error('获取配置失败', err)
							uni.hideLoading()
						})
					}
				})
			},
			// 处理支付流程
			handlePaymentFlow(orderData) {
				console.log('处理支付流程:', orderData);

				// 预下单成功，跳转到支付页面
				// 构建支付页面需要的数据
				const paymentData = {
					// 订单基本信息
					orderId: orderData.order_id || '',
					paymentAmount: this.totalAmount,

					// 航班信息
					flightInfo: this.flightInfo,
					bookingData: this.bookingData,
					// 乘客信息
					passengers: this.passengers,

					// 联系人信息
					contactPhone: this.contactPhone,
				};

				// 将数据编码后传递给支付页面
				const encodedData = encodeURIComponent(JSON.stringify(paymentData));

				uni.navigateTo({
					url: `/shopEx/internationalairticket/payment/index?orderData=${encodedData}`
				});
			},

		}
	}
</script>

<style lang="scss" scoped>
	.order-confirm-container {
		width: 100%;
		height: 100vh;
		padding-bottom: 200rpx;
		background-color: #f5f5f5;
		display: flex;
		flex-direction: column;
	}

	.flex {
		display: flex;
		align-items: center;
	}

	.content-scroll {
		// flex: 1;
		// background-color: #f5f5f5;
		// padding-bottom: 80px;
	}

	/* 航班基本信息 */
	.flight-basic-info {
		position: relative;
		margin-bottom: 20rpx;
		background: #fff;

		.basic_bg {
			height: 56rpx;
			width: 100%;
		}

		.route-info {
			position: absolute;
			top: 0%;
			padding-right: 30rpx;
			width: 100%;
			justify-content: space-between;

			.route-left {
				display: flex;
				align-items: center;
				gap: 12px;

				.trip-tag {
					padding: 4px 12px;

					.trip-tag-text {
						font-size: 12px;
						color: #ffffff;
						font-weight: 500;
					}
				}

				.route-section {
					display: flex;
					align-items: center;

					.route-text {
						font-size: 28rpx;
						color: #333333;
						font-weight: 中等;
					}

					.route-arrow {
						margin: 0 10px;
						font-size: 16px;
						color: #007aff;
						font-weight: bold;
					}
				}
			}

			.route-right {
				display: flex;
				align-items: center;
				flex-direction: row;
				justify-content: space-between;

				.summary-info {
					display: flex;
					justify-content: space-between;
					// padding-top: 15px;
					// margin-top: 15px;
					border-top: 1px dashed #eee;

					.summary-item {
						font-size: 13px;
						color: #212121;
					}
				}

				.date-info {
					font-size: 28rpx;
					color: #212121;
					align-self: center;
				}
			}

		}

		.route-air {
			background-color: #ffffff;
			justify-content: center;
			flex-direction: column;
			margin-top: 30rpx;

			.route-left,
			.route-right {
				flex-direction: column;
			}

			.route-time {
				font-size: 40rpx;
				font-weight: 特粗;
				font-family: "苹方";
				color: #212121;
			}

			.route-text {
				font-size: 24rpx;
				color: #212121;
				font-weight: 中等;
			}

			.arrow {
				width: 140rpx;
				height: 8rpx;
				font-size: 16px;
				margin: 0 30rpx;
				color: #007aff;
				font-weight: bold;
			}

			.airFlight {
				color: #999999;
				font-size: 12px;
				font-weight: 中等;
				font-family: "苹方";
				gap: 10rpx;
				margin-top: 20rpx;

				image {
					width: 22rpx;
					height: 26rpx;
				}
			}

			.route-pass {
				display: flex;
				flex-wrap: wrap;
				/* 元素之间的间距（上下 左右） */
				width: 100%;
				/* 确保宽度充满父容器 */
				flex-direction: row;
				color: #999999;
				font-size: 24rpx;
				font-weight: 500;
				font-family: "苹方";
				padding: 20rpx;

				.price-item {
					/* 每个价格项作为一个整体，确保内部不拆分 */
					white-space: nowrap;
					/* 防止内部文本换行 */
					font-size: 24rpx;
				}
			}
		}



		.segments-container {
			margin-bottom: 15px;
		}

		.segment-item {
			margin-bottom: 20px;
			position: relative;

			&:last-child {
				margin-bottom: 0;
			}
		}

		.time-info {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 10px;

			.departure-time,
			.arrival-time {
				flex: 0 0 30%;
				display: flex;
				flex-direction: column;

				.time {
					font-size: 22px;
					font-weight: bold;
					color: #333333;
					margin-bottom: 4px;
				}

				.airport {
					font-size: 14px;
					color: #666666;
					margin-bottom: 2px;
				}

				.terminal {
					font-size: 12px;
					color: #999;
				}
			}

			.arrival-time {
				align-items: flex-end;
				text-align: right;
			}

			.duration-info {
				flex: 0 0 40%;
				display: flex;
				flex-direction: column;
				align-items: center;

				.duration {
					font-size: 14px;
					color: #666666;
					margin-bottom: 8px;
				}

				.duration-line {
					width: 100%;
					height: 1px;
					background-color: #007aff;
					position: relative;

					&.last-segment {
						background-color: transparent;
					}

					.plane-icon {
						position: absolute;
						top: -10px;
						right: -10px;
						color: #007aff;
					}
				}

				.flight-no {
					font-size: 13px;
					color: #007aff;
					margin-top: 5px;
					font-weight: 500;
				}

				.plane-type {
					font-size: 12px;
					color: #999;
					margin-top: 2px;
				}
			}
		}

		.transfer-info {
			text-align: center;
			padding: 5px 0;

			.transfer-text {
				font-size: 13px;
				color: #ff6b35;
				background-color: rgba(255, 107, 53, 0.1);
				padding: 3px 10px;
				border-radius: 12px;
			}
		}


	}

	.flight-card {
		background-color: #ffffff;
		border-radius: 12px;
		padding: 20px 15px;
		margin: 10px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

		.flight-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 20px;

			.trip-tag {
				background-color: #007aff;
				border-radius: 6px;
				padding: 4px 12px;

				&.return-tag {
					background-color: #007aff;
				}

				.trip-tag-text {
					font-size: 12px;
					color: #ffffff;
					font-weight: 500;
				}
			}

			.route-section {
				display: flex;
				align-items: center;
				flex: 1;
				justify-content: center;

				.route-text {
					font-size: 16px;
					color: #333333;
					font-weight: 500;
				}

				.route-arrow {
					margin: 0 8px;
					font-size: 14px;
					color: #666666;
				}
			}

			.date-info {
				font-size: 14px;
				color: #666666;
			}
		}

		.flight-time-info {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 15px;

			.departure-time,
			.arrival-time {
				flex: 1;
				display: flex;
				flex-direction: column;

				.time {
					font-size: 24px;
					font-weight: bold;
					color: #333333;
					margin-bottom: 4px;
				}

				.airport {
					font-size: 12px;
					color: #666666;
				}
			}

			.arrival-time {
				align-items: flex-end;
				text-align: right;
			}

			.duration-info {
				flex: 1;
				display: flex;
				flex-direction: column;
				align-items: center;

				.duration {
					font-size: 12px;
					color: #666666;
					margin-bottom: 8px;
				}

				.duration-line {
					width: 80px;
					height: 1px;
					background-color: #007aff;
				}
			}
		}

		.airline-info {
			margin-bottom: 15px;

			.airline-text {
				font-size: 14px;
				color: #007aff;
				font-weight: 500;
			}
		}

		.cabin-price-info {
			display: flex;
			flex-direction: column;
			align-items: flex-start;

			.cabin-type {
				font-size: 16px;
				color: #333333;
				font-weight: 500;
				margin-bottom: 10px;
			}

			.price-breakdown {
				display: flex;
				flex-direction: row;
				align-items: center;
				width: 100%;

				.price-item {
					font-size: 14px;
					color: #666666;
					flex: 1;
					text-align: center;

					&:first-child {
						text-align: left;
					}
				}

				.price-divider-vertical {
					width: 1px;
					height: 20px;
					background-color: #e0e0e0;
					margin: 0 8px;
				}
			}
		}
	}

	/* 联系人信息区域 */
	.contact-section {
		background-color: #ffffff;
		border-radius: 12rpx;
		padding: 20rpx 15px;
		margin: 10px;
		// box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

		.contact-row {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 20rpx;

			&:last-child {
				margin-bottom: 0;
			}

			.title-text {
				font-size: 28rpx;
				color: #212121;
				font-weight: 500;
			}

			.phone-input,
			.email-input {
				font-size: 28rpx;
				color: #212121;
				flex: 1;
				text-align: right;
				border: none;
				outline: none;
				background: transparent;

				&::placeholder {
					color: #999999;
				}
			}
		}
	}

	.con-Insurance {
		background-color: #ffffff;
		border-radius: 12rpx;
		padding: 20rpx 15px;
		margin: 10px;
		justify-content: space-between;

		.con-Insurance-item {
			align-items: center;
			justify-content: space-between;
			line-height: 1.8;
			font-size: 28rpx;
			margin-bottom: 20rpx;

			&:last-child {
				margin-bottom: 0;
			}

			.Insurance-right {
				.Insurance-price {
					margin-right: 40rpx;
					margin-top: -10rpx;
				}

				.radio-button {
					image {
						width: 30rpx;
						height: 30rpx;
						margin-right: 8rpx;
					}

					&.checked {
						border-color: #016ef7;
						background-color: #016ef7;

						.radio-inner {
							width: 14rpx;
							height: 14rpx;
							background-color: rgba(60, 156, 255, 1);
							border-radius: 50%;
						}
					}
				}

			}
		}
	}

	.pay_ment {
		background-color: #ffffff;
		border-radius: 12rpx;
		padding: 20rpx 15px;
		margin: 10px;
		justify-content: space-between;
		margin-bottom: 100rpx;

		.pay_ment_view:nth-last-child(1) {
			border-bottom: 0 !important;
		}

		.pay_ment_view {
			padding: 20rpx 0;
			justify-content: space-between;
			font-size: 28rpx;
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



	/* 乘机人选择区域 */
	.passenger-section {
		background: #fff;
		padding: 20rpx;
		margin: 20rpx;

		.section-title {
			background-color: #ffffff;
			border-radius: 12rpx;
			margin: 10rpx;
			display: flex;
			// justify-content: space-between;
			// align-items: center;
			flex-direction: column;

			.title-actions {
				display: flex;
				gap: 20rpx;
				align-items: center;
			}

			.title-text {
				color: #212121;
				font-size: 30rpx;
				font-weight: 粗体;
				font-family: "苹方";
			}



		}

		.add-passenger-btn {
			width: 100%;
			border-radius: 6rpx;
			padding: 16rpx 0px;
			border-radius: 4px;
			margin: 40rpx 0;
			opacity: 1;
			text-align: center;
			background: #edf6ff;
			justify-content: center;
			gap: 20rpx;

			.add-icon {
				width: 32rpx;
				height: 32rpx;
				line-height: 32rpx;
				opacity: 1;
				border-radius: 100%;
				background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
			}

			.add-btn-text {
				font-size: 30rpx;
				color: #016FF7;
			}
		}


		.passenger-list {
			margin-top: 15px;

			.passenger-item {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 24rpx 20rpx;
				border-bottom: 1px solid #f0f0f0;

				&:last-child {
					border-bottom: none;
				}

				.passenger-info {
					flex: 1;
					gap: 30rpx;

					.passenger-name {
						color: #212121;
						font-weight: 500;
						margin-right: 10px;
						font-size: 28rpx;
						font-family: "苹方";
					}

					.passenger-type {
						font-size: 26rpx;
						color: #999999;
						border: 1.4rpx solid #eeeeee;
						padding: 2px 6px;
						border-radius: 8rpx;
						margin-right: 10px;
					}

					.passenger-id {
						font-size: 26rpx;
						color: #999999;
						display: block;
						margin-top: 4px;
					}
				}

				.passenger-actions {
					margin-right: 40rpx;

					.remove-btn {
						width: 36rpx;
						height: 36rpx;
						font-size: 14px;
						border-radius: 4px;
					}
				}
			}
		}

		.no-passenger-tip {
			text-align: center;
			padding: 30px 0;

			.tip-text {
				font-size: 14px;
				color: #999999;
			}
		}
	}

	/* 底部支付栏 */
	.bottom-payment-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		background-color: #ffffff;
		padding: 15px;
		display: flex;
		align-items: center;
		justify-content: space-between;

		.total {
			display: flex;
			flex-direction: column;

			.total-price {
				display: flex;
				align-items: baseline;

				.total-label {
					font-size: 14px;
					color: #666666;
					margin-right: 8px;
				}

				.total-amount {
					font-size: 40rpx;
					color: #FF8812;
					font-weight: bold;
				}
			}

			.total-tip {
				color: #999999;
				font-size: 24rpx;
			}
		}


		.payment-btn {
			background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
			border-radius: 104rpx;
			width: 272rpx;
			height: 90rpx;
			line-height: 90rpx;
			text-align: center;

			.payment-text {
				color: #ffffff;
				font-size: 30rpx;
				font-weight: bolder;
			}
		}
	}

	.detail-popup {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 1000;
		display: flex;
		align-items: flex-end;
		justify-content: center;

		.popup-content {
			background-color: #ffffff;
			border-radius: 20px 20px 0 0;
			width: 100%;
			max-height: 80vh;
			padding: 0;
			animation: slideUp 0.3s ease-out;

			.popup-header {
				padding: 20rpx 20rpx 10rpx 20rpx;
				border-bottom: 2rpx solid #f0f0f0;
				text-align: center;
				position: relative;

				.popup-title {
					font-size: 18px;
					font-weight: 600;
					color: #333333;
				}

				.popup-close {
					position: absolute;
					right: 3%;
					top: 26%;
				}
			}

			.popup-section {
				padding: 30rpx 20rpx;

				.popup-item {
					line-height: 2;

					.popup-cost {
						color: #999999;
						font-size: 28rpx;
						justify-content: space-between;
					}

					.bold {
						color: #212121;
						font-weight: bolder;
					}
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

	/* 添加乘机人弹窗 */
	.passenger-popup {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 1000;
		display: flex;
		align-items: flex-end;
		justify-content: center;

		.popup-content {
			background-color: #ffffff;
			border-radius: 20px 20px 0 0;
			width: 100%;
			max-height: 80vh;
			padding: 0;
			animation: slideUp 0.3s ease-out;

			.popup-header {
				padding: 20px 20px 10px 20px;
				border-bottom: 1px solid #f0f0f0;
				text-align: center;

				.popup-title {
					font-size: 18px;
					font-weight: 600;
					color: #333333;
				}
			}

			.form-section {
				padding: 20px;

				.form-item {
					display: flex;
					align-items: center;
					padding: 15px 0;
					border-bottom: 1px solid #f0f0f0;

					&:last-child {
						border-bottom: none;
					}

					.form-label {
						font-size: 16px;
						color: #333333;
						width: 100px;
						flex-shrink: 0;
					}

					.form-value {
						font-size: 16px;
						color: #333333;
						flex: 1;

						.gender_view {
							width: 100%;

							view {
								width: 30%;
							}

							image {
								position: relative !important;
								width: 30rpx !important;
								height: 30rpx !important;
								margin-right: 10rpx;
							}
						}

						.uni_input {
							width: 100%;
							justify-content: space-between;
						}

						text {
							color: #212121;
							font-size: 30rpx;
						}

						image {
							width: 16rpx;
							height: 26rpx;
						}
					}

					.form-input {
						font-size: 16px;
						color: #333333;
						flex: 1;
						border: none;
						outline: none;
						background: transparent;

						&::placeholder {
							color: #999999;
						}
					}
				}
			}
		}
	}

	@keyframes slideUp {
		from {
			transform: translateY(100%);
		}

		to {
			transform: translateY(0);
		}
	}

	/* 弹窗按钮样式 */
	.popup-buttons {
		display: flex;
		gap: 15px;
		padding: 20px;

		.popup-btn {
			flex: 1;
			padding: 12px 0;
			border-radius: 8px;
			text-align: center;

			.btn-text {
				font-size: 16px;
				font-weight: 500;
			}

			&.cancel-btn {
				background-color: #f5f5f5;
				border: 1px solid #e0e0e0;

				.btn-text {
					color: #666666;
				}
			}

			&.confirm-btn {
				background-color: #007aff;
				border: 1px solid #007aff;

				.btn-text {
					color: #ffffff;
				}
			}
		}
	}
</style>