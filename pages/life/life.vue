<template>
	<view class="life-page">
		<scroll-view scroll-y class="scroll-area" :style="{ height: listHeight }" @scrolltolower="onScrollToLower"
			lower-threshold="150">
			<view class="hero">
				<view class="top-bar">
					<text class="hero-title">联盟商家</text>
				</view>

				<view class="search-bar">
					<view class="search-input">
						<view class="search-icon"></view>
						<input class="search-field" type="text" v-model="searchKeyword" placeholder="输入关键词搜索您感兴趣的商家"
							placeholder-class="search-placeholder" @input="clearInput" />
						<uni-icons type="clear" style="height: 68rpx;line-height: 68rpx;" v-if="showClearIcon"
							color="#999" size="20" @click="clearSearch"></uni-icons>
					</view>
					<view class="search-button" @click="onSearch">搜索</view>
				</view>
			</view>
			<!-- 商户分类 -->
			<view class="merchant_box">
				<view class="level_one_list">
					<view class="list_item">
						
					</view>
				</view>
			</view>

			<view class="section-header">
				<text class="section-title">附近的商家</text>
				<view class="section-filter">
					<text class="filter-text">距离最近</text>
					<view class="filter-icon"></view>
				</view>
			</view>

			<view class="merchant-list">
				<view class="merchant-card" v-for="merchant in merchants" :key="merchant.id">
					<image class="merchant-cover" :src="merchant.cover" mode="aspectFill"></image>
					<view class="merchant-info">
						<view class="merchant-top">
							<text class="merchant-name">{{ merchant.name }}</text>
							<text class="merchant-distance">{{ merchant.distance }}</text>
						</view>
						<view class="merchant-subtitle">{{ merchant.subtitle }}</view>

						<view class="merchant-rating">
							<view class="stars">
								<view v-for="n in 5" :key="n" class="star"></view>
							</view>
							<text class="rating-score">{{ merchant.rating }}</text>
						</view>

						<view class="merchant-tags">
							<text class="tag tag--highlight">最高享免单</text>
							<!-- <text class="tag tag--danger">AI消费 {{ merchant.ai }}</text> -->
						</view>
						<view class="go_here" @tap="openLocation(merchant)">
							<image :src="baseImage + '/images/index/icon_bt_5.png'" mode=""></image>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>
		<Tabbar :currentPage="currentPage"/>
	</view>
</template>

<script>
	const app = getApp()
