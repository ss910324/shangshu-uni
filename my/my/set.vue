<template>
	<view class="container">
		<!-- 个人设置  v-if="isload"-->
		<block>
			<view class="content">
				<view class="info-item" style="height:136rpx;line-height:136rpx">
					<view class="t1" style="flex:1;">头像</view>
					<image :src="userinfo.avatar_url" style="width:88rpx;height:88rpx;" @click="uploadHeadimg"
						mode="aspectFill" />
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view class="info-item" @tap="goto('昵称')" data-url="setnickname">
					<view class="t1">昵称</view>
					<view class="t2">{{ userinfo.nickname == null ? '' : userinfo.nickname }}</view>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view class="info-item" v-if="userinfo.haslabel" style="height: auto;">
					<view class="t1">标签</view>
					<view class="t2" style="display: block;line-height: 44rpx;">
						{{ userinfo.labelnames }}
					</view>
				</view>
			</view>
			<view class="content">
				<view class="info-item" @tap="goto('姓名')" data-url="setrealname">
					<view class="t1">姓名</view>
					<view class="t2">{{ userinfo.realname == null ? '' : userinfo.realname }}</view>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view class="info-item" @tap="goto('手机号')">
					<view class="t1">手机号</view>
					<view class="t2">{{ userinfo.phone ? userinfo.phone : '未知' }}</view>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view class="info-item" @tap="goto('性别')" :data-url="'setsex?sex=' + userinfo.sex">
					<text class="t1">性别</text>
					<text class="t2">{{ userinfo.sex == null ? '' : userinfo.sex }}</text>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view class="info-item" @tap="goto('生日')" data-url="setbirthday">
					<text class="t1">生日</text>
					<text class="t2">{{ userinfo.birthday == null ? '' : userinfo.birthday }}</text>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
				<view class="info-item" @tap="openAreaPicker">
					<text class="t1">区域</text>
					<uni-data-picker class="area-picker" :localdata="cityDataList" :value="areaValue"
						:clear-icon="false" :border="false" :placeholder="regiondata || '请选择省市区'"
						@change="regionchange"></uni-data-picker>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
			</view>
			<!-- <view class="content" v-if="userinfo.set_receive_notice">
				<view class="info-item" v-if="getplatform() == 'mp'">
					<view class="t1" style="width: 290rpx;">消费通知</view>
					<view class="t2">
						<switch value="1" :checked="is_receive_finance_tmpl" @change="switchchange" data-type="tmpl">
						</switch>
					</view>
				</view>

				<view class="info-item">
					<view class="t1" style="width: 290rpx;">消费通知（手机短信）</view>
					<view class="t2">
						<switch value="1" :checked="is_receive_finance_sms" @change="switchchange" data-type="sms">
						</switch>
					</view>
				</view>
			</view> -->
			<view class="content" v-if="userinfo.set_alipay || userinfo.set_bank">
				<!-- <view class="info-item" @tap="goto" data-url="setweixin">
				<view class="t1">微信号</view>
				<view class="t2">{{userinfo.weixin}}</view>
				<image class="t3" :src="pre_url+'/static/img/arrowright.png'"/>
			</view> -->
				<!-- <view class="info-item" v-if="userinfo.set_alipay" @tap="goto" data-url="setaliaccount">
					<view class="t1">支付宝账号</view>
					<view class="t2">{{userinfo.aliaccount}}</view>
					<image class="t3" :src="pre_url+'/static/img/arrowright.png'" />
				</view> -->
				<view class="info-item" v-if="userinfo.set_bank" @tap="goto" data-url="setbankinfo">
					<text class="t1">银行卡</text>
					<text class="t2">{{ userinfo.bankname ? '已设置' : '' }}</text>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
			</view>
			<view v-if="register_forms" class="content">
				<block v-for="(item, index) in register_forms">
					<block v-if="item.key != 'upload_file'">
						<view class="info-item" @tap="goto" :data-url="'setother?from=regist&index=' + index">
							<view class="t1">{{ item.val1 }}</view>
							<view v-if="item.key != 'upload' && item.key != 'upload_file'" class="t2">{{ item.content }}
							</view>
							<view v-if="item.key == 'upload'" class="t2" style="height: 90rpx;">
								<image v-if="item.content" :src="item.content" style="height:70rpx;margin-top: 10rpx;"
									mode="heightFix" @tap.stop="previewImage" :data-url="item.content"></image>
							</view>
							<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
						</view>
					</block>
					<block v-else>
						<!-- #ifdef !H5 && !MP-WEIXIN -->
						<view class="info-item">
							<view class="t1">{{ item.val1 }}</view>
							<view v class="t2"
								style="overflow: hidden;white-space: pre-wrap;word-wrap: break-word;color: #4786BC;">
								{{ item.content }}
							</view>
						</view>
						<!-- #endif -->
						<!-- #ifdef H5 || MP-WEIXIN -->
						<view class="info-item" @tap="goto" :data-url="'setother?from=regist&index=' + index">
							<view class="t1">{{ item.val1 }}</view>
							<view class="t2"
								style="overflow: hidden;white-space: pre-wrap;word-wrap: break-word;color: #4786BC;">
								<button type="button" style="float: right; width: 120upx;" @tap.stop="download"
									:data-file="item.content">查看</button>
							</view>
							<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
						</view>
						<!-- #endif -->
					</block>
				</block>
			</view>

			<view v-if="otherdata" class="content">
				<block v-for="(item, index) in otherdata">
					<block v-if="item.key != 'upload_file'">
						<view class="info-item" v-if="member_edit_switch == 1" @tap="goto"
							:data-url="'setother?from=set&index=' + index">
							<view class="t1">{{ item.val1 }}</view>
							<view v-if="item.key != 'upload' && item.key != 'upload_file'" class="t2">{{ item.content }}
							</view>
							<view v-if="item.key == 'upload'" class="t2" style="height: 90rpx;">
								<image v-if="item.content" :src="item.content" style="height:70rpx;margin-top: 10rpx;"
									mode="heightFix" @tap.stop="previewImage" :data-url="item.content"></image>
							</view>
							<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
						</view>
						<view class="info-item" v-else>
							<view class="t1">{{ item.val1 }}</view>
							<view v-if="item.key != 'upload' && item.key != 'upload_file'" class="t2">{{ item.content }}
							</view>
							<view v-if="item.key == 'upload'" class="t2" style="height: 90rpx;">
								<image v-if="item.content" :src="item.content" style="height:70rpx;margin-top: 10rpx;"
									mode="heightFix" @tap.stop="previewImage" :data-url="item.content"></image>
							</view>
						</view>
					</block>
					<block v-else>
						<!-- #ifdef !H5 && !MP-WEIXIN -->
						<view class="info-item">
							<view class="t1">{{ item.val1 }}</view>
							<view v class="t2"
								style="overflow: hidden;white-space: pre-wrap;word-wrap: break-word;color: #4786BC;">
								{{ item.content }}
							</view>
						</view>
						<!-- #endif -->
						<!-- #ifdef H5 || MP-WEIXIN -->
						<view class="info-item" v-if="member_edit_switch == 1" @tap="goto"
							:data-url="'setother?from=set&index=' + index">
							<view class="t1">{{ item.val1 }}</view>
							<view class="t2"
								style="overflow: hidden;white-space: pre-wrap;word-wrap: break-word;color: #4786BC;">
								<button type="button" style="float: right; width: 120upx;" @tap.stop="download"
									:data-file="item.content">查看</button>
							</view>
							<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
						</view>
						<view class="info-item" v-else>
							<view class="t1">{{ item.val1 }}</view>
							<view class="t2"
								style="overflow: hidden;white-space: pre-wrap;word-wrap: break-word;color: #4786BC;">
								<button type="button" style="float: right; width: 120upx;" @tap.stop="download"
									:data-file="item.content">查看</button>
							</view>
						</view>
						<!-- #endif -->
					</block>
				</block>
			</view>

			<view class="content">
				<view class="info-item" @tap="goto('收货地址')" data-url="/pagesB/address/address">
					<view class="t1">收货地址</view>
					<view class="t2"></view>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
			</view>
			<!-- <view class="content" v-if="userinfo.haspaypwd==1">
				<view class="info-item" @tap="goto('修改支付密码')" data-url="/my/my/paypwd">
					<view class="t1">修改支付密码</view>
					<view class="t2"></view>
					<image class="t3" :src="pre_url+'/static/img/arrowright.png'" />
				</view>
			</view>
			<view class="content">
				<view class="info-item" @tap="goto('修改密码')" data-url="/my/my/setpwd">
					<view class="t1">修改密码</view>
					<view class="t2"></view>
					<image class="t3" :src="pre_url+'/static/img/arrowright.png'" />
				</view>
			</view> -->
			<view class="content" v-if="userList.length > 1">
				<view class="info-item" @click.stop="switchAccounts">
					<view class="t1">切换账号</view>
					<view class="t2"></view>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
			</view>
			<view class="content">
				<view class="info-item" @tap="logout">
					<view class="t1">退出登录</view>
					<view class="t2"></view>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
			</view>
			<!-- #ifdef APP-PLUS -->
			<view class="content">
				<view class="info-item" @tap="delaccount">
					<view class="t1">注销账号</view>
					<view class="t2"></view>
					<image class="t3" :src="pre_url + '/static/img/arrowright.png'" />
				</view>
			</view>
			<!-- #endif -->
		</block>
		<!--短信开始提示-->
		<view v-if="showTip" class="popalert" @tap.stop="hideTip2">
			<view class="moudle">
				<view class="title">短信通知开启提示</view>
				<view class="minpricetip">
					请询问商家是否支持短信通知，商家未储值短信费用则不会有任何通知
				</view>
				<view class="btn"
					:style="{ background: 'linear-gradient(90deg,' + t('color1') + ' 0%,rgba(' + t('color1rgb') + ',0.8) 100%)' }"
					@tap="hideTip">我已知晓</view>
			</view>
		</view>
		<loading v-if="loading"></loading>
		<dp-tabbar :opt="opt"></dp-tabbar>
		<popmessage ref="popmessage"></popmessage>
		<wxxieyi></wxxieyi>
		<!-- 用户账户列表弹框 -->
		<uni-popup ref="customModal" type="center">
			<view class="custom-modal">
				<view class="modal-content">
					<view class="flex user_list" v-for="(item, index) in userList" :key="index"
						@click.stop="onChangeuser(index, item)">
						<view class="flex list_item">
							<text class="flex">{{ item.nickname }}</text>
							<text class="flex">{{ item.phone }}</text>
						</view>
						<uni-icons type="checkmarkempty" size="30" v-if="is_show == index"></uni-icons>
					</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	var app = getApp();
	import {
		baseURL
	} from '@/common/comUrlanther.js'
	import { config } from "@/config";
	import {
		cityList
	} from "../utils/index";
	import {
		goto,
		alert,
		confirm,
		success,
		error,
		showLoading
	} from "@/utils/utils";
	export default {
		data() {
			return {
				imgUrl: baseURL,
				opt: {},
				loading: false,
				isload: false,
				menuindex: -1,
				userinfo: {},
				otherdata: '',
				register_forms: [],
				showTip: false,
				is_receive_finance_tmpl: false,
				is_receive_finance_sms: false,
				member_edit_switch: 1, //会员编辑开关
				pre_url: app.globalData.pre_url,
				userList: [],
				is_show: '',
				cityDataList: [],
				// 区域选择/回显
				areaValue: [],
				regiondata: '',
				areaText: '',
				selectedRegion: [],
				_updatingRegion: false
			};
		},


		onLoad: function(opt) {
			// this.getdata();
		},
		onShow() {
			this.getdata()
			this.getMembersByUserId()
			this.fetchInitData();
		},
		onPullDownRefresh: function() {
			this.getdata();
		},
		methods: {
			// 关闭弹窗
			closeModal() {
				this.$refs.customModal.close();
			},
			// 根据 userinfo 与城市数据回显省市区
			attemptSyncAreaFromUserinfo() {
				const u = this.userinfo || {};
				const list = this.cityDataList || [];
				if (!list.length) return;
				const provinceCode = u.province || u.province_code || u.provinceCode || '';
				const cityCode = u.city || u.city_code || u.cityCode || '';
				const areaCode = u.area || u.area_code || u.areaCode || '';
				if (!provinceCode && !cityCode && !areaCode) return;
				const getChildren = (node) => (node && (node.children || node.child || node.items)) || [];
				const findByValue = (arr, val) => (arr || []).find(it => String(it.value) == String(val));
				const pNode = findByValue(list, provinceCode);
				if (!pNode) return;
				const cNode = findByValue(getChildren(pNode), cityCode);
				const aNode = findByValue(getChildren(cNode), areaCode);
				const values = [provinceCode, cityCode, areaCode].filter(Boolean);
				if (values.length) this.areaValue = values;
				console.log(this.areaValue, '=======');

				const texts = [pNode && pNode.text, cNode && cNode.text, aNode && aNode.text].filter(Boolean);
				if (texts.length) {
					this.regiondata = texts.join(',');
					this.areaText = texts.join(' / ');
				}
			},
			async fetchInitData() {
				try {
					const cityData = await cityList();
					if (cityData) {
						this.cityDataList = cityData;
						this.attemptSyncAreaFromUserinfo();
					}
				} catch (err) {
					console.error("初始化数据加载异常:", err);
				}
			},
			// 查看用户账户列表/api/member/getMembersByUserId
			getMembersByUserId() {
				var that = this;
				that.loading = true;
				app.get('/api/member/getMembersByUserId', {
					user_id: uni.getStorageSync('user_info').id
				}, function(data) {
					that.loading = false;
					that.userList = data.data
					let list = data.data
					for (let i = 0; i < list.length; i++) {
						if (list[i].member_id == uni.getStorageSync('user_info').id) {
							that.is_show = i
						}
					}
					console.log('获取用户信息=====================', data.data);
				});
			},
			onChangeuser(index, item) {
				this.is_show = index
				let that = this
				uni.showModal({
					title: '提示',
					content: '确认切换该账号吗？',
					success: function(res) {
						if (res.confirm) {
							// 切换账号 /api/mini/changeAccountLogion
							app.post('/api/mini/changeAccountLogion', {
								member_id: item.member_id,
								wx_openid: uni.getStorageSync('user_info').wx_openid
							}, function(res) {
								if (res.code == 200) {
									uni.setStorageSync('App-Token', res.data.token)
									uni.setStorageSync('user_info', res.data.member)
									that.$refs.customModal.close();
									uni.showToast({
										title: '切换成功！',
										icon: 'none'
									})
									setTimeout(() => {
										uni.navigateBack()
									}, 1000)
								}
							});
						} else if (res.cancel) {
							console.log('用户点击取消');
						}
					}
				});

			},
			getdata: function() {
				var that = this;
				that.loading = true;
				app.get('/api/member/my', {}, function(data) {
					that.loading = false;
					that.userinfo = data.data;
					console.log('获取用户信息=====================', that.userinfo);
					that.attemptSyncAreaFromUserinfo();
				});
			},
			// 省市区选择（带二次确认）
			regionchange(e) {
				const nodes = e.detail && e.detail.value ? e.detail.value : []
				if (!nodes || nodes.length < 3) return
				const text = nodes.map(n => n.text).join(',')
				const newAreaValue = nodes.map(n => n.value)
				const prevAreaValue = Array.isArray(this.areaValue) ? this.areaValue.slice() : []

				uni.showModal({
					title: '确认修改地区',
					content: `将地区修改为：${text}\n是否确认保存？`,
					confirmText: '保存',
					cancelText: '取消',
					success: (res) => {
						if (res.confirm) {
							if (this._updatingRegion) return
							this._updatingRegion = true
							this.regiondata = text
							this.areaValue = newAreaValue
							const [p, c, a] = nodes
							const payload = {
								province: p?.value,
								city: c?.value,
								area: a?.value
							}
							uni.showLoading({
								title: '请稍后...'
							})
							app.post('/api/member/updateMember', payload, (resp) => {
								this._updatingRegion = false
								uni.hideLoading()
								if (resp && resp.code == 200) {
									this.userinfo.province = payload.province
									this.userinfo.city = payload.city
									this.userinfo.area = payload.area
									uni.showToast({
										title: '修改成功！',
										icon: 'none'
									})
									setTimeout(() => {
										this.getdata()
									}, 800)
								} else {
									// 接口失败还原选择
									this.areaValue = prevAreaValue
									uni.showToast({
										title: (resp && resp.message) || '修改失败',
										icon: 'none'
									})
								}
							})
						} else {
							// 取消则恢复原选中值
							this.areaValue = prevAreaValue
						}
					}
				})
			},
			goto(name) {
				if (name == '昵称') {
					uni.navigateTo({
						url: '/my/my/setnickname?usetInfo=' + JSON.stringify(this.userinfo)
					})
				} else if (name == '姓名') {
					uni.navigateTo({
						url: '/my/my/setrealname?usetInfo=' + JSON.stringify(this.userinfo)
					})
				} else if (name == '手机号') {
					return
					// uni.navigateTo({
					// 	url:'/my/my/settel?usetInfo=' + JSON.stringify(this.userinfo)
					// })
				} else if (name == '性别') {
					uni.navigateTo({
						url: '/my/my/setsex?usetInfo=' + JSON.stringify(this.userinfo)
					})
				} else if (name == '生日') {
					uni.navigateTo({
						url: '/my/my/setbirthday?usetInfo=' + JSON.stringify(this.userinfo)
					})
				} else if (name == '收货地址') {
					uni.navigateTo({
						url: '/my/address/addressList'
					})
				} else if (name == '修改支付密码') {
					uni.navigateTo({
						url: '/my/my/paypwd'
					})
				} else if (name == '修改密码') {
					uni.navigateTo({
						url: '/my/my/setpwd'
					})
				}
			},
			uploadHeadimg: function() {
				console.log('00000000000000000', uni.getStorageSync('App-Token'))
				// uni.getStorageSync('App-Token')
				var that = this;
				uni.chooseImage({
					count: 1, //默认9
					sizeType: ['original', 'compressed'], //可以指定是原图还是压缩图，默认二者都有
					sourceType: ['album'], //从相册选择
					success: function(res) {
						console.log(JSON.stringify(res.tempFilePaths));
						uni.uploadFile({
							url: that.imgUrl + '/comm/common/ossUpload',
							filePath: res.tempFilePaths[0],
							name: 'iFile',
							formData: {
								image: res.tempFilePaths[0],
							},
							// 请求头一定要加，否则 iOS 图片上传会失败
							header: {
								'Authorization': 'Bearer ' + uni.getStorageSync('App-Token'),
								'Content-Type': 'application/json',
								 'app-key':config.appKey,
							},
							name: 'file',
							success: function(res) {
								console.log('上传成功！', JSON.parse(res.data).data.url);
								if (JSON.parse(res.data).code == 200) {
									that.changeImage(JSON.parse(res.data).data.url)
								}
							},
							fail: function(res) {
								console.log('上传失败！', res);
							}
						})
					}
				});
			},
			// 修改头像
			changeImage(headimg) {
				let that = this
				app.post('/api/member/updateMember', {
					avatar_url: headimg
				}, function(res) {
					if (res.code == 200) {
						console.log(res.code);
						uni.showToast({
							title: '修改成功！',
							icon: 'none'
						})
						setTimeout(() => {
							that.userinfo.avatar_url = headimg
							that.getdata()
						}, 1000)
					}
				});

			},
			delaccount: function() {
				app.confirm('注销账号后该账号下的所有数据都将删除并且无法恢复，确定要注销吗？', function() {
					app.showLoading('注销中');
					app.get('ApiMy/delaccount', {}, function(data) {
						app.showLoading(false);
						if (data.status == 1) {
							app.alert(data.message, function() {
								app.goto('/pages/index/index');
							});
						} else {
							app.alert(data.message);
						}
					});
				})
			},

			logout: function() {
				var that = this;
				uni.showModal({
					title: '提示？',
					content: '确定要退出登录吗？',
					success: function(res) {
						if (res.confirm) {
							// 用户点击确定，执行退出登录逻辑
							// 清空本地所有存储
							uni.clearStorageSync();
							// 跳转到登录页
							uni.reLaunch({
								url: '/pages/index/login'
							});

						} else {
							// 用户点击取消，不执行任何操作
							uni.showToast({
								title: '已取消退出',
								icon: 'none',
							});
						}
					}

				})

			},
			download: function(e) {
				var that = this;
				var file = e.currentTarget.dataset.file;
				if (file == '') {
					return app.error('未上传文件');
				}
				// #ifdef H5
				window.location.href = file;
				// #endif

				// #ifdef MP-WEIXIN
				uni.downloadFile({
					url: file,
					success: (res) => {
						var filePath = res.tempFilePath;
						if (res.statusCode === 200) {
							uni.openDocument({
								filePath: filePath,
								showMenu: true,
								success: function(res) {
									console.log('打开文档成功');
								}
							});
						}
					}
				});
				// #endif
			},
			switchchange: function(e) {
				var field = e.currentTarget.dataset.type;
				var value = e.detail.value ? 1 : 0;
				if (field == 'sms') {
					if (value == 1) {
						this.is_receive_finance_sms = false;
						this.showTip = true;
						return;
					}
				}
				app.post('ApiMy/setFinanceNoticeSwitch', {
					field: field,
					value: value
				}, function(data) {});
			},
			hideTip() {
				var that = this;
				var userinfo = this.userinfo;
				if (!userinfo.phone) {
					app.error('请先绑定手机号');
					setTimeout(function() {
						app.goto('/pagesExt/my/settel')
					}, 2000)
				} else {
					app.post('ApiMy/setFinanceNoticeSwitch', {
						field: 'sms',
						value: 1
					}, function(data) {
						that.is_receive_finance_sms = true;
					});

					this.showTip = false;
				}

			},
			hideTip2() {
				this.showTip = false;
				this.is_receive_finance_sms = false;
			},
			switchAccounts: function() {
				this.$refs.customModal.open();
				this.getMembersByUserId()
			},
			openAreaPicker() {
				if (this.$refs.areaPopup) this.$refs.areaPopup.open()
			},
			closeAreaPicker() {
				if (this.$refs.areaPopup) this.$refs.areaPopup.close()
			},
			onAreaChange(e) {
				const nodes = e.detail.value || []
				this.selectedRegion = nodes
				this.areaValue = nodes.map(n => n.value)
				this.areaText = nodes.map(n => n.text).join(' / ')
			},
			confirmArea() {
				const nodes = this.selectedRegion || []
				const province = nodes[0]?.text || ''
				const city = nodes[1]?.text || ''
				const district = nodes[2]?.text || ''
				// 这里根据项目字段回写，当前展示为 areaText
				this.areaText = [province, city, district].filter(Boolean).join(' / ')
				this.closeAreaPicker()
			}
		}
	};
