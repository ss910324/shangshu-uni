<template>
	<view class="shop">
		<view class="shop-tabs">
			<view v-for="(item, index) in tabs" :key="index" class="shop-tabs-item"
				:class="{ 'shop-tabs-item-active': item.id === titleActive }"
				@click="changeTab(item.id, 'titleActive')">
				<text>{{ item.name }}{{ item.id==2?'('+item.count+')'||0 :''}}</text>
				<view v-if="item.id === titleActive" class="shop-tabs-item-line"></view>
			</view>

		</view>
		<view class="shop-search">
			<uni-search-bar v-model="storeName" cancelButton="none" clearButton="none" bgColor="#FAFAFA"
				@confirm="search" @input="input" placeholder="搜索店铺"></uni-search-bar>
			<button class="shop-search-btn" @click="search">搜索</button>
		</view>
		<view class="shop-select">
			<text class="shop-select-item" v-for="(item, index) in selectList" :key="index"
				:class="{ 'shop-select-item-active': item.id === storeTypeActive }"
				@click="storeTypeChangeTab(item.id)">{{ item.name }}({{ item.count|| 0 }})</text>
		</view>
		<!-- <view class="shop-filter" v-if="titleActive !== 1">
			<view>
				<text class="shop-filter-item" v-for="(item, index) in filterList" :key="index"
					:class="{ 'shop-select-item-active': item.id === dateTypeActive }"
					@click="changeTab(item.id, 'dateTypeActive')">{{ item.name }}</text>
			</view>
			<text class="shop-filter-tip" v-if="false">推广消费分：53</text>
		</view> -->
		<view class="shop-count-conten" v-if="titleActive == 1">
			<view class="activate-time">倒计时：{{ countdownText }}
				<uni-icons type="help" size="20" @click="helpActivate" color="#ff8d1a"></uni-icons>
			</view>
			<view class="shop-count">
				<view>
				<text>{{ storeTypeActive == 1?myStoreCount.total_commission_money:myStoreCountLine.total_commission_money}}</text>
				<text>店铺消费分</text>
			</view>
			<view>
				<text>{{ storeTypeActive == 1?myStoreCount.total_pay_money:myStoreCountLine.total_pay_money}}</text>
				<text>店铺销售额</text>
			</view>
			<view  v-if="storeTypeActive == 1">
				<text>{{myStoreCount.level_performance}}</text>
				<text>月绩效考核</text>
			</view>
			</view>
			
		</view>
		<view class="shop-list" v-if="shopList.length > 0">
			<view v-for="(item, index) in shopList" :key="index" class="shop-list-item">
				<view class="shop-list-item-left">
					<!-- <view class="shop-list-item-img">
                            <image :src="baseURL + item.url" mode="aspectFill"></image>
                        </view> -->
					<view class="shop-list-item-info">
						
						<view class="shop-list-item-name">
							<text :class="['name-tag', item.type==2?'group':'']">{{ item.type==1?'外卖':item.type==2?'团购':'商户' }}</text>
							<text>{{ titleActive==2?item.store_name:item.store.store_name }}</text>
						</view>
						<view class="shop-list-item-score">
							<text class="color-999">店铺消费分总计：</text>{{ item.total_commission_money }}
						</view>
						<view class="shop-list-item-score">
							<text class="color-999">店铺销售额：</text>{{ item.total_pay_money }}
						</view>
					</view>
				</view>
				<view class="primary-btn" v-if="titleActive == 2" @click="toClaim(item)">去认领</view>
				<view class="primary-btn mt-30" v-if="titleActive == 1" @click="toDetail(item)">详情</view>
				<view class="reward" v-if="titleActive != 2">推广佣金{{ (item.level_ratio * 100).toFixed(2) || 0 }}%</view>
			</view>
			<view class="footer-tip" v-if="titleActive == 2">
				<text>可认领名额</text>
				<text class="footer-num">{{ myStoreCount.available_num }}</text>
			</view>
		</view>
		<view class="shop-list-no-data" v-else>
			<o-empty text="暂无店铺" bg="#f7f7f7"></o-empty>
		</view>
		<tabbar :current="currentTab" @change="onTabChange"></tabbar>
		<fab></fab>
	</view>
