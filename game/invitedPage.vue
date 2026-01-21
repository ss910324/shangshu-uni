<template>
	<view class="invite_page">
		<view :style="'padding-bottom:' + headHeigth +  'px;'">
			<image :src="poster" class="sjew-img" @tap="previewImage" :data-url="poster" mode="widthFix"></image>
		</view>

		<view class="sjew-bottom task_header" :class="menuindex>-1?'tabbarbot':'notabbarbot'">
			<view class="sjew-bottom-content flex">
				<button class="sjew-bot-a1" style="background:#FF8812" @tap="previewImage"
					open-type="share">分享海报</button>
				<button class="sjew-bot-a2" style="background: #E61C2C;" @tap="downloadImage">
					保存海报</button>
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
				imgUrl: baseURL,
				poster: "",
				headHeigth:0,
				qrcode_url:''
			}
		},
		onShow() {
			this.getdata()
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.task_header').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
		},
		methods: {
			// 获取海报
			getdata: function() {
				var that = this;
				var posterid = that.posterid;
				uni.showLoading({
					title: "海报生成中...",
				});
				app.post(
					"/api/member/generatePoster", {
						type: 3,
						user_id: uni.getStorageSync('user_info').id
					},
					function(res) {
						uni.hideLoading();
						if (res.status == 0) {
							uni.showToast({
								title: res.message,
								icon: "none",
							});
						}
						that.qrcode_url = res.data.qrcode_url
						that.poster = res.data.poster_url;
					}
				);
			},
			// 分享图片
			previewImage() {
			  uni.share({
			    provider: "weixin",
			    scene: "WXSceneSession",
			    type: 3,
			    imageUrl: this.qrcode_url,
			    success: function (res) {
			      console.log("success:" + JSON.stringify(res));
			    },
			    fail: function (err) {
			      console.log("fail:" + JSON.stringify(err));
			    },
			  });
			},
			// 下载图片
			downloadImage() {
				uni.showLoading({
					title:'请稍后...',
					icon:'none'
				})
			  // 步骤1: 下载图片到临时文件
			  let that = this;
			  // #ifdef MP-WEIXIN
			  uni.getSetting({
			    success(res) {
			      if (!res.authSetting["scope.writePhotosAlbum"]) {
			        // 未授权，则请求授权
			        uni.authorize({
			          scope: "scope.writePhotosAlbum",
			          success() {
						  uni.hideLoading()
			            // 授权成功，下载图片
			            that.ondownloadFile();
			          },
			          fail() {
			            // 授权失败，提示用户去设置
			            uni.showModal({
			              title: "提示",
			              content: "需要您授权保存图片到相册",
			              confirmText: "去设置",
			              success: (res) => {
			                if (res.confirm) {
			                  // 打开设置页面
			                  uni.openSetting();
			                }
			              },
			            });
			          },
			        });
			      } else {
			        // 已授权，直接下载
			        that.ondownloadFile();
			      }
			    },
			  });
			  // #endif
			},
			debounce(fn, delay) {
			  let timer = null;
			  return function (...args) {
			    if (timer) clearTimeout(timer);
			    timer = setTimeout(() => {
			      fn.apply(this, args);
			    }, delay);
			  };
			},
			ondownloadFile() {
			  // 防抖逻辑
			  if (!this.debounceDownloadImage) {
			    this.debounceDownloadImage = this.debounce(this._ondownloadFile, 2000); // 2秒内只能触发一次
			  }
			  this.debounceDownloadImage();
			},
			_ondownloadFile() {
			  // 原始下载逻辑
			  let that = this;
			  that.isDownloading = true;
			  uni.showLoading({
			    title: "正在下载图片...",
			    mask: true, // 防止用户重复点击
			  });
			  uni.downloadFile({
			    url: that.poster, // 替换为实际图片URL
			    success: (downloadRes) => {
			      if (downloadRes.statusCode === 200) {
			        // 步骤2: 保存到相册
			        uni.saveImageToPhotosAlbum({
			          filePath: downloadRes.tempFilePath,
			          success: () => {
			            uni.showToast({
			              title: "图片保存成功",
			              icon: "success",
			            });
			          },
			          fail: (saveErr) => {
			            console.error("保存失败:", saveErr);
			          },
			          complete: () => {
			            // 隐藏加载提示
			            that.isDownloading = false;
			            uni.hideLoading();
			          },
			        });
			      }
			    },
			    fail: (downloadErr) => {
			      uni.showToast({
			        title: "下载失败，请检查网络",
			        icon: "error",
			      });
			      console.error("下载失败:", downloadErr);
			    },
			  });
			},
		}
	}
</script>

<style>
	.sjew-bottom {
		width: 94%;
		position: fixed;
		bottom: 0px;
		height: 110rpx;
		line-height: 110rpx;
		border-top: 1px #ececec solid;
		background: #fff;
		display: flex;
		padding: 15rpx 3%;
		box-sizing: content-box;
	}

	.sjew-bottom-content {
		height: 80rpx;
		line-height: 80rpx;
		width: 100%;
		border-radius: 50rpx;
		display: flex;
		border-radius: 45rpx;
		overflow: hidden;
	}

	.sjew-bot-a1 {
		flex: 1;
		height: 80rpx;
		line-height: 80rpx;
		text-align: center;
		color: #fff;
	}

	.sjew-bot-a2 {
		flex: 1;
		height: 80rpx;
		line-height: 80rpx;
		text-align: center;
		color: #fff;
	}

	.sjew-img {
		width: 100%;
		display: block;
	}
</style>