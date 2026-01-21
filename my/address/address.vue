<template>
  <view class="container">
    <block>
      <!-- #ifdef MP-WEIXIN -->
      <view class="addfromwx" v-if="type == 0" @tap="getweixinaddress">
        <image :src="getImagePath('weixin.png')" class="img" /> 获取微信收货地址
        <view class="flex1"></view>
        <image
          :src="getImagePath('arrowright.png')"
          style="width: 30rpx; height: 30rpx"
        />
      </view>
      <!-- #endif -->
      <form>
        <view class="form">
          <view class="form-item">
            <text class="label">收货人</text>
            <input
              class="input"
              type="text"
              placeholder="请输入收货人"
              placeholder-style="font-size:28rpx;color:#BBBBBB"
              name="receiver_name"
              v-model="receiver_name"
            />
          </view>
          <!-- <view class="form-item" v-if="showCompany">
						<text class="label">公 司</text>
						<input class="input" type="text" placeholder="请输入公司或单位名称"
							placeholder-style="font-size:28rpx;color:#BBBBBB" name="company" v-model="company"></input>
					</view> -->
          <view class="form-item">
            <text class="label">联系方式</text>
            <input
              class="input"
              type="number"
              placeholder="请输入联系方式"
              @input="onTelChange"
              maxlength="11"
              placeholder-style="font-size:28rpx;color:#BBBBBB"
              name="receiver_mobile"
              v-model="receiver_mobile"
            />
          </view>
          <!-- <view class="form-item" v-if="type==1">
						<text class="label flex0">选择位置</text>
						<text class="flex1" style="text-align:right" :style="area ? '' : 'color:#BBBBBB'"
							@tap="locationSelect">{{area ? area : '请选择您的位置'}}</text>
					</view> -->
          <view class="form-item">
            <text class="label flex1">所在地区</text>
            <uni-data-picker
              :localdata="citylist"
              :border="false"
              placeholder="请选择省市区"
              @change="cityChange"
              v-model="defaultRegion"
            >
            </uni-data-picker>
          </view>
          <view class="form-item">
            <text class="label">详细地址</text>
            <input
              class="input"
              type="text"
              :placeholder="'请输入详细地址'"
              placeholder-style="font-size:28rpx;color:#BBBBBB"
              name="detail_address"
              v-model="detail_address"
            />
          </view>
          <view class="item flex-y-center">
            <view class="f2 flex-y-center flex1">
              <textarea
                id="addressxx"
                placeholder="粘贴地址信息，可自动识别并填写，如：张三，188********，广东省 东莞市 xx区 xx街道 xxxx"
                placeholder-style="font-size:24rpx;color:#BBBBBB"
                style="
                  width: 85%;
                  font-size: 24rpx;
                  margin: 20rpx 0;
                  height: 100rpx;
                  padding: 4rpx 10rpx;
                "
                @input="setaddressxx"
              ></textarea>
            </view>
          </view>
        </view>
        <button
          class="savebtn"
          style=" background: linear-gradient(90deg, #e61c2c 0%,rgba(230, 28, 44, 0.8) 100%);" @click="submit">
          保 存
        </button>
      </form>
    </block>
    <loading v-if="loading"></loading>
    <dp-tabbar :opt="opt"></dp-tabbar>
    <popmessage ref="popmessage"></popmessage>
    <wxxieyi></wxxieyi>
  </view>
</template>

