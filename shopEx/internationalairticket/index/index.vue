<template>
	<view class="container">
		<!-- 背景图片 - 只占上半部分 -->
		<view class="bg-image">
			<image :src="imgUrl + '/upload/airticket/img_1.png'" class="airplane-bg" mode="aspectFill" />
		</view>

		<!-- 白色圆角容器 -->
		<view class="white-container">
			<!-- 标签切换 -->
			<!-- 	<view class="tab-container">
				<view v-for="(item, index) in tabList" :key="item.id"
					:class="['tab-item', { active: activeTab === item.id }]" @tap="switchTab(index)">
					{{ item.name }}
				</view>
			</view> -->

			<!-- 城市选择区域 -->
			<view class="city-section">
				<view class="city-row">
					<view class="city-item" @tap="showCityPopup('from')">
						<text class="city-name" >{{ fromCity }}</text>
					</view>

					<view class="exchange-btn">
						<image :class="isRotate == true?'rotate_img':''" @tap="exchangeCities"
							:src="imgUrl + '/upload/airticket/exchange.png'" class="exchange-icon" mode="aspectFill" />
					</view>

					<view class="city-item" @tap="showCityPopup('to')">
						<text class="city-name">{{ toCity }}</text>
					</view>
				</view>

				<!-- 日期选择 -->
				<view class="date-section flex" @click="onOpencalendar">
					<text class="flex">{{ departDate }}</text>
					<text class="flex">{{theWeek}}</text>
				</view>
				<!-- 舱位筛选栏 -->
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
					<view class="cabin-radio flex">
						<view class="radio_box flex" @click="onRadio('child')">

							<image v-if="childRadio == false" :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""
								></image>
							<image v-else :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""
								></image>
							<text>携带儿童</text>
						</view>
						<view class="radio_box flex" @click="onRadio('baby')">

							<image v-if="babyRadio == false" :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""
								></image>
							<image v-else :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""
								></image>
							<text>携带婴儿</text>
						</view>
					</view>
				</view>
			</view>

			<!-- 搜索按钮 -->
			<view class="search-btn" @click="searchFlights">
				机票查询
			</view>
		</view>
		
		
		
		<uni-calendar ref="calendar" class="uni-calendar--hook" :clear-date="true" :date="info.date"
			:insert="info.insert" :lunar="info.lunar" :startDate="info.startDate" :endDate="info.endDate"
			:range="info.range" @confirm="confirm" @close="close" />
		
	
		<airticketTabBar :currentIndex="0" />

	</view>
</template>

