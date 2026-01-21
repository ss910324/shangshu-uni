
<template>
  <view class="region-selector">
    <view class="flex-y-center">
      <view style="flex: 1;">
        <uni-data-select
          v-model="selectedProvince"
          mode="none"
          :localdata="provinceList"
          placeholder="请选择省份"
          @change="handleProvinceChange"
        ></uni-data-select>
      </view>
      <view style="flex: 1;">
        <uni-data-select
          v-model="selectedCity"
          mode="none"
          :localdata="cityList"
          placeholder="请选择城市"
          @change="handleCityChange"
        ></uni-data-select>
      </view>
      <view style="flex: 1;">
        <uni-data-select
          v-model="selectedDistrict"
          mode="none"
          :localdata="districtList"
          placeholder="请选择区/县"
          @change="handleDistrictChange"
        ></uni-data-select>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    provinceList: {
      type: Array,
      default: () => [],
    },
    // 支持父组件传入默认回显：[province_code, city_code, district_code]
    defaultRegion: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      selectedProvince: "",
      selectedCity: "",
      selectedDistrict: "",
      cityList: [],
      districtList: [],
    };
  },
  watch: {
    provinceList() {
      // 当城市数据加载完成时尝试应用默认值
      this.applyDefaultRegion()
    },
    defaultRegion() {
      this.applyDefaultRegion()
    }
  },
  mounted() {
    this.applyDefaultRegion()
  },
  methods: {
    applyDefaultRegion() {
      const def = Array.isArray(this.defaultRegion) ? this.defaultRegion : []
      if (!def || def.length === 0) return
      const prov = def[0]
      if (!prov) return
      // 找到省
      const province = this.provinceList.find(p => String(p.value) === String(prov))
      if (!province) return
      this.selectedProvince = province.value
      this.cityList = province.children || []
      const city = def[1]
      if (city) {
        const foundCity = this.cityList.find(c => String(c.value) === String(city))
        if (foundCity) {
          this.selectedCity = foundCity.value
          this.districtList = foundCity.children || []
        }
      }
      const dist = def[2]
      if (dist) {
        const foundDist = this.districtList.find(d => String(d.value) === String(dist))
        if (foundDist) {
          this.selectedDistrict = foundDist.value
        }
      }
      // 一次性通知父组件完整值，父组件的 handleRegionChange 会按需处理
      this.$emit('change', { province: this.selectedProvince, city: this.selectedCity, district: this.selectedDistrict })
    },
    handleProvinceChange(value) {
      this.selectedProvince = value;
      this.cityList = this.provinceList.find(
        (province) => province.value === value
      )?.children || [];
      this.selectedCity = "";
      this.selectedDistrict = "";
      this.districtList = [];
      this.$emit("change", { province: value });
    },
    handleCityChange(value) {
      this.selectedCity = value;
      this.districtList = this.cityList.find(
        (city) => city.value === value
      )?.children || [];
      this.selectedDistrict = "";
      this.$emit("change", { city: value });
    },
    handleDistrictChange(value) {
      this.selectedDistrict = value;
      this.$emit("change", { district: value });
    },
  },
};
</script>

<style scoped>
.region-selector {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.flex-y-center {
  display: flex;
  align-items: center;
  gap: 20rpx;
  justify-content: space-between;
}
</style>