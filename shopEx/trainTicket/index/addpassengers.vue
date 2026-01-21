<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img">
			</image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">新增乘客</text>
			</view>
		</view>
		<view class="ticket_info"
			:style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44)+'px);'">
			<view class="same_box pass_form">
				<view class="form_view flex">
					<view class="view_left">乘客类型</view>
					<view class="view_right">
						<view class="pass_type flex">
							<view class="flex" style="position: relative;margin-right: 20rpx;" v-for="(item,index) in passType" :key="index" @click="onChoosetype(index)">
								<text class="flex" :class="index == typeAct?'act_type':''">{{item.name}}</text>
								<image v-if="index == typeAct" :src="imgUrl + '/upload/train_ticket/icon_11.png'" mode=""></image>
							</view>
						</view>
					</view>
				</view>
				<view class="form_view flex">
					<view class="view_left">乘客姓名</view>
					<view class="view_right">
						<input type="text" v-model="formDate.name" placeholder="与乘客证件姓名一致" placeholder-style="color:#999999;" />
					</view>
				</view>
				<view class="form_view flex">
					<view class="view_left">证件类型</view>
					<view class="view_right">
						<view class="picker_view">
							<picker mode="selector" class="picker_" @change="onPickerChange" :value="index" :range="types" range-key="name">
								<view class="uni_input flex">
									<text :style="typeName == ''?'color:#999999 !important;':''">{{typeName == ''?'请选择证件类型':typeName}}</text>
									<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
								</view>
							</picker>
						</view>
					</view>
				</view>
				<view class="form_view flex">
					<view class="view_left">证件号码</view>
					<view class="view_right">
						<input type="text" v-model="formDate.card_no" placeholder="与乘客证件号码一致" placeholder-style="color:#999999;" />
					</view>
				</view>
				<view class="form_view flex" v-if="formDate.card_type == 2 || formDate.card_type == 3 ||  formDate.card_type == 4 || formDate.card_type == 8 ">
					<view class="view_left">有效期至</view>
					<view class="view_right">
						<view class="picker_view">
							<picker mode="date" :value="date" :start="startDate" :end="endDate" @change="bindDateChange">
								<view class="uni_input flex">
									<text :style="date == ''?'color:#999999 !important;':''">{{date == ''?'请选择有效截止日期':date}}</text>
									<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
								</view>
							</picker>
						</view>
					</view>
				</view>
				<view class="form_view flex" v-if="formDate.card_type == 2 || formDate.card_type == 3 ||  formDate.card_type == 4 || formDate.card_type == 8 ">
					<view class="view_left">性别</view>
					<view class="view_right">
						<view class="gender_view flex">
							<view v-for="(item,index) in gender" :key="index" class="flex" @click="onSexchoose(index)">
								<!-- sexAct -->
								<image v-if="index == sexAct" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
								<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""></image>
								<text>{{item.sex}}</text>
							</view>
						</view>
					</view>
				</view>
				<view class="form_view flex" v-if="formDate.card_type == 2 || formDate.card_type == 3 ||  formDate.card_type == 4 || formDate.card_type == 8 ">
					<view class="view_left">出生日期</view>
					<view class="view_right">
						<view class="picker_view">
							<picker mode="date" :value="birthday" :start="startDate" :end="endDate" @change="bindDateChange2">
								<view class="uni_input flex">
									<text :style="birthday == ''?'color:#999999 !important;':''">{{birthday == ''?'请选择出生日期':birthday}}</text>
									<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
								</view>
							</picker>
						</view>
					</view>
				</view>
				<view class="form_view flex" v-if="formDate.card_type == 2 || formDate.card_type == 3 ||  formDate.card_type == 4 || formDate.card_type == 8 ">
					<view class="view_left">国家/地区</view>
					<view class="view_right flex">
						<view class="uni_input flex" style="justify-content: space-between;width: 100%;" @click="onChooseCurty">
							<text class="flex" :style="city_name == ''?'color:#999999 !important;':''">{{city_name == ''?'国家/地区':city_name}}</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode=""></image>
						</view>
					</view>
				</view>
				<view class="form_view flex">
					<view class="view_left">手机号</view>
					<view class="view_right">
						<input type="number" v-model="formDate.mobile" placeholder="请精准填写手机号" placeholder-style="color:#999999;" />
					</view>
				</view>
				<view class="prompt_explan">
					需提供乘客的<text>本人手机号</text>，无手机号的乘客，可填写亲友手机号。
				</view>
			</view>
			<view class="ins_tructions flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_p3.png'" mode=""></image>
				<text class="flex">说明：我们会收集并储存上述信息，用于火车票预订</text>
			</view>
		</view>

		<view class="the_btn flex">
			<view class="flex" @click="onConfirm">
				<text class="flex">确认</text>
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
				headHeigth: '',
				bottomGeight: '',
				seatAct: 0,
				passType:[
					{'id':1,'name':'成人票'},
					{'id':2,'name':'儿童票'},
					{'id':3,'name':'学生票'},
					{'id':4,'name':'残疾军人、伤残人民警察'},
				],
				// ['成人票','儿童票','学生票'],
				typeAct:0,
				types: [
					{'id':1,'name':'身份证'},
					{'id':2,'name':'护照'},
					{'id':3,'name':'港澳居民来往内地通行证'},
					{'id':4,'name':'台湾居民来往内地通行证'},
					{'id':8,'name':'外国人永久居留身份证'},
					{'id':9,'name':'港澳台居民居住证'},
				],
				typeName:'',
				index: 0,
				gender:[{'id':1,'sex':'男'},{'id':2,'sex':'女'}],
				sexAct:0,
				date: '',
				birthday:'',
				formDate:{
					id:'',
					name:'',
					card_type:'',
					card_no:'',
					mobile:'',
					passenger_type:1,
					birthday:'',
					country_code:'',
					card_valid_end_date:'',
					sex:''
				},
				city_name:'',
				userInfo:'',
				userItem:''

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
			uni.createSelectorQuery().select('.the_btn').boundingClientRect(data => {
				this.bottomGeight = data.height
				console.log(data)
			}).exec()

		},
		onLoad(option) {
			console.log('获取上个页面传递的数据======',JSON.parse(option.item));
			if(option){
				// id=0表示新增乘客，id>0表示修改乘客信息
				this.formDate.id = parseInt(option.id)
			}
			if(option.item){
				this.userItem = JSON.parse(option.item)
				this.formDate = JSON.parse(option.item)
				 // = this.formDate.passenger_type
				for(let i = 0;i<this.passType.length;i++){
					if(this.passType[i].id == this.formDate.passenger_type){
						this.typeAct = i
					}
				}
				this.typeName = this.formDate.card_type_name
				this.date =  this.formDate.card_valid_end_date
				this.birthday = this.formDate.birthday
				this.sexAct = this.formDate.sex
				// add_time: null
				// address: null
				// birthday: "1997-11-01"
				// card_no: "6105***********665"
				// card_type: 1
				// card_type_name: "身份证"
				// country: "CN"
				// country_cname: null
				// country_ename: null
				// email: ""
				// id: 70849951
				// identity_verify_status: 1
				// is_user_self: true
				// mobile: "138****3619"
				// mobile_verify_status: 1
				// name: "王静"
				// passenger_type: 1
				// passenger_type_name: "成人票"
				// sex: 2
			}
			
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
			// 添加/修改乘客 /ApiTrainTicket/editFrequentPassenger
			// 有效期截止
			 bindDateChange: function(e) {
				this.date = e.detail.value
				this.formDate.card_valid_end_date = e.detail.value
			},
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
			// 选择乘客类型
			onChoosetype(index){
				this.typeAct = index
				this.formDate.passenger_type = this.passType[index].id
			},
			onAddpress() {
				uni.navigateTo({
					url: '/shopEx/trainTicket/index/addpassengers'
				})
			},
			// 点击确认按钮
			onConfirm(){
				if(this.formDate.card_type == 1 || this.formDate.card_type == 9){
					this.formDate.birthday = ''
					this.formDate.country_code = ''
					this.formDate.card_valid_end_date = ''
					this.formDate.sex = ''
				}
				console.log('获取用户填写数据=======',this.formDate);
				if(this.formDate.card_type == ''){
					uni.showToast({
						title:'请选择乘客类型！',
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
				if(this.formDate.passenger_type == ''){
					uni.showToast({
						title:'请选择证件类型！',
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
				if(this.formDate.card_type == 2 || this.formDate.card_type == 3 || this.formDate.card_type == 4 || this.formDate.card_type == 8){
					if(this.formDate.card_valid_end_date == ''){
						uni.showToast({
							title:'请选择证件有效截止日期！',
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
				// /ApiTrainTicket/editFrequentPassenger
				uni.showLoading({
					title:'请稍后...'
				})
				const that = this
				if(this.formDate.id>0){
					
				}
				app.post('/api/train/editFrequentPassenger',this.formDate, (res)=> {
					if(res.code == 200){
						uni.hideLoading()
						uni.showToast({
							title:'操作成功！',
							icon:'none'
						})
						setTimeout(()=>{
							uni.navigateBack()
						},1000)
						
					}else{
						uni.showToast({
							title:res.message,
							icon:'none'
						})
						return
					}
				}, function(err) {
					console.error('获取配置失败', err)
				})
				// uni.navigateTo({
				// 	url: '/shopEx/trainTicket/order/orderDetails'
				// })
			},
			// 选择国家和地区
			onChooseCurty(){
				uni.navigateTo({
					url: '/shopEx/trainTicket/country'
				})
			},
			onSeat(index) {
				this.seatAct = index
			},
			onBack() {
				uni.navigateBack()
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
	.flex {
		display: flex;
		align-items: center;
	}

	.to_login {
		.info_header {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			color: #fff;

			.header_title {
				position: relative;
				z-index: 1;
				font-size: 36rpx;
				padding: 24rpx 20rpx;

				image {
					width: 40rpx;
					height: 40rpx;
				}

				text {
					margin: auto;
				}
			}

			.top_img {
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				z-index: 0;
			}
		}
		.the_btn{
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
			view{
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
				text:nth-child(1){ font-size: 30rpx;}
				text:nth-child(2){ font-size: 24rpx;}
			}
		}
		.ins_tructions{
			padding: 22rpx 0;
			color: #999999;
			font-size: 24rpx;
			image{
				width: 28rpx;
				height: 28rpx;
				margin-right: 10rpx;
			}
		}
		.same_box{
			position: relative;
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx 20rpx 0;
			margin-bottom: 20rpx;
		}
		.ticket_info{
			padding: 0 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			
			.pass_form{
				padding-bottom: 40rpx;
				.prompt_explan{
					width: 100%;
					padding: 14rpx 20rpx;
					text{
						color: #ff8812 !important;
					}
					color: #999999;
					font-size: 24rpx;
					border-radius: 12rpx;
					opacity: 1;
					background: #f7f7f7;
				}
				.form_view{
					padding: 40rpx 0;
					border-bottom: 2rpx solid #F7F7F7;
					justify-content: space-between;
					.view_left{
						color: #212121;
						font-size: 30rpx;
						font-weight: 500;
						width: 22%;
					}
					.view_right{
						width: 70%;
						image{
							width: 16rpx;
							height: 26rpx;
						}
						.pass_type{
							width: 100%;
							// justify-content: space-between;
							overflow: visible;
							overflow-y: scroll;
							text{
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
							image{
								width: 24rpx;
								height: 24rpx;
								position: absolute;
								right: 0;
								bottom: 0;
							}
							.act_type{
								border-radius: 4rpx;
								opacity: 1;
								background: #edf7ff !important;
								color: #016ff7 !important;
							}
						}
						.picker_view{
							width: 100%;
							.uni_input{
								width: 100%;
								justify-content: space-between;
							}
							text{
								color: #212121;
								font-size: 30rpx;
							}
							image{
								width: 16rpx;
								height: 26rpx;
							}
						}
						.gender_view{
							width: 100%;
							view{width: 30%;}
							image{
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
		

	}
</style>