import {
	getStoreList
} from '@/api/index.js'
import {
	baseImage
} from '@/common/imgBaseUrl.js'
export default {
	data() {
		return {
			baseImage: baseImage,
			searchKeyword: '',
			merchants: [],
			loading: false,
			// 分页
			page: 1,
			limit: 10,
			hasMore: true,
			// 定位经纬
			latitude: '',
			longitude: '',
			// 列表滚动区域高度（px），将在 mounted 时计算
			listHeight: '100vh',
			showClearIcon: false,
			currentPage: '',
			categorylist:[]
		}
	},
	mounted() {
		
	},
	onLoad() {
		this.getLocationAndFetch()
		const currentPage = getCurrentPages().pop();
		this.currentPage = currentPage.route;
		this.getCategorylist()
	},
	onShow() {
		this.getCategorylist()
		this.initHeight()
	},
	onReachBottom() {
		// 页面级触底回退，用于某些环境不触发 scroll-view 事件时
		if (this.onScrollToLower) {
			this.onScrollToLower()
		}
	},
	methods: {
		initHeight(){
			// 计算 hero 区域高度，从而为 scroll-view 设定精确高度
			   try {
				   const sys = uni.getSystemInfoSync() || {}
				   const windowHeight = sys.windowHeight || 0
				   const query = uni.createSelectorQuery().in(this)
				   query.select('.hero').boundingClientRect(rect => {
					   if (rect && rect.height) {
						   const h = Math.max(0, windowHeight - rect.height+80)
						   this.listHeight = h + 'px'
					   } else {
						   this.listHeight = 'calc(100vh - 120rpx)'
					   }
				   }).exec()
			   } catch (e) {
				   this.listHeight = 'calc(100vh - 120rpx)'
			   }
		},
		// 获取分类 /api/merchant/categoryList
		getCategorylist(){
			var that = this;
			app.get('/api/merchant/categoryList', {}, (res) => {
				console.log(res, 'res')
				if (res.code == 200) {
					that.categorylist = res.data
				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					});
				}
			}, (err) => {
				console.error('获取任务失败', err);
			});
		},
		openLocation(merchant) {
			// return
			var latitude = parseFloat(merchant.latitude)
			var longitude = parseFloat(merchant.longitude)
			var address = merchant.address
			uni.openLocation({
				latitude: latitude,
				longitude: longitude,
				name: address
			})
		},
		async fetchMerchants(keyword = '', page = 1) {
			if (this.loading) return
			this.loading = true
			try {
				const params = {
					page: page,
					limit: this.limit
				}
				if (keyword) params.store_name = keyword
				// 定位参数（若存在则传入）
				if (this.latitude) params.latitude = this.latitude
				if (this.longitude) params.longitude = this.longitude
				const res = await getStoreList(params)
				const list = res?.data?.list || []
				const mapped = list.map(item => ({
					id: item.id || item.store_id,
					name: item.store_name || item.name,
					subtitle: item.subtitle || item.address || '',
					rating: item.score ? `${item.score}分` : '',
					bonus: item.bonus || '',
					ai: item.ai || '',
					distance: item.distance ? `${item.distance}` : '',
					cover: item.image || item.cover || '',
					// 添加定位相关字段
					latitude: item.latitude,
					longitude: item.longitude,
					address: item.address
				}))
				if (page === 1) {
					this.merchants = mapped
				} else {
					this.merchants = [...this.merchants, ...mapped]
				}
				// 判断是否还有更多
				if (list.length < this.limit) {
					this.hasMore = false
				} else {
					this.hasMore = true
				}
			} catch (e) {
				uni.showToast({
					title: '店铺信息获取失败',
					icon: 'none'
				})
				this.hasMore = false
			} finally {
				this.loading = false
			}
		},
		onSearch() {
			// 重置分页并搜索
			this.page = 1
			this.hasMore = true
			this.fetchMerchants(this.searchKeyword, this.page)
		},
		clearSearch() {
			this.searchKeyword = ''
			this.showClearIcon = false;
		},
		clearInput: function (event) {
			this.searchKeyword = event.detail.value;
			if (event.detail.value.length > 0) {
				this.showClearIcon = true;
			} else {
				this.showClearIcon = false;
			}
		},
		// 获取定位并加载数据
		getLocationAndFetch() {
			const that = this
			// 优先尝试同步读取缓存定位
			try {
				const cached = uni.getStorageSync('last_position')
				if (cached && cached.latitude && cached.longitude) {
					this.latitude = cached.latitude
					this.longitude = cached.longitude
					this.page = 1
					this.fetchMerchants('', this.page)
					return
				}
			} catch (e) { }
			// 无缓存则调用定位
			uni.getLocation({
				type: 'wgs84',
				success(res) {
					that.latitude = res.latitude
					that.longitude = res.longitude
					// 缓存一份短期使用
					try {
						uni.setStorageSync('last_position', {
							latitude: res.latitude,
							longitude: res.longitude
						})
					} catch (e) { }
					that.page = 1
					that.fetchMerchants('', that.page)
				},
				fail(err) {
					// 定位失败则使用默认经纬或直接请求
					console.warn('getLocation fail', err)
					that.latitude = ''
					that.longitude = ''
					that.page = 1
					that.fetchMerchants('', that.page)
				}
			})
		},
		// scroll-view 触底
		onScrollToLower() {
			console.log('onScrollToLower triggered', {
				page: this.page,
				hasMore: this.hasMore,
				loading: this.loading
			})
			if (this.loading || !this.hasMore) return
			this.page += 1
			this.fetchMerchants(this.searchKeyword, this.page)
		}
	}
}
</script>

<style scoped lang="less">
.go_here {
	position: absolute;
	bottom: 0;
	right: 0;

	image {
		width: 140rpx;
		height: 48rpx;
	}

	width: 140rpx;
	height: 48rpx;
}

.life-page {
	min-height: 100vh;
	background-color: #f6f6f6;
}

.scroll-area {
	height: auto;
}

