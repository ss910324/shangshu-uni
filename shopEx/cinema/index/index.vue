<template>
	<view class="cinema-index-content">
		<view class="main-page-bg">
			<view class="main-page-wrapper">
				<view class="search-container">
					<view class="search-content flex">
						<view class="location" @click="onLocation">
							{{ subCity(city) }}
							<uni-icons type="down" size="14" color="#666666"></uni-icons>
						</view>
						<view class="flex-1">
							<uni-search-bar placeholder="搜索" bgColor="#F8F8F8" @confirm="onSearch" v-model="searchValue"
								:cancel-button="false" clear-button="none"></uni-search-bar>
						</view>
					</view>
				</view>
				<view style="height: 42px;"></view>
				<swiper class="swiper" circular :indicator-dots="true" :autoplay="true"
					indicator-color="rgba(255, 255, 255, 0.3)" indicator-active-color="rgba(255, 255, 255, 0.9)">
					<swiper-item v-for="(item, index) in banner" :key="index">
						<view class="swiper-item">
							<image :src="item.imageUrl" mode="aspectFill"></image>
						</view>
					</swiper-item>
				</swiper>
				<my-tab :data="tabs" :currentIndex="currentIndex" @onSelectedTabs="onSelectedTabs"></my-tab>
				<span style="height: 1rpx; width: 100%;overflow: hidden; display: block; clear: both;">1</span>
				<view class="list">
					<!-- 正在热映 -->
					<template v-if="currentIndex == 0">
						<view class="item flex" v-for="(item, index) in list" :key="index" @click="onMovies(item)">
							<view class="img">
								<image :src="item.posterUrl"></image>
							</view>
							<view class="demo flex flex-1">
								<view class="name flex-1 ellipsis">
									{{ item.name }} <text>{{ item.version }}</text>
								</view>
								<view class="det">评分：{{ item.score }}</view>
								<view class="det">导演：{{ item.director }}</view>
								<view class="det ellipsis">主演：{{ item.star }}</view>
								<view class="det">{{ item.duration }}分钟</view>
								<view class="det">上映时间：{{ item.releaseTime}}</view>
							</view>
						</view>
					</template>
					<!-- 即将上线 -->
					<template v-else>
						<template>
							<view class="item flex" v-for="(item, index) in list" :key="index">
								<view class="img">
									<image :src="item.posterUrl"></image>
								</view>
								<view class="demo flex flex-1">
									<view class="name flex-1 ellipsis">
										{{ item.name }} <text>{{ item.version }}</text>
									</view>
									<view class="det">导演：{{ item.director }}</view>
									<view class="det ellipsis">主演：{{ item.star }}</view>
									<view class="det">{{ item.duration }}分钟</view>
									<view class="det">上映时间：{{ item.releaseTime}}</view>
								</view>
							</view>
						</template>
					</template>
				</view>
				<uni-load-more :status="loading"></uni-load-more>
			</view>
		</view>
		<MoviesTabBar :currentIndex="0"/>
	</view>
</template>

