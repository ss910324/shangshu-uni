<template>
	<view class="container">
		<!--  v-if="isload" -->
		<block>
			<form @submit="formSubmit">
				<view class="mymoney" style="background-color: #E61C2C;">
					<view class="f1">我的可提现佣金</view>
					<view class="f2"><text style="font-size:26rpx">￥</text>{{ commissionInfo.commission_money }}</view>
					<view class="f3" @tap="goto('txkl')" data-url="commissionlog?st=1"><text>提现记录</text><text
							class="iconfont iconjiantou" style="font-size:20rpx"></text></view>
					<view class="f1" v-if="userinfo.show_cash_count">累计提现：{{ userinfo.cash_yongji_total }}</view>
					<view class="f1" v-if="userinfo.show_cash_count">累计返现：{{ userinfo.cashback_total }}</view>
				</view>
				<view class="content2">
					<view class="item2">
						<view class="f1">提现金额(元)</view>
					</view>
					<view class="item3">
						<view class="f1">￥</view>
						<view class="f2"><input class="input" type="digit" name="amount" value="" placeholder="请输入提现金额"
								placeholder-style="color:#999;font-size:40rpx" @input="amountinput"></input></view>
					</view>
					<view class="tips-box">
						<!--  v-if="sysset.comwithdrawfee>0 || sysset.comwithdrawmin>0" -->
						<view class="item4 tips">
							<!--  v-if="sysset.comwithdrawmin>0" -->
							<text style="margin-right:10rpx">最低提现金额{{ withdrawalinfo.min_amount }}元 </text>
							<!--  v-if="sysset.comwithdrawfee>0" -->
							<text>提现手续费{{ withdrawalinfo.fee_percent }}% </text>
						</view>

						<view class="item4 tips" v-if="sysset.comwithdrawmul && sysset.comwithdrawmul > 0">
							<text style="margin-right:10rpx">提现金额需为{{ sysset.comwithdrawmul }}的整数倍</text>
						</view>
						<view class="tips" v-if="sysset.comwithdraw_integer_type > 0">
							最低提现金额按
							<text v-if="sysset.comwithdraw_integer_type == 1">个</text>
							<text v-if="sysset.comwithdraw_integer_type == 2">十</text>
							<text v-if="sysset.comwithdraw_integer_type == 3">百</text>
							<text v-if="sysset.comwithdraw_integer_type == 4">千</text>
							位整数提现
						</view>
						<view class="tips" v-if="sysset.comwithdraw_duipeng_score_bili > 0">
							提现积分{{ userinfo.commission_withdraw_score }}按照{{ sysset.comwithdraw_duipeng_score_bili
							}}:1同比减少
						</view>
						<view v-if="sysset.comwithdrawbl && sysset.comwithdrawbl != 100" class="tips">
							提现金额的{{ 100 - sysset.comwithdrawbl }}%将直接转到余额用于复购 </view>
						<view v-if="sysset.comwithdraw_need_score && sysset.comwithdraw_need_score == 1" class="tips">
							提现需消耗{{ t('积分') }},{{ sysset.commission_score_exchange_num }}{{ t('积分') }}=1{{ t('佣金') }}
						</view>
						<!-- <view v-if="sysset.commission_withdraw_limit !== false" class="tips">
							可用提现额度：{{withdrawalinfo.max_amount}}
						</view> -->
					</view>
				</view>
				<view class="content2" v-if="sysset && sysset.commission_withdraw_upload_invoice">
					<view class="item2" style="justify-content: space-between;align-items: center;">
						<view class="f1"><span style="color: red;"
								v-if="sysset.commission_withdraw_upload_invoice == 2">*</span>上传发票 (支持PDF/图片)</view>
						<view class="imgbox">
							<view class="layui-imgbox" v-if="invoice_url">
								<view class="layui-imgbox-close" @tap="removeInvoice">
									<image style="display:block" :src="pre_url + '/static/img/ico-del.png'"></image>
								</view>
								<view class="layui-imgbox-img">
									<image :src="invoice_url" @tap="previewImage" :data-url="invoice_url"
										mode="widthFix" v-if="!isPDF(invoice_url)"></image>
									<image :src="pre_url + '/static/img/article/pdf.png'" @tap="previewImage"
										:data-url="invoice_url" mode="widthFix" v-else></image>
								</view>
							</view>
							<view class="imgitem-pics" v-else>
								<view class="uploadbtn1" @tap="uploadInvoice"
									:style="{ background: 'url(' + pre_url + '/static/img/shaitu_icon.png) no-repeat 44rpx', backgroundSize: '60rpx 60rpx', backgroundColor: '#F3F3F3' }">
								</view>
							</view>
						</view>
					</view>
				</view>
				<view class="withdrawtype">
					<view class="f1">选择提现方式：</view>
					<view class="f2">
						<view class="item" v-if="sysset.withdraw_weixin == 1" @tap.stop="changeradio"
							data-paytype="微信钱包">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-weixin.png'" />微信钱包
							</view>
							<view class="radio"
								:style="paytype == '微信钱包' ? 'background:' + t('color1') + ';border:0' : ''">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</view>
						<label class="item" v-if="sysset.withdraw_aliaccount == 1" @tap.stop="changeradio"
							data-paytype="支付宝">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-alipay.png'" />支付宝
							</view>
							<view class="radio"
								:style="paytype == '支付宝' ? 'background:' + t('color1') + ';border:0' : ''">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</label>
						<!--  v-if="sysset.withdraw_bankcard==1" -->
						<label class="item" @tap.stop="changeradio" data-paytype="银行卡">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-cash.png'" />银行卡
							</view>
							<view class="radio" style="background:#E61C2C;">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</label>
						<label class="item" v-if="sysset.withdraw_adapay == 1" @tap.stop="changeradio"
							data-paytype="汇付天下银行卡">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-cash.png'" />汇付天下银行卡
							</view>
							<view class="radio"
								:style="paytype == '汇付天下银行卡' ? 'background:' + t('color1') + ';border:0' : ''">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</label>
						<label class="item" v-if="sysset.withdraw_aliaccount_xiaoetong == 1" @tap.stop="changeradio"
							data-paytype="小额通支付宝">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-cash.png'" />小额通支付宝
							</view>
							<view class="radio"
								:style="paytype == '小额通支付宝' ? 'background:' + t('color1') + ';border:0' : ''">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</label>
						<label class="item" v-if="sysset.withdraw_bankcard_xiaoetong == 1" @tap.stop="changeradio"
							data-paytype="小额通银行卡">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-cash.png'" />小额通银行卡
							</view>
							<view class="radio"
								:style="paytype == '小额通银行卡' ? 'background:' + t('color1') + ';border:0' : ''">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</label>
						<label class="item" v-if="sysset.withdraw_aliaccount_linghuoxin == 1" @tap.stop="changeradio"
							data-paytype="灵活薪支付宝">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-cash.png'" />灵活薪支付宝
							</view>
							<view class="radio"
								:style="paytype == '灵活薪支付宝' ? 'background:' + t('color1') + ';border:0' : ''">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</label>
						<label class="item" v-if="sysset.withdraw_bankcard_linghuoxin == 1" @tap.stop="changeradio"
							data-paytype="灵活薪银行卡">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-cash.png'" />灵活薪银行卡
							</view>
							<view class="radio"
								:style="paytype == '灵活薪银行卡' ? 'background:' + t('color1') + ';border:0' : ''">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</label>
						<label class="item" v-if="sysset.withdraw_paycode == 1" @tap.stop="changeradio"
							data-paytype="收款码">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-cash.png'" />收款码
							</view>
							<view class="radio"
								:style="paytype == '收款码' ? 'background:' + t('color1') + ';border:0' : ''">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</label>
						<label class="item" v-if="sysset.custom_status == 1 && sysset.custom_name"
							@tap.stop="changeradio" :data-paytype="sysset.custom_name">
							<view class="t1">
								<image class="img" :src="pre_url + '/static/img/withdraw-cash.png'" />
								{{ sysset.custom_name }}
							</view>
							<view class="radio"
								:style="paytype == sysset.custom_name ? 'background:' + t('color1') + ';border:0' : ''">
								<image class="radio-img" :src="pre_url + '/static/img/checkd.png'" />
							</view>
						</label>
					</view>
					<!--  -->
					<view class="banklist" v-if="selectbank && paytype == '银行卡' && bank">
						<view class="f1">默认银行卡：{{ bank.bankname }} {{ bank.bankcardnum }}</view>
						<view class="t2" @tap="goto" data-url="/pagesA/banklist/bank?fromPage=commission">修改</view>
					</view>
				</view>

				<button class="btn" style="background-color: #E61C2C;" @tap="formSubmit">立即提现</button>
				<view v-if="paytype == '支付宝'" class="textbtn" @tap="goto" data-url="/my/my/setaliaccount">设置支付宝账户
					<image :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<!--  v-if="paytype=='银行卡' && !sysset.withdraw_huifu" -->
				<view class="textbtn" @tap="goto('setBank')" data-url="/my/my/setbankinfo">设置银行卡账户
					<image :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view v-if="paytype == '银行卡' && sysset.withdraw_huifu == 1" class="textbtn" @tap="goto"
					data-url="/my/my/sethuifuinfo">设置银行卡账户
					<image :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view v-if="paytype == '小额通支付宝'" class="textbtn" @tap="goto" data-url="/my/my/setaliaccount">设置支付宝账户
					<image :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view v-if="paytype == '小额通银行卡'" class="textbtn" @tap="goto" data-url="/my/my/setbankinfo">设置银行卡账户
					<image :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view v-if="paytype == '灵活薪支付宝'" class="textbtn" @tap="goto" data-url="/my/my/setaliaccount">设置支付宝账户
					<image :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view v-if="paytype == '灵活薪银行卡'" class="textbtn" @tap="goto" data-url="/my/my/setbankinfo">设置银行卡账户
					<image :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view v-if="paytype == '收款码'" class="textbtn" @tap="goto" data-url="/pagesB/my/setpaycode">设置收款码
					<image :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view v-if="paytype == sysset.custom_name"
					style="width:100%;margin-top:40rpx;text-align:center;color:#999;display:flex;align-items:center;justify-content:center"
					@tap="goto" data-url="/pagesB/my/setcustomaccount">设置{{ sysset.custom_name }}账户
					<image :src="pre_url + '/static/img/arrowright.png'" style="width:30rpx;height:30rpx" />
				</view>
			</form>
			<view class="withdraw_desc" v-if="sysset.withdraw_desc">
				<view class="title">说明</view>
				<textarea :value="sysset.withdraw_desc"></textarea>
			</view>
			<!-- #ifdef APP-PLUS -->
			<ad-rewarded-video ref="adRewardedVideo" :adpid="sysset.commission_withdraw_adpid" :preload="false"
				:loadnext="false" :disabled="true" v-slot:default="{ loading, error }" @close="onadclose"
				@error="onaderror">
			</ad-rewarded-video>
			<!-- #endif -->
		</block>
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
			opt: {},
			loading: false,
			isload: false,
			menuindex: -1,

			userinfo: [],
			amount: 0,
			sysset: false,
			paytype: '微信钱包',
			tmplids: [],
			bid: 0,
			selectbank: false,
			bank: [],
			pre_url: baseURL,
			invoice_url: '', //上传发票
			is_play_adset: 0,
			commissionInfo: {},//佣金信息
			withdrawalinfo: {},//提现设置信息
		};
	},

	onLoad: function (opt) {
		// this.opt = app.getopts(opt);
		// if (this.opt && this.opt.bid) {
		// 	this.bid = this.opt.bid || 0;
		// }
		// var that = this;
		// this.getdata();
	},
	onShow() {
		this.getWithdrawal()
		this.getCommission()
	},
	onPullDownRefresh: function () {
		// this.getdata();
	},
	onReady() {
		this.is_play_adset = 0;
	},
	methods: {
		goto(name) {
			if (name == 'setBank') {
				// 设置银行卡账户
				uni.navigateTo({
					url: '/my/my/sethuifuinfo'
				})
			}else if(name == 'txkl'){
				// 提现记录
				uni.navigateTo({
					url: '/activity/commission/commissionlog?st=1'
				})
			}
		},
		// 获取提现配置
		getWithdrawal() {
			var that = this;
			that.loading = true;
			app.get('/api/commission/withdrawConfig', {}, function (data) {
				that.loading = false;
				that.withdrawalinfo = data.data
				// that.userinfo = data.data;
				console.log('获取提现配置信息=====================', data.data);
			});
		},
		// 获取佣金
		getCommission: function () {
			var that = this;
			that.loading = true;
			app.get('/api/member/getCommission', {}, function (data) {
				that.loading = false;
				that.commissionInfo = data.data
				// that.userinfo = data.data;
				console.log('获取信息=====================', data.data);
			});
		},
	

		amountinput: function (e) {
			var usermoney = parseFloat(this.userinfo.commission);
			var amount = parseFloat(e.detail.value);
			if (amount < 0) {
				app.error('必须大于0');
			} else if (amount > usermoney) {
				app.error('可提现' + this.t('佣金') + '不足');
			}
			this.amount = amount;
		},
		changeradio: function (e) {
			var that = this;
			var paytype = e.currentTarget.dataset.paytype;
			that.paytype = paytype;
		},
		formSubmit: function () {

			var that = this;
			var usermoney = parseFloat(this.userinfo.commission);
			var withdrawmin = parseFloat(this.sysset.withdrawmin); //var formdata = e.detail.value;
			var comwithdrawmul = parseFloat(this.sysset.comwithdrawmul);

			var amount = parseFloat(that.amount);
			var paytype = this.paytype;

			if (amount <= 0) {
				uni.showToast({
					title:'提现金额必须大于0',
					icon:'none'
				})
				return;
			}
			if (withdrawmin > 0 && amount < withdrawmin) {
				uni.showToast({
					title:'提现金额必须大于¥' + withdrawmin,
					icon:'none'
				})
				return;
			}

			// 计算手续费与预计到账，给用户二次确认
			var feePercent = 0;
			if (that.withdrawalinfo && that.withdrawalinfo.fee_percent) {
				feePercent = parseFloat(that.withdrawalinfo.fee_percent) || 0;
			}
			var fee = 0;
			if (feePercent > 0) {
				fee = amount * feePercent / 100;
			}
			var arrival = amount - fee;

			var content = '';
			content += '是否确认提交申请？提现申请提交后将进入审核流程。';

			uni.showModal({
				title: '确认提现',
				content: content,
				confirmText: '确认',
				cancelText: '取消',
				success(res) {
					if (res.confirm) {
						that.toFormSubmit();
					}
				}
			});

		},
		toFormSubmit() {
			var that = this;
			var amount = parseFloat(that.amount);
			uni.showLoading({
				title: '提交中...'
			})
			app.post('/api/commission/withdraw', {
				amount: amount
			}, function (data) {
				uni.hideLoading()
				if (data.code == 200) {
					uni.showToast({
						title: "操作成功！",
						icon: 'none'
					})
					uni.navigateBack({
						delta: 1
					});
				} else {
					uni.showToast({
						title: data.message,
						icon: 'none'
					})
				}
			});
		},
		onadload(e) { },
		onadclose(e) {
			var that = this;
			const detail = e.detail
			// 用户点击了【关闭广告】按钮
			if (detail && detail.isEnded) {
				that.is_play_adset = 1;
				that.toFormSubmit();
			} else {
				// 播放中途退出
				console.log('播放中途退出，不下发奖励');
			}
		},
		onaderror(e) {
			var error = e.detail;
			this.errmessage = error.errmessage;
			// 广告加载失败
			uni.showModal({
				title: '错误',
				content: this.errmessage,
				showCancel: false,
				confirmText: '已知晓'
			});

		},
		uploadInvoice: function (e) {
			var that = this;
			app.chooseFile(function (data) {
				that.invoice_url = data;
			})
		},
		removeInvoice: function (e) {
			var that = this;
			that.invoice_url = '';
		},
		isPDF(url) {
			if (!url) return false;
			const ext = url.split('.').pop().toLowerCase();
			return ext === 'pdf';
		}
	}
};
</script>
<style>
.container {
	display: flex;
	flex-direction: column;
	padding-bottom: 40rpx;
}