</template>
<script>
import tabbar from '../../components/tabbar/tabbar.vue'
import fab from '../../components/fab/index.vue'
import {
	baseURL
} from '../../utils/index.js'
import oEmpty from '../../components/o-empty/components/o-empty/o-empty.vue'
import {
	storeList, myClaimStoreApi, claimStoreCount, myClaimStoreCount
} from '../../api/business.js'
const app = getApp();
export default {
	components: {
		tabbar,
		fab,
		oEmpty
	},
	data() {
		return {
			baseURL: baseURL,
			currentTab: 3,
			tabs: [
				{
					name: '待认领门店',
					count: 0,
					id: 2
				}, {
					name: '我的门店',
					count: 0,
					id: 1
				},
				// {
				// 	name: '团队关联店铺',
				// 	count: 0,
				// 	id: 3
				// },
			],
			selectList: [{
				name: '全部',
				count: 0,
				id: 0
			},
			{
				name: '外卖',
				count: 0,
				id: 1
			},
			{
				name: '团购',
				count: 0,
				id: 2
			},
				// {
				// 	name: '联盟商家',
				// 	id: 3
				// },
			],
			// filterList: [{
			// 	name: '全部',
			// 	id: 0
			// },
			// {
			// 	name: '今日',
			// 	id: 1
			// },
			// {
			// 	name: '本月',
			// 	id: 2
			// },
			// ],
			titleActive: 2,
			storeTypeActive: 0,
			dateTypeActive: 0,
			reward: 10,
			storeName: '',
			page: 1,
			limit: 10,
			hasMore: false,
			loading: false,
			_searchTimer: null,
			_claiming: false,
			shopList: [],
			myStoreCount: {}, // 我的门店统计
			claimSCount: 0,   // 待认领门店统计
			myStoreCountLine:{}, // 倒计时（显示剩余天/小时）
			countdownText: '--',
			_countdownTimer: null,
		}
	},
	onLoad() {
		this.hasMore = true;
		this.getShopList();
	},
	onShow() {
		this.getStoreCounts()
	},
	onUnload() {
		if (this._countdownTimer) {
			clearInterval(this._countdownTimer);
			this._countdownTimer = null;
		}
	},
	onReachBottom() {
		this.lower()
	},
	onPullDownRefresh() {
		this.page = 1;
		this.hasMore = true;
		this.getShopList();
	},
	methods: {
		_parseDateTime(value) {
			if (!value) return NaN;
			// 兼容 iOS/Safari：将 yyyy-mm-dd hh:mm:ss 转为 yyyy/mm/dd hh:mm:ss
			if (typeof value === 'string') {
				return new Date(value.replace(/-/g, '/')).getTime();
			}
			return new Date(value).getTime();
		},
		_updateCountdown() {
			const startTs = this._parseDateTime(this.myStoreCount.cycle_start_time);
			const endTs = this._parseDateTime(this.myStoreCount.cycle_end_time);
			if (!startTs || !endTs || Number.isNaN(startTs) || Number.isNaN(endTs)) {
				this.countdownText = this.myStoreCount.activate_time || '--';
				return;
			}

			const nowTs = Date.now();
			const effectiveNow = Math.max(nowTs, startTs);
			let remainMs = endTs - effectiveNow;
			if (remainMs <= 0) {
				this.countdownText = '已结束';
				return;
			}

			const hourMs = 60 * 60 * 1000;
			const dayMs = 24 * hourMs;
			const days = Math.floor(remainMs / dayMs);
			const hours = Math.floor((remainMs % dayMs) / hourMs);
			this.countdownText = `${days}天${hours}小时`;
		},
		_startCountdown() {
			// 只有在“我的门店”tab展示倒计时
			if (this.titleActive !== 1) return;
			if (this._countdownTimer) {
				clearInterval(this._countdownTimer);
				this._countdownTimer = null;
			}
			this._updateCountdown();
			// 倒计时只展示天/小时，按分钟刷新即可
			this._countdownTimer = setInterval(() => {
				this._updateCountdown();
			}, 60 * 1000);
		},
		search() {
			// 点击搜索或防抖触发的搜索入口
			this.page = 1;
			this.hasMore = true;
			this.getShopList();
		},
		input() {
			// 防抖：输入时不立即发起请求，等待 500ms
			if (this._searchTimer) clearTimeout(this._searchTimer);
			this._searchTimer = setTimeout(() => {
				this.page = 1;
				this.hasMore = true;
				this.getShopList();
			}, 500);
		},
		// 滚动到底部加载更多
		lower() {
			if (!this.loading && this.hasMore) {
				this.getShopList(true);
			}
		},
		// 滚动到顶部（下拉刷新）
		upper() {
			this.page = 1;
			this.hasMore = true;
			if (!this.loading) {
				this.getShopList();
			}
		},
		onTabChange(index) {
			this.currentTab = index;
		},
		// 切换tab
		changeTab(id, type) {
			if (this[type] === id) return; // 相同状态不重复请求
			this[type] = id;
			// 切换tab时重置状态
			this.page = 1;
			this.hasMore = true;
			if(this.titleActive==2){
				this.selectList=[{
						name: '全部',
						count: 0,
						id: 0
					},
					{
						name: '外卖',
						count: 0,
						id: 1
					},
					{
						name: '团购',
						count: 0,
						id: 2
					}]
			}else{
				this.selectList=[{
						name: '美团门店',
						id: 1
					},
					{
						name: '线下门店',
						id: 2
					},
				]
			}
			this.storeTypeActive=this.selectList[0].id
			this.getShopList();
			this.getStoreCounts();
		},
		// 切换店铺类型tab
		storeTypeChangeTab(id) {
			this.storeTypeActive = id;
			// 切换tab时重置状态
			this.page = 1;
			this.hasMore = true;
			this.getShopList();
		},
		// 获取店铺列表
		getShopList(isLoadMore = false) {
			// 如果正在加载或（不是加载更多且没有更多数据），直接返回
			if (this.loading || (!isLoadMore && !this.hasMore)) return;
			if (this.titleActive == 1) {
				myClaimStoreApi({
					session_id: app.globalData.session_id,
					page: isLoadMore ? this.page + 1 : 1,
					limit: this.limit,
					store_name: this.storeName, // 门店名称
					store_type: this.storeTypeActive, // 1外卖,2团购
				}).then(res => {
					uni.stopPullDownRefresh();
					if (res && res.code == 200 && res.data && Array.isArray(res.data.list)) {
						if (isLoadMore) {
							this.shopList = this.shopList.concat(res.data.list);
							this.page = res.data.meta.current_page || (this.page + 1);
						} else {
							this.shopList = res.data.list || res.data.data || [];
							this.page = 1;
						}
						// 计算是否还有更多数据：优先使用 last_page，如果没有则用 total 估算
						const lastPage = res.data.meta.last_page || Math.ceil((res.data.meta.total || this.shopList.length) / this.limit);
						const currentPage = res.data.meta.current_page || (isLoadMore ? this.page + 1 : 1);
						this.hasMore = currentPage < lastPage;
					} else {
						uni.showToast({ title: (res && res.message) || '获取店铺失败', icon: 'none' });
					}
				}, () => {
					uni.showToast({ title: '网络异常', icon: 'none' });
				});
			} else if (this.titleActive == 2) {
				this.loading = true;
				const pageToRequest = isLoadMore ? this.page + 1 : 1;
				try { uni.showLoading({ title: '加载中...', mask: true }); } catch (e) { }
				const params = {
					session_id: app.globalData.session_id,
					page: pageToRequest,
					limit: this.limit,
					store_name: this.storeName, // 门店名称
					store_type: this.storeTypeActive, // 0全部，1外卖,2团购，3加盟店
				};
				storeList(params).then(res => {
					uni.stopPullDownRefresh();
					try { uni.hideLoading(); } catch (e) { }
					this.loading = false;
					if (res && res.code == 200 && res.data && Array.isArray(res.data.list)) {
						if (isLoadMore) {
							this.shopList = this.shopList.concat(res.data.list);
							this.page = res.data.meta.current_page || pageToRequest;
						} else {
							this.shopList = res.data.list || res.data.data || [];
							this.page = 1;
						}
						// 计算是否还有更多数据：优先使用 last_page，如果没有则用 total 估算
						const lastPage = res.data.meta.last_page || Math.ceil((res.data.meta.total || this.shopList.length) / this.limit);
						const currentPage = res.data.meta.current_page || pageToRequest;
						this.hasMore = currentPage < lastPage;
					} else {
						uni.showToast({ title: (res && res.message) || '获取店铺失败', icon: 'none' });
					}
				}, () => {
					this.loading = false;
					uni.showToast({ title: '网络异常', icon: 'none' });
				});
			}
		},
		// 去详情
		toDetail(item) {
			uni.navigateTo({
				url: `/pagesBusiness/business/shop/shopDetail?store_code=${item.store.store_code}&store_type=${item.store.type}&store_name=${item.store.store_name}`,
			});
		},
		// 去认领
		toClaim(item) {
			const that = this
			if (this._claiming) return;
			this._claiming = true;
			const params = {
				session_id: app.globalData.session_id,
				store_code: item.store_code,
			};
			app.post('/api/agent/business/businessClaim', params, function (res) {
				console.log(res, 'businessClaim');
				if (res.code == 200 || res.code == 1) {
					uni.showToast({
						title: '认领成功',
						icon: 'success'
					})
					setTimeout(() => {
						that._claiming = false;
						// 认领成功后重新加载列表并重置分页
						that.page = 1;
						that.hasMore = true;
						that.getShopList();
					}, 600);

				} else if (res && res.code == 8009) {
					uni.showToast({ title: (res && res.message), icon: "none" });
					that._claiming = false;
					setTimeout(() => {
						uni.navigateTo({
							url: "/pagesBusiness/business/index/completeProfile",
						});
					}, 600);
				} else {
					that._claiming = false;
					console.log(res.message, 'res.message');

					uni.showToast({ title: (res && res.message) || '认领失败', icon: 'none' });
				}
			}, () => {
				that._claiming = false;
				uni.showToast({ title: '网络异常', icon: 'none' });
			});
		},
		getStoreCounts() {
			if(this.titleActive==1){
			myClaimStoreCount({ store_type: 1 }).then(res => {
				if (res && res.code == 200) {
					this.myStoreCount = res.data
					this.selectList[0].count = res.data.store_total_count;
					this._startCountdown();
					
				}
			})
			myClaimStoreCount({ store_type: 2 }).then(res => {
				if (res && res.code == 200) {
					this.myStoreCountLine = res.data
					this.selectList[1].count = res.data.store_total_count;
				}
			})
			}
			
		
			if(this.titleActive==2){
				claimStoreCount({ store_type: this.storeTypeActive }).then(res => {
					if (res && res.code === 200) {
						this.$set(this.tabs[0], 'count', res.data.store_total_count);
						this.selectList[0].count = res.data.store_total_count;
						this.selectList[1].count = res.data.wai_store_count;
						this.selectList[2].count = res.data.tuan_store_count;
						this.myStoreCount.available_num = res.data.available_num;
					}
				})
			}
		},
		helpActivate() {
			uni.showModal({
				title: '激活说明',
				content: '店铺激活后，才能开始计算消费分和销售额，请尽快完成店铺认领和激活流程。',
				showCancel: false,
				confirmText:'我知道了',
				confirmColor:'#e61c2c',
			});
		}
	}

}
</script>
<style scoped lang="scss">
@import '../../static/style/common.css';

