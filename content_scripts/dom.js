// 定义命名空间
window.MyExtension = window.MyExtension || {};

MyExtension.injectStyles = injectStyles;
MyExtension.createTimeSlotsList = createTimeSlotsList;
MyExtension.handleScheduledAction = handleScheduledAction;
MyExtension.handleManualAction = handleManualAction;
MyExtension.makeDraggable = makeDraggable;
MyExtension.initialize = initialize;
MyExtension.createCompactClock = createCompactClock;
MyExtension.updateClock = updateClock;
MyExtension.setupDragging = setupDragging;
MyExtension.initClock = initClock;
MyExtension.totalChecked = 0; // 全局变量，用于存储选中的时间段数量
MyExtension.selectedTimes = []; // 全局变量，用于存储选中的时间段
MyExtension.companionNo = 1;
MyExtension.venueNo = 1;

MyExtension.refreshCount = 0; // 刷新次数
MyExtension.companionCount = 0; // 点击同伴次数
MyExtension.payCount = 0; // 点击支付次数






// 创建样式
function injectStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .time-slots-container {
      font-family: Arial, sans-serif;
      width: 220px;
      margin: 0;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      background-color: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      position: fixed;
      top: 10px;
      right: 10px;
      z-index: 10000;
      font-size: 12px;
      transition: height 0.3s;
    }
    .time-slots-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: move;
      padding-bottom: 5px;
      border-bottom: 1px solid #eee;
      margin-bottom: 5px;
    }
    .time-slots-container h3 {
      color: #333;
      margin: 0;
      font-size: 14px;
      user-select: none;
    }
    .header-buttons {
      display: flex;
      gap: 5px;
    }
    .collapse-button, .close-button {
      background: none;
      border: none;
      font-size: 14px;
      cursor: pointer;
      color: #666;
      padding: 0;
      width: 16px;
      height: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 2px;
    }
    .collapse-button:hover, .close-button:hover {
      background-color: #f0f0f0;
    }
    .time-slots-content {
      overflow: hidden;
      transition: max-height 0.3s ease;
    }
    .time-slots-collapsed .time-slots-content {
      max-height: 0px !important;
    }
    .time-slots-list {
      list-style-type: none;
      padding: 0;
      margin: 0;
      max-height: 250px;
      overflow-y: auto;
    }
    .time-slots-row {
      display: flex;
      margin: 2px 0;
    }
    .time-slots-list li {
      width: 50%;
      padding: 3px;
      border-radius: 2px;
    }
    .time-slots-list li:hover {
      background-color: #f5f5f5;
    }
    .checkbox-container {
      display: flex;
      align-items: center;
    }
    .time-slot-checkbox {
      margin-right: 5px;
      width: 14px;
      height: 14px;
    }
    .time-slot-label {
      cursor: pointer;
      font-size: 12px;
      white-space: nowrap;
    }
    .input-row {
      display: flex;
      align-items: center;
      margin: 8px 0;
      padding-top: 5px;
      border-top: 1px solid #eee;
      justify-content: space-between;
    }
    .input-group {
      display: flex;
      align-items: center;
    }
    .input-label {
      font-size: 12px;
      margin-right: 5px;
    }
    .number-input {
      width: 30px;
      padding: 2px 4px;
      border: 1px solid #ccc;
      border-radius: 3px;
      font-size: 12px;
    }
    .action-buttons {
      display: flex;
      justify-content: space-between;
      margin-top: 8px;
    }
    .action-button {
      background-color: #f0f0f0;
      border: 1px solid #ddd;
      border-radius: 3px;
      padding: 4px 8px;
      font-size: 12px;
      cursor: pointer;
      transition: background-color 0.2s;
      flex: 1;
      margin: 0 3px;
      text-align: center;
    }
    .action-button:first-child {
      margin-left: 0;
    }
    .action-button:last-child {
      margin-right: 0;
    }
    .action-button:hover {
      background-color: #e0e0e0;
    }
    .action-button:active {
      background-color: #d0d0d0;
    }
  `;
  document.head.appendChild(style);
}

// 创建时间段选择列表
function createTimeSlotsList() {
  // 创建容器
  const container = document.createElement('div');
  container.className = 'time-slots-container';

  // 创建头部区域
  const header = document.createElement('div');
  header.className = 'time-slots-header';

  // 添加标题
  const title = document.createElement('h3');
  title.textContent = '选择时间段';
  header.appendChild(title);

  // 添加按钮容器
  const headerButtons = document.createElement('div');
  headerButtons.className = 'header-buttons';

  // 添加折叠按钮
  const collapseButton = document.createElement('button');
  collapseButton.className = 'collapse-button';
  collapseButton.textContent = '−';
  collapseButton.title = '折叠/展开';
  headerButtons.appendChild(collapseButton);

  header.appendChild(headerButtons);
  container.appendChild(header);

  // 创建内容区域
  const content = document.createElement('div');
  content.className = 'time-slots-content';
  container.appendChild(content);

  // 创建列表
  const timeSlotsList = document.createElement('div');
  timeSlotsList.className = 'time-slots-list';
  content.appendChild(timeSlotsList);

  // 创建从08:00到21:00的时间段
  const startHour = 8;
  const endHour = 21;

  // 创建两列布局
  const rowsCount = Math.ceil((endHour - startHour) / 2);

  for (let i = 0; i < rowsCount; i++) {
    const row = document.createElement('div');
    row.className = 'time-slots-row';
    timeSlotsList.appendChild(row);

    // 每行两个时间段
    for (let j = 0; j < 2; j++) {
      const hour = startHour + i + j * rowsCount;
      if (hour >= endHour) continue;

      // 格式化时间
      const startTime = hour.toString().padStart(2, '0') + ':00';
      const endTime = (hour + 1).toString().padStart(2, '0') + ':00';
      const timeSlot = `${startTime}-${endTime}`;

      // 创建列表项
      const li = document.createElement('li');

      // 创建复选框容器
      const checkboxContainer = document.createElement('div');
      checkboxContainer.className = 'checkbox-container';

      // 创建复选框
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'time-slot-checkbox';
      checkbox.id = `time-${hour}`;
      checkbox.value = timeSlot;

      checkbox.addEventListener('change', function () {
        if (this.checked) {
          if (MyExtension.totalChecked >= 2) {
            this.checked = false; // 超过限制，取消选中
            alert('最多只能选择两个时间段！');
            return;
          }
          MyExtension.totalChecked += 1; // 更新全局变量
          MyExtension.selectedTimes.push(timeSlot); // 更新全局变量
          // console.log('selectedTimes:', MyExtension.selectedTimes);
        } else {
          MyExtension.totalChecked -= 1; // 更新全局变量
          const index = MyExtension.selectedTimes.indexOf(timeSlot);
          if (index > -1) {
            MyExtension.selectedTimes.splice(index, 1); // 移除取消选中的时间段
          }
          // console.log('selectedTimes:', MyExtension.selectedTimes);
        }
      });

      if (startTime === '09:00' || startTime === '10:00') {
        // console.log('默认选中时间段:', timeSlot);
        checkbox.checked = true; // 默认选中9:00-10:00和10:00-11:00
        MyExtension.totalChecked += 1; // 更新全局变量
        MyExtension.selectedTimes.push(timeSlot); // 更新全局变量
        // console.log('selectedTimes:', MyExtension.selectedTimes);
      }

      // 创建标签
      const label = document.createElement('label');
      label.className = 'time-slot-label';
      label.htmlFor = `time-${hour}`;
      label.textContent = timeSlot;

      // 添加到容器
      checkboxContainer.appendChild(checkbox);
      checkboxContainer.appendChild(label);
      li.appendChild(checkboxContainer);
      row.appendChild(li);
    }
  }

  // 创建输入框行
  const inputRow = document.createElement('div');
  inputRow.className = 'input-row';

  // 创建同伴输入组
  const companionGroup = document.createElement('div');
  companionGroup.className = 'input-group';

  const companionLabel = document.createElement('label');
  companionLabel.className = 'input-label';
  companionLabel.textContent = '同伴:';
  companionLabel.htmlFor = 'companion-input';
  companionGroup.appendChild(companionLabel);

  const companionInput = document.createElement('input');
  companionInput.type = 'number';
  companionInput.className = 'number-input';
  companionInput.id = 'companion-input';
  companionInput.value = '1';
  companionInput.min = '1';
  companionGroup.appendChild(companionInput);

  inputRow.appendChild(companionGroup);

  // 创建场地输入组
  const venueGroup = document.createElement('div');
  venueGroup.className = 'input-group';

  const venueLabel = document.createElement('label');
  venueLabel.className = 'input-label';
  venueLabel.textContent = '场地:';
  venueLabel.htmlFor = 'venue-input';
  venueGroup.appendChild(venueLabel);

  const venueInput = document.createElement('input');
  venueInput.type = 'number';
  venueInput.className = 'number-input';
  venueInput.id = 'venue-input';
  venueInput.value = '1';
  venueInput.min = '1';
  venueInput.max = '5';
  venueGroup.appendChild(venueInput);

  inputRow.appendChild(venueGroup);

  content.appendChild(inputRow);

  // 创建动作按钮区域
  const actionButtonsContainer = document.createElement('div');
  actionButtonsContainer.className = 'action-buttons';

  const scheduledButton = document.createElement('button');
  scheduledButton.className = 'action-button';
  scheduledButton.textContent = '定时';
  scheduledButton.addEventListener('click', () => {
    handleScheduledAction(container);
  });
  actionButtonsContainer.appendChild(scheduledButton);

  const manualButton = document.createElement('button');
  manualButton.className = 'action-button';
  manualButton.textContent = '手动';
  manualButton.addEventListener('click', () => {
    handleManualAction(container);
  });
  actionButtonsContainer.appendChild(manualButton);

  content.appendChild(actionButtonsContainer);

  // 添加到页面
  document.body.appendChild(container);

  // 设置内容区域的高度，以便动画效果
  const contentHeight = content.scrollHeight;
  content.style.maxHeight = contentHeight + 'px';

  // 添加折叠功能
  collapseButton.addEventListener('click', () => {
    container.classList.toggle('time-slots-collapsed');
    if (container.classList.contains('time-slots-collapsed')) {
      collapseButton.textContent = '+';
    } else {
      collapseButton.textContent = '−';
      // 重新计算内容高度
      content.style.maxHeight = content.scrollHeight + 'px';
    }
  });

  companionInput.addEventListener('input', function () {
    const value = parseInt(this.value, 10);
    MyExtension.companionNo = value;
    // console.log('同伴编号:', MyExtension.companionNo);
  });

  venueInput.addEventListener('input', function () {
    const value = parseInt(this.value, 10);
    MyExtension.venueNo = value;
    // console.log('场地编号:', MyExtension.venueNo);
  });

  // 添加拖拽功能
  makeDraggable(container, header);

  return container;
}

// 处理定时动作
function handleScheduledAction() {
  const now = new Date();
  const target = new Date();

  target.setHours(13, 0, 0, 0); // 设置为今天的13:00:00.000

  // 如果当前时间已经超过13:00，就设置为明天的13:00
  if (now > target) {
    // console.log('已经超过目标时间', target.toLocaleString());
    showToast('已超过目标时间', 'warning');
    return;
  }

  const delay = target.getTime() - now.getTime(); // 计算延迟毫秒数

  // console.log(`将在 ${target.toLocaleString()} 执行任务，等待 ${delay} 毫秒`);

  // showToast(`将在 ${target.toLocaleString()} 执行任务，等待 ${delay} 毫秒`);
  // 提示将在多少分多少秒多少毫秒之后执行
  const minutes = Math.floor(delay / 60000);
  const seconds = Math.floor((delay % 60000) / 1000);
  const milliseconds = delay % 1000;
  showToast(`将在 ${minutes} 分 ${seconds} 秒 ${milliseconds} 毫秒后执行任务`);

  setTimeout(() => {
    handleManualAction(); // 执行你的任务
  }, delay);
}

// 处理手动动作
function handleManualAction() {
  clickFreshButton_01();
}

// 添加拖拽功能
function makeDraggable(element, handle) {
  let offsetX = 0, offsetY = 0, mouseX = 0, mouseY = 0;

  handle.addEventListener('mousedown', dragStart);

  function dragStart(e) {
    e.preventDefault();

    // 获取鼠标相对于拖动元素的位置
    const rect = element.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    // 添加事件监听器
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);
  }

  function drag(e) {
    // 计算新位置
    mouseX = e.clientX - offsetX;
    mouseY = e.clientY - offsetY;

    // 保持在窗口内
    const maxX = window.innerWidth - element.offsetWidth;
    const maxY = window.innerHeight - element.offsetHeight;

    mouseX = Math.min(Math.max(0, mouseX), maxX);
    mouseY = Math.min(Math.max(0, mouseY), maxY);

    // 设置新位置
    element.style.left = mouseX + 'px';
    element.style.top = mouseY + 'px';
    element.style.right = 'auto';
  }

  function dragEnd() {
    // 移除事件监听器
    document.removeEventListener('mousemove', drag);
    document.removeEventListener('mouseup', dragEnd);
  }
}

// 初始化
function initialize() {
  // 检查页面上是否已经存在我们的元素
  if (!document.querySelector('.time-slots-container')) {
    injectStyles();
    createTimeSlotsList();
  }
}

// 创建时钟元素
function createCompactClock() {
  // 创建主容器
  const clockContainer = document.createElement('div');
  clockContainer.id = 'draggable-clock-extension';
  clockContainer.style.position = 'fixed';
  clockContainer.style.zIndex = '9999';
  clockContainer.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
  clockContainer.style.padding = '0.1rem 0.1rem';
  clockContainer.style.borderRadius = '1rem';
  clockContainer.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
  clockContainer.style.cursor = 'move';
  clockContainer.style.userSelect = 'none';
  clockContainer.style.fontSize = '0.3rem';
  clockContainer.style.fontFamily = 'monospace';
  clockContainer.style.border = '1px solid rgba(0, 0, 0, 0.1)';

  // 自适应暗模式
  const prefersDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (prefersDarkMode) {
    clockContainer.style.backgroundColor = 'rgba(31, 41, 55, 0.9)'; // 暗色半透明背景
    clockContainer.style.border = '1px solid rgba(255, 255, 255, 0.1)';
  }

  // 添加时间显示
  const timeDisplay = document.createElement('div');
  timeDisplay.id = 'clock-time-display';
  timeDisplay.style.fontWeight = 'bold';
  timeDisplay.style.textAlign = 'center';
  timeDisplay.style.color = prefersDarkMode ? '#93c5fd' : '#2563eb';
  clockContainer.appendChild(timeDisplay);

  return clockContainer;
}

// 更新时间显示
function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  const timeDisplay = document.getElementById('clock-time-display');
  if (timeDisplay) {
    timeDisplay.textContent = `${hours}:${minutes}:${seconds}`;
  }
}

// 设置拖动功能
function setupDragging(element) {
  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  element.addEventListener('mousedown', function (e) {
    isDragging = true;
    offsetX = e.clientX - element.getBoundingClientRect().left;
    offsetY = e.clientY - element.getBoundingClientRect().top;
    element.style.opacity = '0.8';
  });

  document.addEventListener('mousemove', function (e) {
    if (!isDragging) return;

    const newX = e.clientX - offsetX;
    const newY = e.clientY - offsetY;

    // 确保时钟不超出屏幕边界
    const maxX = window.innerWidth - element.offsetWidth;
    const maxY = window.innerHeight - element.offsetHeight;

    element.style.left = `${Math.max(0, Math.min(newX, maxX))}px`;
    element.style.top = `${Math.max(0, Math.min(newY, maxY))}px`;
  });

  document.addEventListener('mouseup', function () {
    if (isDragging) {
      isDragging = false;
      element.style.opacity = '1';
    }
  });
}

// 初始化时钟
function initClock() {
  // 检查是否已经存在时钟元素，避免重复创建
  if (document.getElementById('draggable-clock-extension')) {
    return;
  }

  // 创建和添加时钟元素
  const clock = createCompactClock();
  document.body.appendChild(clock);

  // 设置初始位置（屏幕中央）
  function positionClockInCenter() {
    const centerX = (window.innerWidth - clock.offsetWidth) / 2;
    const centerY = (window.innerHeight - clock.offsetHeight) / 2;
    clock.style.left = `${centerX}px`;
    clock.style.top = `${centerY}px`;
  }

  // 先设置初始位置
  setTimeout(positionClockInCenter, 10); // 短暂延迟确保元素已渲染

  // 窗口大小变化时重新定位
  window.addEventListener('resize', positionClockInCenter);

  // 设置拖动功能
  setupDragging(clock);

  // 立即更新时间并设置定时器
  updateClock();
  setInterval(updateClock, 1000);
}

/**
 * 获取时间段对应的所有元素，比如09:00-10:00
 */
function getElementByTimeText(timeText) {
  let timeTd = Array.from(document.querySelectorAll("tr td")).find(td =>
    td.textContent.trim() === timeText
  );

  if (timeTd) {
    return Array.from(timeTd.parentElement.children)
      .slice(1) // 跳过时间列
      .map(td => td.querySelector(".reserveBlock.position.free"))
      .filter(block => block !== null); // 过滤掉 null，确保有效
  }
  return [];
}

function clickFreshButton_01() {
  const button = document.querySelector('button:has(i.ivu-icon.ivu-icon-md-refresh)');
  if (button) {
    button.click();
    console.log('点击了刷新按钮');
    setTimeout(() => {
      cickRightArrow_02();
    }, 100);
  } else {
    console.log('没有找到刷新按钮');
  }
}

function cickRightArrow_02() {
  const button = document.querySelector('button:has(i.ivu-icon.ivu-icon-ios-arrow-forward)');
  if (button) {
    button.click();
    console.log('点击了右箭头按钮');
    setTimeout(() => {
      selectVenues_03();

    }, 100);
  } else {
    console.log('没有找到右箭头按钮');
  }
}

function selectVenues_03() {
  for (let i = 0; i < MyExtension.selectedTimes.length; i++) {
    const timeText = MyExtension.selectedTimes[i];
    // 根据时间段进行选择
    const venues = getElementByTimeText(timeText);
    // 选中的场地
    let venuesIndex = (MyExtension.venueNo - 1) % 5;
    // if (venuesIndex == 0) {
    //   venuesIndex += 1;
    // }
    const selectedVenue = venues[venuesIndex];

    if (selectedVenue) {
      selectedVenue.click(); // 点击选中场地
      console.log('点击了场地:', selectedVenue, '时间段:', timeText, '场地编号:', venuesIndex);
    } else {
      console.log('没有找到对应的场地:', timeText, '场地编号:', venuesIndex);
      if (MyExtension.refreshCount < 30) {
        // MyExtension.venueNo += 1; // 增加场地编号
        MyExtension.refreshCount += 1; // 增加刷新次数
        // console.log('刷新次数:', MyExtension.refreshCount);
        setTimeout(() => {
          clickFreshButton_01(); // 如果没有找到对应的场地，重新点击刷新按钮
        }, 10);
      }
      return;
    }
  }
  clickAgree_04();
}

function clickAgree_04() {
  const labels = Array.from(document.querySelectorAll('label.ivu-checkbox-wrapper'));
  const targetLabel = labels.find(label => label.textContent.includes('已阅读并同意'));
  if (targetLabel) {
    targetLabel.click(); // 点击同意按钮
    console.log('点击了同意按钮');
    setTimeout(() => {
      clickReserve_05();
    }, 10);
  } else {
    console.log('没有找到同意按钮');
  }
}

function clickReserve_05() {
  const buttons = Array.from(document.querySelectorAll('button.ivu-btn.ivu-btn-primary'));
  const targetButton = buttons.find(button => button.textContent.includes('我要预约'));

  if (targetButton) {
    targetButton.click(); // 点击预约按钮
    console.log('点击了预约按钮');
    setTimeout(() => {
      clickCompanion_06();
    }, 100);
  } else {
    console.log('没有找到预约按钮');
  }
}

function clickCompanion_06() {
  const checkboxs = document.querySelectorAll('label.ivu-checkbox-wrapper.ivu-checkbox-group-item');
  const checkbox = checkboxs[MyExtension.companionNo - 1];
  if (checkbox) {
    checkbox.click(); // 点击同伴按钮
    console.log('点击了同伴按钮');
    setTimeout(() => {
      clickSubmit_07();
    }, 10);
  } else {
    console.log('没有找到同伴按钮');
    if (MyExtension.companionCount < 10) {
      MyExtension.companionCount += 1; // 增加点击次数
      setTimeout(() => {
        clickCompanion_06(); // 如果没有找到同伴按钮，重新点击
      }, 10);
    }
  }
}

function clickSubmit_07() {
  const buttons = Array.from(document.querySelectorAll('button.ivu-btn.ivu-btn-primary'));
  const button = buttons.find(button => button.textContent.includes('提交'));

  if (button) {
    button.click(); // 点击提交按钮
    console.log('点击了提交按钮');
    setTimeout(() => {
      clickPay_08();
    }, 200);
  } else {
    console.log('没有找到提交按钮');
  }
}

function clickPay_08() {
  const buttons = Array.from(document.querySelectorAll('button.ivu-btn.ivu-btn-primary'));
  const button = buttons.find(button => button.textContent.includes('支付'));

  if (button) {
    button.click(); // 点击支付按钮
    console.log('点击了支付按钮');
    setTimeout(() => {
      clickConfirm_09();
    }, 100);
  } else {
    console.log('没有找到支付按钮');
    if (MyExtension.payCount < 10) {
      MyExtension.payCount += 1; // 增加点击次数
      setTimeout(() => {
        clickPay_08(); // 如果没有找到支付按钮，重新点击
      }, 10);
    }
  }
}

function clickConfirm_09() {
  const modal = document.querySelector('.ivu-modal-confirm');
  if (modal) {
    const button = modal.querySelector('.ivu-modal-confirm-footer .ivu-btn-primary');
    if (button) {
      button.click(); // 点击确定按钮
      console.log('点击了确定按钮');
    } else {
      console.log('没有找到确定按钮');
    }
  } else {
    console.log('没有找到确认模态框');
  }

}

// 创建样式
function createToastStyles() {
  const styleElement = document.createElement('style');
  styleElement.id = 'toast-notification-styles';
  styleElement.textContent = `
      .toast-notification {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          padding: 12px 24px;
          border-radius: 6px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
          font-size: 16px;
          font-weight: 500;
          color: white;
          z-index: 99999;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          animation: fadeInOut 1s ease-in-out;
          pointer-events: none;
          text-align: center;
          min-width: 250px;
          max-width: 80%;
      }
      
      .toast-success {
          background-color: rgba(38, 203, 124, 0.95);
          border-left: 4px solid #1ba070;
      }
      
      .toast-warning {
          background-color: rgba(250, 173, 20, 0.95);
          border-left: 4px solid #d48806;
      }
      
      @keyframes fadeInOut {
          0% { opacity: 0; transform: translate(-50%, -60%); }
          15% { opacity: 1; transform: translate(-50%, -50%); }
          85% { opacity: 1; transform: translate(-50%, -50%); }
          100% { opacity: 0; transform: translate(-50%, -40%); }
      }
  `;
  document.head.appendChild(styleElement);
}

// 检查并创建样式
function ensureStylesExist() {
  if (!document.getElementById('toast-notification-styles')) {
    createToastStyles();
  }
}

// 显示提示框
function showToast(message, type = 'success') {
  // 确保样式已创建
  ensureStylesExist();

  // 创建提示框元素
  const toast = document.createElement('div');
  toast.className = `toast-notification toast-${type}`;
  toast.textContent = message;

  // 添加到文档
  document.body.appendChild(toast);

  // 2秒后移除
  setTimeout(() => {
    if (toast && toast.parentNode) {
      document.body.removeChild(toast);
    }
  }, 2000);
}