.mymoney {
	width: 94%;
	margin: 20rpx 3%;
	border-radius: 10rpx 56rpx 10rpx 10rpx;
	position: relative;
	display: flex;
	flex-direction: column;
	padding: 70rpx 0
}

.mymoney .f1 {
	margin: 0 0 0 60rpx;
	color: rgba(255, 255, 255, 0.8);
	font-size: 24rpx;
}

.mymoney .f2 {
	margin: 20rpx 0 0 60rpx;
	color: #fff;
	font-size: 64rpx;
	font-weight: bold
}

.mymoney .f3 {
	height: 56rpx;
	padding: 0 10rpx 0 20rpx;
	border-radius: 28rpx 0px 0px 28rpx;
	background: rgba(255, 255, 255, 0.2);
	font-size: 20rpx;
	font-weight: bold;
	color: #fff;
	display: flex;
	align-items: center;
	position: absolute;
	top: 94rpx;
	right: 0
}

.content2 {
	width: 94%;
	margin: 10rpx 3%;
	border-radius: 10rpx;
	display: flex;
	flex-direction: column;
	background: #fff
}

.content2 .item1 {
	display: flex;
	width: 100%;
	border-bottom: 1px solid #F0F0F0;
	padding: 0 30rpx
}

.content2 .item1 .f1 {
	flex: 1;
	font-size: 32rpx;
	color: #333333;
	font-weight: bold;
	height: 120rpx;
	line-height: 120rpx
}

