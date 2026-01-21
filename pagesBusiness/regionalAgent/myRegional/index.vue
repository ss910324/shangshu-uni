<template>
	<view class="container">
		<!-- 顶部信息卡片 -->
		<view class="info-card">
			<view>
				<view class="location">
					<uni-icons type="location" size="32" color="#fff" />
					<text class="location-text">{{ location }}</text>
				</view>
				<view class="performance">
					<text class="performance-label">区域业绩：</text>
					<text class="performance-value"><text class="fs-28">¥</text>{{
						agentInfo.consumption.total_commission_money || 0 }}</text>
				</view>
				<view class="performance">
					<text class="performance-label">考核业绩：</text>
					<text class="performance-value"><text class="fs-28">¥</text>{{
						agentInfo.consumption.agent_target_performance || 0 }}</text>
				</view>
				<view class="progress-wrapper">
					<view class="progress-bar-inner" :style="{ width: completionRate + '%' }"></view>
				</view>
			</view>

			<view class="progress-bar">
				<image :src="baseURL + '/business/image/business/regionalLogo.png'" mode="scaleToFill" />
			</view>
		</view>

		<!-- 中间数据展示 -->
		<!-- 	<view class="data-section">
			<view class="release-circle">
				<text class="release-label">待释放</text>
				<text class="release-percent">{{ releasePercent }}%</text>

			</view>
			<view class="data-item">
				<text class="data-label">实缴金额</text>
				<text class="data-value">¥{{ parseFloat(agentInfo.consumption.social_consumption_total / 100 ||
					0).toFixed(2) }}</text>
			</view>
			<view class="data-item">
				<text class="data-label">已释放</text>
				<text class="data-value">¥{{ parseFloat(agentInfo.consumption.total_commission_money / 100 ||
					0).toFixed(2) }}</text>
			</view>
		</view> -->

		<!-- 标签页切换 -->
		<view class="tab-bar">
			<view class="tab-item" :class="{ 'active': activeTab == item.value }" v-for="(item, index) in tabItems"
				:key="index" @click="activeTab = item.value">
				{{ item.name }}{{ item.value == 4 ? '(' + businessTotal + ')' : '' }}
			</view>
		</view>

		<!-- 业绩列表 -->
		<view v-if="performanceList.length > 0" class="performance-list">
                                <view class="record-item" v-for="(item, index) in performanceList" :key="index">
                                        <view class="record-header">
                                                <!-- <text class="record-name">{{orderType.find(type => type.value == item.type).label}}</text> -->
                                                <text class="record-name">订单类型：{{item.org_table_name}}</text>
                                                <text class="record-amount">{{item.pay_money}}</text>
                                        </view>
                                        <view class="record-info">
                                                <!-- <text class="record-type">奖励类型：{{rewardType.find(type => type.value == item.reward_type).label
                                                        }}</text> -->
                                                <text class="record-type">下单用户：{{item.nickname}}</text>
                                                <text class="record-time">时间：{{ item.created_at }}</text>
                                        </view>
                                </view>
                        </view>
		<!-- 分润记录列表 -->
		<view class="record-list" v-show="activeTab == '1'">
			<view class="record-item" v-for="(item, index) in profitRecords" :key="index">
				<view class="record-header">
					<text class="record-name">{{ item.name }}</text>
					<text class="record-amount">{{ item.amount }}</text>
				</view>
				<view class="record-info">
					<text class="record-time">分润时间：{{ item.time }}</text>
					<text class="record-rate">分红比例：{{ item.rate }}</text>
				</view>
			</view>
		</view>
		<!-- 下级区域列表 -->
		<view class="record-list" v-show="activeTab == '2'">
			<view class="record-item" v-for="(item, index) in subAreaRecords" :key="index">
				<view class="record-header">
					<text class="record-name">{{ item.name }}</text>
					<text class="record-amount">{{ item.amount }}</text>
				</view>
				<view class="record-info">
					<text class="record-time">分润时间：{{ item.time }}</text>
					<text class="record-rate">分红比例：{{ item.rate }}</text>
				</view>
			</view>
		</view>
		<view v-show="activeTab == '3'">
			<view class="record-item" v-for="(item, index) in subAreaRecords" :key="index">
				<view class="record-header">
					<text class="record-name">{{ item.name }}</text>
					<text class="record-amount">{{ item.amount }}</text>
				</view>
				<view class="record-info">
					<text class="record-time">分润时间：{{ item.time }}</text>
					<text class="record-rate">分红比例：{{ item.rate }}</text>
				</view>
			</view>
		</view>
		<view class="content-list" v-show="activeTab == '4'">
			<view class="content-list-header">
				<view class="business-search">
					<uni-search-bar v-model="searchValue" cancelButton="none" clearButton="none" bgColor="#fff"
						@confirm="search" placeholder="搜索商务"></uni-search-bar>
					<button class="business-search-btn" @click="search">搜索</button>
				</view>
				<view class="business-add-btn" clearButton="none" @click="toAddBusiness"> + 添加商务</view>
				<view class="business-apply-count" @click="toApplications"><text>收到的申请</text>
					<text>{{ businessReceiveTotal }}</text>
				</view>
			</view>
			<view v-if="businessList.length > 0">
				<view class="content-list-item" v-for="(item, index) in businessList" :key="index">
					<view class="content-list-item-header">
						<image :src="item.member.avatar_url" mode="scaleToFill" />
						<view class="content-list-item-header-name">
							<text class="fw-500">{{ item.name }}</text>
							<view>
								<text>ID:{{ item.member.id }}</text>
								<text>手机: {{ item.phone }}</text>
							</view>
						</view>
					</view>
					<view class="content-list-item-info">
						<view class="content-list-item-info-left">
							<view>部门 <text>{{ item.businessDepart.name }}</text></view>
							<view>职级 <text>{{ item.businessLevel.level_name }}</text></view>
							<!-- <view>手机号 <text>{{item.phone}}</text></view> -->
							<view>成为时间 <text>{{ item.created_at }}</text></view>
						</view>
						<view class="content-list-item-info-right">
							<view>累计佣金 <text>￥{{ item.business_commission }}</text></view>
							<view>累计积分 <text>{{ item.business_points }}</text></view>
							<view>总拓店数量 <text>{{ item.claim_total }}</text></view>
						</view>
					</view>
				</view>
			</view>
			<view v-else>
				<o-empty text="暂无商务" bg="#f7f7f7"></o-empty>
			</view>

		</view>
		<view class="content-list" v-show="activeTab == '5'">
			<view v-if="memberList.length > 0">
				<view class="content-list-item" v-for="(item, index) in memberList" :key="index">
					<view class="content-list-item-header">
						<image :src="item.avatar_url" mode="scaleToFill" />
						<view class="content-list-item-header-name">
							<text class="fw-500">{{ item.nickname || '' }}</text>
							<view>
								<text>ID:{{ item.id }}</text>
								<text>手机: {{ item.phone }}</text>
							</view>
						</view>
					</view>
					<view class="content-list-item-info">
						<view class="content-list-item-info-left">
							<view>成为时间: <text>{{ formatTimes(item.created_at) }}</text></view>
						</view>
						<!-- 						<view class="content-list-item-info-right">
							<view>区域: <text>{{item.areafenhong_province+item.areafenhong_city }}</text></view>
						</view> -->
					</view>
				</view>
			</view>

			<view v-else>
				<o-empty text="暂无会员" bg="#f7f7f7"></o-empty>
			</view>
		</view>
		<tabbar :current="currentTab" :tabItems="tabbarProxyList" @change="onTabChange"></tabbar>
		<!-- 悬浮按钮 -->
		<fab></fab>
	</view>
