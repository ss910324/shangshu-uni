<template>
	<view class="home-page">
		<!-- 自定义京东风格导航栏 -->
		<JDNavBar title="自营购物" :showBack="true" />

		<!-- 顶部背景图：本地优先，远程兜底，均失败则隐藏 -->
		<image :src="staticUrl + '/images/jdShop/navBg.png'" mode="widthFix" class="background-image"
			@error="localBgError = true" />
		<!-- 搜索栏（固定顶部） -->
		<view class="search-bar" :style="{ top: navTop + 'px' }">
			<view class="search-container">
				<icon type="search" size="16" color="#999" class="search-icon"></icon>
				<input class="search-input" placeholder="搜索商品" v-model="searchVal" />
				<button class="search-btn" @click="searchGoods()">搜索</button>
			</view>
		</view>

		<!-- 主内容区 -->
		<view class="main-content" :style="{ top: (navTop + 40) + 'px' }">
			<!-- 轮播图（修复留白问题） -->
			<view class="banner-section">
				<swiper class="banner-swiper" indicator-dots indicator-color="rgba(255,255,255,0.5)"
					indicator-active-color="#fff" autoplay circular>
					<swiper-item>
						<!-- 关键修复：使用aspectFill模式并添加背景色兜底 -->
						<view class="banner-img-container">
							<image :src="staticUrl + '/images/jdShop/jd_banner.png'" mode="widthFix"
								class="background-image" @error="localBgError = true" />
						</view>
					</swiper-item>
				</swiper>
			</view>

			<!-- 分类导航（每页10个，两行五列） -->
			<view class="category-section">
				<!-- 分类滚动区域 -->
				<scroll-view class="category-scroll" scroll-x show-scrollbar="false" :scroll-left="scrollLeft"
					@scroll="handleScroll" scroll-with-animation :scroll-animation-duration="300">
					<!-- 动态计算总宽度 -->
					<view class="category-grid" :style="{ width: categoryGridWidth }">
						<!-- 分页容器 -->
						<view class="category-page" v-for="(page, pageIndex) in paginatedCategories" :key="pageIndex"
							:style="{ width: pageWidth + 'px' }">
							<!-- 每页10个分类（两行五列） -->
							<view class="category-item" v-for="(item, itemIndex) in page" :key="itemIndex"
								@click="searchGoods(item.category_id)">
								<view class="category-icon-wrap">
									<image :src="item.icon_url" class="category-icon" mode="aspectFill"></image>
								</view>
								<text class="category-text">{{ item.category_name }}</text>
							</view>
						</view>
					</view>
				</scroll-view>
			</view>
			<!-- 商品列表 -->
			<view class="goods-container" id="goodsContainer">
				<view class="goods-list">
					<view class="goods-item" v-for="(goods, goodsIndex) in goodsList" :key="goods.sku_id"
						@click="onDetail(goods)">
						<view class="goods-img-wrap">
							<image :src="goods.image_url" class="goods-image" mode="widthFix"></image>
						</view>
						<view class="goods-info">
							<view class="self-operated-tag">自营</view>
							{{ goods.sku_name }}
						</view>
						<view class="goods_detail">
							<view class="remark">
							</view>
							<view class="goods-price-row">
								<text class="goods-price">¥{{ goods.price }}</text>
								<text class="goods-price-sub">起</text>
							</view>
						</view>
					</view>
				</view>

				<!-- 加载状态提示 -->
				<view class="load-more" v-if="loading">
					<text>加载中...</text>
				</view>
				<view class="load-more" v-if="!hasMore && goodsList.length > 0 && !loading">
					<text>没有更多数据了</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
