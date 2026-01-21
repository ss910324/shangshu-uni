<template>
	<view class="address-page">
		<!-- 空状态 -->
		<view v-if="!loading && addresses.length === 0" class="empty">
			<text>暂无收货地址，点击下方按钮新增</text>
		</view>

		<!-- 地址列表 -->
		<scroll-view scroll-y class="list-wrapper" v-if="addresses.length">
			<view class="addr-item" v-for="(item, i) in addresses" :key="item.id" @tap.stop="selectAddress(item)">
				<view class="top-line">
					<text class="name">{{ item.receiver_name || item.name || '未命名' }}</text>
					<text class="mobile">{{ formatMobile(item.receiver_phone || item.receiver_mobile) }}</text>
					<view class="tags">
						<text v-if="item.is_default" class="tag tag-default">默认</text>
					</view>
				</view>
				<view class="addr-text">
					<text>{{ composeArea(item) }} {{ item.detail_address || '' }}</text>
				</view>
				<view class="ops-row">
					<view>
						<button class="mini-btn" @tap.stop="setDefault(item)" v-if="!item.is_default">设默认</button>
					</view>
					<view class="btns">
						<button class="mini-btn" @tap.stop="startEdit(item)">修改</button>
						<button class="mini-btn danger" @tap.stop="remove(item, i)">删除</button>
						<button class="mini-btn" @tap.stop="copy(item)">复制</button>
					</view>
				</view>
			</view>
			<view v-if="loadingMore" class="loading-more">加载中...</view>
		</scroll-view>

		<!-- 底部新增按钮 -->
		<view class="footer-bar">
			<button class="add-btn" @tap="startAdd">新增收货地址</button>
		</view>

		<!-- 编辑 / 新增 弹层 -->
		<view v-if="showEdit" class="edit-mask" @tap="closeEdit">
			<view class="edit-sheet" @tap.stop>
				<view class="sheet-header">
					<text>{{ editForm.id ? '编辑地址' : '新增地址' }}</text>
					<uni-icons type="closeempty" size="20" @tap="closeEdit" />
				</view>
				<view class="sheet-body">
					<view class="form-item">
						<text class="label">收件人</text>
						<input class="ipt" v-model.trim="editForm.receiver_name" placeholder="姓名" />
					</view>
					<view class="form-item">
						<text class="label">手机</text>
						<input class="ipt" v-model.trim="editForm.receiver_phone" placeholder="手机号" type="number" />
					</view>
					<view class="form-item">
						<text class="label">地区</text>
						<view class="region-display">
							<uni-data-select v-model="editForm.province_id" :clear="false" :localdata="provinces" @change="selectProvince">	
							</uni-data-select>
							<uni-data-select v-model="editForm.city_id" :clear="false" :localdata="cities" @change="selectCity">
							</uni-data-select>
							<uni-data-select v-model="editForm.county_id" :clear="false" :localdata="districts" @change="selectDistrict">
							</uni-data-select>
						</view>
					</view>
					<view class="form-item">
						<text class="label">详细地址</text>
						<textarea class="ta" v-model.trim="editForm.detail_address" placeholder="街道/门牌号" />
					</view>
					<view class="form-item row">
						<label class="check-wrap small" @tap="editForm.is_default = !editForm.is_default">
							<checkbox :checked="editForm.is_default" style="transform:scale(0.7)" />
							<text>设为默认</text>
						</label>
					</view>
				</view>
				<view class="sheet-footer">
					<button class="save-btn" @tap="submitEdit" :disabled="saving">{{ saving ? '保存中...' : '保存'
						}}</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
