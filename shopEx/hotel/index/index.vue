<template>

	<view class="hotel-search-page" :class="{ 'lock-scroll': show || cityPopupVisible }">

		<view class="fixed-header-container">
			<view class="leftIcon">
				<Back @click="goBack" />
			</view>
			<!-- 		<view class="serach">
				<uni-search-bar @confirm="handleSearch" :focus="true" v-model="searchVal" placeholder="搜索酒店"
					cancelButton="none" radius="100" bg-color="#fff" clearButton="auto" @clear="clear">
				</uni-search-bar>
			</view> -->
			<image :src="imgUrl + '/upload/tiao_hotel/hotel_banner.png'" mode="widthFix" class="banner"></image>

			<view class="tabNavs">
				<view class="tab-bar">
					<view v-for="(item, index) in tabList" :key="item.id"
						:class="['tab-item', { active: currentTab === item.id }]" @tap.stop="onClickItem(index)">
						{{ item.name }}
					</view>
				</view>
			</view>
			<view class="container">
				<!-- <navigator url="/shopEx/hotel/order/orderList" class="order-nav">我的订单</navigator> -->
				<!-- 定位与日期区域 -->
				<view class="location-date-wrap">

					<view class="location-info">
						<view class="filter-wrapper">
							<view class="city-area" @click.stop="openCitySelector">
								<text class="city-text">{{ currentCity || '选择城市' }}</text>
								<image :src="imgUrl + '/upload/hotel/arrow_down.png'" mode="" class="city-arrow">
								</image>
							</view>
						</view>
						<view class="location-text">
							<input :placeholder="placeholderText" border="none" v-model="keyword"
								placeholderStyle="color:#CCCCCC;font-size:15px;font-weight:bold;"></input>
						</view>

						<image :src="imgUrl + '/upload/tiao_hotel/location.png'" mode="widthFix"
							@click.capture="handleModifyLocation" class="open-map-btn modify-location"></image>
					</view>
					<view class="date-wrap">
						<view class="date-item" @click.stop="showCheckInPicker = true">
							<text class="date-label">入住</text>
							<text class="date-value">{{ checkInDate }}</text>

						</view>
						<view class="date-item" @click.stop="showCheckOutPicker = true">
							<text class="date-label">离店</text>
							<text class="date-value">{{ checkOutDate }}</text>
						</view>
						<view class="night-count">共{{ nightCount }}晚</view>
					</view>
					<view class="start" @click.stop="show = true">
						<text style="font-size:14px;font-weight:500;" v-if="startKeyword">{{ startKeyword }}</text>
						<text style="color:#666666;font-size:14px;font-weight:500;" v-else>价格不限/星级不限</text>
					</view>
				</view>
				<button class="search-btn" @click.stop="getHotel">查询酒店</button>

			</view>
			<!-- 附近推荐标题 -->
			<view class="nearby-recommend-header">
				<text>附近推荐</text>
				<view style="display: flex;align-items:center;">
					<button class="more-btn" @click="onMore">查看更多</button>
					<uni-icons type="right" color="#E61C2C"></uni-icons>
				</view>

			</view>
		</view>

		<!-- 2. 可滚动区域：酒店列表 -->
		<view class="scrollable-content">
			<!-- 酒店列表容器 -->
			<view class="goods-container" id="hotelContainer">
				<view class="hotel-list">
					<!-- 酒店项 -->
					<view class="hotel-item" v-for="(item, index) in hotelList" :key="index" @click="onDetail(item)">
						<view class="img">
							<image :src="isAliOssUrl(item.main_image)
								? `${imgUrl}/upload/hotel/hotel-default.png`
								: (item.main_image || `${imgUrl}/upload/hotel/hotel-default.png`)" @error="handleImgError" mode="aspectFill"
								class="hotel-img"></image>
						</view>
						<view class="hotel-info">
							<text class="hotel-name">{{ item && item.hotel_name ? item.hotel_name : '' }}</text>
							<view class="hotel-text">
								<text class="hotel-distance">距您直线{{ item.distance ? item.distance + 'm' : '距离未知'
								}}</text>
								<text class="middle-dot">·</text>
								<text class="hotel-address">{{ (item && item.address) ? item.address : '地址未知' }}</text>
							</view>
							<view class="hotel_service">
								<view class="hotel_service_info" v-for="(st, index2) in item.lst_service_facilities"
									:key="index2">
									{{ st }}
								</view>
							</view>

							<view class="hotel-bottom">

								<view class="" style="display: flex;align-items: center;">
									<view class="price-original" v-if="item.original_price">
										¥{{ item.original_price || 0 }}
									</view>
									<view class="hotel-price-wrap">
										<text class="hotel-price">¥{{ item.starting_price || 0 }}</text>
										<text class="hotel-price-desc">起</text>
									</view>
								</view>
								<view v-if="item.avg_score" class="rating-score">
									{{ item.avg_score || 0 }}分
								</view>

							</view>

						</view>
					</view>
				</view>

				<!-- 加载状态提示 -->
				<view class="load-more" v-if="loading">
					<text>加载中...</text>
				</view>
				<view class="load-more" v-if="!hasMore && hotelList.length > 0 && !loading">
					<text>没有更多数据了</text>
				</view>

				<!-- 空列表提示 -->
				<view class="empty-list" v-if="hotelList.length === 0 && !loading">
					<text class="empty-text">暂无酒店数据</text>
				</view>
			</view>
		</view>

		<!-- 日期选择器 -->
		<picker mode="date" :start="minDate" :end="maxDate" :value="checkInDate" @change="onCheckInDateChange"
			@cancel="onPickerCancel">
			<view class="picker-trigger checkin-picker" v-if="showCheckInPicker"></view>
		</picker>
		<picker mode="date" :start="checkInDate" :end="maxDate" :value="checkOutDate" @change="onCheckOutDateChange"
			@cancel="onPickerCancel">
			<view class="picker-trigger checkout-picker" v-if="showCheckOutPicker"></view>
		</picker>
		<!-- 遮罩层 -->
		<view class="mask" :class="{ 'mask-show': show }" @click="onClose"></view>
		<!-- 价格/星级 -->

		<view class="hotel-filter-popup">

			<view class="popup-container" :class="{ 'popup-show': show }">
				<view class="popup-header">
					<text class="title">选择价格/星级</text>
					<uni-icons type="close" @click="onClose" size="20" class="close"></uni-icons>
				</view>
				<view class="filter-section">
					<text class="section-title">价格</text>
					<!-- 价格 -->
					<view class="price-slider">
						<view class="price-item bItem" v-for="(item, index) in priceData" :key="index"
							:class="{ 'activePrice': selectedPriceIndex == index }" @click="selectPrice(item, index)">
							￥{{ item }}
						</view>
					</view>
				</view>

				<!-- 星级筛选区域 -->
				<view class="filter-section">
					<text class="section-title">星级/钻级</text>

					<view class="stars-list">
						<view class="start-item" v-for="(star, index2) in starOptions" :key="index2"
							:class="{ 'activePrice': selectedStars.includes(star.value) }"
							@click="toggleStarSelection(star.value)">

							<view class="start-text">{{ star.text }}</view>
							<view class="start-info">{{ star.info }}</view>
						</view>
					</view>
				</view>

				<view class="poup-footer">
					<button class="reset-btn" @click="resetFilters" hover-class="reset-btn-hover">
						重置
					</button>
					<button class="confirm-btn" @click="onConfirm" hover-class="confirm-btn-hover">
						确定
					</button>
				</view>
			</view>
		</view>

		<!-- 新增：城市选择弹窗（完全仿加油站页面） -->
		<!-- 弹窗遮罩层 -->
		<view v-if="cityPopupVisible" class="city-mask" @click="cityPopupVisible = false"></view>
		<!-- 弹窗容器 -->
		<view v-if="cityPopupVisible" class="city-popup">
			<!-- 弹窗头部 -->
			<view class="popup-header">
				<text class="popup-title">选择城市</text>
				<text class="popup-close" @click="cityPopupVisible = false">×</text>
			</view>
			<!-- 弹窗内容（省市二级选择） -->
			<view class="popup-content">
				<!-- 左侧：省份列表 -->
				<view class="province-list">
					<view class="province-item" v-for="(province, pIndex) in areList" :key="pIndex"
						:class="{ 'active': selectedProvinceIndex === pIndex }" @click="selectProvince(pIndex)">
						{{ province.name }}
					</view>
				</view>
				<!-- 右侧：城市列表 -->
				<view class="city-list">
					<!-- 有子城市时显示城市列表 -->
					<view class="city-item" v-for="(city, cIndex) in selectedProvince.children" :key="cIndex"
						@click="confirmCity(city)"
						v-if="selectedProvince && selectedProvince.children && selectedProvince.children.length > 0">
						{{ city.short_name }}
					</view>
					<!-- 无子女城市时直接选择当前省份（如直辖市） -->
					<view class="city-item" @click="confirmCity(selectedProvince)"
						v-if="selectedProvince && (!selectedProvince.children || selectedProvince.children.length === 0)">
						选中：{{ selectedProvince.short_name }}
					</view>
					<!-- 未选择省份时提示 -->
					<view class="no-data" v-if="!selectedProvince">
						请先选择省份
					</view>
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
			imgUrl: baseURL,
			tabList: [{
				id: 0,
				name: '酒店'
			},
			{
				id: 1,
				name: '民宿'
			},
			{
				id: 2,
				name: '电竞'
			},
			{
				id: 3,
				name: '公寓'
			},
			],
			placeholderText: '位置/品牌/酒店名',

			currentTab: 0, // 当前选中tab
			activeStyle: {
				color: '#212121',
				padding: '10px',
				margin: '0 10rpx',
				fonSize: '15px',
				fontWeight: 'bolder',
				borderBottom: '4rpx solid red'
			},
			inactiveStyle: {
				padding: '10px',
				margin: '0 10rpx',
				color: '#525252',
				fonSize: '14px',
				borderBottom: '4rpx solid #fff'
			},
			itemStyle: {
				width: '25%',
			},
			currentCity: "", // 当前选中城市
			keyword: "", //模糊搜索酒店/品牌
			locationDetail: "", //当前的详细地址
			checkInDate: "",
			checkOutDate: "",
			nightCount: 1,
			minDate: "",
			maxDate: "",
			showCheckInPicker: false,
			showCheckOutPicker: false,

			// 搜索相关
			searchVal: "",

			// 酒店列表分页参数
			hotelList: [],
			page: 1,
			hotelPageSize: 10,
			hasMore: true,
			loading: false,
			cityCode: '2808',
			latitude: '',
			longitude: '',
			areList: [], // 省市数据列表（从area.json获取）

			// 新增：城市选择弹窗相关状态（仿加油站页面）
			cityPopupVisible: false, // 城市弹窗显示状态
			selectedProvinceIndex: 0, // 当前选中省份索引
			selectedProvince: null, // 当前选中省份数据
			scrollTop: 0, // 记录弹窗打开前的滚动位置
			locationInfo: {},
			starTextMap: {
				'1': '一星级',
				'2': '二星级',
				'3': '三星级',
				'4': '四星级',
				'5': '五星级',
				// 'A1': '准一星级',
				// 'A2': '准二星级',
				// 'A3': '准三星级',
				// 'A4': '准四星级',
				// 'A5': '准五星级',
				// 'default': '未评级'
			},
			// 价格范围
			priceRange: [0, 2000],
			// 选中的星级
			selectedStars: [],
			selectedPriceIndex: null,
			// 星级选项
			stars: [{
				value: 5,
				label: '五星级'
			},
			{
				value: 4,
				label: '四星级'
			},
			{
				value: 3,
				label: '三星级'
			},
			{
				value: 2,
				label: '二星级'
			},
			{
				value: 1,
				label: '一星级'
			}
			],
			show: false,
			defaultStars: [],
			lowestPrice: 0,
			highestPrice: 2000,
			// 价格范围
			priceRange: [0, 2000],
			// 选中的星级
			selectedStars: [],
			// 星级选项配置
			starOptions: [

				{
					value: 2,
					text: '2钻/星及以下',
					info: '经济'
				},
				{
					value: 3,
					text: '3钻/星',
					info: '舒适'
				},
				{
					value: 4,
					text: '4钻/星',
					info: '高档'
				},
				{
					value: 5,
					text: '5钻/星',
					info: '豪华'
				},

			],
			priceData: ['100以下', '100-200', '200-300', '300-400', '400-500', '500-700', '700-900', '900以上'],
			startKeyword: null,
			params: {},
			priceText: ''
		};
	},
	computed: {
		getStarTextMap() {
			return this.starTextMap;
		}
	},
	onLoad() {
		// 初始化日期
		const today = this.formatDate(new Date());
		const tomorrow = this.formatDate(this.addDays(new Date(), 1));
		this.minDate = today;
		const nextYear = new Date();
		nextYear.setFullYear(nextYear.getFullYear() + 1);
		this.maxDate = this.formatDate(nextYear);
		this.checkInDate = today;
		this.checkOutDate = tomorrow;
		this.calculateNightCount();

		// 立即开始定位操作，不等待省市数据加载完成
		this.initData();

		// 同时加载省市数据（不阻塞定位操作）
		this.getAreList();
	},
	// 页面显示时执行（从其他页面返回时会触发）
	onShow() {
		// 初始化页面数据
		const that = this;
		let cityMode = uni.getStorageSync('hotelCityMode') || 'auto';
		const selectedHotelCity = uni.getStorageSync('selectedHotelCity');
		// 如果存在手动选城缓存但未标记模式，则自动补齐为手动选城模式
		if (cityMode === 'auto' && selectedHotelCity) {
			cityMode = 'manual-city';
			uni.setStorageSync('hotelCityMode', 'manual-city');
		}

		// 确保currentCity有默认值
		if (!that.currentCity) {
			that.currentCity = '选择城市';
			console.log('onShow - 设置默认城市');
		}

		// 手动模式：优先使用手动选择的城市，不再被自动定位覆盖
		if (cityMode === 'manual-city') {
			const manualCity = selectedHotelCity;
			if (manualCity && manualCity !== this.currentCity) {
				console.log('manual-city - 使用手动选择城市:', manualCity);
				this.currentCity = manualCity;
				this.$forceUpdate();
			}
			// 手动选城时，不强行依赖经纬度
			this.latitude = '';
			this.longitude = '';
			// 手动选城后不使用任何缓存定位信息
			this.locationDetail = '';
			this.locationInfo = {};
			this.getCityData(this.currentCity).then(() => {
				this.resetPageAndLoad('selectCity');
			});
			return;
		}

		if (cityMode === 'manual-location') {
			// 手动选点：使用缓存的位置（hotelLocationInfo），避免自动定位覆盖
			this.useCachedLocation();
			this.getCityData(this.currentCity).then(() => {
				this.resetPageAndLoad('selectCity');
			});
			return;
		}

		// auto 模式：允许根据缓存/定位刷新
		const cachedCity = uni.getStorageSync('selectedHotelCity');
		if (cachedCity && cachedCity !== this.currentCity) {
			console.log('auto - 从缓存更新城市:', cachedCity);
			this.currentCity = cachedCity;
			this.$forceUpdate();
			this.getCityData(this.currentCity).then(() => {
				this.resetPageAndLoad('selectCity');
			});
		} else {
			this.initData();
		}
		
	},
	// 页面触底加载下一页
	onReachBottom() {
		if (!this.loading && this.hasMore && this.hotelList.length > 0) {
			this.page++;
			this.loadHotelData();
		}
	},
	methods: {
		
		// 判断是否为第二种地址（阿里云OSS酒店图片地址）
		isAliOssUrl(imgUrl) {
			// 若 URL 不存在，直接返回 false（空值已有兜底）
			if (!imgUrl) return false;
			// 关键：判断 URL 是否包含第二种地址的标志性域名/路径（根据实际情况调整）
			return imgUrl.includes("oss-cn-beijing.aliyuncs.com") && imgUrl.includes("hotel/image");
		},
		handleImgError(e) {
			// 关键：通过事件对象 e.target 切换图片源为默认图
			// 注意：路径需确保能在小程序中访问（如网络路径、static 目录下的本地路径）
			e.target.src = `${this.imgUrl}/upload/hotel/hotel-default.png`;

			// 可选：防止重复触发 error 事件（若默认图也加载失败）
			e.target.onerror = null;
		},
		/**
		 * 简写城市名称
		 * @param {Object} str
		 */
		subCity(str) {
			if (str) {
				return str.replace("市", "");;
			}
		},
		//选择价格
		selectPrice(item, index) {
			// 解析价格区间为最低和最高价格
			this.parsePriceRange(item);
			this.selectedPriceIndex = index
		},
		// 解析价格区间字符串
		parsePriceRange(rangeText) {
			this.priceText = rangeText
			// 重置价格
			this.lowestPrice = null;
			this.highestPrice = null;

			if (rangeText === '100以下') {
				this.lowestPrice = 0;
				this.highestPrice = 100;
			} else if (rangeText === '900以上') {
				this.lowestPrice = 900;
				this.highestPrice = Infinity; // 表示无上限
			} else {
				// 处理中间的区间，如"100-200"
				const parts = rangeText.split('-').map(Number);
				if (parts.length === 2) {
					this.lowestPrice = parts[0];
					this.highestPrice = parts[1];
				}
			}


		},


		// 切换星级选择状态
		toggleStarSelection(value) {
			const index = this.selectedStars.indexOf(value);

			if (index === -1) {
				// 如果未选中，则添加到选中列表
				this.selectedStars.push(value);

				// 特殊处理：如果选中"不限"，则清空其他选择
				if (value === 0) {
					this.selectedStars = [0];
				} else {
					// 如果选中其他星级，且"不限"已被选中，则移除"不限"
					this.selectedStars = this.selectedStars.filter(item => item !== 0);
				}
			} else {
				// 如果已选中，则从选中列表移除
				this.selectedStars.splice(index, 1);
			}


		},
		goBack() {
			uni.navigateBack({
				delta: 1
			});
		},

		// 重置筛选条件
		resetFilters() {
			this.selectedPriceIndex = null;
			this.selectedStars = [];
		},

		// 确认筛选条件
		onConfirm() {
			this.show = false;
			const parts = [];

			// 添加价格文本（如果有）
			if (this.priceText) {
				parts.push(this.priceText);
			}

			// 处理星级选项
			if (this.selectedStars && this.selectedStars.length) {
				// 根据选中的索引值获取获取对应的文本
				const starTexts = this.selectedStars
					.map(starValue => {
						// 找到对应value的选项
						const option = this.starOptions.find(item => item.value === starValue);
						return option ? option.text : '';
					})
					.filter(Boolean); // 过滤空值

				if (starTexts.length) {
					parts.push(...starTexts);
				}
			}

			this.startKeyword = parts.join(',');
		},

		// 关闭弹窗
		onClose() {
			this.show = false;
		},

		//tab
		onClickItem(index) {
			this.currentTab = index
			if (this.currentTab == 1) {
				this.placeholderText = '民宿'
				this.keyword = '民宿'
			} else if (this.currentTab == 2) {
				this.placeholderText = '电竞'
				this.keyword = '电竞'
			} else if (this.currentTab == 3) {
				this.placeholderText = '公寓'
				this.keyword = '公寓'
			} else {
				this.placeholderText = "位置/品牌/酒店名"
				this.keyword = ''
			}
		},
		// 新增：获取省市数据（完全仿加油站页面，返回Promise）
		getAreList() {
			return new Promise((resolve, reject) => {
				console.log(resolve, reject);
				const that = this;
				app.get('/comm/common/getTreeAreas', {}, function (res2) {
					console.log('获取配置成功', res2);
					if (Array.isArray(res2.data) && res2.data.length > 0) {
						that.areList = res2.data;
						// 初始化默认选中第一个省份
						that.selectedProvinceIndex = 0;
						that.selectedProvince = that.areList[0];
						resolve();
					} else {
						reject('省市数据为空');
					}
				}, (err) => {
					console.error('获取配置失败', err);
					reject(err);
				});
				// app.get('/ApiIndex/getCustom', {}, function(customs) {
				// 	uni.request({
				// 		url: app.globalData.pre_url + '/static/area.json',
				// 		method: 'GET',
				// 		header: {
				// 			'content-type': 'application/json'
				// 		},
				// 		success: function(res2) {
				// 			if (Array.isArray(res2.data) && res2.data.length > 0) {
				// 				that.areList = res2.data;
				// 				// 初始化默认选中第一个省份
				// 				that.selectedProvinceIndex = 0;
				// 				that.selectedProvince = that.areList[0];
				// 				resolve();
				// 			} else {
				// 				reject('省市数据为空');
				// 			}
				// 		},
				// 		fail: function(err) {
				// 			console.error('城市数据加载失败，使用默认数据', err);
				// 			reject(err);
				// 		}
				// 	})
				// }, function(err) {
				// 	console.error('获取配置失败', err);
				// 	reject(err);
				// })
			});
		},
		// 初始化数据流程
		initData() {
			const that = this;
			const cityMode = uni.getStorageSync('hotelCityMode') || 'auto';
			const selectedHotelCity = uni.getStorageSync('selectedHotelCity');

			// 手动选城：只用手动城市，不走自动定位
			if (cityMode === 'manual-city' || (cityMode === 'auto' && selectedHotelCity)) {
				if (cityMode === 'auto' && selectedHotelCity) {
					uni.setStorageSync('hotelCityMode', 'manual-city');
				}
				const manualCity = selectedHotelCity || that.currentCity;
				if (manualCity) {
					that.currentCity = manualCity;
					that.latitude = '';
					that.longitude = '';
					that.locationDetail = '';
					that.locationInfo = {};
					that.$forceUpdate();
					that.getCityData(manualCity).then(() => {
						that.loadHotelData('selectCity');
					});
					return;
				}
			}

			// 手动选点：只用缓存位置，不走自动定位
			if (cityMode === 'manual-location') {
				that.useCachedLocation();
				that.getCityData(that.currentCity).then(() => {
					that.loadHotelData('selectCity');
				});
				return;
			}

			// 优先使用useCachedLocation来获取城市信息
			that.useCachedLocation();
			
			// 获取定位信息
			that.getLocation().then((city) => {
				console.log('initData - 定位完成，当前城市:', that.currentCity);
				// 这里不需要再次调用getCityData，因为在getLocation内部已经处理了
				// 直接加载酒店数据
				that.loadHotelData();
			}).catch(() => {
				// 定位失败时，使用默认城市编码
				that.cityCode = '2808'; // 默认城市编码
				// 尝试加载酒店数据
				that.loadHotelData();
			});
		},

		// 获取当前地址（返回Promise）
		getLocation() {
			return new Promise((resolve, reject) => {
				const that = this;
				const cityMode = uni.getStorageSync('hotelCityMode') || 'auto';
				if (cityMode !== 'auto') {
					// 手动模式不触发自动定位，避免覆盖手动城市
					resolve(that.currentCity);
					return;
				}
				
				// 1. 设置默认城市显示，使用一致的更新策略
			const defaultCity = '选择城市';
			if (!that.currentCity) {
				// 直接设置默认值，不使用$nextTick
				that.currentCity = defaultCity;
				console.log('getLocation - 直接设置默认城市:', defaultCity);
					// 立即强制更新UI
					that.$forceUpdate();
					console.log('强制更新后默认城市:', that.currentCity);
				}
				
				// 2. 尝试获取设备位置
				app.getLocation((res) => {
					console.log('获取经纬度', res);
					// 确保经纬度是数字类型
					const latitude = Number(res.latitude) || '';
					const longitude = Number(res.longitude) || '';
					that.latitude = latitude;
					that.longitude = longitude;

					// 先保存原始经纬度信息
					const locationData = {
						latitude: latitude,
						longitude: longitude,
						city: that.currentCity || '',
						address: ''
					};
					that.locationInfo = locationData;

					// 调用地址转换API
			app.post('/comm/common/getAreaByLocation', {
				latitude: latitude,
				longitude: longitude
			}, function (res) {
				console.log('getAreaByLocation接口返回:', res);
				if (res && res.data) {
					// 从网络请求截图可以看到，接口返回的数据格式为res.data.city
					const cityFromApi = res.data.city || res.data.city_name;
					const provinceFromApi = res.data.province || res.data.province_name;
					const addressFromApi = res.data.address || res.data.address_detail || '';
					
					console.log('从API获取的城市名称:', cityFromApi);
					
					// 更新位置详情
					that.locationDetail = addressFromApi;
					// 更新位置信息对象
					that.locationInfo = {
						latitude: latitude,
						longitude: longitude,
						city: cityFromApi || '',
						province: provinceFromApi || '',
						address: addressFromApi
					};
					uni.setStorageSync('hotelLocationInfo', that.locationInfo);

					// 确保城市信息正确显示，使用一致的更新策略
					if (cityFromApi) {
						// 保存城市信息到缓存
						uni.setStorageSync('city', cityFromApi);
						uni.setStorageSync('province', provinceFromApi || '');
						
						// 直接设置currentCity，然后强制更新UI
						that.currentCity = cityFromApi;
						console.log('城市信息已更新为:', cityFromApi);
						// 强制更新UI
						that.$forceUpdate();
						console.log('强制更新后城市:', that.currentCity);
						
						// 重新获取城市编码并加载数据，确保数据与当前城市同步
						that.getCityData(cityFromApi).then(() => {
							that.resetPageAndLoad();
						});
					}
					resolve(cityFromApi || that.currentCity);
				} else {
							// API返回异常，使用缓存的城市
							console.warn('地址转换返回异常，尝试使用缓存城市');
							that.locationDetail = '未知位置';
							that.useCachedCity(resolve);
						}
					}, (err) => {
						// API调用失败，降级处理
						console.error('地址转换API调用失败:', err);
						that.locationDetail = '位置获取中...';
						that.useCachedCity(resolve);
					});
				}, (err) => {
					// 定位权限失败
					console.error('获取位置权限失败:', err);
					that.locationDetail = '未开启位置权限';
					that.useCachedCity(resolve);
				});
			});
		},
		// 使用缓存的城市信息
		useCachedCity(resolve) {
			const that = this;
			console.log('useCachedCity - 尝试从缓存获取城市信息');
			const cityMode = uni.getStorageSync('hotelCityMode') || 'auto';
			if (cityMode === 'manual-city') {
				const manualCity = uni.getStorageSync('selectedHotelCity');
				if (manualCity) {
					that.currentCity = manualCity;
					this.$forceUpdate();
					resolve(manualCity);
					return;
				}
			}
			
			// 尝试从各种缓存来源获取城市信息
			const cachedCity = uni.getStorageSync('city');
			const cachedProvince = uni.getStorageSync('province');
			const cachedLocation = uni.getStorageSync('hotelLocationInfo');
			// 增加额外的缓存来源，确保能获取到最近选择的城市
			const selectedHotelCity = uni.getStorageSync('selectedHotelCity');
			
			// 按照优先级获取城市信息，优先使用最近选择的城市
			let cityToUse = selectedHotelCity || cachedCity;
			
			// 如果没有直接的城市缓存，尝试从其他来源获取
			if (!cityToUse && cachedProvince) {
				cityToUse = cachedProvince;
			} else if (!cityToUse && cachedLocation && cachedLocation.city) {
				cityToUse = cachedLocation.city;
			}
			
			// 使用$nextTick确保UI正确更新
			if (cityToUse) {
				console.log('使用缓存城市前的currentCity:', that.currentCity);
				// 直接设置currentCity，不使用清空再设置的方式
				that.currentCity = cityToUse;
				console.log('useCachedCity - 成功设置缓存城市:', cityToUse);
				// 强制更新UI
				this.$forceUpdate();
				console.log('强制更新后currentCity:', that.currentCity);
				resolve(cityToUse);
			} else {
				// 如果所有缓存都没有城市信息，设置为选择城市
				that.currentCity = '选择城市';
				console.log('useCachedCity - 无缓存城市，设置默认值');
				// 强制更新UI
				this.$forceUpdate();
				resolve('选择城市');
			}
		},
		
		// 使用缓存或默认位置信息的辅助方法
		useCachedLocation() {
			const that = this;
			const cityMode = uni.getStorageSync('hotelCityMode') || 'auto';
			// 手动选城时，不能用定位缓存覆盖城市
			if (cityMode === 'manual-city') {
				const manualCity = uni.getStorageSync('selectedHotelCity');
				if (manualCity) {
					that.currentCity = manualCity;
					that.latitude = '';
					that.longitude = '';
					that.locationDetail = '';
				}
				return;
			}
			// 尝试从缓存获取位置信息
			const cachedLocation = uni.getStorageSync('hotelLocationInfo');
			if (cachedLocation && cachedLocation.city) {
				console.log('使用缓存的位置信息');
				that.currentCity = cachedLocation.city;
				that.latitude = cachedLocation.latitude || '';
				that.longitude = cachedLocation.longitude || '';
				that.locationInfo = cachedLocation;
				that.locationDetail = cachedLocation.address || '使用缓存位置';
			} else if (!that.currentCity) {
			// 设置默认城市，与其他地方保持一致
			that.currentCity = '选择城市';
			that.locationDetail = '未开启位置权限';
			}
		},

		// 获取城市列表（返回Promise）
		getCityData(city) {
			console.log('getCityData - 传入的城市:', city);
			// 检查city是否为有效城市名称，排除默认值
			const invalidCityNames = ['当前城市', '选择城市', '未开启位置权限'];
			const validCityName = invalidCityNames.includes(city) || !city ? '' : city;
			console.log('getCityData - 实际发送的城市名称:', validCityName);
			
			return new Promise((resolve, reject) => {
				const that = this;
				app.post('/api/hotel/getCityTree', {
					city_name: validCityName,
				}, function (res) {
					console.log('getCityTree接口返回:', res);
					// 处理不同的API返回格式
					if (res && (res.code == 200 || res.status == 'success')) {
						const data = res.data || {};
						const cityKeys = Object.keys(data);
						if (cityKeys.length > 0) {
							const targetCityKey = cityKeys[0];
							// 支持city_code和cityCode两种可能的字段名
							that.cityCode = data[targetCityKey].city_code || data[targetCityKey].cityCode || '2808';
							console.log('获取城市编码成功:', that.cityCode);
						} else {
							// 没有找到对应城市，使用默认编码
							that.cityCode = '2808';
							console.log('未找到对应城市编码，使用默认值');
						}
						resolve(that.cityCode);
					} else {
						// API返回异常，使用默认编码
						that.cityCode = '2808';
						console.log('getCityTree返回异常，使用默认城市编码');
						resolve(that.cityCode); // 这里使用resolve而不是reject，确保流程能继续
					}
				}, (err) => {
					// 请求失败，使用默认编码
					that.cityCode = '2808';
					console.error('获取城市编码失败:', err);
					resolve(that.cityCode); // 这里使用resolve而不是reject，确保流程能继续
				});
			});
		},

		// 日期格式化
		formatDate(date) {
			const year = date.getFullYear();
			const month = String(date.getMonth() + 1).padStart(2, "0");
			const day = String(date.getDate()).padStart(2, "0");
			return `${year}-${month}-${day}`;
		},

		// 日期加天数
		addDays(date, days) {
			const newDate = new Date(date);
			newDate.setDate(newDate.getDate() + days);
			return newDate;
		},

		// 计算入住天数
		calculateNightCount() {
			if (!this.checkInDate || !this.checkOutDate) return;
			const start = new Date(this.checkInDate);
			const end = new Date(this.checkOutDate);
			const diffTime = end - start;
			const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
			this.nightCount = diffDays > 0 ? diffDays : 1;
		},

		// 入住日期变更
		onCheckInDateChange(e) {
			this.checkInDate = e.detail.value;
			this.showCheckInPicker = false;
			if (new Date(this.checkOutDate) <= new Date(this.checkInDate)) {
				this.checkOutDate = this.formatDate(this.addDays(new Date(this.checkInDate), 1));
			}
			this.calculateNightCount();
			this.resetPageAndLoad();
		},

		// 离店日期变更
		onCheckOutDateChange(e) {
			this.checkOutDate = e.detail.value;
			this.showCheckOutPicker = false;
			this.calculateNightCount();
			this.resetPageAndLoad();
		},

		// 新增：picker取消事件处理（防止picker-trigger未正确隐藏）
		onPickerCancel() {
			// 强制隐藏所有picker触发区域
			this.showCheckInPicker = false;
			this.showCheckOutPicker = false;
		},

		// 新增：页面点击事件处理（安全机制）
		onPageClick() {
			// 如果picker触发区域仍然显示，强制隐藏它们
			if (this.showCheckInPicker || this.showCheckOutPicker) {
				this.showCheckInPicker = false;
				this.showCheckOutPicker = false;
			}
		},

		// 修改定位
		handleModifyLocation() {
			// 调用微信小程序地图选择API
			wx.chooseLocation({
				// 可选：初始位置纬度（默认当前位置）
				latitude: '',
				// 可选：初始位置经度（默认当前位置）
				longitude: '',
				// 标题
				title: '请选择位置',
				// 成功回调（独立于fail，同级关系）
				success: (res) => {
					console.log('选择的位置信息：', res);
					// 手动选点模式：后续不再被自动定位覆盖
					uni.setStorageSync('hotelCityMode', 'manual-location');
					// 更新位置信息
					this.locationInfo = {
						address: res.address, // 详细地址
						name: res.name, // 位置名称（如商场、小区名）
						latitude: res.latitude, // 纬度
						longitude: res.longitude // 经度
					};
					// 更新页面定位显示 & 重新加载酒店
					this.locationDetail = res.address;
					this.latitude = res.latitude;
					this.longitude = res.longitude;
					// 重新获取城市编码（根据新定位）并加载酒店
					app.post('/comm/common/getAreaByLocation', {
						latitude: res.latitude,
						longitude: res.longitude
					}, (e) => {
						console.log('getAreaByLocation接口返回:', e);
						if (e && e.city) {
							// 保存城市信息到缓存
							uni.setStorageSync('city', e.city);
							uni.setStorageSync('province', e.province || '');
							
							// 同步保存“手动选点”的位置缓存
							uni.setStorageSync('hotelLocationInfo', {
								latitude: res.latitude,
								longitude: res.longitude,
								city: e.city,
								province: e.province || '',
								address: res.address || ''
							});

							// 直接设置currentCity，然后强制更新UI
								this.currentCity = e.city;
								console.log('城市信息已更新:', e.city);
								// 强制更新UI
								this.$forceUpdate();
								console.log('强制更新后城市:', this.currentCity);
								this.getCityData(e.city).then(() => {
									this.resetPageAndLoad();
								});
						}
					});
				},
				// 修复：fail回调与success同级，而非嵌套在success内部
				fail: (err) => {
					console.error('选择位置失败：', err);
					// 若用户未授权位置权限，引导用户开启
					if (err.errmessage.includes('auth deny') || err.errmessage.includes('auth denied')) {
						wx.showModal({
							title: '权限不足',
							content: '请允许获取位置权限以使用地图功能',
							success: (modalRes) => {
								if (modalRes.confirm) {
									// 打开权限设置页
									wx.openSetting({
										success: (settingRes) => {
											if (settingRes.authSetting[
												'scope.userLocation']) {
												// 用户开启了权限，重新调用
												this.handleModifyLocation();
											}
										}
									});
								}
							}
						});
					}
				}
			});
		},
		clear() {
			this.searchVal = ''
			this.resetPageAndLoad();
		},

		// 搜索酒店
		handleSearch() {
			this.resetPageAndLoad();
		},

		// 重置分页并加载
		resetPageAndLoad(selectCity) {
			this.page = 1;
			this.hotelList = [];
			this.hasMore = true;
			this.loadHotelData(selectCity);
		},

		// 加载酒店数据（返回Promise）
		loadHotelData(selectCity) {
			return new Promise((resolve, reject) => {
				if (this.loading) return resolve();
				this.loading = true;
				console.log('加载酒店数据，当前城市：', this.currentCity, '是否为选择城市：', selectCity);

				// 检查cityCode是否存在，不存在则使用默认值
				const requestCityCode = this.cityCode || '2808';
				this.params = {
					page_index: this.page,
					page_size: this.hotelPageSize,
					// cityCode: requestCityCode,
					city_name: this.currentCity,
					check_in_date: this.checkInDate,
					check_out_date: this.checkOutDate,
					query_text: this.searchVal,
					latitude: this.latitude,
					longitude: this.longitude
				}
				app.post('/api/hotel/searchHotelList', this.params, (res) => {

					if (res.code == 200 && res.data && res.data.hotel_list) {
						this.loading = false;
						const list = res.data.hotel_list.filter(item => {
							// 条件：starting_price存在 + 不为空字符串 + 转为数字后大于0
							const starting_price = Number(item.starting_price);
							return item.starting_price !== undefined && item.starting_price !==
								null &&
								item.starting_price !==
								'' && starting_price > 0;
						});;
						if (list.length > 0) {
							if (this.page === 1) {
								this.hotelList = list;
								console.log(this.hotelList, 'this.hotelList')
							} else {
								this.hotelList = this.hotelList.concat(list);
							}
							this.hasMore = list.length === this.hotelPageSize;
						} else {
							if (this.page === 1) {
								this.hotelList = [];
							}
							this.hasMore = false;
						}
						resolve(res.data);
					} else {
						this.hasMore = false;
						this.loading = false;
						reject(res);
					}
				}, (err) => {
					this.loading = false;
					this.hotelList = [];
					reject(err);
				});
			});
		},
		// 跳转详情
		onDetail(item) {
			console.log(item, this.longitude, this.latitude, 'item')
			uni.navigateTo({
				url: `/shopEx/hotel/detail/detail?hotelId=${item.hotel_id}&checkInDate=${this.checkInDate}&checkOutDate=${this.checkOutDate}&distance=${item.distance}&latitude=${this.latitude}&longitude=${this.longitude}`
			});
		},
		// 更多
		onMore() {
			uni.setStorageSync('hotelParams', JSON.stringify(this.params))
			uni.navigateTo({
				url: `/shopEx/hotel/hotel/moreHotel?currentCity=${this.currentCity}&checkInDate=${this.checkInDate}&checkOutDate=${this.checkOutDate}&latitude=${this.latitude}&longitude=${this.longitude}&keyword=${this.keyword}`
			});
		},
		getHotel() {
			uni.setStorageSync('hotelParams', JSON.stringify(this.params))
			// 定义参数对象
			console.log(this.currentCity, 'this.currentCity')
			const navigateParams = {
				// cityCode: this.cityCode,
				currentCity: this.currentCity,
				checkInDate: this.checkInDate,
				checkOutDate: this.checkOutDate,
				latitude: this.latitude,
				longitude: this.longitude,
				keyword: this.keyword,
				min_price: this.lowestPrice,
				max_price: this.highestPrice,
				hotel_stars: this.selectedStars
			};

			// 构建URL参数字符串
			// 不推荐：仅在特殊场景下使用
			const queryString = Object.keys(navigateParams)
				.filter(key => navigateParams[key] !== undefined && navigateParams[key] !== null && navigateParams[
					key] !== '')
				.map(key => {
					// 对键进行编码，值为中文时不编码（有风险）
					return `${encodeURIComponent(key)}=${navigateParams[key]}`;
				})
				.join('&');

			// 导航跳转
			uni.navigateTo({
				url: `/shopEx/hotel/hotel/moreHotel?${queryString}`
			});

		},
		openCitySelector() {
			// 点击选择城市时清空经纬度
			this.latitude = '';
			this.longitude = '';
			console.log('点击选择城市，已清空经纬度');
			
			this.cityPopupVisible = true;
			// 记录当前滚动位置，关闭弹窗后恢复
			this.scrollTop = uni.pageScrollGetScrollTop ? uni.pageScrollGetScrollTop() : 0;
			// 弹窗打开时滚动到顶部，避免遮挡
			uni.pageScrollTo({
				scrollTop: 0,
				duration: 0
			});

		},

		// 2. 选择省份（左侧列表点击）
		selectProvince(pIndex) {
			this.selectedProvinceIndex = pIndex;
			this.selectedProvince = this.areList[pIndex];
		},

		// 3. 确认选择城市（右侧列表点击）
		confirmCity(cityItem) {
			console.log(cityItem, 'cityItem')
			// 手动选城模式：后续不再被自动定位覆盖
			uni.setStorageSync('hotelCityMode', 'manual-city');
			// 更新当前城市，优先使用city_name，兼容short_name
			const cityName = cityItem.city_name || cityItem.short_name;
			this.currentCity = cityName;
			console.log('confirmCity - 设置当前城市:', cityName);
			// 强制更新UI
			this.$forceUpdate();
			console.log('confirmCity - 强制更新后城市:', this.currentCity);
			// 将选择的城市缓存起来
			uni.setStorageSync('selectedHotelCity', cityName);
			uni.setStorageSync('city', cityName);
			// 手动选城不依赖定位缓存，避免下次被 useCachedLocation 覆盖
			uni.removeStorageSync('hotelLocationInfo');
			// 同时清空当前页已缓存的定位展示/经纬度
			this.latitude = '';
			this.longitude = '';
			this.locationDetail = '';
			this.locationInfo = {};
			// 关闭弹窗
			this.cityPopupVisible = false;
			// 恢复之前的滚动位置
			if (this.scrollTop !== undefined) {
				uni.pageScrollTo({
					scrollTop: this.scrollTop,
					duration: 0
				});
			}
			// 重新获取城市编码并加载酒店数据
			this.getCityData(this.currentCity).then(() => {
				this.resetPageAndLoad('selectCity');
			});
		},
	},
};
</script>