.content2 .item1 .f2 {
	color: #FC4343;
	font-size: 44rpx;
	font-weight: bold;
	height: 120rpx;
	line-height: 120rpx
}

.content2 .item2 {
	display: flex;
	width: 100%;
	padding: 0 30rpx;
	padding-top: 10rpx
}

.content2 .item2 .f1 {
	height: 80rpx;
	line-height: 80rpx;
	color: #999999;
	font-size: 28rpx
}

.content2 .item3 {
	display: flex;
	width: 100%;
	padding: 0 30rpx;
	padding-bottom: 20rpx
}

.content2 .item3 .f1 {
	height: 100rpx;
	line-height: 100rpx;
	font-size: 60rpx;
	color: #333333;
	font-weight: bold;
	margin-right: 20rpx
}

.content2 .item3 .f2 {
	display: flex;
	align-items: center;
	font-size: 60rpx;
	color: #333333;
	font-weight: bold
}

.content2 .item3 .f2 .input {
	font-size: 60rpx;
	height: 100rpx;
	line-height: 100rpx;
}

.content2 .item4 {
	display: flex;
}

.withdrawtype {
	width: 94%;
	margin: 20rpx 3%;
	border-radius: 10rpx;
	display: flex;
	flex-direction: column;
	margin-top: 20rpx;
	background: #fff
}

