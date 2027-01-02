/* One share implementation for the catalogue and its independently installed apps. */
(() => {
  'use strict';
  const selector = '[data-demo-share]';
  let dialog;
  const icon = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V3m-5 5 5-5 5 5M5 12v8h14v-8"/></svg>';

  function publicPageUrl() {
    const url = new URL(location.href);
    // Retain known public navigation state, not arbitrary query values or fragments.
    const allowed = new Set(['experiment', 'lang', 'view', 'app', 'tab']);
    for (const key of [...url.searchParams.keys()]) {
      if (!allowed.has(key) || !/^[a-z0-9_-]{1,80}$/i.test(url.searchParams.get(key))) url.searchParams.delete(key);
    }
    url.hash = '';
    url.pathname = url.pathname.replace(/\/index\.html$/, '/');
    return url.href;
  }

  function shareData(button) {
    const id = button.dataset.shareId || document.querySelector('meta[name="sod-app-id"]')?.content;
    const url = button.dataset.shareUrl ? new URL(button.dataset.shareUrl, location.href).href : publicPageUrl();
    const title = button.dataset.shareTitle || document.title;
    return { title, text: id ? 'Salmon of Doubt · App ' + id + ' · ' + title : title, url };
  }

  function getDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'sod-share-dialog';
    dialog.setAttribute('aria-labelledby', 'sod-share-heading');
    dialog.innerHTML = '<div class="sod-share-dialog-inner"><h2 id="sod-share-heading">Share link</h2><p class="sod-share-description"></p><label for="sod-share-url">Link</label><input id="sod-share-url" class="sod-share-url" readonly type="url"><div class="sod-share-dialog-actions"><button type="button" class="sod-share-button" data-copy-link>Copy link</button><button type="button" class="sod-share-button" data-close-share>Close</button></div><p role="status" class="sod-share-status"></p></div>';
    document.body.append(dialog);
    const input = dialog.querySelector('input');
    const status = dialog.querySelector('[role="status"]');
    dialog.querySelector('[data-close-share]').addEventListener('click', () => {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    });
    input.addEventListener('focus', () => input.select());
    dialog.querySelector('[data-copy-link]').addEventListener('click', async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(input.value);
        status.textContent = 'Link copied.';
      } catch {
        input.focus();
        input.select();
        status.textContent = 'Select and copy the link using your device.';
      }
    });
    return dialog;
  }

  function showFallback(data) {
    const modal = getDialog();
    modal.querySelector('.sod-share-description').textContent = data.text;
    modal.querySelector('input').value = data.url;
    modal.querySelector('[role="status"]').textContent = '';
    if (typeof modal.showModal === 'function') {
      if (!modal.open) modal.showModal();
    } else modal.setAttribute('open', '');
    modal.querySelector('input').focus();
  }

  async function share(button) {
    const data = shareData(button);
    if (typeof navigator.share === 'function') {
      try {
        if (!navigator.canShare || navigator.canShare(data)) {
          await navigator.share(data);
          return;
        }
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    showFallback(data);
  }

  function init() {
    // Catalogue, template and apps with a built-in share control provide their own button.
    // Other pages receive one compact, consistently positioned control.
    if (!document.querySelector(selector)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sod-share-button sod-share-floating';
      button.setAttribute('data-demo-share', '');
      button.setAttribute('aria-label', 'Share this app');
      button.innerHTML = icon + '<span>Share</span>';
      document.body.append(button);
    }
    document.addEventListener('click', event => {
      const button = event.target.closest?.(selector);
      if (!button) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      share(button);
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
