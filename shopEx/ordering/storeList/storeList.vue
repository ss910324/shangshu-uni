<template>
	<view class="ordering-store-list">
		<view class="background">
			<image :src="imgUrl + '/upload/tiao/title_bg.png'"></image>
		</view>
		<view class="search-container">
			<view class="search-content flex">
				<view class="location" @click="onLocation">
					<image class="pos_icon" :src="imgUrl + '/upload/tiao/position.png'" mode=""></image>
					{{ subCity(city) }}
					<uni-icons type="down" size="16"></uni-icons>
				</view>
				<view class="flex-1">
					<view class="search-box">
						<input class="search-input" placeholder="搜索门店" v-model="searchValue" />
						<view class="search-right">
							<view class="close" v-if="searchValue" @click="clearIcon">
								<uni-icons type="closeempty"></uni-icons>
							</view>
							<button class="search-btn" @click="onSearch">搜索</button>
						</view>
					

					</view>
				</view>
			</view>
		</view>
		<view class="list">
			<view class="title">
				附近门店
			</view>
			<view class="item" v-for="(item, index) in list" :key="index">
				<view class="con" @click="onTypes(item)">
					<view class="l_img">
						<image class="img" v-if="id == 1" :src="imgUrl + '/upload/tiao/mdl_icon.png'" mode=""></image>
						<image class="img" v-if="id == 2" :src="imgUrl + '/upload/tiao/kdj_icon.png'" mode=""></image>
						<image class="img" v-if="id == 3" :src="imgUrl + '/upload/tiao/xbk_icon.png'" mode=""></image>
						<image class="img" v-if="id == 4" :src="imgUrl + '/upload/tiao/rx_icon.png'" mode=""></image>
						<image class="img" v-if="id == 5" :src="imgUrl + '/upload/tiao/nx_icon.png'" mode=""></image>
						<image class="img" v-if="id == 7" :src="imgUrl + '/upload/tiao/kd_icon.png'" mode=""></image>

					</view>
					<view class="l_right">
						<view class="name">{{ item.shopName }}</view>
						<view class="c_box">
							<text class="distance">{{ item.distance }} km </text>
							<text class="address">{{ item.address }}</text>
						</view>
					</view>
					<view class="l-icon">
						<image class="right_img" :src="imgUrl + '/upload/tiao/go.png'" mode=""></image>

					</view>
				</view>
			</view>
			<uni-load-more :status="loading"></uni-load-more>

		</view>
		<!-- 弹窗内容 -->
		<div class="popup-content" v-if="showPopup">
			<!-- 弹窗标题 -->
			<h3 class="popup-title">温馨提示</h3>
			<!-- 弹窗内容 -->
			<div class="popup-message">
				本服务为集品说+代点餐服务，付款后需要等待<span class="highlight-text">5-15分钟左右，不接急单，不提供发票</span>，请您提前下单!有问题请联系在线客服!
			</div>
			<!-- 确认按钮 -->
			<button class="confirm-btn" @click="closePopup">
				我已同意并知晓
			</button>
		</div>
	</view>
</template>

