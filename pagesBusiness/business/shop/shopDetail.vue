
<template>
	<view class="shop-detail-page">
		<!-- 门店信息卡片 -->
		<view class="shop-card">
			<view class="shop-header">
				<view class="shop-title">{{store_name}}</view>
				<view class="shop-commission">推广佣金{{storeOrderDetail.level_ratio*100||0}}%</view>
			</view>
			<view class="shop-stats">
				<view class="stat-item">
					<view class="stat-value">{{ storeOrderDetail.total_commission_money }}</view>
					<view class="stat-label">店铺消费分</view>
				</view>
				<view class="stat-item">
					<view class="stat-value">{{storeOrderDetail.total_pay_money}}</view>
					<view class="stat-label">店铺销售额</view>
				</view>
				<view class="stat-item">
					<view class="stat-value gold">{{storeOrderDetail.total_commission_money}}</view>
					<view class="stat-label">预估佣金</view>
				</view>
			</view>
			<view class="shop-extra">
				<text class="shop-date">{{storeOrderDetail.activate_time||''}} 认证平台</text>
				<text class="shop-takeout">{{ store_type!=3?'外卖门店': '线下门店'}}</text>
			</view>
		</view>

		<!-- 消费明细筛选 -->
		<view class="section-title">
			<text class="red-bar"></text>
			<text>店铺消费明细</text>
		</view>
		<view class="filter-row">
			<picker mode="date" :value="date" @change="onDateChange">
				<view class="date-picker">
					<text>{{ date }}</text>
					<uni-icons class="date-icon" type="down" size="20"></uni-icons>
				</view>
			</picker>
			<view class="filter-row-actions">
				<button class="btn-query" @click="onQuery">查询</button>
				<button class="btn-reset" @click="onReset">重置</button>
			</view>
		</view>

		<!-- 消费明细列表 -->
		<view class="consume-list">
			<view class="consume-item" v-for="(item, idx) in list" :key="idx">
				<view class="consume-info">
					<view class="consume-name">{{ item.name }}</view>
					<view class="consume-time">{{ item.time }}</view>
				</view>
				<view class="consume-amount">+{{ item.amount.toFixed(2) }}</view>
			</view>
			<view v-if="list.length === 0 && !loading" class="empty-tip">暂无数据</view>
			<uni-load-more v-if="list.length > 0" :status="loading ? 'loading' : (hasMore ? 'more' : 'noMore')" />
		</view>
	</view>
</template>

<script>
import {storeOrderDetailList,storeOrderDetailCount} from '../../api/business.js'
import uniLoadMore from '@/uni_modules/uni-load-more/components/uni-load-more/uni-load-more.vue'
export default {
	name: 'ShopDetail',
	components: {
		uniLoadMore
	},
	data() {
		return {
			date: '',
			store_code: '',
			store_type: 1, // 假设店铺类型为1
			list: [],
			page: 1,
			limit: 20,
			loading: false,
			hasMore: true,
            store_name: '',
            storeOrderDetail:{
                total_consumption_points:0,
                total_sales_amount:0,
                total_estimated_commission:0,
                activate_time: '',
            }
		}
	},
	onLoad(options) {
		this.store_code = options.store_code || '';
		this.store_type = options.store_type || 1;
		this.store_name = options.store_name;
		this.hasMore = true;
		this.page = 1;
		this.list = [];
		this.getStoreOrderDetailList();
        this.getStoreOrderDetailCount();
	},
    onShow() {
        this.getStoreOrderDetailList();
        this.getStoreOrderDetailCount();
    },
	onReachBottom() {
		if (this.loading || !this.hasMore) return;
		this.page++;
		this.getStoreOrderDetailList(true);
	},
	methods: {
		onDateChange(e) {
			this.date = e.detail.value
		},
		onQuery() {
			this.page = 1;
			this.hasMore = true;
			this.list = [];
			this.getStoreOrderDetailList();
		},
		onReset() {
			this.date = '';
			this.page = 1;
			this.hasMore = true;
			this.list = [];
			this.getStoreOrderDetailList();
		},
        getStoreOrderDetailCount() {
            const params = {
                store_code: this.store_code,
                store_type: this.store_type,
            };
            storeOrderDetailCount(params).then(res => {
                if (res && res.code === 200) {
                   this.storeOrderDetail = res.data || {};
                }
            });
        },
		getStoreOrderDetailList(isLoadMore = false) {
			if (this.loading) return;
			this.loading = true;
			const params = {
				store_code: this.store_code,
				date: this.date,
				store_type: this.store_type,
				page: this.page,
				limit: this.limit,
			};
			storeOrderDetailList(params).then(res => {
				if (res && res.code === 200) {
					const newList = res.data.list || [];
					if (isLoadMore) {
						this.list = this.list.concat(newList);
					} else {
						this.list = newList;
					}
					this.hasMore = newList.length === this.limit;
				} else {
					this.hasMore = false;
				}
				this.loading = false;
			}).catch(() => {
				this.loading = false;
			});
		},
	},
}
</script>