const app = getApp()
import { aesEncrypt, aesDecrypt } from '@/utils/common.js';
import { addressListApi, areaListApi, createAddressApi, updateAddressApi, deleteAddressApi, setDefaultAddressApi } from '../../api/jdShopApi'
export default {
	data() {
		return {
			loading: false,
			loadingMore: false,
			addresses: [],
			page: 1,
			pageSize: 20,
			hasMore: true,
			showEdit: false,
			saving: false,
			user_id: '',
			editForm: {
				user_id: '',
				receiver_name: '',
				receiver_phone: '',
				detail_address: '',
				is_default: false,
				province_id: '',
				province_name: '',
				city_id: '',
				city_name: '',
				county_id: '',
				county_name: '',
			},
			// 省市区三级联动数据
			showRegion: false,
			provinces: [],
			cities: [],
			districts: [],
			loadingRegion: false,
			regionCache: { provinces: null, cities: {}, districts: {} }
		}
	},
	onLoad() {
		this.user_id = uni.getStorageSync('user_info').id || ''
		this.fetchList(true)
 this.fetchProvinces()

	},
	methods: {
		// 选中地址并返回到商品详情页
		selectAddress(item) {
			// 1. 存入本地缓存
			uni.setStorageSync('selected_address', item)
			// 2. 返回上一页（详情页）
			uni.navigateBack()
		},
		// 组装地区文案
		composeArea(a) {
			if (!a) return ''
			const parts = [a.province_name, a.city_name, a.county_name].filter(Boolean)
			return parts.join(' ')
		},
		// 显示地区选择器
		fetchProvinces(data) {
			if (this.loadingRegion) return
			this.loadingRegion = true
			areaListApi(data).then(res => {
				this.loadingRegion = false
				const resData = res.data || []
				console.log(resData, 'resData');

				const list = resData
				if (data && data.area_level === 2) {
					this.cities = list.map(item => {return {value: item.id,text: item.name}})
					this.regionCache.cities[data.jd_area_id] = list.map(item => {return {value: item.id,text: item.name}})
					return
				}
				if (data && data.area_level === 3) {
					this.districts = list.map(item => {return {value: item.id,text: item.name}})
					this.regionCache.districts[data.jd_area_id] = list.map(item => {return {value: item.id,text: item.name}})
					return
				}
				if (!data || data.area_level === 1) {
					this.provinces = list.map(item => {return {value: item.id,text: item.name}})
					this.regionCache.provinces = list.map(item => {return {value: item.id,text: item.name}})
				}
			}).catch(() => { this.loadingRegion = false })
		},
		// 选择省市区
		selectProvince(p) {
			this.editForm.province_id = p
			this.editForm.province_name = this.provinces.find(item => item.value === p)?.text || ''
			// reset lower levels
			this.editForm.city_id = ''
			this.editForm.city_name = ''
			this.editForm.county_id = ''
			this.editForm.county_name = ''
			this.cities = []
			this.districts = []
			console.log(p,'33');
			const params={
				area_level: 2,
				jd_area_id: p
			}
			this.fetchProvinces(params)
		},
		// 选择省市区
		selectCity(c) {
			this.editForm.city_id = c
			this.editForm.city_name = this.cities.find(item => item.value === c)?.text || ''
			this.editForm.county_id = ''
			this.editForm.county_name = ''
			this.districts = []
			const params={
				area_level: 3,
				jd_area_id: c
			}
			this.fetchProvinces(params)
		},
		selectDistrict(d) {
			this.editForm.county_id = d
			this.editForm.county_name = this.districts.find(item => item.value === d)?.text || ''
		},
		// 清空省市区选择
		clearRegion() {
			this.editForm.province_id = ''
			this.editForm.city_id = ''
			this.editForm.county_id = ''
			this.editForm.province_name = ''
			this.editForm.city_name = ''
			this.editForm.county_name = ''
		},
		formatMobile(m) {
			if (!m) return ''
			return String(m).replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
		},
		// 拉取列表
		async fetchList(reset = false) {
			if (this.loading) return
			if (reset) {
				this.page = 1
				this.hasMore = true
				this.addresses = []
			}
			if (!this.hasMore) return
			this.loading = true
			try {
				// addressListApi 需 user_id，后端若从 token 推断可为空；这里尝试从全局获得
				const userId = this.user_id || ''
				const res = await addressListApi(userId)
				const raw =res.data || []
				const list = raw.list
				if (list.length < this.pageSize) this.hasMore = false
				this.addresses = this.addresses.concat(list)
				this.page++
			} catch (e) {
				console.log('addressListApi error', e)
				uni.showToast({ title: '地址加载失败', icon: 'none' })
			} finally {
				this.loading = false
			}
		},
		// 设置默认
		async setDefault(item) {
			if (!item.id) return
			try {
				const res = await setDefaultAddressApi(item.id)
				if (res.code === 200) {
					this.addresses.forEach(a => a.is_default = (a.id === item.id))
					uni.showToast({ title: '已设为默认', icon: 'none' })
				} else {
					uni.showToast({ title: res.message || '设置失败', icon: 'none' })
				}
			} catch (e) {
				uni.showToast({ title: '网络异常', icon: 'none' })
			}
		},
		toggleShopDefault(item) {
			if (!item.id) return
			const next = !item.is_cart_default
			app.post('ApiAddress/setCartDefault', { id: item.id, value: next ? 1 : 0 }, (res) => {
				if (res.code === 200 || res.status === 1) {
					this.addresses.forEach(a => a.is_cart_default = (a.id === item.id) ? next : a.is_cart_default)
				} else {
					uni.showToast({ title: res.message || '操作失败', icon: 'none' })
				}
			})
		},
		// 删除
		remove(item, idx) {
			if (!item.id) return
			uni.showModal({
				title: '确认删除',
				content: '删除后无法恢复，确定继续？',
				success: async (r) => {
					if (!r.confirm) return
					try {
						const res = await deleteAddressApi(item.id)
						if (res.code === 200) {
							this.addresses.splice(idx, 1)
							uni.showToast({ title: '已删除', icon: 'none' })
						} else {
							uni.showToast({ title: res.message || '删除失败', icon: 'none' })
						}
					} catch (e) {
						uni.showToast({ title: '网络异常', icon: 'none' })
					}
				}
			})
		},
		copy(item) {
			const txt = `${item.receiver_name} ${item.receiver_mobile}\n${this.composeArea(item)} ${item.detail_address}`
			uni.setClipboardData({ data: txt, success: () => uni.showToast({ title: '已复制', icon: 'none' }) })
		},
		// 新增
		startAdd() {
			this.resetForm()
			this.showEdit = true
		},
		// 编辑
		async startEdit(item) {
			this.editForm = {
				id: item.id,
				receiver_name: item.receiver_name,
				receiver_phone: item.receiver_mobile,
				detail_address: item.detail_address,
				is_default: item.is_default,
				province_id: item.province_id || '',
				city_id: item.city_id || '',
				county_id: item.county_id || '',
				province_name: item.province || item.province_name || '',
				city_name: item.city || item.city_name || '',
				county_name: item.county || item.county_name || ''
			}
			this.fetchProvinces({area_level: 2,jd_area_id: item.province_id })
			const res = await areaListApi({area_level: 3,jd_area_id: item.city_id })
			const resData =res.data || []
			this.districts = resData.map(item => {return {value: item.id,text: item.name}})
			this.showEdit = true
		},
		closeEdit() { if (!this.saving) this.showEdit = false },
		resetForm() {
			this.editForm = { id: '', receiver_name: '', receiver_phone: '', detail_address: '', is_default: false, province_id: '', city_id: '', county_id: '', province_name: '', city_name: '', county_name: '' }
		},
		// 提交新增或编辑
		async submitEdit() {
			if (this.saving) return
			if (!this.editForm.receiver_name || !/^\d{11}$/.test(this.editForm.receiver_phone)) {
				uni.showToast({ title: '请完善姓名与11位手机号', icon: 'none' }); return
			}
			if (!this.editForm.detail_address) { uni.showToast({ title: '请填写详细地址', icon: 'none' }); return }
			if (!this.editForm.province_name || !this.editForm.city_name || !this.editForm.county_name) {
				uni.showToast({ title: '请选择省市区', icon: 'none' }); return
			}
			this.saving = true
			const payload = {
				user_id: this.user_id,
				receiver_name: this.editForm.receiver_name,
				receiver_mobile: this.editForm.receiver_phone,
				province_id: this.editForm.province_id,
				province_name: this.editForm.province_name,
				city_id: this.editForm.city_id,
				city_name: this.editForm.city_name,
				county_id: this.editForm.county_id,
				county_name: this.editForm.county_name,
				detail_address: this.editForm.detail_address,
				is_default: this.editForm.is_default ? 1 : 0,
			}
			try {
				let res
				if (this.editForm.id) {
					res = await updateAddressApi(this.editForm.id, payload)
				} else {
					const userId = this.user_id || ''
					res = await createAddressApi({ ...payload, user_id: userId })
				}
				if (res.code === 200) {
					uni.showToast({ title: '保存成功', icon: 'none' })
					this.showEdit = false
					this.fetchList(true)
				} else {
					uni.showToast({ title: res.message || '保存失败', icon: 'none' })
				}
			} catch (e) {
				uni.showToast({ title: '网络异常', icon: 'none' })
			} finally {
				this.saving = false
			}
		}
	},
	computed: {
		regionText() {
			const e = this.editForm
			const parts = [e.province_name, e.city_name, e.district_name].filter(Boolean)
			return parts.join(' / ')
		}
	}
}
</script>

