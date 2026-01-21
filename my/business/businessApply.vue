<template>
	<view>
		<view class="">
			<view class="header" :style="headerStyle">
				<image class="bg" :src="getImagePath('applyHeader.png')" mode="widthFix" />
				<view class="nav" style="padding-top: 100rpx">
					<view class="nav-left" @tap="goBack">
						<uni-icons type="left" size="20" color="#212121"></uni-icons>
					</view>
					<view class="nav-title">商家入驻</view>
				</view>
			</view>
			<form v-if="isShow">
				<view class="content" style="margin-top: -180rpx;">

					<view class="apply_box">
						<view class="apply_item" style="border-bottom: 0">
							<view>品牌logo或者门店图片<text style="color: red"> *</text></view>
						</view>
						<view class="flex-row" style="align-items: center; padding-bottom: 20rpx;">
							<view class="logoImg" style="position: relative;">
								<image-uploader v-model="allInfo.info.logo" field-name="pic" title="商家logo"
									:upload-button-bg="getImagePath('defaultLogo.png')" :required="true" :min-count="1"
									:max-count="1" :hidden="true" :width="200" :height="132"  />
      <view class="changeImg" @tap="chooseImage">点击更换</view>
							</view>
							<view class="logo_text">
								<text>1.支持png.jpg.gif格式图片</text>
								<text>2.建议图片尺寸为3:2的图片</text>
								<text>2.图片大小为2M以内</text>
							</view>

						</view>

						<view class="apply_item">
							<view class="label">商家名称</view>
							<view class="required-mark"><text style="color: red">*</text></view>
							<view class="input-container flex-y-center"><input type="text" name="name"
									v-model="allInfo.info.name" placeholder="请输入商家名称" /></view>
						</view>

						<view class="apply_item">
							<view class="label">商家描述</view>
							<view class="required-mark"><text style="color: red">*</text></view>
							<view class="input-container flex-y-center"><input type="text" name="desc"
									v-model="allInfo.info.desc" placeholder="请输入商家描述" /></view>
						</view>

						<view class="apply_item">
							<view class="label">店铺坐标</view>
							<view class="required-mark"><text style="color: red">*</text></view>
							<view class="input-container flex-y-center" style="position: relative;">
								<input type="text" readonly placeholder="请选择坐标" name="zuobiao"
									:value="latitude ? latitude + ',' + longitude : ''" @tap="locationSelect" />
									<image class="location" :src="getImagePath('location.png')" mode="widthFix" />
							</view>
						</view>
						<view class="apply_item">
							<view class="label">省市区</view>
							<view class="required-mark"><text style="color: red">*</text></view>
							<uni-data-picker class="input-container center-picker" :localdata="citylist" :border="false"
								placeholder="请选择省市区" @change="cityChange" :value="defaultRegion">
							</uni-data-picker>
						</view>
						<view class="apply_item">
							<view class="label">店铺地址</view>
							<view class="required-mark"><text style="color: red">*</text></view>
							<view class="input-container flex-y-center"><input type="text" name="address" v-model="address"
									placeholder="请输入商家详细地址" /></view>
						</view>
						<input type="text" hidden="true" style="position: fixed; left: -200%" name="latitude"
							v-model="latitude" />
						<input type="text" hidden="true" style="position: fixed; left: -200%" name="longitude"
							v-model="longitude" />

						<view class="apply_item">
							<view class="label">商家电话</view>
							<view class="required-mark"><text style="color: red">*</text></view>
							<view class="input-container flex-y-center"><input type="text" name="linktel"
									v-model="allInfo.info.linktel" placeholder="请填写商家电话" /></view>
						</view>

						<view class="apply_item">
							<view class="label">
								<text>抽成费率</text>
								<text class="percentage">(%)</text>
							</view>
							<view class="required-mark"><text style="color: red">*</text></view>
							<view class="input-container flex-y-center"><input type="text" name="feepercent"
									v-model="allInfo.info.feepercent" placeholder="请填写抽成费率" /></view>
						</view>
					</view>
				</view>
				<view class="content">
					<view class="apply_box">
						<view class="apply_item" style="border-bottom: 0">
							<view>营业执照<text style="color: red"> *</text></view>
						</view>
						<view class="flex" style="flex-wrap: wrap; padding-bottom: 20rpx">
							<image-uploader v-model="allInfo.formdata.form0" field-name="pic" title="营业执照"
								:upload-button-bg="getImagePath('permit.png')" :width="296" :height="198"
								:required="true" :min-count="1" :max-count="1" :hidden="true" />
						</view>
					</view>
				</view>

				<view class="content">
					<view class="apply_box">
						<view class="apply_item" style="border-bottom: 0">
							<view>法人身份证<text style="color: red"> *</text></view>
						</view>
						<view class="flex"
							style="flex-wrap: wrap; padding-bottom: 20rpx; justify-content: space-between;">

							<view style="width: 48%; display: flex; flex-direction: column; align-items: center;">
								<image-uploader v-model="allInfo.formdata.form3" field-name="form3" title="身份证人面像"
									:upload-button-bg="getImagePath('dracontomclon.png')" :width="296" :height="198"
									:required="true" :min-count="1" :max-count="1" :hidden="true" />
								<text style="margin-top: 10rpx;">身份证人面像</text>
							</view>
							<view style="width: 48%; display: flex; flex-direction: column; align-items: center;">
								<image-uploader v-model="allInfo.formdata.form4" field-name="form4" title="身份证国徽面"
									:upload-button-bg="getImagePath('national.png')" :width="296" :height="198"
									:required="true" :min-count="1" :max-count="1" :hidden="true" />
								<text style="margin-top: 10rpx;">身份证国徽面</text>
							</view>
						</view>
						<view class="tips">
							<view>1.身份证照片不得有遮挡，保证字迹清晰</view>
							<view>2.请在纯色背景下拍摄，保证身份证边缘清晰</view>
							<view>3.请从证件的正上方拍摄，防止画面变形</view>
						</view>
					</view>
				</view>

				<view class="content">
					<view class="apply_box">
						<view class="apply_item" style="border-bottom: 0">
							<view>证明材料<text style="color: red">*</text></view>
						</view>
						<view class="flex" style="flex-wrap: wrap;">
							<view class="MarginRight" style="margin-bottom: 15rpx; width: 30%; margin-right: 5%">
								<image-uploader v-model="allInfo.formdata.form1" field-name="form1"
									:upload-button-bg="getImagePath('defaultImg.png')" title="食品经营许可证、特殊行业经营许可证等证件"
									:width="200" :height="200" :required="true" :min-count="1" :max-count="1"
									:hidden="true" />
								<view style="
                      margin-bottom: 10rpx;
                      height: 120rpx;
                      overflow: hidden;
                    ">食品经营许可证、特殊行业经营许可证等证件</view>
							</view>
							<view class="MarginRight" style="margin-bottom: 15rpx; width: 30%; margin-right: 5%">
								<image-uploader v-model="allInfo.formdata.form2" field-name="form2" title="对公或银行卡"
									:upload-button-bg="getImagePath('defaultImg.png')" :width="200" :height="200"
									:required="true" :min-count="1" :max-count="1" :hidden="true" />
								<view style="
                      margin-bottom: 10rpx;
                      height: 120rpx;
                      overflow: hidden;
                    ">对公或银行卡</view>
							</view>
						</view>
					</view>
				</view>

				<view class="content">
					<view class="apply_item" style="border-bottom: 0">
						<view>商家照片(3-5)<text style="color: red"> *</text></view>
					</view>
					<view class="flex" style="flex-wrap: wrap; padding-bottom: 20rpx">
						<image-uploader v-model="allInfo.info.pics" field-name="pic" title="商家照片" :required="true"
							:upload-button-bg="getImagePath('defaultImg.png')" :width="200" :height="200" :min-count="3"
							:max-count="5" :hidden="true" />
					</view>
				</view>

				<block>
					<view class="flex-y-center" style="margin-left: 20rpx; color: #999"
						v-if="!info.id || info.status == 2">
						<checkbox-group @change="isagreeChange">
							<label class="flex-y-center">
								<checkbox value="1" :checked="isagree"></checkbox>阅读并同意
							</label>
						</checkbox-group>
						<text style="color: #666" @tap="showxieyiFun">《商户入驻协议》</text>
					</view>
				</block>

				<view style="padding: 30rpx 0">
					<button form-type="submit" class="set-btn" style="
                background: linear-gradient( 90deg, #e61c2c 0%, rgba(230, 28, 44, 0.8) 100% ); " @tap="submit">
						提交申请
					</button>
				</view>
			</form>
		</view>

		<!-- 协议弹窗 -->
		<view class="protocol-popup" v-if="showProtocol">
			<view class="protocol-mask"></view>
			<view class="protocol-content">
				<scroll-view class="protocol-body" scroll-y="true">
					<rich-text :nodes="protocolContent"></rich-text>
				</scroll-view>
				<view class="protocol-footer">
					<button class="confirm-btn" @tap="confirmProtocol">
						同意并继续
					</button>
				</view>
			</view>
		</view>
	</view>
	</view>
</template>

<script>
	import {
		getImagePath
	} from "@/utils/imageHelper.js";
	import {
		getBusinessApplyApi,
		getBusinessTypeApi,
		getBusinessProtocolApi,
		getBusinessApplyStatusApi,
		getBusinessDetailApi,
	} from "../api/business.js";
	import ImageUploader from "@/components/uploadImage/index.vue";
	import {
		cityList
	} from "../utils/index.js";
	export default {
		components: {
			ImageUploader,
		},
		data() {
			return {
				isShow: false,
				isSubmitting: false, // 防止快速点击提交
				allInfo: {
					info: {
						linkman: "",
						linktel: "",
						name: "",
						desc: "",
						tel: "",
						kfurl: "",
						feepercent: "",
						content: "",
						latitude: "",
						longitude: "",
						address: "",
						logo: "",
						province: "",
						city: "",
						district: "",
						province_code: "",
						city_code: "",
						district_code: "",
						zhengming: "",
						merchant_category_id: "",
					},
					formdata: {
						form0: "",
						form1: "",
						form2: "",
						form3: "",
						form4: "",
						form5: "",
						form6: "",
					},
				}, // 商户信息
				latitude: "", // 添加这些属性
				longitude: "", // 添加这些属性
				address: "", // 如果需要的话
				defaultRegion: [], // 省市区回显
				protocolContent: "", // 协议内容
				showProtocol: false, // 是否显示协议弹窗
				isagree: false, // 协议同意状态
				citylist: [],
				cindex: 0,
				cateArr: ["请选择经营类目"],
				cateArrData: [],
				photoList: [{
						label: "营业执照",
						form0: "",
					},
					{
						label: "食品经营许可证、特殊行业经营许可证等证件",
						form1: "",
					},
					{
						label: "对公或银行卡",
						form2: "",
					},
					{
						label: "身份证人面像",
						form3: "",
					},
					{
						label: "身份证国徽面",
						form4: "",
					},
				],
			};
		},

		onLoad: function(opt) {
			const app = getApp();
			this.pre_url = app.globalData.pre_url;
			this.opt = app.getopts ? app.getopts(opt) : opt;
		},
		onPullDownRefresh: function() {},
		created() {
			this.getBusinessApplyStatus();
			this.getSystem();
			this.fetchCategoryData();
			this.fetchInitData();
		},
		methods: {
			getImagePath,
			getBusinessApplyStatus() {
				getBusinessApplyStatusApi()
					.then((res) => {
						if (res.code === 200 && res.data) {
							if (res.data.status == 2 || res.data.status == -2) {
								// 2驳回  -2未申请
								if (res.data.status == 2) {
									uni.showModal({
										title: "提示",
										content: "您的申请" + res.data.status_des + "，请重新填写申请信息",
										confirm: true,
										success: () => {
											if (res.status) {
												console.log("重新填写申请信息");
												this.getInfo();
												this.isShow = true;
											} else if (res.cancel) {
												uni.navigateBack();
											}
										},
									});
								} else {
									this.isShow = true;
								}
							} else {
								uni.showModal({
									title: "提示",
									content: "您的申请" + res.data?.status_des,
									showCancel: false,
									success: function() {
										// 确认后退出页面
										uni.navigateBack();
									},
								});
							}
						}
					})
					.catch((err) => {
						console.error("获取商户入驻状态失败:", err);
						uni.showToast({
							title: "获取状态失败",
							icon: "none",
						});
						// 出错时也退出页面
						setTimeout(() => {
							uni.navigateBack();
						}, 1000);
					});
			},
			// 表单验证方法
			validateForm() {
				// 核心必填字段验证
				if (!this.allInfo.info.name) {
					uni.showToast({
						title: "请输入商家名称",
						icon: "none",
					});
					return false;
				}

				// if (!this.allInfo.info.merchant_category_id) {
				// 	uni.showToast({
				// 		title: "请选择主营类目",
				// 		icon: "none",
				// 	});
				// 	return false;
				// }

				if (!this.latitude || !this.longitude) {
					uni.showToast({
						title: "请选择店铺坐标",
						icon: "none",
					});
					return false;
				}

				if (!this.address) {
					uni.showToast({
						title: "请输入商家详细地址",
						icon: "none",
					});
					return false;
				}

				if (!this.allInfo.info.logo) {
					uni.showToast({
						title: "请上传商家logo",
						icon: "none",
					});
					return false;
				}

				if (!this.allInfo.info.pics || this.allInfo.info.pics.length < 3) {
					uni.showToast({
						title: "请至少上传3张商家照片",
						icon: "none",
					});
					return false;
				}

				// 验证证明材料（仅保留营业执照和身份证验证）
				if (!this.allInfo.formdata.form0) {
					uni.showToast({
						title: "请上传营业执照",
						icon: "none",
					});
					return false;
				}

				if (!this.allInfo.formdata.form3 || !this.allInfo.formdata.form4) {
					uni.showToast({
						title: "请上传身份证正反面",
						icon: "none",
					});
					return false;
				}

				// 抽成费率验证
				if (!this.allInfo.info.feepercent) {
					uni.showToast({
						title: "请填写抽成费率",
						icon: "none",
					});
					return false;
				}

				if (!this.validateFeePercent(this.allInfo.info.feepercent)) {
					uni.showToast({
						title: "抽成费率应为0-100之间的数字",
						icon: "none",
					});
					return false;
				}

				// 如果是重新提交或者新申请，需要同意协议
				if ((!this.info || !this.info.id || this.info.status == 2) && !this.isagree) {
					uni.showToast({
						title: "请阅读并同意商户入驻协议",
						icon: "none",
					});
					return false;
				}

				return true;
			},
			// 身份证号码验证
			validateIdCard(idCard) {
				if (!idCard) return false;
				// 18位身份证号码验证正则
				const idCardRegex =
					/^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
				return idCardRegex.test(idCard);
			},

			// 手机号验证
			validatePhone(phone) {
				if (!phone) return false;
				const phoneRegex = /^1[3-9]\d{9}$/;
				return phoneRegex.test(phone);
			},

			// 电话号码验证（支持固定电话和手机号）
			validateTel(tel) {
				if (!tel) return false;

				// 手机号验证（11位数字，以1开头，第二位为3-9）
				const mobileRegex = /^1[3-9]\d{9}$/;

				// 固定电话验证（区号-号码-分机号格式）
				const phoneRegex = /^(\d{3,4}-?)?\d{7,8}(-\d{1,6})?$/;

				return mobileRegex.test(tel) || phoneRegex.test(tel);
			},

			// URL验证
			validateUrl(url) {
				if (!url) return false;
				const urlRegex =
					/^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
				return urlRegex.test(url);
			},

			// 抽成费率验证
			validateFeePercent(fee) {
				if (!fee) return true; // 可选字段
				const feeRegex = /^(100(\.0{1,2})?|[1-9]?\d(\.\d{1,2})?)$/;
				return feeRegex.test(fee) && parseFloat(fee) <= 100;
			},

			// 入驻信息
			async getInfo() {
				const userId = uni.getStorageSync("user_info").id;
				const res = await getBusinessDetailApi({
					id: userId,
				});
				if (res.code === 200 && res.data) {
					const info = res.data.info;

					// 逐个字段赋值，避免覆盖原有结构
					this.allInfo.info.linkman = info.linkman || "";
					this.allInfo.info.linktel = info.linktel || "";
					this.allInfo.info.name = info.name || "";
					this.allInfo.info.desc = info.desc || "";
					this.allInfo.info.tel = info.tel || "";
					this.allInfo.info.kfurl = info.kfurl || "";
					this.allInfo.info.feepercent =
						info.feepercent !== undefined ? String(info.feepercent) : "";
					this.allInfo.info.content = info.content || "";
					this.allInfo.info.latitude = info.latitude || "";
					this.allInfo.info.longitude = info.longitude || "";
					this.allInfo.info.address = info.address || "";
					this.allInfo.info.zhengming = info.zhengming || "";
					this.allInfo.info.merchant_category_id =
						info.merchant_category_id || "";
					this.allInfo.info.province = info.province || "";
					this.allInfo.info.city = info.city || "";
					this.allInfo.info.district = info.district || "";
					this.allInfo.info.province_code = info.province_code || "";
					this.allInfo.info.city_code = info.city_code || "";
					this.allInfo.info.district_code = info.district_code || "";

					// 同步更新单独的响应式数据
					this.latitude = info.latitude || "";
					this.longitude = info.longitude || "";
					this.address = info.address || "";

					if (info.province_code && info.city_code && info.district_code) {
						this.defaultRegion = [
							info.province_code,
							info.city_code,
							info.district_code,
						];
					} else if (info.province && info.city && info.district) {
						this.defaultRegion = [info.province, info.city, info.district];
					}

					// 处理logo图片回显
					if (info.logo) {
						this.allInfo.info.logo = Array.isArray(info.logo) ?
							info.logo : [info.logo];
					} else {
						this.allInfo.info.logo = [];
					}

					// 处理商家照片回显
					if (info.pics) {
						if (typeof info.pics === "string") {
							try {
								this.allInfo.info.pics = JSON.parse(info.pics);
							} catch (e) {
								this.allInfo.info.pics = info.pics
									.split(",")
									.filter((item) => item.trim() !== "");
							}
						} else if (Array.isArray(info.pics)) {
							this.allInfo.info.pics = info.pics;
						} else {
							this.allInfo.info.pics = [];
						}
					} else {
						this.allInfo.info.pics = [];
					}

					// 处理证明材料回显
					if (info.formdata) {
						Object.keys(this.allInfo.formdata).forEach((key) => {
							if (info.formdata[key]) {
								// 根据数据类型处理图片回显
								if (
									typeof info.formdata[key] === "string" &&
									(info.formdata[key].includes(",") ||
										info.formdata[key].includes("["))
								) {
									// 可能是多个图片或JSON格式
									try {
										this.allInfo.formdata[key] = JSON.parse(info.formdata[key]);
									} catch (e) {
										// 如果是逗号分隔的字符串
										if (info.formdata[key].includes(",")) {
											this.allInfo.formdata[key] = info.formdata[key]
												.split(",")
												.filter((item) => item.trim() !== "");
										} else {
											this.allInfo.formdata[key] = [info.formdata[key]];
										}
									}
								} else if (typeof info.formdata[key] === "string") {
									// 单个图片URL
									this.allInfo.formdata[key] = [info.formdata[key]];
								} else if (Array.isArray(info.formdata[key])) {
									this.allInfo.formdata[key] = info.formdata[key];
								} else {
									this.allInfo.formdata[key] = [];
								}
							} else {
								this.allInfo.formdata[key] = [];
							}
						});
					}

					// 设置主营类目索引
					if (info.merchant_category_id && this.cateArrData.length > 0) {
						const index = this.cateArrData.findIndex(
							(item) => item.id == info.merchant_category_id
						);
						if (index >= 0) {
							this.cindex = index + 1; // 加1是因为第一项是"请选择经营类目"
						}
					}
				}
			},

			locationSelect: function() {
				var that = this;
				try {
					uni.chooseLocation({
						success: function(res) {
							that.allInfo.info.address = res.name;
							that.allInfo.info.latitude = res.latitude;
							that.allInfo.info.longitude = res.longitude;
							that.address = res.name;
							that.latitude = res.latitude;
							that.longitude = res.longitude;
						},
						fail: function(err) {
							console.error("Failed to choose location:", err);
						},
					});
				} catch (error) {
					console.error("Exception in locationSelect:", error);
				}
			},
			onUploadLogoSuccess(urls) {
				this.logoUrls = [...this.logoUrls, ...urls];
				console.log("当前所有logo URLs:", this.logoUrls);
			},

			// 上传失败回调
			onUploadFailed(error) {
				console.error("上传失败:", error);
				uni.showToast({
					title: "图片上传失败",
					icon: "none",
				});
			},

			async fetchInitData() {
				try {
					// 直接调用导入的 citylist 函数，而不是使用 Promise.allSettled
					const cityData = await cityList();
					if (cityData) {
						this.citylist = cityData;
					}
				} catch (err) {
					console.error("初始化数据加载异常:", err);
				}
			},
			// 选择省市区
			async cityChange(e) {
				const area = e.detail.value || [];
				// 检查是否选择了完整的省市区三级
				if (area.length < 3) return;
				this.allInfo.info.province_code = area[0]?.value || "";
				this.allInfo.info.province = area[0]?.text || "";
				this.allInfo.info.city_code = area[1]?.value || "";
				this.allInfo.info.city = area[1]?.text || "";
				this.allInfo.info.district_code = area[2]?.value || "";
				this.allInfo.info.district = area[2]?.text || "";
				this.defaultRegion = [area[0]?.value, area[1]?.value, area[2]?.value];
			},
			// 添加主营类目
			cateChange(e) {
				this.cindex = e.detail.value;
				if (this.cindex === 0) {
					this.allInfo.info.merchant_category_id = "";
					return;
				}
				const actualIndex = this.cindex - 1;
				if (this.cateArrData && this.cateArrData[actualIndex]) {
					this.allInfo.info.merchant_category_id =
						this.cateArrData[actualIndex].id;
				}
			},

			// 获取主营类目数据
			async fetchCategoryData() {
				try {
					const res = await getBusinessTypeApi();
					if (res.code === 200 && res.data) {
						this.cateArrData = res.data.list;
						this.cateArr = [
							"请选择经营类目",
							...res.data.list.map((item) => item.name),
						];
					}
				} catch (err) {
					console.error("获取主营类目数据失败:", err);
				}
			},
			// 获取协议
			getSystem() {
				getBusinessProtocolApi()
					.then((res) => {
						if (res.code === 200 && res.data) {
							this.protocolContent = res.data.content || "";
						}
					})
					.catch((err) => {
						console.error("获取协议内容失败:", err);
					});
			},
			// 协议弹窗
			showxieyiFun() {
				if (!this.protocolContent) {
					uni.showToast({
						title: "协议内容加载中...",
						icon: "none",
					});
					return;
				}
				this.showProtocol = true;
			},
			// 确认并同意协议
			confirmProtocol() {
				this.isagree = true;
				this.showProtocol = false;
			},

			// 协议勾选状态改变
			isagreeChange(e) {
				this.isagree = e.detail.value.includes("1");
			},
			submit() {
				if (this.isSubmitting) {
					uni.showToast({
						title: "正在提交中，请勿重复点击",
						icon: "none",
					});
					return;
				}
				if (!this.validateForm()) {
					return;
				}
				this.isSubmitting = true;
				const params = {
					info: {
						logo: String(this.allInfo.info.logo || ""),
						pics: String(this.allInfo.info.pics || ""),
						linkman: this.allInfo.info.linkman,
						linktel: this.allInfo.info.linktel,
						name: this.allInfo.info.name,
						desc: this.allInfo.info.desc,
						tel: this.allInfo.info.tel,
						kfurl: this.allInfo.info.kfurl,
						feepercent: this.allInfo.info.feepercent,
						content: this.allInfo.info.content,
						latitude: this.allInfo.info.latitude,
						longitude: this.allInfo.info.longitude,
						address: this.allInfo.info.address,
						province: this.allInfo.info.province,
						city: this.allInfo.info.city,
						district: this.allInfo.info.district,
						province_code: this.allInfo.info.province_code,
						city_code: this.allInfo.info.city_code,
						district_code: this.allInfo.info.district_code,
						zhengming: this.allInfo.info.zhengming,
						merchant_category_id: this.allInfo.info.merchant_category_id,
					},
					formdata: {
						form0: String(this.allInfo.formdata.form0 || ""),
						form1: String(this.allInfo.formdata.form1 || ""),
						form2: String(this.allInfo.formdata.form2 || ""),
						form3: String(this.allInfo.formdata.form3 || ""),
						form4: String(this.allInfo.formdata.form4 || ""),
						form5: String(this.allInfo.formdata.form5 || ""),
						form6: String(this.allInfo.formdata.form6 || ""),
					},
				};

				getBusinessApplyApi(params)
					.then((res) => {
						if (res.code === 200) {
							uni.showToast({
								title: "已提交申请",
								icon: "success",
								duration: 1000,
							});
							setTimeout(() => {
								uni.navigateBack();
							}, 1000);
						} else {
							uni.showToast({
								title: res.message || "提交失败",
								icon: "error",
								duration: 1000,
							});
							this.isSubmitting = false;
						}
					})
					.catch((err) => {
						uni.showToast({
							title: err.message,
							icon: "error",
							duration: 1000,
						});
						this.isSubmitting = false;
					});
			},
			goBack() {
				uni.navigateBack({
					delta: 1,
				});
			},
		},
	};
</script>


<style>
	.header {
		position: relative;
		overflow: hidden;
		padding: 0 24rpx;
		height: 560rpx;
	}

	.bg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
	}

	.nav {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		z-index: 1;
	}

	.nav-left {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
	}

	.icon-back {
		color: #212121;
		font-size: 48rpx;
		line-height: 60rpx;
	}

	.nav-title {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		max-width: 60%;
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		color: #212121;
		font-size: 36rpx;
	}

	.nav-right {
		min-width: 1px;
	}

	.hero {
		padding: 24rpx 0 8rpx;
	}

	.headline {
		color: #fff;
		font-size: 44rpx;
		font-weight: 900;
		text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.15);
	}

	.subline {
		margin-top: 10rpx;
		color: #ffeae9;
		font-size: 24rpx;
	}