</template>

<script>
import { baseURL, formatTimestamp, tabbarProxyList } from '../../utils/index.js'
import tabbar from '../../components/tabbar/tabbar.vue'
import { getBusinessListApi, orderType, rewardType, getAreaAgentInfo, getMyBusinessListApi } from '../../utils/postCommonData.js'
import oEmpty from '../../components/o-empty/components/o-empty/o-empty.vue'
import { performanceList, myInvitation } from '../../api/agent.js'
import fab from '../../components/fab/index.vue'
const app = getApp();
export default {
	components: {
		tabbar,
		oEmpty,
		fab
	},
	data() {
		return {
			currentTab: 2,
			activeTab: 0,
			baseURL: baseURL,
			orderType: orderType,
			rewardType: rewardType,
			tabbarProxyList: tabbarProxyList,
			businessList: [],
			businessTotal: 0,
			businessReceiveTotal: 0,
			searchValue: '',
			location: '',
			agentInfo: {
				consumption: {
					total_commission_money: 0,
					social_consumption_total: 0,
					scale_level: '',
					number: 0,
				}
			},
			tabItems: [
				{ name: '业绩列表', value: 0 },
				// { name: '分润记录', value: 1 },
				// { name: '下级区域', value: 2 },
				// { name: '辖区店铺', value: 3 },
				// { name: '辖区商务', value: 4 },
				// { name: '会员列表', value: 5 },

			],
			paymentRecords: [],
			memberList: [],
			performanceList: [],
			// 独立分页状态，避免不同列表互相覆盖
			performancePage: 1,
			businessPage: 1,
			memberPage: 1,
			limit: 10,
			// 加载与更多标记
			loadingPerformance: false,
			hasMorePerformance: true,
			loadingBusiness: false,
			hasMoreBusiness: true,
			loadingMember: false,
			hasMoreMember: true,
			releasePercent: 0,
			completionRate: 0,
		};
	},
	onLoad() {
		this.$nextTick(() => {
			this.getProxyInfo();
			this.getMyBusinessList();
			this.getMemberList();
			this.getPerformanceList();
		})
	},
	onShow() {
		this.$nextTick(() => {
			this.getProxyInfo();
			this.getMyBusinessList();
			this.getMemberList();
			this.getPerformanceList();
		})
	},
	onReachBottom() {
		this.$nextTick(() => {
			this.getProxyInfo();
		})
		if (this.activeTab == '0' && this.hasMorePerformance) {
			this.getPerformanceList(true); // 加载更多业绩列表
		} else if (this.activeTab == '4' && this.hasMoreBusiness) {
			this.getMyBusinessList(true); // 加载更多商务列表
		} else if (this.activeTab == '5' && this.hasMoreMember) {
			this.getMemberList(true); // 加载更多会员列表
		}
	},
	// 下拉刷新：刷新当前页面的主要数据
	onPullDownRefresh() {
		if (this._pulling) return;
		this._pulling = true;
		// 重置分页标志，重新加载第一页数据
		this.performancePage = 1;
		this.businessPage = 1;
		this.memberPage = 1;
		this.hasMorePerformance = true;
		this.hasMoreBusiness = true;
		this.hasMoreMember = true;

		const promises = [];

		// 刷新代理信息（返回 Promise）
		promises.push(getAreaAgentInfo({ aid: 1 }).then(res => {
			this.agentInfo = res || {};
			this.releasePercent = res && res.consumption && res.consumption.social_consumption_total ? ((res.consumption.social_consumption_total - res.consumption.total_commission_money) / res.consumption.social_consumption_total * 100).toFixed(2) : 0;
			this.completionRate = res && res.consumption && res.consumption.social_consumption_total ? (res.consumption.total_commission_money / res.consumption.social_consumption_total * 100).toFixed(2) : 0;
		}).catch(() => { }));

		// 刷新辖区商务（第一页）
		// promises.push(getMyBusinessListApi({ session_id: uni.getStorageSync('session_id'), page: 1, limit: this.limit }).then(data => {
		// 	if (data) {
		// 		this.businessList = data.list || [];
		// 		this.businessPage = data.meta.current_page || 1;
		// 		this.businessTotal = data.meta.total || 0;
		// 	}
		// }).catch(() => { }));

		// 刷新会员列表（第一页）
		promises.push(new Promise(resolve => {
			myInvitation({ session_id: uni.getStorageSync('session_id'), page: 1, limit: this.limit }).then(res => {
				if (res && res.code == 200) {
					this.memberList = res.data.list || [];
					this.memberPage = res.data.meta.current_page || 1;
				}
				resolve();
			}, () => { resolve(); });
		}));

		// 刷新业绩列表（第一页）
		performanceList({ session_id: uni.getStorageSync('session_id'), aid: 1, page: 1, limit: this.limit }).then(res => {
			this.loadingPerformance = false;
			uni.stopPullDownRefresh();
			if (res.code == 200) {
				const list = res.data.list || [];
				this.performanceList = list;
				this.performancePage = res.data.meta.current_page || 1;
			}
		}).catch(() => { });
		promises.push(new Promise(resolve => {
			performanceList({ session_id: app.globalData.session_id, aid: 1, page: 1, limit: this.limit }).then(res => {
				if (res && res.code == 200) {
					this.performanceList = res.data.list || [];
					this.performancePage = res.data.meta.current_page || 1;
				}
				resolve();
			}, () => { resolve(); });
		}));

		Promise.all(promises).finally(() => {
			this._pulling = false;
			try { uni.stopPullDownRefresh(); } catch (e) { }
		});
	},
	methods: {
		formatTimes(timestamp) {
			return formatTimestamp(timestamp);
		},
		switchTab(tab) {
			this.activeTab = tab;
			// 实际项目中可以在这里加载对应的数据
		},
		onTabChange(index) {
			this.currentTab = index;
		},
		getMyBusinessList(isLoadMore = false) {
			if (this.loadingBusiness) return;
			this.loadingBusiness = true;
			const pageToRequest = isLoadMore ? (this.businessPage + 1) : 1;
			const params = {
				session_id: uni.getStorageSync('session_id'),
				page: pageToRequest,
				limit: this.limit,
				keyword: this.searchValue || undefined
			}
			// getMyBusinessListApi(params).then(data => {
			// 	this.loadingBusiness = false;
			// 	uni.stopPullDownRefresh();
			// 	if (data) {
			// 		const list = data.list || [];
			// 		if (isLoadMore) {
			// 			this.businessList = this.businessList.concat(list);
			// 			this.businessPage = data.meta.current_page || pageToRequest;
			// 		} else {
			// 			this.businessList = list;
			// 			this.businessPage = data.meta.current_page || 1;
			// 			this.businessTotal = data.meta.total || 0;
			// 		}
			// 		const total = data.meta.total || this.businessList.length;
			// 		const lastPage = data.meta.last_page || Math.ceil(total / this.limit);
			// 		const currentPage = data.meta.current_page || pageToRequest;
			// 		this.hasMoreBusiness = currentPage < lastPage;
			// 	}
			// }).catch(() => {
			// 	this.loadingBusiness = false;
			// 	uni.showToast({ title: '获取商务列表失败', icon: 'none' });
			// });

			// 仅在首次加载或非加载更多时获取收到的申请数量
			if (!isLoadMore) {
				const paramsNoReceive = {
					session_id: uni.getStorageSync('session_id'),
					page: 1,
					limit: this.limit,
					audit_status: 0
				}
				getBusinessListApi(paramsNoReceive).then(data => {
					if (data) {
						this.businessReceiveTotal = data.meta.total || 0;
					}
				}).catch(() => {
					// ignore
				})
			}
		},
		// 获取会员列表，支持加载更多
		getMemberList(isLoadMore = false) {
			if (this.loadingMember) return;
			this.loadingMember = true;
			const pageToRequest = isLoadMore ? (this.memberPage + 1) : 1;
			const params = {
				session_id: uni.getStorageSync('session_id'),
				page: pageToRequest,
				limit: this.limit
			}
			myInvitation(params).then(res => {
				uni.stopPullDownRefresh();
				this.loadingMember = false;
				if (res.code == 200) {
					const list = res.data.list || [];
					if (isLoadMore) {
						this.memberList = this.memberList.concat(list);
						this.memberPage = res.data.meta.current_page || pageToRequest;
					} else {
						this.memberList = list;
						this.memberPage = res.data.meta.current_page || 1;
					}
					const total = res.data.meta.total || this.memberList.length;
					const lastPage = res.data.meta.last_page || Math.ceil(total / this.limit);
					const currentPage = res.data.meta.current_page || pageToRequest;
					this.hasMoreMember = currentPage < lastPage;
				}
			}, () => {
				this.loadingMember = false;
				uni.showToast({ title: '获取会员列表失败', icon: 'none' });
			})
		},
		// 获取业绩列表，支持分页加载
		getPerformanceList(isLoadMore = false) {
			if (this.loadingPerformance) return; // 防止重复请求
			this.loadingPerformance = true;

			const pageToRequest = isLoadMore ? (this.performancePage + 1) : 1; // 计算要请求的页码
			const params = {
				session_id: app.globalData.session_id,
				aid: 1,
				page: pageToRequest,
				limit: this.limit
			};

			performanceList(params).then(res => {
				this.loadingPerformance = false;
				if (res.code == 200) {
					const list = res.data.list || [];
					if (isLoadMore) {
						this.performanceList = this.performanceList.concat(list); // 追加数据
						this.performancePage = res.data.meta.current_page || pageToRequest; // 更新当前页码
					} else {
						this.performanceList = list; // 替换数据
						this.performancePage = res.data.meta.current_page || 1; // 重置页码
					}

					// 更新是否有更多数据的状态
					const total = res.data.meta.total || this.performanceList.length;
					const lastPage = res.data.meta.last_page || Math.ceil(total / this.limit);
					const currentPage = res.data.meta.current_page || pageToRequest;
					this.hasMorePerformance = currentPage < lastPage;
				}
			}).catch(() => {
				this.loadingPerformance = false;
				uni.showToast({ title: '获取业绩列表失败', icon: 'none' });
			});
		},
		getProxyInfo() {
			const that = this
			const parmas = {
				aid: 1
			}
			getAreaAgentInfo(parmas).then(res => {
				that.agentInfo = res || {}
				that.location = res.city_area ? res.province_area.name + res.city_area.name : res.province_area.name
				that.releasePercent = res.consumption.social_consumption_total ? ((res.consumption.social_consumption_total - res.consumption.total_commission_money) / res.consumption.social_consumption_total * 100).toFixed(2) : 0
				that.completionRate = res.consumption.social_consumption_total ? (res.consumption.total_commission_money / res.consumption.social_consumption_total * 100).toFixed(2) : 0
			})
		},
		search() {
			// 搜索时重置分页并请求
			this.businessPage = 1;
			this.hasMoreBusiness = true;
			this.businessList = [];
			this.getMyBusinessList();
		},
		toAddBusiness() {
			uni.navigateTo({
				url: '/pagesBusiness/business/index/applyBusiness?referrer_type=1&agent_id=' + this.agentInfo.id
			})
		},
		toApplications() {
			uni.navigateTo({
				url: '/pagesBusiness/regionalAgent/myRegional/receiveApplication'
			})
		}
	}
}
</script>

