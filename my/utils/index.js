
/**
 * 获取城市列表
 * @return {Promise<array>} 城市列表数据
 */
var app = getApp();
let cityListCache = null; // 添加缓存变量

export function cityList() {
  // 返回Promise对象
  return new Promise((resolve, reject) => {
    // 检查是否有缓存
    if (cityListCache) {
      return resolve(cityListCache);
    }

    app.get('/comm/common/getTreeAreas', {}, function (res2) {
      var newlist = [];
      var areaData = res2.data;
      // 遍历一级数据（省）
      for (let i in areaData) {
        let item1 = areaData[i];
        let newItem1 = {
          text: item1.name,
          value: item1.short_code.toString(),
          children: []
        };
        // 遍历二级数据（市）
        let subList = item1.children;
        for (let j in subList) {
          let item2 = subList[j];
          let newItem2 = {
            text: item2.name,
            value: item2.short_code.toString(),
            children: []
          };
          // 遍历三级数据（区/县）
          let districtList = item2.children;
          if (districtList) {
            for (let k in districtList) {
              let item3 = districtList[k];
              let newItem3 = {
                text: item3.name,
                value: item3.short_code.toString()
              };
              newItem2.children.push(newItem3);
            }
          }
          newItem1.children.push(newItem2);
        }
        newlist.push(newItem1);
      }

      // 缓存数据
      cityListCache = newlist;

      // 成功时调用resolve返回数据
      resolve(newlist);
    }
    );
  });
}