<style lang="scss" scoped>
.lock-scroll {
	overflow: hidden;
	height: 100vh;
	/* 固定高度防止页面跳动 */
	position: fixed;
	/* 固定定位彻底锁定滚动 */
	width: 100%;
}

/* 页面根容器 */
.hotel-search-page {
	display: flex;
	flex-direction: column;
	background-color: #f5f5f5;
	min-height: 100vh;
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
	overflow: auto;

	/* 为弹窗遮罩层提供定位上下文 */
	/* 1. 固定区域容器 */
	.fixed-header-container {
		position: relative;
		z-index: 99999;

		.banner {
			width: 100%;
		}

		.tabNavs {
			position: relative;
			background: #fff;
			height: 608rpx;
			margin: -15% 20rpx 0 20rpx;
			border-radius: 16rpx;
		}

		.container {
			position: absolute;
			top: 50%;
			width: 100%;
			padding: 0 40rpx;

			/* 定位与日期区域 */
			.location-date-wrap {
				padding: 0 30rpx 28rpx 30rpx;

				/* 新增：城市筛选容器（仿加油站页面，用于容纳清除按钮） */
				.filter-wrapper {
					width: 36%;
					overflow: hidden;
					text-overflow: ellipsis;
					white-space: nowrap;
					position: relative;
					display: flex;
					align-items: center;

					.city-area {
						display: flex;
						align-items: center;
						/* 增加点击光标提示 */

						.city-text {
							font-size: 30rpx;
							margin-right: 8rpx;
							font-weight: 500;
						}

						.city-arrow {
							width: 18rpx;
							height: 18rpx;
						}
					}
				}

			}
		}
	}

}

