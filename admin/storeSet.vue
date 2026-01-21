<template>
  <view>
    <view class="">
      <view class="header" :style="headerStyle">
        <image
          class="bg"
          :src="getImagePath('applyHeader.png')"
          mode="widthFix"
        />
        <view class="nav" style="padding-top: 100rpx">
          <view class="nav-left" @tap="goBack">
            <uni-icons
              type="left"
              size="20"
              color="#212121"
            ></uni-icons>
          </view>
          <view class="nav-title">店铺信息</view>
        </view>
      </view>
      <form v-if="isShow">
        <view class="content" style="margin-top: -180rpx">
          <view class="apply_box">
            <view class="apply_item" style="border-bottom: 0">
              <view
                >品牌logo或者门店图片<text style="color: red"> *</text></view
              >
            </view>
            <view
              class="flex-row"
              style="align-items: center; padding-bottom: 20rpx"
            >
              <view class="logoImg" style="position: relative">
                <image-uploader
                  v-model="info.logo"
                  field-name="pic"
                  title="商家logo"
                  :upload-button-bg="getImagePath('defaultLogo.png')"
                  :required="true"
                  :min-count="1"
                  :max-count="1"
                  :hidden="false"
                  :width="200"
                  :height="132"
                />
              </view>
              <view class="logo_text">
                <text>1.支持png.jpg.gif格式图片</text>
                <text>2.建议图片尺寸为3:2的图片</text>
                <text>2.图片大小为2M以内</text>
              </view>
            </view>

            <view class="apply_item">
              <view class="label">商家名称</view>
              <view class="required-mark"
                ><text style="color: red">*</text></view
              >
              <view class="input-container flex-y-center"
                ><input
                  type="text"
                  name="name"
                  v-model="info.name"
                  placeholder="请输入商家名称"
              /></view>
            </view>

            <view class="apply_item">
              <view class="label">商家描述</view>
              <view class="required-mark"
                ><text style="color: red">*</text></view
              >
              <view class="input-container flex-y-center"
                ><input
                  type="text"
                  name="desc"
                  v-model="info.desc"
                  placeholder="请输入商家描述"
              /></view>
            </view>

            <view class="apply_item">
              <view class="label">店铺坐标</view>
              <view class="required-mark"
                ><text style="color: red">*</text></view
              >
              <view
                class="input-container flex-y-center"
                style="position: relative"
              >
                <input
                  type="text"
                  readonly
                  placeholder="请选择坐标"
                  name="zuobiao"
                  :value="latitude ? latitude + ',' + longitude : ''"
                />
              </view>
            </view>
            <view class="apply_item">
              <view class="label">省市区</view>
              <view class="required-mark"
                ><text style="color: red">*</text></view
              >
              <view class="input-container flex-y-center"
                ><input
                  type="text"
                  name="address"
                  v-model="defaultRegion"
                  placeholder="请输入商家详细地址"
              /></view>
            </view>
            <view class="apply_item">
              <view class="label">店铺地址</view>
              <view class="required-mark"
                ><text style="color: red">*</text></view
              >
              <view class="input-container flex-y-center"
                ><input
                  type="text"
                  name="address"
                  v-model="address"
                  placeholder="请输入商家详细地址"
              /></view>
            </view>
            <input
              type="text"
              hidden="true"
              style="position: fixed; left: -200%"
              name="latitude"
              v-model="latitude"
            />
            <input
              type="text"
              hidden="true"
              style="position: fixed; left: -200%"
              name="longitude"
              v-model="longitude"
            />

            <view class="apply_item">
              <view class="label">商家电话</view>
              <view class="required-mark"
                ><text style="color: red">*</text></view
              >
              <view class="input-container flex-y-center"
                ><input
                  type="text"
                  name="linktel"
                  v-model="info.linktel"
                  placeholder="请填写商家电话"
              /></view>
            </view>

            <view class="apply_item">
              <view class="label">
                <text>抽成费率</text>
                <text class="percentage">(%)</text>
              </view>
              <view class="required-mark"
                ><text style="color: red">*</text></view
              >
              <view class="input-container flex-y-center"
                ><input
                  type="text"
                  name="feepercent"
                  v-model="info.feepercent"
                  placeholder="请填写抽成费率"
              /></view>
            </view>
          </view>
        </view>
        <view class="content">
          <view class="apply_box">
            <view class="apply_item" style="border-bottom: 0">
              <view>营业执照<text style="color: red"> *</text></view>
            </view>
            <view class="flex" style="flex-wrap: wrap; padding-bottom: 20rpx">
              <image-uploader
                v-model="formdata.form0"
                field-name="pic"
                title="营业执照"
                :upload-button-bg="getImagePath('permit.png')"
                :width="296"
                :height="198"
                :required="true"
                :min-count="1"
                :max-count="1"
                :hidden="false"
              />
            </view>
          </view>
        </view>

        <view class="content">
          <view class="apply_box">
            <view class="apply_item" style="border-bottom: 0">
              <view>法人身份证<text style="color: red"> *</text></view>
            </view>
            <view
              class="flex"
              style="
                flex-wrap: wrap;
                padding-bottom: 20rpx;
                justify-content: space-between;
              "
            >
              <view
                style="
                  width: 48%;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                "
              >
                <image-uploader
                  v-model="formdata.form3"
                  field-name="form3"
                  title="身份证人面像"
                  :upload-button-bg="getImagePath('dracontomclon.png')"
                  :width="296"
                  :height="198"
                  :required="true"
                  :min-count="1"
                  :max-count="1"
                  :hidden="false"
                />
                <text style="margin-top: 10rpx">身份证人面像</text>
              </view>
              <view
                style="
                  width: 48%;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                "
              >
                <image-uploader
                  v-model="formdata.form4"
                  field-name="form4"
                  title="身份证国徽面"
                  :upload-button-bg="getImagePath('national.png')"
                  :width="296"
                  :height="198"
                  :required="true"
                  :min-count="1"
                  :max-count="1"
                  :hidden="false"
                />
                <text style="margin-top: 10rpx">身份证国徽面</text>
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
            <view class="flex" style="flex-wrap: wrap">
              <view
                class="MarginRight"
                style="margin-bottom: 15rpx; width: 30%; margin-right: 5%"
              >
                <image-uploader
                  v-model="formdata.form1"
                  field-name="form1"
                  :upload-button-bg="getImagePath('defaultImg.png')"
                  title="食品经营许可证、特殊行业经营许可证等证件"
                  :width="200"
                  :height="200"
                  :required="true"
                  :min-count="1"
                  :max-count="1"
                  :hidden="false"
                />
                <view
                  style="margin-bottom: 10rpx; height: 120rpx; overflow: hidden"
                  >食品经营许可证、特殊行业经营许可证等证件</view
                >
              </view>
              <view
                class="MarginRight"
                style="margin-bottom: 15rpx; width: 30%; margin-right: 5%"
              >
                <image-uploader
                  v-model="formdata.form2"
                  field-name="form2"
                  title="对公或银行卡"
                  :upload-button-bg="getImagePath('defaultImg.png')"
                  :width="200"
                  :height="200"
                  :required="true"
                  :min-count="1"
                  :max-count="1"
                  :hidden="false"
                />
                <view
                  style="margin-bottom: 10rpx; height: 120rpx; overflow: hidden"
                  >对公或银行卡</view
                >
              </view>
            </view>
          </view>
        </view>

        <view class="content">
          <view class="apply_item" style="border-bottom: 0">
            <view>商家照片(3-5)<text style="color: red"> *</text></view>
          </view>
          <view class="flex" style="flex-wrap: wrap; padding-bottom: 20rpx">
            <image-uploader
              v-model="info.pics"
              field-name="pic"
              title="商家照片"
              :required="true"
              :upload-button-bg="getImagePath('defaultImg.png')"
              :width="200"
              :height="200"
              :min-count="3"
              :max-count="5"
              :hidden="false"
            />
          </view>
        </view>
      </form>
    </view>
  </view>