const app = getApp()
import { baseURL } from '@/common/comUrl.js'
import { baseImage } from '@/common/imgBaseUrl.js'
import { categoryApi, goodsListApi } from '../../api/jdShopApi.js'
import JDNavBar from '../../components/JDNavBar.vue'
import { getStatusBarHeight, getNavbarHeight } from '../../common/setting.js'
import { aesEncrypt, aesDecrypt } from '@/utils/common.js';
import { config } from '@/config.js';
export default {
	components: { JDNavBar },
	data() {
		return {
			baseImage: baseURL,
			staticUrl: baseImage,
			// 分类导航数据
			categoryList: [],
			categoryDots: [],
			currentDot: 0,
			scrollLeft: 0,
			pageSize: 10,
			categoryGridWidth: '100%',
			screenWidth: 375,
			paginatedCategories: [],
			pageWidth: 375,
			touchStartX: 0, // 触摸开始位置
			touchStartTime: 0, // 触摸开始时间,
			currentScrollLeft: 0, // 当前滚动位置

			// 轮播图数据
			banners: ['../static/images/jd_banner.png'],

			// 商品列表数据
			goodsList: [],
			page: 1, // 当前页码，初始为1
			goodsPageSize: 10, // 每页数量
			hasMore: true, // 是否有更多数据
			loading: false, // 是否正在加载
			imgPrefix: 'https://img13.360buyimg.com/n1/s500x550_',
			searchVal: '',
			// 导航安全区高度
			navTop: 0,
			navBarHeight: 44,
			// 顶部背景图加载失败兜底（本地优先、远程回退）
			localBgError: false,
			remoteBgError: false,
		};
	},

	onLoad() {
		// 获取屏幕宽度
		const systemInfo = uni.getSystemInfoSync();
		this.screenWidth = systemInfo.windowWidth;
		this.pageWidth = this.screenWidth;

		// 计算导航高度（状态栏 + 标题栏）
		try {
			const sbh = getStatusBarHeight();
			const nbh = getNavbarHeight();
			this.navTop = Number(sbh || 0) + Number(nbh || 44);
			this.navBarHeight = Number(nbh || 44);
		} catch (e) {
			this.navTop = 44;
			this.navBarHeight = 44;
		}

		// 初始化加载第1页数据
		this.loadGoodsData();
		this.getCategory();
	},

	// 页面触底时触发（核心触底加载逻辑）
	onReachBottom() {
		// 触发条件：不在加载中、有更多数据、已有商品数据
		if (!this.loading && this.hasMore && this.goodsList.length > 0) {
			this.page++; // 页码+1
			this.loadGoodsData(); // 加载下一页
		}
	},

	methods: {
		// 获取分类数据
		getCategory() {
			const params = {
				level: 1,
				page: 1,
				page_size:1000
			};
			categoryApi(params).then(res => {
				if (res.code === 200) {
					const resData = res.data;
					console.log(resData, '解密后的分类数据');
					this.banners = resData.banner || [];
					this.categoryList = resData.categories || [];
					this.initCategoryDots(); // 初始化分类分页
				}
			}).catch(err => {
				console.error('分类数据请求失败：', err);
			});
		},

		// 初始化分类分页
		initCategoryDots() {
			const total = this.categoryList.length;
			const pageCount = Math.ceil(total / this.pageSize);
			this.categoryDots = new Array(pageCount).fill(0);
			this.categoryGridWidth = `${pageCount * this.screenWidth}px`;

			// 分页处理
			this.paginatedCategories = [];
			for (let i = 0; i < pageCount; i++) {
				const start = i * this.pageSize;
				const end = start + this.pageSize;
				this.paginatedCategories.push(this.categoryList.slice(start, end));
			}
		},

		// 分类滚动监听
		handleScroll(e) {
			this.currentScrollLeft = e.detail.scrollLeft;
			// 更新指示点
			const currentPage = Math.round(e.detail.scrollLeft / this.screenWidth);
			if (this.currentDot !== currentPage) {
				this.currentDot = currentPage;
			}
		},

		// 分类滚动触摸结束处理
		handleTouchEnd(e) {
			const currentPage = Math.round(this.currentScrollLeft / this.screenWidth);
			const offset = this.currentScrollLeft - (currentPage * this.screenWidth);
			if (Math.abs(offset) > this.screenWidth * 0.2) {
				const targetPage = offset > 0 ? currentPage + 1 : currentPage - 1;
				if (targetPage >= 0 && targetPage < this.categoryDots.length) {
					this.switchCategoryPage(targetPage);
				} else {
					this.switchCategoryPage(currentPage);
				}
			} else {
				this.switchCategoryPage(currentPage);
			}
		},

		// 切换分类页
		switchCategoryPage(index) {
			this.scrollLeft = index * this.screenWidth;
			this.currentDot = index;
		},

		// 加载商品数据（核心分页逻辑）
		loadGoodsData(callback) {
			if (this.loading) return; // 避免重复请求
			const params = {
				page: this.page,
				limit: this.goodsPageSize
			}
			this.loading = true;
			goodsListApi(params).then(res => {
				if (res.code === 200) {
					const resData = res.data;
					const newGoods = resData.products || [];
					console.log(newGoods, '解密后的商品列表');

					// 合并新数据
					this.goodsList = [...this.goodsList, ...newGoods];

					// 判断是否有更多数据
					if (newGoods.length < this.goodsPageSize) {
						this.hasMore = false;
					}
				} else {
					this.hasMore = false;
				}
				this.loading = false;
				if (callback) callback();
			});
		},

		// 搜索商品
		searchGoods(categoryId) {
			if (categoryId) {
				uni.navigateTo({
					url: `/shopEx/jdShop/goodsList/goodsList?categoryId=${categoryId}&level=2`
				});
				this.searchVal = '';
			} else if (this.searchVal) {
				uni.navigateTo({
					url: `/shopEx/jdShop/goodsList/goodsList?skuName=${this.searchVal}`
				});
			} else {
				uni.navigateTo({
					url: `/shopEx/jdShop/goodsList/goodsList`
				});
			}
		},

		// 跳转详情页
		onDetail(item) {
			console.log(item, 12312);

			uni.navigateTo({
				url: `/shopEx/jdShop/details/details?skuId=${item.sku_id}`
			});
		},

		// 跳转到订单中心
		onOrder() {
			uni.navigateTo({
				url: `/shopEx/jdShop/order/order`
			});
		}
	}
};
</script>