<script>
	import MyTab from '../../components/my-tab/my-tab.vue';
	import MoviesTabBar from '../../components/MoviesTabBar/MoviesTabBar.vue';
	const app = getApp();
	export default {
		components: {
			MyTab,
			MoviesTabBar
		},
		data() {
			return {
				city: '',
				searchValue: '',
				banner: [],
				tabList: [],
				
				tabs: ['正在热映', '即将上线'],
				currentIndex: 0,
				
				list: [],
				totalList: [],
				page: 1,
				pagesize: 10,
				isReachBottom: true,
				loading: 'loading',
				
				ahpa: 0,
				
				statusBarHeight: 0,
				navBarHeight: 0
			}
		},
		onShow() {
			if(app.globalData.city) {
				this.city = app.globalData.city
				this.getBannerList()
				if(this.currentIndex == 0) {
					this.getHotList();
				} else {
					this.getComingmovie()
				}
			} else {
				this.checkLocation()
			}
		},
		onPageScroll(event) {
			if(event.scrollTop / 42 < 1) {
				this.ahpa = event.scrollTop / 42;
			} else {
				this.ahpa = 1;
			}
		},
		onReachBottom() {
			if(this.isReachBottom) {
				this.page = this.page + 1;
				this.list.push(...this.totalList.slice((this.page - 1) * this.pagesize, this.page * this.pagesize))
				if(this.list.length >= this.totalList.length) {
					this.isReachBottom = false
					this.loading = 'noMore'
				}
				
			}
		},
		methods: {
			onLocation() {
				uni.navigateTo({
					url: '/shopEx/cityList/cityList'
				})
			},
			onSearch() {
				this.page = 1
				this.isReachBottom = true
				this.loading = 'loading'
				if(this.currentIndex == 0) {
					this.getHotList();
				} else {
					this.getComingmovie()
				}
			},
			onSelectedTabs(index) {
				this.page = 1
				this.isReachBottom = true
				this.loading = 'loading'
				this.currentIndex = index;
				if(this.currentIndex == 0) {
					this.getHotList();
				} else {
					this.getComingmovie()
				}
			},
			
			onMovies(data) {
				uni.setStorageSync("moviesData", JSON.stringify(data))
				uni.navigateTo({
					url: "/shopEx/cinema/list/list"
				})
			},
			
			async getSystemInfo() {
				this.statusBarHeight = await getStatusBarHeight();
				// 导航栏固定高度
				this.navBarHeight = getNavbarHeight();
			},
			
			getBannerList() {
				const that = this
				app.post('three.ApiMovie/movieBannerList', {
					city: this.city
				}, res => {
					if(res.code === 200) {
						that.banner = res.data.banner || []
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
						that.isReachBottom = false
						that.loading = 'noMore'
					}
				})
			},
			
			getHotList() {
				const that = this
				app.post('three.ApiMovie/getHotMovie', {
					city: this.city,
					search: this.searchValue
				}, res => {
					if(res.code === 200) {
						that.totalList = res.data || []
						if(that.totalList.length > that.pagesize) {
							that.list = that.totalList.slice(0, that.pagesize)
						} else {
							that.list = that.totalList
							that.isReachBottom = false
							that.loading = 'noMore'
						}
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
						that.isReachBottom = false
						that.loading = 'noMore'
					}
				})
			},
			
			getComingmovie() {
				const that = this
				app.post('three.ApiMovie/ComingMovie', {
					city: this.city,
					search: this.searchValue
				}, res => {
					if(res.code === 200) {
						that.totalList = res.data || []
						if(that.totalList.length > that.pagesize) {
							that.list = that.totalList.slice(0, that.pagesize)
						} else {
							that.list = that.totalList
							that.isReachBottom = false
							that.loading = 'noMore'
						}
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
						that.isReachBottom = false
						that.loading = 'noMore'
					}
				})
			},
			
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
							that.getBannerList()
							if(that.currentIndex == 0) {
								that.getHotList();
							} else {
								that.getComingmovie()
							}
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
			}
		}
	}
</script>
<style>
	::v-deep .cinema-index-content .my-tab-wrapper .active{
		color: #ff8f3e!important;
	}
	::v-deep .cinema-index-content .my-tab-wrapper .active::after{
		border: 1px solid #ff8f3e!important;
	}
</style>

<style lang="scss" scoped>
	.cinema-index-content {
		.search-container{
			// padding-bottom: 10px;
			position: fixed;
			width: 100%;
			left: 0;
			z-index: 2;
			background-color: white;
			.search-content {
				padding: 0 10px;
				align-items: center;
					
				.location {
					font-size: 14px;
					color: #666666;
				}
			}
		}
		.swiper {
			height: 150px;
			padding: 10px;
		}
		
		.swiper-item {
			display: block;
			height: 150px;
			text-align: center;
			image {
				display: block;
				width: 100%;
				height: 150px;
				border-radius: 6px;
				overflow: hidden;
			}
		}
		
		.list{
			padding: 10rpx 20rpx;
			background-color: white;
			.item{
				padding: 14rpx 0;
				border-bottom: 1px solid rgba(0,0,0,0.1);
				&:last-child{
					border-bottom: none;
				}
				.img{
					border-radius: 6px;
					overflow: hidden;
					image{
						width: 200rpx;
						height: 265rpx;
						display: block;
					}
				}
				.demo{
					padding-left: 20rpx;
					min-width: 0;
					flex-direction: column;
					.name {
						font-size: 15px;
						text{
							color: #FF8F3E;
							font-size: 13px;
							padding-left: 20rpx;
						}
					}
					.det{
						padding-top: 10rpx;
						font-size: 13px;
					}
				}
			}
		}
	}
</style>
