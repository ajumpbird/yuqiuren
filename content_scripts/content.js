// 主入口，协调其他模块
(function () {
  window.MyExtension = window.MyExtension || {};
  console.log('内容脚本初始化');

  MyExtension.initialize();
})();