<script>
	import {
		baseURL
	} from '@/common/comUrl.js'

	const app = getApp()
	export default {
		data() {
			return {
				imgUrl: baseURL,
				loading: 'loading',
				id: '',
				code: '',
				name: '',
				bgUrl: '',

				searchValue: '',

				cityList: [],
				city: '',
				cityId: '',
				lat: '',
				lon: '',

				originalList: [],
				totalList: [],
				list: [],
				page: 1,
				pagesize: 10,
				isReachBottom: true,
				showPopup: true
			}
		},
		onLoad(options) {
			this.id = options.id || ''
			this.code = options.code || ''
			this.name = options.name || ''
			this.bgUrl = decodeURIComponent(options.bgUrl) || ''
		},
		onShow() {
			if (app.globalData.lat) {
				this.city = app.globalData.city
				this.lat = app.globalData.lat || ''
				this.lon = app.globalData.long || ''

				this.getCityTree()
			} else {
				this.checkLocation()
			}
		},
		onReachBottom() {
			if (this.isReachBottom) {
				this.page = this.page + 1;
				this.list.push(...this.totalList.slice((this.page - 1) * this.pagesize, this.page * this.pagesize))
				if (this.list.length >= this.totalList.length) {
					this.isReachBottom = false
					this.loading = 'noMore'
				}
			}
		},
		methods: {
			// 清空按钮点击事件
			clearIcon() {
				this.searchValue = "";
				this.onSearch()
			},
			onSearch() {
				// 先确保 originalList 是数组，避免 filter 调用报错
				this.page = 1
				this.isReachBottom = true
				this.loading = 'loading'
				const keyword = this.searchValue.trim().toLowerCase()

				// 确保 originalList 是数组，默认值设为 []
				const originalList = Array.isArray(this.originalList) ? this.originalList : []

				if (keyword === '') {
					this.totalList = originalList
				} else {
					this.totalList = originalList.filter(item =>
						// 同时确保 item 存在且相关属性是字符串
						item && (
							(typeof item.shopName === 'string' && item.shopName.includes(keyword)) ||
							(typeof item.address === 'string' && item.address.includes(keyword))
						)
					)
				}

				if (this.totalList.length > this.pagesize) {
					this.list = this.totalList.slice(0, this.pagesize)
				} else {
					this.list = this.totalList
					this.isReachBottom = false
					this.loading = 'noMore'
				}
			},
			onTypes(data) {
				uni.setStorageSync('shopData', JSON.stringify(data))
				uni.navigateTo({
					url: "/shopEx/ordering/types/types?brandCode=" + this.code + '&name=' + this.name + '&bgUrl=' +
						this.bgUrl
				})
			},
			onLocation() {
				uni.navigateTo({
					url: "/shopEx/cityList/cityList"
				})
			},
			/**
			 * 简写城市名称
			 * @param {Object} str
			 */
			subCity(str) {
				return str.includes('市') ? str.substr(0, str.length - 1) : str;
			},
			checkLocation() {
				var that = this;
				app.getLocation(function(res) {
					var latitude = res.latitude;
					var longitude = res.longitude;
					that.lat = latitude
					that.lon = longitude
					app.globalData.lat = latitude
					app.globalData.long = longitude
					app.post('/comm/common/getAreaByLocation', {
						latitude: latitude,
						longitude: longitude
					}, function(res2) {
						console.log(res2)
						if (res2.status == 1) {
							that.city = res2.city
							app.globalData.city = res2.city || ''
							uni.setStorageSync('province', res2.province || '')
							uni.setStorageSync('city', res2.city || '')
							uni.setStorageSync('district', res2.district || '')
							that.getCityTree()
						} else {
							uni.showToast({
								icon: 'none',
								title: '获取位置失败'
							})
						}
					})
				}, function(res2) {
					uni.showToast({
						icon: 'none',
						title: '获取位置失败'
					})
				});
			},
			getShops() {
				app.post('three.ApiFood/getShops', {
					shopType: this.code,
					cityId: this.cityId,
					lat: this.lat,
					lon: this.lon
				}, (res) => {
					if (res.code === 200) {
						// 处理对象转数组：如果data是键值对形式
						if (typeof res.data === 'object' && res.data !== null && !Array.isArray(res.data)) {
							// 方式1：只取值组成数组
							this.originalList = Object.values(res.data) || [];
						} else {
							// 如果已经是数组则直接使用
							this.originalList = Array.isArray(res.data) ? res.data : [];
						}

						this.totalList = this.originalList;
						// 后续分页逻辑保持不变
						if (this.totalList.length > this.pagesize) {
							this.list = this.totalList.slice(0, this.pagesize);
						} else {
							this.list = this.totalList;
							this.isReachBottom = false;
							this.loading = 'noMore';
						}
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						});
						this.isReachBottom = false;
						this.loading = 'noMore';
					}
				})
			},

			getCityTree() {
				app.get('three.ApiFood/getCityTree', {
					cityName: this.city
				}, res => {
					console.log(res)
					if (res.code === 200) {
						this.cityList = res.data || []
						this.getCityId()
						this.getShops()
					}
				})
			},
			getCityId() {
				const index = this.cityList.findIndex(item => item.cityName === this.subCity(this.city))
				if (index > -1) {
					this.cityId = this.cityList[index].cityId
				}
			},
			// 关闭弹窗
			closePopup() {
				this.showPopup = false;
				// 可以在这里添加关闭弹窗后的其他逻辑
				// 例如记录用户已确认，下次不再显示等
			}
		}
	}
