<template>
    <view class="container">
        <!-- 内容区域 -->
        <view class="content" v-if="false">
            <!-- 搜索框 -->
            <view class="search-section">
                <view class="search-box">
                    <view class="form-label">合伙人</view>
                    <input class="search-input" placeholder=" 合伙人手机号" v-model="searchKeyword"
                        placeholder-style="color: #999;" />
                    <button class="search-btn" @click="handleSearch">查询</button>
                </view>
            </view>

            <!-- 表单区域 -->
            <view class="form-section">
                <!-- 分红比例 -->
                <view class="form-item">
                    <view class="form-label">分红比例</view>
                    <input class="form-input" type="number" v-model="profitShareRatio"
                        placeholder-style="color: #999;" />
                    <text class="unit">%</text>
                </view>

                <!-- 缴费金额 -->
                <view class="form-item">
                    <view class="form-label">缴费金额</view>
                    <input class="form-input" type="number" v-model="paymentAmount" placeholder="请输入认缴金额"
                        placeholder-style="color: #999;" />
                    <text class="unit">元</text>
                </view>
            </view>

            <!-- 确认按钮 -->
            <view class="action-section">
                <button class="confirm-btn" @click="handleAddPartner">确认添加</button>
            </view>
        </view>
        <uni-forms ref="applyForm" :modelValue="applyProxyForm">
            <view class="apply_box">
                <view class="apply_item">
                    <view class="fw-bold">联系人姓名 <text class="color-red"> *</text></view>
                    <view class="flex-y-center"><input type="text" name="linkman" v-model="applyProxyForm.name"
                            placeholder="请输入联系人姓名"></input></view>
                </view>
                <view class="apply_item">
                    <view class="fw-bold">联系人电话 <text class="color-red"> *</text></view>
                    <view class="flex-y-center"><input type="text" name="linktel" v-model="applyProxyForm.phone"
                            placeholder="请输入联系电话"></input></view>
                </view>
                <view class="apply_item">
                    <view class="fw-bold">区域 <text class="color-red"> *</text></view>
                    <view class="flex-y-center">
                        <!-- <uni-data-picker class="area-picker" :localdata="citylist" popup-title="请选择区域"
                            @change="cityChange($event, 'area')" :placeholder="'开户地址'">
                            <view class="form-select">
                                <view class="select-txt" :class="{ 'color-999': !applyProxyForm.area }">
                                    {{ applyProxyForm.area ? applyProxyForm.area : '请选择区域' }}</view>
                            </view>
                        </uni-data-picker> -->
                        <RegionSelector class="city-change" :provinceList="citylist" @change="handleRegionChange" />
                    </view>
                </view>
                <!-- 代理选择 -->
                <!-- <view class="apply_item">
                    <view class="fw-bold">区域代理ID <text class="color-red"> *</text></view>
                    <view class="uni-px-5 uni-pb-5">
                        <uni-data-select v-model="applyProxyForm.agent_id" mode="none" :localdata="agentList"
                            placeholder="请选择区域代理ID" @change="selectAgentChange"></uni-data-select>
                    </view>
                </view> -->
            </view>
        </uni-forms>
        <view class="footer-btn">
            <view class="btn-primary submit" @click="subform">提交申请</view>

        </view>
    </view>
</template>