.changeImg {
  position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    background: rgba(0,0,0,0.5);
    text-align: center;
    color: #fff;
}

	radio {
		transform: scale(0.6);
	}

	checkbox {
		transform: scale(0.6);
	}

	.tipInfo {
		color: #666;
		padding: 10rpx 30rpx;
		margin-top: 10rpx;
		display: flex;
		flex-direction: column;
		background: #fff;
		padding: 30rpx;
		margin: 0 20rpx;
		border-radius: 16rpx;
	}

	.content {
		background: #fff;
		box-sizing: border-box;
		padding: 0 20rpx 20rpx;
		width: 90%;
		margin: 0 auto;
		position: relative;
		border-radius: 16rpx;
		margin-bottom: 20rpx;
	}

	.tips {
		color: #999999;
		font-size: 24rpx;
		padding: 10rpx 30rpx;
	}

	.apply_title {
		background: #fff;
	}

	.apply_title .qr_goback {
		width: 18rpx;
		height: 32rpx;
		margin-left: 24rpx;
		margin-top: 34rpx;
	}

	.apply_title .qr_title {
		font-size: 36rpx;
		color: #242424;
		font-weight: bold;
		margin: 0 auto;
		line-height: 100rpx;
	}

	.apply_item {
		display: flex;
		align-items: center;
		gap: 10rpx;
		height: 100rpx;
	}

	.label {
		width: 120rpx;
		font-size: 28rpx;
		color: #333;
		display: flex;
		/* 使用 flex 布局 */
		flex-direction: column;
		/* 垂直排列子元素 */
		justify-content: center;
		/* 垂直居中 */
		align-items: center;
		/* 水平居中 */
		text-align: center;
		/* 确保文本内容居中 */
		line-height: normal;
		/* 恢复默认行高 */
	}

	.label::after {
		content: "";
		display: inline-block;
		width: 120rpx;
	}

	.required-mark {
		width: 20rpx;
		font-size: 28rpx;
		color: red;
		flex-shrink: 0;
		text-align: center;
		font-weight: bolder;
	}

	.input-container {
		flex: 1;
		border: 1rpx solid #eeeeee;
		border-radius: 12rpx;
		height: 70rpx;
		box-sizing: border-box;
		padding: 5rpx 10rpx;
	}

	.apply_box .apply_item:last-child {
		border: none;
	}

	.apply_item input {
		width: 100%;
		border: none;
		color: #111;
		font-size: 28rpx;
	}

	.apply_item input::placeholder {
		color: #999999;
		padding: 10rpx 0;
	}

	.apply_item textarea {
		width: 100%;
		min-height: 200rpx;
		padding: 20rpx 0;
		border: none;
	}

	.apply_item .upload_pic {
		margin: 50rpx 0;
		background: #f3f3f3;
		width: 90rpx;
		height: 90rpx;
		text-align: center;
	}

	.apply_item .upload_pic image {
		width: 32rpx;
		height: 32rpx;
	}

	.flex-row {
		display: flex;
		align-items: flex-start;
		/* 文字顶部对齐 */
		gap: 20rpx;
		/* 图片与文字之间的间距 */
	}

	.logoImg {
		border-top-left-radius: 15rpx;
		border-top-right-radius: 15rpx;
	}

	.location {
		position: absolute;
		width: 35rpx;
		height: 35rpx;
		right: 23rpx;
		top: 17rpx;
	}

	.logo_text {
		flex: 1;
		/* 占据剩余空间 */
		display: flex;
		flex-direction: column;
		gap: 10rpx;
		/* 文字行间距 */
		font-size: 24rpx;
		color: #999999;
	}

	.logo_text text {
		font-size: 24rpx;
		color: #666;
	}

	.set-btn {
		width: 90%;
		margin: 0 5%;
		height: 96rpx;
		line-height: 96rpx;
		border-radius: 48rpx;
		color: #ffffff;
		font-weight: bold;
	}

	.layui-imgbox {
		margin-right: 16rpx;
		margin-bottom: 10rpx;
		font-size: 24rpx;
		position: relative;
	}

	.layui-imgbox-img {
		display: block;
		width: 200rpx;
		height: 200rpx;
		padding: 2px;
		border: #d3d3d3 1px solid;
		background-color: #f6f6f6;
		overflow: hidden;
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
		background: #fff;
	}

	.uploadbtn {
		position: relative;
		height: 200rpx;
		width: 200rpx;
	}

	/* 自定义字段显示 */
	/* .dp-form-item{width: 100%;display:flex;align-items: center;border-bottom:1px solid #F0F3F6;padding: 10rpx 0;} */
	/* .dp-form-item:last-child{border:0} */
	.dp-form-item {
		line-height: 100rpx;
		display: flex;
		justify-content: space-between;
		border-bottom: 1px solid #eee;
	}

	.dp-form-item:last-child {
		border: none;
	}

	.dp-form-item input {
		width: 100%;
		border: none;
		color: #111;
		font-size: 28rpx;
		text-align: right;
	}

	.dp-form-item input::placeholder {
		color: #999999;
	}

	/* .dp-form-item .label{line-height: 50rpx;width:156rpx;margin-right: 10px;flex-shrink:0;text-align: right;color: #666666;font-size: 28rpx;} */
	/* .dp-form-item .input{height: 88rpx;line-height: 88rpx;overflow: hidden;flex:1;border-radius:2px;} */
	.dp-form-item .textarea {
		height: 180rpx;
		line-height: 40rpx;
		overflow: hidden;
		flex: 1;
		border: none;
		border-radius: 2px;
		padding: 8rpx;
	}

	.dp-form-item .radio {
		height: 88rpx;
		line-height: 88rpx;
		display: flex;
		align-items: center;
	}

	.dp-form-item .radio2 {
		display: flex;
		align-items: center;
	}

	.dp-form-item .radio .myradio {
		margin-right: 10rpx;
		display: inline-block;
		border: 1px solid #aaa;
		background: #fff;
		height: 32rpx;
		width: 32rpx;
		border-radius: 50%;
	}

	.dp-form-item .checkbox {
		height: 88rpx;
		line-height: 88rpx;
		display: flex;
		align-items: center;
	}

	.dp-form-item .checkbox2 {
		display: flex;
		align-items: center;
		height: 40rpx;
		line-height: 40rpx;
	}

	.dp-form-item .checkbox .mycheckbox {
		margin-right: 10rpx;
		display: inline-block;
		border: 1px solid #aaa;
		background: #fff;
		height: 32rpx;
		width: 32rpx;
		border-radius: 2px;
	}

	.dp-form-item .layui-form-switch {}

	.dp-form-item .picker {
		height: 88rpx;
		line-height: 88rpx;
		flex: 1;
	}

	.dp-form-imgbox {
		margin-right: 16rpx;
		margin-bottom: 10rpx;
		font-size: 24rpx;
		position: relative;
	}

	.dp-form-imgbox-close {
		position: absolute;
		display: block;
		width: 32rpx;
		height: 32rpx;
		right: -20rpx;
		top: -25rpx;
		color: #999;
		font-size: 32rpx;
	}

	.dp-form-imgbox-close .image {
		width: 100%;
		height: 100%;
	}

	.dp-form-imgbox-img {
		display: block;
		width: 200rpx;
		height: 200rpx;
		padding: 2px;
		margin: 2px;
		border: #d3d3d3 1px solid;
		background-color: #f6f6f6;
		overflow: hidden;
	}

	.dp-form-imgbox-img>.image {
		max-width: 100%;
	}

	.dp-form-imgbox-repeat {
		position: absolute;
		display: block;
		width: 32rpx;
		height: 32rpx;
		line-height: 28rpx;
		right: 2px;
		bottom: 2px;
		color: #999;
		font-size: 30rpx;
		background: #fff;
	}

	.dp-form-uploadbtn {
		position: relative;
		height: 200rpx;
		width: 200rpx;
	}

	.area-picker .form-select .select-txt {
		color: #7d7d7d;
		font-size: 28rpx;
	}

	/* 协议弹窗样式 */
	.protocol-popup {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 9999;
	}

	.protocol-mask {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.6);
	}

	.protocol-content {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 90%;
		max-height: 80%;
		background: #fff;
		border-radius: 10rpx;
		overflow: hidden;
	}

	.protocol-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 20rpx 30rpx;
		background: #f8f8f8;
		border-bottom: 1px solid #eee;
	}

	.protocol-title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
	}

	.close-btn {
		font-size: 40rpx;
		color: #999;
		padding: 10rpx;
	}

	.protocol-body {
		padding: 30rpx;
		max-height: 800rpx;
		min-height: 400rpx;
	}

	.protocol-body rich-text {
		font-size: 28rpx;
		line-height: 1.6;
		color: #333;
	}

	.protocol-footer {
		display: flex;
		padding: 55rpx 30rpx 20rpx;
		background: #ffffff;
	}

	.protocol-footer button {
		flex: 1;
		margin: 0 10rpx;
		height: 70rpx;
		line-height: 70rpx;
		border-radius: 10rpx;
		font-size: 28rpx;
	}

	.cancel-btn {
		background: #f0f0f0;
		color: #666;
		border: 1px solid #ddd;
	}

	.confirm-btn {
		background: linear-gradient(90deg, #e61c2c 0%, rgba(230, 28, 44, 0.8) 100%);
		color: #fff;
		border: none;
	}

	.MarginRight:nth-child(3n) {
		margin-right: 0 !important;
	}

	.center-picker ::v-deep .input-value {
		display: block;
	}

	.center-picker ::v-deep .item-text {
		height: 50rpx;
	}
	.input-container.center-picker {
  flex: 1;
  height: 70rpx;
  border: 1rpx solid #eeeeee;
  border-radius: 12rpx; 
  padding: 0 10rpx;
  box-sizing: border-box;
}
.center-picker ::v-deep .input-value {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  font-size: 28rpx;
  color: #333;
  padding-left: 0;
}

.center-picker ::v-deep .item-text {
  font-size: 28rpx;
  color: #333;
}
</style>