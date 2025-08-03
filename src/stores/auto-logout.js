// /auto-logout.js

/**
 * 设置自动登出监听器
 * @param {number} timeout - 超时时间，单位毫秒，默认 1 小时
 * @param {Function} onTimeout - 超时回调函数
 */
export function setupAutoLogout(timeout = 3600 * 1000, onTimeout) {
  let timer = null;

  const resetTimer = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      onTimeout(); // 超时回调
    }, timeout);
  };

  const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];

  const start = () => {
    resetTimer();
    events.forEach(evt => window.addEventListener(evt, resetTimer));
  };

  const stop = () => {
    if (timer) clearTimeout(timer);
    events.forEach(evt => window.removeEventListener(evt, resetTimer));
  };

  return { start, stop };
}