<script>
import { getImagePath } from "@/utils/imageHelper.js";
import { cityList } from "../utils/index";
import { createAddressApi, editAddressApi } from "../api/business.js";
export default {
  data() {
    return {
      type: "", // 1 列表地址为空
      addressId: "",
      receiver_name: "",
      receiver_mobile: "",
      province_id: "",
      province_name: "",
      city_id: "",
      city_name: "",
      county_id: "",
      county_name: "",
      detail_address: "",
      detail_address: "",
      citylist: [],
      defaultRegion: [],
      is_default: "0",
      addressText: "",
    };
  },

  onLoad: function (opt) {
    if (opt.id || opt.type) {
      this.addressId = opt.id;
      this.type = parseInt(opt.type);
    }

    if (opt.data) {
      try {
        const addressData = JSON.parse(decodeURIComponent(opt.data));
        this.receiver_name = addressData.receiver_name;
        this.receiver_mobile = addressData.receiver_mobile;
        this.province_id = addressData.province_id;
        this.province_name = addressData.province_name;
        this.city_id = addressData.city_id;
        this.city_name = addressData.city_name;
        this.county_id = addressData.county_id;
        this.county_name = addressData.county_name;
        this.detail_address = addressData.detail_address;
        this.is_default = addressData.is_default;
        this.setPickerDefaultValue(addressData);
      } catch (e) {
        console.error("解析地址数据失败:", e);
      }
    }
    this.fetchInitData();
  },
  onPullDownRefresh: function () {
    this.getdata();
  },
  methods: {
    getImagePath,
    // 验证联系方式格式
    validateMobile(mobile) {
      if (!mobile) return false;

      // 手机号验证（11位数字，以1开头，第二位为3-9）
      const mobileRegex = /^1[3-9]\d{9}$/;

      // 固定电话验证（区号-号码-分机号格式，支持多种格式）
      const phoneRegex = /^(\d{3,4}-?)?\d{7,8}(-\d{1,6})?$/;

      return mobileRegex.test(mobile) || phoneRegex.test(mobile);
    },

    // 表单验证
    validateForm() {
      // 验证收货人
      if (!this.receiver_name.trim()) {
        uni.showToast({
          title: "请输入收货人",
          icon: "none",
        });
        return false;
      }

      // 验证联系方式
      if (!this.receiver_mobile) {
        uni.showToast({
          title: "请输入联系方式",
          icon: "none",
        });
        return false;
      }

      if (!this.validateMobile(this.receiver_mobile)) {
        uni.showToast({
          title: "请输入正确的手机号",
          icon: "none",
        });
        return false;
      }

      // 验证省市区
      if (!this.province_id || !this.city_id || !this.county_id) {
        uni.showToast({
          title: "请选择所在地区",
          icon: "none",
        });
        return false;
      }

      // 验证详细地址
      if (!this.detail_address.trim()) {
        uni.showToast({
          title: "请输入详细地址",
          icon: "none",
        });
        return false;
      }

      return true;
    },
    // 省市区初始化
    async fetchInitData() {
      try {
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

      // 点击清除按钮时，组件会触发 change 且 value 为空数组
      if (!area.length) {
        this.province_id = "";
        this.province_name = "";
        this.city_id = "";
        this.city_name = "";
        this.county_id = "";
        this.county_name = "";
        this.defaultRegion = [];
        return;
      }

      // 检查是否选择了完整的省市区三级
      if (area.length < 2) return;
      this.province_id = area[0]?.value || "";
      this.province_name = area[0]?.text || "";
      this.city_id = area[1]?.value || "";
      this.city_name = area[1]?.text || "";
      this.county_id = area[2]?.value || "";
      this.county_name = area[2]?.text || "";

      // 同步回显值，保持受控
      this.defaultRegion = [this.province_id, this.city_id, this.county_id].filter(Boolean);
    },
    setPickerDefaultValue(addressData) {
      this.defaultRegion = [
        addressData.province_id,
        addressData.city_id,
        addressData.county_id,
      ];
    },
    getweixinaddress: function () {
      var that = this;
      // #ifdef MP-WEIXIN
      wx.chooseAddress({
        success(res) {
          // 填充基础信息
          that.receiver_name = res.userName;
          that.receiver_mobile = res.telNumber;
          that.detail_address = res.detailInfo;

          // 如果需要匹配系统中的省市区ID，可以调用API或在本地数据中查找
          that.matchRegionId(res.provinceName, res.cityName, res.countyName);

          uni.showToast({
            title: "地址获取成功",
            icon: "success",
          });
        },
        fail(err) {
          console.error("获取微信地址失败:", err);
          // 用户拒绝授权或其他错误
          if (
            (err.errmessage && err.errmessage.includes("deny")) ||
            err.errmessage.includes("cancel")
          ) {
            uni.showToast({
              title: "您取消了授权",
              icon: "none",
            });
          } else {
            uni.showToast({
              title: "获取微信地址失败，请手动填写",
              icon: "none",
            });
          }
        },
      });
      // #endif
    },
    matchRegionId(provinceName, cityName, countyName) {
      // 在 citylist 中查找匹配的省市区ID
      if (!this.citylist || this.citylist.length === 0) {
        console.warn("省市区数据未初始化");
        return;
      }

      try {
        // 查找省份
        const province = this.citylist.find(
          (prov) => prov.text === provinceName || prov.text.includes(provinceName)
        );

        if (province) {
          this.province_id = province.value;
          this.province_name = province.text;

          // 查找城市
          const city = province.children?.find(
            (c) => c.text === cityName || c.text.includes(cityName)
          );

          if (city) {
            this.city_id = city.value;
            this.city_name = city.text;

            // 查找区县
            const county = city.children?.find(
              (dist) =>
                dist.text === countyName || dist.text.includes(countyName)
            );

            if (county) {
              this.county_id = county.value;
              this.county_name = county.text;

              // 更新默认选中值
              this.defaultRegion = [
                this.province_id,
                this.city_id,
                this.county_id,
              ];
            }
          }
        }
      } catch (error) {
        console.error("匹配省市区ID失败:", error);
        uni.showToast({
          title: "地址匹配失败",
          icon: "none",
        });
      }
    },

    // 输入变化时处理
    onTelChange(e) {
      let value = e.detail.value;
      // 苹果设备可能会输入非数字字符，这里过滤掉
      value = value.replace(/[^\d]/g, "");
      if (value.length > 11) {
        value = value.substring(0, 11);
      }
      this.receiver_mobile = value;
    },
    setaddressxx(e) {
      const value = e.detail.value;
      if (!value) return;

      // 解析地址信息
      this.parseAddressInfo(value);
    },

    // 识别地址信息
    shibie() {
      if (this.addressText) {
        this.parseAddressInfo(this.addressText);
      } else {
        uni.showToast({
          title: "请先粘贴地址信息",
          icon: "none",
        });
      }
    },

    // 解析地址信息
    parseAddressInfo(addressText) {
      if (!addressText) return;

      try {
        // 清理文本，去除多余空格和换行
        let cleanText = addressText.replace(/\s+/g, " ").trim(); // 改为 let 声明

        // 提取姓名（通常在开头，2-4个中文字符）
        const namePattern = /^([\u4e00-\u9fa5]{2,4}|[A-Za-z\s]{2,20})[,\s，]*/;
        const nameMatch = cleanText.match(namePattern);
        if (nameMatch && nameMatch[1]) {
          this.receiver_name = nameMatch[1].trim();
          // 从文本中移除已识别的姓名部分
          cleanText = cleanText.replace(namePattern, "").trim();
        }

        // 提取手机号（11位数字）
        const mobileMatch = cleanText.match(/1[3-9]\d{9}/);
        if (mobileMatch && mobileMatch[0]) {
          this.receiver_mobile = mobileMatch[0];
        }

        // 提取地址信息（省市区+详细地址）
        // 匹配省市区格式，如"广东省 东莞市 xx区"
        const addressPattern =
          /([\u4e00-\u9fa5]+省|[\u4e00-\u9fa5]+市|[\u4e00-\u9fa5]+区|[\u4e00-\u9fa5]+县)/g;
        const addressMatches = cleanText.match(addressPattern);

        if (addressMatches && addressMatches.length >= 2) {
          // 简化处理，实际项目中可能需要更复杂的匹配逻辑
          const province = addressMatches[0];
          const city = addressMatches[1];
          const district = addressMatches[2] || "";

          // 设置省市区名称（ID需要通过 matchRegionId 方法匹配）
          this.province_name = province;
          this.city_name = city;
          this.county_name = district;

          // 尝试匹配省市区ID
          this.matchRegionId(province, city, district);
        }

        // 提取详细地址（剩余部分）
        const detailMatch = cleanText.match(
          /(?:区|县)\s*([\u4e00-\u9fa5\d\w\s]+)/
        );
        if (detailMatch && detailMatch[1]) {
          this.detail_address = detailMatch[1].trim();
        }

        uni.showToast({
          title: "识别完成",
          icon: "success",
        });
      } catch (error) {
        console.error("地址识别失败:", error);
        uni.showToast({
          title: "识别失败，请手动填写",
          icon: "none",
        });
      }
    },
    submit() {
      if (!this.validateForm()) {
        return;
      }
      const params = {
        receiver_name: this.receiver_name,
        receiver_mobile: this.receiver_mobile,
        province_id: this.province_id,
        province_name: this.province_name,
        city_id: this.city_id,
        city_name: this.city_name,
        county_id: this.county_id,
        detail_address: this.detail_address,
        county_name: this.county_name,
        is_default: this.type == 1 ? 1 : this.is_default,
      };

      if (this.addressId) {
        // 编辑地址
        params.addressid = this.addressId;
        editAddressApi(this.addressId, params).then((res) => {
          if (res.code === 200) {
            uni.showToast({
              title: "编辑成功",
              icon: "success",
            });
            setTimeout(() => {
              uni.navigateBack();
            }, 1000);
          }
        });
      } else {
        // 新增地址
        createAddressApi(params).then((res) => {
          if (res.code === 200) {
            uni.showToast({
              title: "添加成功",
              icon: "success",
            });
            setTimeout(() => {
              uni.navigateBack();
            }, 1000);
          }
        });
      }
    },
  },
};
</script>
<style>
.container {
  display: flex;
  flex-direction: column;
}

.addfromwx {
  width: 94%;
  margin: 20rpx 3% 0 3%;
  border-radius: 5px;
  padding: 20rpx 3%;
  background: #fff;
  display: flex;
  align-items: center;
  color: #666;
  font-size: 28rpx;
}

.addfromwx .img {
  width: 40rpx;
  height: 40rpx;
  margin-right: 20rpx;
}

.form {
  width: 94%;
  margin: 20rpx 3%;
  border-radius: 5px;
  padding: 0 3%;
  background: #fff;
}

.form-item {
  display: flex;
  align-items: center;
  width: 100%;
  border-bottom: 1px #ededed solid;
  height: 98rpx;
}

.form-item:last-child {
  border: 0;
}

.form-item .label {
  color: #8b8b8b;
  font-weight: bold;
  height: 60rpx;
  line-height: 60rpx;
  text-align: left;
  width: 160rpx;
  padding-right: 20rpx;
}

.form-item .input {
  flex: 1;
  height: 60rpx;
  line-height: 60rpx;
  text-align: right;
}

.savebtn {
  width: 90%;
  height: 96rpx;
  line-height: 96rpx;
  text-align: center;
  border-radius: 48rpx;
  color: #fff;
  font-weight: bold;
  margin: 0 5%;
  margin-top: 60rpx;
  border: none;
}

.picker-placeholder {
  font-size: 28rpx;
  color: #bbbbbb;
}

.schooldata-class {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>