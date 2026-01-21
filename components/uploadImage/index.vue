<!-- components/ImageUploader.vue -->
<template>
  <view class="image-uploader">
    <view class="image-container">
      <view
        v-for="(item, index) in imageList"
        :key="index"
        class="image-box"
        :style="{ marginRight: imageList.length > 1 ? '10rpx' : '0', marginBottom: imageList.length > 1 ? '20rpx' : '' }"
      >
        <view class="image-close" @tap="removeImage(index)" v-if="hidden">
          <image
            class="off"
            src="https://plat.gdshangshu.net/static/img/ico-del.png"
          ></image>
        </view>
        <view
          class="image-preview"
          :style="{ width: computedWidth, height: computedHeight }"
        >
          <image
            :src="item"
            class="preview"
            :style="{ width: computedWidth, height: computedHeight }"
            @tap="previewImage"
            :data-url="item"
            mode="widthFix"
          ></image>
        </view>
      </view>

      <view
        v-if="hidden && canAddMore"
        class="upload-button"
        :style="{
          width: computedWidth,
          height: computedHeight,
          background: uploadButtonStyle,
        }"
        @tap="chooseImage"
      ></view>
    </view>

    <!-- 隐藏域存储图片值 -->
    <input
      type="text"
      hidden="true"
      :name="fieldName"
      :value="imageList.join(',')"
      maxlength="-1"
    />
  </view>
</template>