.header .order-nav {
	color: #fff;
	font-size: 28rpx;
	padding: 10rpx 16rpx;
	border-radius: 20rpx;
	background-color: rgba(255, 255, 255, 0.2);
}



.location-date-wrap .location-info {
	display: flex;
	align-items: center;
	margin-bottom: 28rpx;
	border-bottom: 1px solid #F7F7F7;
	padding-bottom: 15px;

	.location-text {
		width: 70%;
		font-size: 30rpx;
		color: #333;
		margin-right: 12rpx;
		text-overflow: ellipsis;
		overflow: hidden;
		white-space: nowrap;
	}

	.modify-location {
		width: 20px;
		height: 20px;
	}
}

.location-date-wrap .date-wrap {
	display: flex;
	align-items: flex-end;
	gap: 30rpx;
	flex-wrap: wrap;
	border-bottom: 1px solid #F7F7F7;
	padding-bottom: 15px;

	.date-item {
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-width: 160rpx;
		position: relative;

		.date-label {
			font-size: 14px;
			color: #999;
			margin-bottom: 6rpx;
			color: #666666;
		}

		.date-value {
			font-size: 34rpx;
			color: #1A1A1A;
			font-weight: 500;
		}

		.arrow-right {
			position: absolute;
			top: 50rpx;
			left: 150rpx;
			width: 14rpx;
			height: 14rpx;
			border-right: 2rpx solid #999;
			border-top: 2rpx solid #999;
			transform: rotate(45deg);
		}
	}

	.night-count {
		font-size: 28rpx;
		color: #212121;
		padding: 0 10rpx;
		margin-left: auto;
		font-weight: 500;

	}
}

