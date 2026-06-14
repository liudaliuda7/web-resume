import { ResumeDataForExtension } from '../shared/types';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'boss-zhipin:fill-resume') {
    const resumeData: ResumeDataForExtension = message.payload?.resume;
    if (!resumeData) {
      sendResponse({ success: false, error: 'No resume data provided' });
      return;
    }

    try {
      fillBossZhipinResume(resumeData);
      sendResponse({ success: true, message: 'BOSS直聘简历填写完成' });
    } catch (err: any) {
      sendResponse({ success: false, error: err?.message || '填写失败' });
    }
    return true;
  }

  if (message.type === 'boss-zhipin:check-login') {
    const isLoggedIn = checkLoginStatus();
    sendResponse({ loggedIn: isLoggedIn });
    return;
  }
});

function checkLoginStatus(): boolean {
  const loginBtn = document.querySelector('.btn-login, .unlogin');
  return !loginBtn;
}

function fillBossZhipinResume(data: ResumeDataForExtension): void {
  fillInputBySelector('[name="username"], .geek-name input', data.fullName);
  fillInputBySelector('[name="phone"], .phone-input input', data.phone);
  fillInputBySelector('[name="email"], .email-input input', data.email);

  if (data.summary) {
    fillTextareaBySelector('.advantage-content textarea, [name="advantage"]', data.summary);
  }

  const workExpSection = document.querySelector('.resume-work, .work-experience-section');
  if (workExpSection && data.workExperience.length > 0) {
    data.workExperience.forEach((exp) => {
      const addBtn = workExpSection.querySelector('.add-btn, [ka="add-work"]');
      if (addBtn instanceof HTMLElement) addBtn.click();

      setTimeout(() => {
        fillInputBySelector('.company-name input, [name="company"]', exp.company);
        fillInputBySelector('.position-name input, [name="position"]', exp.position);
        fillTextareaBySelector('.work-desc textarea, [name="content"]', exp.description);
      }, 500);
    });
  }

  const eduSection = document.querySelector('.resume-education, .education-section');
  if (eduSection && data.education.length > 0) {
    data.education.forEach((edu) => {
      const addBtn = eduSection.querySelector('.add-btn, [ka="add-education"]');
      if (addBtn instanceof HTMLElement) addBtn.click();

      setTimeout(() => {
        fillInputBySelector('.school-name input, [name="school"]', edu.institution);
        fillInputBySelector('.major input, [name="major"]', edu.field);
      }, 500);
    });
  }

  console.log('[WebResume Extension] BOSS直聘 resume form filled');
}

function fillInputBySelector(selector: string, value: string): void {
  const el = document.querySelector(selector);
  if (el instanceof HTMLInputElement) {
    setNativeValue(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

function fillTextareaBySelector(selector: string, value: string): void {
  const el = document.querySelector(selector);
  if (el instanceof HTMLTextAreaElement) {
    setNativeValue(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const valueSetter = Object.getOwnPropertyDescriptor(
    Object.getPrototypeOf(element), 'value'
  )?.set;
  if (valueSetter) {
    valueSetter.call(element, value);
  } else {
    element.value = value;
  }
}
