<template>
  <view class="container">
    <!-- 地址列表 -->
    <view class="address-list" v-if="addressList.length > 0">
      <view
        class="address-item"
        v-for="(item, index) in addressList"
        :key="item.id"
        @click="selectAddress(item)"
      >
        <view class="address-info">
          <view class="address-top">
            <text class="name">{{ item.receiver_name }}</text>
            <text class="mobile">{{ item.receiver_mobile }}</text>
            <text class="tag" v-if="item.is_default">默认</text>
          </view>
          <view class="address-detail">
            {{ item.province_name }}{{ item.city_name }}{{ item.county_name
            }}{{ item.detail_address }}
          </view>
        </view>
        <view class="address-actions">
          <label class="default-checkbox">
            <radio
              :checked="item.is_default"
              @click.stop="setDefault(item, index)"
              class="small-radio"
            />
            设为默认
          </label>
          <view class="action-buttons">
            <text class="edit-btn" @click.stop="editAddress(item)">编辑</text>
            <text class="delete-btn" @click.stop="deleteAddress(item, index)"
              >删除</text
            >
          </view>
        </view>
      </view>
    </view>

    <!-- 空地址提示 -->
    <view class="empty-address" v-else>
      <image :src="getImagePath('address_empty.png')" class="empty-icon" />
      <text class="empty-text">暂无收货地址</text>
    </view>

    <!-- 添加地址按钮 -->
    <view class="add-address-btn" @click="addAddress">
      <text class="add-icon">+</text>
      <text>新增收货地址</text>
    </view>

    <!-- 删除确认弹窗 -->
    <uni-popup ref="deletePopup" type="dialog">
      <uni-popup-dialog
        mode="base"
        title="提示"
        content="确定要删除该收货地址吗？"
        @confirm="confirmDelete"
      ></uni-popup-dialog>
    </uni-popup>
  </view>
</template>

<script>
import { getImagePath } from "@/utils/imageHelper.js";
import {
  getAddressListApi,
  defaultAddressApi,
  deleteAddressApi,
} from "../api/business.js";

