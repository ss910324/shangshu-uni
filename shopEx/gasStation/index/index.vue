<template>
	<view class="gas-station-page" :style="{ overflow: cityPopupVisible ? 'hidden' : 'auto' }">
		<!-- 轮播图区域 -->
		<view class="banner-section">
			<swiper class="banner-swiper" indicator-dots indicator-color="rgba(255,255,255,0.5)"
				indicator-active-color="#fff" autoplay circular>
				<swiper-item>
					<image class="banner-img" :src="imgUrl + '/images/index/station-banner.png'" mode="widthFix"></image>
				</swiper-item>
			</swiper>
		</view>

		<!-- 筛选栏（清除按钮外置） -->
		<view class="filter-bar">
			<!-- 城市筛选（清除按钮在外部） -->
			<view class="filter-wrapper">
				<view class="filter-item" @click="openCitySelector">
					<text>{{ currentCity || '城市' }}</text>
					<uni-icons v-if="!currentCity" style="margin-left: 8px" :type="cityPopupVisible ? 'down' : 'right'" size="12"
						color="#c4c4c4ff"></uni-icons>
				</view>
				<uni-icons 
					v-if="currentCity" 
					class="outer-clear-icon" 
					type="closeempty" 
					size="14" 
					color="#c4c4c4ff"
					@click="clearCity"
				></uni-icons>
			</view>

			<!-- 油型筛选（清除按钮在外部） -->
			<view class="filter-wrapper">
				<view class="filter-item" @click="openOilTypeSelector">
					<text>{{ currentOilType || '油型' }}</text>
					<uni-icons  v-if="!currentOilType" style="margin-left: 8px" :type="unfoldOil ? 'down' : 'right'" size="12"
						color="#c4c4c4ff"></uni-icons>
				</view>
				<uni-icons 
					v-if="currentOilType" 
					class="outer-clear-icon" 
					type="closeempty" 
					size="14" 
					color="#c4c4c4ff"
					@click="clearOilType"
				></uni-icons>
			</view>

			<!-- 距离筛选（清除按钮在外部） -->
			<view class="filter-wrapper">
				<view class="filter-item" @click="openDistanceSelector">
					<text>{{ currentDistance || '距离' }}</text>
					<uni-icons v-if="!currentDistance" style="margin-left: 8px" :type="unfoldDistance ? 'down' : 'right'" size="12"
						color="#c4c4c4ff"></uni-icons>
				</view>
				<uni-icons 
					v-if="currentDistance" 
					class="outer-clear-icon" 
					type="closeempty" 
					size="14" 
					color="#c4c4c4ff"
					@click="clearDistance"
				></uni-icons>
			</view>

