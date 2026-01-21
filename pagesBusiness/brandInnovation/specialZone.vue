<template>
	<view class="special_zone">
		<image :src="imgUrl + '/images/pinchuang/icon_bg.png'" mode="widthFix" class="image_bg"></image>
		<!-- 头部信息 -->
		<view class="task_header flex"
			:style="{ paddingTop: '44px', backgroundColor: headerBgColor, transition: 'background-color 0.3s ease' }">
			<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
			<view class="header_text flex">品创中心</view>
		</view>
		<!-- 品创内容 -->
		<view class="special_cont" :style="'height:calc(100vh - ' + (topImg - 20) + 'px )'">
			<!-- 品创分类 -->
			<view class="pinchuang_kind flex">
				<view class="flex kind_item" :class="act == -1 ? 'active' : ''" @click.stop="onClickAll()">
					全部
				</view>
				<view class="flex kind_item" :class="act == index ? 'active' : ''" v-for="(item, index) in categoryList"
					:key="index" @click.stop="onClick(item, index)">
					{{ item.category_name_1 }}
				</view>
			</view>
			<scroll-view scroll-y class="scroll-Y" :style="'height:calc(100vh - ' + (kinbHeight + topImg + 40) + 'px);'"
				@scrolltolower="loadMore" scroll-with-animation enable-back-to-top>
				<view class="pin_shop_list">
					<view class="list_item flex" v-for="(item, index) in productList" :key="index">
						<image :src="item.sku_image_url" mode="aspectFill" class="left_img"></image>
						<view class="right_box">
							<view class="title_box">{{ item.sku_name }}</view>
							<view class="line_2 flex">
								<text class="flex">自营</text>
								<text class="flex">最高返{{ item.platform_price }}健康金</text>
							</view>
							<view class="bottom_box flex">
								<view class="bottom_left">
									<text class="text_1">￥</text>
									<text class="text_2">{{ item.platform_price }}</text>
									<text class="text_1">起</text>
								</view>
								<image :src="imgUrl + '/images/pinchuang/icon_1.png'" mode="" class="bottom_right"
									@click="goPage(item)">
								</image>
							</view>
						</view>
					</view>
				</view>
				<!-- 加载状态提示 -->
				<view class="load-more flex" v-if="productList.length > 0">
					<text v-if="loading">加载中...</text>
					<text v-else-if="!hasMore">没有更多数据了</text>
					<text v-else>上拉加载更多</text>
				</view>
			</scroll-view>
		</view>

	</view>
</template>

<script>
import {
	getBrandCategoryApi,
	getBrandProductApi
} from '../api/brand.js';
import {
	baseURL
} from '@/common/comUrl.js'
export default {
	data() {
		return {
			imgUrl: baseURL,
			topImg: 0,
			headHeigth: 0,
			categoryList: [],
			act: -1,
			classify_id: 0,
			kinbHeight: 0,
			productList: [],
			classify_id: '',
			page: 1,
			limit: 10,
			// 分页相关状态
			hasMore: true,
			loading: false,
			total: 0
		}
	},
	onReady() {
		//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'

		uni.createSelectorQuery().select('.task_header').boundingClientRect(data => {
			this.headHeigth = data.height
		}).exec()
		uni.createSelectorQuery().select('.image_bg').boundingClientRect(data => {
			this.topImg = data.height
		}).exec()
		uni.createSelectorQuery().select('.pinchuang_kind').boundingClientRect(data => {
			this.kinbHeight = data.height
		}).exec()
	},
	created() {
		this.getBrandCategory();
		this.getBrandProduct(0);
	},
	onShow() {

	},
	methods: {
		// 获取分类
		getBrandCategory() {
			let that = this
			getBrandCategoryApi().then(res => {
				if (res.code == 200) {
					that.categoryList = res.data;
					that.classify_id = res.data[0].category_id_1

				}
			});
		},
		onClickAll() {
			this.act = -1;
			this.classify_id = 0;
			this.page = 1;
			this.hasMore = true;
			this.productList = [];
			this.getBrandProduct(0);
		},
		onClick(item, index) {
			this.classify_id = item.category_id_1
			this.act = index
			// 重置分页状态
			this.page = 1
			this.limit = 10
			this.hasMore = true
			this.productList = []
			this.getBrandProduct(item.category_id_1)
		},
		goPage(item) {
			uni.navigateTo({
				url: `/shopEx/jdShop/details/details?skuId=${item.sku_id}`
			});
		},
		// 获取产品列表
		getBrandProduct(category_id_1, isLoadMore = false) {
			let that = this

			// 如果正在加载或没有更多数据，直接返回
			if (that.loading || (!isLoadMore && !that.hasMore)) {
				return;
			}

			// 设置加载状态
			that.loading = true;

			getBrandProductApi({
				classify_id: category_id_1,
				type: 0,
				page: that.page,
				limit: that.limit
			}).then(res => {
				// 处理返回数据
				if (res.code == 200) {
					// 更新总数据量
					that.total = res.data.total || 0;

					// 获取当前页数据
					const pageData = res.data.data || [];

					// 根据是否加载更多决定是替换还是拼接数据
					if (isLoadMore) {
						that.productList = that.productList.concat(pageData);
					} else {
						that.productList = pageData;
					}

					// 判断是否还有更多数据
					that.hasMore = that.productList.length < that.total;

					// 如果当前页没有数据，也认为没有更多数据
					if (pageData.length === 0) {
						that.hasMore = false;
					}
				}

				// 重置加载状态
				that.loading = false;
			}).catch(err => {
				console.error('获取产品列表失败:', err);
				that.loading = false;
			});
		},
		// 加载更多数据
		loadMore() {
			console.log('触发加载更多');
			// 如果还有更多数据且不在加载中，则加载下一页
			if (this.hasMore && !this.loading) {
				this.page++;
				this.getBrandProduct(this.classify_id, true);
			}
		},
		//返回数据
		onBack() {
			uni.switchTab({
				url: '/pages/index/index'
			});
		},
	}
}
</script>

