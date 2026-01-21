<template>
  <view class="apply-business">
    <view
      class="apply-business-header"
      :style="{
        background:
          'url(' + baseURL + '/business/image/business/apply_proxy.png)',
        backgroundSize: 'cover',
      }"
    >
      <customNav
        title="成为区域代理"
        titleColor="#ffffff"
        isShowBack
      ></customNav>
    </view>
    <form @submit="subform">
      <view class="apply_box">
        <!-- <view class="apply_item">
                    <view class="fw-bold">联系人姓名 <text class="color-red"> *</text></view>
                    <view class="flex-y-center"><input type="text" name="linkman" :value="applyProxyForm.name"
                            placeholder="请输入联系人姓名"></input></view>
                </view>
                <view class="apply_item">
                    <view class="fw-bold">联系人电话 <text class="color-red"> *</text></view>
                    <view class="flex-y-center"><input type="text" name="linktel" :value="applyProxyForm.mobile"
                            placeholder="请输入联系电话"></input></view>
                </view> -->
        <view class="apply_item">
          <view class="fw-bold">区域<text class="color-red"> *</text></view>
          <view class="flex-y-center">
            <view>
              <uni-data-select
                v-model="applyProxyForm.province_code"
                mode="none"
                :localdata="provinceList"
                placeholder="请选择省份"
                @change="selectChange($event, 'province_code')"
              ></uni-data-select>
            </view>
            <view>
              <uni-data-select
                v-model="applyProxyForm.city_code"
                mode="none"
                :localdata="citylist"
                placeholder="请选择城市"
                @change="selectChange($event, 'city_code')"
              ></uni-data-select>
            </view>
            <view>
              <uni-data-select
                v-model="applyProxyForm.district_code"
                mode="none"
                :localdata="districtList"
                placeholder="请选择区/县"
                @change="selectChange($event, 'district_code')"
              ></uni-data-select>
            </view>
          </view>
        </view>
      </view>
    </form>
    <view class="footer-btn">
      <view class="btn-primary submit" @click="subform">提交申请</view>
    </view>
  </view>
</template>
<script>
import customNav from "../../components/customNav/index.vue";
import { cityList } from "../../utils/index.js";
import { baseURL } from "../../utils/index.js";
import { applyAgent } from "../../api/agent.js";
const app = getApp();
export default {
  components: {
    customNav,
  },
  data() {
    return {
      baseURL: baseURL,
      applyProxyForm: {
        // name: '',
        // mobile: '',
        // area: '',
        province_code: "",
        city_code: "",
        district_code: "",
      },
      provinceList: [],
      citylist: [],
      districtList: [],
      isSubmitting: false,
    };
  },
  onLoad() {
    this.fetchCityList();
  },
  methods: {
    async fetchCityList() {
      try {
        this.provinceList = await cityList();
        console.log(this.provinceList, "获取的城市列表");
      } catch (error) {
        console.error("获取城市列表失败:", error);
      }
    },
    selectChange(e, field) {
      this.applyProxyForm[field] = e;

      if (field === "province_code") {
        const selectedProvince = this.provinceList.find(
          (province) => province.value === e
        );
        this.citylist = selectedProvince ? selectedProvince.children : [];
        this.applyProxyForm.city_code = ""; // 重置城市选择
        this.applyProxyForm.district_code = ""; // 重置区县选择
        this.districtList = []; // 清空区县列表
      } else if (field === "city_code") {
        // 添加获取区县列表的逻辑
        const selectedCity = this.citylist.find((city) => city.value === e);
        this.districtList = selectedCity ? selectedCity.children : [];
        this.applyProxyForm.district_code = ""; // 重置区县选择
      }
    },
    subform() {
      if (this.isSubmitting) {
        uni.showToast({
          title: "请勿重复提交",
          icon: "none",
          duration: 1000,
        });
        return;
      }
      let that = this;
      if (!that.applyProxyForm.province_code) {
        uni.showToast({
          title: "请选择区域",
          icon: "none",
        });
        return;
      }
      that.isSubmitting = true;
      const parmas = {
        session_id: app.globalData.session_id,
        ...that.applyProxyForm,
      };
      applyAgent(parmas)
        .then((res) => {
          if (res.code == 200) {
            uni.showToast({
              title: "升级成功",
              icon: "success",
              duration: 500,
            });
            uni.navigateTo({
              url: "/pagesBusiness/business/index/index",
            });
          } else {
            uni.showToast({
              title: res.message || "升级失败",
              icon: "error",
              duration: 2000,
            });
          }
        })
        .catch((error) => {
          uni.showToast({
            title: error.message || "升级失败",
            icon: "none",
            duration: 2000,
          });
        })
        .finally(() => {
          // 3秒后重置提交状态
          setTimeout(() => {
            that.isSubmitting = false;
          }, 3000);
        });
    },
  },
};
</script>
<style scoped lang="scss">
@import "../../static/style/common.css";

.apply-business {
  height: 100%;
  background: #f7f7f7;
  font-size: 28rpx;
  line-height: 1;

  &-header {
    height: 400rpx;
    background-size: cover;
    padding: 0 20rpx;
  }

  .apply_box {
    padding: 30rpx;
    margin-top: 16rpx;

    .apply_item {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 20rpx;
      margin-bottom: 40rpx;
      color: #333333;
    }
  }

  .footer-btn {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 120rpx;
    opacity: 1;
    background: #ffffff;
    box-shadow: 0 -2rpx 12rpx 0 #0000000a;
  }

  .submit {
    margin: 16rpx auto;
    width: 690rpx;
    height: 88rpx;
    border-radius: 88rpx;
    font-size: 32rpx;
    line-height: 88rpx;
    text-align: center;
  }

  .flex-y-center {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 20rpx;
    justify-content: space-between;

    view {
      flex: 1;
    }
  }
}
</style>