<style lang="scss" scoped>
// 全局重置默认样式，消除潜在的边距影响

.home-page {
	position: relative;
	background-color: #f5f5f5;
	min-height: 100vh;
	// padding-top: 68px;
	/* 与搜索栏高度精确匹配 */
	margin: 0;
}

/* 搜索栏样式（固定顶部） */
.search-bar {
	position: absolute;
	/* 固定定位 */
	top: 0;
	left: 0;
	right: 0;
	z-index: 998;
	/* 低于导航栏（1000） */
	/* 确保在最上层 */
	display: flex;
	padding: 10px;
	box-shadow: none;
	/* 移除阴影避免视觉缝隙 */
	height: 54px;
	/* 固定高度，包含padding */
	box-sizing: border-box;
	border-bottom: none;
	/* 确保无底部边框 */
	outline: none;

	.order {
		display: flex;
		justify-content: center;
		align-items: center;
		color: #212121;
		font-size: 14px;
		padding: 0 10px;

		.icon_right {
			width: 22px;
			height: 22px;
			margin-right: 10px;
		}
	}
}

.search-container {
	flex: 1;
	display: flex;
	align-items: center;
	background-color: #f5f5f5;
	border-radius: 69px;
	padding: 8px 15px;
	margin-right: 10px;
	position: relative;
	border: 1px solid #f73949;
}

.background-image {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 260rpx;
	// height: 100%;
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
}

.search-icon {
	margin-right: 5px;
}

.search-input {
	flex: 1;
	font-size: 14px;
	background-color: transparent;
	height: 34px;
	line-height: 24px;
}

.search-btn {
	opacity: 1;
	background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
	color: #fff;
	height: 34px;
	line-height: 34px;
	padding: 0 18px;
	border-radius: 30px;
	font-size: 14px;
	position: absolute;
	right: -1px;
	z-index: 1000;
}

