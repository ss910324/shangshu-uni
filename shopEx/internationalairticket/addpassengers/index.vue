<template>
	<view class="to_login">
		<view class="ticket_img flex">
			<image :src="imgUrl + '/upload/airticket/add_icon1.png'" class="top_img">
			</image>
			<view class="tip1">姓名与乘机证件一致，否则会影响登记</view>
			<view class="tip2" @click="goInfo('fill')">填写说明<uni-icons type="right" size="12"
					color="#016FF7"></uni-icons></view>
		</view>
		<view class="ticket_info">
			<view class="same_box pass_form">
				<!-- 乘客类型 -->
				<view class="form_view flex">
					<text class="view_left">乘客类型</text>
					<view class="view_right">
						<view class="pass_type flex">
							<view class="flex" style="position: relative;margin-right: 20rpx;"
								v-for="(item,index) in passType" :key="index" @click="onChoosetype(index)">
								<text class="flex" :class="index == typeAct?'act_type':''">{{item.name}}</text>
								<image v-if="index == typeAct" :src="imgUrl + '/upload/train_ticket/icon_11.png'"
									mode=""></image>
							</view>
						</view>
					</view>

				</view>
				<view class="form_view flex">
					<view class="view_left">乘客姓名</view>
					<view class="view_right">
						<input type="text" v-model="formDate.name" placeholder="与乘客证件姓名一致"
							placeholder-style="color:#999999;" />
					</view>
				</view>
				<view class="form_view flex">
					<view class="view_left">性别</view>
					<view class="view_right">
						<view class="gender_view flex">
							<view v-for="(item,index) in gender" :key="index" class="flex" @click="onSexchoose(index)">
								<image v-if="index == sexAct" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'"
									mode=""></image>
								<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""></image>
								<text>{{item.sex}}</text>
							</view>
						</view>
					</view>
				</view>
				<view class="form_view flex">
					<view class="view_left">出生日期</view>
					<view class="view_right">
						<view class="picker_view">
							<picker mode="date" :value="birthday" :start="startDate" :end="endDate"
								@change="bindDateChange2">
								<view class="uni_input flex">
									<text
										:style="birthday == ''?'color:#999999 !important;':''">{{birthday == ''?'请选择出生日期':birthday}}</text>
									<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
								</view>
							</picker>
						</view>
					</view>
				</view>
				<view class="form_view flex">
					<view class="view_left">证件类型</view>
					<view class="view_right">
						<view class="picker_view">
							<view class="uni_input flex">
								<text
									:style="typeName == ''?'color:#999999 !important;':''">{{typeName == ''?'请选择证件类型':typeName}}</text>
							</view>
						</view>
					</view>
				</view>
				<view class="form_view flex">
					<view class="view_left">证件号码</view>
					<view class="view_right">
						<input type="text" v-model="formDate.card_no" placeholder="与乘客证件号码一致"
							placeholder-style="color:#999999;" />
					</view>
				</view>

				<view class="form_view flex">
					<view class="view_left">手机号</view>
					<view class="view_right">
						<input type="number" v-model="formDate.mobile" placeholder="请精准填写手机号"
							placeholder-style="color:#999999;" />
					</view>
				</view>
			</view>
			<view class="ins_tructions ">
				<view style="color: #212121;margin-bottom:20rpx;">

					<text>请您仔细阅读并理解以下内容</text>
				</view>
				<text
					style="color: #999999;">根据航空公司要求，购买机票需提交乘机人身份证件信息，并在乘机时出具对应身份证件用于验证，请确保录入信息真实有效。平台将通过加密等方式保护您录入的身份证件信息，且在具体订票过程中授权提供给您提供服务的产品供应商、承运人、机票分销系统服务商。</text>
			</view>
		</view>

		<view class="the_btn flex">
			<view class="flex" @click="onConfirm">
				<text class="flex">确认</text>
			</view>
		</view>
		<view class="fill-popup" v-if="showFillPopup" @click="closeFillPopup('fill')">
			<view class="popup-content">
				<view class="popup-header">
					<text class="center-container">
						填写说明
					</text>
					<image :src="imgUrl + '/upload/airticket/img_5.png'" class="close"></image>
				</view>
				<view class="popup-section">
					<view class="rule-section">
						<view class="rule-heading">一、乘客姓名需与登机所持证件上的名字一致。</view>
					</view>
					<!-- 中文姓名模块：分点说明+场景提示 -->
					<view class="rule-section">
						<view class="rule-heading">二、中文姓名</view>
						<view class="rule-content">
							<view class="rule-list">
								<text>请在中文姓名模式下输入。</text>
								<text>若持护照登机，必须确认护照上有中文姓名。</text>
								<text>生僻字可用拼音代替，例如:“王军”可输入为“王yanjun”姓名中含特殊符号“.”“”等，可不用输入，例如:“汉祖然·买卖提”可输入为“汉祖然买卖提”。</text>
								<text>特殊符号处理：姓名中的“·”“ ”等符号无需输入（例：“汉祖然·买卖提”可输入为“汉祖然买卖提”）。</text>
								<text>香港、台湾、澳门的护照不支持预订内地航班，请改用其他证件。</text>
							</view>
						</view>
					</view>
					<view class="rule-section">
						<view class="rule-heading">二、英文姓名</view>
						<view class="rule-content">
							<view class="rule-list">
								<text>请在中文姓名模式下输入。</text>
								<text>请在英文姓名模式下输入。若持护照登机，必须按照护照顺序区分姓与名。Middlename 填写在Given</text>
								<text>name(名)中，不区分大小写。如potter(姓)/joejerad，在Surname(姓)中填写potter，在Givenname(名)中输入ioe
									ierad。
									姓与名总长度<text>26</text>个字符，若过长请使用缩写。</text>

							</view>
						</view>
					</view>




				</view>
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
			const currentDate = this.getDate({
				format: true
			})
			return {
				imgUrl: baseURL,
				showFillPopup: false, //填写说明
				headHeigth: '',
				bottomGeight: '',
				seatAct: 0,
				passType: [{
						'id': 1,
						'name': '成人票'
					},
					{
						'id': 2,
						'name': '儿童票'
					},
					{
						'id': 3,
						'name': '婴儿票'
					},
				],
				// ['成人票','儿童票','学生票'],
				typeAct: 0,
				types: [{
						'id': 1,
						'name': '身份证'
					},
					{
						'id': 2,
						'name': '护照'
					},
					{
						'id': 3,
						'name': '港澳居民来往内地通行证'
					},
					{
						'id': 4,
						'name': '台湾居民来往内地通行证'
					},
					{
						'id': 8,
						'name': '外国人永久居留身份证'
					},
					{
						'id': 9,
						'name': '港澳台居民居住证'
					},
				],
				typeName: '身份证',
				index: 0,
				gender: [{
					'id': 1,
					'sex': '男'
				}, {
					'id': 2,
					'sex': '女'
				}],
				sexAct: 0,
				date: '',
				birthday: '',
				formDate: {
					name: '',
					card_type: '1',
					card_no: '',
					mobile: '',
					ticket_type: 1,
					birthday: '',
					sex: 1
				},
				city_name: '',
				userInfo: '',
				userItem: ''

			}
		},
		computed: {
			startDate() {
				return this.getDate('start');
			},
			endDate() {
				return this.getDate('end');
			}
		},
		onReady() {
			uni.createSelectorQuery().select('.the_btn').boundingClientRect(data => {
				this.bottomGeight = data.height
				console.log(data)
			}).exec()

		},
		onLoad(option) {
			if (option) {
				// id=0表示新增乘客，id>0表示修改乘客信息
				this.formDate.id = parseInt(option.id)
				
			}
			if (option.item) {
				this.userItem = JSON.parse(decodeURIComponent(option.item));
				this.formDate = JSON.parse(decodeURIComponent(option.item));
				for (let i = 0; i < this.passType.length; i++) {
					if (this.passType[i].id == this.formDate.ticket_type) {
						this.typeAct = i
					}
				}
				this.typeName = this.formDate.card_type_name
				this.date = this.formDate.card_valid_end_date
				this.birthday = this.formDate.birthday
				this.sexAct = this.gender.findIndex(item => item.id === this.formDate.sex);
			}

		},
		onShow() {
			uni.$on('childToParent', (item) => {
				console.log('接收到的数据:', item); // 处理数据，如更新父页面状态
				this.city_name = item.city_name; // 假设父页面 data 中有 userInfo 变量
			});
		},
		onUnload() {
			uni.$off('childToParent'); // 页面卸载时移除事件监听，避免内存泄漏
		},
		methods: {

			bindDateChange2: function(e) {
				this.birthday = e.detail.value
				this.formDate.birthday = e.detail.value
			},
			// 选择乘客类型
			onChoosetype(index){
				this.typeAct = index
				this.formDate.ticket_type = this.passType[index].id
			},

			// 弹框
			goInfo(stype) {
				this.showFillPopup = true
			},
			closeFillPopup(stype) {
				this.showFillPopup = false
			},
			// 选择性别
			onSexchoose(index) {
				this.sexAct = index
				this.formDate.sex = this.gender[index].id
				console.log(this.formDate.sex,'this.formDate.sex')
			},
			// 证件类型
			onPickerChange(e) {
				this.index = e.detail.value
				this.typeName = this.types[e.detail.value].name
				this.formDate.card_type = this.types[e.detail.value].id
			},
			// 点击确认按钮
			onConfirm() {
				if (this.formDate.name == '') {
					uni.showToast({
						title: '请输入乘客姓名！',
						icon: 'none'
					})
					return false
				}
				if (this.formDate.birthday == '') {
					uni.showToast({
						title: '请选择乘客生日！',
						icon: 'none'
					})
					return false
				}
				if (this.formDate.ticket_type == '') {
					uni.showToast({
						title: '请选择证件类型！',
						icon: 'none'
					})
					return false
				}
				if (this.formDate.card_no == '') {
					uni.showToast({
						title: '请输入证件号！',
						icon: 'none'
					})
					return false
				}
				if (this.formDate.sex == '') {
					uni.showToast({
						title: '请选择性别！',
						icon: 'none'
					})
					return false
				}
				if (this.formDate.mobile == '') {
					uni.showToast({
						title: '请输入手机号！',
						icon: 'none'
					})
					return false
				}
				let regPho = /^1[3-9]\d{9}$/
				if (regPho.test(this.formDate.mobile) == false) {
					uni.showToast({
						title: '手机号码格式不正确！',
						icon: 'none'
					})
					return false
				}
				uni.showLoading({
					title: '请稍后...'
				})
				const that = this

				app.post('/api/flight/savePassenger', this.formDate, (res) => {
					if (res.code == 200) {
						uni.hideLoading()
						uni.showToast({
							title: '操作成功！',
							icon: 'none'
						})
						setTimeout(() => {
							uni.navigateBack()
						}, 1000)

					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						})
						return
					}
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},

			getDate(type) {
				const date = new Date();
				let year = date.getFullYear();
				let month = date.getMonth() + 1;
				let day = date.getDate();

				if (type === 'start') {
					year = year - 100;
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
	.flex {
		display: flex;
		align-items: center;
	}

	.to_login {
		.ticket_img {
			background: #fff;
			padding: 20rpx;
			margin: 30rpx;
			border-radius: 16rpx;
			justify-content: space-between;

			.top_img {
				width: 40rpx;
				height: 40rpx;
			}

			.tip1 {
				color: #ff8812;
				font-size: 26rpx;
				font-weight: 500;
				font-family: "苹方";
			}

			.tip2 {
				color: #016FF7;
				font-size: 26rpx;
				font-weight: 500;
				font-family: "苹方";
			}
		}

		.the_btn {
			position: fixed;
			z-index: 2;
			bottom: 0;
			left: 0;
			width: 100%;
			height: 120rpx;
			opacity: 1;
			background: #fbfdff;
			backdrop-filter: blur(0);
			padding: 0 30rpx;

			view {
				flex-direction: column;
				justify-content: center;
				color: #ffffff;
				font-size: 30rpx;
				width: 100%;
				height: 90rpx;
				justify-content: center;
				border-radius: 382rpx;
				opacity: 1;
				padding: 16rpx 30rpx;
				background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);

				text:nth-child(1) {
					font-size: 30rpx;
				}

				text:nth-child(2) {
					font-size: 24rpx;
				}
			}
		}

		.ins_tructions {
			padding: 22rpx 0;
			color: #999999;
			font-size: 24rpx;
			line-height: 1.6;
			flex-direction: column;
			justify-content: left;
			text-align: left;
			display: flex;
			padding-bottom: 120rpx;
		}

		.same_box {
			position: relative;
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx 20rpx 0;
			margin-bottom: 20rpx;
		}

		.ticket_info {
			padding: 0 30rpx;
			margin-top: 20rpx;
			overflow: hidden;
			overflow-y: scroll;
			border-radius: 16rpx;
			-webkit-overflow-scrolling: touch;
			/* iOS弹性滚动 */

			.pass_form {
				padding-bottom: 40rpx;

				.prompt_explan {
					width: 100%;
					padding: 14rpx 20rpx;

					text {
						color: #ff8812 !important;
					}

					color: #999999;
					font-size: 24rpx;
					border-radius: 12rpx;
					opacity: 1;
					background: #f7f7f7;
				}

				.form_view {
					padding: 40rpx 0;
					border-bottom: 2rpx solid #F7F7F7;
					justify-content: space-between;

					.view_left {
						color: #212121;
						font-size: 30rpx;
						font-weight: 500;
						width: 22%;
					}

					.view_right {
						width: 70%;

						image {
							width: 16rpx;
							height: 26rpx;
						}

						.pass_type {
							width: 100%;
							// justify-content: space-between;
							overflow: visible;
							overflow-y: scroll;

							text {
								min-width: 120rpx;
								height: 48rpx;
								border-radius: 4rpx;
								opacity: 1;
								background: #f7f7f7;
								color: #999999;
								font-size: 26rpx;
								justify-content: center;
								white-space: nowrap;
								padding: 0 20rpx;
							}

							image {
								width: 24rpx;
								height: 24rpx;
								position: absolute;
								right: 0;
								bottom: 0;
							}

							.act_type {
								border-radius: 4rpx;
								opacity: 1;
								background: #edf7ff !important;
								color: #016ff7 !important;
							}
						}

						.picker_view {
							width: 100%;

							.uni_input {
								width: 100%;
								justify-content: space-between;
							}

							text {
								color: #212121;
								font-size: 30rpx;
							}

							image {
								width: 16rpx;
								height: 26rpx;
							}
						}

						.gender_view {
							width: 100%;

							view {
								width: 30%;
							}

							image {
								position: relative !important;
								width: 30rpx !important;
								height: 30rpx !important;
								margin-right: 10rpx;
							}
						}
					}
				}
			}




		}

		.fill-popup {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			background-color: rgba(0, 0, 0, 0.5);
			z-index: 1000;
			display: flex;
			align-items: flex-end;
			justify-content: center;

			.popup-content {
				background-color: #ffffff;
				border-radius: 20px 20px 0 0;
				width: 100%;
				max-height: 80vh;
				padding: 0;
				animation: slideUp 0.3s ease-out;

				.popup-header {
					width: 100%;
					padding: 20rpx 20rpx 10rpx 20rpx;
					display: flex;
					justify-content: center;
					position: relative;

					.center-container {


						/* 水平居中 */
						.title_img {
							float: right;
							width: 280rpx;
							height: 48rpx;
						}
					}


					.close {
						position: absolute;
						/* 脱离文档流，独立控制位置 */
						right: 30rpx;
						width: 30rpx;
						height: 30rpx;
						justify-content: end;
					}

				}

				.popup-section {
					padding: 20rpx;
					margin-bottom: 16rpx;

					.rule-heading {
						color: #212121;
						margin-bottom: 16rpx;
					}

					.rule-list {
						display: flex;
						flex-direction: column;
						justify-content: flex-start;
						margin-bottom: 16rpx;
					}
				}
			}
		}
	}
</style>