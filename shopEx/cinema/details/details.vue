<template>
	<view class="movies-details-content">
		<view class="top flex aItem-center" v-if="cinemaData">
			<view class="flex-1">
				<view class="name">{{ cinemaData.name }}</view>
				<view class="address">{{ cinemaData.address }}</view>
			</view>
			<view class="guide flex aItem-center" @click="onGuide(cinemaData)">
				<uni-icons type="location" size="15" color="#ff8f3e"></uni-icons>
				<text>导航去这里</text>
			</view>
		</view>
		<view v-if="swiperList.length > 0">
			<view class="swiper-wrapper">
				<view class="bg" :style="{backgroundImage: 'url('+swiperList[currentIndex].posterUrl+')'}"></view>
				<scroll-view class="scroll-view_H" scroll-x="true" :show-scrollbar="false" :scroll-left="scrollLeft" @scroll="scroll">
					<view style="display: inline-block;" :style="{width: padding + 'px', height: height+ 'px'}"></view>
					<view class="scroll-view-item_H" v-for="(item, index) in swiperList" :key="index" @click="selectMovies(index)">
						<!-- width: width * ratio + 'px', height: height * ratio + 'px' -->
						<image :animation="animationData" v-if="index === currentIndex" :src="item.posterUrl" :style="{border: '2px solid #FFF'}"></image>
						<image v-else :src="item.posterUrl"></image>
					</view>
					<view style="display: inline-block;" :style="{width: padding + 'px', height: height+ 'px'}"></view>
				</scroll-view>
			</view>
			<view class="brief">
				<view class="name">
					<text>{{ swiperList[currentIndex].name }}</text>
					<text class="rate">
						评分: <text class="num">{{ swiperList[currentIndex].score }}</text>
					</text>
				</view>
				<view class="details ellipsis">{{swiperList[currentIndex].duration}}分钟/{{swiperList[currentIndex].category}}{{ swiperList[currentIndex].description }}</view>
			</view>
			<scroll-view class="tab-content" scroll-x="true" :show-scrollbar="false">
				<view class="tab" :class="currentDateIndex === index ? 'active': ''" v-for="(item, index) in date" :key="index" @click="onSelectDate(index)">
					<view>{{ formatDate(item.showDate) }}</view>
					<view>{{ subDate(item.showDate) }}</view>
				</view>
			</scroll-view>
			<view class="list" v-if="sessions.length > 0">
				<view class="item flex aItem-center" v-for="(item, index) in sessions" :key="index">
					<view class="time">
						<view class="start">{{ formatTime(item.showTime) }}</view>
						<view class="end">{{ formatTime(item.endTime) }}散场</view>
					</view>
					<view class="det flex-1">
						<view>{{ item.version }}</view>
						<view>{{ item.hall }}</view>
					</view>
					<view class="flex-1">
						<view class="price-box">
							<text class="price normal-price">¥{{ item.sellPrice }}</text>
						</view>
					</view>
					<view class="btn" @click="onSeat(item)">购票</view>
				</view>
			</view>
			<view class="notice" v-else>暂无排期</view>
		</view>
		<uni-load-more :status="loading"></uni-load-more>
	</view>
</template>