:deep(.uni-searchbar__box) {
	border: 2rpx solid #f5f5f5 !important;
	height: 68rpx;
}

.shop {
	height: 100%;
	background: #f7f7f7;
	font-size: 28rpx;
	line-height: 1;
	padding-bottom: 140rpx;

	.shop-tabs-item {
		flex: 1;
		text-align: center;
	}

	&-tabs {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0 34rpx;
		height: 88rpx;
		background: #fff;
		color: #999999;
	}

	.shop-tabs-item-active {
		position: relative;
		color: #212121;
		font-size: 30rpx;
	}

	.shop-tabs-item-line {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		bottom: -16rpx;
		margin-top: 10rpx;
		width: 36rpx;
		height: 6rpx;
		border-radius: 36rpx;
		opacity: 1;
		background: #e61c2c;
	}

	&-search {
		position: relative;
		background: #fff;

		&-btn {
			position: absolute;
			right: 40rpx;
			top: 16rpx;
			color: #e61c2c;
			font-size: 28rpx;
		}
	}

	&-select {
		display: flex;
		justify-content: space-between;
		gap: 20rpx;
		text-align: center;
		align-items: center;
		padding: 0 34rpx;
		padding-bottom: 20rpx;
		background: #fff;
		color: #999999;

		&-item {
			text-align: center;
			line-height: 42rpx;
			width: 200rpx;
			height: 42rpx;
			border-radius: 8rpx;
			opacity: 1;
			background: #f7f7f7;
			font-size: 26rpx;
			flex: 1;
		}


	}
.shop-count-conten{
		height: 200rpx;
		border-radius: 16rpx;
		margin: 20rpx 30rpx;
		box-sizing: border-box;
		padding: 20rpx;
		opacity: 1;
		background: #ffffff;
		.activate-time{
			display: flex;
			justify-content: flex-end;
			align-items: center;
			text-align: right;
			color: #ff8d1a;
			font-size: 24rpx;
			margin-bottom: 10rpx;
		}
	}

	.shop-count{
		display: flex;
		justify-content: space-between;
		align-items: center;
		
		
		
		gap: 20rpx;
		>view{
			display: flex;
			flex: 1;
			flex-direction: column;
			justify-content: center;
			align-items: center;
			gap: 20rpx;
			text-align: center;
			height: 116rpx;
			border-radius: 12rpx;
			opacity: 1;
			background: #fafafa;
		}
	}
	&-filter {
		padding: 20rpx 30rpx 0;
		display: flex;
		align-items: center;
		display: flex;
		justify-content: space-between;
		align-items: center;

		&-item {
			padding: 0 32rpx;
			background: #ffffff;
			color: #999999;
			font-size: 26rpx;
			margin-right: 20rpx;
			height: 42rpx;
			line-height: 42rpx;
		}

		&-tip {
			font-size: 24rpx;
			color: #e61c2c;
			font-size: 24rpx;
		}
	}

	&-select-item-active {
		background: #fff2f2;
		color: #e61c2c;
	}

	&-list {
		padding: 0 30rpx 40rpx;
		margin-top: 20rpx;

		&-item {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 20rpx;
			border-radius: 16rpx;
			background: #ffffff;
			margin-bottom: 20rpx;
			position: relative;
			width: 100%;
			box-sizing: border-box;

			.reward {
				position: absolute;
				top: 0;
				right: 0;
				width: 190rpx;
				height: 44rpx;
				line-height: 44rpx;
				border-radius: 0 16rpx 0 16rpx;
				background: #fff2f2;
				color: #e61c2c;
				font-size: 24rpx;
				text-align: center;
			}

			&-left {
				display: flex;
				gap: 20rpx;
				max-width: 500rpx;
			}

			&-info {
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				font-size: 24rpx;
				flex: 1;
				width: 100%;
			}

			&-name {
				color: #212121;
				font-size: 30rpx;
				line-height: 30rpx;
				margin-bottom: 18rpx;
				font-weight: bold;
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
				word-break: break-all;
				box-sizing: border-box;
			}

			&-img {
				width: 128rpx;
				height: 128rpx;
				border-radius: 12rpx;
				overflow: hidden;

				>image {
					width: 100%;
					height: 100%;
				}
			}

			.primary-btn {
				flex-shrink: 0;
				width: 132rpx;
				height: 56rpx;
				border-radius: 92rpx;
				line-height: 56rpx;
				text-align: center;
				background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
				color: #ffffff;
				font-size: 26rpx;
			}
		}
	}
	.shop-list-item-score{
		line-height: 34rpx;
	}
	.name-tag{
		width: 64rpx;
		border-radius: 4rpx;
		background: #f5d018;
		backdrop-filter: blur(16rpx);
		color: #8c5900;
		font-size: 24rpx;
		font-weight: 400;
		padding: 4rpx 8rpx;
		margin-right: 4rpx;
	}
	.group{
		background: #ff8d1a;
		 color: #ffffff;
	}
	.footer-tip{
		position: fixed;
		left: 0;
		bottom:calc(88rpx + env(safe-area-inset-bottom));
		padding:0 30rpx;
		display: flex;
		width: 100%;
		height: 60rpx;
		justify-content: space-between;
		align-items: center;
		gap: 10rpx;
		background: #FFDEDE;
		color: #999999;
		font-size: 24rpx;
		margin-top: 10rpx;
		color: #e61c2c;
	}
	.footer-num{
		font-weight: bold;
		font-size: 32rpx;
	}
}
</style>