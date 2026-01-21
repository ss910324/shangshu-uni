<template>
	<view class="all_games">
		<view class="task_header flex"
			:style="{ paddingTop: '44px', backgroundColor: headerBgColor, transition: 'background-color 0.3s ease' }">
			<uni-icons type="left" size="30" @click="onBack"></uni-icons>
			<view class="header_text flex">全部游戏</view>
		</view>
		<view class="games_cont flex" :style="'height:calc(100vh - ' + (headHeigth) + 'px);top:' + headHeigth + 'px;'">
			<view class="left_select_box">
				<scroll-view scroll-y class="scroll-Y" :style="'height:calc(100vh - ' + (headHeigth) + 'px);'">
					<view class="flex select_box_item" :class="act == index ? 'active_box' : ''"
						v-for="(item, index) in typeMap" :key="index" @click.stop="onSelect(item, index)">
						<text class="flex" :class="act == index ? 'active' : ''">{{ item.name }}</text>
					</view>
				</scroll-view>
			</view>
			<view class="right_select_box">
				<scroll-view scroll-y class="scroll-Y" :style="'height:calc(100vh - ' + (headHeigth+44) + 'px);'"
					@scrolltolower="loadMore" @scroll="onScroll" scroll-with-animation enable-back-to-top lower-threshold="50">
					<view class="game_list_container">
						<view class="game_item flex" v-for="(item, index) in gameList" :key="index">
							<image :src="item.image" mode=""></image>
							<view class="flex">
								<text class="flex">{{ item.name }}</text>
								<text class="flex">{{ item.category.name }}</text>
							</view>
							<text class="flex btn_text" @click.stop="onPlay(item)">立即玩</text>
						</view>
						<!-- 加载状态提示 -->
						<view class="load-more flex" v-if="gameList.length > 0">
							<text v-if="loading">加载中...</text>
							<text v-else-if="!hasMore">没有更多数据了</text>
							<text v-else>上拉加载更多</text>
						</view>
					</view>
				</scroll-view>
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
		return {
			headHeigth: 0,
			imgUrl: baseURL,
			typeMap: [],
			list: [],
			act: 0,
			gameList: [],
			
			// 分页相关数据
			currentPage: 1,
			perPage: 10,
			hasMore: true,
			loading: false,
			total: 0
		}
	},
	onReady() {
		//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'

		uni.createSelectorQuery().select('.task_header').boundingClientRect(data => {
			this.headHeigth = data.height
			console.log(data)
		}).exec()
		// uni.createSelectorQuery().select('.bottom_filte').boundingClientRect(data => {
		//  this.bottomHeight = data.height
		//  console.log(data)
		// }).exec()
	},
	onShow() {
		this.getCategoryid()
	},
	methods: {
		onBack() {
			// 返回上一页
			uni.navigateBack()
		},
		onPlay(item) {
			if (this._openingJdMiniProgram) return
			if (!item.appid) {
				uni.showToast({
					title: '游戏不存在',
					icon: 'none'
				})
				this._openingJdMiniProgram = false
				return
			}

			let appId = item.appid
			let path = uni.getStorageSync('path')
			let envVersion = uni.getStorageSync('envVersion')
			const done = () => {
				setTimeout(() => {
					this._openingJdMiniProgram = false
				}, 300)
			}
			uni.navigateToMiniProgram({
				appId,path,envVersion,
				success: () => {
					done()
				},
				fail: (err) => {
					const msg = (err && (err.errMsg || err.errmsg || err.message)) ? String(err.errMsg || err.errmsg || err.message) : ''
					// 用户点击取消：按需求弹 4 次提示框
					if (msg.includes('cancel')) {
						done()
						return
					}
					// 其它失败：尝试下一个 path（如无兜底则提示一次失败）
					if (idx + 1 < paths.length) return tryOpen(idx + 1)
					done()
				}
			})
		},

		onSelect(item, index) {
				console.log('切换分类:', item.name, '索引:', index);
				this.act = index
				// 重置分页状态
				this.currentPage = 1;
				this.hasMore = true;
				this.total = 0;
				this.gameList = [];
				this.loading = false;
				console.log('重置分页状态:', {
					currentPage: this.currentPage,
					hasMore: this.hasMore,
					total: this.total,
					gameList: this.gameList.length,
					loading: this.loading
				});
				// 从第一页开始加载数据
				this.getGameList(1);
			},
		// 监听滚动事件
		onScroll(e) {
			// 调试信息：输出滚动位置
			console.log('滚动位置:', e.detail.scrollTop);
		},
		// 加载更多数据
		loadMore() {
			console.log('触发加载更多');
			console.log('当前状态 - hasMore:', this.hasMore, 'loading:', this.loading);
			// 如果还有更多数据，则加载下一页
			if (this.hasMore && !this.loading) {
				const nextPage = this.currentPage + 1;
				console.log('加载第', nextPage, '页');
				this.getGameList(nextPage);
			} else {
				console.log('不加载更多的原因:', !this.hasMore ? '没有更多数据' : '正在加载');
			}
		},
		// 获取 category_id
		getCategoryid() {
			const that = this
			app.get('/api/game/categories', {}, (res) => {
				that.typeMap = res.data
				that.getGameList()
			}, function (err) {
				console.error('获取配置失败', err)
			})
		},
		// 获取游戏列表 /api/game/getGameList?category_id=&keyword=&order=&limit=
			getGameList(page = null) {
				const that = this
				// 如果正在加载或没有更多数据，则返回
				if (that.loading || !that.hasMore) {
					console.log('getGameList返回，原因:', that.loading ? '正在加载' : '没有更多数据');
					return;
				}

				// 设置当前页码
				const currentPage = page || that.currentPage;
				console.log('getGameList - 页码:', currentPage, '当前页:', that.currentPage);

				// 设置加载状态
				that.loading = true;
				console.log('开始加载数据，参数:', {
					category_id: that.typeMap[that.act].id,
					keyword: '',
					order: '',
					limit: that.perPage,
					page: currentPage
				});

				app.get('/api/game/getGameList', {
					category_id: that.typeMap[that.act].id,
					keyword: '',
					order: '',
					limit: that.perPage,
					page: currentPage
				}, (res) => {
					console.log('接口返回:', res);
					if (res.code == 200) {
						// 确保data和total存在
						if (!res.data) {
							console.error('接口返回data不存在');
							that.loading = false;
							return;
						}
						
						// 更新总数据条数
						that.total = res.data.total || 0;
						console.log('总数据条数:', that.total);

						// 获取当前页数据
						const pageData = res.data.data || [];
						console.log('当前页数据条数:', pageData.length);
						
						// 如果是第一页，直接赋值；否则，追加数据
						if (currentPage === 1) {
							that.gameList = pageData;
							console.log('第一页加载，总数据:', that.gameList.length);
						} else {
							that.gameList = that.gameList.concat(pageData);
							console.log('加载更多，总数据:', that.gameList.length);
						}

						// 更新当前页码
						that.currentPage = currentPage;
						console.log('更新当前页码为:', that.currentPage);

						// 判断是否还有更多数据
						that.hasMore = that.gameList.length < that.total;
						console.log('是否还有更多数据:', that.hasMore, '(已加载:', that.gameList.length, '总条数:', that.total, ')');
						
						// 如果当前页没有数据，也认为没有更多数据了
						if (pageData.length === 0) {
							that.hasMore = false;
							console.log('当前页没有数据，设置hasMore为false');
						}
					} else {
						console.error('接口返回错误:', res.message || '未知错误');
					}
					// 重置加载状态
					that.loading = false;
					console.log('加载完成，loading:', that.loading);
				}, function (err) {
					console.error('获取游戏列表失败', err);
					// 加载失败时也需要重置加载状态
					that.loading = false;
					console.log('加载失败，重置loading:', that.loading);
				})
			},
	}
}
</script>

