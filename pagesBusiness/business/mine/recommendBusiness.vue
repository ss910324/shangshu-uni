<template>
	<view class="recommendBusiness">
		<view class="header">
			<view>
				<text>本月推荐商务</text>
				<view><text>{{businessCard.current_business_total||0}}</text> 个</view>
			</view>
			<view>
				<text>总计推荐商务</text>
				<view><text>{{businessCard.business_total||0}}</text> 个</view>
			</view>
		</view>
		<view class="content">
			<view class="content-title">
				推荐列表
			</view>
			<view class="content-list" v-if="businessList.length>0">
				<view class="content-list-item" v-for="(item,index) in businessList" :key="index">
					<view class="content-list-item-header">
						<image :src="item.member.avatar_url" mode="scaleToFill" />
						<view class="content-list-item-header-name">
							<text class="fw-500">{{item.name}}</text>
							<view>
								<text>ID:{{item.member_id}}</text>
								<text>手机: {{item.phone}}</text>
							</view>
						</view>
					</view>
					<view class="content-list-item-info">
						<view class="content-list-item-info-left">
							<view>部门 <text>{{ item.business_depart.name }}</text></view>
							<view>职级 <text>{{ item.business_level.level_name }}</text></view>
							<!-- <view>手机号 <text>{{item.phone}}</text></view> -->
							<view>激活时间 <text>{{ item.audit_time }}</text></view>
						</view>
						<view class="content-list-item-info-right">
							<view>累计佣金 <text>￥{{item.business_commission}}</text></view>
							<!-- <view>累计积分 <text>{{item.business_points}}</text></view> -->
							<!-- <view>总拓店数量 <text>{{ item.claim_total||0 }}</text></view> -->
						</view>
					</view>
				</view>
			</view>
			<view class="content-list-tip" v-else>
				<o-empty imgSize="150" text="暂无推荐商务"></o-empty>
			</view>
		</view>
	</view>
</template>

<script>
import {baseURL} from '../../utils/index.js'
import oEmpty from '../../components/o-empty/components/o-empty/o-empty.vue'
import {myBusinessList,currentMonthBus} from '../../api/business.js'
const app = getApp();
export default {
	components: {
		oEmpty,
	},
	data() {
		return {
			baseURL: baseURL,
			businessList: [],
			businessCard: {},
			page: 1,
			limit: 10,
			loading: false,
			hasMore: true,
		}
	},
	onLoad() {
		this.hasMore = true;
		this.getBusinessList();
		this.getCurrentNonthBusiness();
	},
	onReachBottom() {
		if (this.loading || !this.hasMore) return;
		this.getBusinessList(true);
	},
	methods: {
		getBusinessList(isLoadMore = false) {
			if (this.loading) return;
			this.loading = true;
			
			const pageToRequest = isLoadMore ? this.page + 1 : 1;
			const params = {
				session_id: uni.getStorageSync('session_id'),
				page: pageToRequest,
				limit: this.limit,
			}
			myBusinessList(params).then(res => {
				this.loading = false;
				// 处理返回的数据
				if (res.code === 1 || res.code === 200) {
					const list = res.data.list || [];
					if (isLoadMore) {
						this.businessList = this.businessList.concat(list);
						this.page = res.data.current_page || pageToRequest;
					} else {
						this.businessList = list;
						this.page = 1;
					}
					
					const total = res.data.total || this.businessList.length;
					const lastPage = res.data.last_page || Math.ceil(total / this.limit);
					const currentPage = res.data.current_page || pageToRequest;
					this.hasMore = currentPage < lastPage;
				} else {
					uni.showToast({
						title: res.message || '获取商务列表失败',
						icon: 'none'
					});
				}
			}, () => {
				this.loading = false;
				uni.showToast({
					title: '网络异常，请重试',
					icon: 'none'
				});
			});
		},
		getCurrentNonthBusiness() {
			const params = {
				session_id: uni.getStorageSync('session_id'),
				aid:1
			}
			currentMonthBus(params).then(res => {
				// 处理返回的数据
				if (res.code === 200) {
					this.businessCard = res.data || {};
				} else {
					uni.showToast({
						title: res.message || '获取本月推荐商务列表失败',
						icon: 'none'
					});
				}
			}, () => {
				uni.showToast({
					title: '网络异常，请重试',
					icon: 'none'
				});
			});
		}
	}
}
</script>

<style lang="scss" scoped>
@import '../../static/style/common.css';

.recommendBusiness {
	padding: 0 30rpx 40rpx;
	background: #f7f7f7;

	.header {
		display: flex;
		justify-content: space-between;
		margin-top: 20rpx;
		border-radius: 16rpx;
		gap: 18rpx;

		>view {
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			font-size: 26rpx;
			padding: 28rpx 28rpx 34rpx 24rpx;
			flex: 1;
			border-radius: 16rpx;
			background: #fff;

			>view {
				color: #E61C2C;
				margin-top: 22rpx;

				text {
					font-size: 48rpx;
				}
			}
		}
	}

	.content {
		&-title {
			font-size: 32rpx;
			padding: 40rpx 0 24rpx;
			font-weight: bold;
		}

		&-list {
			&-item {
				display: flex;
				flex-direction: column;
				padding: 20rpx;
				background: #fff;
				margin-bottom: 20rpx;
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
					>view{
						display: flex;
						flex-direction: column;
						gap: 24rpx;
					}
&-right{
	text-align: right;
}
				}

			}
		}
	}
}
</style>
