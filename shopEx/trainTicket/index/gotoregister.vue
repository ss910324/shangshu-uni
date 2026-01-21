<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img"></image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">12306账号注册</text>
			</view>
		</view>
		<view class="login_form" :style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44)+'px);'">
			<view class="notice_box flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_13.png'" mode=""></image>
				<text>输入真实身份信息，实名注册购票，安全有保障</text>
			</view>
			<view class="form_box">
				<view class="form_view flex">
					<text class="flex">用户名</text>
					<input type="text" v-model="formDate.train_account" placeholder="字母、数字或符号，6-30位" placeholder-style="color:#999999;" />
				</view>
				<view class="form_view flex">
					<text class="flex">密码</text>
					<input type="text" v-model="formDate.train_password" placeholder="不少于6位" placeholder-style="color:#999999;" />
				</view>
				<view class="form_view flex">
					<text class="flex">确认密码</text>
					<input type="text" v-model="train_password2" placeholder="请再次输入密码" placeholder-style="color:#999999;" />
				</view>
				<view class="form_view flex">
					<text class="flex">证件类型</text>
					<picker mode="selector" class="picker_" @change="onPickerChange" :value="index" :range="types" range-key="name">
						<view class="uni_input flex">
							<text class="flex" style="width: 100%;" :style="typeName == ''?'color:#999999 !important;':''">{{typeName == ''?'请选择证件类型':typeName}}</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
						</view>
					</picker>
				</view>
				
				<view class="form_view flex">
					<text class="flex">姓名</text>
					<input type="text" v-model="formDate.name" placeholder="请输入真实姓名，以便购票" placeholder-style="color:#999999;" />
				</view>
				<view class="form_view flex" v-if="formDate.card_type == 2 || formDate.card_type == 3 ||  formDate.card_type == 4 || formDate.card_type == 8 ">
					<text class="flex">性别</text>
					<view class="gender_view flex">
						<view v-for="(item,index) in gender" :key="index" class="flex" @click="onSexchoose(index)">
							<!-- sexAct -->
							<image v-if="index == sexAct" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
							<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""></image>
							<text>{{item.sex}}</text>
						</view>
					</view>
					
				</view>
				<view class="form_view flex" v-if="formDate.card_type == 2 || formDate.card_type == 3 ||  formDate.card_type == 4 || formDate.card_type == 8 ">
					<text class="flex">出生日期</text>
					<picker mode="date" :value="birthday" :start="startDate" :end="endDate" @change="bindDateChange2">
						<view class="uni_input flex">
							<text class="flex" style="width: 100%;" :style="birthday == ''?'color:#999999 !important;':''">{{birthday == ''?'请选择出生日期':birthday}}</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
						</view>
					</picker>
				</view>
				<view class="form_view flex" v-if="formDate.card_type == 2 || formDate.card_type == 8 ">
					<text class="flex">国家/地区</text>
					<view class="uni_input flex" style="justify-content: space-between;width: 100%;" @click="onChooseCurty">
						<text class="flex" style="width: 100%;" :style="city_name == ''?'color:#999999 !important;':''">{{city_name == ''?'国家/地区':city_name}}</text>
						<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
					</view>
				</view>
				<view class="form_view flex">
					<text class="flex">证件号码</text>
					<input type="text" v-model="formDate.card_no" placeholder="与乘客证件号码一致" placeholder-style="color:#999999;" />
				</view>
				
				<view class="form_view flex" v-if="formDate.card_type == 2 || formDate.card_type == 3 ||  formDate.card_type == 4 || formDate.card_type == 8 ">
					<text class="flex">有效期至</text>
					<picker mode="date" :value="date" :start="startDate" :end="endDate" @change="bindDateChange">
						<view class="uni_input flex">
							<text class="flex" style="width: 100%;" :style="date == ''?'color:#999999 !important;':''">{{date == ''?'请选择有效截止日期':date}}</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
						</view>
					</picker>
				</view>
				<view class="form_view flex">
					<text class="flex">手机号码</text>
					<input type="number" v-model="formDate.mobile" placeholder="请精准填写手机号" placeholder-style="color:#999999;" />
				</view>
				<view class="form_view flex">
					<text class="flex">电子邮箱</text>
					<input type="text" v-model="formDate.email" placeholder="请输入邮箱地址" placeholder-style="color:#999999;" />
				</view>
				<view class="form_view flex" style="border:0rpx !important;">
					<text class="flex">乘客类型</text>
					<picker mode="selector" class="picker_" @change="onPastype" :value="index" :range="passType" range-key="name">
						<view class="uni-input flex">
							<text :style="pastype == ''?'color:#999999 !important;':''">{{pastype == ''?'请选择乘客类型':pastype}}</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
						</view>
					</picker>
				</view>
			</view>
			<view class="totail_txt">
				密码需至少6位字母、数字或符号且只能包含字母，数字，下划线中的两种或两种以上
			</view>
			<view class="login_btn flex" @click="onSumbuit">下一步</view>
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
				headHeigth:'',
				passType:[
					{'id':1,'name':'成人票'},
					{'id':2,'name':'儿童票'},
					{'id':3,'name':'学生票'},
					{'id':4,'name':'残疾军人、伤残人民警察'},
				],
				types: [
					{'id':1,'name':'身份证'},
					{'id':2,'name':'护照'},
					{'id':3,'name':'港澳居民来往内地通行证'},
					{'id':4,'name':'台湾居民来往内地通行证'},
					{'id':8,'name':'外国人永久居留身份证'},
					{'id':9,'name':'港澳台居民居住证'},
				],
				typeName:'',
				card_type:'',
				index: '',
				gender:[{'id':1,'sex':'男'},{'id':2,'sex':'女'}],
				sexAct:0,
				pastype:'',
				formDate:{
					train_account:'',
					train_password:'',
					name:'',
					card_type:'',
					card_no:'',
					mobile:'',
					passenger_type:'',
					email:'',
					sex:'',
					country_code:'',
					card_valid_end_date:'',
					birthday:'',
					message_code:''
				},
				date: '',
				birthday:'',
				pastype:'',
				city_name:'',
				train_password2:''
				
				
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
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
		},
		onShow() {
			uni.$on('childToParent', (item) => {
			    console.log('接收到的数据:', item); // 处理数据，如更新父页面状态
			    this.city_name = item.city_name; // 假设父页面 data 中有 userInfo 变量
				this.formDate.country_code = item.code
			  });
		},
		onUnload() {
		  uni.$off('childToParent'); // 页面卸载时移除事件监听，避免内存泄漏
		},
		methods: {
			// 选择国家和地区
			onChooseCurty(){
				uni.navigateTo({
					url: '/shopEx/trainTicket/country'
				})
			},
			// 有效期截止
			bindDateChange: function(e) {
				this.date = e.detail.value
				this.card_valid_end_date = e.detail.value
			},
			// 出生日期
			bindDateChange2: function(e) {
				this.birthday = e.detail.value
				this.formDate.birthday = e.detail.value
			},
			// 选择性别
			onSexchoose(index){
				this.sexAct = index
				this.formDate.sex = this.gender[index].id
			},
			// 证件类型
			onPickerChange(e){
				console.log('picker发送选择改变，携带值为', e.detail.value)
				this.index = e.detail.value
				this.typeName = this.types[e.detail.value].name
				this.formDate.card_type = this.types[e.detail.value].id
			},
			onPastype(e){
				console.log('picker发送选择改变，携带值为', e.detail.value)
				this.index = e.detail.value
				this.pastype = this.passType[e.detail.value].name
				this.formDate.passenger_type = this.passType[e.detail.value].id
			},
			onBack(){
				console.log('00000000');
				uni.navigateBack()
			},
			goPage(index){
				if(index == 0){
					uni.navigateTo({
						url:'/shopEx/trainTicket/index/retpassword'
					})
				}
			},
			onSumbuit(){
				if(this.formDate.card_type == 1 || this.formDate.card_type == 9){
					this.formDate.birthday = ''
					this.formDate.country_code = ''
					this.formDate.card_valid_end_date = ''
					this.formDate.sex = ''
				}
				console.log('获取用户填写数据=======',this.formDate);
				let regPass = /^(?!^[a-zA-Z]+$)(?!^\d+$)(?!^_+$)[a-zA-Z0-9_]{6,}$/
				if(this.formDate.train_account == ''){
					uni.showToast({
						title:'请输入用户名！',
						icon:'none'
					})
					return false
				}
				if(this.formDate.train_password == ''){
					uni.showToast({
						title:'请输入新密码！',
						icon:'none'
					})
					return false
				}
				if(this.train_password2 == ''){
					uni.showToast({
						title:'请再次输入密码！',
						icon:'none'
					})
					return false
				}
				if(regPass.test(this.formDate.train_password) == false){
					uni.showToast({
						title:'密码格式不正确！',
						icon:'none'
					})
					return false
				}
				
				
				if(this.train_password2 != this.formDate.train_password){
					uni.showToast({
						title:'两次密码输入不一致！',
						icon:'none'
					})
					return false
				}
				
				if(this.formDate.passenger_type == ''){
					uni.showToast({
						title:'请选择证件类型！',
						icon:'none'
					})
					return false
				}
				if(this.formDate.name == ''){
					uni.showToast({
						title:'请输入乘客姓名！',
						icon:'none'
					})
					return false
				}
				if(this.formDate.card_no == ''){
					uni.showToast({
						title:'请输入证件号！',
						icon:'none'
					})
					return false
				}
				if(this.formDate.card_type == 2 || this.formDate.card_type == 8){
					if(this.formDate.country_code == ''){
						uni.showToast({
							title:'请选择国家/地区！',
							icon:'none'
						})
						return false
					}
				}
				if(this.formDate.card_type == 2 || this.formDate.card_type == 3 || this.formDate.card_type == 4 || this.formDate.card_type == 8){
					if(this.formDate.card_valid_end_date == ''){
						uni.showToast({
							title:'请选择证件有效截止日期！',
							icon:'none'
						})
						return false
					}
					if(this.formDate.birthday == ''){
						uni.showToast({
							title:'请选择出生日期！',
							icon:'none'
						})
						return false
					}
					if(this.formDate.sex == ''){
						uni.showToast({
							title:'请选择性别！',
							icon:'none'
						})
						return false
					}
				}
				if(this.formDate.card_type == 3 || this.formDate.card_type == 4){
					if(this.formDate.email == ''){
						uni.showToast({
							title:'请填写邮箱地址！',
							icon:'none'
						})
						return false
					}
				}
				if(this.formDate.mobile == ''){
					uni.showToast({
						title:'请输入手机号！',
						icon:'none'
					})
					return false
				}
				let regPho = /^1[3-9]\d{9}$/
				if(regPho.test(this.formDate.mobile) == false){
					uni.showToast({
						title:'手机号码格式不正确！',
						icon:'none'
					})
					return false
				}
				if(this.formDate.card_type == ''){
					uni.showToast({
						title:'请选择乘客类型！',
						icon:'none'
					})
					return false
				}
				uni.navigateTo({
					url:'/shopEx/trainTicket/index/inforVerification?formDate=' + JSON.stringify(this.formDate)
				})
			},
			getDate(type) {
				const date = new Date();
				let year = date.getFullYear();
				let month = date.getMonth() + 1;
				let day = date.getDate();
	
				if (type === 'start') {
					year = year - 10;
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
	.flex{
		display: flex;
		align-items: center;
	}
	.to_login{
		.info_header{
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			color: #fff;
			.header_title{
				position: relative;
				z-index: 1;
				font-size: 36rpx;
				padding: 24rpx 20rpx;
				image{
					width: 40rpx;
					height: 40rpx;
				}
				text{
					margin: auto;
				}
			}
			.top_img{
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				z-index: 0;
			}
		}
		.login_form{
			padding: 0 30rpx;
			position: relative;
			z-index: 1;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			.notice_box{
				width: 100%;
				height: 76rpx;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;
				margin-bottom: 20rpx;
				color: #ff8812;
				font-size: 26rpx;
				padding-left: 20rpx;
				image{
					width: 42rpx;
					height: 42rpx;
					margin-right: 16rpx;
				}
			}
			.form_box{
				width: 100%;
				// height: 756rpx;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;
				padding: 0 20rpx 0;
				margin-bottom: 30rpx;
				.form_title{
					 color: #212121;
					 font-size: 32rpx;
					 font-weight: bold;
				}
				.form_view{
					padding: 40rpx 0;
					border-bottom: 2rpx solid #F7F7F7;
					position: relative;
					image{
						width: 16rpx;
						height: 26rpx;
						position: absolute;
						right: 0;
					}
					text{
						color: #212121;
						font-size: 30rpx;
						font-weight: 500;
						width: 30%;
						margin-right: 60rpx;
					}
					input,.picker_,.gender_view{
						width: 58%;
						font-size: 30rpx;
					}
					.gender_view{
						view{width: 50%;}
						image{
							position: relative !important;
							width: 30rpx !important;
							height: 30rpx !important;
							margin-right: 10rpx;
						}
					}
					.vs_code{
						width: 152rpx;
						height: 52rpx;
						border-radius: 8rpx;
						opacity: 1;
						background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
						justify-content: center;
						color: #ffffff;
						font-size: 24rpx;
						position: absolute;
						right: 0;
					}
					.uni-input{
						width: 100%;
						text{
							width: 100% !important;
						}
					}
				}
			}
			
			.totail_txt{
				 color: #e61c2c;
				 font-size: 22rpx;
				 margin-bottom: 30rpx;
			}
			.login_btn{
				width: 100%;
				height: 90rpx;
				border-radius: 188rpx;
				opacity: 1;
				background: linear-gradient(90deg, #028ff9 0%, #016ef7 100%);
				margin-bottom: 20rpx;
				color: #ffffff;
				font-size: 30rpx;
				font-weight: bold;
				justify-content: center;
			}
			.agree_btn{
				width: 100%;
				height: 90rpx;
				border-radius: 188rpx;
				opacity: 1;
				border: 2rpx solid #016ef7;
				color: #016FF7;
				font-size: 30rpx;
				font-weight: bold;
				justify-content: center;
			}
			.agree_ment{
				justify-content: space-between;
				margin-bottom: 42rpx;
				.box_left{
					image{
						width: 28rpx;
						height: 28rpx;
						margin-right: 8rpx;
					}
					text{
						color: #999999;
						font-size: 26rpx;
					}
					.are{color: #016FF7 !important;}
				}
				.box_right{
					color: #016ff7;
					font-size: 26rpx;
				}
			}
			
		}
		
	
	
	
	.popup_box{
		width: 100%;
		border-radius: 24rpx 24rpx 0 0;
		opacity: 1;
		background: #ffffff;
		padding: 32rpx 0;
		.popup_cont{
			margin-top: 120rpx;
			// -webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			// overflow-y: scroll;
			// max-height: 50vh;
			
			
		}
		.box_title{
			padding: 0 30rpx;
			justify-content: space-between;
			color: #212121;
			font-size: 28rpx;
			color: #212121;
			text:nth-child(2){
				font-size: 30rpx !important;
				font-weight: bold;
			}
			text:nth-child(3){
				color: #016FF7 !important;
			}
		}
		
		
	}
	
	
	}

</style>
