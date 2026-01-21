<template>
	<view class="container">
		<!-- 头部信息 -->
		<view class="info_header">
			<image :src="imgUrl + '/upload/userInfo/my/icon15.png'" mode="widthFix" class="top_img">
			</image>
			<view class="header_title flex">
				<uni-icons type="left" size="24" @click="goBack"></uni-icons>
				<text class="flex">签到排名</text>
			</view>
		</view>
		<scroll-view :style="'margin-top:'+(headHeight+44)+'px;height:calc(100vh - '+(headHeight+44)+'px);'"
			scroll-y="true" class="scroll-Y" @scrolltolower="onReachScollBottom">
			<view class="content">
				<view v-for="(item, index) in datalist" :key="index" class="item">
					<view class="f1">
						<image :src="item.headimg || imgUrl + '/static/img/touxiang.png'" mode="widthFix">
						</image>
						<view class="t1">{{item.nickname ? item.nickname : '未知'}}</view>

					</view>
					<view class="f2">
						<!-- <text class="t2">连续签到</text> -->
						<text class="t1">¥{{item.total_money ? item.total_money : 0}}</text>
						<!-- <text class="t2">天</text> -->
					</view>

				</view>
			</view>
		</scroll-view>
		<nomore v-if="nomore"></nomore>
		<nodata v-if="nodata"></nodata>
		<loading v-if="loading"></loading>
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
				headHeight: '',
				datalist: [],
				pagenum: 1,
				nomore: false,
				nodata: false,
				last_page: 0,
			};
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeight = data.height
			}).exec()

		},
		onLoad: function(opt) {
			this.getdata();
		},
		onPullDownRefresh: function() {
			this.datalist = []
			this.getdata();
		},

		methods: {
			onReachScollBottom() {
				this.pagenum++
				if (this.pagenum > this.last_page) {
					this.loadStatus = 'noMore'
				} else {

					this.getdata()
				}
			},
			goBack() {
				uni.navigateBack()
			},
			getdata: function(loadmore) {
				var that = this;
				this.nomore = false;
				this.nodata = false;
				that.loading = true;
				app.get('ApiSign/index', {
					pageNum: that.pagenum,
				}, function(res) {
					that.loading = false;
					var data = res.list.data;
					that.datalist = [...that.datalist, ...res.list.data]
					that.last_page = res.list.last_page
					that.total = res.list.total
					if (data.length == 0) {
						that.nodata = true;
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
		position: relative;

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
				text-align: center;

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
				padding: 20rpx;
				display: flex;
				align-items: center;
				/* 防止子元素溢出容器 */
				overflow: hidden;

				.f2 {
					/* 右侧占剩余空间，不设置flex:1也可以，用margin-left:auto顶到右边 */
					margin-left: auto;
					display: flex;
					flex-direction: row;
					line-height: 2;
					justify-content: flex-end;
					/* 固定右侧最小宽度（可选，根据内容调整） */
					min-width: 120rpx;

					.t1 {
						color: #E61C2C;
						font-size: 28rpx;
						font-weight: 500;
						margin: 0 10rpx;
					}

					.t2 {
						color: #999999;
						font-size: 28rpx;
					}


				}

				.f1 {

					font-size: 36rpx;
					display: flex;
					justify-content: flex-start;
					align-items: center;
					/* 关键：设置最大宽度（根据需求调整，例如占70%），剩余空间给f2 */
					max-width: 70%;
					/* 确保内容不会被压缩到太小 */
					min-width: 0;

					image {
						width: 88rpx;
						height: 88rpx;
						/* 图片固定尺寸，不被挤压 */
						flex-shrink: 0;
						border-radius: 50%;
					}

					.t1 {
						flex: 1;
						color: #212121;
						font-size: 28rpx;
						margin-left: 20rpx;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
						/* 允许文字容器在必要时缩小（配合min-width:0） */
						min-width: 0;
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