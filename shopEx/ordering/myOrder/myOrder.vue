<template>
	<view class="ordering-my-order">
		<view class="order-tab">
			<my-tab :data="tabs" :currentIndex="currentIndex" @onSelectedTabs="onSelectedTabs"></my-tab>
			<span style="height: 1rpx; width: 100%;overflow: hidden; display: block; clear: both;">1</span>
			<Empty v-if="noData && list.length == 0"></Empty>
			<view class="list" v-else>
				<view class="row" v-for="(item, index) in list" :key="index">
					<view class="top">订单号：{{ item.order_number }}</view>
					<view class="item flex aItem-center" v-for="(aitem, aindex) in item.products" :key="aindex">
						<view class="img">
							<image :src="aitem.imageUrl" mode="aspectFill"></image>
						</view>
						<view class="demo flex-1">
							<view class="name">{{ aitem.productName }}</view>
							<view class="det">{{ aitem.config }}</view>
						</view>
						<view class="price-num">
							<view class="price"> ¥ {{ aitem.selPrice }}</view>
							<view class="num">x{{ aitem.quantity }}杯</view>
						</view>
					</view>
					<view class="item">
						<view class="totalPrice">合计¥{{item.pay_price}}</view>
					</view>
					<view class="bottom">
						<button :plain="true" type="primary" size="mini" @click="deleteOrder(item)"
							v-if="item.status === 0">
							取消订单
						</button>
						<button :plain="true" type="primary" size="mini" @click="onDetails(item)"
							v-if="item.status === 0">
							去支付
						</button>
						<button :plain="true" type="primary" size="mini" @click="onDetails(item)" v-else>
							查看详情{{ item.refund_status?' 有退款':'' }}
						</button>
					</view>
				</view>
				<!-- 加载更多提示（动态控制状态） -->
				<uni-load-more :status="isLoading ? 'loading' : (nomore ? 'noMore' : 'more')"
					:show-icon="true"></uni-load-more>
			</view>
		</view>
	</view>
</template>

<script>
	import MyTab from '../../components/my-tab/my-tab.vue';
	import Empty from '../../components/Empty/Empty.vue';
	const app = getApp()
	export default {
		components: {
			Empty,
			MyTab
		},
		data() {
			return {
				brandCode: '',

				// isEmpty: false,

				tabs: ['全部', '待支付', '已支付', '已完成', '已取消'],
				currentIndex: 0,

				list: [],
				pagenum: 1,
				pageSize: 10,
				total: 0,
				lastPage: 0,
				isLoading: false, // 加载状态锁（防止重复请求）
				nomore: false, // 是否无更多数据
				nodata: false, // 是否第一页就无数据
			}
		},
		onLoad(options) {
			this.brandCode = options.brandCode || ''
			this.currentIndex = options.status ? Number(options.status) : 0
		},

		onShow() {
			this.resetPage();
			this.getOrderList()
		},
		onPullDownRefresh: function() {
			this.resetPage();
			this.getOrderList().then(() => {
				uni.stopPullDownRefresh(); // 结束下拉刷新动画
			});
		},
		onReachBottom: function() {
			// 有更多数据且不在加载中，才加载下一页
			if (!this.nomore && !this.isLoading) {
				this.pagenum += 1;
				this.getOrderList();
			}
		},
		methods: {
			// 重置分页状态（用于切换标签、下拉刷新）
			resetPage() {
				this.pagenum = 1;
				this.list = [];
				this.nomore = false;
				this.noData = false;
			},
			deleteOrder(order) {
				var that = this
				uni.showModal({
					title: '提示',
					content: '确定要取消订单吗？',
					success: (res) => {
						if (res.confirm) {
							app.post('three.ApiFood/cancelOrder', {
								order_id: order.id
							}, res => {
								if (res.code == 200) {
									that.getOrderList()
								}
							});
						}
					}
				});

			},
			onSelectedTabs(index) {
				this.currentIndex = index;
				this.resetPage(); // 切换标签时重置分页
				this.getOrderList();
			},

			onDetails(data) {
				uni.navigateTo({
					url: '/shopEx/ordering/orderDetails/orderDetails?order_id=' + data.id
				})
			},


			// 获取订单列表（核心分页逻辑）
			getOrderList() {
				// 防止重复请求
				if (this.isLoading || this.nomore) {
					return Promise.resolve(); // 方便下拉刷新结束动画
				}

				// 标记加载中
				this.isLoading = true;

				// 状态映射（全部/待支付/已支付等）
				const stMap = {
					0: '-1', // 全部
					1: 0, // 待支付
					2: 1, // 已支付
					3: 2, // 已完成
					4: 5 // 已取消
				};
				const st = stMap[this.currentIndex];

				return new Promise((resolve) => {
					app.post('three.ApiFood/myOrder', {
						status: st,
						brandCode: this.brandCode,
						pageNum: this.pagenum,
						pageSize: this.pageSize,
					}, res => {
						// 无论成功失败，都结束加载状态
						this.isLoading = false;
						resolve();

						if (res.code === 200) {
							const {
								data = [], // 当前页订单数据
									current_page = 1, // 当前页码
									last_page = 0, // 最后一页页码
									total = 0 // 总条数
							} = res.data || {};

							// 更新分页信息
							this.total = total;
							this.lastPage = last_page;

							// 处理列表数据
							if (current_page === 1) {
								// 第一页：直接替换数据
								this.list = data;
								// 第一页无数据 → 显示空状态
								this.nodata = data.length === 0;
							} else {
								// 非第一页：追加数据（避免重复追加）
								if (current_page === this.pagenum && data.length > 0) {
									this.list = [...this.list, ...data];
								}
							}

							// 判断是否还有更多数据
							this.nomore = current_page >= last_page;

						} else {
							// 接口返回错误
							if (this.pagenum === 1) {
								// 第一页加载失败 → 显示空状态
								this.list = [];
								this.nodata = true;
							}
							uni.showToast({
								title: res.message || '获取订单失败',
								icon: 'none'
							});
						}
					}, err => {
						// 网络请求失败
						this.isLoading = false;
						resolve();
						if (this.pagenum === 1) {
							this.list = [];
							this.nodata = true;
						}
						uni.showToast({
							title: '网络异常，请重试',
							icon: 'none'
						});
					});
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
	.ordering-my-order {
		.list {
			padding: 10px;

			.row {
				background-color: #FFFFFF;
				border-radius: 15px;
				margin-bottom: 5px;
				padding: 0 10px;
			}

			.top {
				padding: 10px 0;
				border-bottom: 1px solid rgba(0, 0, 0, 0.1);
			}

			.item {
				padding: 10px 0;

				.img {
					width: 60px;
					height: 60px;
					overflow: hidden;
					border-radius: 3px;

					image {
						display: block;
						width: 60px;
						height: 60px;
					}
				}

				.demo {
					padding-left: 10px;

					.det {
						padding-top: 5px;
						color: #666666;
						font-size: 12px;
					}
				}

				.price-num {
					.price {
						font-size: 16px;
						font-weight: 600;
						color: #121212;
					}

					.num {
						padding-top: 5px;
						text-align: right;
						color: #666666;
						font-size: 12px;
					}
				}

				.totalPrice {
					color: #E61C2C;
					font-weight: bolder;
				}
			}

			.bottom {
				padding: 10px 0;
				border-top: 1px solid rgba(0, 0, 0, 0.1);
				text-align: right;

				button[type='primary'][plain] {
					border: 1px solid #E61C2C;
					color: #E61C2C;
					vertical-align: middle;
					border-radius: 140rpx;
					margin: 0 10rpx;
				}
			}
		}
	}
</style>