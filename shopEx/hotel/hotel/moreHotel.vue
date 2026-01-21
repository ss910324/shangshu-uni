<template>
	<view class="hotel-search-page">
		<!-- 搜索栏 -->
		<view class="header">
			<view class="search-bar">
				<!-- 综合搜索栏：城市 + 日期 + 关键词 -->
				<view class="search-container">
					<!-- 城市选择 -->
					<view class="city-selector" @click.stop="openCitySelector">
						<text class="city-text">{{ currentCity || '选择' }}</text>
						<!-- <uni-icons type="down" size="14" class="down-icon" /> -->
						<text class="arrow">▼</text>
					</view>

					<!-- 日期选择区域 -->
					<view class="date-wrap" style="display: flex;">
						<view class="">
							<view class="date-item" @click.stop="showCheckInPicker = true">
								<text class="date-label">入</text>
								<text class="date-value">{{ start }}</text>
							</view>
							<view class="date-item" @click.stop="showCheckOutPicker = true">
								<text class="date-label">离</text>
								<text class="date-value">{{ end }}</text>
							</view>
						</view>
					</view>

					<!-- 分隔线 -->
					<view class="separator">|</view>

					<!-- 搜索输入区域 -->
					<view class="search-input-wrapper">
						<uni-easyinput v-model="searchVal" placeholder="酒店/关键字" class="search-input"
							:inputBorder="false" @confirm="resetPageAndLoad" @input="handleSearchInput"
							suffixIcon="search" @iconClick="resetPageAndLoad">

						</uni-easyinput>
					</view>
				</view>

				<view class="filter-bar2">
					<view class="filter-item" v-for="(tab, idx) in tabs2" @click="showSort(idx)">
						<text>{{ tab }}</text>
						<text class="arrow" :class="{ 'up': showSortMenu }">▼</text>
					</view>
				</view>
				<view v-if="showSortMenu" class="filter-mask" @click.stop="showSortMenu = false"></view>

				<!-- 智能排序下拉菜单 -->
				<view class="dropdown-menu" v-if="showSortMenu">
					<block v-if="activeIdx == 0">
						<view :class="{ 'activeDrop1': selectedSort === 0 }" class="menu-item"
							@click.stop="selectSort(0)">
							综合排序
							<view class="selected-icon" v-if="selectedSort === 0">✓
							</view>
						</view>
						<view :class="{ 'activeDrop1': selectedSort === 4 }" class="menu-item"
							@click.stop="selectSort(4)">
							距离最近
							<view class="selected-icon" v-if="selectedSort === 4">✓
							</view>
						</view>
						<view :class="{ 'activeDrop1': selectedSort === 1 }" class="menu-item"
							@click.stop="selectSort(1)">
							低价优先
							<view class="selected-icon" v-if="selectedSort === 1">✓
							</view>
						</view>
						<view :class="{ 'activeDrop1': selectedSort === 3 }" class="menu-item"
							@click.stop="selectSort(3)">
							好评优先
							<view class="selected-icon" v-if="selectedSort === 3">✓
							</view>
						</view>
						<view :class="{ 'activeDrop1': selectedSort === 2 }" class="menu-item"
							@click.stop="selectSort(2)">
							高价优先
							<view class="selected-icon" v-if="selectedSort === 2">✓
							</view>
						</view>
					</block>
					<block v-if="activeIdx == 1">
						<view class="drop-distance">
							<view class="drop_left">
								<!-- 距离选项：动态绑定class，点击时设置selectPos=1 -->
								<view class="drop-item" :class="{ activeDrop: selectPos === 1 }" @click="selectPos = 1">
									距离
								</view>
								<!-- 行政区选项：动态绑定class，点击时设置selectPos=2 -->
								<!-- 	<view class="drop-item" :class="{ activeDrop: selectPos === 2 }" @click="selectPos = 2">
									行政区
								</view> -->
							</view>
							<view class="drop_right">
								<block v-if="selectPos == 1">
									<view class="distance-options">
										<!-- 遍历距离数组 -->
										<view v-for="(dis, i) in distances" :key="i" class="distance-item"
											:class="{ 'activeDist': selectedDistanceIndex === i }"
											@click="selectedDistanceIndex = i">
											{{ dis }}
										</view>
									</view>
								</block>
								<block v-if="selectPos == 2">
									<view v-for="(cityItem, index) in districts" :key="cityItem.value"
										class="district-item"
										:class="{ 'activeCity': selectedDistrictValue === cityItem.value }"
										@click="handleDistrictSelect(cityItem)">
										<!-- 区县名称 -->
										<view class="district-name">{{ cityItem.text }}</view>

										<!-- 可选：选中时显示图标（如对勾） -->
										<view class="selected-icon" v-if="selectedDistrictValue === cityItem.value">✓
										</view>
									</view>
								</block>

							</view>
						</view>

					</block>
					<block v-if="activeIdx == 2">
						<view class="filter-section">
							<text class="section-title">价格</text>
							<!-- 价格 -->
							<view class="price-slider">
								<view class="price-item bItem" v-for="(item, index) in priceData" :key="index"
									:class="{ 'activePrice': selectedPriceIndex == index }"
									@click="selectPrice(item, index)">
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


					</block>
					<view class="poup-footer" v-if="activeIdx != 0">
						<view class="reset-btn" @click="resetFilters">
							清空
						</view>
						<view class="confirm-btn2" @click="onConfirm">
							确定
						</view>
					</view>
				</view>
				<!-- 筛选栏 -->
				<view class="filter-bar">
					<view class="tabItem" v-for="(item, index) in tabs" :key="index"
						:class="{ 'activeTab': st === index }" @click="changetab(index)">
						{{ item }}
					</view>
				</view>


			</view>
		</view>

		<!-- 酒店列表容器 -->
		<view class="hotel-list-container">
			<view class="hotel-list">
				<!-- 酒店项：key增加index兜底，避免item.hotelCode为空 -->
				<view class="hotel-item" v-for="(item, index) in hotelList" :key="index"
					@click="onDetail(item, item.hotel_id)">
					<!-- 图片调用修复后的getHotelImg方法，避免空值报错 ${imgUrl}/upload/hotel/hotel-default.png`)-->
					<image :src="isAliOssUrl(item.main_image)
						? `${imgUrl}/upload/hotel/hotel-default.png`
						: (item.main_image || `${imgUrl}/upload/hotel/hotel-default.png`)" @error="handleImgError" mode="aspectFill"
						class="hotel-img"></image>
					<view class="hotel-info">
						<view class="hotel-name">{{ item && item.hotel_name ? item.hotel_name : '未知' }}</view>


						<view class="hotel-text">
							<text class="hotel-distance">距您直线{{ item.distance ? item.distance + 'm' : '距离未知' }}</text>
							<text class="middle-dot">·</text>
							<view class="hotel-address">{{ (item && item.address) ? item.address : '地址未知' }}</view>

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

				<!-- 状态提示 -->
				<view class="load-more" v-if="loading">加载中...</view>
				<view class="load-more" v-else-if="!hasMore && hotelList.length > 0 && !loading">没有更多数据了</view>
				<view class="empty-tip" v-else>
					<text class="empty-text">暂无酒店数据</text>
				</view>
			</view>
		</view>
		<!-- 日期选择器弹窗 -->
		<!-- 日期选择器 -->
		<picker mode="date" :start="minDate" :end="maxDate" :value="checkInDate" @change="onCheckInDateChange"
			@cancel="showCheckInPicker = false">
			<view class="picker-trigger" v-if="showCheckInPicker"></view>
		</picker>
		<picker mode="date" :start="checkInDate" :end="maxDate" :value="checkOutDate" @change="onCheckOutDateChange"
			@cancel="showCheckOutPicker = false">
			<view class="picker-trigger" v-if="showCheckOutPicker"></view>
		</picker>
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
						选中：{{ selectedProvince.merger_name }}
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
const app = getApp()
import {
	baseURL
} from '@/common/comUrl.js'
export default {
	data() {
		return {
			selectedDistrictValue: '', // 选中的区县value（用于高亮判断）
			selectedDistrictText: '',
			districts: [], // 当前城市的区县列表（循环渲染的数据源）
			selectedDistanceIndex: 0, // 默认选中第一个
			selectPos: 1,
			range: '',
			priceText: '',
			lowestPrice: '',
			highestPrice: '',
			showSortMenu: false,
			// 选中的星级
			selectedStars: [],
			selectedPriceIndex: null,
			activeIdx: null,
			selectedSort: '', // 当前排序维度
			distances: ['1km', '2km', '4km', '8km'],
			priceData: ['100以下', '100-200', '200-300', '300-400', '400-500', '500-700', '700-900', '900以上'],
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
			tabs2: ['智能排序', '区域位置', '星级价格'],
			start: '',
			end: '',
			imgUrl: baseURL,
			showDatePicker: false, // 日期选择器弹窗显隐
			datePickerValue: [], // 日期选择器绑定值（格式：['2024-09-10', '2024-09-12']）
			currentCity: "选择城市", // 当前选中城市，设置默认值避免显示为空
			st: null,
			tabs: ["距离最近", '低价优先', '高价优先', '好评优先'],
			searchVal: '', // 搜索关键词
			sortKey: '',
			sortOrders: { // 为每个排序维度单独存储排序方向
				distance: 'desc',
				price: 'desc',
				star: 'desc'
			},
			cityCode: '2808',

			// 酒店列表参数
			hotelList: [], // 酒店列表数据
			page: 1, // 当前页码
			pageSize: 10, // 每页条数
			hasMore: true, // 是否还有更多数据
			loading: false, // 是否正在加载

			// 接口参数
			cityCode: '',
			checkInDate: '',
			checkOutDate: '',
			start: '',
			end: '',
			latitude: '',
			longitude: '',
			minDate: "",
			maxDate: "",
			showCheckInPicker: false,
			showCheckOutPicker: false,
			areList: [], // 省市数据列表（从area.json获取）

			// 新增：城市选择弹窗相关状态（仿加油站页面）
			cityPopupVisible: false, // 城市弹窗显示状态
			selectedProvinceIndex: 0, // 当前选中省份索引
			selectedProvince: null, // 当前选中省份数据
			scrollTop: 0, // 记录弹窗打开前的滚动位置
			locationInfo: {},
			// 星级映射表
			starTextMap: {
				'S1': '一星级',
				'S2': '二星级',
				'S3': '三星级',
				'S4': '四星级',
				'S5': '五星级',
				'A1': '准一星级',
				'A2': '准二星级',
				'A3': '准三星级',
				'A4': '准四星级',
				'A5': '准五星级',
				'default': '未评级'
			},
			starClassMap: {
				'S1': 'star-1',
				'S2': 'star-2',
				'S3': 'star-3',
				'S4': 'star-4',
				'S5': 'star-5',
				'A1': 'star-1',
				'A2': 'star-2',
				'A3': 'star-3',
				'A4': 'star-4',
				'A5': 'star-5',
				'default': 'star-default'
			},

		}
	},
	computed: {
		// 星级文本映射（供模板使用）
		getStarTextMap() {
			return this.starTextMap;
		},
		// 星级样式映射（供模板使用）
		getStarClassMap() {
			return this.starClassMap;
		}
	},
	// 页面卸载时清理资源
	onUnload() {
		try {
			// 清除本地存储的酒店参数
			uni.removeStorageSync('hotelParams');
			// 清除搜索节流定时器，避免内存泄漏
			if (this.searchTimer) {
				clearTimeout(this.searchTimer);
			}
		} catch (e) {
			console.error('清除hotelParams存储失败：', e);
		}
	},
	// 页面加载时初始化数据
	onLoad(options) {
		console.log(options, 'options')
		// 接收页面跳转参数，无参数时用默认值
		this.searchVal = options.keyword || '';
		this.latitude = options.latitude || '';
		this.longitude = options.longitude || '';
		// this.cityCode = options.cityCode || '';
		this.currentCity = options.currentCity || ''
		// // 加载酒店列表数据
		// this.loadHotelData();
		// 初始化日期
		if (options.checkInDate && options.checkOutDate) {
			this.checkInDate = options.checkInDate
			this.checkOutDate = options.checkOutDate
			this.start = this.formatToMonthDay(options.checkInDate);
			this.end = this.formatToMonthDay(options.checkOutDate);
		} else {
			const today = this.formatDate(new Date());
			const tomorrow = this.formatDate(this.addDays(new Date(), 1));
			this.minDate = today;
			const nextYear = new Date();
			nextYear.setFullYear(nextYear.getFullYear() + 1);
			this.maxDate = this.formatDate(nextYear);
			this.start = today;
			this.end = tomorrow;
			this.checkInDate = this.formatDate2(new Date());
			this.checkOutDate = this.formatDate2(this.addDays(new Date(), 1));
		}
		this.lowestPrice=options.min_price||''
		this.highestPrice=options.max_price||''
		if(options.hotel_stars){
			this.selectedStars=options.hotel_stars.split(',')
		}
		if (!this.latitude || !this.longitude || !this.currentCity) {
			// 初始化数据（增加：先加载省市数据，再初始化定位）
			this.getAreList().then(() => {
				this.initData();
			});
		} else {
			// 初始化数据（增加：先加载省市数据，再初始化定位）
			this.getAreList().then(() => {
				this.loadHotelData();

			});
		}

	},
	// 页面触底时加载下一页
	onReachBottom() {
		// 仅当未加载中、有更多数据、列表非空时，才加载下一页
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
		handleDistrictSelect(cityItem) {
			// 存储选中的区县value（用于高亮判断）
			this.selectedDistrictValue = cityItem.value;
			// 可选：存储选中的区县名称（供后续业务使用，如提交表单）
			this.selectedDistrictText = cityItem.text;
		},
		// 重置筛选条件
		resetFilters() {
			this.selectedPriceIndex = null;
			this.selectedDistanceIndex = null;
			this.selectedStars = [];
		},
		//筛选确认
		onConfirm() {
			this.showSortMenu = !this.showSortMenu;
			if (this.activeIdx == 1) {
				if (this.selectPos == 1) {
					this.range = this.distances[this.selectedDistanceIndex]
				} else {

				}
			} else if (this.activeIdx == 2) {
				const parts = [];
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

			}
			this.loadHotelData()
		},
		showSort(idx) {
			this.activeIdx = idx
			this.showSortMenu = !this.showSortMenu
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
		selectSort(sort) {
			console.log(sort, 'sort')
			if (sort == 0) {
				this.st = null
			} else if (sort == 4) {
				this.st = 0
			} else if (sort == 1) {
				this.st = 1
			} else if (sort == 3) {
				this.st = 3
			} else if (sort == 2) {
				this.st = 2
			}
			this.hotelList = [];
			this.selectedSort = sort;
			this.showSortMenu = false;
			this.loadHotelData()
		},
		//tab切换
		changetab(st) {
			if (st == 0) {
				this.selectedSort = 4
			} else if (st == 1) {
				this.selectedSort = 1
			} else if (st == 2) {
				this.selectedSort = 2
			} else if (st == 3) {
				this.selectedSort = 3
			}
			this.hotelList = [];
			this.st = st
			this.loadHotelData()

		},
		subCity(str) {
			if (str) {
				return str.replace("市", "");;
			}
		},
		// 根据当前城市获取对应的区
		getDistrictsByCity(areaList, currentCity) {
			// 验证输入参数
			if (!Array.isArray(areaList) || areaList.length === 0) {
				console.error('无效的地区列表数据');
				return [];
			}

			if (typeof currentCity !== 'string' || currentCity.trim() === '') {
				console.error('无效的城市名称');
				return [];
			}

			const cityName = currentCity.trim();

			// 递归查找城市并返回其下属区
			const findDistrictsRecursively = (list) => {
				for (const item of list) {
					// 找到目标城市
					if (item.text === cityName) {
						// 返回格式化后的区列表
						return item.children ? item.children.map(district => ({
							text: district.text,
							value: district.value
						})) : [];
					}

					// 如果有子节点，递归查找
					if (item.children && Array.isArray(item.children) && item.children.length > 0) {
						const result = findDistrictsRecursively(item.children);
						if (result.length > 0) {
							return result;
						}
					}
				}
				// 未找到对应城市
				return [];
			};

			// 执行查找
			const districts = findDistrictsRecursively(areaList);

			// 处理未找到的情况
			if (districts.length === 0) {
				console.warn(`未找到城市"${cityName}"对应的区数据`);
			}

			return districts;
		},

		// 在获取地区数据后调用，根据当前城市获取区
		loadDistrictsByCurrentCity() {
			// 保存当前上下文
			const self = this;

			// 确保地区列表和当前城市都存在
			if (!self.areList || !self.currentCity) {
				console.error('地区列表或当前城市未定义');
				self.districts = [];
				return;
			}

			// 调用获取区的方法
			self.districts = self.getDistrictsByCity(self.areList, self.currentCity);

			// 调试信息
			console.log(`当前城市: ${self.currentCity}`);
			console.log(`获取到的区数量: ${self.districts.length}`);
		},


		// 新增：获取省市数据（完全仿加油站页面，返回Promise）
		getAreList() {
			return new Promise((resolve, reject) => {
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
				// app.get('ApiIndex/getCustom', {}, function(customs) {
				// 	uni.request({
				// 		url: app.globalData.pre_url + '/static/area.json',
				// 		method: 'GET',
				// 		header: {
				// 			'content-type': 'application/json'
				// 		},
				// 		success: function(res2) {
				// 			if (Array.isArray(res2.data) && res2.data.length > 0) {
				// 				console.log(that.currentCity, 'currentCity')
				// 				that.areList = res2.data;

				// 				// 专门处理西安市的情况
				// 				if (that.currentCity) {
				// 					that.loadDistrictsByCurrentCity();
				// 				} else {
				// 					// 初始化默认值
				// 					that.selectedProvinceIndex = 0;
				// 					that.selectedProvince = that.areList[0];
				// 				}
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
		// 打开城市选择器
		openCitySelector() {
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
		async confirmCity(cityItem) {
			console.log('confirmCity - 传入的参数:', cityItem);
			console.log('confirmCity - 当前selectedProvince:', this.selectedProvince);
			let cityName = '';
			
			// 处理不同类型的cityItem参数
			if (typeof cityItem === 'object' && cityItem !== null) {
				// 检查是否为空对象
				const isEmptyObject = Object.keys(cityItem).length === 0;
				if (isEmptyObject) {
					console.warn('confirmCity - 接收到空对象，尝试从selectedProvince获取');
					// 空对象时，直接使用当前选中的省份信息
					if (this.selectedProvince) {
						cityName = this.selectedProvince.merger_name || this.selectedProvince.name || '';
						console.log('confirmCity - 从selectedProvince获取的名称:', cityName);
					}
				} else {
					// 从对象中获取城市/省份名称，兼容多种属性名
					cityName = cityItem.city_name || cityItem.city || cityItem.text || cityItem.areaName || cityItem.short_name || cityItem.merger_name || cityItem.name || '';
					console.log('confirmCity - 从对象中提取的名称:', cityName);
				}
			} else if (typeof cityItem === 'string') {
				// 字符串类型的城市/省份名称
				cityName = cityItem;
				console.log('confirmCity - 字符串类型的名称:', cityName);
			}
			
			// 最终兜底：如果还是没有获取到城市名称，尝试从selectedProvince获取
			if (!cityName && this.selectedProvince) {
				cityName = this.selectedProvince.merger_name || this.selectedProvince.name || '';
				console.log('confirmCity - 最终兜底获取的名称:', cityName);
			}
			
			if (!cityName) {
				console.error('confirmCity - 无法获取有效城市名称');
				return;
			}
			
			// 更新当前城市
			this.currentCity = cityName;
			// 强制更新UI
			this.$forceUpdate();
			// 将选择的城市缓存起来
			uni.setStorageSync('selectedHotelCity', cityName);
			uni.setStorageSync('city', cityName);
			this.districts = [];
			this.loadDistrictsByCurrentCity();
			// 关闭弹窗
			this.cityPopupVisible = false;
			// 恢复之前的滚动位置
			if (this.scrollTop !== undefined) {
				uni.pageScrollTo({
					scrollTop: this.scrollTop,
					duration: 0
				});
			}
			// 清空经纬度信息，确保城市选择与地理位置解耦
			this.latitude = '';
			this.longitude = '';
			console.log('confirmCity - 清空经纬度');
			// 确保正确获取城市编码
			try {
				// 直接传递cityName给getCityData，确保参数正确
				await this.getCityData(cityName);
				console.log('confirmCity - 成功获取城市编码:', this.cityCode);
			} catch (err) {
				console.error('confirmCity - 获取城市编码失败:', err);
				// 不设置默认值，保持原状态
			}
			// 重新加载酒店数据
			this.resetPageAndLoad();
		},

		// 获取酒店图片：核心修复！处理item.images为null/undefined的情况
		getHotelImg(item) {
			// 1. 若item不存在，返回默认图
			if (!item) {
				return this.imgUrl + '/upload/tiao-hotel/defualt-hotel.png';
			}
			// 2. 若images不是数组或为空，返回默认图
			if (!Array.isArray(item.images) || item.images.length === 0) {
				return this.imgUrl + '/upload/tiao-hotel/defualt-hotel.png';
			}
			// 3. 若第一张图的url为空，返回默认图；否则返回真实url
			return item.images[0].url || this.imgUrl + '/upload/tiao-hotel/defualt-hotel.png';
		},
		formatToMonthDay(dateStr) {
			if (!dateStr) return '';
			const parts = dateStr.split('-');
			// 确保格式正确（至少3部分），否则返回原字符串
			return parts.length >= 3 ? `${parts[1]}-${parts[2]}` : dateStr;
		},

		// 日期格式化
		formatDate(date) {
			const year = date.getFullYear();
			const month = String(date.getMonth() + 1).padStart(2, "0");
			const day = String(date.getDate()).padStart(2, "0");
			return `${month}-${day}`;
		},
		// 日期格式化
		formatDate2(date) {
			const year = date.getFullYear();
			const month = String(date.getMonth() + 1).padStart(2, "0");
			const day = String(date.getDate()).padStart(2, "0");
			return `${year}-${month}-${day}`;
		},
		// 入住日期变更
		onCheckInDateChange(e) {
			this.checkInDate = e.detail.value;
			const parts = e.detail.value.split('-'); // 分割为 ["2025", "10", "14"]
			if (parts.length === 3) {
				this.start = `${parts[1]}-${parts[2]}`
			}
			this.showCheckInPicker = false;
			if (new Date(this.checkOutDate) <= new Date(this.checkInDate)) {
				this.checkOutDate = this.formatDate2(this.addDays(new Date(this.checkInDate), 1));
				const parts = this.checkOutDate.split('-'); // 分割为 ["2025", "10", "14"]
				if (parts.length === 3) {
					this.end = `${parts[1]}-${parts[2]}`

				}
			}
			this.resetPageAndLoad();
		},

		// 离店日期变更
		onCheckOutDateChange(e) {
			this.checkOutDate = e.detail.value;
			const parts = e.detail.value.split('-'); // 分割为 ["2025", "10", "14"]
			if (parts.length === 3) {
				this.end = `${parts[1]}-${parts[2]}`

			}
			this.showCheckOutPicker = false;
			this.resetPageAndLoad();
		},
		// 重置分页并加载
		resetPageAndLoad(selectCity) {
			this.page = 1;
			this.hotelList = [];
			this.hasMore = true;
			this.loadHotelData(selectCity);
		},

		// 初始化数据流程
		async initData() {
			try {
				// 1. 获取定位信息（已包含降级策略）
				let city = '';
				try {
					city = await this.getLocation();
					// 确保currentCity有值
					if (!this.currentCity && city) {
						this.currentCity = city;
					}
				} catch (locationErr) {
					console.error('获取定位信息失败:', locationErr);
					// 定位失败时，尝试从存储中获取城市，或使用默认城市
					city = uni.getStorageSync('province') || uni.getStorageSync('city') || '当前城市';
					this.currentCity = city;
				}

				// 2. 获取城市编码，添加错误处理
			try {
				// 确保有一个有效的城市值传递给getCityData
				const cityToUse = this.currentCity || city;
				console.log('传递给getCityData的城市:', cityToUse);
				await this.getCityData(cityToUse);
			} catch (cityErr) {
				console.log('获取城市编码失败:', cityErr);
				// 不设置默认值，保持原状态
			}

				// 3. 加载酒店数据
				await this.loadHotelData();
			} catch (err) {
				console.error('初始化数据失败:', err);
				// 最后兜底：如果酒店列表为空，则使用现有参数加载数据
				if (!this.hotelList || this.hotelList.length === 0) {
					this.loadHotelData();
				}
			}
		},
		// 日期加天数
		addDays(date, days) {
			const newDate = new Date(date);
			newDate.setDate(newDate.getDate() + days);
			return newDate;
		},
		// 使用缓存的城市信息
		useCachedCity(resolve) {
			const that = this;
			console.log('useCachedCity - 尝试从缓存获取城市信息');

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

			// 使用直接设置方式，不使用清空再设置的方式
			if (cityToUse) {
				console.log('使用缓存城市前的currentCity:', that.currentCity);
				// 直接设置currentCity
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

		getLocation() {
			return new Promise((resolve) => {
				const that = this;

				// 1. 设置一个默认城市，确保用户立即能看到有城市显示
				const defaultCity = '选择城市';
				if (!that.currentCity) {
					that.currentCity = defaultCity;
					console.log('getLocation - 设置默认城市:', defaultCity);
					// 立即强制更新UI
					that.$forceUpdate();
					console.log('强制更新后默认城市:', that.currentCity);
				}

				// 2. 尝试获取设备位置
				uni.getLocation({
					type: 'gcj02',
					success: function (res) {
						console.log('getLocation - 定位成功:', res);
						const latitude = res.latitude;
						const longitude = res.longitude;

						// 3. 调用地址转换API
						uni.request({
							url: 'https://apis.map.qq.com/ws/geocoder/v1/?location=' + latitude + ',' + longitude + '&key=' + that.mapKey,
							header: {
								'content-type': 'application/json'
							},
							success: function (e) {
								console.log('getLocation - 地址转换成功:', e);
								if (e.data && e.data.status === 0 && e.data.result && e.data.result.address_component) {
									const addressComp = e.data.result.address_component;
									const city = addressComp.city || addressComp.province;

									// 保存城市信息
									that.currentCity = city;
									uni.setStorageSync('city', city);
									uni.setStorageSync('province', addressComp.province || '');

									// 保存位置信息
									const locationInfo = {
										city: city,
										province: addressComp.province,
										district: addressComp.district,
										address: e.data.result.address
									};
									uni.setStorageSync('hotelLocationInfo', locationInfo);

									console.log('getLocation - 成功获取城市:', city);
									resolve(city);
								} else {
									// 如果获取到的城市信息无效，使用缓存的城市
									that.useCachedCity(resolve);
								}
							},
							fail: function (err) {
								console.error('getLocation - 地址转换失败:', err);
								that.useCachedCity(resolve);
							}
						});
					},
					fail: function (err) {
						console.error('getLocation - 定位失败:', err);
						that.useCachedCity(resolve);
					}
				});
			});
		},
		// 使用默认位置（降级策略）
		useDefaultLocation() {
			// 先尝试从存储获取城市信息
			const savedLocation = uni.getStorageSync('province');
			if (savedLocation) {
				this.currentCity = savedLocation;
				console.log('使用存储的城市信息：', savedLocation);
			} else {
				// 如果没有存储的信息，使用默认城市北京
				this.currentCity = '';
				console.log('使用默认城市：北京');
			}
		},
		// 城市选择
		openCitySelector() {
			this.cityPopupVisible = true;
			// 记录当前滚动位置，关闭弹窗后恢复
			this.scrollTop = uni.pageScrollGetScrollTop ? uni.pageScrollGetScrollTop() : 0;
			// 弹窗打开时滚动到顶部，避免遮挡
			uni.pageScrollTo({
				scrollTop: 0,
				duration: 0
			});
		},

		// 获取城市列表（返回Promise）
		getCityData(city) {
			console.log('getCityData - 传入的城市:', city);
			let cityName = '';
			
			// 处理不同类型的city参数（字符串或对象）
			if (typeof city === 'object' && city !== null) {
				// 从对象中获取城市名称，兼容多种属性名
				cityName = city.city_name || city.city || city.text || city.areaName || '';
				console.log('getCityData - 从对象中提取的城市名称:', cityName);
			} else if (typeof city === 'string') {
				// 字符串类型的城市名称
				cityName = city;
			}
			
			// 检查cityName是否为有效城市名称，排除默认值
			const invalidCityNames = ['当前城市', '选择城市', '未开启位置权限', '选择'];
			// 只有确定是无效城市名称时才传空，否则传实际城市名称
			const validCityName = cityName && !invalidCityNames.includes(cityName) ? cityName : '';
			console.log('getCityData - 实际发送的城市名称:', validCityName);

			return new Promise((resolve, reject) => {
				const that = this;
				app.post('/api/hotel/getCityTree', {
					city_name: validCityName
				}, function (e) {
					if (e.code == 200 && e.data) {
						const cityKeys = Object.keys(e.data);
						const targetCityKey = cityKeys[0];
						// 兼容两种命名方式：cityCode和city_code
						that.cityCode = e.data[targetCityKey].city_code || e.data[targetCityKey].cityCode;
						resolve(that.cityCode);
					} else {
						// 接口返回数据异常时，使用空值resolve，避免流程中断
						resolve('');
					}
				}, (err) => {
					// 网络错误时也使用空值resolve，确保后续流程能继续
					console.error('getCityTree接口请求失败:', err);
					resolve('');
				});
			});
		},



		// 获取酒店图片：核心修复！处理item.images为null/undefined的情况
		getHotelImg(item) {
			// 1. 若item不存在，返回默认图
			if (!item) {
				return '/static/images/default-hotel.png';
			}
			// 2. 若images不是数组或为空，返回默认图
			if (!Array.isArray(item.images) || item.images.length === 0) {
				return '/static/images/default-hotel.png';
			}
			// 3. 若第一张图的url为空，返回默认图；否则返回真实url
			return item.images[0].url || '/static/images/default-hotel.png';
		},

		// 加载酒店数据：增加接口数据校验，避免异常数据导致报错
		loadHotelData(selectCity) {
			// 避免重复加载
			if (this.loading) return;
			this.loading = true;


			// 解析本地存储的参数，避免JSON.parse失败
			let params = {};
			try {
				const storedParams = uni.getStorageSync('hotelParams');
				params = storedParams ? JSON.parse(storedParams) : {};
			} catch (err) {
				console.error('解析hotelParams失败，使用默认参数：', err);
				params = {
					condition: {}
				}; // 兜底空对象
			}
			// 使用实际的cityCode值，不添加默认值
			const requestCityCode = this.cityCode;
			console.log('loadHotelData - 请求参数:', {
				cityCode: requestCityCode,
				city_name: this.currentCity,
				latitude: this.latitude,
				longitude: this.longitude
			});
			let checkInDate = this.checkInDate
			let checkOutDate = this.checkOutDate
			// 调用接口获取酒店列表
			// 将数组转为逗号分隔的字符串
			const starsStr = this.selectedStars.join(',');
			app.post('/api/hotel/searchHotelList', {
				...params,
				page_index: this.page,
				page_size: this.pageSize,
				city_name: this.currentCity,
				cityCode: requestCityCode,
				check_in_date: checkInDate,
				check_out_date: checkOutDate,
				query_text: this.searchVal,
				latitude: this.latitude,
				longitude: this.longitude,
				sort: this.selectedSort, //智能排序
				range: this.range = this.range.replace(/km/i, ''),
				hotel_stars: starsStr,
				min_price: this.lowestPrice,
				max_price: this.highestPrice

			}, (res) => {
				this.loading = false;
				// 校验接口返回格式，确保hotelList是数组
				if (res.code == 200 && res.data && res.data.hotel_list) {
					const list = res.data.hotel_list.filter(item => {
						// 条件：starting_price存在 + 不为空字符串 + 转为数字后大于0
						const starting_price = Number(item.starting_price);
						return item.starting_price !== undefined && item.starting_price !== null &&
							item.starting_price !==
							'' && starting_price > 0;
					});;
					if (list.length > 0) {
						if (this.page === 1) {
							this.hotelList = list;
						} else {
							this.hotelList = this.hotelList.concat(list);
						}
						this.hasMore = list.length === this.pageSize;
					} else {
						if (this.page === 1) {
							this.hotelList = [];
						}
						this.hasMore = false;
					}
				} else {
					this.hasMore = false;
				}
			}, (err) => {
				// 接口请求失败处理
				this.loading = false;
				this.hasMore = false;
				uni.showToast({
					title: '网络异常，请重试',
					icon: 'none',
					duration: 1500
				});
				console.error('加载酒店数据失败：', err);
			});
		},

		// 搜索输入节流：避免输入时频繁请求接口
		handleSearchInput(e) {
			this.searchVal = e.detail.value;
			// 清除之前的定时器
			if (this.searchTimer) clearTimeout(this.searchTimer);
			// 300ms后再请求，减少接口调用次数
			this.searchTimer = setTimeout(() => {
				this.resetPageAndLoad();
			}, 300);
		},

		// 跳转到酒店详情页：增加参数校验
		onDetail(item, id) {
			// 避免酒店编码为空时跳转
			if (!id) {
				uni.showToast({
					title: '酒店编码异常',
					icon: 'none',
					duration: 1500
				});
				return;
			}
			uni.navigateTo({
				url: `/shopEx/hotel/detail/detail?hotelId=${id}&distance=${item.distance}&checkInDate=${this.checkInDate}&checkOutDate=${this.checkOutDate}`
			});
		}
	}
}
</script>

<style scoped lang="scss">
/* 页面根容器：全屏flex布局，背景色统一 */
.hotel-search-page {
	background-color: #f5f5f5;
	min-height: 100vh;
	width: 100%;
	display: flex;
	//  overflow: auto;
	flex-direction: column;
	box-sizing: border-box;
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

.city-mask {
	position: fixed;
	left: 0;
	top: 0;
	z-index: 999;
	width: 100%;
	height: 100%;
	background-color: rgba(0, 0, 0, 0.85);
}

.filter-mask {
	position: fixed;
	left: 0;
	top: 20%;
	z-index: 999;
	width: 100%;
	height: 100%;
	background-color: rgba(0, 0, 0, 0.85);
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

.header {
	width: 100%;
	background: #fff;
	position: fixed;
	// height: 220rpx;
	z-index: 999;

	/* 搜索栏样式 */
	.search-bar {
		margin-bottom: 1.5%;


		.search-container {
			display: flex;
			align-items: center;
			width: 100%;
			padding: 10rpx 15rpx;
			box-sizing: border-box;
			border-radius: 8rpx;
			/* 防止容器被内容撑开 */
			min-width: 0;

			/* 城市选择器样式 */
			.city-selector {
				display: flex;
				align-items: center;
				padding: 0 10rpx;
				white-space: nowrap;
				/* 防止文字换行 */
				/* 固定基础宽度，小屏幕会自动压缩 */
				width: 20%;
				min-width: 100rpx;

				.city-text {
					font-size: 26rpx;
					margin-right: 5rpx;
					overflow: hidden;
					text-overflow: ellipsis;
				}

			}

			/* 日期选择区域 */
			.date-wrap {
				display: flex;
				align-items: center;
				flex-direction: column;
				padding: 0 10rpx;
				/* 分配适当比例的空间 */
				width: 15%;
				min-width: 22px;

				.date-item {
					display: flex;
					flex-direction: row;
					align-items: center;
					padding: 0 5rpx;

					.date-label {
						font-size: 20rpx;
						color: #666;
					}

					.date-value {
						font-size: 24rpx;
						white-space: nowrap;
					}
				}


			}

			/* 分隔线 */
			.separator {
				color: #ccc;
				font-size: 28rpx;
				margin: 0 5rpx;
			}

			/* 搜索输入区域 - 占剩余空间 */
			.search-input-wrapper {
				flex: 1;
				/* 占剩余所有空间 */
				min-width: 0;
				/* 关键：允许flex项缩小到内容尺寸以下 */
				padding: 0 10rpx;
			}

			.search-input {
				width: 100%;
				font-size: 26rpx;
				/* 确保输入框不会溢出 */
				overflow: hidden;
			}
		}
	}

	/* 针对不同屏幕尺寸的适配 */
	@media screen and (max-width: 320px) {

		.city-text,
		.date-value,
		.search-input {
			font-size: 22rpx;
		}

		.date-label {
			font-size: 18rpx;
		}
	}

	@media screen and (min-width: 480px) {
		.city-selector {
			width: 15%;
		}

		.date-wrap {
			width: 30%;
		}
	}

	.filter-bar2 {
		display: flex;
		justify-content: space-around;
		margin-bottom: 1.5%;
		margin-top: 1.5%;
		align-items: center;
		flex-wrap: nowrap;
		overflow-x: hidden;
		-webkit-overflow-scrolling: touch;

		.filter-item {
			color: #212121;
			font-size: 28rpx;

		}
	}

	.dropdown-menu {
		width: 100%;
		position: absolute;
		background-color: #fff;
		z-index: 999;
		font-size: 30rpx;
		padding: 10rpx 20rpx;
		max-height: 750rpx;

		.activeDrop1 {
			color: #E61C2C;
		}

		.drop-distance {
			display: flex;
			height: 610rpx;

			.drop_left {
				width: 40%;
				line-height: 3.5;
				padding: 10rpx;
				color: #999999;
				font-weight: bold;

				.activeDrop {
					color: #E61C2C;
				}
			}

			.drop_right {
				width: 60%;
				overflow: auto;

				.distance-options {
					line-height: 3.5;

					.activeDist {
						color: #E61C2C;
					}

				}

				.district-item {
					line-height: 3.5;
					display: flex;

				}

				.activeCity {
					color: #E61C2C;
				}

				.selected-icon {
					color: #E61C2C;
				}

			}
		}

		.poup-footer {
			display: flex;
			justify-content: space-between;
			font-size: 28rpx;

			.confirm-btn2 {
				width: 422rpx;
				height: 90rpx;
				line-height: 90rpx;
				align-items: center;
				text-align: center;
				border-radius: 16rpx;
				color: #fff;
				opacity: 1;
				background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
			}

			.reset-btn {
				width: 238rpx;
				height: 90rpx;
				align-items: center;
				text-align: center;
				line-height: 90rpx;
				border-radius: 16rpx;
				opacity: 1;
				background: #f5f5f5;
			}
		}
	}

	.menu-item {
		padding: 10px 20px;
		display: flex;
	}


	/* 筛选栏样式 */
	.filter-bar {
		display: flex;
		justify-content: space-around;
		// gap: 1.2%;
		margin-bottom: 1.5%;
		margin-top: 1.5%;
		align-items: center;
		flex-wrap: nowrap;
		overflow-x: hidden;
		-webkit-overflow-scrolling: touch;
		padding-bottom: 0.5%;

		.tabItem {
			width: 76px;
			height: 23px;
			margin-top: 1.5%;
			text-align: center;
			line-height: 23px;
			border-radius: 4px;
			opacity: 1;
			background: #f7f7f7;
			color: #212121;
			font-size: 13px;
		}

		.activeTab {
			color: #E61C2C;
			opacity: 1;
			border: 1px solid #e81e2e;
			background: #fff2f2;
		}
	}

}

/* 筛选区域通用样式 */
.filter-section {
	margin: 40rpx 0;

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

/* 酒店列表容器：可滚动 */
.hotel-list-container {
	background-color: #f5f5f5;
	flex: 1;
	padding: 3% 3% 0;
	top: 17%;
	height: 100%;
	width: 100%;
	position: absolute;
}

/* 酒店列表样式 */
.hotel-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.hotel-item {
	display: flex;
	padding: 0 15rpx 0 0;
	border-radius: 16rpx;

	background-color: #fff;
	box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
	transition: transform 0.2s;
}

/* 酒店图片样式 */
.hotel-img {
	width: 100px;
	height: 234rpx;
	border-top-left-radius: 16rpx;
	border-bottom-left-radius: 16rpx;
	flex-shrink: 0;
	object-fit: cover;
	background-color: #f5f5f5;
	/* 图片加载前占位 */
}

/* 酒店信息样式 */
.hotel-info {
	padding: 0 20rpx;
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: center;
}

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

.hotel-rating {
	display: flex;
	align-items: center;
	gap: 10rpx;
	margin-top: 8rpx;

}

.rating-tag {
	font-size: 22rpx;
	color: #666666;
	background: #f7f7f7;
	padding: 2rpx 10rpx;
	border-radius: 10rpx;
}

.hotel-bottom {
	display: flex;
	align-items: baseline;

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
	color: #E61C2C;
	margin-left: 4rpx;
}

.hotel-star {
	font-size: 24rpx;
	padding: 2px 8px;
	border-radius: 4px;
	color: #fff;
}

/* 星级颜色区分 */
/* .star-5 {
		background-color: #ff5722;
	}

	.star-4 {
		background-color: #ff9800;
	}

	.star-3 {
		background-color: #ffc107;
	}

	.star-2 {
		background-color: #8bc34a;
	}

	.star-1 {
		background-color: #4caf50;
	}

	.star-default {
		background-color: #ccc;
	} */

.hotel-score {
	font-size: 24rpx;
}

.score-text {
	color: #ff7d00;
	font-weight: 500;
}

.hotel-distance {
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

.distance-text {
	color: #666;
}

.hotel-bottom {
	display: flex;
	justify-content: space-between;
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

/* 加载/空状态样式 */
.load-more,
.empty-tip {
	text-align: center;
	padding: 40px 0;
	font-size: 14px;
	color: #999;
}

.empty-tip {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.empty-tip .empty-img {
	width: 120px;
	height: 120px;
	margin-bottom: 16px;
}

.search-container {
	padding: 10px;
	background: #fff;
	display: flex;
}

.search-input {
	--input-padding-left: 140px;
	--input-height: 44px;
	border-radius: 22px;
	background: #f5f5f5;
}

.left-content {
	display: flex;
	align-items: center;
	position: absolute;
	left: 15px;
	top: 50%;
	transform: translateY(-50%);
}

.city-selector,
.date-selector {
	display: flex;
	align-items: center;
	padding: 0 5px;
}

.city-text,
.date-text {
	font-size: 12px;
	margin-right: 4px;
	color: #333;
}

.divider {
	color: #ddd;
	margin: 0 5px;
}

/* 日期选择器弹窗样式 */
.date-picker-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
}

.date-picker-popup {
	background-color: #fff;
	border-top-left-radius: 16px;
	border-top-right-radius: 16px;
	width: 100%;
}

.picker-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 12px 16px;
	border-bottom: 1px solid #eee;
}

.cancel-btn,
.confirm-btn {
	font-size: 16px;
	padding: 8px 16px;
}

.cancel-btn {
	color: #666;
}

.confirm-btn {
	color: #007aff;
}

.title {
	font-size: 18px;
	font-weight: 500;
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
	z-index: 9999;
	overflow: hidden;
	touch-action: auto;
}

/* 弹窗头部 */
.popup-header {
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 15px;
	border-bottom: 1px solid #eee;
	position: relative;
}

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

/* 弹窗内容（省市二级布局） */
.popup-content {
	display: flex;
	height: calc(100% - 51px);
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

.date-wrap {
	width: 15%;
	font-size: 11px;
	color: #999999;
	padding-right: 1%;

	.date-label {
		padding-left: 1%;
	}
}

.separator {
	color: #999999;
}

/* 日期选择器触发层 */
.picker-trigger {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	opacity: 0;
	z-index: 999;
}

.arrow {
	color: #CCCCCC;
	font-size: 24rpx;
	margin-left: 10rpx;
}

.middle-dot {
	margin: 0 8rpx;
	/* 调整点与两边文本的间距 */
	color: #999;
	/* 可以设置点的颜色 */
	vertical-align: middle;
	/* 确保垂直居中 */
}

.price-original {
	font-size: 22rpx;
	color: #999;
	margin-right: 16rpx;
	text-decoration: line-through;
}
</style>