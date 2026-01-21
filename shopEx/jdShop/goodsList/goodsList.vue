<template>
	<view class="goods-list-page">
		<!-- 自定义导航栏 -->
		<view class="navbar" :style="{
			height: navHeight + 'px',
			paddingTop: statusBarHeight + 'px'
		}">
			<view class="nav-content">
				<view class="nav-back" @click="navigateBack">
					<uni-icons type="left" size="28" color="#333"></uni-icons>
				</view>

				<view class="nav-search">
					<view class="search-container">
						<icon type="search" size="16" color="#999" class="search-icon" @click="handleSearch"></icon>
						<input class="search-input" placeholder="搜索商品" v-model="searchVal" @confirm="handleSearch" />
					</view>
				</view>
				<view class="nav-right-space" :style="{ width: menuButtonWidth + 'px' }"></view>
			</view>
		</view>
		<!-- tabList区域 -->
		<view class="tab-list category-scroll-container" v-if="level>1">
			<goodTabs :tabs="categoryList" :active="activeCategoryIndex" @change="onTabChange"></goodTabs>
		</view>
		<!-- 主内容区 -->
		<view class="main-content" :style="{ paddingTop: navHeight + (level>1 ? 40 : 0) + 'px' }">
			<view class="goods-container">
				<!-- 加载中提示 -->
				<view class="loading-tip" v-if="loading">
					<uni-icons type="spinner-cycle" size="20" color="#999" class="spinner"></uni-icons>
					<text>加载中...</text>
				</view>

				<!-- 无数据提示 -->
				<view class="empty-tip" v-if="!loading && goodsList.length === 0">
					<image src="/static/empty.png" class="empty-img"></image>
					<text>暂无相关商品</text>
				</view>

				<!-- 商品列表 -->
				<view class="goods-list" v-if="!loading && goodsList.length > 0">
					<view class="goods-item" v-for="(goods, goodsIndex) in goodsList" :key="goods.sku_id"
						@click="onDetail(goods)">
						<view class="goods-img-wrap">
							<image :src="goods.image_url" class="goods-image" mode="widthFix"></image>
						</view>
						<view class="goods-info">
							<view v-if="goods.selfSellType == 1" class="self-operated-tag">平台自营</view>
							{{ goods.sku_name }}
						</view>
						<view class="goods_detail">
							<view class="remark">
							</view>
							<view class="goods-price-row">
								<text class="goods-price">¥{{ goods.price }}</text>
							</view>
						</view>
					</view>
				</view>

				<!-- 加载更多提示 -->
				<view class="load-more" v-if="showLoadMore">
					<text>{{ loadingMore ? '加载中...' : (hasMore ? '上拉加载更多' : '没有更多数据了') }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
const app = getApp()
import { goodsListApi,categoryApi } from '../../api/jdShopApi';
import goodTabs from '../../../components/goodTabs/goodTabs.vue';
import { aesEncrypt, aesDecrypt } from '@/utils/common.js';
import { config } from '@/config.js';
export default {
	components: {
		goodTabs
	},
	data() {
		return {
			// 商品相关
			goodsList: [],
			searchVal: "",
			page: 1,
			pageSize: 10,
			hasMore: true,
			category_1_id: '',
			// 导航栏尺寸
			navHeight: 0,
			statusBarHeight: 0,
			menuButtonWidth: 0,
			menuButtonHeight: 0,

			// 其他配置
			imgPrefix: 'https://img13.360buyimg.com/n1/s500x550_',
			loading: false,
			loadingMore: false,
			showLoadMore: false,
			searchTimer: null,
			categoryList: [],
			level: 1,
			// 当前选中分类（保存 category_id 或可识别的 key）
			selectedCategoryId: '',
			// 当前选中索引，传给 goodTabs 的 active
			activeCategoryIndex: 0,
		};
	},
	onLoad(options) {
		this.searchVal = options.skuName || options.keyword || '';
		this.category_1_id = options.categoryId || '';
		this.level = options.level || 1;
		this.initNavBar();
		this.$nextTick(() => {
			this.getCategory();
			
		});
	},

	onReachBottom() {
		if (!this.loading && !this.loadingMore && this.hasMore && this.goodsList.length > 0) {
			this.loadMore();
		}
	},

	onPullDownRefresh() {
		this.page = 1;
		this.goodsList = [];
		this.hasMore = true;
		this.getGoodsList()
	},

	methods: {
		// 获取分类数据
		getCategory() {
			const params = {
				parent_id: this.level == 2 ? this.category_1_id : '',
				page: 1,
				page_size:1000
			};
			categoryApi(params).then(res => {
				if (res.code === 200) {
					const resData = res.data;
					this.categoryList = resData.categories || [];
					console.log(this.categoryList, '解密后的分类数据');
					
					// 默认选中第一个分类（如果有）
					if (this.categoryList.length > 0) {
						const first = this.categoryList[0];
						this.selectedCategoryId = first.category_id || first.id || first.value || '';
						this.activeCategoryIndex = 0;
					}
					this.getGoodsList();
				}
			}).catch(err => {
				console.error('分类数据请求失败：', err);
			});
		},
		initNavBar() {
			const systemInfo = uni.getSystemInfoSync();
			const menuButtonInfo = uni.getMenuButtonBoundingClientRect();
			this.statusBarHeight = systemInfo.statusBarHeight;
			this.menuButtonWidth = menuButtonInfo.width;
			this.menuButtonHeight = menuButtonInfo.height;
			this.navHeight = this.statusBarHeight + menuButtonInfo.height + 10;
		},

		handleSearch() {
			this.currentCategory = 0;
			this.page = 1;
			this.goodsList = [];
			this.getGoodsList();
		},
		getGoodsList(callback) {
			if ((this.loading || this.loadingMore) && this.page !== 1) return;

			if (this.page === 1) {
				this.loading = true;
				this.showLoadMore = false;
			} else {
				this.loadingMore = true;
				this.showLoadMore = true;
			}

			const params = {
				keyword: this.searchVal,
				category_1_id: this.level == 1 ? '':this.category_1_id,
				category_2_id: this.level == 2 ? this.selectedCategoryId : '',
				page: this.page,
				limit: this.pageSize
			};

			goodsListApi(params).then(res => {
				if (res.code === 200) {
					const resData = res.data;
					const newGoods = resData.products || [];
					this.goodsList = [...this.goodsList, ...newGoods];
					// 判断是否有更多数据
					if (newGoods.length < this.pageSize) {
						this.hasMore = false;
					}
				} else {
					this.hasMore = false;
				}
				this.loading = false;
				this.loadingMore = false;
				if (callback) callback();
			});
		},
	// 切换标签时调用：重置分页并加载对应分类的第1页
		onTabChange(payload) {
			const { tab, index } = payload || {};
			// 试图从 tab 对象解析分类 id
			const newId = (tab && (tab.category_id || tab.id || tab.value)) || '';
			this.selectedCategoryId = newId;
			this.activeCategoryIndex = typeof index === 'number' ? index : 0;
			this.goodsList = [];
			this.page = 1;
			// 重置分页与数据
			this.getGoodsList();
		},
		loadMore() {
			if ((this.loading || this.loadingMore) || !this.hasMore) return;
			this.page++;
			this.getGoodsList();
		},

		handleCategoryScroll(e) {
			this.scrollLeft = e.detail.scrollLeft;
		},

		navigateBack() {
			uni.navigateBack();
		},
		onDetail(goods) {
			uni.navigateTo({
				url: `/shopEx/jdShop/details/details?skuId=${goods.sku_id}`
			});
		}
	}
};
</script>

<style scoped lang="scss">
.goods-list-page {
	background-color: #f5f5f5;
	min-height: 100vh;
}

.navbar {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	background-color: #fff;
	z-index: 999;
}
.tab-list{
	position: fixed;
	top: var(--nav-height, 80px);
	left: 0;
	right: 0;
}
.nav-content {
	display: flex;
	align-items: center;
	height: 100%;
	padding: 0 10px;
}

.nav-back {
	width: 40px;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.nav-search {
	flex: 1;
	padding: 5px 0;
}

.search-container {
	display: flex;
	align-items: center;
	background-color: #f5f5f5;
	border-radius: 20px;
	height: 30px;
	padding: 0 15px;
}

.search-icon {
	margin-right: 8px;
}

.search-input {
	flex: 1;
	height: 100%;
	background-color: transparent;
	font-size: 14px;
	color: #333;
}

.nav-right-space {
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

/* 分类导航样式优化 */
.category-scroll-container {
	position: fixed;
	top: var(--nav-height, 89px);
	left: 0;
	right: 0;
	z-index: 998;
	background-color: #fff;
	/* 移除可能阻碍滚动的样式 */
	overflow: visible !important;
}

.category-scroll {
	width: 100%;
	height: 44px;
	/* 固定高度，确保滚动区域稳定 */
	padding: 0 15px;
	white-space: nowrap;
	/* 确保子元素不换行 */
	overflow-x: auto;
	/* 关键：启用硬件加速，提升滚动流畅度 */
	-webkit-overflow-scrolling: touch;
	/* iOS平滑滚动 */
	scroll-behavior: smooth;
	/* 平滑滚动动画 */
}

.category-bar {
	display: inline-flex;
	gap: 8px;
	height: 100%;
	/* 取消固定宽度，让内容自然撑开 */
}

.category-item {
	padding: 8px 16px;
	font-size: 15px;
	color: #666;
	white-space: nowrap;
	display: flex;
	flex-direction: column;
	align-items: center;
	transition: all 0.2s;
	/* 缩短过渡时间，提升响应感 */
	min-width: 80px;
	/* 增加点击区域，避免滚动时误触 */
	touch-action: manipulation;
}

.category-item.active {
	color: #e60012;
	font-weight: 600;
}

.category-item:not(.active):active {
	background-color: #fef5f5;
	border-radius: 20px;
}

.active-underline {
	width: 16px;
	height: 3px;
	background-color: #e60012;
	border-radius: 2px;
	margin-top: 4px;
}

.main-content {
	width: 100%;
	background-color: #f5f5f5;
}

.goods-container {
	padding: 10px;
	background-color: #f5f5f5;
	margin-top: -10rpx;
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

.empty-img {
	width: 100px;
	height: 100px;
	margin-bottom: 15px;
}

@keyframes rotate {
	0% {
		transform: rotate(0deg);
	}

	100% {
		transform: rotate(360deg);
	}
}

.goods-list {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
}

.goods-item {
	width: 49%;
	background-color: #fff;
	border-radius: 15px;
	overflow: hidden;
	margin: 10px 0 0;
	box-shadow: 0 2px 5px rgba(0, 0, 0, 0.03);
}


.goods-image {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.goods-info {
	padding: 0 10px;
	display: -webkit-box;
	text-overflow: ellipsis;
	align-items: center;
	overflow: hidden;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
}

.goods_text {
	/* flex: 1; */
	width: 100%;
	color: #212121;
	font-size: 15px;
	padding: 0 10px 0 0;
	text-overflow: ellipsis;
	/* white-space: nowrap; */
	align-items: center;
	overflow: hidden;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
}

.self-operated-tag {
	display: inline-block;
	width: 60px;
	height: 22px;
	margin-right: 10px;
	align-items: center;
	border-radius: 4px;
	line-height: 22px;
	font-size: 12px;
	text-align: center;
	opacity: 1;
	color: #fff;
	background: linear-gradient(270deg, #e61c2c 0%, #ff3d4d 100%);
}

.goods-brand {
	font-size: 12px;
	color: #666;
	display: block;
	margin-bottom: 5px;
}

.goods-name {
	font-size: 13px;
	color: #333;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.goods-category {
	font-size: 12px;
	color: #999;
	display: block;
	margin-top: 5px;
}

.remark {
	margin: 10px 0;
}

.goods_detail {
	padding: 0 20rpx 20rpx;
}

.goods-price-row {
	display: flex;
	align-items: center;
	margin-top: 5px;
}

.goods-price {
	color: #E61C2C;
	font-size: 18px;
	font-weight: 500;
}

.goods-origin-price {
	text-decoration: line-through;
	color: #999;
	font-size: 12px;
	margin-left: 8px;
}

.load-more {
	text-align: center;
	padding: 15px 0 30px;
	font-size: 14px;
	color: #999;
}
</style>