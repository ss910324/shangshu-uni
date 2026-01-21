<template>
	<view class="hotel-detail-page">
		<!-- 加载中提示 -->
		<view class="loading-tip" v-if="loading">
			<uni-icons type="spinner-cycle" size="20" color="#999" class="spinner"></uni-icons>
			<text>加载中...</text>
		</view>
		<block v-else>
			<view class="leftIcon">
				<Back @click="goBack" style="color: #FFF;" />
			</view>

			<!-- 酒店banner轮播 -->
			<swiper class="hotel-banner" :indicator-dots="false" :autoplay="true" :interval="3000" :duration="500"
				@change="handleSwiperChange">
				<swiper-item v-for="(img, idx) in hotelImages" :key="idx">
					<image class="banner-img" :src="img" mode="widthFix"></image>
				</swiper-item>
			</swiper>
			<!-- 显示当前页码/总页数 -->
			<view class="image-count" v-if="hotelImages.length">
				{{ currentIndex + 1 }} / {{ hotelImages.length }}
			</view>
			<!-- 酒店基础信息 -->
			<view class="hotel-info">
				<view class="hotel-name">{{ hotelInfo.hotel_name || '未知酒店' }}</view>
				<view class="hotel-meta">
					<view class="hotel-left">
						<view class="hotel-score" v-if="hotelInfo.avg_score">
							{{ hotelInfo.avg_score }}分
						</view>
						<view class="hotel-starname">
							{{ hotelInfo.hotel_star_name }}
						</view>
						<view class="hotel-star">
							{{ hotelInfo.hotel_star ? hotelInfo.hotel_star + '星' :'' }}
						</view>

					</view>

					<view class="hotel-detail" @click.stop="goDetail(hotelInfo)">
						设施详情
						<uni-icons type="right" color="#E61C2C"></uni-icons>
					</view>
				</view>
				<view class="hotel-address">
					<view class="hotel-distance-info">
						<view class="location" @tap.stop="onLocation">{{ hotelInfo.address || '' }}</view>
						<view style="display: flex;justify-content: space-between;    align-items: center;">
							<view class="hotel-distance"><uni-icons type="location" size="22"
									@tap.stop="onLocation"></uni-icons>距您直线{{distance ? distance + 'm' :'未知' }}</view>

							<view class="hotel-tel" @tap.stop="callphone" :data-phone="hotelInfo.phone"><uni-icons
									type="phone-filled" color="#999"></uni-icons>
								电话:{{ hotelInfo.phone || '暂无联系方式' }}</view>

						</view>

					</view>
				</view>
			</view>
			<view class="secord_box">
				<!-- 日期选择栏（参考搜索页样式，使用picker组件触发） -->
				<view class="date-bar">
					<!-- 入住日期选择 -->
					<view class="date-item" @click.stop="showCheckInPicker = true"
						:class="{ active: isDateFocus === 'checkIn' }">
						<text class="date-value">{{ checkInDate }}</text>
					</view>
					<!-- 入住晚数 -->
					<view class="date-split">共{{ stayDays }}晚</view>
					<!-- 离店日期选择 -->
					<view class="date-item" @click.stop="showCheckOutPicker = true"
						:class="{ active: isDateFocus === 'checkOut' }">
						<text class="date-value">{{ checkOutDate }}</text>
					</view>
				</view>

				<!-- 入住日期选择器（参考搜索页picker实现） -->
				<picker mode="date" :start="minDate" :end="maxDate" :value="checkInDate" @change="onCheckInDateChange">
					<view class="picker-trigger" v-if="showCheckInPicker"></view>
				</picker>

				<!-- 离店日期选择器（参考搜索页picker实现，起始日期为入住日期） -->
				<picker mode="date" :start="checkInDate" :end="maxDate" :value="checkOutDate"
					@change="onCheckOutDateChange">
					<view class="picker-trigger" v-if="showCheckOutPicker"></view>
				</picker>
			</view>

			<!-- 房间列表 -->
			<view class="room-list">
				<view class="load-more" v-if="roomLoading">
					<uni-icons type="spinner" size="28rpx" color="#409eff" animation="spin"></uni-icons>
					加载中...
				</view>

				<!-- 分组后的房型列表 -->
				<view class="room-group-item" v-for="(group, idx) in rawRoomList" :key="group.room_id">
					<!-- 主信息（含房型轮播图） -->
					<view class="room-group-header" @click="toggleGroupDetail(group.room_id)">
						<!-- 房型轮播图 -->
						<view v-if="group.pictures && group.pictures.length === 0" class="room-img-swiper">
							<image class="room-img default-img" :src="`${imgUrl}/upload/hotel/hotel-default.png`"
								mode="aspectFill"></image>
						</view>
						<view class="room-img-swiper" v-else>
							<image class="room-img"
								:src="group.pictures[0] ? group.pictures[0].path : `${imgUrl}/upload/hotel/hotel-default.png`"
								mode="aspectFill"
								@error="e => e.target.src = `${imgUrl}/upload/hotel/hotel-default.png`"></image>
						</view>
						<!-- 房型信息 -->
						<view class="room-group-info">
							<view class="room-group-title">
								<view class="">
									{{ group.room_name }}
								</view>
								<view class="arrow">
									<image
										:src="group.showDetail ? imgUrl + '/upload/tiao/up.png' : imgUrl + '/upload/tiao/down.png'"
										mode="" class="arrow-img" alt="箭头图标"></image>
								</view>
							</view>
							<view class="price_box">
								<view class="room-group-desc">
									<text class="desc-item" v-if="group.useable_area">{{ group.useable_area }}</text>
									<text class="desc-item" v-if="group.bed_type">|</text>
									<text class="desc-item"
										v-if="group.bed_type">{{ group.bed_type ? group.bed_type : '未知' }}</text>
								</view>
								<view class="room-group-price">
									<text class="price-pre">¥</text>
									<text class="price-num">{{ group.average_price }}起</text>
								</view>
							</view>
						</view>

					</view>

					<!-- 展开区：该房型下的所有规格 -->
					<view class="room-specs-container" v-show="group.showDetail">
						<view class="spec-item" v-for="(spec, sIdx) in group.rate_plans" :key="spec.rate_plan_id">
							<view class="spec-info">
								<view class="spec-title">
									{{ spec.rate_plan_name }}
									<text class="spec-tag">
										{{ spec.cancel_rule && spec.cancel_rule.name }}
									</text>
								</view>
								<view class="spec-desc">
									<text class="breakfast-tag" :style="{ color: spec.breakfast ? '#E61C2C' : '#666' }">
										{{ spec.breakfast ? '含早餐' : '不含早餐' }}
									</text>
									<text class="divider" v-if="spec.cancel_rule.desc && spec.breakfast">|</text>
									<text class="spec-rules">
										{{ spec.cancel_rule.desc ? spec.cancel_rule.desc : '无退订规则' }}
									</text>
								</view>
								<view class="spec-price">
									<text class="price-original" v-if="spec.original_per_day">
										¥{{ spec.original_per_day }}
									</text>
									<text class="price-pre">¥</text>
									<text class="price-num">{{ spec.average_price }}</text>
									<text class="price-unit">元/晚</text>

								</view>
							</view>
							<view class="book-btn" @click="goToBook(group, spec, sIdx)">
								<view class="top-btn1">
									预定
								</view>
								<view class="top-btn2">
									在线付
								</view>
							</view>
						</view>
					</view>
				</view>

				<!-- 空状态 -->
				<view class="empty-tip">
				</view>
			</view>

		</block>

	</view>