</script>

<style lang="scss" scoped>
	.ordering-store-list {
		margin: 10px;

		.background {
			width: 100%;
			height: 101px;

			image {
				width: 100%;
				height: 100%;
				object-fit: cover; /* 优先填满容器，保持比例，超出部分裁剪（推荐） */
			}
		}

		.flex-1 {
			flex: 1;
			padding: 5px;

			.search-box {
				flex: 1;
				display: flex;
				align-items: center;
				border-radius: 69px;
				padding: 8px 0px 8px 15px;
				position: relative;

				.search-input {
					font-size:28rpx;
					// height: 34px;
					// line-height: 24px;
					border-left: 2rpx solid #F7F7F7;
					padding-left: 20rpx;

				}
				.search-right{
					width: 200rpx;
					display: flex;
					align-items: center;
					flex-direction: row;
					justify-content: flex-end;
					.close {
						text-align: center;
						margin-right: 15rpx;
					}
					
					.search-btn {
						background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
						color: #fff;
						height: 34px;
						line-height: 34px;
						padding: 0 35rpx;
						border-radius: 60rpx;
						font-size: 28rpx;
					}
				}

				
			}

		}

		.search-container {
			background-color: white;
			border-radius: 16rpx;
			margin: 20rpx 0;

			.search-content {
				padding: 0 20rpx;
				align-items: center;

				.location {
					font-size: 28rpx;
					color: #212121;
					display: flex;
					align-items: center;

					.pos_icon {
						width: 36rpx;
						height: 36rpx;
						margin-right: 20rpx;
					}
				}
			}
		}

		.list {
			background-color: white;
			border-radius: 6px;
			padding: 10px;
			min-height: 300px;

			.title {
				font-size: 15px;
				font-weight: 500;
				color: #212121;

			}

			.item {
				border-bottom: 1px solid #F0F0F0;

				.con {
					display: flex;
					align-items: center;
					justify-content: space-between;
					padding: 10px 0;
					border-bottom: 1px solid #ffffff;

					.l_right {
						width: 75%;
						padding-left: 15px;

						.name {
							color: #212121;
							font-weight: bold;
							font-size: 14px;
							display: -webkit-box;
							-webkit-line-clamp: 1;
							/* 限制显示的行数 */
							-webkit-box-orient: vertical;
							overflow: hidden;
							/* 超出部分隐藏 */
							text-overflow: ellipsis;
							/* 显示省略号 */
						}

						.c_box {
							word-wrap: break-word;
							font-size: 12px;

							/* 或使用 overflow-wrap: break-word; */
							.distance {
								width: 120px;
								color: #212121;
							}

							.line {
								padding: 0 5px;
								color: #EEEEEE;
								padding-left: 10px;

							}

							.address {
								display: block;
								color: #999999;
								overflow: hidden;
								text-overflow: ellipsis;
								white-space: nowrap;
							}

						}

					}

					.right_img {
						width: 22px;
						height: 22px;
					}

					.bottom {
						text {
							padding-left: 5px;
							font-size: 13px;
						}
					}

					.l_img {
						width: 20%;

						.img {
							width: 70px;
							height: 60px;
						}
					}

					.l-icon {

						width: 6%;
					}

					.right {
						width: 80%;
					}
				}



			}
		}
	}

	/* 弹窗内容样式 */
	.popup-content {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 90%;
		max-width: 400px;
		background-color: white;
		border-radius: 10px;
		padding: 25px 20px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
		z-index: 1000;
	}

	/* 标题样式 */
	.popup-title {
		margin: 0 0 20px 0;
		color: #333;
		font-size: 18px;
		text-align: center;
		font-weight: bold;
	}

	/* 消息内容样式 */
	.popup-message {
		color: #666;
		font-size: 14px;
		line-height: 1.6;
		margin-bottom: 2px;
		text-align: left;
	}

	/* 红色强调文字样式 */
	.highlight-text {
		color: #ff0000;
		font-weight: bold;
	}

	/* 确认按钮样式（红色） */
	.confirm-btn {
		width: 100%;
		padding: 13px 0 0px 0;
		color: #ff0000;
		border: none;
		font-size: 16px;
		cursor: pointer;
		transition: background-color 0.3s;
	}
</style>