<script>
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	import airticketTabBar from '../../components/airticketTabBar/airticketTabBar.vue';
	export default {
		name: 'AirticketIndex',
		components: {
			airticketTabBar
		},
		data() {
			const currentDate = this.getDate({
				format: true
			})
			return {
				imgUrl: baseURL,
				isRotate: false,
				tabList: [{
						id: 0,
						name: '单程'
					},
					// {
					// 	id: 1,
					// 	name: '往返'
					// },

				],
				childRadio: false,
				babyRadio: false,
				departDate: currentDate,
				theWeek: '',
				selectedCabin: '1', //经济舱
				activeTab: 0, // 0: 单程, 1: 往返
				fromCity: '上海',
				toCity: '北京',
				// 存储选中城市的完整信息，包括机场代码
				fromCityInfo: null,
				toCityInfo: null,

				todayDate: '',
				// 城市选择弹窗相关
				cityPopupVisible: false,
				currentCityType: '', // 'from' 或 'to'
				searchKeyword: '',
				airportCities: [], // 机场城市数据
				filteredCities: [], // 过滤后的城市数据
				loading: false,
				// 分页相关
				currentPage: 1,
				pageSize: 20,
				hasMoreData: true,
				isLoadingMore: false,
				// 搜索相关
				searchTimer: null
			}
		},
		onLoad() {
			this.initTodayDate()
			this.getAirportCities()
		},
		onShow() {
			// 获取当前日期
			let currentDate = new Date();
			// 星期数组
			let weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
			// 获取星期
			let weekDay = currentDate.getDay();
			// 打印星期
			this.theWeek = weekDays[weekDay]
			if (uni.getStorageSync('startCityInfo')) {
				this.fromCity = uni.getStorageSync('startCityInfo').city_name
				this.fromCityInfo = uni.getStorageSync('startCityInfo');
			}
			if (uni.getStorageSync('endCityInfo')) {
				this.toCity = uni.getStorageSync('endCityInfo').city_name
				this.toCityInfo = uni.getStorageSync('endCityInfo');
			}
		},
		methods: {


			confirm(e) {
				
				this.departDate = e.fulldate
				this.theWeek = e.lunar.ncWeek
				console.log('confirm 返回:', e)
			},
			close() {
				console.log('弹窗关闭');
			},
			onRadio(stype) {
				if (stype == 'child') {
					this.childRadio = !this.childRadio
				} else {
					this.babyRadio = !this.babyRadio
				}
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
			// 点击日历
			onOpencalendar() {
				this.$refs.calendar.open()
			},
			// 舱位选择
			selectCabin(cabinCode) {
				if (this.selectedCabin !== cabinCode) {
					this.selectedCabin = cabinCode;
				}
			},

			// 初始化今天日期
			initTodayDate() {
				const today = new Date()
				const year = today.getFullYear()
				const month = String(today.getMonth() + 1).padStart(2, '0')
				const day = String(today.getDate()).padStart(2, '0')
				const todayStr = `${year}-${month}-${day}`
				this.todayDate = todayStr
				this.departDate = todayStr
			},
			// 获取机场城市数据
			getAirportCities(isLoadMore = false, searchKeyword = '') {
				const that = this;

				// 加载状态控制
				if (isLoadMore) {
					if (that.isLoadingMore || !that.hasMoreData) return;
					that.isLoadingMore = true;
				} else {
					that.loading = true;
					that.currentPage = 1;
					that.hasMoreData = true;
					that.airportCities = [];
				}

				let params = {
					page: that.currentPage,
					rows: that.pageSize,
					cityCode: '',
					airportCode: '',
					keyword: searchKeyword || that.searchKeyword || ''
				}

				app.get('/api/flight/getAllAirPort', params, function(res) {
					console.log(res.data, '机场城市数据')
					that.loading = false;
					that.isLoadingMore = false;

					if (res.code == 200 && res.data) {
						const newCities = res.data || [];

						// 合并数据
						that.airportCities = isLoadMore ?
							that.airportCities.concat(newCities) :
							newCities;

						// 分页控制
						if (newCities.length < that.pageSize) {
							that.hasMoreData = false;
						} else {
							that.currentPage++;
						}

						that.filterCities();

						// 为初始城市设置完整信息
						if (!that.fromCityInfo || !that.toCityInfo) {
							that.setInitialCityInfo();
						}
					} else {
						console.error('获取城市数据失败:', res.message || '接口返回异常');
						if (!isLoadMore) {
							that.airportCities = [];
							that.filteredCities = [];
						}
						that.hasMoreData = false;
					}
				});
			},
		showCityPopup(name){
				if(name == 'from'){
					// 始发站
					uni.navigateTo({
						url: '/shopEx/internationalairticket/city?name='+name
					})
				}else if(name == 'to'){
					// 终点站
					uni.navigateTo({
						url: '/shopEx/internationalairticket/city?name='+name
					})
					
				}
				
			},
			// 设置初始城市信息
			setInitialCityInfo() {
				// 尝试为初始城市找到完整信息
				if (!this.fromCityInfo) {
					const fromCity = this.airportCities.find(item =>
						this.isCityMatch(item, this.fromCity)
					);
					if (fromCity) {
						this.fromCityInfo = fromCity;
					}
				}

				if (!this.toCityInfo) {
					const toCity = this.airportCities.find(item =>
						this.isCityMatch(item, this.toCity)
					);
					if (toCity) {
						this.toCityInfo = toCity;
					}
				}
			},

			// 过滤城市数据
			filterCities() {
				this.filteredCities = this.airportCities;
				console.log('过滤后城市数量:', this.filteredCities.length);
			},
			// 加载更多城市数据
			loadMoreCities() {
				if (this.hasMoreData && !this.isLoadingMore) {
					this.getAirportCities(true, this.searchKeyword);
				}
			},

			// 切换标签
			switchTab(index) {
				this.activeTab = index
				console.log('切换到:', index === 0 ? '单程' : '往返')
			},

			// 城市交换
			exchangeCities() {
				this.isRotate = true
				// 交换城市名称
				let start_name = this.fromCity
				let end_name = this.toCity
				this.fromCity = end_name
				this.toCity = start_name

				// 交换城市完整信息
				let startInfo = this.fromCityInfo
				let endInfo = this.toCityInfo
				this.fromCityInfo = endInfo
				this.toCityInfo = startInfo
				// 动画结束后移除类，以便下次点击能再次触发
				setTimeout(() => {
					this.isRotate = false;
				}, 500); // 时间要与动画时长一致

			},

			// 判断城市是否匹配 - 增强匹配逻辑
			isCityMatch(airport, cityName) {
				// 多种匹配方式提高成功率
				return (airport.city_name === cityName) ||
					airport.airport_short_name === cityName ||
					airport.airport_name === cityName ||
					(airport.city_name &&
						airport.city_name.includes(cityName)) ||
					(airport.airport_short_name && airport.airport_short_name.includes(cityName)) ||
					(airport.airport_name && airport.airport_name.includes(cityName));
			},

			// 搜索航班
			searchFlights() {
				// 从存储的完整信息中获取机场代码
				const fromAirportCode = this.getCityAirportCode(this.fromCityInfo);
				const toAirportCode = this.getCityAirportCode(this.toCityInfo);

				if (!fromAirportCode || !toAirportCode) {
					// 更具体的错误提示
					let errormessage = '';
					if (!fromAirportCode && !toAirportCode) {
						errormessage = '出发城市和到达城市无效，请重新选择';
					} else if (!fromAirportCode) {
						errormessage = '出发城市无效，请重新选择';
					} else {
						errormessage = '到达城市无效，请重新选择';
					}

					uni.showToast({
						title: errormessage,
						icon: 'none'
					});
					return;
				}
				// 构建搜索参数
				const searchParams = {
					toCity: this.toCity,
					fromCity: this.fromCity,
					fromAirportCode: fromAirportCode,
					toAirportCode: toAirportCode,
					departDate: this.departDate,
					tripType: this.activeTab === 0 ? 'oneway' : 'roundtrip',
					routeType: this.activeTab === 0 ? 'OW' : 'RT',
					selectedCabin: this.selectedCabin,
					childRadio: this.childRadio,
					babyRadio: this.babyRadio
				};

				// 将参数编码后传递
				const queryString = Object.keys(searchParams)
					.map(key => `${key}=${encodeURIComponent(searchParams[key])}`)
					.join('&');

				uni.navigateTo({
					url: `/shopEx/internationalairticket/flight-list/index?${queryString}`
				});
				console.log('搜索航班', searchParams);
			},

			// 获取城市对应的机场代码 - 优化版本
			getCityAirportCode(cityInfo) {
				// 如果有完整的城市信息，直接从中获取
				if (cityInfo) {
					// 优先使用机场代码，如果没有则使用城市代码
					if (cityInfo.airport_code) {
						return cityInfo.airport_code;
					} else if (cityInfo.city_code) {
						return cityInfo.city_code;
					}
				}

				// 如果没有完整信息，尝试从名称查找
				const cityName = cityInfo ?
					(cityInfo.city_name || cityInfo.airport_short_name || cityInfo.airport_name) :
					null;
				if (cityName) {
					// 从已加载的城市数据中查找对应的机场代码
					const airport = this.airportCities.find(item => this.isCityMatch(item, cityName));
					if (airport) {
						return airport.airport_code || airport.airport_code;
					}
				}

			},
		}
	}
</script>

<style scoped lang="scss">
	.container {
		position: relative;
		width: 100%;
		height: 100vh;
		background: #f5f5f5;
	}

	.flex {
		display: flex;
		align-items: center;
	}

	.bg-image {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		width: 100%;
		height: 360rpx;
	}

	.airplane-bg {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* 白色圆角容器 */
	.white-container {
		position: absolute;
		top: 330rpx;
		left: 15rpx;
		right: 15rpx;
		background: #fff;
		border-radius: 24rpx;
		padding: 40rpx 30rpx;
		// box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
		min-height: 300rpx;
		display: flex;
		flex-direction: column;
	}

	/* 标签切换样式 - 圆角按钮 */
	.tab-container {
		display: flex;
		width: 100%;
		margin-bottom: 40rpx;
	}

	.tab-item {
		flex: 1;
		text-align: center;
		padding: 8rpx 0;
		font-size: 16px;
		color: #212121;
		position: relative;
		font-weight: 400;
		transition: color 0.2s;
	}

	.tab-item.active {
		color: #212121;
		font-weight: 500;

	}

	.tab-item.active::after {
		content: '';
		position: absolute;
		bottom: 0;
		left: 50%;
		border-radius: 114px;
		transform: translateX(-50%);
		width: 60rpx;
		height: 10rpx;
		background: linear-gradient(270deg, #0171f7 0%, #0174f700 100%);
	}

	/* 城市选择区域 */
	.city-section {
		margin-bottom: 40rpx;
	}

	.city-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 30rpx;
	}

	.city-item {
		flex: 1;
		text-align: center;
	}

	.city-name {
		font-size: 36rpx;
		font-weight: bold;
		color: #212121;
	}

	.exchange-btn {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		margin: 0 20rpx;

		.rotate_img {
			transition: all 0.5s ease;
			-ms-transition: all 0.5s ease;
			-moz-transition: all 0.5s ease;
			-webkit-transition: all 0.5s ease;
			-o-transition: all 0.5s ease;
			transform: rotate(360deg);
			-ms-transform: rotate(360deg);
			-webkit-transform: rotate(360deg);
			-o-transform: rotate(360deg);
			-moz-transform: rotate(360deg);
		}
	}

	.exchange-icon {
		width: 60rpx;
		height: 60rpx;
		color: #4A90E2;
	}

	/* 日期区域 */
	.date-section {
		margin-top: 36rpx;
		width: 100%;
		border-top: 2rpx solid #F7F7F7;
		border-bottom: 2rpx solid #F7F7F7;
		padding: 32rpx 0;
		transition: all 0.3s ease;

		text:nth-child(1) {
			color: #1A1A1A !important;
			margin-right: 20rpx;
			font-size: 32rpx;
		}

		text {
			color: #666666;
			font-size: 26rpx;
			font-weight: 500;
		}
	}

	.date-section:active {
		background: #f8f8f8;
		transform: scale(0.98);
	}

	.date-text {
		font-size: 28rpx;
		color: #666;
		font-weight: 400;
	}

	/* 搜索按钮 */
	.search-btn {
		background: linear-gradient(90deg, #028ff9 0%, #016ef7 100%);
		width: 100%;
		height: 90rpx;
		border-radius: 102rpx;
		padding: 25rpx 0;
		color: #ffffff;
		font-size: 30rpx;
		font-weight: 500;
		text-align: center;

	}
	/* 我的订单区域 */
	.my-order-container {
		position: absolute;
		top: 1020rpx;
		left: 15rpx;
		right: 15rpx;
		border-radius: 20rpx;
		padding: 30rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.3s ease;
	}

	.my-order-container:active {
		background: #f8f8f8;
		transform: scale(0.98);
	}

	.my-order-text {
		font-size: 32rpx;
		font-weight: 500;
		color: rgba(42, 130, 228, 1);
		margin-right: 10rpx;
	}

	.arrow-icon {
		font-size: 32rpx;
		color: rgba(42, 130, 228, 1);
		font-weight: 500;
	}



	.popup-header {
		position: relative;
		padding: 30rpx;
		border-bottom: 1rpx solid #f0f0f0;
	}

	.popup-close {
		position: absolute;
		top: 30rpx;
		right: 30rpx;
		width: 60rpx;
		height: 60rpx;
		line-height: 60rpx;
		text-align: center;
		font-size: 40rpx;
		color: #999;
	}

	.loading-container,
	.no-data-container,
	.no-more-container {
		padding: 60rpx 30rpx;
		text-align: center;
	}

	.loading-text,
	.no-data-text,
	.no-more-text {
		font-size: 28rpx;
		color: #212121;
	}

	/* 舱位筛选栏 */
	.cabin-filter {
		height: 120rpx;
		background-color: #ffffff;
		border-bottom: 2rpx solid #F7F7F7;
		display: flex;
		justify-content: space-between;
		align-items: center;

		.cabin-options {
			display: flex;
			gap: 12rpx;

			.cabin-option {
				min-width: 110rpx;
				height: 50rpx;
				border-radius: 30rpx;
				background-color: #f5f5f5;
				display: flex;
				align-items: center;
				justify-content: center;
				gap: 10rpx;
				font-size: 24rpx;
				transition: all 0.2s ease;

				.cabin-name {
					color: #212121;
				}

				&.active {
					background-color: #007aff;

					.cabin-name {
						color: #ffffff;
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

	/* 响应式调整 */
	@media screen and (max-width: 750rpx) {
		.city-name {
			font-size: 42rpx;
		}

		.white-container {
			padding: 30rpx 25rpx;
		}

		.city-popup {
			width: 90%;
			max-width: 600rpx;
		}
	}
</style>