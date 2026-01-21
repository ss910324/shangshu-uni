import drawQrcode from './weapp.qrcode.js';
/**
 * 金额转换 分转换成元
 * @param {Object} num
 */
export function formatMoney(num) {
	return (num / 100).toFixed(2);
}

export function nav(lat, lng, name, address) {

	uni.openLocation({
	  latitude: Number(lat),	//维度
	  longitude: Number(lng), //经度
	  name: name,	//目的地定位名称
	  scale: 15,	//缩放比例
	  address: address	//导航详细地址
	})
}

export function getQrcode(text, canvasId) {
	new drawQrcode({
		text,// 这里填写要转换为二维码的字符串
		width: 200, // canvas画布的宽
		height: 200, // canvas画布的高
		padding: 0, // 生成二维码四周自动留边宽度，不传入默认为0
		canvasId,
		// ctx,
		// correctLevel: drawQrcode.CorrectLevel.L, // 二维码可辨识度
		colorDark: "#000000", // 分别为两种交替颜色
		colorLight: "white",
		callback: (res) => {
			// 工具回调数据
			console.log("生成二维码", res)
			// 将图片路径放入data中，显示在wxml的image标签上
			// that.setData({
			// 	imagePath: res.path
			// })
		}
	})
}