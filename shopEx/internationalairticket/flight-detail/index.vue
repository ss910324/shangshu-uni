<template>
	<view class="flight-detail-container">
		<!-- 主要内容 -->

		<!-- 加载状态 -->
		<view v-if="loading" class="loading-container">
			<text class="loading-text">正在加载航班详情...</text>
		</view>

		<!-- 航班基本信息 -->
		<view v-else class="flight-basic-info">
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
					<text class="route-text">{{ fromCity }}</text>
					<text class="route-arrow">→</text>
					<text class="route-text">{{ toCity }}</text>
				</view>
				<view class="summary-info">
					<text class="summary-item">总时长: {{ flightInfo.fly_duration }}</text>
				</view>
			</view>
			<view class="route-air flex">
				<view class="flex">
					<view class="route-left flex">
						<text class="route-time">{{ flightInfo.from_date_time }}</text>
						<text class="route-text">{{ flightInfo.from_airport_name }}{{flightInfo.from_terminal}}</text>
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
		<view class="cabin-filter">
			<view class="cabin-options">
				<view class="cabin-option" :class="{ active: selectedCabin === '1' }" @click="selectCabin('1')">
					<text class="cabin-name">经济舱</text>
				</view>
				<view class="cabin-option" :class="{ active: selectedCabin === '2' }" @click="selectCabin('2')">
					<text class="cabin-name">公务舱</text>
				</view>
				<view class="cabin-option" :class="{ active: selectedCabin === '3' }" @click="selectCabin('3')">
					<text class="cabin-name">头等舱</text>
				</view>
			</view>
		</view>


		<!-- 仓位信息 -->
		<view v-if="!loading" class="price-section">
			<!-- 加载状态 -->
			<view v-if="isDetailLoading" class="loading-container">
				<text class="loading-text">正在加载...</text>
			</view>
			<view v-for="(option,index) in cabins" :key="index" class="price-item">
				<view class="price-row flex">
					<view class="price-left flex">
						<view class="price-detail ">
							<text class="flight-audlt">¥{{ option.cabin_price.adult_sale_pay_price }}</text>

							<text class="flight-child"
								v-if="childRadio">儿童￥{{option.cabin_price.child_sale_pay_price}}</text>
							<text class="flight-child"
								v-if="babyRadio">婴儿￥{{option.cabin_price.baby_sale_pay_price}}</text>
						</view>
						<view class="price-center">
							<text class="passenger-type"
								v-if="option.free_baggage_weight">托运行李额{{option.free_baggage_weight}}kg</text>
							<view class="price-info" @click.stop="openPoup(option)">查看退改政策
								<uni-icons type="right" size="14" color="#212121" style="font-weight: bold;" />
							</view>
							<text class="price-info">
								{{ cabinName }}{{ (option.discount * 10).toFixed(1) }}折
							</text>
						</view>
					</view>
					<view class="price-btn" @click="bookFlight(option)">

						<text class="seat_left"
							v-if="option.seat_left_num && option.seat_left_num < 5">剩{{option.seat_left_num}}张</text>

						<view class="seat_text">订</view>

					</view>

				</view>
			</view>
			<!-- 无价格数据提示 -->
			<view v-if="cabins.length == 0 && !isDetailLoading" class="no-price-container">
				<text class="no-price-text">暂无可用信息</text>
			</view>
		</view>
		<!-- 退改签政策弹窗 -->
		<view class="detail-popup" v-if="showDetailPopup" @click="closeDetailPopup">

			<view class="popup-content">
				<view class="popup-header">
					<!-- 背景容器：用于实现第一个图片居中 -->
					<view class="center-container flex">
						<image :src="imgUrl + '/upload/airticket/img_2.png'" class="title_img"></image>
					</view>
					<image :src="imgUrl + '/upload/airticket/img_5.png'" class="close"></image>
				</view>
				<view class="popup-section">
					<view class="popup-item">
						<view class="popup-item-header flex">
							<image :src="imgUrl + '/upload/airticket/img_3.png'"></image>
							<text>退改签说明</text>
						</view>
						<view class="popup-item-info">
							郑重声明:本客规仅供参考，不作为最终判定依据，具体以航司审核为准，如果平台数据有误请及时联系我们更正，若是介意请勿预定感谢您的理解。
						</view>
						<view class="popup-table flex">
							<uni-table border emptyText="暂无更多数据">
								<!-- 表格表头 -->
								<uni-tr class="table-header">
									<uni-th width="150" align="left">操作时间</uni-th>
									<uni-th width="80" align="left">退票费</uni-th>
									<uni-th width="80" align="left">改签费</uni-th>
								</uni-tr>

								<!-- 表格数据行 -->
								<uni-tr v-for="(item, index) in regulations.rules" :key="index" class="table-row">
									<uni-td class="row-text time-text">{{ item.timeNode}}</uni-td>
									<uni-td
										class="row-text amount-text">￥{{ item.adultRefundAmount ? item.adultRefundAmount : 0 }}/人</uni-td>
									<uni-td
										class="row-text amount-text">￥{{ item.babyChangeAmount ? item.babyChangeAmount : 0}}/人</uni-td>
								</uni-tr>
							</uni-table>
						</view>
					</view>
					<view class="popup-item">
						<view class="popup-item-header flex">
							<image :src="imgUrl + '/upload/airticket/img_4.png'"></image>
							<text>免费行李规定 </text>
							<text class="colorRed">(仅供参考，具体以航司规则为准)</text>
						</view>
						<view class="popup-table2 ">
							<view class="bag flex">
								<image :src="imgUrl + '/upload/airticket/img_8.png'"></image>
								<view class="bag1-right ">
									<view class="bag1-title">{{baggage_allowance.hand_luggage.type_name||''}}</view>
									<view class="bag1-text">
										<text>· {{baggage_allowance.hand_luggage.show_text||''}}</text>
										<text>

											<text>· </text>
											<text>{{baggage_allowance.hand_luggage.volume_length}}</text><text>*</text>
											<text>{{baggage_allowance.hand_luggage.volume_width}}</text><text>*</text>
											<text>{{baggage_allowance.hand_luggage.volume_high}}</text>
										</text>

									</view>


								</view>
							</view>
							<view class="bag flex">
								<image :src="imgUrl + '/upload/airticket/img_7.png'"></image>
								<view class="bag1-right ">
									<view class="bag1-title">{{baggage_allowance.checked_baggage.type_name||''}}</view>
									<text class="bag1-text">
										<text>· </text>
										<text>{{baggage_allowance.checked_baggage.volume_length}}</text><text>*</text>
										<text>{{baggage_allowance.checked_baggage.volume_width}}</text><text>*</text>
										<text>{{baggage_allowance.checked_baggage.volume_high}}</text>
									</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		name: 'FlightDetail',
		data() {
			return {
				imgUrl: baseURL,
				childRadio: false,
				babyRadio: false,
				regulations: {
					baggage_allowance: {},
					rules: [], // 确保rules是数组，避免循环时出错
				},
				baggage_allowance: {
					checked_baggage: null,
					hand_luggage: null
				}, //免费行李规定
				selectedCabin: '1', //经济舱
				selectedPrice: '', // 默认选中价格
				showBookingPopup: false, // 控制预订弹窗显示
				activePassengerTab: 'adult', // 默认选中成人
				showDetailPopup: false, //退改签弹窗
				loading: false,
				isDetailLoading: false,
				toCity: '',
				fromCity: '',
				// 从上一页传递的参数
				originalFlightData: null,
				cabins: [],
				// 航班基本信息（用于显示）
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
				searchParams: {},
				// 价格信息
				priceOptions: [],
				// 当前选中价格的详细信息
				selectedPriceInfo: null,
				// 退改签规则数据
				ticketRuleData: null
			}
		},
		computed: {
			cabinName() {
				const cabinMap = {
					1: '经济舱',
					2: '公务舱',
					3: '头等舱' // 补充3对应的舱位名称
				};
				return cabinMap[this.selectedCabin] || '';
			},

		},
		onLoad(options) {
			this.searchParams = options
			// 接收参数
			if (options.flightData) {
				try {
					this.originalFlightData = JSON.parse(decodeURIComponent(options.flightData));
					this.initFlightInfo();
				} catch (e) {
					console.error('解析航班数据失败:', e);
				}
			}
			if (options.toCity || options.fromCity) {
				this.toCity = options.toCity
				this.fromCity = options.fromCity
			}
			if (options.childRadio) {
				this.childRadio = decodeURIComponent(options.childRadio) === 'true';
			}
			if (options.babyRadio) {
				this.babyRadio = decodeURIComponent(options.babyRadio) === 'true';
			}
			// // 获取航班详情
			this.getFlightDetail();

			// 监听来自flight-notarize页面的刷新事件
			uni.$on('refreshFlightDetail', this.handleRefreshFlightDetail);
		},
		onShow() {
			console.log('航班详情页显示');
		},
		onUnload() {
			// 页面卸载时移除事件监听
			uni.$off('refreshFlightDetail', this.handleRefreshFlightDetail);
		},
		methods: {
			// 查看退改政策
			openPoup(option) {
				this.showDetailPopup = true
				this.getRefundRules(option.cabin_code)
			},
			// 查询,'1退改签说明
			getRefundRules(code) {
				const that = this; // 保存组件的this
				const flight = that.originalFlightData;
				const apiParams = {
					from_airport_code: flight.from_airport_code,
					to_airport_code: flight.to_airport_code,
					from_date: that.searchParams.from_date,
					flight_no: that.searchParams.flight_no,
					cabin_level: that.selectedCabin,
					cabin_code: code, ////舱位代码
				};
				app.post('/api/flight/getRefundAndChangeRules', apiParams, function(res) {
					console.log(res, 'res')
					if (res.code === 200 && res.data) {
						console.log(res.data, 'res.data')
						// 安全赋值，避免数据结构异常
						that.regulations = res.data.refund_and_change_regulations || {
							rules: []
						};
						console.log(that.regulations, 'that.regulations')
						that.baggage_allowance = res.data.baggage_allowance || {};
					} else {
						// 接口返回异常时重置数据
						that.regulations = {
							rules: []
						};
					}
				}, (err) => {
					console.error('余额接口错误：', err);
				});
			},
			closeDetailPopup() {
				this.showDetailPopup = false
			},
			// 舱位选择
			selectCabin(cabinCode) {
				this.cabins = []
				this.selectedCabin = cabinCode;
				this.getFlightDetail()

			},

			// 处理刷新事件
			handleRefreshFlightDetail() {
				console.log('收到刷新事件，重新获取航班详情');
				this.getFlightDetail();
			},
			// 初始化航班基本信息
			initFlightInfo() {
				if (!this.originalFlightData) return;

				const flight = this.originalFlightData;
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
				this.flightInfo = {
					from_airport_name: flight.from_airport_name || '',
					to_airport_name: flight.to_airport_name || '',
					date: formatDate(flight.to_date_time),
					from_date_time: formatTime(flight.from_date_time),
					to_date_time: formatTime(flight.to_date_time),
					stop_num: flight.stop_num,
					fly_duration: flight.fly_duration,
					to_terminal: flight.to_terminal,
					from_terminal: flight.from_terminal,
					flight_no: flight.flight_no,
					craft_type: flight.craft_type,
					airline_logo_url: flight.airline_logo_url,
					airline_company: flight.airline_company,
				};
			},

			// 获取航班详情
			getFlightDetail() {
				this.isDetailLoading = true
				const apiParams = {
					from_city_code: this.searchParams.from_city_code,
					to_city_code: this.searchParams.to_city_code,
					from_date: this.searchParams.from_date,
					flight_no: this.searchParams.flight_no,
					cabin_level: this.selectedCabin
				};
				const that = this;
				app.get('/api/flight/getShops', apiParams, function(res) {
					that.isDetailLoading = false
					if (res.code === 200 && res.data && res.data.voyage.flights.length > 0) {
						// 取第一个数据项（接口返回数组）
						that.cabins = res.data.voyage.flights[0].cabins || []
					} else {
						console.error('获取航班详情失败:', res.message || '接口返回异常');
						that.cabins = []
					}
				});
			},

			// 计算总价
			calculateTotalPrice() {
				if (!this.selectedPriceInfo) return '0.00';

				return this.selectedPriceInfo.adultPayPrice.toFixed(2);
			},

			// 确认预订
			bookFlight(flight) {
				console.log(flight, 'flight')
				// 构建传递给下一页面的参数
				const bookingParams = {
					// 航班基本信息（完善所有必要字段）
					flightInfo: {
						cabins: {
							cabin_level: flight.cabin_level,
							cabin_book_para: flight.cabin_book_para,
							cabin_code: flight.cabin_code,
							cabin_name: flight.cabin_name,
							discount: flight.discount,
							expand_para: flight.expand_para,
							free_baggage_weight: flight.free_baggage_weight,
							policy_id: flight.policy_id,
							policy_type: flight.policy_type,
							seat_left_num: flight.seat_left_num,
							cabin_price: flight.cabin_price,
						},
						flight_no: this.searchParams.flight_no,
						fromCity: this.searchParams.fromCity,
						cabin_price: flight.cabin_price,
						toCity: this.searchParams.toCity,
						from_city_code: this.searchParams.from_city_code,
						to_city_code: this.searchParams.to_city_code,
						childRadio: this.childRadio, //是否携带儿童
						babyRadio: this.babyRadio //是否携带婴儿
					},
					// 原始完整数据
					originalData: this.originalFlightData,
				};

				console.log('确认预订，传递参数:', bookingParams);

				// 将参数编码后传递
				const encodedParams = encodeURIComponent(JSON.stringify(bookingParams));

				uni.navigateTo({
					url: `/shopEx/internationalairticket/flight-notarize/index?bookingData=${encodedParams}`
				});
			},
			// 获取退改签规则
			getTicketRules() {
				const rules = [];

				// 使用从接口获取的退改签规则
				if (this.ticketRuleData) {
					if (this.ticketRuleData.changeRule) {
						rules.push({
							label: '改签规则',
							value: this.ticketRuleData.changeRule,
							type: 'CT'
						});
					}
					if (this.ticketRuleData.refundRule) {
						rules.push({
							label: '退票规则',
							value: this.ticketRuleData.refundRule,
							type: 'RT'
						});
					}
					if (this.ticketRuleData.remark) {
						rules.push({
							label: '备注信息',
							value: this.ticketRuleData.remark,
							type: 'REMARK'
						});
					}
				}

				// 如果没有具体规则，显示默认信息
				if (rules.length === 0) {
					rules.push({
						label: '签转规则',
						value: '不可签转',
						type: 'MT'
					}, {
						label: '改签规则',
						value: '按航空公司规定执行',
						type: 'CT'
					}, {
						label: '退票规则',
						value: '按航空公司规定执行',
						type: 'RT'
					});
				}

				return rules;
			},

			// 获取乘客类型文本
			getPassengerTypeText() {
				switch (this.activePassengerTab) {
					case 'adult':
						return '成人票';
					case 'child':
						return '儿童票';
					case 'infant':
						return '婴儿票';
					default:
						return '成人票';
				}
			},
		}
	}