<script>
	import { nav } from '../../common/utils';
	
	const app = getApp()
	export default {
		data() {
			return {
				loading: 'loading',
				movieId: "",
				movieCode: "",
				cinemaId: "",
				cinemaCode: "",
				lat: "",
				lng: "",
				cinemaData: null,
				date: [],
				sessions: [],
				movie: [],
				movieData: null,
				currentIndex: 0,
				currentDateIndex: 0,
				currentSelectedDate: "",
				width: 80,
				height: 110,
				ratio: 1.2,
				padding: 0,
				scrollLeft: 0,
				isScrolling: false,
				scrollTimer: null,
				startX: 0,
				gap: 20,
				animationData: null,
				swiperList: []
			}
		},
		onLoad(options) {
			this.movieId = options.movieId || "";
			this.movieCode = options.movieCode || "";
			this.cinemaId = options.cinemaId || "";
			this.cinemaCode = options.cinemaCode || "";
			this.lat = options.lat || '';
			this.lng = options.lng || '';
			this.padding = uni.getWindowInfo().screenWidth / 2 - (this.width * this.ratio + this.gap) / 2;
			this.getCinemaShows()
		},
		methods: {
			scroll(event) {
				if (!this.isScrolling) {
					this.isScrolling = true;
					this.startX = event.detail.scrollLeft;
				}
				clearTimeout(this.scrollTimer);
				this.scrollTimer = setTimeout(() => {
					this.isScrolling = false;
					this.scrollLeft = event.detail.scrollLeft;
					let num = Math.round((event.detail.scrollLeft - this.startX) / (this.width + this.gap));
					this.setPosition(this.currentIndex + num);
				}, 100);
			},
			async selectMovies(index) {
				this.movieId = this.swiperList[index].movieId
				this.movieCode = this.swiperList[index].movieCode
				await this.getCinemaShows()
				this.setPosition(index);
			},
			setPosition(index) {
				this.currentIndex = index;
				this.scrollLeft = index * (this.width + this.gap);
				var animation = uni.createAnimation({
					duration: 200,
					timingFunction: "linear"
				})
				animation.width(this.width * this.ratio).height(this.height * this.ratio).step()
				this.animationData = animation.export();
				this.date = this.swiperList[index].shows || []
				
				console.log('setPosition', index, this.date)
				this.onSelectDate(0)
			},
			onGuide(cinemaData) {
				nav(this.lat, this.lng, cinemaData.name, cinemaData.address)
			},
			onSelectDate(index) {
				this.currentDateIndex = index;
				console.log('onSelectDate', this.currentDateIndex, this.date)
				if(this.date.length > 0) {
					this.currentSelectedDate = this.date[this.currentDateIndex].showDate || "";
					this.sessions = this.date[this.currentDateIndex].sessions || [];
				} else {
					this.currentSelectedDate = ""
					this.sessions = []
				}
				
				console.log('onSelectDate', this.sessions)
			},
			onSeat(data) {
				if (app.globalData.realAuthInfo &&
				    (app.globalData.realAuthInfo.is_realname === 0 || 
				     app.globalData.realAuthInfo.is_realname === undefined ||
					  app.globalData.realAuthInfo.is_realname === null
					 )) {
					uni.showModal({
						title: '提示',
						content: '请先完成实名认证',
						confirmText: '去认证',
						cancelText: '暂不',
						success: (res) => {
							if (res.confirm) {
								// 用户点击确定按钮
								uni.navigateTo({
									url: '/my/my/setrealname',
									success: () => {
										console.log('成功跳转到实名认证页面');
									},
									fail: (err) => {
										console.error('跳转失败:', err);
										uni.showToast({
											title: '跳转失败，请稍后再试',
											icon: 'none'
										});
									}
								});
							}
						}
					});
					return;
				}
				uni.setStorageSync("pic", this.swiperList[this.currentIndex].posterUrl);
				uni.navigateTo({
					url: "/shopEx/cinema/seat/seat?sessionId=" + data.sessionId + "&date=" + this.currentSelectedDate + 
					"&cinemaId=" + this.cinemaData.cinemaId + "&cinemaCode=" + this.cinemaData.cinemaCode +
					"&movieId=" + this.swiperList[this.currentIndex].movieId + "&movieCode=" + this.swiperList[this.currentIndex].movieCode + "&lat=" + this.lat + "&lng=" + this.lng
				})
			},
			getCinemaShows() {

				const that = this
				that.loading = 'loading'
				app.post('three.ApiMovie/getCinemaShows', {
					movieId: this.movieId,
					movieCode: this.movieCode,
					cinemaId: this.cinemaCode
				}, res => {
					this.$nextTick(() => {
						this.loading = 'noMore'
					})
					if(res.code === 200) {
						that.cinemaData = res.data.cinema || null
						that.swiperList = res.data.movieShows || []
						
						if(that.swiperList.length > 0) {
							let index = that.swiperList.findIndex(item => item.movieCode == that.movieCode)
							if(index === -1) {
								that.currentIndex = 0;
							} else {
								that.currentIndex = index;
							}
							that.setPosition(that.currentIndex)
						}
					}
				})
			},
			formatDate(date) {
				date = date.replace(/\-/g, "/");
			    const now = new Date(this.getDate());
			    const target = new Date(date);
			
			    const oneDay = 24 * 60 * 60 * 1000;
			
			    if (target.getTime() === now.getTime()) {
			        return '今天';
			    } else if (target.getTime() - now.getTime() === oneDay) {
			        return '明天';
			    } else if (target.getTime() - now.getTime() === 2 * oneDay) {
			        return '后天';
			    }
			
			    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
			    return days[target.getDay()];
			},
			formatTime(time) {
				return time.split('T')[1].slice(0, 5)
			},
			subDate(date) {
				return date.slice(5, date.length + 1)
			},
			getDate() {
				const date = new Date();
				const year = date.getFullYear();
				const month = date.getMonth() + 1;
				const day = date.getDate();
				
				return year + "/" + month + "/" + day
			}
		}
	}
