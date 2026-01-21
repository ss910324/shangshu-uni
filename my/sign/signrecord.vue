<template>
	<view class="container">
		<!-- 头部信息 -->
		<view class="info_header">
			<image :src="imgUrl + '/upload/userInfo/my/icon15.png'" mode="widthFix" class="top_img">
			</image>
			<view class="header_title flex">
				<uni-icons type="left" size="24" @click="goBack"></uni-icons>
				<text class="flex">签到记录</text>
			</view>
		</view>
		<view class="content" :style="'margin-top:'+(headHeight+44)+'px;height:calc(100vh - '+(headHeight+44)+'px);'">
			<view v-for="(item, index) in datalist" :key="index" class="item">
				<view class="f1">
					<text class="t1">连续签到{{item.continuous_days}}天</text>
					<text class="t2" v-if="item.status_text">{{item.status_text}}</text>
					<text class="t2">{{item.check_in_date}}</text>
				</view>
				<view class="f2">
					<image :src="imgUrl + '/upload/userInfo/my/icon16.png'" mode="widthFix">
					</image>
					<text class="t1">+{{item.points_earned}}</text>
				</view>
			</view>
		</view>

		<nomore v-if="nomore"></nomore>
		<nodata v-if="nodata"></nodata>
		<loading v-if="loading"></loading>
		<dp-tabbar :opt="opt"></dp-tabbar>
		<popmessage ref="popmessage"></popmessage>
	</view>
</template>

<script>
	var app = getApp();
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		data() {
			return {
				imgUrl: baseURL,
				opt: {},
				loading: false,
				isload: false,
				menuindex: -1,
				headHeight: 0,
				st: 0,
				datalist: [],
				pagenum: 1,
				nomore: false,
				nodata: false,
			};
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeight = data.height
			}).exec()

		},
		onLoad: function(opt) {
			this.opt = app.getopts(opt);
			
		},
		onPullDownRefresh: function() {
			this.pagenum = 1;
			this.datalist = [];
			this.getdata();
		},
		onShow() {
			this.getdata();
		},
		methods: {
			onReachScollBottom: function() {
				if (!this.nodata && !this.nomore) {
					this.pagenum = this.pagenum + 1;
					this.getdata(true);
				}
			},
			goBack() {
				uni.navigateBack()
			},
			changetab: function(e) {
				var st = e.currentTarget.dataset.st;
				this.st = st
				uni.pageScrollTo({
					scrollTop: 0,
					duration: 0
				});
				this.getdata();
			},
			getdata: function(loadmore) {
				// if (!loadmore) {
				// 	this.pagenum = 1;
				// 	this.datalist = [];
				// }
				var that = this;
				var pagenum = that.pagenum;
				var st = that.st;
				this.nomore = false;
				this.nodata = false;
				that.loading = true;
				app.get('/api/member/checkinHistory', {
					st: st,
					pagenum: pagenum
				}, function(res) {
					that.loading = false;
					var data = res.data.list;

					if (pagenum == 1) {
						that.datalist = data;
						if (data.length == 0) {
							that.nodata = true;
						}
						that.loaded();
					} else {
						if (data.length == 0) {
							that.nomore = true;
						} else {
							var datalist = that.datalist;
							var newdata = datalist.concat(data);
							that.datalist = newdata;
						}
					}
				});
			}
		}
	};
</script>
<style scoped lang="less">
	.flex {
		display: flex;
		align-items: center;
	}

	.container {

		.info_header {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			padding-top: 44px;

			.top_img {
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				z-index: 0;
				object-fit: cover;
				/* 图片自适应填充 */
				pointer-events: none;

			}

			.header_title {
				position: relative;
				z-index: 1;
				font-size: 36rpx;
				padding: 24rpx 20rpx;

				/* 文字颜色确保可见（根据图片调整） */
				image {
					width: 40rpx;
					height: 40rpx;
				}

				text {
					margin: auto;
					z-index: 2;
				}

			}
		}

		.content {
			padding: 30rpx;
			padding-top: 0;
			position: relative;
			z-index: 1;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch;
			/* iOS弹性滚动 */

			.item {
				width: 100%;
				margin: 20rpx 0;
				background: #fff;
				border-radius: 5px;
				padding: 20rpx 20rpx;
				display: flex;
				align-items: center;

				.f1 {
					flex: 1;
					display: flex;
					flex-direction: column;
					line-height: 2;

					.t1 {
						color: #212121;
						font-size: 28rpx;
						word-break: break-all;
						overflow: hidden;
						text-overflow: ellipsis;
					}

					.t2 {
						color: #999999;
						font-size: 24rpx;
					}

					.t3 {
						color: #999999;
						font-size: 24rpx;
					}
				}

				.f2 {
					flex: 1;
					font-size: 36rpx;
					text-align: right;
					display: flex;
					justify-content: flex-end;
					align-items: center;

					image {
						width: 44rpx;
						height: 44rpx;
					}

					.t1 {
						color: #212121;
						font-size: 28rpx;
						margin-left: 10rpx;
					}
				}
			}
		}
	}



	.relative {
		position: relative;
	}

	.content .item:last-child {
		border: 0
	}
</style>