.location-date-wrap .start {
	gap: 30rpx;
	border-bottom: 1px solid #F7F7F7;
	padding: 15px 0;
}

.search-btn {
	width: 325px;
	height: 45px;
	line-height: 45px;
	border-radius: 61px;
	opacity: 1;
	font-size: 15px;
	color: #fff;
	background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
}

/* 2. 可滚动区域 */
.scrollable-content {
	flex: 1;
	padding: 0px 30rpx 20rpx;
	z-index: 9999999;
}

/* 附近推荐标题 */
.nearby-recommend-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	/* 左侧标题左对齐 */
	padding: 0rpx 30rpx;
	/* 增加左右内边距，与列表对齐 */
	margin-bottom: 10rpx;
	font-weight: bold;
	width: 100%;
	box-sizing: border-box;
	background: #F7F7F7;

	/* 确保内边距不超出容器 */
	text {
		font-size: 32rpx;
		color: #333;
		font-weight: 600;
	}

	.more-btn {
		font-size: 28rpx;
		color: #E61C2C;
	}
}

/* 酒店列表容器 */
.goods-container {
	background-color: #f5f5f5;
	padding: 0;
}

/* 酒店列表 */
.hotel-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.hotel-item {
	display: flex;
	align-items: center;
	background-color: #fff;
	border-radius: 16rpx;
	overflow: hidden;
	transition: transform 0.2s;

	.img {
		width: 100px;
		height: 234rpx;

		.hotel-img {
			width: 100%;
			height: 100%;
			flex-shrink: 0;
			object-fit: cover;
			background-color: #f5f5f5;
			/* 图片加载前占位 */
		}
	}

	.hotel-info {
		padding: 0 20rpx;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;

		.hotel-name {
			font-size: 28rpx;
			font-weight: bolder;
			color: #1A1A1A;
			display: -webkit-box;
			-webkit-line-clamp: 2;
			-webkit-box-orient: vertical;
			overflow: hidden;
		}

		.hotel-text {
			display: flex;
			color: #666666;
			font-size: 12px;
		}

		.hotel_service {
			display: flex;
			flex-direction: row;
			gap: 10rpx;
			margin: 10rpx 0;

			.hotel_service_info {
				border-radius: 4rpx;
				opacity: 1;
				background: #f7f7f7;
				color: #666666;
				font-size: 20rpx;
				padding: 5rpx 10rpx;
				display: -webkit-box;
				-webkit-box-orient: vertical;
				-webkit-line-clamp: 1;
				/* 显示的行数 */
				overflow: hidden;
				text-overflow: ellipsis;
			}
		}

		.hotel-rating {
			display: flex;
			align-items: center;
			gap: 10rpx;
			margin-top: 8rpx;



			.rating-tag {
				font-size: 22rpx;
				color: #666666;
				background: #f7f7f7;
				padding: 2rpx 10rpx;
				border-radius: 10rpx;
			}
		}

		.hotel-distance {
			// width: 50%;
			font-size: 24rpx;
			margin-top: 6rpx;
		}

		.hotel-address {
			width: 50%;
			font-size: 24rpx;
			margin-top: 6rpx;
			display: -webkit-box;
			-webkit-line-clamp: 1;
			-webkit-box-orient: vertical;
			overflow: hidden;
		}

		.middle-dot {
			margin: 0 8rpx;
			/* 调整点与两边文本的间距 */
			color: #999;
			/* 可以设置点的颜色 */
			vertical-align: middle;
			/* 确保垂直居中 */
		}

		.hotel-bottom {
			display: flex;
			align-items: center;
			justify-content: space-between;

		}

		.hotel-price-wrap {
			// margin-top: 10rpx;

		}

		.hotel-price {
			font-size: 40rpx;
			color: #E61C2C;
			font-weight: 600;
		}

		.rating-score {
			font-size: 24rpx;
			color: #E61C2C;
		}

		.hotel-price-desc {
			font-size: 24rpx;
			color: #999;
			margin-left: 4rpx;
			color: #E61C2C;
		}
	}
}

