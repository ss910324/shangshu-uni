<template>
	<view class="container">
		<view class="header">
			<customNav :title="title" showLocation :isShowBack="false" :locationInfo="locationInfo"></customNav>
		</view>
		<view class="content">
			<view class="search">
				<view>
					<picker mode="date" :value="start_date" :start="startDate" :end="endDate"
						@change="bindDateChange($event, 'start')">
						<text>{{ start_time }}</text>
						<uni-icons type="down" color="#999"></uni-icons>

					</picker>
				</view>
				<view>
					<picker mode="date" :value="end_date" :start="startDate" :end="endDate"
						@change="bindDateChange($event, 'end')">
						<text>{{ end_time }}</text>
						<uni-icons type="down" color="#999"></uni-icons>
					</picker>
				</view>
				<button type="primary" @click="getIndexData">查询</button>
			</view>
			<view class="performance-overview">
				<headerTitle title="业绩达成概览"></headerTitle>
				<!-- <view class="performance-overview-title">
					<view>
						<text>今日业绩(PV)</text>
						<view class="fs-40"><text class="fs-26">￥</text>{{total_claim_count}}</view>
					</view>
					<text class="">2025-06-17</text>
				</view> -->
				<view class="performance-overview-list mt-30">
					<view class="performance-overview-item">
						<text>区域店铺数量</text>
						<view class="fs-30">{{ total_claim_count }}</view>
					</view>
					<view class="performance-overview-item">
						<text>本期业绩</text>
						<view class="fs-30"><text class="fs-26">￥</text>{{ total_pay_money ||0}}</view>
					</view>
					<view class="performance-overview-item">
						<text>订单数</text>
						<view class="fs-30">{{ total_order_count }}</view>
					</view>
				</view>
			</view>
			<view class="recently-pv">
				<headerTitle title="最近订单PV">
					<template #right-actions>
						<view class="right-actions">
							<view :class="{ 'activePv': activePv == index }" v-for="(item, index) in pvList"
								:key="index" @click="pvChange(index)">{{ item }}</view>
						</view>
					</template>
				</headerTitle>
				<view>
					<!-- <l-echart ref="chart" @finished="init" class="charts-box" :customStyle="customStyle"></l-echart> -->
					<qiun-data-charts type="area" :opts="option" :chartData="chartData" />
				</view>
			</view>
		</view>
		<tabbar :current="currentTab" :tabItems="tabbarProxyList" @change="onTabChange"></tabbar>
		<!-- 悬浮按钮 -->
		<fab></fab>
	</view>
</template>