<style scoped>

.shop-detail-page {
	background: #f7f7f7;
	min-height: 100vh;
	padding-bottom: 20rpx;
}
.shop-card {
	background: #fff;
	border-radius: 16rpx;
	margin: 20rpx 20rpx 0 20rpx;
	padding: 24rpx 20rpx 16rpx 20rpx;
	box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.03);
}
.shop-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
}
.shop-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #222;
}
.shop-commission {
	font-size: 20rpx;
	color: #ff3a30;
	margin-top: 4rpx;
}
.shop-stats {
	display: flex;
	justify-content: space-between;
	margin: 24rpx 0 0 0;
}
.stat-item {
	flex: 1;
	text-align: center;
}
.stat-value {
	font-size: 32rpx;
	font-weight: bold;
	color: #ff3a30;
}
.stat-value.gold {
	color: #bfa14a;
}
.stat-label {
	font-size: 20rpx;
	color: #888;
	margin-top: 4rpx;
}
.shop-extra {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 12rpx;
}
.shop-date {
	font-size: 20rpx;
	color: #bbb;
}
.shop-takeout {
	font-size: 20rpx;
	color: #bfa14a;
}
.section-title {
	display: flex;
	align-items: center;
	font-size: 26rpx;
	font-weight: bold;
	margin: 32rpx 20rpx 0 20rpx;
}
.red-bar {
	width: 8rpx;
	height: 28rpx;
	background: #ff3a30;
	border-radius: 4rpx;
	margin-right: 12rpx;
}
.filter-row {
	display: flex;
	align-items: center;
    justify-content: space-between;
	margin: 20rpx 20rpx 0 20rpx;
}
.filter-row-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    margin-left: 16rpx;
    margin-left: 30rpx;
}
.date-picker {
	background: #fff;
	border-radius: 8rpx;
	padding: 0 24rpx;
	height: 56rpx;
	display: flex;
	align-items: center;
	font-size: 24rpx;
	color: #222;
	border: 1rpx solid #eee;
    width: 440rpx;
    display: flex;
    justify-content: space-between;
}
.date-icon{
    text-align: right;
}
.btn-query {
	background: #ff3a30;
	color: #fff;
	border-radius: 8rpx;
	margin-left: 16rpx;
	font-size: 24rpx;
	padding: 0 32rpx;
	height: 56rpx;
	line-height: 56rpx;
}
.btn-reset {
	background: #eee;
	color: #aaa;
	border-radius: 8rpx;
	margin-left: 12rpx;
	font-size: 24rpx;
	padding: 0 32rpx;
	height: 56rpx;
	line-height: 56rpx;
}
.consume-list {
	margin: 20rpx 20rpx 0 20rpx;
}
.consume-item {
	background: #fff;
	border-radius: 12rpx;
	margin-bottom: 16rpx;
	padding: 20rpx 24rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
	box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.02);
}
.consume-info {
	display: flex;
	flex-direction: column;
}
.consume-name {
	font-size: 26rpx;
	color: #222;
	font-weight: 500;
}
.consume-time {
	font-size: 20rpx;
	color: #bbb;
	margin-top: 4rpx;
}
.consume-amount {
	font-size: 28rpx;
	color: #ff3a30;
	font-weight: bold;
}

.empty-tip {
	text-align: center;
	color: #bbb;
	padding: 40rpx 0;
	font-size: 26rpx;
}

.empty-tip {
	text-align: center;
	color: #bbb;
	padding: 40rpx 0;
	font-size: 26rpx;
}
</style>