.hero {
	background: linear-gradient(180deg, #d73234 0%, #f96464 60%, #f6f6f6 100%);
	padding: 60rpx 30rpx 40rpx;
	padding-top: calc(var(--status-bar-height, 0) + 40rpx);
	line-height: 80rpx;
}

.top-bar {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 40rpx;
	color: #fff;
}

.hero-title {
	font-size: 34rpx;
	font-weight: 600;
}



.search-bar {
	display: flex;
	align-items: center;
	gap: 16rpx;
	/* box-shadow: 0 12rpx 24rpx rgba(207, 44, 44, 0.15); */
}

.search-input {
	flex: 1;
	display: flex;
	align-items: center;
	gap: 16rpx;
	background-color: #f4f5f7;
	border-radius: 999rpx;
	padding: 0 20rpx;
	line-height: 68rpx;
	height: 68rpx;
}

.search-icon {
	width: 32rpx;
	height: 32rpx;
	background-image: url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z' stroke='%23928fb1' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
	background-repeat: no-repeat;
	background-size: contain;
}

.search-field {
	flex: 1;
	border: none;
	background: transparent;
	font-size: 26rpx;
	color: #333;
}

.search-field:focus {
	outline: none;
}

.search-placeholder {
	color: #a5a7b8;
	font-size: 26rpx;
}

.search-button {
	background: #E61C2C;
	border-radius: 999rpx;
	color: #fff;
	font-size: 26rpx;
	font-weight: 600;
	height: 68rpx;
	width: 122rpx;
	line-height: 68rpx;
	text-align: center;
}

.section-header {
	padding: 30rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.section-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #333;
}

.section-filter {
	display: flex;
	align-items: center;
	gap: 8rpx;
	color: #ff4b4b;
	font-size: 24rpx;
}

.filter-icon {
	width: 28rpx;
	height: 28rpx;
	background-image: url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M8 10L12 14L16 10' stroke='%23ff4b4b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
	background-repeat: no-repeat;
	background-position: center;
	background-size: contain;
}

.merchant-list {
	padding: 0 30rpx 40rpx;
	display: flex;
	flex-direction: column;
	gap: 24rpx;
}

.merchant-card {
	display: flex;
	background-color: #fff;
	border-radius: 22rpx;
	padding: 20rpx;
	box-shadow: 0 12rpx 24rpx rgba(0, 0, 0, 0.06);
	gap: 20rpx;
}

.merchant-cover {
	width: 180rpx;
	height: 140rpx;
	border-radius: 16rpx;
	object-fit: cover;
}

.merchant-info {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 12rpx;
	position: relative;
}

.merchant-top {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
}

.merchant-name {
	font-size: 30rpx;
	font-weight: 600;
	color: #333;
	flex: 1;
	padding-right: 20rpx;
}

.merchant-distance {
	font-size: 22rpx;
	color: #ff4b4b;
	white-space: nowrap;
}

.merchant-subtitle {
	font-size: 24rpx;
	color: #888;
	line-height: 1.4;
}

.merchant-rating {
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.stars {
	display: flex;
	gap: 4rpx;
}

.star {
	width: 28rpx;
	height: 28rpx;
	background-image: url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M12 3L14.472 8.3205L20.292 9.146L16.146 13.1545L17.184 18.954L12 16.05L6.816 18.954L7.854 13.1545L3.708 9.146L9.528 8.3205L12 3Z' fill='%23FFB84C' stroke='%23FFB84C' stroke-width='1.2' stroke-linejoin='round'/%3E%3C/svg%3E");
	background-size: contain;
	background-repeat: no-repeat;
}

.rating-score {
	font-size: 22rpx;
	color: #ff8f2f;
}

.merchant-tags {
	display: flex;
	gap: 16rpx;
}

.tag {
	font-size: 22rpx;
	padding: 6rpx 14rpx;
	border-radius: 999rpx;
	border: 1rpx solid transparent;
}

.tag--highlight {
	background-color: rgba(255, 81, 81, 0.1);
	color: #ff4b4b;
	border-color: rgba(255, 81, 81, 0.2);
}

.tag--danger {
	background-color: rgba(255, 100, 100, 0.08);
	color: #ff4b4b;
	border-color: rgba(255, 100, 100, 0.25);
}
</style>