/* 加载更多样式 */
.load-more {
	text-align: center;
	padding: 30rpx 0 20rpx;
	font-size: 24rpx;
	color: #999;
}

/* 空列表提示 */
.empty-list {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 100rpx 0;

	.empty-img {
		width: 200rpx;
		height: 200rpx;
		margin-bottom: 20rpx;
	}

	.empty-text {
		font-size: 26rpx;
		color: #999;
	}
}

/* 日期选择器触发层 */
.picker-trigger {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	opacity: 0;
	z-index: 999999;
}

/* 入住日期选择器 */
.checkin-picker {
	z-index: 999999;
}

/* 离店日期选择器 */
.checkout-picker {
	z-index: 999998;
}

/* 弹窗遮罩层 */
.city-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.5);
	z-index: 9999998;
	touch-action: none;
}

/* 弹窗容器 */
.city-popup {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	height: 500px;
	background-color: #fff;
	border-top-left-radius: 16px;
	border-top-right-radius: 16px;
	z-index: 9999999;
	overflow: hidden;
	touch-action: auto;

	/* 弹窗头部 */
	.popup-header {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 15px;
		border-bottom: 1px solid #eee;
		position: relative;

		.popup-title {
			font-size: 16px;
			font-weight: bold;
			color: #333;
		}

		.popup-close {
			position: absolute;
			right: 15px;
			font-size: 22px;
			color: #666;
		}

	}

	/* 弹窗内容（省市二级布局） */
	.popup-content {
		display: flex;
		height: calc(100% - 51px);
		padding-bottom: 50rpx;
	}
}




