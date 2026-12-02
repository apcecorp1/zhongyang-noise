(function () {
  'use strict';

  var config = window.ZY_CONTACT_TRACKING || {};
  // An unfinished configuration stays inactive and never interferes with links.
  if (!/^AW-\d+$/.test(config.adsId || '') ||
      !/^[A-Za-z0-9_-]+$/.test(config.phoneLabel || '') ||
      !/^[A-Za-z0-9_-]+$/.test(config.lineLabel || '') ||
      window.__zyContactTrackingLoaded) return;
  window.__zyContactTrackingLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', config.adsId, {
    allow_ad_personalization_signals: false
  });

  if (!document.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]')) {
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(config.adsId);
    document.head.appendChild(tag);
  }

  var lastLink = null;
  var lastClickAt = 0;
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || (typeof event.button === 'number' && event.button !== 0)) return;
    var target = event.target;
    if (target && target.nodeType === 3) target = target.parentElement;
    var link = target && target.closest ? target.closest('a[href]') : null;
    if (!link) return;

    var href = link.getAttribute('href') || '';
    var label;
    if (/^tel:/i.test(href)) {
      label = config.phoneLabel;
    } else {
      var destination;
      try { destination = new URL(href, window.location.href); } catch (error) { return; }
      if (destination.protocol !== 'https:' ||
          ['line.me', 'lin.ee', 'liff.line.me'].indexOf(destination.hostname.toLowerCase()) === -1) return;
      label = config.lineLabel;
    }

    var now = Date.now();
    if (lastLink === link && now - lastClickAt < 750) return;
    lastLink = link;
    lastClickAt = now;

    var originalTarget = (link.getAttribute('target') || '').toLowerCase();
    var delayNavigation = event.cancelable &&
      !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey &&
      (!originalTarget || originalTarget === '_self');
    var resumed = false;
    function resume() {
      if (!resumed && delayNavigation) {
        resumed = true;
        window.location.assign(href);
      }
    }
    if (delayNavigation) {
      event.preventDefault();
      // Keep telephone/LINE working even when Google is slow or blocked.
      window.setTimeout(resume, 800);
    }
    try {
      window.gtag('event', 'conversion', {
        send_to: config.adsId + '/' + label,
        event_callback: resume,
        event_timeout: 800
      });
    } catch (error) {
      resume();
    }
  }, true);
}());