<style lang="scss" scoped>
@import '../../static/style/common.css';

.container {
	padding: 20rpx 30rpx;
	min-height: 100vh;
	background-color: #f7f7f7;
}

// 顶部信息卡片
.info-card {
	display: flex;
	justify-content: space-between;
	border-radius: 16rpx 16rpx 0 0;
	background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
	color: white;
	padding: 30rpx;
}

.location {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;

	>image {
		width: 32rpx;
		height: 42rpx;
	}
}

.location-icon {
	font-size: 32rpx;
	margin-right: 8rpx;
}

.location-text {
	font-size: 36rpx;
	font-weight: bold;
}

.performance {
	margin-bottom: 16rpx;
}

.performance-label {
	font-size: 28rpx;
	opacity: 0.9;
}

.performance-value {
	font-size: 36rpx;
	font-weight: 500;
}

.progress-bar {
	margin-top: -40rpx;
	width: 234rpx;
	height: 234rpx;
	opacity: 1;

	>image {
		width: 100%;
		height: 100%;
	}
}

.progress-wrapper {
	width: 400rpx;
	height: 16rpx;
	border-radius: 304rpx;
	opacity: 1;
	background: #ffffff33;
}

.progress-bar-inner {
	width: 60%;
	background-color: white;
	border-radius: 20rpx;
	height: 16rpx;
}

