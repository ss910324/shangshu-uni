<template>
    <div>
		<goodTabs :tabs="categoryList" :active="activeCategoryIndex" @change="onTabChange"></goodTabs>
			<!-- 商品列表（改为 scroll-view 以支持组件内上拉触底加载） -->
			<scroll-view class="goods-container" scroll-y="true" :scroll-top="scrollTop" @scrolltolower="handleScrollToLower" lower-threshold="350">
				<view class="goods-list" v-if="goodsList.length > 0">
					<view class="goods-item" v-for="(goods, goodsIndex) in goodsList" :key="goods.sku_id"
						@click="onDetail(goods)">
						<view class="goods-img-wrap">
							<image :src="goods.image_url" class="goods-image" mode="widthFix"></image>
						</view>
						<view class="goods-info">
							<view v-if="goods.selfSellType == 1" class="self-operated-tag">自营</view>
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
                <view class="empyt" v-else>该分类下暂无商品</view>
				<!-- 加载状态提示 -->
				<view class="load-more" v-if="loading">
					<text>加载中...</text>
				</view>
				<view class="load-more" v-if="!hasMore && goodsList.length > 0 && !loading">
					<text>没有更多数据了</text>
				</view>
			</scroll-view>
    </div>
</template>

<script>
import goodTabs from '../goodTabs/goodTabs.vue'
import { categoryApi, goodsListApi } from '../../shopEx/api/jdShopApi'
export default {
    components: {
        goodTabs
    },
    data() {
        return {
            categoryList: [],
            // 商品列表数据
			goodsList: [],
			page: 1, // 当前页码，初始为1
			goodsPageSize: 10, // 每页数量
			hasMore: true, // 是否有更多数据
			loading: false, // 是否正在加载
			// 当前选中分类（保存 category_id 或可识别的 key）
			selectedCategoryId: '',
			// 当前选中索引，传给 goodTabs 的 active
			activeCategoryIndex: 0,
			// scroll-view 当前滚动位置（初始化以避免未定义绑定）
			scrollTop: 0,
		};
    },
    created() {
        this.getCategory();
    },
    mounted() {

    },
    onReachBottom() {
		// 触发条件：不在加载中、有更多数据、已有商品数据
		if (!this.loading && this.hasMore && this.goodsList.length > 0) {
			this.page++; // 页码+1
			this.loadGoodsData(); // 加载下一页
		}
	},
	onLoad(options) {

		this.getCategory();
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
					// 默认选中第一个分类（如果有）
					if (this.categoryList.length > 0) {
						const first = this.categoryList[0];
						this.selectedCategoryId = first.category_id || first.id || first.value || '';
						this.activeCategoryIndex = 0;
					}
					// 获取商品数据
					this.resetAndLoadGoods();
				}
			}).catch(err => {
				console.error('分类数据请求失败：', err);
			});
		},
		// 加载商品数据（核心分页逻辑）
		loadGoodsData(callback) {
			if (this.loading) return; // 避免重复请求
			const params = {
				page: this.page,
				limit: this.goodsPageSize,
				category_1_id: this.selectedCategoryId || (this.categoryList.length > 0 ? this.categoryList[0].category_id : '')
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
			}).catch(err => {
				console.error('商品列表请求失败：', err);
				this.loading = false;
				this.hasMore = false;
			});
		},

		// 切换标签时调用：重置分页并加载对应分类的第1页
		onTabChange(payload) {
			const { tab, index } = payload || {};
			// 试图从 tab 对象解析分类 id
			const newId = (tab && (tab.category_id || tab.id || tab.value)) || '';
			this.selectedCategoryId = newId;
			this.activeCategoryIndex = typeof index === 'number' ? index : 0;
			// 重置分页与数据
			this.resetAndLoadGoods();
		},

		// 重置分页数据并加载
		resetAndLoadGoods() {
			this.page = 1;
			this.goodsList = [];
			this.hasMore = true;
			this.loading = false;
			this.loadGoodsData();
		},
			// scroll-view 触底回调
			handleScrollToLower() {
				if (!this.loading && this.hasMore) {
					this.page++;
					this.loadGoodsData();
				}
			},
        // 跳转详情页
		onDetail(item) {
			console.log(item, 12312);

			uni.navigateTo({
				url: `/shopEx/jdShop/details/details?skuId=${item.sku_id}`
			});
		},
    },
}
</script>

<style lang='scss' scoped>
/* 商品列表样式 */
.goods-container {
	background-color: #f5f5f5;
	padding: 0 10px;
	margin-top: -20rpx;
	/* 为了让组件内 scroll-view 可滚动，需要给容器固定高度（或外部传入高度） */
	height: calc(100vh - 140rpx);
}

.goods-list {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
}

.goods-item {
	width: 49%;
	background-color: #fff;
	border-radius: 20rpx;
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
.goods-price-sub{
	font-size: 18rpx;
	color: #E61C2C;
	margin-left: 2px;
	margin-top: 3px;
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
.empyt{
    font-size: 26rpx;
color: #999;
text-align: center;
line-height: 80px;
}
</style>