<style lang="scss" scoped>
.address-page {
	min-height: 100vh;
	background: #f5f5f5;
	padding-bottom: 70px;
}

.nav-bar {
	position: sticky;
	top: 0;
	display: flex;
	align-items: center;
	height: 48px;
	background: #fff;
	padding: 0 12px;
	box-shadow: 0 1px 4px rgba(0, 0, 0, .06);
	z-index: 10;
}

.back {
	width: 32px;
	height: 32px;
	display: flex;
	align-items: center;
	justify-content: center;
}

.nav-title {
	flex: 1;
	text-align: center;
	font-size: 16px;
	font-weight: 600;
}

.list-wrapper {
	max-height: calc(100vh - 120px);
}

.addr-item {
	background: #fff;
	margin: 12px 12px 0;
	padding: 14px 14px 10px;
	border-radius: 12px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, .04);
}

.top-line {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px;
	margin-bottom: 6px;
}

.name {
	font-size: 15px;
	font-weight: 600;
	color: #212121;
}

.mobile {
	font-size: 13px;
	color: #555;
}

.tags {
	display: flex;
	align-items: center;
	gap: 4px;
}

.tag {
	font-size: 11px;
	padding: 2px 4px;
	border-radius: 3px;
	line-height: 1;
}

.tag-default {
	background: #ffecec;
	color: #e60012;
}

