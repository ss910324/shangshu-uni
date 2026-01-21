<template>
	<view class="hotel-box">
		<!-- 酒店简介 -->
		<view class="hotel-section hotel-introduce">
			<h3 class="section-title">酒店简介</h3>
			<view class="section-content intro-content">
				<rich-text :nodes="hotelInfo.description" v-if="hotelInfo.description"></rich-text>
				<view v-else>暂无酒店简介信息</view>
			</view>
		</view>
		
		<!-- 设施服务 -->
		<view class="hotel-section hotel-fw">
			<h3 class="section-title">设施服务</h3>
			<view class="section-content facilities-container">
				<view class="facility-item" 
				      v-for="(item,index) in hotelInfo.combinedItems" 
				      :key="index"
				      v-if="item.name">
					{{item.name}}
				</view>
				<view v-if="!hotelInfo.combinedItems || hotelInfo.combinedItems.length === 0">
					暂无设施服务信息
				</view>
			</view>
		</view>
		
		<!-- 酒店地址 -->
		<view class="hotel-section hotel-address">
			<h3 class="section-title">酒店地址</h3>
			<view class="section-content address-content">
				<uni-icons type="location" size="22" color="#ff6b3b" class="location-icon"/>
				<text class="address-text">{{hotelInfo.address || '地址未知'}}</text>
				<button class="location-btn" @click="onLocation">
					<uni-icons type="map" size="18" color="#fff"/>
					<text class="btn-text">查看地图</text>
				</button>
			</view>
		</view>
	</view>
</template>

<script>
const app = getApp()
export default {
	data() {
		return {
			hotelInfo: {}
		}
	},
	onLoad(options) {
		// 解析JSON字符串为对象
		this.hotelInfo = JSON.parse(decodeURIComponent(options.hotelInfo));
		console.log(this.hotelInfo, 'hotelInfo')
		
		// 合并数组并过滤空值
		const services = this.hotelInfo.services || [];
		const facilities = this.hotelInfo.facilities || [];
		this.hotelInfo.combinedItems = [...services, ...facilities].filter(item => item && item.name);
	},
	methods: {
		onLocation() {
			// 查看地图的逻辑
			console.log('查看地图:', this.hotelInfo.address);
			// 可以在这里调用地图API或导航到地图页面
		}
	}
}
</script>

<style scoped>
.hotel-box {
	padding: 24rpx 20rpx;
	min-height: 100vh;
	color: #666666;
}

/* 通用区块样式 */
.hotel-section {
	margin-bottom: 40rpx;
	background-color: #ffffff;
	padding: 24rpx 20rpx;
	border-radius: 16rpx;
	
}

.section-title {
	font-size: 30rpx;
	color: #333333;
	font-weight: bold;
	margin-bottom: 20rpx;
	padding-left: 10rpx;
}

.section-content {
	font-size: 26rpx;
	line-height: 1.6;
	background-color: #ffffff;
}

/* 简介部分 */
.intro-content {
	text-align: justify;
	padding: 10rpx;
}

/* 设施服务部分 */
.facilities-container {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx; /* 元素间距 */
	padding: 10rpx 0;
}

.facility-item {
	background-color: #f5f7fa;
	padding: 12rpx 24rpx;
	border-radius: 30rpx;
	font-size: 24rpx;
	color: #666666;
	white-space: nowrap;
}

/* 地址部分 */
.address-content {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 16rpx;
	padding: 10rpx;
}

.location-icon {
	margin-right: 8rpx;
}

.address-text {
	flex: 1;
	line-height: 1.5;
}

.location-btn {
	color: #ffffff;
	border-radius: 20rpx;
	padding: 8rpx 18rpx;
	display: flex;
	align-items: center;
	gap: 6rpx;
	font-size: 24rpx;
}

.btn-text {
	font-size: 22rpx;
}
</style>