</script>

<style lang="scss" scoped>
	.flight-detail-container {
		width: 100%;
		height: 100vh;
		background-color: #f5f5f5;
		display: flex;
		flex-direction: column;
	}

	.flex {
		display: flex;
		align-items: center;
	}

	.content-scroll {
		flex: 1;
		background-color: #f5f5f5;
		padding-bottom: 80px;
	}

	.loading-container {
		padding: 60px 30px;
		text-align: center;
		background-color: #ffffff;
		margin: 10px;
		border-radius: 12px;

		.loading-text {
			font-size: 28rpx;
			color: #212121;
		}
	}

	/* 无价格数据提示 */
	.no-price-container {
		padding: 40px 20px;
		text-align: center;
		background-color: #ffffff;
		border-radius: 12px;
		margin: 10px;

		.no-price-text {
			font-size: 14px;
			color: #999;
		}
	}

	/* 航班基本信息 */
	.flight-basic-info {
		position: relative;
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
			height: 188rpx;
			flex-direction: column;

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

	/* 舱位筛选栏 */
	.cabin-filter {
		height: 80rpx;
		line-height: 80rpx;
		border-bottom: 2rpx solid #F7F7F7;
		display: flex;
		justify-content: center;
		align-items: center;
		margin: 20rpx 0;
		background: #fff;

		.cabin-options {
			display: flex;
			gap: 12rpx;
			width: 100%;
			height: 100%;

			.cabin-option {
				min-width: 33.3%;
				height: 80rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				gap: 10rpx;


				.cabin-name {
					color: #999999;
					font-size: 30rpx;
					font-weight: bolder;
					font-family: "苹方";
				}

				&.active {
					width: 95%;
					// border-bottom: 5rpx solid #007aff;
					position: relative;
					/* 重要：为伪元素提供定位上下文 */

					.cabin-name {
						color: #212121;

					}

					/* 添加::after伪元素作为底部指示线 */
					&::after {
						content: '';
						/* 伪元素必须有content属性 */
						position: absolute;
						bottom: 0;
						/* 与底部对齐 */
						left: 50%;
						/* 水平居中 */
						transform: translateX(-50%);
						/* 水平居中修正 */
						width: 35%;
						/* 线的宽度，可根据需要调整 */
						height: 5rpx;
						/* 线的高度，与你原来的border-bottom一致 */
						background-color: #007aff;
						/* 线的颜色 */
						border-radius: 2.5rpx;
						/* 轻微圆角，可选 */
					}
				}

			}
		}


		.cabin-radio {
			align-items: center;
			gap: 10rpx;

			.radio_box {

				image {
					width: 28rpx;
					height: 28rpx;
					margin-right: 8rpx;
				}

				text {
					color: #212121;
					font-size: 24rpx;
					font-weight: 中等;
				}
			}
		}

	}

	/* 价格信息区域 */
	.price-section {
		margin: 0 20rpx;

		.price-item {
			background-color: #ffffff;
			border-radius: 16rpx;
			margin-bottom: 20rpx;
			padding: 0px 30rpx;
			transition: all 0.3s ease;

			.price-row {
				align-items: center;
				padding: 24rpx 0;
				justify-content: space-between;

				.price-left {

					.price-detail {
						min-width: 200rpx;
						display: flex;
						justify-content: flex-start;
						flex-direction: column;
						font-family: "DINPro";

						.flight-audlt {
							font-size: 34rpx;
							font-weight: bolder;
							color: #016FF7;
						}

						.flight-child {
							font-size: 26rpx;
							color: #666666;
						}
					}

					.price-center {
						display: flex;
						flex-direction: column;
						color: #212121;
						font-size: 28rpx;
						line-height: 1.8;
						font-weight: 500;
						font-family: "苹方";
						text-align: left;
					}
				}

				.price-btn {
					position: relative;

					.seat_left {
						position: absolute;
						top: -29%;
						right: -25%;
						color: #fff;
						border-radius: 6rpx;
						padding: 5rpx 8rpx;
						font-size: 18rpx;
						z-index: 1;
						background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
					}

					.seat_text {
						width: 72rpx;
						height: 72rpx;
						text-align: center;
						line-height: 72rpx;
						border-radius: 16rpx;
						color: #fff;
						background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);

					}
				}


			}
		}
	}

	/* 底部预订栏 */
	.bottom-booking-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		background-color: #ffffff;
		border-top: 1px solid #e5e5e5;
		padding: 15px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		z-index: 999;

		.total-price {
			display: flex;
			align-items: baseline;

			.total-label {
				font-size: 14px;
				color: #666666;
				margin-right: 8px;
			}

			.total-amount {
				font-size: 20px;
				color: #ff6b35;
				font-weight: bold;
			}
		}

		.booking-btn {
			background: linear-gradient(135deg, #007aff 0%, #0056cc 100%);
			border-radius: 25px;
			padding: 12px 30px;

			.booking-text {
				color: #ffffff;
				font-size: 16px;
				font-weight: 500;
			}
		}
	}



	/* 退改签政策弹窗 */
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
			padding-bottom: 150rpx;

			.popup-header {
				width: 100%;
				padding: 20rpx 20rpx 10rpx 20rpx;
				border-bottom: 2rpx solid #f0f0f0;
				justify-content: center;
				position: relative;
				display: flex;

				.center-container {

					/* 水平居中 */
					.title_img {
						width: 280rpx;
						height: 48rpx;
					}
				}


				.close {
					position: absolute;
					/* 脱离文档流，独立控制位置 */
					right: 30rpx;
					width: 40rpx;
					height: 40rpx;
				}
			}

			.popup-section {
				padding: 30rpx 20rpx;
				// min-height: 800rpx;
				// overflow-y: auto;
				height:78vh;
				overflow-y: auto;

				.popup-item {
					line-height: 1.8;
					margin-bottom: 20rpx;

					.popup-item-header {
						height: 64rpx;
						background: #fff7f0;
						border-radius: 8rpx;
						padding: 0 20rpx;

						image {
							width: 40rpx;
							height: 40rpx;
							margin-right: 20rpx;
						}

						.colorRed {
							color: #E61C2C;
							font-size: 24rpx;
							margin-right: 20rpx;
						}
					}

					.popup-item-info {
						color: #e61c2c;
						font-size: 24rpx;
						margin: 20rpx 0;

					}

					.popup-table {
						justify-content: center;
						border-bottom: 1px solid #eee;

						/* 2. 表头行样式：减小上下内边距，控制表头高度 */
						.table-header {
							/* 关键：缩小上下内边距（默认可能16rpx+，改为8-12rpx） */
							padding: 0rpx 0;
							background-color: #f5f5f5;
							/* 保留表头背景，可选 */
						}


					}

					.popup-table2 {
						flex-direction: column;
						padding-bottom: 100rpx;
						padding-top: 30rpx;
						padding-bottom: 100rpx;

						.bag {
							flex-direction: row;

							image {
								width: 220rpx;
								height: 220rpx;
								margin-right: 50rpx;
							}

							.bag1-right {
								display: flex;
								justify-content: flex-start;
								flex-direction: column;

								.bag1-title {
									color: #212121;
									font-size: 28rpx;
									font-weight: bold;
								}

								.bag1-text {
									display: flex;
									flex-direction: column;
									justify-content: flex-start;
								}
							}
						}
					}

				}
			}
		}
	}
</style>