.tag-home {
	background: #e8f5ff;
	color: #147cd6;
}

.tag-company {
	background: #e8f0ff;
	color: #4c5fd5;
}

.addr-text {
	font-size: 13px;
	line-height: 1.5;
	color: #333;
	margin-bottom: 4px;
}

.warn {
	font-size: 11px;
	color: #e60012;
	background: #fff5f5;
	padding: 4px 8px;
	border-radius: 4px;
	margin-bottom: 6px;
}

.ops-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 4px;
}

.check-wrap {
	display: flex;
	align-items: center;
	gap: 4px;
}

.ck-text {
	font-size: 12px;
	color: #666;
}

.btns {
	display: flex;
	gap: 6px;
}

.mini-btn {
	font-size: 12px;
	padding: 0 10px;
	height: 24px;
	line-height: 24px;
	background: #f5f5f5;
	color: #333;
	border-radius: 6px;
}

.mini-btn.danger {
	background: #ffecec;
	color: #e60012;
}

.footer-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: #fff;
	padding: 12px;
	box-shadow: 0 -2px 8px rgba(0, 0, 0, .08);
}

.add-btn {
	width: 100%;
	height: 44px;
	line-height: 44px;
	background: linear-gradient(270deg, #e62c3b, #f74352);
	color: #fff;
	border-radius: 8px;
	font-size: 15px;
	font-weight: 600;
}

.empty {
	padding: 60px 20px;
	text-align: center;
	color: #666;
	font-size: 14px;
}

.loading-more {
	text-align: center;
	font-size: 12px;
	color: #999;
	padding: 12px 0;
}

/* 编辑弹层 */
.edit-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, .45);
	z-index: 100;
	display: flex;
	align-items: flex-end;
}

