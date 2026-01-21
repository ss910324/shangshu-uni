<template>
	<view class="flight-list-container">
		<!-- 自定义导航栏 -->
		<view class="custom-navbar" :style="{
		  height: navHeight + 'px',
		  paddingTop: statusBarHeight + 'px'
		}">
			<view class="navbar-content">
				<view class="back-btn" @click="goBack">
					<view class="back-icon">
						<view class="back-arrow"></view>
					</view>
				</view>
				<view class="navbar-title">
					<text v-if="tripType === 'oneway'">{{ departure }}—{{ arrival }}</text>
					<text v-else>去/返：{{ departure }}—{{ arrival }}</text>
				</view>
				<view class="navbar-right-space" :style="{ width: menuButtonWidth + 'px' }"></view>
			</view>
		</view>

		<!-- 顶部内容区（日期选择器 + 舱位筛选） -->
		<view class="top-content" :style="{ top: navHeight + 'px' }">
			<!-- 日期选择器 -->
			<view class="date-selector">
				<view class="date-container">
					<scroll-view class="date-scroll" scroll-x="true" :scroll-left="scrollLeft">
						<view class="date-list">
							<view v-for="(date, index) in dateList" :key="index" class="date-item"
								:class="{ active: selectedDateIndex === index }" @click="selectDate(index)">
								<text class="date-text">{{ date.month }}-{{ date.day }}</text>
								<text class="week-text">{{ date.weekText }}</text>
								<view class="active-underline" v-if="selectedDateIndex === index"></view>
							</view>
						</view>
					</scroll-view>
					<view class="calendar-btn" @click="openCalendar">
						<text class="calendar-icon"></text>
						<text>日期</text>
					</view>
				</view>
			</view>
		</view>


		<!-- 加载状态 -->
		<view v-if="loading" class="loading-container">
			<text class="loading-text">正在搜索航班...</text>
		</view>

		<!-- 航班列表 -->
		<view v-else class="flight-list">
			<view v-for="(flight, index) in flightList" :key="index" class="flight-item" @click="selectFlight(flight)">
				<view class="flight-left">
					<image :src="flight.airline_logo_url" mode="" class="flight-left-img"></image>
				</view>
				<view class="flight-right">
					<view class="flight-header">
						<view class="flight-time">
							<view class="departure-info">
								<text class="time">{{ flight.departureTime }}</text>
								<text class="airport">{{ flight.departureAirport }}</text>
							</view>

							<view class="flight-duration">
								<image :src="imgUrl + '/upload/airticket/flyline.png'" class="plane-icon"></image>
							</view>

							<view class="arrival-info">
								<text class="time">{{ flight.arrivalTime }}</text>
								<text class="airport">{{ flight.arrivalAirport }}</text>

							</view>

						</view>
						<view class="flight-companyInfo">
							{{flight.airline_company}}{{flight.flight_no}} | {{flight.fly_duration}}
							<!-- {{flight.airline_company}}{{flight.flight_no}} | {{flight.craft_type}} | {{flight.fly_duration}} -->
						</view>
					</view>

					<view class="flight-price">
						<text class="flight-audlt">
							￥{{flight.min_pay_price}}
							<text class="flight-tip">起</text>
						</text>
						<text class="flight-child" v-if="childRadio">儿童￥{{flight.min_child_pay_price}}</text>
						<text class="flight-child" v-if="babyRadio">婴儿￥{{flight.min_baby_pay_price}}</text>
					</view>
				</view>

			</view>
			<uni-load-more status="no-more" v-if="flightList.length != 0"></uni-load-more>

			<!-- 无符合条件的航班 -->
			<view v-if="!loading && flightList.length === 0" class="no-flight">
				<text>暂无符合条件的航班</text>
			</view>
		</view>

		<!-- 底部筛选 -->
		<view class="bottom_filte flex">
			<!-- 			<view class="flex" @click="onPopup">
				<image
					v-if="trains_type.length > 0 || from_time.length > 0 || to_time.length > 0 || keyword_from_station.length > 0 || keyword_to_station.length > 0"
					:src="imgUrl + '/upload/train_ticket/icon_act_4.png'" mode=""></image>
				<image v-else :src="imgUrl + '/upload/train_ticket/icon_4.png'" mode=""></image>
				<text
					:class="trains_type.length > 0 || from_time.length > 0 || to_time.length > 0 || keyword_from_station.length > 0 || keyword_to_station.length > 0?'active':''">筛选</text>
			</view> -->
			<view class="flex" @click="onChange(2)">
				<image :src="imgUrl + '/upload/train_ticket/icon_7.png'" mode="" v-if="act_7 == false"></image>
				<image :src="imgUrl + '/upload/train_ticket/icon_act_7.png'" mode="" v-else></image>
				<text :class="act_7 == true?'active':''">价格最高</text>
			</view>
			<view class="flex" @click="onChange(0)">
				<image :src="imgUrl + '/upload/train_ticket/icon_5.png'" mode="" v-if="act_5 == false"></image>
				<image :src="imgUrl + '/upload/train_ticket/icon_act_5.png'" mode="" v-else></image>
				<text :class="act_5 == true?'active':''">发时最晚</text>
			</view>
			<view class="flex" @click="onChange(1)">
				<image :src="imgUrl + '/upload/train_ticket/icon_6.png'" mode="" v-if="act_6 == false"></image>
				<image :src="imgUrl + '/upload/train_ticket/icon_act_6.png'" mode="" v-else></image>
				<text :class="act_6 == true?'active':''">耗时最长</text>
			</view>

		</view>


		<uni-calendar ref="calendar" class="uni-calendar--hook" :clear-date="true" :date="info.date"
			:insert="info.insert" :lunar="info.lunar" :startDate="info.startDate" :endDate="info.endDate"
			:range="info.range" @confirm="confirm" @close="close" />
	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		name: 'FlightList',
		data() {
			return {
				imgUrl: baseURL,
				act_5: false,
				act_6: false,
				act_7: false,
				tripType: 'oneway',
				departure: '武汉',
				arrival: '上海',
				babyRadio: false,
				childRadio: false,
				selectedDateIndex: 0,
				scrollLeft: 0,
				dateList: [],
				// 导航栏和顶部内容区尺寸
				navHeight: 0,
				statusBarHeight: 0,
				menuButtonWidth: 0,
				menuButtonHeight: 0,
				topContentHeight: 80, // 修正高度计算，确保内容可见
				// 搜索参数
				searchParams: {
					fromCity: '',
					toCity: '',
					fromAirportCode: '',
					toAirportCode: '',
					departDate: '',
					routeType: 'OW',
					cabinClass: '1',

				},
				selectedCabin: '1',
				cabinTypes: {
					'3': '头等舱',
					'2': '公务舱',
					'1': '经济舱'
				},
				loading: false,
				flightList: [],
				from_air_type: 0, //1=发车最早，2=发车最晚
				run_time_type: 0, //1=历时最长，2=历时最短
				ticket_price_type: 2, //1=价格最高，2=价格最低
			}
		},
		onLoad(options) {
			console.log('flight-list 接收到的参数:', options);

			if (options.fromCity) {
				// 出发地
				this.searchParams.fromCity = decodeURIComponent(options.fromCity);
				this.departure = this.searchParams.fromCity;
			}
			if (options.selectedCabin) {
				// 舱位
				this.searchParams.cabinClass = decodeURIComponent(options.selectedCabin);
			}
			if (options.toCity) {
				//目的地
				this.searchParams.toCity = decodeURIComponent(options.toCity);
				this.arrival = this.searchParams.toCity;
			}
			if (options.fromAirportCode) {
				this.searchParams.fromAirportCode = decodeURIComponent(options.fromAirportCode);
			}
			if (options.toAirportCode) {
				this.searchParams.toAirportCode = decodeURIComponent(options.toAirportCode);
			}
			if (options.departDate) {
				this.searchParams.departDate = decodeURIComponent(options.departDate);
			}
			if (options.routeType) {
				this.searchParams.routeType = decodeURIComponent(options.routeType);
			}
			if (options.childRadio) {
				this.childRadio = decodeURIComponent(options.childRadio) === 'true';
			}
			if (options.babyRadio) {
				this.babyRadio = decodeURIComponent(options.babyRadio) === 'true';
			}
			if (options.tripType) {
				this.tripType = decodeURIComponent(options.tripType);
			}

			if (options.cabinClass && ['1', '2', '3'].includes(options.cabinClass)) {
				this.selectedCabin = options.cabinClass;
				this.searchParams.cabinClass = options.cabinClass;
			}

			this.initNavBar()
			this.initDateList()
			this.searchFlights()
		},
		methods: {
			onChange(index) {
				if (index == 0) {
					this.act_5 = !this.act_5
					this.act_6 = false
					this.act_7 = false
					if (this.act_5 == true) {
						this.from_air_type = 2
						this.run_time_type = 0
						this.ticket_price_type = 0
					} else {
						this.from_air_type = 0
					}
				} else if (index == 1) {
					this.act_6 = !this.act_6
					this.act_5 = false
					this.act_7 = false
					if (this.act_6 == true) {
						this.run_time_type = 2
					} else {
						this.run_time_type = 0
					}
				} else if (index == 2) {
					this.act_7 = !this.act_7
					this.act_6 = false
					this.act_5 = false
					this.run_time_type = 0
					this.from_air_type = 0
					if (this.act_7 == true) {
						this.ticket_price_type = 1
					} else if (this.act_7 == false) {
						this.ticket_price_type = 2
					}
				}
				this.searchFlights()
			},
			confirm(e) {
				this.searchParams.departDate = e.fulldate;
				// 以日历选中的日期为起点重新生成列表
				this.initDateList(this.searchParams.departDate);
				this.searchFlights();
			},
			close() {
				console.log('弹窗关闭');
			},
			initNavBar() {
				const systemInfo = uni.getSystemInfoSync()
				this.statusBarHeight = systemInfo.statusBarHeight

				// #ifdef MP-WEIXIN
				if (uni.getMenuButtonBoundingClientRect) {
					const menuButtonInfo = uni.getMenuButtonBoundingClientRect()
					this.menuButtonWidth = menuButtonInfo.width
					this.menuButtonHeight = menuButtonInfo.height
					this.navHeight = this.statusBarHeight + menuButtonInfo.height + 10
				} else {
					this.navHeight = this.statusBarHeight + 44
					this.menuButtonWidth = 87
				}
				// #endif

				// #ifndef MP-WEIXIN
				this.navHeight = this.statusBarHeight + 44
				this.menuButtonWidth = 0
				// #endif
			},

			initDateList(targetDate = null) {
				// 确定目标日期（优先使用搜索参数中的日期，其次用传入的日期，最后用当前日期）
				let target = targetDate ?
					(targetDate instanceof Date ? targetDate : new Date(targetDate)) :
					(this.searchParams.departDate ? new Date(this.searchParams.departDate) : new Date());

				// 验证日期有效性
				if (isNaN(target.getTime())) {
					console.error('日期无效，使用当前日期作为起点');
					target = new Date();
				}

				const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
				this.dateList = [];

				// 以目标日期为起点，生成30天的列表（目标日期是第0项）
				for (let i = 0; i < 30; i++) {
					const date = new Date(target.getTime() + i * 24 * 60 * 60 * 1000);
					const year = date.getFullYear();
					const month = String(date.getMonth() + 1).padStart(2, '0');
					const day = String(date.getDate()).padStart(2, '0');
					const week = weekNames[date.getDay()];

					this.dateList.push({
						year: String(year),
						month,
						day,
						week,
						weekText: '周' + week,
						fullDate: date,
						formattedDate: `${year}-${month}-${day}`,
					});
				}

				// 选中日期固定为第0项
				this.selectedDateIndex = 0;
				// 无需滚动，因为第0项默认在可视区域首位
				this.scrollLeft = 0;
			},
			setSelectedDateFromParams() {
				if (this.searchParams.departDate) {
					// 以搜索参数中的日期为起点重新生成列表
					this.initDateList(this.searchParams.departDate);
				} else {
					// 无搜索参数时，以当前日期为起点
					this.initDateList();
				}
			},
			scrollToSelectedDate() {
				console.log(111111111)
				if (this.selectedDateIndex > 2) {
					const scrollPosition = (this.selectedDateIndex - 2) * 160
					this.scrollLeft = scrollPosition
				} else {
					this.scrollLeft = 0
				}
			},

			selectDate(index) {
				// 获取选中的日期
				const selectedDate = this.dateList[index];
				if (selectedDate && selectedDate.fullDate) {
					// 以选中日期为起点重新生成列表（选中日期会成为第0项）
					this.initDateList(selectedDate.fullDate);
					// 更新搜索参数
					this.searchParams.departDate = selectedDate.formattedDate;
					// 重新搜索航班
					this.searchFlights();
				}
			},
			selectCabin(cabinCode) {
				if (this.selectedCabin !== cabinCode) {
					this.selectedCabin = cabinCode;
					this.searchParams.cabinClass = cabinCode;
					this.searchFlights(); // 选择舱位调用接口
				}
			},

			selectFlight(flight) {
				const params = {
					flightData: encodeURIComponent(JSON.stringify(flight.originalData || flight)),
					flight_no: flight.flight_no || '', //航班号
					fromCity: this.departure,
					toCity: this.arrival,
					price: flight.price || '0', //价格
					from_date: this.searchParams.departDate || this.dateList[0].formattedDate, //开始日期
					from_city_code: this.searchParams.fromAirportCode, //出发机场code
					to_city_code: this.searchParams.toAirportCode, //到达机场code
					cabin_level: this.selectedCabin, //舱位
					cabinClass: this.selectedCabin, //舱位
					childRadio: this.childRadio, //是否携带儿童
					babyRadio: this.babyRadio //是否携带婴儿
				};
				const queryString = Object.keys(params)
					.map(key => `${key}=${params[key]}`)
					.join('&');

				uni.navigateTo({
					url: `/shopEx/internationalairticket/flight-detail/index?${queryString}`
				});
			},

			goBack() {
				uni.navigateBack()
			},

			openCalendar() {
				console.log('打开日历选择器')
				this.$refs.calendar.open()
			},

			searchFlights() {
				// 即使没有机场代码也尝试搜索，避免因参数问题导致无法显示数据
				this.loading = true;
				const apiParams = {
					from_date: this.searchParams.departDate || this.dateList[0].formattedDate,
					from_city_code: this.searchParams.fromAirportCode,
					to_city_code: this.searchParams.toAirportCode,
					cabin_level: this.searchParams.cabinClass,
					run_time_type: this.run_time_type,
					ticket_price_type: this.ticket_price_type,
					from_air_type: this.from_air_type,
				};
				const that = this;
				app.get('/api/flight/getShops', apiParams, function(res) {
					console.log('航班搜索结果:', res);
					that.loading = false;

					if (res.code === 200 && res.data && Array.isArray(res.data.voyage.flights)) {
						that.processFlightData(res.data.voyage.flights);
					} else {
						console.error('航班搜索失败:', res.message || '接口返回异常');
						uni.showToast({
							title: res.message || '搜索失败，请重试',
							icon: 'none'
						});
						that.flightList = [];
					}
				});
			},
			formatFlightDuration(durationStr) {
				// 处理空值情况
				if (!durationStr || typeof durationStr !== 'string') {
					return '0小时0分钟';
				}

				// 分割小时和分钟部分
				const [hoursStr, minsStr] = durationStr.split(':');

				// 转换为数字并处理可能的转换失败
				const hours = parseInt(hoursStr, 10) || 0;
				const mins = parseInt(minsStr, 10) || 0;

				// 格式化输出
				return `${hours}小时${mins}分钟`;
			},
			processFlightData(data) {
				if (Array.isArray(data) && data.length > 0) {
					// 处理接口返回的航班数据
					this.flightList = data.map(flight => {
						// 价格处理，确保显示整数
						const currency = flight.airline_code || 'CNY';
						const price = flight.adult_pay_price ? flight.adult_pay_price : '0';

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

						// 格式化机场显示（包含航站楼）
						const formatAirport = (airportName, terminal) => {
							let result = airportName || '';
							if (terminal && terminal !== '') {
								result += ` T${terminal}`;
							}
							return result;
						};

						// 提取第一段和最后一段航段信息（用于基础显示）
						const firstSegment = flight.from_date_time || null;
						const lastSegment = flight.to_date_time || null;

						// 航空公司信息
						const validatingCarrier = flight.airline_company || '未知航空公司';

						// 航班号（拼接所有航段）
						const flightNos = flight.flight_no || null;

						// 飞机型号
						let aircraft = flight.craft_type || '未知机型';

						// 中转次数（航段数-1）
						const stopNum = flight.stop_num;

						return {
							// 原始数据保存
							originalData: flight,

							// 显示用的基础信息
							airline_logo_url: flight.airline_logo_url,
							airline: validatingCarrier,
							currency: currency,
							flight_no: flightNos,
							aircraft: aircraft,
							price: price,
							// 出发到达信息（取首末航段）
							departureTime: firstSegment ? formatTime(firstSegment) : '',
							arrivalTime: lastSegment ? formatTime(lastSegment) : '',
							departureAirport: formatAirport(flight.from_airport_short_name, flight.from_terminal),
							arrivalAirport: formatAirport(flight.to_airport_short_name, flight.to_terminal),
							fly_duration: flight.fly_duration, //总飞行时长
							airline_company: flight.airline_company,
							stopNum: stopNum,
							craft_type: flight.craft_type,
							min_pay_price: flight.min_pay_price,
							min_child_pay_price: flight.min_child_pay_price,
							min_baby_pay_price: flight.min_baby_pay_price,
							child_pay_price: flight.cabins[0].cabin_price.child_sale_pay_price,
							baby_pay_price: flight.cabins[0].cabin_price.baby_sale_pay_price,
						};
					});
				} else {
					this.flightList = [];
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.flex {
		display: flex;
		align-items: center;
	}

	.flight-list-container {
		width: 100%;
		height: 100vh;
		background-color: #f5f5f5;
		display: flex;
		flex-direction: column;
	}

	/* 自定义导航栏 */
	.custom-navbar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		background-color: #ffffff;
		// border-bottom: 2rpx solid #e5e5e5;
		z-index: 999;

		.navbar-content {
			height: 88rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.back-btn {
				width: 88rpx;
				height: 88rpx;
				display: flex;
				align-items: center;
				justify-content: center;

				.back-icon {
					width: 48rpx;
					height: 48rpx;
					display: flex;
					align-items: center;
					justify-content: center;

					.back-arrow {
						width: 24rpx;
						height: 24rpx;
						border-left: 4rpx solid #333333;
						border-bottom: 4rpx solid #333333;
						transform: rotate(45deg);
					}
				}
			}

			.navbar-title {
				flex: 1;
				text-align: center;

				text {
					font-size: 36rpx;
					font-weight: 500;
					color: #333333;
				}
			}

			.navbar-right-space {
				height: 100%;
				display: flex;
				align-items: center;
				justify-content: center;
			}
		}
	}

	/* 顶部内容区 */
	.top-content {
		position: fixed;
		left: 0;
		right: 0;
		z-index: 998;
	}

	/* 日期选择器 */
	.date-selector {
		background-color: #ffffff;
		// border-bottom: 2rpx solid #e5e5e5;
		position: relative;
		overflow: visible;
		// padding-bottom: 30rpx;
		height: 140rpx;

		.date-container {
			display: flex;
			align-items: stretch;
			height: 100%;
			position: relative;

			.date-scroll {
				flex: 1;
				height: 100%;
				padding-right: 76rpx;
				overflow: visible;

				.date-list {
					display: flex;
					padding: 20rpx 30rpx;
					align-items: center;
					height: 100%;
					overflow: visible;

					.date-item {
						min-width: 120rpx;
						height: 120rpx;
						display: flex;
						flex-direction: column;
						align-items: center;
						justify-content: center;
						margin-right: 40rpx;
						position: relative;
						transition: all 0.3s ease;

						.date-text {
							font-size: 32rpx;
							font-weight: 400;
							color: #212121;
							margin-bottom: 8rpx;
							transition: color 0.3s ease;
						}

						.week-text {
							font-size: 28rpx;
							color: #212121;
							transition: color 0.3s ease;
							display: block;
							line-height: 1.2;
						}

						.active-underline {
							position: absolute;
							bottom: -10rpx;
							left: 50%;
							transform: translateX(-50%);
							width: 80rpx;
							height: 6rpx;
							// background-color: #007aff;
							border-radius: 3rpx;
							z-index: 2;
						}

						&.active {
							background: #edf6ff;

							.date-text,
							.week-text {
								color: #016FF7;
								font-weight: 500;
							}
						}
					}
				}
			}

			.calendar-btn {
				position: absolute;
				right: 0;
				top: 0;
				width: 76rpx;
				height: 100%;
				background-color: #ffffff;
				border-left: 2rpx solid #e5e5e5;
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				z-index: 10;

				.calendar-icon {
					font-size: 32rpx;
					color: #666666;
					line-height: 1;
				}
			}
		}
	}

	/* 舱位筛选栏 */
	.cabin-filter {
		height: 120rpx;
		background-color: #ffffff;
		border-bottom: 2rpx solid #e5e5e5;
		padding: 0 30rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;

		.cabin-options {
			display: flex;
			gap: 30rpx;
			overflow-x: auto;
			padding-bottom: 10rpx;

			.cabin-option {
				min-width: 160rpx;
				height: 60rpx;
				border-radius: 30rpx;
				background-color: #f5f5f5;
				display: flex;
				align-items: center;
				justify-content: center;
				gap: 10rpx;
				font-size: 28rpx;
				transition: all 0.2s ease;

				.cabin-name {
					color: #666666;
				}

				&.active {
					background-color: #007aff;

					.cabin-name {
						color: #ffffff;
					}
				}
			}
		}
	}

	/* 加载状态 */
	.loading-container {
		padding: 120rpx 60rpx;
		text-align: center;
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);

		.loading-text {
			font-size: 28rpx;
			color: #212121;
		}
	}

	/* 航班列表 */
	.flight-list {
		position: absolute;
		top: 20%;
		width: 100%;
		padding: 20rpx 20rpx;
		padding-bottom: 200rpx;

		.flight-item {
			display: flex;
			align-items: center;
			background-color: #ffffff;
			border-radius: 24rpx;
			padding: 32rpx;
			margin-bottom: 24rpx;

			.flight-left {
				.flight-left-img {
					width: 60rpx;
					height: 60rpx;
				}
			}

			.flight-right {
				flex: 1;
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-left: 20rpx;

				.flight-time {
					display: flex;
					align-items: center;
					justify-content: space-between;

					.departure-info,
					.arrival-info {
						display: flex;
						flex-direction: column;

						.time {
							font-size: 36rpx;
							font-weight: bold;
							color: #212121;
							margin-bottom: 8rpx;
						}

						.airport {
							font-size: 24rpx;

						}
					}

					.arrival-info {
						align-items: flex-end;
						text-align: right;
					}

					.flight-company {

						font-size: 24rpx;
					}

					.flight-duration {
						flex: 1;
						display: flex;
						flex-direction: column;
						align-items: center;
						margin: 0 20rpx;

						.duration {
							font-size: 24rpx;
							color: #666666;
							margin-bottom: 16rpx;
						}

						.plane-icon {
							width: 120rpx;
							height: 6rpx;
						}

						.stop-container {
							display: flex;
							justify-content: center;
							align-items: center;
							margin-top: 4rpx;

							.stop-info {
								font-size: 20rpx;
								color: #ff6b35;
								background-color: #fff5f0;
								padding: 4rpx 12rpx;
								border-radius: 16rpx;
								border: 2rpx solid #ff6b35;
							}

							.direct-info {
								font-size: 20rpx;
								color: #00c851;
								background-color: #f0fff4;
								padding: 4rpx 12rpx;
								border-radius: 16rpx;
								border: 2rpx solid #00c851;
							}
						}
					}
				}

				.flight-price {

					display: flex;
					flex-direction: column;
					align-items: center;

					.flight-audlt {
						font-size: 34rpx;
						font-weight: bolder;
						color: #016FF7;

						.flight-tip {
							// color: #212121;
							font-size: 24rpx;
							margin-left: 5rpx;
						}
					}

					.flight-child {
						font-size: 24rpx;
						color: #666666;
					}
				}


			}

			.flight-header {
				display: flex;
				flex-direction: column;

				.flight-companyInfo {
					color: #666666;
					margin-top: 10rpx;
					font-size: 24rpx;

				}
			}

			.flight-extra {
				margin-top: 24rpx;
				padding-top: 24rpx;
				border-top: 2rpx solid #f0f0f0;

				.meal-info {
					font-size: 24rpx;
					color: #666666;
				}
			}
		}
	}

	.no-flight {
		padding: 120rpx 60rpx;
		text-align: center;
		font-size: 28rpx;
		color: #212121;
	}

	.bottom_filte {
		width: 100%;
		height: 92rpx;
		opacity: 1;
		background: #ffffff;
		padding: 30rpx;
		justify-content: space-between;
		align-items: center;
		position: fixed;
		left: 0;
		bottom: 0;

		image {
			width: 30rpx;
			height: 30rpx;
			margin-right: 8rpx;
		}

		text {
			color: #212121;
			font-size: 26rpx;
		}

		.active {
			color: #016FF7 !important;
		}
	}
</style>