</template>

<script>
import { getBusinessDetailApi } from "./api/index.js";
import ImageUploader from "@/components/uploadImage/index.vue";
import { getImagePath } from "@/utils/imageHelper.js";

export default {
  components: {
    ImageUploader,
  },
  data() {
    return {
      info: {
        name: "",
        desc: "",
        tel: "",
        feepercent: "",
        latitude: "",
        longitude: "",
        address: "",
        logo: [],
        pics: [],
      },
      formdata: {},
      latitude: "",
      longitude: "",
      address: "",
      isShow: false,
      defaultRegion: [],
    };
  },
  created() {
    this.getInfo();
  },
  methods: {
    getImagePath,
    async getInfo() {
      const userId = uni.getStorageSync("user_info").id;
      const res = await getBusinessDetailApi({ id: userId });
      if (res.code === 200 && res.data) {
        this.isShow = true;
        this.info = res.data.info;

        // 处理坐标数据
        this.latitude = res.data.info.latitude || "";
        this.longitude = res.data.info.longitude || "";
        // 处理logo图片回显
        if (res.data.info.logo) {
          this.info.logo = Array.isArray(res.data.info.logo)
            ? res.data.info.logo
            : [res.data.info.logo];
        } else {
          this.info.logo = [];
        }

        // 处理商家照片回显
        if (res.data.info.pics) {
          if (typeof res.data.info.pics === "string") {
            try {
              this.info.pics = JSON.parse(res.data.info.pics);
            } catch (e) {
              this.info.pics = res.data.info.pics
                .split(",")
                .filter((item) => item.trim() !== "");
            }
          } else if (Array.isArray(res.data.info.pics)) {
            this.info.pics = res.data.info.pics;
          } else {
            this.info.pics = [];
          }
        } else {
          this.info.pics = [];
        }

        // 处理省市区数据
        this.defaultRegion = [
          res.data.info.province,
          res.data.info.city,
          res.data.info.district,
        ];

        // 处理店铺地址
        this.address = res.data.info.address || "";

        // 处理商家电话
        this.info.linktel = res.data.info.linktel || "";

        // 处理抽成费率
        this.info.feepercent = res.data.info.feepercent
          ? parseFloat(res.data.info.feepercent).toFixed(2)
          : "";

        // 处理营业执照和其他证明材料
        this.formdata = {
          form0: res.data.formdata.form0 ? [res.data.formdata.form0] : [],
          form1: res.data.formdata.form1 ? [res.data.formdata.form1] : [],
          form2: res.data.formdata.form2 ? [res.data.formdata.form2] : [],
          form3: res.data.formdata.form3 ? [res.data.formdata.form3] : [],
          form4: res.data.formdata.form4 ? [res.data.formdata.form4] : [],
        };
      }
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
  background: rgba(0, 0, 0, 0.5);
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

.layui-imgbox-img > image {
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

.dp-form-item .layui-form-switch {
}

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

.dp-form-imgbox-img > .image {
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