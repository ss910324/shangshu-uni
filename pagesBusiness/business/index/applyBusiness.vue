<template>
  <view class="apply-business">
    <view class="apply-business-header"
      :style="{ 'background': 'url(' + baseURL + '/business/image/business/apply_business.png)', 'backgroundSize': 'cover' }">
      <customNav title="成为商务" titleColor="#ffffff" :showBackEmit="false" @goBack="goBack"></customNav>
    </view>
    <uni-forms ref="applyForm" :modelValue="applyBusinessForm" :rules="rules">
      <view class="apply_box">
        <view class="apply_item">
          <view class="fw-bold">联系人姓名 <text class="color-red"> *</text></view>
          <view class="flex-y-center"><input type="text" name="name" v-model="applyBusinessForm.name"
              placeholder="请输入联系人姓名" /></view>
        </view>
        <view class="apply_item">
          <view class="fw-bold">联系人电话 <text class="color-red"> *</text></view>
          <view class="flex-y-center"><input type="text" name="phone" v-model="applyBusinessForm.phone"
              placeholder="请输入联系电话" /></view>
        </view>
        <view class="apply_item">
          <view class="fw-bold">区域 <text class="color-red"> *</text></view>
          <view>
            <RegionSelector :provinceList="citylist" @change="handleRegionChange" />
          </view>
        </view>
        <!-- 部门选择
                <view class="apply_item">
                    <view class="fw-bold">部门 <text class="color-red"> *</text></view>
                    <view class="uni-px-5 uni-pb-5">
                        <uni-data-select v-model="applyBusinessForm.business_depart_id" mode="none" placeholder="请选择部门"
                            :localdata="departList"
                            @change="selectChange($event, 'business_depart_id')"></uni-data-select>
                    </view>
                </view> -->

        <!-- 岗位选择
                <view class="apply_item">
                    <view class="fw-bold">岗位 <text class="color-red"> *</text></view>
                    <view class="uni-px-5 uni-pb-5">
                        <uni-data-select v-model="applyBusinessForm.business_level_id" mode="none" placeholder="请选择岗位"
                            :localdata="levelList"
                            @change="selectChange($event, 'business_level_id')"></uni-data-select>
                    </view>
                </view> -->
        <!-- <view class="apply_item">
                    <view class="fw-bold">推荐人ID</view>
                    <view class="flex-y-center"><input type="text" name="referrer_member_id"
                            v-model="applyBusinessForm.referrer_member_id" placeholder="请输入推荐人ID"></input></view>
                </view> -->
        <!-- 代理选择
                <view class="apply_item">
                    <view class="fw-bold">区域代理</view>
                    <view class="uni-px-5 uni-pb-5">
                        <uni-data-select v-model="applyBusinessForm.agent_id" mode="none" :localdata="agentList"
                            placeholder="请选择区域代理" @change="selectChange($event, 'agent_id')"></uni-data-select>
                    </view>
                </view> -->

      </view>
      <view class="footer-btn">
        <button form-type="submit" class="btn-primary submit" @click="subform">提交申请</button>
      </view>
    </uni-forms>

  </view>
