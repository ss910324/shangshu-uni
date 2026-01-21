<template>
	<view class="container">
		<!-- 设置-性别 -->
		<block>
			<form @submit="formSubmit" @reset="formReset">
				<view class="form">
					<view class="form-item">
						<text class="label">性别</text>
						<radio-group class="radio-group" name="sex">
							<label class="radio">
								<radio value="男"></radio>男
							</label>
							<label class="radio">
								<radio value="女"></radio>女
							</label>
						</radio-group>
					</view>
				</view>
				<button class="set-btn" form-type="submit">保存</button>
			</form>
		</block>
		<loading v-if="loading"></loading>
		<dp-tabbar :opt="opt"></dp-tabbar>
		<popmessage ref="popmessage"></popmessage>
	</view>
</template>

<script>
	var app = getApp();

	export default {
		data() {
			return {
				opt: {},
				loading: false,
				isload: false,
				menuindex: -1,

				textset: {},
				haspwd: 0
			};
		},

		onLoad: function(opt) {
			this.opt = app.getopts(opt);
			this.loaded();
		},
		onPullDownRefresh: function() {
			//this.getdata();
		},
		methods: {
			formSubmit: function(e) {
				var formdata = e.detail.value;
				var sex = formdata.sex
				if (sex == '') {
					uni.showToast({
						title: '请选择性别！',
						icon: 'none'
					})
					return;
				}
				var mid = '';
				if (this.opt && this.opt.mid) {
					mid = this.opt.mid;
				}
				let that = this
				uni.showLoading({
					title:'请稍后...'
				})
				app.post('/api/member/updateMember', {
					sex: sex
				}, function(res) {
					if (res.code == 200) {
						uni.hideLoading()
						console.log(res.code);
						uni.showToast({
							title: '修改成功！',
							icon: 'none'
						})
						setTimeout(() => {
							uni.navigateBack()
						}, 1000)
					}
				});
			}
		}
	};
</script>
<style>
	.container {
		overflow: hidden;
	}

	.form {
		width: 94%;
		margin: 20rpx 3%;
		border-radius: 5px;
		padding: 20rpx 20rpx;
		padding: 0 3%;
		background: #FFF;
	}

	.form-item {
		display: flex;
		align-items: center;
		width: 100%;
		border-bottom: 1px #ededed solid;
		height: 98rpx;
		line-height: 98rpx;
	}

	.form-item:last-child {
		border: 0
	}

	.form-item .label {
		color: #000;
		width: 200rpx;
	}

	.form-item .input {
		flex: 1;
		color: #000;
	}

	.form-item .radio {
		height: 60rpx;
		line-height: 60rpx;
		color: #666;
		margin-right: 30rpx
	}

	.form-item .radio radio {
		transform: scale(0.8);
	}

	.set-btn {
		width: 90%;
		margin: 60rpx 5%;
		height: 96rpx;
		line-height: 96rpx;
		border-radius: 48rpx;
		color: #FFFFFF;
		font-weight: bold;
		background: linear-gradient(90deg, #E61C2C 0%, rgba(230, 28, 44, 0.8) 100%);
	}
</style>