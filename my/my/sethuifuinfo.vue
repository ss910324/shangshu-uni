<template>
	<view class="container">
		<block>
			<!--  v-if="isload" -->
			<form @submit="formSubmit" @reset="formReset">
				<view class="form">
					<view class="form-item">
						<text class="label">姓名</text>
						<input type="text" class="input" placeholder="请输入姓名" placeholder-class="placeholder"
							name="realname" v-model="form.realname" :disabled="inputDisabled"></input>
					</view>
					<view class="form-item">
						<text class="label">身份证号</text>
						<input type="text" class="input" placeholder="请输入身份证号" placeholder-class="placeholder"
							name="usercard" v-model="form.usercard" :disabled="inputDisabled"></input>
					</view>
					<view class="form-item" style="height: 200rpx;">
						<text class="label">身份证有效期</text>
						<view class="form-value flex-sb">
							<view class="flex1">
								<view :class="form.usercard_begin_date ? '' : 'placeholder'" class="picker-range">
									<picker mode="date" name="usercard_begin_date" @change="itemChange"
										data-field="usercard_begin_date" v-model="form.usercard_begin_date"
										:disabled="inputDisabled">
										{{ form.usercard_begin_date ? form.usercard_begin_date : '请选择开始日期' }}
									</picker>
								</view>
								<view style="margin-top: 6rpx;" :class="form.usercard_end_date ? '' : 'placeholder'"
									class="picker-range">
									<picker mode="date" name="usercard_end_date" @change="itemChange"
										data-field="usercard_end_date" v-model="form.usercard_end_date"
										:disabled="inputDisabled">
										{{ form.usercard_end_date ? form.usercard_end_date : '请选择结束日期' }}
									</picker>
								</view>
							</view>
							<checkbox-group name="usercard_date_type" v-model="form.usercard_date_type"
								@change="itemChange" data-field="usercard_date_type">
								<label class="form-tips">
									<checkbox value="1" style="transform: scale(0.7);"
										:checked="form.usercard_date_type ? true : false" :disabled="inputDisabled">
									</checkbox>长期
								</label>
							</checkbox-group>
						</view>
					</view>
					<view class="form-item">
						<text class="label">开户银行</text>
						<picker class="picker" mode="selector" name="bankname" value="0" :range="banklist"
							@change="bindBanknameChange" :disabled="inputDisabled">
							<view v-if="bankname">{{ bankname }}</view>
							<view v-else>请选择开户行</view>
						</picker>
					</view>
					<view class="form-item">
						<view class="label">银行所属地区</view>
						<view class="form-value">
							<uni-data-picker class="" :localdata="citylist" popup-title="地区" @change="cityChange"
								:placeholder="'地区'" v-model="city" :readonly="inputDisabled">
								<view class="form-select flex">
									<view class="select-txt">{{ city.length > 0 ? city.join('/') : '请选择地区' }}</view>
									<image class="down" :src="pre_url + '/static/img/arrowdown.png'"></image>
								</view>
							</uni-data-picker>
						</view>
					</view>
					<view class="form-item">
						<text class="label">所属分支行</text>
						<input type="text" class="input" placeholder="请输入分支行" name="bankaddress"
							v-model="form.bankaddress" placeholder-class="placeholder"
							:disabled="inputDisabled"></input>
					</view>
					<!-- <view class="form-item">
					<text class="label">持卡人姓名</text>
					<input type="text" class="input" placeholder="请输入持卡人姓名" name="bankcarduser" :value="form.bankcarduser" placeholder-class="placeholder"></input>
			</view> -->
					<view class="form-item">
						<text class="label">银行卡号</text>
						<input type="text" class="input" placeholder="请输入银行卡号" name="bankcardnum"
							v-model="form.bankcardnum" placeholder-class="placeholder"
							:disabled="inputDisabled"></input>
					</view>
					<view class="form-item">
						<text class="label">手机号</text>
						<input type="text" class="input" placeholder="请输入手机号" name="phone" v-model="form.phone"
							placeholder-class="placeholder" :disabled="inputDisabled"></input>
					</view>
				</view>
				<!-- v-if="!userinfo.huifu_id" -->
				<button class="set-btn" form-type="submit"
					style="background: linear-gradient(90deg,#E61C2C 0%,rgba(230,28,44,0.8) 100%);">提 交</button>
			</form>

			<view style="display: none;">
				{{ txt }}
			</view>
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

			banklist: ['工商银行', '农业银行', '中国银行', '建设银行', '招商银行', '邮储银行', '交通银行', '浦发银行', '民生银行', '兴业银行', '平安银行', '中信银行',
				'华夏银行', '广发银行', '光大银行', '北京银行', '宁波银行'
			],
			bankname: '',
			userinfo: {},
			textset: {},
			form: {},
			txt: 1,
			citylist: [],
			city: [],
			areaval: [],
			inputDisabled: false,
			pre_url: app.globalData.pre_url,
		};
	},

	onLoad: function (opt) {
		this.isload = true
		this.getdata();
	},
	onShow() {
		this.initAreaList()
	},
	onPullDownRefresh: function () {
		this.getdata();
	},
	methods: {
		getdata: function () {
			var that = this;
			that.loading = true;
			app.get('/api/merchant/editorMemberBank', {}, function (data) {
				that.loading = false;
				that.userinfo = data.data;
				that.form = data.data;
				that.bankname = data.data.bankname;
				if (that.userinfo.bank_province && that.userinfo.bank_city) {
					that.city.push(that.userinfo.bank_province);
					that.city.push(that.userinfo.bank_city);
				}
				if (that.userinfo.bank_province_code && that.userinfo.bank_city_code) {
					that.areaval.push(that.userinfo.bank_province_code);
					that.areaval.push(that.userinfo.bank_city_code);
				}
				// if (that.userinfo.huifu_id) that.inputDisabled = true;
				// console.log(that.city)
				that.initAreaList()
			});
		},
		formSubmit: function (e) {
			// var formdata = e.detail.value;

			var that = this;
			var formdata = that.form;
			// console.log(formdata); return;
			formdata.bankname = this.bankname
			var bankcity = ''

			if (formdata.realname == '') {
				app.alert('请输入姓名');
				return;
			}
			if (formdata.usercard == '' || !formdata.usercard) {
				app.alert('请输入身份证号');
				return;
			}
			if (formdata.usercard_begin_date == '' || formdata.usercard_begin_date == 0) {
				app.alert('请选择身份证开始日期');
				return;
			}
			console.log(formdata.usercard_end_date,'formdata.usercard_end_date');
			
			if (!formdata.usercard_date_type && (formdata.usercard_end_date == '' || formdata
				.usercard_end_date == 0)) {
				app.alert('请选择身份证结束日期');
				return;
			}
			if (formdata.bankname == '') {
				app.alert('请选择开户行');
				return;
			}
			if (formdata.bankcardnum == '') {
				app.alert('请输入银行卡号');
				return;
			}
			formdata.areaname = this.city;
			formdata.areaval = this.areaval;
			if (formdata.areaval.length < 1) {
				app.alert('请选择银行所属地区');
				return;
			}
			if (formdata.phone == '') {
				app.alert('请输入手机号');
				return;
			}
			app.showLoading('提交中');
			app.post("/api/merchant/saveMemberBank", {
				realname: formdata.realname,
				usercard: formdata.usercard,
				usercard_begin_date: formdata.usercard_begin_date,
				usercard_date_type: Array.isArray(formdata.usercard_date_type) && formdata.usercard_date_type.length > 0 ? formdata.usercard_date_type[0] : '',
				usercard_end_date: formdata.usercard_end_date,
				bankname: formdata.bankname,
				bankcardnum: formdata.bankcardnum,
				areaname: formdata.areaname,
				areaval: formdata.areaval,
				phone: formdata.phone,
				bankaddress:formdata.bankaddress
				
			}, function (data) {
				app.showLoading(false);
				if (data.code == 200) {
					app.success(data.message);
					setTimeout(function () {
						uni.navigateBack()
					}, 1000);
				} else {
					app.error(data.message);
				}
			});
		},
		bindBanknameChange: function (e) {
			this.bankname = this.banklist[e.detail.value];
			this.form.bankname = this.banklist[e.detail.value];
		},

		itemChange: function (e) {
			var that = this;
			var field = e.currentTarget.dataset.field
			that.form[field] = e.detail.value;
			console.log(that.form)
			that.txt = Math.random()
		},
		cityChange: function(e) {
				var that = this
				var arr = e.detail.value
				var city = [];
				var areaval = [];
				
				// 处理所有层级数据，包括省、市、区
				for (let i in arr) {
					city.push(arr[i].text)
					areaval.push(arr[i].value)
				}
				
				// 设置银行所属地区相关字段
				that.city = city;
				that.areaval = areaval;
				
				// 设置form中的银行地区信息
				that.form.areaval = areaval; // 银行所属地区编码（包含省市区）
				// 不再自动设置bankaddress，让用户手动输入所属支行
				
				// 分别设置省、市、区的信息
				if (city.length > 0) {
					that.form.bank_province = city[0]; // 省
					that.form.bank_province_code = areaval[0]; // 省编码
				}
				
				if (city.length > 1) {
					that.form.bank_city = city[1]; // 市
					that.form.bank_city_code = areaval[1]; // 市编码
				}
				
				if (city.length > 2) {
					that.form.bank_district = city[2]; // 区
					that.form.bank_district_code = areaval[2]; // 区编码
				}
				
				console.log('银行地区信息已更新(包含省市区三级):', that.form);
			},
		initAreaList: function (e) {
			var that = this;
			app.get('/comm/common/getTreeAreas', {}, function (res2) {
				console.log('获取配置成功', res2);
				if (Array.isArray(res2.data) && res2.data.length > 0) {
					// 将API返回的数据格式转换为uni-data-picker所需格式
					const formattedAreaList = that.formatAreaData(res2.data);
					that.citylist = formattedAreaList;
				} else {
					uni.showToast({
						title: '省市数据为空!',
						icon: 'none'
					})
				}
			}, (err) => {
				console.error('获取配置失败', err);
				// 移除reject，因为不是Promise链
				uni.showToast({
					title: '获取地区数据失败',
					icon: 'none'
				})
			});
		},
		// 格式化地区数据为uni-data-picker所需格式
		formatAreaData: function (data) {
			if (!Array.isArray(data)) return [];

			return data.map(item => {
				// 转换当前层级数据
				const formattedItem = {
					value: item.short_code || item.id, // 使用area_code或id作为value
					text: item.name || item.merge_name, // 使用name或merge_name作为显示文本
				};

				// 递归处理子级数据
				if (item.children && Array.isArray(item.children) && item.children.length > 0) {
					formattedItem.children = this.formatAreaData(item.children);
				}

				return formattedItem;
			});
		},
	}
};
</script>
<style>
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