/* 主内容区样式 */
.main-content {
	width: 100%;
	height: 100%;
	position: absolute;
	/* 由脚本动态设置：top = navTop + 搜索栏高度(54px) */
	top: 0;
	margin-top: 0;
}

/* 轮播图样式（核心修复） */
.banner-section {
	width: 100%;
	overflow: hidden;
	padding: 10px;

	/* 确保轮播图顶部无间隙 */
}

.banner-swiper {
	width: 100%;
	max-height: 240px;
	/* 限制最大高度 */
	min-height: 120px;
	/* 限制最小高度 */
	border-radius: 5px;
	overflow: hidden;
}

/* 图片容器：解决图片加载前的留白问题 */
.banner-img-container {
	width: 100%;
	height: 100%;
	//	background-color: #f5f5f5;
	/* 加载前的占位背景色 */
	display: flex;
	align-items: center;
	justify-content: center;
}

/* 图片样式：确保铺满容器 */
.banner-img {
	width: 100%;
	height: 100%;
	object-fit: cover;
	/* 保持比例并铺满容器，裁剪多余部分 */
}

/* 分类导航样式 */
.category-section {
	background-color: #fff;
	margin: 0 0 10px 0;
	padding: 10px 0;
	height: 200px;
}

.category-scroll {
	width: 100%;
	height: 200px;
	white-space: nowrap;
	overflow: hidden;
	-webkit-overflow-scrolling: touch;

	::-webkit-scrollbar {
		display: none;
		/* 隐藏滚动条，仅视觉隐藏，手势仍可滚动 */
	}
}

.category-grid {
	display: inline-flex;
}

.category-page {
	width: 100%;
	display: flex;
	flex-wrap: wrap;
	box-sizing: border-box;
	flex-shrink: 0;
}

.category-item {
	width: 20%;
	/* 五列布局 */
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 10px 0;
	box-sizing: border-box;
}

.category-icon-wrap {
	width: 44px;
	height: 44px;
	border-radius: 50%;
	background-color: #f5f7fa;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 4px;
	overflow: hidden;
}

.category-icon {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.category-text {
	font-size: 12px;
	color: #333;
	text-align: center;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	width: 100%;
}

.dots-wrap {
	display: flex;
	justify-content: center;
	margin-top: 8px;
	padding: 5px 0 0;
}

.dot {
	width: 8px;
	height: 8px;
	border-radius: 50%;
	background-color: #ccc;
	margin: 0 4px;
	transition: all 0.3s;
}

.dot.active {
	background-color: #e60012;
	transform: scale(1.2);
}

/* 超值推荐样式 */
.recommend-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 12px 10px;
	background-color: #fff;
	margin-bottom: 20px;
}

.recommend-title {
	font-size: 16px;
	font-weight: bold;
	color: #e60012;
}

.recommend-sub {
	font-size: 12px;
	color: #999;
}

/* 商品列表样式 */
.goods-container {
	background-color: #f5f5f5;
	padding: 0 10px;
	margin-top: -20px;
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

.goods-img-wrap {
	height: 360rpx;
	margin-bottom: 20rpx;
	overflow: hidden;
}

.goods-image {
	/* 图片充满容器，保持比例 */
	width: 100%;
	height: 100%;
	object-fit: contain;
	/* 图片自适应容器，不拉伸 */
}

.goods-info {
	padding: 0 10px;
	display: -webkit-box;
	text-overflow: ellipsis;
	align-items: center;
	overflow: hidden;
	-webkit-box-orient: vertical;
	line-clamp: 2;
	/* standard property for compatibility */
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
	line-clamp: 2;
	/* standard property for compatibility */
	-webkit-line-clamp: 2;
}
.goods-price-sub{
	font-size: 18rpx;
	color: #E61C2C;
	margin-left: 2px;
	margin-top: 3px;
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

.goods-name {
	font-size: 13px;
	color: #333;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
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
	font-size: 11px;
	margin-left: 5px;
}

/* 加载更多样式 */
.load-more {
	text-align: center;
	padding: 15px 0 20px;
	font-size: 14px;
	color: #999;
}
</style>