export default {
  data() {
    return {
      addressList: [],
      currentDeleteItem: null,

      // setDefault 防抖 + 请求锁
      settingDefault: false,
      setDefaultTimer: null,
      pendingDefaultId: null,
    };
  },

  onLoad() {
    this.loadAddressList();
  },

  onShow() {
    // 页面显示时重新加载数据
    this.loadAddressList();
  },

  onUnload() {
    if (this.setDefaultTimer) {
      clearTimeout(this.setDefaultTimer);
      this.setDefaultTimer = null;
    }
  },

  methods: {
    getImagePath,

    // 加载地址列表
    async loadAddressList() {
      try {
        // 这里应该调用实际的API接口获取地址列表
        getAddressListApi().then((res) => {
          if (res.code === 200) {
            this.addressList = res.data.list;
            // if (this.addressList.length === 0) {
            //   this.addAddress("blank");
            // }
          }
        });
      } catch (error) {
        console.error("加载地址列表失败:", error);
        uni.showToast({
          title: "加载失败",
          icon: "none",
        });
      }
    },

    // 添加地址
    addAddress(type) {
      let url = "/my/address/address";
      // 如果传入参数为'blank'，则添加参数1
      if (type === "blank") {
        url += "?type=1";
      }
      uni.navigateTo({
        url: url,
      });
      console.log("addAddress", url);
    },

    // 编辑地址
    editAddress(item) {
      const addressData = encodeURIComponent(JSON.stringify(item));
      uni.navigateTo({
        url: `/my/address/address?id=${item.id}&data=${addressData}`,
      });
    },

    // 选择地址（如果是从订单页面跳转过来的）
    selectAddress(item) {
      // 获取页面来源参数
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];

      // 如果是从订单确认页跳转过来的，需要回传地址信息
      if (prevPage && prevPage.route.includes("order")) {
        // 将选择的地址信息传递回去
        prevPage.$vm.selectedAddress = item;
        uni.navigateBack();
      }
    },

    // 设置默认地址
    setDefault(item) {
      // 防抖：连续点击时只处理最后一次
      this.pendingDefaultId = item?.id;
      if (!this.pendingDefaultId) return;

      if (this.setDefaultTimer) {
        clearTimeout(this.setDefaultTimer);
      }

      this.setDefaultTimer = setTimeout(() => {
        this.commitSetDefault();
      }, 300);
    },

    async commitSetDefault() {
      const targetId = this.pendingDefaultId;
      if (!targetId) return;

      // 请求进行中：等待本次完成后再执行最后一次
      if (this.settingDefault) {
        this.setDefaultTimer = setTimeout(() => {
          this.commitSetDefault();
        }, 200);
        return;
      }

      this.settingDefault = true;
      try {
        await defaultAddressApi(targetId);

        // 按 id 更新，避免 index 变化导致错乱
        this.addressList.forEach((addr) => {
          addr.is_default = addr.id === targetId;
        });

        uni.showToast({
          title: "设置成功",
          icon: "success",
        });
      } catch (error) {
        console.error("设置默认地址失败:", error);
        uni.showToast({
          title: "设置失败",
          icon: "none",
        });
      } finally {
        this.settingDefault = false;

        // 如果请求期间用户又点了别的地址，让最后一次继续生效
        if (this.pendingDefaultId && this.pendingDefaultId !== targetId) {
          if (this.setDefaultTimer) clearTimeout(this.setDefaultTimer);
          this.setDefaultTimer = setTimeout(() => {
            this.commitSetDefault();
          }, 300);
        }
      }
    },

    // 删除地址
    deleteAddress(item, index) {
      this.currentDeleteItem = { item, index };
      this.$refs.deletePopup.open();
    },

    // 确认删除
    async confirmDelete() {
      if (!this.currentDeleteItem) return;

      const { item, index } = this.currentDeleteItem;

      try {
        // 调用API删除地址
        await deleteAddressApi(item.id);
        // 检查删除的是否是默认地址
        const isDefaultDeleted = item.is_default;

        // 更新本地数据
        this.addressList.splice(index, 1);
        // 如果删除的是默认地址且列表中还有其他地址，将第一条设为默认地址
        if (isDefaultDeleted && this.addressList.length > 0) {
          this.addressList[0].is_default = true;
          // 如果需要调用API更新默认地址，可以在这里添加
          try {
            await defaultAddressApi(this.addressList[0].id);
          } catch (updateError) {
            console.error("更新默认地址失败:", updateError);
          }
        }

        uni.showToast({
          title: "删除成功",
          icon: "success",
        });
      } catch (error) {
        console.error("删除地址失败:", error);
        uni.showToast({
          title: "删除失败",
          icon: "none",
        });
      } finally {
        this.currentDeleteItem = null;
      }
    },
  },
};
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 20rpx;
}

.address-list {
  padding: 20rpx;
}

.address-item {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.address-top {
  display: flex;
  align-items: center;
  margin-bottom: 15rpx;
}

.name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  margin-right: 20rpx;
}

.mobile {
  font-size: 28rpx;
  color: #666666;
  flex: 1;
}

.tag {
  background: #e61c2c;
  color: #ffffff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 4rpx;
  margin-left: 20rpx;
}

.address-detail {
  font-size: 26rpx;
  color: #666666;
  line-height: 40rpx;
}

.address-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 30rpx;
  padding-top: 30rpx;
  border-top: 1rpx solid #f0f0f0;
}

.default-checkbox {
  display: flex;
  align-items: center;
  font-size: 26rpx;
  color: #666666;
}

.default-checkbox ::v-deep .uni-radio-input {
  transform: scale(0.5);
  margin-right: 10rpx;
}

.action-buttons {
  display: flex;
}

.edit-btn,
.delete-btn {
  font-size: 26rpx;
  padding: 10rpx 20rpx;
  border-radius: 6rpx;
  margin-left: 20rpx;
}

.edit-btn {
  color: #e61c2c;
  border: 1rpx solid #e61c2c;
}

.delete-btn {
  color: #999999;
  border: 1rpx solid #dddddd;
}

.add-address-btn {
  position: fixed;
  bottom: 30rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 700rpx;
  height: 96rpx;
  background: linear-gradient(90deg, #e61c2c 0%, rgba(230, 28, 44, 0.8) 100%);
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: bold;
}

.add-icon {
  font-size: 40rpx;
  margin-right: 10rpx;
}

.empty-address {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
}

.empty-icon {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}
</style>