<script>
import { cityList } from '../../utils/index.js'
import {baseURL} from '../../utils/index.js'
import { getAgentList } from '../../utils/postCommonData.js'
import {agentSave} from '../../api/agent.js'
import RegionSelector from "@/components/RegionSelector/index.vue";
const app = getApp();
export default {
    components: {
	    RegionSelector, // 注册子组件
	},
    data() {
        return {
            searchKeyword: '',
            profitShareRatio: '20', // 默认分红比例20%
            paymentAmount: '',
            baseURL: baseURL,
            agentList: [],
            applyProxyForm: {
                name: '',
                phone: '',
                area: '',
                province_code: '',
                city_code: '',
                district_code: '',
                agent_id: ''
            },
            citylist: [],
            rules: {
                name: [
                    { required: true, message: '请输入联系人姓名', trigger: 'blur' }
                ],
                phone: [
                    { required: true, message: '请输入联系电话', trigger: 'blur' },
                    {
                        validator: (rule, value, callback) => {
                            if (!validatePhone(value)) {
                                callback(new Error('请输入正确的联系电话'));
                            } else {
                                callback();
                            }
                        },
                        trigger: 'blur'
                    }
                ],
                area: [
                    { required: true, message: '请选择区域', trigger: 'change' }
                ],
                agent_id: [
                    { required: true, message: '请选择区域代理ID', trigger: 'change' }
                ]
            }
        }
    },
    onLoad() {
        this.fetchCityList();
    },
    methods: {
        async fetchCityList() {
            try {
                this.citylist = await cityList();
            } catch (error) {
                console.error('获取城市列表失败:', error);
            }
        },
       async cityChange(e) {
    let that = this;
    let area = e.detail.value;
    
    // 构建完整的地区显示文本（支持2级或3级）
    let areaText = '';
    if (area.length >= 2) {
        areaText = area[0].text + '/' + area[1].text;
        if (area.length >= 3) {
            areaText += '/' + area[2].text;
        }
    }
    
    that.applyProxyForm.area = areaText;
    that.applyProxyForm.province_code = area[0]?.value || '';
    that.applyProxyForm.city_code = area[1]?.value || '';
    // 添加区/县代码（如果存在）
    that.applyProxyForm.district_code = area[2]?.value || '';
    
    try {
        const agentList = await getAgentList({
            type: 2,
            province_code: that.applyProxyForm.province_code,
            city_code: that.applyProxyForm.city_code
        });
        console.log(agentList.list,123123);
        
        that.agentList = agentList.list.map(item => {
            return {
                text: item.name,
                value: item.id
            }
        })
    } catch (error) {
        console.error('获取代理列表失败:', error);
    }
},
        handleRegionChange({ province, city, district }) {
	console.log({ province, city, district },11111111);
      if (province !== undefined) {
        this.applyProxyForm.province_code = province;
      }
      if (city !== undefined) {
        this.applyProxyForm.city_code = city;
      }
      if (district !== undefined) {
        this.applyProxyForm.district_code = district;
      }
    },
        subform() {
            let that = this;
            let validFields = ['name', 'phone', 'area', 'agent_id'];   
            console.log(that.applyProxyForm,12123)
            this.$refs.applyForm.validate(validFields, (err, applyProxyForm) => {
                if (!err) {
                    console.log('success', applyProxyForm)
                }
                agentSave(that.applyProxyForm).then(res => {
                    if (res.code == 200) {
                        uni.showToast({
                            title: '添加成功',
                            icon: 'success'
                        });
                        setTimeout(() => {
                           uni.navigateTo({ url: '/pagesBusiness/regionalAgent/partner/index'})
                        }, 1000);
                    } else {
                        uni.showToast({
                            title: res.message,
                            icon: 'none'
                        });
                    }
                }).catch(err => {
                    console.log(err,12312222);
                    
                    uni.showToast({
                        title:err.message || '添加失败',
                        icon: 'none'
                    });
                });
            })
        },

        // 搜索合伙人
        handleSearch() {
            if (!this.searchKeyword.trim()) {
                uni.showToast({
                    title: '请输入搜索关键词',
                    icon: 'none'
                })
                return
            }

            // 这里可以实现搜索逻辑，调用API或查询本地数据
            console.log('搜索关键词:', this.searchKeyword)
            // 模拟搜索成功
            // 实际应用中可以根据搜索结果填充表单数据
        },

        // 添加合伙人
        handleAddPartner() {
            // 表单验证
            if (!this.searchKeyword.trim()) {
                uni.showToast({
                    title: '请先搜索合伙人',
                    icon: 'none'
                })
                return
            }

            if (!this.profitShareRatio || isNaN(this.profitShareRatio) || this.profitShareRatio <= 0 || this.profitShareRatio > 100) {
                uni.showToast({
                    title: '请输入有效的分红比例(1-100%)',
                    icon: 'none'
                })
                return
            }

            if (!this.paymentAmount || isNaN(this.paymentAmount) || this.paymentAmount <= 0) {
                uni.showToast({
                    title: '请输入有效的缴费金额',
                    icon: 'none'
                })
                return
            }

            // 这里可以实现添加合伙人的逻辑，调用API
            console.log('添加合伙人数据:', {
                partnerInfo: this.searchKeyword,
                profitShareRatio: this.profitShareRatio,
                paymentAmount: this.paymentAmount
            })

            // 模拟添加成功
            uni.showToast({
                title: '添加成功',
                icon: 'success'
            })

            // 延迟返回上一页
            setTimeout(() => {
                this.goBack()
            }, 1500)
        }
    }
}
</script>

<style lang="scss" scoped>
@import '../../static/style/common.css';

/* 全局样式重置 */
page {
    background-color: #f7f7f7;
}

.container {
    width: 100%;
    min-height: 100vh;
}


/* 内容区域 */
.content {
    padding: 20rpx 30rpx;
}

/* 搜索区域 */
.search-section {
    margin-bottom: 20rpx;
}

.search-box {
    display: flex;
    align-items: center;
    padding: 20rpx;
    border-radius: 16rpx;
    opacity: 1;
    background: #ffffff;
}

.search-input {
    flex: 1;
    height: 54rpx;
    font-size: 28rpx;
    color: #333;
}
.city-change{
	width: 100%;
}
.search-btn {
    width: 100rpx;
    height: 54rpx;
    border-radius: 8rpx;
    opacity: 1;
    border: 2rpx solid #e0e0e0;
    line-height: 52rpx;
}

/* 表单区域 */
.form-section {
    margin-bottom: 50rpx;
}

.form-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
    padding: 20rpx;
    border-radius: 16rpx;
    background: #ffffff;
}

.form-label {
    font-size: 30rpx;
    color: #333;
    width: 170rpx;
}

.form-input {
    width: 300rpx;
    font-size: 30rpx;
    color: #333;
    flex: 1;
}

.unit {
    margin-left: 10rpx;
    font-size: 28rpx;
    color: #212121;
}

/* 操作按钮 */
.action-section {
    padding: 0 30rpx;
}

.confirm-btn {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    font-size: 32rpx;
    color: #fff;
    background-color: #E61C2C;
    border-radius: 44rpx;
    margin: 0;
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
</style>