.illustration {
	position: absolute;
	right: 30rpx;
	top: 50%;
	transform: translateY(-50%);
}

.illustration-icon {
	font-size: 80rpx;
	opacity: 0.8;
}

// 中间数据展示
.data-section {
	display: flex;
	justify-content: space-around;
	align-items: center;
	background-color: white;
	padding: 28rpx 0;
	border-radius: 0 0 16rpx 16rpx;
}

.release-circle {
	width: 144rpx;
	height: 144rpx;
	border: 10rpx solid #db303f;
	border-radius: 50%;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
}


.release-percent {
	font-weight: bold;
	color: #E61C2C;
}

.release-label {
	font-size: 24rpx;
	margin-top: 5rpx;
}

.data-item {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.data-label {
	font-size: 28rpx;
	margin-bottom: 10rpx;
}

.data-value {
	font-size: 30rpx;
	font-weight: 700;
	color: #E61C2C;
}

// 标签页切换
.tab-bar {
	display: flex;
	background-color: white;
	margin-top: 30rpx;
	overflow-x: auto;
	white-space: nowrap;
	border-radius: 16rpx;
}

.tab-bar::-webkit-scrollbar {
	display: none;
}

.tab-item {
	padding: 25rpx 20rpx;
	font-size: 28rpx;
	color: #666;
	position: relative;
	flex-shrink: 0;
}

.tab-item.active {
	color: #E61C2C;
	font-weight: bold;
}

.tab-item.active::after {
	content: '';
	position: absolute;
	bottom: 0;
	left: 50%;
	transform: translateX(-50%);
	width: 48rpx;
	height: 6rpx;
	background-color: #E61C2C;
	border-radius: 6rpx;
}

// 缴费记录列表
.record-list {
	margin-top: 20rpx;
}

.record-item {
	padding: 12rpx 10rpx;
	border-radius: 16rpx;
	background: #FFFFFF;
	margin-bottom: 20rpx;
}

.record-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 15rpx;
}