.withdrawtype .f1 {
	height: 100rpx;
	line-height: 100rpx;
	padding: 0 30rpx;
	color: #333333;
	font-weight: bold
}


.withdrawtype .f2 {
	padding: 0 30rpx
}

.withdrawtype .f2 .item {
	border-bottom: 1px solid #f5f5f5;
	height: 100rpx;
	display: flex;
	align-items: center
}

.withdrawtype .f2 .item:last-child {
	border-bottom: 0
}

.withdrawtype .f2 .item .t1 {
	flex: 1;
	display: flex;
	align-items: center;
	color: #333
}

.withdrawtype .f2 .item .t1 .img {
	width: 44rpx;
	height: 44rpx;
	margin-right: 40rpx
}

.withdrawtype .f2 .item .radio {
	flex-shrink: 0;
	width: 36rpx;
	height: 36rpx;
	background: #FFFFFF;
	border: 3rpx solid #BFBFBF;
	border-radius: 50%;
	margin-right: 10rpx
}

.withdrawtype .f2 .item .radio .radio-img {
	width: 100%;
	height: 100%
}

.btn {
	height: 100rpx;
	line-height: 100rpx;
	width: 90%;
	margin: 0 auto;
	border-radius: 50rpx;
	margin-top: 30rpx;
	color: #fff;
	font-size: 30rpx;
	font-weight: bold
}

