<template>
	<view class="train_ticket">
		<image :src="imgUrl + '/upload/train_ticket/img_1.png'" mode="aspectFill" class="top_img"></image>
		<view class="ticket_dest">
			<view class="dest_box">
				<view class="flex line_1">
					<text class="flex" @click="goChoosecity('originstation')">{{ start_name }}</text>
					<image :src="imgUrl + '/upload/train_ticket/icon_1.png'" mode="" @click="onChange"></image>
					<text class="flex" @click="goChoosecity('terminal')">{{ end_name }}</text>
				</view>
				<view class="example_body flex" @click="onOpencalendar">
					<text class="flex">{{ from_date }}</text>
					<text class="flex">{{ theWeek }}</text>
				</view>
				<view class="radio_box flex" @click="onRadio">
					<image v-if="actRadio == false" :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""></image>
					<image v-else :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
					<text>只看高铁/动车</text>
				</view>
				<view class="query_btn flex" @click="onQuery">
					查询车票
				</view>
				<view class="last_line flex">
					<view class="line_lfet flex">
						<text class="flex" v-for="(item, index) in keyword_log" :key="index">{{ item }}</text>
					</view>
					<view class="line_right" @tap="Clearhistory" v-if="keyword_log.length > 0">
						清除历史
					</view>
				</view>
			</view>
		</view>

		<!-- 使用条件渲染确保日历组件默认不渲染 -->
		<view v-if="showCalendar"
			style="position: fixed; z-index: 999; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.5);">
			<uni-calendar ref="calendar" class="uni-calendar--hook" :clear-date="true" :date="info.date"
				:insert="info.insert" :lunar="info.lunar" :startDate="info.startDate" :endDate="info.endDate"
				:range="info.range" @confirm="confirm" @close="close" />
		</view>

		<!-- 底部导航 -->
		<view class="bottom_nav flex">
			<view class="flex">
				<image :src="imgUrl + '/upload/train_ticket/tab_act_1.png'" mode=""></image>
				<text style="color: #016FF7;">首页</text>
			</view>
			<view class="flex" @click="goPage('订单')">
				<image :src="imgUrl + '/upload/train_ticket/tab_2.png'" mode=""></image>
				<text>订单</text>
			</view>
			<view class="flex" @click="goPage('我的')">
				<image :src="imgUrl + '/upload/train_ticket/tab_3.png'" mode=""></image>
				<text>我的</text>
			</view>
		</view>
	</view>
</template>

<script>
const app = getApp()
import {
	baseURL
} from '@/common/comUrl.js'
export default {
	data() {
		const currentDate = this.getDate({format: true})
		return {
			imgUrl: baseURL,
			single: new Date().toISOString().slice(0, 10),
			actRadio: false,
			start_name: '北京',
			end_name: '上海',
			from_date: currentDate,
			theWeek: '',
			keyword_log: [],
			isRotate: false,
			showCalendar: false,
			info: {
				date: '',
				insert: false,
				lunar: false,
				startDate: '',
				endDate: '',
				range: false
			}
		}
	},
	onShow() {
		this.actRadio = false
		// 获取当前日期
		let currentDate = new Date();
		// 星期数组
		let weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
		// 获取星期
		let weekDay = currentDate.getDay();
		// 打印星期
		this.theWeek = weekDays[weekDay]
		if (uni.getStorageSync('start_name')) {
			this.start_name = uni.getStorageSync('start_name')
		}
		if (uni.getStorageSync('end_name')) {
			this.end_name = uni.getStorageSync('end_name')
		}
		// uni.getStorageSync('ceshi')
		this.getPersinfo()
	},
	methods: {
		// 清除历史/ApiTrainTicket/deleteKeywordLog
		Clearhistory() {
			const that = this
			app.get('/api/train/deleteKeywordLog', {
				type: 1
			}, (res) => {
				console.log(res);
				if (res.code == 200) {
					uni.showToast({
						title: '操作成功！',
						icon: 'none'
					})
					this.getPersinfo()
				} else {
					uni.showToast({
						title: res.message,
						icon: 'none'
					})
				}
			}, function (err) {
				console.error('获取配置失败', err)
			})
		},

		// 获取个人信息/?s=/ApiTrainTicket/getCustomerInfo&aid=1
		getPersinfo() {
			const that = this
			app.get('/api/train/getCustomerInfo', {}, (res) => {
				console.log(res);
				this.keyword_log = res.data.keyword_log
			}, function (err) {
				console.error('获取配置失败', err)
			})
		},
		// 点击交换
		onChange() {
			let start_name = this.start_name
			let end_name = this.end_name
			this.start_name = end_name
			this.end_name = start_name
			uni.setStorageSync('start_name', this.start_name)
			uni.setStorageSync('end_name', this.end_name)

		},
		// 点击日历
		onOpencalendar() {
			this.showCalendar = true;
			// 确保DOM更新后再调用open方法
			this.$nextTick(() => {
				if (this.$refs.calendar) {
					this.$refs.calendar.open();
				}
			});
		},
		close() {
			this.showCalendar = false;
			console.log('弹窗关闭');
		},
		confirm(e) {
			this.from_date = e.fulldate
			this.theWeek = e.lunar.ncWeek
			console.log('confirm 返回:', e)
		},
		goChoosecity(name) {
			if (name == 'originstation') {
				// 始发站
				uni.navigateTo({
					url: '/shopEx/trainTicket/city?name=' + name
				})
			} else if (name == 'terminal') {
				// 终点站
				uni.navigateTo({
					url: '/shopEx/trainTicket/city?name=' + name
				})

			}

		},
		goPage(name) {
			if (name == '订单') {
				uni.navigateTo({
					url: '/shopEx/trainTicket/order/orderList'
				})
			} else if (name == '我的') {
				uni.navigateTo({
					url: '/shopEx/trainTicket/mine/mine'
				})
			}
		},
		onRadio() {
			this.actRadio = !this.actRadio
		},
		maskClick(e) {
			console.log('maskClick事件:', e);
		},
		onQuery() {
			let formDate = {
				'from_station': '',
				'to_station': '',
				'from_date': '',
				'trains_type': '',
				'theWeek': ''
			}
			formDate.from_station = this.start_name
			formDate.to_station = this.end_name
			formDate.from_date = this.from_date
			formDate.theWeek = this.theWeek
			if (this.actRadio == false) {
				formDate.trains_type = 0
			} else {
				formDate.trains_type = 1
			}
			console.log(formDate);
			uni.navigateTo({
				url: '/shopEx/trainTicket/index/searchtrainTickets?formDate=' + JSON.stringify(formDate)
			})
		},
		getDate(type) {
			const date = new Date();
			let year = date.getFullYear();
			let month = date.getMonth() + 1;
			let day = date.getDate();

			if (type === 'start') {
				year = year - 10;
			} else if (type === 'end') {
				year = year + 10;
			}
			month = month > 9 ? month : '0' + month;
			day = day > 9 ? day : '0' + day;
			return `${year}-${month}-${day}`;
		}
	}
}
</script>