<script>
import { baseURL } from '../../utils/index.js'
import customNav from '../../components/customNav/index.vue'
import headerTitle from '../../components/headerTitle/index.vue'
import tabbar from '../../components/tabbar/tabbar.vue'
import qiunDataCharts from '../../components/qiun-data-charts/components/qiun-data-charts/qiun-data-charts.vue'
import { getDate, tabbarProxyList, formatDate } from '../../utils/index.js'
import {agentIndex,agentIndexPv} from '../../api/agent.js'
import fab from '../../components/fab/index.vue'
const app = getApp();
export default {
	components: {
		customNav,
		headerTitle,
		// lEchart,
		qiunDataCharts,
		tabbar,
		fab
	},

	data() {
		const currentDate = getDate({
			format: true
		})
		// 获取7天前的日期
		// 获取当前日期
		const now = new Date();
		// 获取7天前的日期
		const sevenDaysAgo = new Date(now);
		sevenDaysAgo.setDate(now.getDate() - 7);
		return {
			baseURL: baseURL,
			currentTab: 0,
			title: "区域中心",
			locationInfo: '',
			date: currentDate,
			start_time: formatDate(sevenDaysAgo),
			end_time: formatDate(now),
			pvList: ['年', '月', '近7日'],
			activePv: 2,
			customStyle: 'height: 420rpx;z-index: 1;',
			total_claim_count: 0,
			total_pay_money: 0,
			total_order_count: 0,
			tabbarProxyList: tabbarProxyList,
			chartData: {},
			option: {
				color: ["#E61C2C"],
				enableScroll: false,
				dataLabel: false,
				// dataPointShape:false,
				padding: [30, 20, 30, 10],
				xAxis: {
					disableGrid: true,
					boundaryGap: "justify",
					labelCount: 5,
					titleFontSize:8
				},
				yAxis: {
					disableGrid: true
				},
				extra: {
					area: {
						type: "straight",
						opacity: 0.2,
						addLine: true,
						width: 2,
						gradient: false,
						activeType: "hollow",
						gradient: true
					}
				},
				legend: {
					show: false
				}
			},
			// 加载状态
			loadingIndex: false,
		};
	},
	onLoad() {
		this.getIndexData();
		this.$nextTick(() => {
			this.getIndexPv();
		})
	},
	computed: {
		startDate() {
			return getDate('start');
		},
		endDate() {
			return getDate('end');
		},

	},
	methods: {
		bindDateChange: function (e, type) {
			if (type == 'start') {
				this.start_time = e.detail.value
			} else {
				this.end_time = e.detail.value
			}
		},
		pvChange(index) {
			this.activePv = index
			this.getIndexPv()
		},
		onTabChange(index) {
			this.currentTab = index;
		},
		getIndexData() {
			const that = this;
			if (this.loadingIndex) return;
			this.loadingIndex = true;
			try { uni.showLoading({ title: '加载中...', mask: true }); } catch (e) {}
			const parmas = {
				start_time: this.start_time + ' 00:00:00',
				end_time: this.end_time + ' 23:59:59',
				session_id: app.globalData.session_id,
				aid: 1
			};
			agentIndex(parmas).then(res => {
				that.loadingIndex = false;
				try { uni.hideLoading(); } catch (e) {}
				if (res && res.code == 200) {
					that.total_claim_count = res.data.total_claim_count;
					that.total_pay_money = res.data.total_pay_money;
					that.total_order_count = res.data.total_order_count;
					that.locationInfo=res.data.city_area?res.data.province_area.name+res.data.city_area.name:res.data.province_area.name
					uni.setStorageSync('locationInfo',that.locationInfo)
				} else {
					uni.showToast({ title: (res && res.message) || '获取数据失败', icon: 'none' });
				}
			}, function () {
				that.loadingIndex = false;
				try { uni.hideLoading(); } catch (e) {}
				uni.showToast({ title: '网络异常，请重试', icon: 'none' });
			});
		},
		getIndexPv() {
			const that = this
			const parmas = {
				type: this.activePv + 1,
				session_id: app.globalData.session_id,
				aid: 1
			}
			let dataRes = {
				categories: [],
				series: [
					{
						name: "pv",
						data: []
					}
				]
			}
			agentIndexPv(parmas).then(res => {
				if (res.code == 200) {
					let categories = []
					let pvData = []
					res.data.forEach(item => {
						if(that.activePv!=0){
							categories.push(item.month.split('-')[1] + '.' + item.month.split('-')[2])
						}else{
							categories.push(item.month)
						}
						pvData.push(item.pay_money)
					})
					dataRes.categories = categories
					dataRes.series[0].data = pvData
					console.log(dataRes,1212);
					
					that.chartData = JSON.parse(JSON.stringify(dataRes));
				}
			})
		}
	}
}
</script>

<style lang="scss" scoped>
@import '../../static/style/common.css';

.header {
	background: #fff;
}

.content {
	padding: 20rpx 30rpx;
	background: #f7f7f7;
	line-height: 1;


	.search {
		display: flex;
		align-items: center;
		justify-content: space-between;

		view {
			display: flex;
			align-items: center;
			padding-left: 12rpx;
			width: 252rpx;
			height: 60rpx;
			border-radius: 8rpx;
			border: 2rpx solid #eeeeee;
			background: #ffffff;
			color: #333333;
			font-size: 28rpx;
			margin-right: 20rpx;

			text {
				margin-right: 12rpx;
			}
		}

			button {
				width: 136rpx;
				height: 60rpx;
				line-height: 60rpx;
				color: #fff;
				border-radius: 8rpx;
				background: #e61c2c;
			}
	}

	.performance-overview {
		margin-top: 20rpx;
		border-radius: 16rpx;
		background: #fff;

		&-title {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 30rpx 20rpx;

			>view {
				display: flex;
				gap: 10rpx;

				>view {
					color: #E61C2C;
				}
			}

			>text {
				color: #666666;
			}
		}

		&-list {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 20rpx 30rpx;
		}

		&-item {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: 20rpx;
			width: 198rpx;
			height: 116rpx;
			border-radius: 16rpx;
			background: #F7F7F7;
			text-align: center;

			text {
				color: #666666;
				font-size: 26rpx;
			}

			view {
				color: #E61C2C;
				font-weight: 700;
			}
		}
	}

	.recently-pv {
		margin-top: 20rpx;
		background: #fff;
		border-radius: 16rpx;

		.right-actions {
			display: flex;
			align-items: center;
			gap: 10rpx;
			padding-right: 20rpx;

			view {
				padding: 10rpx 16rpx;
				color: #999999;
				background: #FFFFFF;
				border-radius: 6rpx;
			}

			.activePv {
				background: #E61C2C;
				color: #fff;
			}
		}

	}
}
</style>