</template>

<script>
	import {
		nav
	} from '../../common/utils';
	import {
		baseURL
	} from '@/common/comUrl.js'
	import Back from '../../components/Back.vue'
	const app = getApp()
	export default {
		components: {
			Back
		},
		data() {
			return {
				// 假设已有这些数据
				group: {},
				roomLoading: false,
				currentIndex: 0, // 当前显示的图片索引
				defaultRoomImgs: [],
				imgUrl: baseURL,
				currentTab: 'big', // 默认显示大床房
				// 日期选择相关（参考搜索页，新增picker控制变量）
				checkInDate: '2025-08-26',
				checkOutDate: '2025-08-27',
				stayDays: 1,
				minDate: '', // 最小可选日期（今日）
				maxDate: '', // 最大可选日期（今日+1年）
				showCheckInPicker: false, // 入住日期选择器显示控制
				showCheckOutPicker: false, // 离店日期选择器显示控制
				isDateFocus: '', // 日期选择焦点状态（交互反馈）

				loading: false,
				hotelInfo: {},
				rawRoomList: [], // 原始接口房型列表
				roomGroups: [], // 分组后的房型列表
				hotelCode: '',
				// defaultRoomImgs: ['/static/default-room.png', '/static/default-room2.png'], // 默认房型图片
				debugMode: false, // 调试模式开关
				starBgMap: {
					'1': '#4caf50',
					'2': '#8bc34a',
					'3': '#ffc107',
					'4': '#ff9800',
					'5': '#ff5722',
					default: '#ccc'
				},
				distance: ''
			}
		},
		computed: {
			// 获取图片列表（优先使用group.images，没有则用默认图）
			roomImages() {
				return this.group.images && this.group.images.length ?
					this.group.images :
					this.defaultRoomImgs;
			},
			// 第一张图片
			firstRoomImg() {
				return this.roomImages[0] || '';
			},
			// 是否有更多图片
			hasMoreImages() {
				return this.roomImages.length > 1;
			},
			// 剩余图片数量
			remainingImagesCount() {
				return this.roomImages.length - 1;
			},
			// 酒店banner图
			hotelImages() {
				if (this.hotelInfo.pictures && this.hotelInfo.pictures.length) {
					return this.hotelInfo.pictures.map(img => img.path);
				}
			},
			// 酒店标签
			hotelTags() {
				return this.hotelInfo.businessarea ?
					this.hotelInfo.businessarea.split(',').slice(0, 2) : ['暂无标签'];
			},
			// // 筛选后的分组列表
			// filteredRoomGroups() {
			// 	switch (this.currentTab) {
			// 		case 'big':
			// 			return this.roomGroups.filter(group => group.bedType.includes('大床'));
			// 		case 'double':
			// 			return this.roomGroups.filter(group => group.bedType.includes('双床'));
			// 		case 'multi':
			// 			return this.roomGroups.filter(group => group.bedType.includes('多床'));
			// 		case 'breakfast':
			// 			return this.roomGroups.filter(group => group.hasBreakfast);
			// 		default:
			// 			return this.roomGroups;
			// 	}
			// }
		},
		onLoad(options) {
			this.hotelId = options.hotelId || '';
			// 初始化日期（参考搜索页逻辑，设置最小/最大日期）
			const today = this.formatDate(new Date());
			const tomorrow = this.formatDate(this.addDays(new Date(), 1));
			const nextYear = this.formatDate(this.addDays(new Date(), 365)); // 最大可选1年后
			this.minDate = today;
			this.maxDate = nextYear;
			// 接收路由参数中的日期，无则用默认值
			this.checkInDate = options.checkInDate || today;
			this.checkOutDate = options.checkOutDate || tomorrow;
			this.distance = options.distance || ''
			this.latitude = options.latitude || '';
			this.longitude = options.longitude || '';
			console.log(this.latitude,this.longitude,'111113242341111')
			
			this.calculateStayDays();
			this.getHotelDetail();
			this.getRooms()

		},
		methods: {
			callphone(e) {
				console.log(e, 'e')
				var phone = e.currentTarget.dataset.phone;
				uni.makePhoneCall({
					phoneNumber: phone,
					fail: function() {}
				});
			},
			getSwiperImgs(pictures) {

				const defaultImgUrl = `${this.imgUrl}/upload/hotel/hotel-default.png`;

				// 第一步：判断group.pictures是否存在且有效
				if (pictures.length > 0) {
					// 遍历group.pictures，有效path用path，无效path用默认图
					return pictures.map(img => {
						return img.path ? img.path : defaultImgUrl;
					});
				}

				// 第二步：否则（group不存在/ pictures为空），返回defaultRoomImgs（仅含默认图地址）
				// 可调整数组长度控制默认图轮播数量（如[defaultImgUrl, defaultImgUrl]显示2张）
				return [defaultImgUrl];
			},
			// 计算单个图片的最终地址：空值则返回默认图
			getRoomImgUrl(img) {
				// 明确判断 img 是否为空（排除 0、false 等误判场景）
				const isImgEmpty = !img.path;
				if (isImgEmpty) {
					// 拼接默认图完整路径：imgUrl + 固定默认图地址
					return `${this.imgUrl}/upload/hotel/hotel-default.png`;
				}
				// 若 img 是「完整地址」（如含 https://），直接返回；若只是「文件名」，需拼接基础路径
				// （根据你的实际图片地址格式选择，二选一）
				// 场景1：img 是文件名（如 "room1.jpg"），需拼接基础路径
				return `${img}`;
				// 场景2：img 是完整地址（如 "https://xxx.com/room1.jpg"），直接返回
				// return img;
			},
			// 设施详情
			goDetail(item) {
				// 序列化对象为JSON字符串
				const hotelInfoStr = encodeURIComponent(JSON.stringify(item));

				uni.navigateTo({
					url: `/shopEx/hotel/hotelDetail/index?hotelInfo=${hotelInfoStr}`
				});
			},
			onLocation() {
				nav(this.latitude, this.longitude, this.hotelInfo.hotel_name, this.hotelInfo.address)
			},
			// 处理轮播切换事件，更新当前索引
			handleSwiperChange(e) {

				this.currentIndex = e.detail.current;
			},

			goBack() {
				uni.navigateBack({
					delta: 1
				});
			},
			// 日期格式化（复用搜索页逻辑）
			formatDate(date) {
				if (!(date instanceof Date)) {
					date = new Date(date);
				}
				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, '0');
				const day = String(date.getDate()).padStart(2, '0');
				return `${year}-${month}-${day}`;
			},
			// 日期加天数（复用搜索页逻辑）
			addDays(date, days) {
				if (!(date instanceof Date)) {
					date = new Date(date);
				}
				const newDate = new Date(date);
				newDate.setDate(newDate.getDate() + days);
				return newDate;
			},
			// 计算入住天数（复用搜索页逻辑，增加有效性校验）
			calculateStayDays() {
				if (!this.checkInDate || !this.checkOutDate) return;
				const checkIn = new Date(this.checkInDate);
				const checkOut = new Date(this.checkOutDate);

				// 日期有效性校验
				if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
					this.stayDays = 1;
					this.checkInDate = this.formatDate(new Date());
					this.checkOutDate = this.formatDate(this.addDays(new Date(), 1));
					uni.showToast({
						title: '日期格式异常，已重置',
						icon: 'none'
					});
					return;
				}

				// 确保离店日期不早于入住日期
				if (checkOut <= checkIn) {
					this.checkOutDate = this.formatDate(this.addDays(checkIn, 1));
					uni.showToast({
						title: '离店日期不能早于入住日期',
						icon: 'none'
					});
				}

				// 计算晚数
				const diffTime = checkOut - checkIn;
				const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
				this.stayDays = diffDays > 0 ? diffDays : 1;
			},
			// 入住日期变更（参考搜索页picker回调逻辑）
			onCheckInDateChange(e) {
				this.checkInDate = e.detail.value;
				this.showCheckInPicker = false;
				this.isDateFocus = '';
				// 若离店日期早于新的入住日期，自动调整离店日期
				if (new Date(this.checkOutDate) <= new Date(this.checkInDate)) {
					this.checkOutDate = this.formatDate(this.addDays(new Date(this.checkInDate), 1));
				}
				// 重新计算晚数并加载酒店数据
				this.calculateStayDays();
				this.getRooms()
				this.getHotelDetail();

			},
			// 离店日期变更（参考搜索页picker回调逻辑）
			onCheckOutDateChange(e) {
				this.checkOutDate = e.detail.value;
				this.showCheckOutPicker = false;
				this.isDateFocus = '';
				// 重新计算晚数并加载酒店数据
				this.calculateStayDays();
				this.getRooms()

				this.getHotelDetail();

			},
			// 调用接口获取酒店详情
			getHotelDetail() {
				if (!this.hotelId) {
					uni.showToast({
						title: '酒店编码缺失',
						icon: 'none'
					});
					return;
				}

				this.loading = true;

				app.post('/api/hotel/getHotelDetail', {
					hotel_id: this.hotelId,
					check_in_date: this.checkInDate,
					check_out_date: this.checkOutDate
				}, (res) => {
					this.loading = false;
					if (res.code === 200 && res.data) {
						this.hotelInfo = res.data;


					} else {
						uni.showToast({
							title: `数据加载失败：${res.message || '未知错误'}`,
							icon: 'none'
						});
					}
				}, (err) => {
					this.loading = false;
					uni.showToast({
						title: '网络异常，请重试',
						icon: 'none'
					});
					console.error('接口报错：', err);
				});

			},
			getRooms() {
				this.roomLoading = true
				this.rawRoomList = []
				app.post('/api/hotel/queryRoomAndRatePlan', {
					hotel_id: this.hotelId,
					check_in_date: this.checkInDate,
					check_out_date: this.checkOutDate
				}, (res) => {
					this.roomLoading = false;
					if (res.code === 200 && res.data) {
						res.data = res.data.map(room => ({
							...room,
							showDetail: false // 添加新属性
						}));
						this.rawRoomList = res.data || [];

					} else {
						uni.showToast({
							title: `数据加载失败：${res.message || '未知错误'}`,
							icon: 'none'
						});
					}
				}, (err) => {
					this.loading = false;
					uni.showToast({
						title: '网络异常，请重试',
						icon: 'none'
					});
					console.error('接口报错：', err);
				});
			},
			// 格式化原始房型数据（修复图片路径处理）
			formatRawRoomData(rooms = []) {
				return rooms.map(room => {
					// 确保图片路径为字符串数组（兼容接口返回格式）
					let roomImages = [];
					room.showDetail = false
					if (room.pictures && Array.isArray(room.pictures)) {
						// 若接口返回的是「图片对象数组」（含url字段）
						if (room.pictures[0] && room.pictures[0].path) {
							roomImages = room.pictures.map(img => img.path || '/static/default-room.png');
						}
						// 若接口返回的是「图片路径字符串数组」
						else {
							roomImages = room.pictures.map(img => img || '/static/default-room.png');
						}
					}

				});

			},

			// 切换筛选tab
			switchTab(tabType) {
				this.currentTab = tabType;
				this.roomGroups.forEach(group => {
					group.showDetail = false;
				});
			},
			// 展开/收起分组详情
			toggleGroupDetail(groupKey) {
				console.log(groupKey, this.rawRoomList, 'groupKey')
				const group = this.rawRoomList.find(item => item.room_id === groupKey);
				if (group) {
					group.showDetail = !group.showDetail;
				}
			},
			// 格式化日期并获取星期几
			formatDateWithWeekday(dateString) {
				const date = new Date(dateString);
				const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, '0');
				const day = String(date.getDate()).padStart(2, '0');

				return {
					formattedDate: `${month}月${day}日`,
					weekday: weekdays[date.getDay()],
					year,
					month,
					day
				};
			},
			getDateMonth() {
				const checkIn = this.formatDateWithWeekday(this.checkInDate);
				// 处理退房日期
				const checkOut = this.formatDateWithWeekday(this.checkOutDate);
			},
			// 前往预订页
			goToBook(group, spec, index) {
				const checkIn = this.formatDateWithWeekday(this.checkInDate);
				// 处理退房日期
				const checkOut = this.formatDateWithWeekday(this.checkOutDate);
				// 处理入住日期
				this.hotelInfo.checkInDate = {
					original: this.checkInDate,
					formatted: checkIn.formattedDate,
					weekday: checkIn.weekday
				};
				this.hotelInfo.checkOutDate = {
					original: this.checkOutDate,
					formatted: checkOut.formattedDate,
					weekday: checkOut.weekday
				};
				this.hotelInfo.stayDays = this.stayDays
				const detailObj = {
					...group,
					...spec,
					...this.hotelInfo,

					roomIndex: index
				}
				console.log(detailObj, 'detailObj')
				uni.setStorageSync('hotelDetails', JSON.stringify(detailObj))
				uni.navigateTo({
					url: `/shopEx/hotel/order/order`
				});
			}
		}
	}