.edit-sheet {
	width: 100%;
	background: #f7f7f7;
	border-top-left-radius: 16px;
	border-top-right-radius: 16px;
	max-height: 80vh;
	animation: sheetUp .22s ease-out;
	display: flex;
	flex-direction: column;
}

.sheet-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 12px 16px;
	font-weight: 600;
	border-bottom: 1px solid #f0f0f0;
}

.sheet-body {
	flex: 1;
	overflow-y: auto;
	padding: 12px 16px 16px;
}

.form-item {
	margin-bottom: 14px;
	display: flex;
	flex-direction: column;
}

.form-item.row {
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
}

.label {
	font-size: 13px;
	color: #666;
	margin-bottom: 6px;
}

.ipt,
.ta {
	width: 100%;
	background: #fff;
	border-radius: 8px;
	padding: 0 12px;
	font-size: 14px;
	box-sizing: border-box;
	height: 80rpx;
}

.ta {
	min-height: 70px;
	padding: 20rpx;
}

.type-select {
	display: flex;
	gap: 10px;
}

.type-opt {
	flex: 0 0 auto;
	padding: 6px 14px;
	background: #fff;
	border-radius: 16px;
	font-size: 13px;
	color: #555;
}

.type-opt.active {
	background: #ffecec;
	color: #e60012;
}

.check-wrap.small {
	font-size: 12px;
	color: #333;
}

.sheet-footer {
	padding: 12px 16px 28px;
}

.save-btn {
	width: 100%;
	height: 42px;
	line-height: 42px;
	background: #e60012;
	color: #fff;
	font-size: 15px;
	font-weight: 600;
	border-radius: 8px;
}

@keyframes sheetUp {
	from {
		transform: translateY(100%);
	}

	to {
		transform: translateY(0);
	}
}

/* 省市区联动弹层 */
.region-display {
	display: flex;
	align-items: center;
	justify-content: space-between;
	border-radius: 8px;
	gap: 20rpx;
	height: 42px;
}

.region-text {
	font-size: 14px;
	color: #212121;
}

.placeholder {
	font-size: 14px;
	color: #999;
}

.region-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, .45);
	z-index: 120;
	display: flex;
	align-items: flex-end;
}

.region-sheet {
	width: 100%;
	background: #fff;
	border-top-left-radius: 16px;
	border-top-right-radius: 16px;
	max-height: 70vh;
	display: flex;
	flex-direction: column;
	animation: sheetUp .22s ease-out;
}

.region-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 12px 16px;
	border-bottom: 1px solid #f0f0f0;
	font-weight: 600;
}

.region-body {
	flex: 1;
	display: flex;
}

.col {
	flex: 1;
	border-right: 1px solid #f5f5f5;
}

.col:last-child {
	border-right: none;
}

.opt {
	padding: 10px 14px;
	font-size: 14px;
	color: #333;
}

.opt.active {
	background: #ffecec;
	color: #e60012;
}

.region-footer {
	padding: 10px 16px;
}

.region-clear {
	font-size: 12px;
	color: #e60012;
}
</style>