<style lang="scss" scoped>
view {
	box-sizing: border-box;
}

.flex {
	display: flex;
	align-items: center;
}

.train_ticket {
	.top_img {
		width: 100%;
		height: 360rpx;
	}

}

.ticket_dest {
	padding: 0 30rpx;
	margin-top: -25rpx;
	position: relative;
	z-index: 1;

	.dest_box {
		width: 100%;
		// height: 492rpx;
		border-radius: 24rpx;
		opacity: 1;
		background: #ffffff;
		padding: 34rpx 30rpx;

		.line_1 {
			justify-content: space-around;
			// .rotate_img{
			//     transition: all 0.5s;
			//     -ms-transition: all 0.5s;
			//     -moz-transition: all 1s;
			//     -webkit-transition: all 0.5s;
			//     -o-transition: all 0.5s;
			// }
			// .rotate_img:hover {
			// 		transform: rotate(360deg);
			// 		-ms-transform: rotate(360deg);
			// 		-webkit-transform: rotate(360deg);
			// 		-o-transform: rotate(360deg);
			// 		-moz-transform: rotate(360deg);
			// }

			text {
				color: #000000;
				font-size: 36rpx;
				font-weight: bold;
			}

			image {
				width: 56rpx;
				height: 52rpx;
			}
		}

		// /deep/.uni-date{
		// 	flex: inherit !important;
		// 	width: auto !important;
		// 	margin-right: 20rpx;
		// }
		// /deep/.uni-date__x-input{
		// 	color: #1a1a1a;
		// 	font-size: 36rpx;
		// 	font-weight: 500;
		// }
		// /deep/.icon-calendar{
		// 	display: none;
		// }
		.example_body {
			margin-top: 36rpx;
			width: 100%;
			border-top: 2rpx solid #F7F7F7;
			border-bottom: 2rpx solid #F7F7F7;
			padding: 32rpx 0;

			text:nth-child(1) {
				color: #1A1A1A !important;
				margin-right: 20rpx;
				font-size: 32rpx;
			}

			text {
				color: #666666;
				font-size: 26rpx;
				font-weight: 500;
			}
		}

		.radio_box {
			margin-top: 28rpx;

			image {
				width: 28rpx;
				height: 28rpx;
				margin-right: 8rpx;
			}

			text {
				color: #212121;
				font-size: 28rpx;
				font-weight: 中等;
			}
		}

		.query_btn {
			width: 100%;
			height: 90rpx;
			border-radius: 102rpx;
			opacity: 1;
			background: linear-gradient(90deg, #028ff9 0%, #016ef7 100%);
			color: #ffffff;
			font-size: 30rpx;
			font-weight: bold;
			justify-content: center;
			margin: 28rpx 0;
		}

		.last_line {
			color: #999999;
			font-size: 24rpx;
			justify-content: space-between;

			.line_lfet {
				width: 80%;
				overflow: visible;
				overflow-y: scroll;

				text {
					margin-right: 20rpx;
					white-space: nowrap;
				}
			}

			.line_right {}
		}
	}

}

.bottom_nav {
	width: 100%;
	min-height: 100rpx;
	opacity: 1;
	background: #ffffff;
	padding: 10rpx 64rpx;
	justify-content: space-between;
	position: fixed;
	bottom: 0;
	left: 0;
	padding-bottom: constant(safe-area-inset-bottom);
	/* 兼容 iOS < 11.2 */

	padding-bottom: env(safe-area-inset-bottom);

	/* 兼容 iOS >= 11.2 */
	view {
		flex-direction: column;
		justify-content: center;
	}

	image {
		width: 48rpx;
		height: 48rpx;
		opacity: 1;
		margin-bottom: 5rpx;
	}

	text {
		color: #999999;
		font-size: 24rpx;
		font-weight: 500;
	}
}
</style>