/* 左侧：省份列表 */
.province-list {
	width: 35%;
	height: 100%;
	overflow-y: auto;
	background-color: #f5f5f5;
}

.province-item {
	padding: 15px;
	text-align: center;
	font-size: 14px;
	color: #333;
	border-bottom: 1px solid #eee;
}

.province-item.active {
	background-color: #fff;
	color: #2189ff;
	/* 与酒店页面主色调一致 */
	font-weight: bold;
}

/* 右侧：城市列表 */
.city-list {
	width: 65%;
	height: 100%;
	overflow-y: auto;
	padding: 10px;
	box-sizing: border-box;
}

.city-item {
	padding: 12px 15px;
	font-size: 14px;
	color: #333;
	border-bottom: 1px solid #f5f5f5;
}

.city-item:active {
	background-color: #f5f5f5;
}

/* 无数据提示 */
.no-data {
	text-align: center;
	padding: 20px;
	color: #999;
	font-size: 14px;
}

/* 媒体查询适配（确保弹窗在小屏手机上正常显示） */
@media screen and (max-width: 375px) {
	.city-popup {
		height: 450px;
	}

	.province-item {
		padding: 12px;
		font-size: 13px;
	}

	.city-item {
		padding: 10px 12px;
		font-size: 13px;
	}
}