</script>
<style scoped lang="scss">
	::v-deep .uni-popup__wrapper {
		width: 80% !important;
	}

	::v-deep .tab-c {
		flex: 10;
	}

	::v-deep .tab-c .item {
		padding: 0 30rpx;
	}

	::v-deep .selected-area {
		justify-content: flex-end;
	}

	.custom-modal {
		background: #fff;
		border-radius: 16rpx;
		padding: 40rpx;
		width: 100%;

		.modal-content {
			width: 100%;
			text-align: center;
			padding: 20rpx;
			font-size: 32rpx;

			.price {
				color: #ff4d4f;
				/* 红色 */
				font-weight: bold;
				font-size: 36rpx;
				margin-left: 10rpx;
			}
		}

		.user_list:nth-child(1) {
			border-bottom: 2rpx solid #f3f3f3;
			padding-bottom: 20rpx;
			margin-bottom: 20rpx;
		}

		.user_list {
			justify-content: space-between;
			font-size: 26rpx;

			::v-deep .uni-icons {
				color: #D8141F !important;
			}

			.list_item {
				color: #666666;

				text:nth-child(1) {
					margin-bottom: 15rpx;
				}

				flex-direction: column;
				align-items: flex-start;
			}
		}

	}

	.container {
		overflow: hidden;
	}

	.content {
		width: 94%;
		margin: 20rpx 3%;
		background: #fff;
		border-radius: 5px;
		padding: 0 20rpx;
	}

	.info-item {
		display: flex;
		align-items: center;
		width: 100%;
		background: #fff;
		padding: 0 3%;
		border-bottom: 1px #f3f3f3 solid;
		height: 96rpx;
		line-height: 96rpx
	}

	.info-item:last-child {
		border: none
	}

	.info-item .t1 {
		width: 200rpx;
		color: #8B8B8B;
		font-weight: bold;
		height: 96rpx;
		line-height: 96rpx
	}

	.info-item .t2 {
		color: #444444;
		text-align: right;
		flex: 1;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 1;
		line-clamp: 1;
		/* add standard property for compatibility warning */
		overflow: hidden;
	}

	.info-item .t3 {
		width: 26rpx;
		height: 26rpx;
		margin-left: 20rpx
	}

	switch {
		transform: scale(0.7)
	}

	.popalert {
		width: 100%;
		height: 100%;
		position: fixed;
		top: 0;
		left: 0;
		z-index: 99;
		background: rgba(0, 0, 0, 0.7);
	}

	.popalert .moudle {
		width: 80%;
		margin: 0 auto;
		height: 30%;
		margin-top: 65%;
		background: #fff;
		color: #333;
		padding: 5px 10px 50px 10px;
		position: relative;
		border-radius: 2px;
		border-radius: 20rpx;
	}

	.popalert .title {
		color: #000000;
		text-align: center;
		padding: 10rpx 0;
		font-size: 19px;
		font-weight: 700;
	}

	.popalert .minpricetip {
		letter-spacing: 4rpx;
		line-height: 40rpx;
		padding: 20rpx 20rpx;
	}

	.popalert .btn {
		position: absolute;
		z-index: 9999;
		bottom: 10px;
		left: 0;
		right: 0;
		margin: 0 auto;
		text-align: center;
		width: 50%;
		height: 60rpx;
		line-height: 60rpx;
		color: #fff;
		border-radius: 8rpx;
	}

	.area-picker {
		height: 60rpx;
		width: 80%;
	}
</style>