.record-name {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.record-amount {
	font-size: 36rpx;
	font-weight: bold;
	color: #E61C2C;
}

.record-info {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.record-time {
	font-size: 24rpx;
	color: #999;
}

.record-remark {
	font-size: 24rpx;
	color: #666;
	margin-bottom: 10rpx;
	width: 70%;
}

.record-source {
	font-size: 24rpx;
	color: #666;
	width: 30%;
	text-align: right;
	font-weight: bold;
}

.record-rate {
	font-size: 24rpx;
	color: #666;
}


.content {

	&-list {
		padding-bottom: calc(120rpx + env(safe-area-inset-bottom));

		&-item {
			display: flex;
			flex-direction: column;
			padding: 20rpx;
			background: #fff;
			margin: 20rpx 0;
			border-radius: 16rpx;

			&-header {
				display: flex;
				align-items: center;
				gap: 12rpx;

				>image {
					width: 72rpx;
					height: 72rpx;
					border-radius: 50%;
				}

				&-name {
					display: flex;
					flex-direction: column;

					>view {
						>text {
							margin-right: 20rpx;
							font-size: 24rpx;
							color: #999999;
						}
					}
				}
			}

			&-info {
				display: flex;
				justify-content: space-between;
				margin-top: 30rpx;
				color: #999999;
				font-size: 24rpx;

				text {
					color: #212121;
					margin-left: 10rpx;
				}

				>view {
					display: flex;
					flex-direction: column;
					gap: 24rpx;
				}

				&-right {
					text-align: right;
				}
			}

		}
	}
}

.content-list-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20rpx;
	padding: 20rpx 0;


}

::v-deep .uni-searchbar {
	padding: 0;
}

.business-search {
	display: flex;
	background: #fff;
	border-radius: 16rpx;
	flex: 1;

	&-btn {
		flex-shrink: 0;
		width: 80rpx;
		color: #e61c2c;
		font-size: 28rpx;
	}
}

.business-add-btn,
.business-apply-count {
	padding: 16rpx 20rpx;
	font-size: 26rpx;
	border-radius: 8rpx;
}

.business-add-btn {
	background: #E61C2C;
	color: #fff;
}
.performance-list{
	margin-top: 20rpx;
	padding-bottom:calc(100rpx + env(safe-area-inset-bottom))  ;
}
.business-apply-count {
	position: relative;
	background: #FFE8EA;
	color: #E61C2C;

	text:last-child {
		position: absolute;
		right: -8rpx;
		top: -16rpx;
		min-width: 34rpx;
		text-align: center;
		background: #E61C2C;
		color: #fff;
		border-radius: 50%;
		font-size: 20rpx;
		padding: 2rpx 4rpx;
	}
}
</style>