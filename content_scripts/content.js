// 主入口，协调其他模块
(async function () {
  window.MyExtension = window.MyExtension || {};

  MyExtension.initialize();
  MyExtension.initClock();
})();