<!-- 			<view class="order-btn" @click="goMyOrders">我的订单</view> -->
		</view>

		<!-- 加油站列表容器 -->
		<view class="station-container" id="stationContainer">
			<!-- 初始加载中提示 -->
			<view class="loading-state" v-if="!stationList.length && loading">
				<text>获取位置并加载数据中...</text>
			</view>
			
			<!-- 加油站列表项 -->
			<view class="station-item" v-for="(station, index) in stationList" :key="station.stationId">
				<image class="station-logo" :src="station.logo" mode="aspectFill"></image>
				<view class="station-info">
					<view class="info-top">
						<view class="station-name">{{ station.stationName }}</view>
						<view class="station-address">{{ station.address }}</view>
					</view>
					<view class="oil-types-wrap">
						<view class="oil-types" :style="{ width: `calc(100% - 80px)` }">
							<text class="oil-type" v-for="(oil, oilIdx) in station.oilList" :key="oilIdx">
								{{ oil.oilName }} ¥{{ oil.price }}
							</text>
						</view>
					</view>
					<view class="price-refuel">
						<text class="min-price">¥{{ getMinPrice(station.oilList) }}/L</text>
					</view>
				</view>
				<view class="distance-tag">{{ station.distance ? station.distance.toFixed(1)+'KM' : '' }}</view>
				<button class="refuel-btn" @click="goRefuel(station)">立即加油</button>
			</view>
			
			<!-- 加载状态提示 -->
			<view class="load-more" v-if="loading && stationList.length">
				<text>加载中...</text>
			</view>
			<view class="load-more" v-if="!hasMore && stationList.length &&!loading">
				<text>没有更多数据了</text>
			</view>
		</view>

		<!-- 城市选择弹窗 -->
		<view 
			v-if="cityPopupVisible" 
			class="city-mask"
			@click="cityPopupVisible = false"
		></view>
		
		<view 
			v-if="cityPopupVisible"
			class="city-popup"
		>
			<view class="popup-header">
				<text class="popup-title">选择城市</text>
				<text class="popup-close" @click="cityPopupVisible = false">×</text>
			</view>
			
			<view class="popup-content">
				<!-- 省份列表（左侧） -->
				<view class="province-list">
					<view 
						class="province-item"
						v-for="(province, pIndex) in areList" 
						:key="pIndex"
						:class="{ 'active': selectedProvinceIndex === pIndex }"
						@click="selectProvince(pIndex)"
					>
						{{ province.name }}
					</view>
				</view>
				
				<!-- 城市列表（右侧） -->
				<view class="city-list">
					<view 
						class="city-item"
						v-for="(city, cIndex) in selectedProvince.children" 
						:key="cIndex"
						@click="confirmCity(city)"
						v-if="selectedProvince.children && selectedProvince.children.length"
					>
						{{ city.name }}
					</view>
					
					<view 
						class="city-item"
						@click="confirmCity(selectedProvince)"
						v-if="!selectedProvince.children || selectedProvince.children.length === 0"
					>
						选中：{{ selectedProvince.name }}
					</view>
					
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
				imgUrl: baseURL,
				banners: [],
				stationList: [],
				page: 1,         // 当前页码
				pageSize: 10,    // 每页数量
				hasMore: true,   // 是否有更多数据
				loading: false,  // 是否正在加载

				currentCity: '',
				currentCityValue: '',
				currentOilType: '',
				currentDistance: '',
				unfoldOil: false,
				unfoldDistance: false,
				oilTypes: ['92#', '95#', '0#', '98#', 'CNG', 'LNG'],
				
				cityPopupVisible: false,
				selectedProvinceIndex: 0,
				selectedProvince: null,
				areList: [],
				latitude: '',  // 经纬度初始为空
				longitude: ''
			}
		},

		onLoad() {
			this.selectedProvince = this.areList[0]
			// 调整初始化顺序：先获取位置，再加载其他数据
			this.getLocation().then(() => {
				// 位置获取成功后再加载列表和其他数据
				this.getAreList()
			}).catch(() => {
				// 位置获取失败仍加载其他数据（如Banner）
				this.getAreList()
			})
		},

		// 页面触底加载更多
		onReachBottom() {
			if (!this.loading && this.hasMore && this.stationList.length > 0) {
				this.page++;
				this.loadStationData();
			}
		},

		methods: {
			// 获取位置
			getLocation() {
				return new Promise((resolve, reject) => {
					if (this.latitude && this.longitude) {
						resolve()
						return
					}
					
					this.loading = true
					app.getLocation((res) => {
						this.latitude = res.latitude
						this.longitude = res.longitude
						this.loading = false
						this.loadStationData()
						resolve()
					}, (err) => {
						this.loading = false
						uni.showToast({
							title: '无法获取位置，请手动选择城市',
							icon: 'none',
							duration: 3000
						})
						reject(err)
					})
				})
			},

			// 清除城市筛选
			clearCity() {
				this.currentCity = ''
				this.currentCityValue = ''
				this.page = 1
				this.hasMore = true
				this.loadStationData()
			},
			
			// 清除油型筛选
			clearOilType() {
				this.currentOilType = ''
				this.page = 1
				this.hasMore = true
				this.loadStationData()
			},
			
			// 清除距离筛选
			clearDistance() {
				this.currentDistance = ''
				this.page = 1
				this.hasMore = true
				this.loadStationData()
			},
			
			// 打开城市弹窗
			openCitySelector() {
				this.cityPopupVisible = true
				this.scrollTop = uni.pageScrollGetScrollTop ? uni.pageScrollGetScrollTop() : 0
				uni.pageScrollTo({ scrollTop: 0, duration: 0 })
			},

			selectProvince(index) {
				this.selectedProvinceIndex = index
				this.selectedProvince = this.areList[index]
			},

			confirmCity(item) {
				if(item.name=="市辖区"){
					this.currentCity = item.short_name
				}else{
					this.currentCity = item.name
				}
				this.currentCityValue = item.short_code
				this.cityPopupVisible = false
				if (this.scrollTop !== undefined) {
					uni.pageScrollTo({ scrollTop: this.scrollTop, duration: 0 })
				}
				this.page = 1
				this.hasMore = true
				this.loadStationData()
			},

			getAreList() {
				const that = this
				app.get('/comm/common/getTreeAreas', {}, function (res2) {
					console.log('获取配置成功', res2);
					if (Array.isArray(res2.data) && res2.data.length > 0) {
						that.areList = res2.data;
						// 初始化默认选中第一个省份
						that.selectedProvinceIndex = 0;
						that.selectedProvince = that.areList[0];
					} else {
						reject('省市数据为空');
					}
				}, (err) => {
					console.error('获取配置失败', err);
					reject(err);
				});
			},
			loadStationData() {
				if (this.loading) return
				this.loading = true
				
				const requestParams = {
					pageNum: this.page,
					pageSize: this.pageSize,
					stationName: '',
					lat: this.currentCity ? '' : this.latitude,
					lon: this.currentCity ? '' : this.longitude,
					filterDistance: this.currentDistance ? Number((this.currentDistance).match(/\d+(\.\d+)?/)[0]) : null,
					cityName: this.currentCity || '',
					oilId: this.currentOilType ? this.oilTypes.indexOf(this.currentOilType) + 1 : ''
				}

				app.post('/api/oil/getStoreList', requestParams, (res) => {
					this.loading = false
					if (res.code === 200 && Array.isArray(res.data.list)) {
						const list = res.data.list
						this.stationList = this.page === 1 ? list : this.stationList.concat(list)
						console.log(this.stationList, '加油站列表');
						
						this.hasMore = list.length >= this.pageSize
					} else {
						if (this.page === 1) {
							this.stationList = []
						}
						this.hasMore = false
					}
				}, (err) => {
					this.loading = false
					console.error('加油站列表请求失败：', err)
				})
			},

			getMinPrice(oilList) {
				if (!Array.isArray(oilList) || oilList.length === 0) return '0.00'
				const prices = oilList.map(oil => parseFloat(oil.price))
				return Math.min(...prices).toFixed(2)
			},

			openOilTypeSelector() {
				this.unfoldOil = true
				uni.showActionSheet({
					itemList: this.oilTypes,
					success: (res) => {
						this.currentOilType = this.oilTypes[res.tapIndex]
						this.page = 1
						this.hasMore = true
						this.loadStationData()
					},
					complete: () => this.unfoldOil = false
				})
			},

			openDistanceSelector() {
				this.unfoldDistance = true
				const distances = ['5km内', '10km内', '20km内', '50km内']
				uni.showActionSheet({
					itemList: distances,
					success: (res) => {
						this.currentDistance = distances[res.tapIndex]
						this.page = 1
						this.hasMore = true
						this.loadStationData()
					},
					complete: () => this.unfoldDistance = false
				})
			},

			goMyOrders() {
				uni.navigateTo({ url: '/shopEx/gasStation/order/orderCenter' })
			},
			//立即加油
			goRefuel(station) {
				uni.navigateTo({
					url: `/shopEx/gasStation/order/order?info=${encodeURIComponent(JSON.stringify(station))}`
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
	/* 加载状态样式 */
	.loading-state {
		text-align: center;
		padding: 60px 0;
		color: #999;
		font-size: 14px;
	}

	.load-more {
		text-align: center;
		padding: 15px 0 20px;
		font-size: 14px;
		color: #999;
	}

	/* 页面基础样式 */
	.gas-station-page {
		width: 100%;
		min-height: 100vh;
		background-color: #f5f5f5;
		overflow-x: hidden;
		position: relative;
		z-index: 1;
		height: 100%;
	}

	/* 轮播图样式 */
	.banner-section {
		width: 100%;
		overflow: hidden;
	}

	.banner-swiper {
		width: 100%;
		height: 165px;
	}

	.banner-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	/* 筛选栏（核心修改：清除按钮外置） */
	.filter-bar {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		flex-wrap: wrap;
		padding: 8px 10px;
		background-color: #fff;
		margin-bottom: 10px;
		box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
		gap: 12px; /* 增加筛选项之间的间距 */
	}

	/* 筛选项容器（包含筛选文本和外置清除按钮） */
	.filter-wrapper {
		position: relative; /* 作为清除按钮的定位容器 */
		display: flex;
		align-items: center;
	}

	.filter-item {
		display: flex;
		align-items: center;
		color: #333;
		font-size: 14px;
		padding: 8px 12px;
		border-radius: 4px;
		cursor: pointer;
		flex-shrink: 0;

		&:active {
			background-color: #f0f0f0;
		}
	}

	/* 外置清除按钮（核心样式） */
	.outer-clear-icon {
		position: absolute;
		right: -8px; /* 超出筛选项右侧 */
		top: 50%;
		transform: translateY(-50%);
		cursor: pointer;
		background-color: #fff; /* 白色背景覆盖筛选栏边框 */
		padding: 0 2px; /* 增加点击区域 */
		z-index: 2; /* 确保在筛选项上方 */

		&:active {
			color: #999;
			transform: translateY(-50%) scale(0.9);
		}
	}

	.order-btn {
		background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
		color: #fff;
		font-size: 13px;
		padding: 7px 12px;
		border-radius: 20px;
		cursor: pointer;
		margin-left: auto;
		white-space: nowrap;
		flex-shrink: 0;
	}

	/* 加油站列表样式 */
	.station-container {
		padding: 0 10px;
	}

	.station-item {
		display: flex;
		align-items: flex-start;
		background-color: #fff;
		border-radius: 8px;
		padding: 12px;
		margin-bottom: 10px;
		box-shadow: 0 2px 5px rgba(0, 0, 0, 0.03);
		position: relative;

		.station-logo {
			width: 80px;
			height: 80px;
			border-radius: 8px;
			margin-right: 12px;
			flex-shrink: 0;
		}

		.station-info {
			flex: 1;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
		}

		.info-top {
			margin-bottom: 8px;

			.station-name {
				width: 77%;
				font-size: 15px;
				font-weight: bold;
				color:#1A1A1A;
				margin-bottom: 4px;
				line-height: 24px;
				display: -webkit-box;
				-webkit-line-clamp: 1;
				/* 限制显示的行数 */
				-webkit-box-orient: vertical;
				overflow: hidden;
				/* 超出部分隐藏 */
				text-overflow: ellipsis;
				/* 显示省略号 */
			}

			.station-address {
				font-size: 12px;
				color: #666666;
				line-height: 1.4;
				display: -webkit-box;
				-webkit-box-orient: vertical;
				-webkit-line-clamp: 2;
				overflow: hidden;
			}
		}

		.oil-types-wrap {
			margin-bottom: 8px;
			width: 100%;
			overflow: hidden;

			.oil-types {
				display: flex;
				flex-wrap: nowrap;
				gap: 8px;
				overflow-x: auto;
				padding-bottom: 4px;
				scrollbar-width: none;

				&::-webkit-scrollbar {
					display: none;
				}

				.oil-type {
					font-size: 12px;
					color: #666;
					background-color: #f5f5f5;
					padding: 2px 8px;
					border-radius: 4px;
					white-space: nowrap;
				}
			}
		}

		.price-refuel {
			width: 2%;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.min-price {
				font-size: 15px;
				color: #E61C2C;
				font-weight: bold;
			}
		}

		.distance-tag {
			position: absolute;
			top: 15px;
			right: 12px;
			font-size: 12px;
			color: #999;
			background-color: rgba(255, 255, 255, 0.8);
			padding: 2px 6px;
			border-radius: 4px;
		}
	}

	.refuel-btn {
		position: absolute;
		bottom: 5px;
		right: 12px;
		background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
		color: #fff;
		font-size: 13px;
		border-radius: 5px;
		min-width: 80px;
		text-align: center;
	}

	/* 城市弹窗样式 */
	.city-mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		z-index: 9998;
		pointer-events: auto;
		touch-action: none;
	}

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
		cursor: pointer;
	}

	.popup-content {
		display: flex;
		height: calc(100% - 51px);
	}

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
		cursor: pointer;
	}

	.province-item.active {
		background-color: #fff;
		color: #E61C2C;
		font-weight: bold;
	}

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
		cursor: pointer;
	}

	.city-item:active {
		background-color: #f5f5f5;
	}

	.no-data {
		text-align: center;
		padding: 20px;
		color: #999;
		font-size: 14px;
	}

	/* 媒体查询适配 */
	@media screen and (max-width: 375px) {
		.filter-bar {
			padding: 6px 8px;
			gap: 8px;
		}

		.filter-item {
			padding: 6px 10px;
			font-size: 13px;
		}

		.outer-clear-icon {
			right: -6px;
			size: 12px;
		}

		.order-btn {
			font-size: 12px;
			padding: 6px 10px;
			border-radius: 16px;
		}

		.banner-swiper {
			height: 150px;
		}
	}

	@media screen and (max-width: 320px) {
		.filter-item {
			padding: 5px 8px;
			font-size: 12px;
		}

		.order-btn {
			margin-top: 5px;
			margin-left: 0;
			width: 100%;
			text-align: center;
		}
	}
</style>