<style lang="scss" scoped>
.all_games {
	position: relative;
	height: 100vh;

	.task_header {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		color: #212121;
		z-index: 100;
		font-size: 36rpx;
		padding: 24rpx 20rpx;
		opacity: 1;
		background: linear-gradient(0deg, #ffdbda00 0%, #ffdad7 100%);

		image {
			width: 40rpx;
			height: 40rpx;
		}

		text {
			margin: auto;
		}

		.header_text {
			width: 100%;
			justify-content: center;
			font-size: 36rpx;
		}
	}

	.games_cont {
		position: fixed;
		width: 100%;
	}

	.left_select_box {
		height: 100%;
		width: 28%;
		background: #f7f7f7;

		.select_box_item {
			width: 100%;
			height: 128rpx;
			justify-content: center;
			color: #212121;
			font-size: 30rpx;

			text {
				position: relative;
				z-index: 2;
			}
		}

		::-webkit-scrollbar {
			display: none;

		}

		.active_box {
			background: #fff;
		}

		.active:after {
			content: '';
			height: 10rpx; //You can change this if you want smaller/bigger borders
			width: 100%;
			position: absolute;
			bottom: 0;
			background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%); // The color of your border
			z-index: -1;
		}
	}

	.right_select_box {
				background-color: #fff;
				height: 100%;
				width: 72%;
				padding: 10rpx 30rpx 10rpx 20rpx;

				::-webkit-scrollbar {
					display: none;
				}

				.scroll-Y {
					width: 100%;
					height: 100%;
					overflow-y: auto;
				}

				.game_list_container {
					width: 100%;
				}

				.game_item {
					position: relative;
					margin-bottom: 44rpx;

					image {
						width: 96rpx;
						height: 96rpx;
						border-radius: 16rpx;
						margin-right: 20rpx;
					}

					view {
						flex-direction: column;
						align-items: flex-start !important;

						text:nth-child(1) {
							color: #212121;
							font-size: 30rpx;
							font-weight: bold;
							margin-bottom: 16rpx;
						}

						text:nth-child(2) {
							color: #999999;
							font-size: 24rpx;
						}
					}

					.btn_text {
						position: absolute;
						right: 0;
						top: 0;
						bottom: 0;
						margin: auto;
						width: 118rpx;
						height: 48rpx;
						border-radius: 160rpx;
						opacity: 1;
						background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
						color: #ffffff;
						font-size: 26rpx;
						justify-content: center;
					}

					// 加载状态提示样式
					.load-more {
						justify-content: center;
						align-items: center;
						height: 80rpx;
						color: #999999;
						font-size: 28rpx;
						margin-bottom: 20rpx;
					}
				}
	}










}
</style>