.form-item .picker {
	height: 60rpx;
	line-height: 60rpx;
	margin-left: 0;
	flex: 1;
	color: #000;
}

.set-btn {
	width: 90%;
	margin: 60rpx 5%;
	height: 96rpx;
	line-height: 96rpx;
	border-radius: 48rpx;
	color: #FFFFFF;
	font-weight: bold;
}

.placeholder {
	color: #BBBBBB;
	font-size: 28rpx
}

.flex-sb {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.form-title {
	font-size: 32rpx;
	padding-bottom: 20rpx;
	border-bottom: 1rpx solid #f0f0f0;
	margin-bottom: 30rpx;
}

.form-value {
	flex: 1;
	/* padding: 0 10rpx; */
}

.form-value .picker {
	font-size: 24rpx;
	border-radius: 8rpx;
	height: 70rpx;
	line-height: 70rpx;
	border: 1rpx solid #f0f0f0;
	padding: 0 10rpx;
	flex: 1;
}

.picker-range {
	border: 1rpx solid #F0F0F0;
	height: 60rpx;
	line-height: 60rpx;
	border-radius: 6rpx;
	padding: 0 10rpx;
}

.form-tips {
	font-size: 24rpx;
	flex-shrink: 0;
	color: #999;
}

.form-tips-block {
	font-size: 24rpx;
	flex-shrink: 0;
	color: #999;
	background: #f8f8f8;
	padding: 20rpx;
	margin-top: -30rpx;
	margin-bottom: 20rpx;
}

.down {
	width: 24rpx;
	height: 24rpx;
	margin-left: 10rpx;
}

.form-value .form-select {
	align-items: center;
	justify-content: flex-start;
}
</style>