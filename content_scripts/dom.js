// 定义命名空间
window.MyExtension = window.MyExtension || {};

MyExtension.injectStyles = injectStyles;
MyExtension.createTimeSlotsList = createTimeSlotsList;
MyExtension.makeDraggable = makeDraggable;
MyExtension.initialize = initialize;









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
    }
    .selected-times {
      margin-top: 5px;
      padding-top: 5px;
      border-top: 1px solid #eee;
      font-size: 11px;
    }
    .selected-times h4 {
      margin: 0 0 3px 0;
      font-size: 12px;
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
  
  // 添加拖拽功能
  makeDraggable(container, header);
  
  return container;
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
