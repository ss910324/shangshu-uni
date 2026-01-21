<template>
	<view class="ordering-my-order">
		<view class="order-tab">
			<my-tab :data="tabs" :currentIndex="currentIndex" @onSelectedTabs="onSelectedTabs"></my-tab>
			<span style="height: 1rpx; width: 100%;overflow: hidden; display: block; clear: both;">1</span>
			<Empty v-if="isEmpty"></Empty>
			<view class="list" v-else>
				<view class="row" v-for="(item, index) in list" :key="index">
					<view class="top">
						订单号：{{item.order_number}} 
					</view>
					<view class="item flex">
						<view class="img">
							<image :src="item.posterUrl"></image>
						</view>
						<view class="demo flex-1">
							<view class="name flex">
								<view class="flex-1">
									{{ item.movieName }}
								</view>
								<text class="status">
									{{ cinemaOrderStatusList[item.status] }}
								</text>
							</view>
							<view class="det">{{ item.cinemaName }}</view>
							<!-- <view class="det"> {{ getDate(item.specDesc) }}</view> -->
							<view class="det">已选择：
								<text class="seat" v-for="(aitem, aindex) in item.seats" :key="index +'-'+ aindex">
									{{ aitem.seatNames }}
								</text>
							</view>
							<view class="det">
								价格：<text class="price">¥{{ item.pay_price }}</text>
							</view>
							<view class="det" v-if="item.info.sessionBeginTime">开场时间：{{ item.info.sessionBeginTime }}</view>
							<view class="det" v-if="item.info.sessionEndTime">结束时间：{{ item.info.sessionEndTime }}</view>
						</view>
					</view>
					<view class="order-item flex aItem-center" v-if="item.created_at">
						<view class="lab flex-1">创建时间</view>
						<view class="input">{{ item.created_at }}</view>
					</view>
					<view class="order-item flex aItem-center" v-if="item.pay_time">
						<view class="lab flex-1">支付时间</view>
						<view class="input">{{ item.pay_time }}</view>
					</view>
					<view class="bottom">
						<button
							:plain="true" 
							type="primary" 
							size="mini" 
							@click="onDetails(item)"
						>
							查看详情{{ item.refund_status?' 有退款':'' }}
						</button>
					</view>
				</view>
				<uni-load-more status="noMore"></uni-load-more>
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
				
				isEmpty: false,
				
				tabs: ['全部','待支付', '已支付', '已完成', '已取消'],

				currentIndex: 0,
				
				cinemaOrderStatusList: ['未支付', '已支付', '已完成','已取消','部分退单', '退单',  '推送失败', '已出票', '取消中', '退款审核中', '退款驳回'],
				
				list: []
			}
		},
		onLoad(options) {
			this.currentIndex = options.status ? Number(options.status) : 0
		},
		
		onShow() {
			this.getOrderList()
		},
		
		methods: {
			
			onSelectedTabs(index) {
				this.currentIndex = index;
				this.getOrderList()
			},
			
			onDetails(data) {
				uni.navigateTo({
					url: '/shopEx/cinema/orderDetails/orderDetails?order_id=' + data.id
				})
			},
			
			getOrderList() {
				app.post('three.ApiMovie/orderList', {
					status: this.currentIndex - 1
				}, res => {
					if(res.code === 200) {
						this.list = res.data || []
						this.isEmpty = false
					} else {
						this.list = []
						this.isEmpty = true
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.ordering-my-order{
		.list{
			padding: 10px;
			.row{
				background-color: #FFFFFF;
				border-radius: 15px;
				margin-bottom: 5px;
				padding: 0 10px;
			}
			.top{
				padding: 10px 0;
				border-bottom: 1px solid rgba(0,0,0,0.1);
			}
			.item{
				padding: 10px 0;
				.img{
					border-radius: 6px;
					overflow: hidden;
					image{
						width: 200rpx;
						height: 250rpx;
						display: block;
					}
				}
				.demo{
					padding-left: 20rpx;
					min-width: 0;
					flex-direction: column;
					.name {
						font-size: 15px;
						text{
							color: #6639a6;
							font-size: 13px;
							padding-left: 20rpx;
						}
					}
					.det{
						padding-top: 7px;
						font-size: 13px;
						.seat{
							display: inline-block;
							color: #FF8F3E;
							font-size: 13px;
							padding-right: 10px;
						}
						.price{
							color: #FF4C4C;
						}
					}
				}
			}
			.bottom{
				padding: 10px 0;
				border-top: 1px solid rgba(0, 0, 0, 0.1);
				text-align: right;
				button[type='primary'][plain]{
					border: 1px solid #6639a6;
					color: #6639a6;
					vertical-align: middle;
				}
			}
		}
	}
</style>