</template>
<script>
import customNav from "../../components/customNav/index.vue";
import { cityList } from "../../utils/index.js";
import { validatePhone } from "../../utils/validator.js";
import {
  getDepartList,
  getLevelList,
  getAgentList,
} from "../../utils/postCommonData.js";
import { businessSave } from "../../api/business.js";
import { baseURL } from "../../utils/index.js";
import { parseQueryString } from "@/utils/utils.js";
import RegionSelector from "@/components/RegionSelector/index.vue";
const app = getApp();
export default {
  components: {
    customNav,
    RegionSelector, // 注册子组件
  },
  data() {
    return {
      baseURL: baseURL,
      showDepartment: false,
      showPosition: false,
      applyBusinessForm: {
        name: "",
        phone: "",
        area: "",
        province_code: "",
        city_code: "",
        district_code: "",
        // business_level_id: "",
        // business_depart_id: "",
        agent_id: "",
        referrer_member_id: "",
        is_apply: 1,
      },
      // 提交防抖/加载状态
      submitting: false,
      citylist: [],
      departList: [],
      levelList: [],
      agentList: [],
    };
  },
  onReady() {
    // 在 onReady 中设置规则（若表单组件存在且支持 setRules）
    try {
      if (this.$refs.applyForm && this.$refs.applyForm.setRules && this.rules) {
        this.$refs.applyForm.setRules(this.rules);
      }
    } catch (e) {
      // ignore
    }
  },

  onLoad(options) {
    if (options.scene) {
      let scene = decodeURIComponent(options.scene);
      console.log(scene);
      const params = scene
        ? parseQueryString(scene)
        : typeof options === "object"
          ? options
          : {};
      if (params.share_mid) {
        this.applyBusinessForm.referrer_member_id = params.share_mid;
        uni.setStorageSync("share_mid", params.share_mid || 0);
        uni.setStorageSync("share_type", params.share_type || 0);
      }
    }
    if (options.is_apply) {
      this.applyBusinessForm.is_apply = options.is_apply;
    }
    this.fetchInitData();
  },
  methods: {
    handleRegionChange({ province, city, district }) {
      if (province !== undefined) {
        this.applyBusinessForm.province_code = province;
      }
      if (city !== undefined) {
        this.applyBusinessForm.city_code = city;
      }
      if (district !== undefined) {
        this.applyBusinessForm.district_code = district;
      }
      // 更新区域显示文本，仅当省选择时更新
      this.applyBusinessForm.area = province
        ? [province, city, district].filter((item) => item).join("/")
        : "";
    },
    // 并行加载初始化数据，容错并映射为 select 需要的 text/value 格式
    async fetchInitData() {
      try {
        const [cityRes, departRes, levelRes] = await Promise.allSettled([
          cityList(),
          getDepartList(),
          getLevelList(),
        ]);
        if (cityRes.status === "fulfilled" && cityRes.value) {
          this.citylist = cityRes.value;
        }

        if (
          departRes.status === "fulfilled" &&
          Array.isArray(departRes.value)
        ) {
          this.departList = departRes.value.map((item) => ({
            text: item.name,
            value: item.id,
          }));
        }

        if (levelRes.status === "fulfilled" && Array.isArray(levelRes.value)) {
          this.levelList = levelRes.value.map((item) => ({
            text: item.level_name,
            value: item.id,
          }));
        }
      } catch (err) {
        // 安全兜底：任何异常都不阻塞页面
        console.error("初始化数据加载异常:", err);
      }
    },
    // 选择器
    selectChange(value, field) {
      this.applyBusinessForm[field] = value;
    },
    async subform() {
      // 防止重复提交
      if (this.submitting) return;
      if (!this.applyBusinessForm.province_code) {
        return uni.showToast({ title: "请选择省份", icon: "none" });
      }
      if (!this.applyBusinessForm.city_code) {
        return uni.showToast({ title: "请选择城市", icon: "none" });
      }
      if (!this.applyBusinessForm.name)
        return uni.showToast({ title: "请输入联系人姓名", icon: "none" });
      if (!this.applyBusinessForm.phone)
        return uni.showToast({ title: "请输入联系电话", icon: "none" });
      if (!validatePhone(this.applyBusinessForm.phone))
        return uni.showToast({ title: "请输入正确的手机号", icon: "none" });
      // if (!this.applyBusinessForm.business_depart_id)
      //   return uni.showToast({ title: "请选择部门", icon: "none" });
      // if (!this.applyBusinessForm.business_level_id) return uni.showToast({ title: '请选择岗位', icon: 'none' });
      this.submitting = true;
      businessSave(this.applyBusinessForm).then(
        (res) => {
          this.submitting = false;
          if (res && (res.code == 200 || res.code === 1)) {
            // 跳转到结果页
            setTimeout(() => {
              uni.navigateTo({
                url: "/pagesBusiness/business/index/applyResult?type=business",
              });
            }, 600);
          } else{
            this.submitting = false;
            uni.showToast({
              title: (res && res.message) || "提交失败",
              icon: "none",
            });
          }
        },
        (err) => {
          this.submitting = false;
          uni.showToast({ title: err.message, icon: "none" });
        }
      );
    },
    goBack() {
      uni.reLaunch({
        url: "/pages/index/index",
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
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));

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

      input,
      .area-picker {
        width: 690rpx;
        height: 70rpx;
        border-radius: 12rpx;
        opacity: 1;
        background: #ffffff;
        padding-left: 20rpx;
      }

      .area-picker .select-txt {
        line-height: 70rpx;
      }
    }
  }

  .footer-btn {
    position: fixed;
    bottom: env(safe-area-inset-bottom);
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
}
</style>