</script>

<style scoped lang="scss">
	.loading-tip {
		margin: 200rpx;

	}

	.loading-tip,
	.empty-tip {
		text-align: center;
		padding: 30px 0;
		color: #999;
		font-size: 14px;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.spinner {
		margin-bottom: 10px;
		animation: rotate 1s linear infinite;
	}

	/* 页面容器 */
	.hotel-detail-page {
		min-height: 100vh;
	}

	/* 酒店banner */
	.hotel-banner {
		position: relative;
		width: 100%;
		height: 240px;
	}

	/* 图片数量指示器样式 */
	.image-count {
		position: absolute;
		right: 5%;
		top: 25%;
		background-color: rgba(0, 0, 0, 0.5);
		color: white;
		padding: 2px 8px;
		border-radius: 10px;
		font-size: 14px;
	}

	.banner-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* 酒店基础信息 */
	.hotel-info {
		padding: 24rpx 24rpx 0;
		background: #fff;

	}

	.hotel-name {
		font-size: 17px;
		font-weight: 600;
		color: #212121;
		margin-bottom: 16rpx;
	}

	.hotel-meta {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 16rpx;
		margin-bottom: 16rpx;
		flex-wrap: wrap;
		border-bottom: 1px solid #eeeeee;
		padding-bottom: 20rpx;
	}

	.hotel-star {
		font-size: 24rpx;
		color: #E61C2C;



	}

	.hotel-starname {
		color: #E61C2C;
		font-size: 24rpx;
		margin: 0 20rpx;

	}

	.hotel-score {
		display: block;
		font-size: 26rpx;
		color: #fff;
		align-items: center;
		width: 44px;
		height: 18px;
		text-align: center;
		border-radius: 10px 10px 10px 0;
		opacity: 1;
		background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
	}

	.score-desc {
		font-size: 22rpx;
		color: #999;
	}

	.hotel-left {
		display: flex;
	}

	.hotel-detail {
		display: flex;
		justify-content: space-between;
		align-items: center;
		color: #E61C2C;
		font-size: 13px;

	}

	.hotel-tag {
		font-size: 22rpx;
		color: #409eff;
		background: #e6f2ff;
		padding: 4rpx 12rpx;
		border-radius: 4rpx;
		white-space: nowrap;
	}

	.hotel-address {
		font-size: 26rpx;
		color: #666;
		line-height: 40rpx;
		margin-bottom: 12rpx;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.hotel-tel {
		color: #999;
		margin-left: 12rpx;
	}

	.hotel-distance {
		font-size: 24rpx;
		color: #666;
		display: flex;
		align-items: center;
	}

	.location-icon {
		margin-right: 8rpx;
	}

	.secord_box {
		background: #fff;
		padding: 10px;
		margin-top: 10px;
	}

	/* 日期选择栏（参考搜索页样式调整） */
	.date-bar {
		display: flex;
		gap: 16rpx;
		align-items: center;

	}

	.date-item {
		display: flex;
		flex-direction: column;
		padding: 12rpx;
		border-radius: 8rpx;
		transition: background-color 0.2s;
		position: relative;
		text-align: center;

	}

	.date-item.active {
		background-color: rgba(64, 158, 255, 0.1);
	}

	.date-label {
		font-size: 22rpx;
		color: #999;
		margin-bottom: 4rpx;

	}

	.date-value {
		font-size: 28rpx;
		color: #1A1A1A;
		font-weight: 500;
		font-size: 17px;
	}

	.date-icon {
		margin-top: 8rpx;
		position: absolute;
		top: 0px;
		left: 170rpx;
	}

	.date-split {
		font-size: 26rpx;
		color: #333;
		padding: 0 10rpx;
		border-radius: 92px;
		opacity: 1;
		border: 0.7px solid #cccccc;
	}

	/* 日期选择器触发层（参考搜索页，全屏透明层） */
	.picker-trigger {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		z-index: 999;
	}

	/* 房型tabs */
	.room-type-tabs {
		display: flex;
		flex-wrap: wrap;
		/* 关键属性，允许内容换行 */
		gap: 12rpx;
		/* 标签之间的间距 */
		padding: 10rpx 0;
		/* 上下内边距 */
	}

	.tab-item {
		padding: 6rpx 16rpx;
		/* 标签内边距 */
		background-color: #f5f5f5;
		/* 标签背景色 */
		border-radius: 20rpx;
		/* 圆角 */
		font-size: 24rpx;
		/* 字体大小 */
		color: #666;
		/* 字体颜色 */
		white-space: nowrap;
		/* 防止标签内文字换行 */
	}



	.tab-item.active::after {
		content: '';
		position: absolute;
		bottom: 0;
		left: 25%;
		width: 50%;
		height: 4rpx;
		border-radius: 2rpx;
	}

	/* 房间列表 */
	.room-list {
		padding: 24rpx;
		background: #fafafa;
	}

	.load-more {
		text-align: center;
		padding: 40rpx 0;
		font-size: 24rpx;
		color: #999;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12rpx;
	}

	/* 分组房型项 */
	.room-group-item {
		margin-bottom: 24rpx;
		background: #fff;
		border-radius: 16rpx;
		overflow: hidden;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.03);
	}

	/* 分组头部（含轮播图） */
	.room-group-header {
		display: flex;
		padding: 24rpx;
		align-items: flex-start;
		justify-content: space-between;
	}

	.room-img-swiper {
		width: 64px;
		height: 64px;
		border-radius: 12rpx;
		margin-right: 20rpx;
		flex-shrink: 0;
	}

	.room-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 12rpx;
	}

	/* 分组信息 */
	.room-group-info {
		flex: 1;
		min-width: 0;
	}

	.room-group-title {
		font-size: 28rpx;
		font-weight: 600;
		color: #333;
		margin-bottom: 12rpx;
		display: flex;
		align-items: center;
	}

	.tag {
		font-size: 22rpx;
		color: #fff;
		padding: 4rpx 12rpx;
		border-radius: 8rpx;
		margin-left: 12rpx;
		margin-bottom: 8rpx;
	}

	.price_box {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.room-group-desc {
		font-size: 24rpx;
		color: #666;
		line-height: 36rpx;
		display: flex;
		flex-wrap: wrap;
	}

	.desc-item {
		margin-right: 12rpx;
		font-size: 12px;
		color: #999;
	}

	.room-group-policy {
		font-size: 22rpx;
		margin-bottom: 16rpx;
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
		align-items: center;
	}

	.policy-text {
		color: #666;
	}

	// .breakfast-tag {
	// 	// padding: 2rpx 8rpx;
	// 	// border-radius: 4rpx;
	// 	  font-size: 14px;
	// 	  line-height: 1.5; /* 统一行高 */
	// 	  white-space: nowrap; /* 防止早餐标签换行 */
	// }

	.room-group-price {
		font-size: 20px;
		color: #E61C2C;
		font-weight: 500;
		display: flex;
		align-items: baseline;
	}

	.spec-divider {
		color: #E61C2C;

	}

	.price-pre {
		font-size: 24rpx;
		margin-right: 4rpx;
	}

	.price-num {
		font-size: 32rpx;
	}

	.price-unit {
		font-size: 22rpx;
		margin-left: 4rpx;
	}

	.room-group-title {
		display: flex;
		justify-content: space-between;
	}


	.arrow-img {
		width: 16px;
		height: 16px;
	}

	/* 展开区：规格列表 */
	.room-specs-container {
		padding: 0 24rpx 24rpx;
		background: #fff;
	}

	.spec-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 0;
		border-top: 1px dashed #f5f5f5;
	}

	.spec-item:first-child {
		border-top: none;
	}

	.spec-info {
		width:80%;
		// flex: 1;
		margin-right: 20rpx;
		.spec-title {
			font-size: 26rpx;
			font-weight: 600;
			color: #333;
			margin-bottom: 8rpx;
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			
			.spec-tag {
				font-size: 20rpx;
				color: #fff;
				padding: 2rpx 8rpx;
				border-radius: 4rpx;
				margin-left: 8rpx;
				margin-bottom: 6rpx;
			}
		}
		.spec-desc {
		  // display: flex;
		  // flex-wrap: wrap;
		  // align-items: flex-start; /* 确保顶部对齐 */
		  // gap: 8px; /* 元素间间距 */
		  .spec-rules {
		  	font-size: 14px;
		  	color: #666;
		  	// word-wrap: break-word;
		  	/* 确保长单词换行 */
		  }
		  .divider {
		    font-size: 14px;
		    color: #ccc;
		    // align-self: center; /* 垂直居中 */
		  }
		  .breakfast-tag {
		    font-size: 14px;
		    line-height: 1.5; /* 统一行高 */
		    white-space: nowrap; /* 防止早餐标签换行 */
		  }
		}
		
		
		
	}

	

	.spec-promotion {
		font-size: 18rpx;
		color: #fff;
		background: #ff7d00;
		padding: 1rpx 6rpx;
		border-radius: 3rpx;
		margin-left: 8rpx;
		margin-bottom: 6rpx;
	}

	

	.refund-tag {
		padding: 2rpx 8rpx;
		border-radius: 4rpx;
		background: #fff0f0;
	}

	.facility-tag {
		font-size: 20rpx;
		color: #1aad19;
		background: #f0fff4;
		padding: 1rpx 6rpx;
		border-radius: 3rpx;
	}

	.spec-price {
		font-size: 24rpx;
		color: #f53d3d;
		font-weight: 600;
		display: flex;
		align-items: baseline;
	}

	.price-original {
		font-size: 22rpx;
		color: #999;
		margin-right: 16rpx;
		text-decoration: line-through;
	}

	.book-btn {
		/* 		background: #409eff;
		color: #fff;
		font-size: 24rpx;
		padding: 14rpx 36rpx;
		border-radius: 8rpx;
		border: none;
		white-space: nowrap; */
	}

	.top-btn1 {
		width: 42px;
		height: 21px;
		text-align: center;
		border-radius: 4px 4px 0 0;
		opacity: 1;
		color: #fff;
		font-size: 15px;
		background: #e61c2c;
	}

	.top-btn2 {
		width: 42px;
		height: 21px;
		text-align: center;
		border-radius: 0 0 4px 4px;
		opacity: 1;
		font-size: 12px;
		color: #e61c2c;
		border: 1px solid #e81e2e;
	}

	/* 空状态 */
	.empty-tip {
		text-align: center;
		padding: 80rpx 0;
		font-size: 24rpx;
		color: #999;
	}

	.empty-img {
		width: 160rpx;
		height: 160rpx;
		margin-bottom: 24rpx;
	}

	.debug-text {
		font-size: 20rpx;
		margin-top: 16rpx;
		color: #666;
	}

	.hotel-distance-info {
		line-height: 1.6;
	}

	.hotel-address {}
</style>