.u-tabs__item--active {
	position: relative;
}

.u-tabs__item--active::after {
	content: '';
	position: absolute;
	left: 0;
	bottom: 0;
	width: 100%;
	height: 4rpx;
	background: linear-gradient(270deg, #e61c2c 0%, rgba(230, 28, 44, 0) 100%);
}

.tab-bar {
	display: flex;
	background-color: #fff;
	padding-bottom: 10px;
	border-radius: 8px;
}

.tab-item {
	flex: 1;
	text-align: center;
	padding: 10px 0;
	font-size: 16px;
	color: #333;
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
	transform: translateX(-50%);
	width: 20px;
	height: 2px;
	background: linear-gradient(270deg, #e61c2c 0%, #e61c2c00 100%);
	border-radius: 1px;
}

/* 遮罩层样式 */
.mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.5);
	z-index: 9998;
	opacity: 0;
	transition: opacity 0.3s ease;
}

.mask-show {
	opacity: 1;
	z-index: 999999;
}

/* 弹窗容器 */
.popup-container {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background-color: #FFFFFF;
	border-top-left-radius: 16px;
	border-top-right-radius: 16px;
	z-index: 9999999;
	padding: 24rpx;
	transform: translateY(100%);
	transition: transform 0.3s ease;
	max-height: 80vh;
	overflow-y: auto;
	box-sizing: border-box;
}