.textbtn {
	width: 100%;
	margin-top: 40rpx;
	text-align: center;
	color: #999;
	display: flex;
	align-items: center;
	justify-content: center
}

.textbtn image {
	width: 30rpx;
	height: 30rpx
}

.withdraw_desc {
	padding: 30rpx;
}

.withdraw_desc .title {
	font-size: 30rpx;
	color: #5E5E5E;
	font-weight: bold;
	padding: 10rpx 0;
}

.withdraw_desc textarea {
	width: 100%;
	line-height: 46rpx;
	font-size: 24rpx;
	color: #222222;
}

.tips-box {
	width: 94%;
	margin: 0 3%;
	padding: 20rpx 0;
	border-top: 1px solid #F0F0F0;
}

.tips {
	color: #8C8C8C;
	font-size: 28rpx;
	line-height: 50rpx;
}

.banklist {
	padding: 0 20rpx 20rpx;
	margin-left: 10rpx;
	display: flex;
	width: 100%;
}

.banklist .t2 {
	line-height: 90rpx;
	width: 80rpx;
	text-align: right;
}

.layui-imgbox {
	margin-right: 16rpx;
	margin-bottom: 10rpx;
	font-size: 24rpx;
	position: relative;
}

.layui-imgbox-img {
	display: block;
	width: 150rpx;
	height: 150rpx;
	padding: 2px;
	border: #d3d3d3 1px solid;
	background-color: #f6f6f6;
	overflow: hidden
}

.layui-imgbox-img>image {
	max-width: 100%;
}

.layui-imgbox-repeat {
	position: absolute;
	display: block;
	width: 32rpx;
	height: 32rpx;
	line-height: 28rpx;
	right: 2px;
	bottom: 2px;
	color: #999;
	font-size: 30rpx;
	background: #fff
}

.imgitem-pics {
	width: 150rpx;
	height: 150rpx;
	margin: 8rpx;
	background: #F0F0F0;
	overflow: hidden;
}

.uploadbtn1 {
	width: 150rpx;
	height: 150rpx
}
</style>