<style lang="scss" scoped>
.special_zone {
	.image_bg {
		width: 100%;
		position: absolute;
		top: 0;
		left: 0;
		z-index: 0;
		height: 420rpx;
	}

	.task_header {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		color: #fff;
		z-index: 100;
		font-size: 36rpx;
		padding: 24rpx 20rpx;

		image {
			width: 40rpx;
			height: 40rpx;
		}

		text {
			margin: auto;
		}

		.header_text {
			width: 100%;
			justify-content: center;
			font-size: 36rpx;
		}
	}

	.special_cont {
		position: fixed;
		bottom: 0;
		width: 100%;
		left: 0;
		border-radius: 36rpx 36rpx 0 0;
		opacity: 1;
		background: #ffffff;
		padding: 30rpx;
	}

	.pinchuang_kind {
		overflow: visible;
		overflow-y: scroll;

		.kind_item {
			white-space: nowrap;
			// width: 160rpx;
			padding: 0 30rpx;
			height: 50rpx;
			border-radius: 170rpx;
			opacity: 1;
			background: #f7f7f7;
			margin-right: 20rpx;
			color: #999999;
			font-size: 26rpx;
		}

		.active {
			background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%) !important;
			color: #ffffff !important;
		}
	}

	.scroll-Y {
		margin-top: 20rpx;

		.pin_shop_list {
			.list_item {
				.left_img {
					width: 200rpx;
					height: 200rpx;
					margin-right: 20rpx;
				}

				.right_box {
					width: 68%;

					.title_box {
						width: 100%;
						white-space: nowrap; //禁止换行
						overflow: hidden;
						text-overflow: ellipsis; //...

					}

					.line_2 {
						margin: 16rpx 0 30rpx 0;

						text:nth-child(1) {
							padding: 0 15rpx;
							height: 36rpx;
							border-radius: 8rpx;
							opacity: 1;
							border: 1.6rpx solid #e61c2c;
							background: #ffedef;
							color: #e61c2c;
							font-size: 24rpx;
							margin-right: 20rpx;
						}

						.text_2 {
							width: 100%;
							white-space: nowrap;
							overflow: hidden;
							text-overflow: ellipsis;
							margin-right: 20rpx;
						}

						text:nth-child(2) {
							padding: 0 15rpx;
							height: 36rpx;
							border-radius: 8rpx;
							opacity: 0.8;
							border: 1.6rpx solid #ffe6b0;
							background: #fff3d9;
							color: #963d1a;
							font-size: 24rpx;
						}
					}

					.bottom_box {
						width: 100%;
						height: 68rpx;
						border-radius: 68rpx;
						opacity: 1;
						padding: 0 18rpx;
						background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
						position: relative;

						.bottom_left {
							text {
								color: #ffffff;
							}

							.text_1 {
								font-size: 24rpx;
							}

							.text_2 {
								font-size: 32rpx;
								font-weight: bold;
							}
						}

						.bottom_right {
							position: absolute;
							right: -1px;
							top: 0;
							width: 190rpx;
							height: 68rpx;
						}
					}

				}

			}
		}
	}

	// 加载状态提示样式
	.load-more {
		justify-content: center;
		align-items: center;
		height: 80rpx;
		color: #999999;
		font-size: 28rpx;
		margin-bottom: 20rpx;
	}

}
</style>