.popup-show {
	transform: translateY(0);
}

/* 弹窗标题栏 */
.popup-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 16rpx 0;
	margin-bottom: 24rpx;
	border-bottom: 1px solid #F5F5F5;

	.title {
		font-size: 15px;
		font-weight: 500;
		color: #212121;
	}

}

/* 弹窗头部 */
.popup-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 15px;
	border-bottom: 1px solid #eee;
	position: relative;

	.title {
		font-size: 15px;
		font-weight: 500;
		color: #212121;
	}
}


/* 筛选区域通用样式 */
.filter-section {
	margin-bottom: 40rpx;

	.section-title {
		display: block;
		font-size: 28rpx;
		font-weight: 500;
		color: #212121;
		margin-bottom: 20rpx;
	}



	.price-slider,
	.stars-list {
		display: flex;
		flex-wrap: wrap;
		gap: 24rpx 54rpx;
		font-size: 26rpx;
		align-items: center;

		.bItem {
			height: 50rpx;
			line-height: 50rpx;
			padding: 0rpx 32rpx;
			color: #666666;
			border-radius: 8rpx;
			opacity: 1;
		}

		.activePrice {
			background: #e61c2c;
			color: #fff;
		}

		.start-item {
			display: flex;
			align-items: center;
			flex-direction: column;
			background: #f7f7f7;
			font-size: 26rpx;
			color: #212121;
			padding: 10rpx 45rpx;
			border-radius: 8rpx;

		}

		.activePrice {
			background: #e61c2c;
			color: #fff;
		}
	}


}

.poup-footer {
	display: flex;
	justify-content: space-between;
	padding-bottom: 30rpx;

	.reset-btn {
		width: 238rpx;
		height: 90rpx;
		line-height: 90rpx;
		padding: 0rpx 24rpx;
		font-size: 28rpx;
		border-radius: 16rpx;
		background: #f5f5f5;
	}

	.reset-btn-hover {
		background-color: #E8E8E8;
	}

	.confirm-btn {
		width: 238rpx;
		height: 90rpx;
		line-height: 90rpx;
		padding: 0rpx 24rpx;
		font-size: 28rpx;
		color: #FFFFFF;
		border-radius: 16rpx;
		background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
	}
}

.price-original {
	font-size: 22rpx;
	color: #999;
	margin-right: 16rpx;
	text-decoration: line-through;
}
</style>