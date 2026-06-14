const statusDot = document.getElementById('statusDot')!;
const statusLabel = document.getElementById('statusLabel')!;
const bossStatusDot = document.getElementById('bossStatusDot')!;
const bossStatusLabel = document.getElementById('bossStatusLabel')!;

chrome.tabs.query({ url: 'http://localhost:3000/*' }, (tabs) => {
  if (tabs.length > 0) {
    statusDot.classList.add('connected');
    statusLabel.textContent = 'WebResume: 已连接';
  } else {
    statusDot.classList.add('disconnected');
    statusLabel.textContent = 'WebResume: 未检测到';
  }
});

chrome.tabs.query({ url: 'https://www.zhipin.com/*' }, (tabs) => {
  if (tabs.length > 0) {
    bossStatusDot.classList.add('connected');
    bossStatusLabel.textContent = 'BOSS直聘: 页面已打开';
  } else {
    bossStatusDot.classList.add('disconnected');
    bossStatusLabel.textContent = 'BOSS直聘: 未打开';
  }
});