</script>
<style>
	page{
		background-color: #FFFFFF;
	}
</style>
<style lang="scss" scoped>
	.swiper-wrapper {
		position: relative;
		overflow: hidden;
		&::after{
			content: "";
			width: 0;
			height: 0;
			border-left: 8px solid transparent;
			border-right: 8px solid transparent;
			border-bottom: 8px solid white;
			position: absolute;
			bottom: 0;
			left: 50%;
			margin-left: -10px;
		}
	}
	.bg{
		width: 100%;
		height: 160px;
		filter: grayscale(0.4) blur(5px);
		background-size: cover;
		background-position: center;
	}
	.scroll-view_H {
		display: flex;
		align-items: flex-end;
		white-space: nowrap;
		width: 100%;
		position: absolute;
		left: 0;
		bottom:0;
	}
	.scroll-view-item_H {
		display: inline-block;
		padding: 10px;
		
		image{
			display: block;
			width: 80px;
			height: 110px;
			box-sizing: border-box;
		}
	}
	.movies-details-content {
		.top{
			padding: 20rpx;
			.name{
				font-size: 15px;
			}
			.address{
				padding-top: 20rpx;
				font-size: 13px;
				color: #666666;
				.text{
					display: inline-block;
					vertical-align: middle;
					margin-top: -5px;
				}
			}
			.guide{
				padding-top: 10rpx;
				font-size: 13px;
				color: #FF8F3E;
				text{
					vertical-align: middle;
					display: inline-block;
					margin-top: -3px;
				}
			}
		}
		.brief{
			padding: 10rpx 100rpx 10rpx 100rpx;
			text-align: center;
			.rate{
				color: #999999;
				font-size: 13px;
				.num{
					font-size: 16px;
					font-weight: 600;
					color: #FF8F3E;
				}
			}
			.details{
				font-size: 13px;
				padding-top: 10rpx;
			}
		}
		.tab-content{
			white-space: nowrap;
			width: 100%;
			padding: 0 20rpx;
			box-sizing: border-box;
			border-bottom: 1px solid rgba(0,0,0,0.1);
			.tab{
				display: inline-block;
				padding: 10rpx 30rpx;
				position: relative;
				font-size: 12px;
				text-align: center;
				&.active{
					color: #FF8F3E;
					&::after{
						content: "";
						width: 100%;
						height: 2rpx;
						background-color: #FF8F3E;
						position: absolute;
						bottom: 0;
						left: 0;
						transform: scaleX(0.4);
					}
				}
			}
		}
		.notice{
			padding: 10px;
			text-align: center;
			color: #999999;
		}
		.list{
			padding: 10rpx 20rpx;
			.item{
				padding: 20rpx 0;
				position: relative;
				border-bottom: 1px solid rgba(0,0,0,0.1);
				&:last-child{
					border: none;
				}
				.time{
					text-align: center;
					padding-right: 30px;
					padding-left: 10px;
					.start{
						font-size: 18px;
						font-weight: 500;
					}
					.end{
						font-size: 12px;
					}
				}
				.det{
					font-size: 12px;
					flex: 1;
				}
				.price-box{
					text-align: center;
					font-size: 12px;
					.price {
						font-size: 15px;
						font-weight: 500;
						color: #FF4C4C;
					}
				}
				.btn{
					padding: 10rpx 30rpx;
					height: 30px;
					color: #FF8F3E;
					font-size: 13px;
					border: 1px solid #FF8F3E;
					display: inline-block;
					border-radius: 30rpx;
				}
			}
		}
	}
</style>
