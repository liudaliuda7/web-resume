import { ExtensionMessage } from '../shared/types';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'forward-to-tab') {
    const { tabAction, payload, targetUrl } = message;

    chrome.tabs.query({ url: targetUrl }, (tabs) => {
      if (tabs.length > 0 && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: tabAction, payload }, (response) => {
          sendResponse(response);
        });
      } else {
        chrome.tabs.create({ url: targetUrl }, (tab) => {
          setTimeout(() => {
            if (tab.id) {
              chrome.tabs.sendMessage(tab.id, { type: tabAction, payload }, (response) => {
                sendResponse(response);
              });
            }
          }, 3000);
        });
      }
    });
    return true; // keep channel open for async response
  }

  if (message.type === 'boss-zhipin:fill-resume') {
    chrome.tabs.query({ url: 'https://www.zhipin.com/*' }, (tabs) => {
      if (tabs.length > 0 && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, message, (response) => {
          sendResponse(response);
        });
      } else {
        chrome.tabs.create({ url: 'https://www.zhipin.com/web/geek/resume' }, (tab) => {
          const listener = (tabId: number, info: chrome.tabs.TabChangeInfo) => {
            if (tabId === tab.id && info.status === 'complete') {
              chrome.tabs.onUpdated.removeListener(listener);
              setTimeout(() => {
                chrome.tabs.sendMessage(tabId, message, (response) => {
                  sendResponse(response);
                });
              }, 2000);
            }
          };
          chrome.tabs.onUpdated.addListener(listener);
        });
      }
    });
    return true;
  }
});

chrome.runtime.onInstalled.addListener(() => {
  console.log('WebResume Helper extension installed');
});