<script>
import { config } from "@/config";
const baseUrl = config.baseURL;
import { baseURL } from "@/common/comUrlanther.js";
export default {
  name: "ImageUploader",
  props: {
    // 字段名
    fieldName: {
      type: String,
      default: "images",
    },
    // 是否必填
    required: {
      type: Boolean,
      default: false,
    },
    // 最小图片数量
    minCount: {
      type: Number,
      default: 0,
    },
    // 最大图片数量
    maxCount: {
      type: Number,
      default: 9,
    },
    // 初始图片列表
    value: {
      type: Array,
      default: () => [],
    },
    // 是否隐藏删除按钮
    hidden: {
      type: Boolean,
      default: true,
    },
    width: {
      type: [String, Number],
      default: "100%",
    },
    // 高度
    height: {
      type: [String, Number],
      default: "auto",
    },
    uploadButtonBg: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      // preUrl: getApp().globalData.pre_url,
      imageList: [],
      baseURL1: baseURL,
    };
  },
  computed: {
    canAddMore() {
      return this.imageList.length < this.maxCount;
    },
    computedWidth() {
      return typeof this.width === "number" ? `${this.width}rpx` : this.width;
    },
    computedHeight() {
      return typeof this.height === "number"
        ? `${this.height}rpx`
        : this.height;
    },
    uploadButtonStyle() {
      return `url('${this.uploadButtonBg}') no-repeat center / 100% 100%`;
    },
  },
  watch: {
    value: {
      handler(newVal) {
        if (Array.isArray(newVal)) {
          this.imageList = [...newVal];
        }
      },
      immediate: true,
    },
    imageList: {
      handler(newVal) {
        this.$emit("input", newVal);
        this.$emit("change", newVal);
      },
      deep: true,
    },
  },
  mounted() {
    console.log("uploadButtonBg:", this.uploadButtonBg);
  },
  methods: {
    // 选择图片
    chooseImage() {
      if (!this.canAddMore) {
        uni.showToast({
          title: `最多只能上传${this.maxCount}张图片`,
          icon: "none",
        });
        return;
      }

      // 使用回调方式调用 uni.chooseImage
      uni.chooseImage({
        count: this.maxCount - this.imageList.length,
        sizeType: ["original", "compressed"],
        sourceType: ["album", "camera"],
        success: async (res) => {
          try {
            // 显示上传进度
            uni.showLoading({
              title: "上传中...",
            });
            // 上传图片到服务器
            let successCount = 0;
            for (let i = 0; i < res.tempFilePaths.length; i++) {
              try {
                const tempPath = res.tempFilePaths[i];
                const uploadedUrl = await this.uploadImageToServer(tempPath);
                if (uploadedUrl && typeof uploadedUrl === "string") {
                  this.imageList.push(uploadedUrl);
                  successCount++;
                }
              } catch (uploadError) {
                console.error(`第${i + 1}张图片上传失败:`, uploadError);
              }
            }

            uni.hideLoading();

            if (successCount > 0) {
              uni.showToast({
                title: `成功上传${successCount}张图片`,
                icon: "success",
              });
            } else {
              uni.showToast({
                title: "图片上传失败",
                icon: "none",
                duration: 3000,
              });
            }
          } catch (error) {
            uni.hideLoading();
            console.error("图片上传过程出错:", error);
            uni.showToast({
              title: "图片上传异常: " + error.message,
              icon: "none",
              duration: 3000,
            });
          }
        },
        fail: (err) => {
          console.error("选择图片失败:", err);
          uni.showToast({
            title: "取消图片上传",
            icon: "none",
            duration: 3000,
          });
        },
      });
    },
    // 上传图片到服务器
    uploadImageToServer(tempPath) {
      return new Promise((resolve, reject) => {
        const token =
          uni.getStorageSync("App-Token") || getApp().globalData.token;
        uni.uploadFile({
          url: this.baseURL1 + "/comm/common/ossUpload",
          filePath: tempPath,
          name: "file",
          header: {
            Authorization: `Bearer ${token}`,
            'app-key':config.appKey,
          },
          success: (uploadRes) => {
            console.log("上传成功！", uploadRes);
            try {
              const data = JSON.parse(uploadRes.data);
              if (data.code === 200 && data.data.url) {
                resolve(data.data.url);
              } else {
                reject(new Error(data.message || "上传失败"));
              }
            } catch (e) {
              console.error("解析上传响应失败:", e);
              reject(new Error("服务器响应格式错误"));
            }
          },
          fail: (err) => {
            console.error("上传请求失败:", err);
            reject(new Error(`网络错误: ${err.errmessage}`));
          },
        });
      });
    },

    // 移除图片
    removeImage(index) {
      uni.showModal({
        title: "提示",
        content: "确定要删除这张图片吗？",
        success: (res) => {
          if (res.confirm) {
            this.imageList.splice(index, 1);
          }
        },
      });
    },

    // 预览图片
    previewImage(e) {
      const url = e.currentTarget.dataset.url;
      uni.previewImage({
        urls: [url],
      });
    },

    // 验证是否满足最小数量要求
    validate() {
      if (this.required && this.imageList.length === 0) {
        uni.showToast({
          title: `${this.title}不能为空`,
          icon: "none",
        });
        return false;
      }

      if (this.minCount > 0 && this.imageList.length < this.minCount) {
        uni.showToast({
          title: `至少需要上传${this.minCount}张图片`,
          icon: "none",
        });
        return false;
      }

      return true;
    },
  },
};
</script>

<style scoped>
.image-container {
  display: flex;
  flex-wrap: wrap;
}

.image-A {
  box-sizing: border-box;
  position: relative;
}

.image-box {
  box-sizing: border-box;
  position: relative;
}
.image-box:nth-child(3n) {
  margin-right: 0;
}

.image-close {
  position: absolute;
  display: block;
  width: 32rpx;
  height: 32rpx;
  right: -15rpx;
  top: -20rpx;
  color: #999;
  font-size: 32rpx;
}

.image-close .off {
  width: 100%;
  height: 100%;
}

.image-preview {
  display: block;
  border-radius: 15rpx;
  overflow: hidden;
}

.image-preview .preview {
  max-width: 100%;
}

.upload-info {
  color: #999;
  font-size: 24rpx;
  margin-top: 10rpx;
}
</style>