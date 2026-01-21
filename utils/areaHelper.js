// 省市区工具：获取树 + 名称转 code

export function loadAreaTree(app) {
	return new Promise((resolve, reject) => {
		if (!app || typeof app.get !== 'function') {
			reject(new Error('loadAreaTree: app.get not available'))
			return
		}
		app.get('/comm/common/getTreeAreas', {}, (res) => {
			const list = res && Array.isArray(res.data) ? res.data : []
			resolve(list)
		}, (err) => {
			reject(err)
		})
	})
}

function normalizeAreaName(name) {
	return String(name || '')
		.trim()
		.replace(/\s+/g, '')
		.replace(/(省|市|特别行政区|自治区|自治州|地区|盟|区|县|旗)$/g, '')
}

function getNodeName(node) {
	if (!node) return ''
	return (
		node.name ||
		node.label ||
		node.text ||
		node.title ||
		node.areaName ||
		node.cityName ||
		node.provinceName ||
		''
	)
}

function getNodeCode(node) {
	if (!node) return ''
	return (
		node.code ||
		node.short_code ||
		node.value ||
		node.adcode ||
		node.areaCode ||
		node.cityCode ||
		node.provinceCode ||
		node.id ||
		''
	)
}

function getChildren(node) {
	if (!node) return []
	return node.children || node.child || node.list || node.data || []
}

function findChildByName(list, targetName) {
	if (!Array.isArray(list) || !list.length) return null
	const target = normalizeAreaName(targetName)
	if (!target) return null

	for (const node of list) {
		const n = normalizeAreaName(getNodeName(node))
		if (n && n === target) return node
	}
	for (const node of list) {
		const n = normalizeAreaName(getNodeName(node))
		if (!n) continue
		if (n.includes(target) || target.includes(n)) return node
	}
	return null
}

export function resolveAreaCodesFromNames(areList, provinceName, cityName, areaName) {
	const list=['北京市','上海市','天津市','重庆市']
	let city=cityName
	if(list.includes(provinceName)){
		city='市辖区'
	}
	const provinceNode = findChildByName(areList, provinceName)
	const cityNode = findChildByName(getChildren(provinceNode), city)
	const areaNode = findChildByName(getChildren(cityNode), areaName)
	return {
		provinceCode: getNodeCode(provinceNode),
		cityCode: getNodeCode(cityNode),
		districtCode: getNodeCode(areaNode)
	}
}
