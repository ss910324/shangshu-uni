<template>

		<view class="air-tab-bar ">
			<view   @click="onSwitchTab(index)" v-for="(item, index) in ticketTabbar" :key="index">
				<image 
				  :src="currentIndex === index ? (imgUrl + item.activeSrc) : (imgUrl + item.src)" 
				  mode="widthFix"
				  :data-type="currentIndex === index ? 'active' : 'normal'"
				/>
				<view class="text">{{ item.name }}</view>
			</view>
		</view>
	
</template>

<script>
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		name: "airticketTabBar",
		props: {
			currentIndex: {
				type: Number,
				default: 0
			}
		},
		data() {
			return {
				imgUrl: baseURL,
				ticketTabbar: [
				  {
				    src: '/upload/airticket/tab_1.png', // 未激活图片
				    activeSrc: '/upload/airticket/tab_act_1.png', // 激活图片（原代码中仅首页有激活图，需补充其他Tab）
				    name: '首页'
				  },
				  {
				    src: '/upload/airticket/tab_2.png',
				    activeSrc: '/upload/airticket/tab_act_2.png',
				    name: '订单'
				  },
				  // {
				  //   src: '/upload/airticket/tab_3.png',
				  //   activeSrc: '/upload/airticket/tab_act_3.png',
				  //   name: '我的'
				  // }
				]
			};
		},
		methods: {
			onSwitchTab(index) {
				if (this.currentIndex === index) return
				if (index === 0) {
					// 飞机
					uni.navigateTo({
						url: '/shopEx/internationalairticket/index/index'
					})
				}
				if (index === 1) {
					// 订单
					uni.navigateTo({
						url: '/shopEx/internationalairticket/flight-order/index'
					})
				}
				if (index === 2) {
					// 订单
					uni.navigateTo({
						url: '/shopEx/cinema/myOrder/myOrder?status=0'
					})
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.air-tab-bar {
		width: 100%;
		height: 110rpx;
		opacity: 1;
		background: #ffffff;
		padding: 10rpx 0rpx;
		justify-content: space-around;
		position: fixed;
		bottom: 0;
		padding-bottom: 1%;
		left: 0;
		padding-bottom: calc(10rpx + env(safe-area-inset-bottom)); // 适配安全区
		display: flex;
		
		view {
			flex-direction: column;
			justify-content: center;
			padding-bottom: 30rpx;
		}

		image {
			width: 48rpx;
			height: 48rpx;
			opacity: 1;
		}

		text {
			color: #999999;
			font-size: 24rpx;
			font-weight: 500;
			
		}
	}
</style>