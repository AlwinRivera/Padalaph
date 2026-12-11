/* PadalaPH telemetry: PostHog (product analytics) + Sentry (error reporting).
   Each one loads only if its key is set in config.js. Never sends QR images,
   QR payloads, account names or typed form values. */
(function () {
  const cfg = window.PADALA_CONFIG || {};
  let phEnabled = false;
  // Always read window.posthog at call time: the loader swaps its stub for the real client.
  const ph = () => (phEnabled ? window.posthog : null);

  // ---- PostHog ----
  if (cfg.posthogKey) {
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister identify alias reset get_distinct_id opt_out_capturing opt_in_capturing has_opted_out_capturing".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(cfg.posthogKey, {
      api_host: cfg.posthogHost || 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: true,
      autocapture: false,
      disable_session_recording: true,
      mask_all_text: true,
      mask_all_element_attributes: true
    });
    phEnabled = true;
  }

  // ---- Sentry (Loader Script) ----
  if (cfg.sentryLoaderUrl) {
    window.sentryOnLoad = function () {
      window.Sentry.init({
        environment: location.hostname === 'padalaph.net' ? 'production' : 'preview',
        tracesSampleRate: 0,
        sendDefaultPii: false,
        ignoreErrors: ['ResizeObserver loop', 'Non-Error promise rejection captured']
      });
    };
    const s = document.createElement('script');
    s.src = cfg.sentryLoaderUrl;
    s.crossOrigin = 'anonymous';
    s.async = true;
    document.head.appendChild(s);
  }

  // ---- Public API used by the pages ----
  window.T = {
    track(event, props) {
      try { const p = ph(); if (p) p.capture(event, props || {}); } catch (e) {}
    },
    identify(userId, props) {
      try { const p = ph(); if (p) p.identify(userId, props || {}); } catch (e) {}
      try { if (window.Sentry && window.Sentry.setUser) window.Sentry.setUser({ id: userId }); } catch (e) {}
    },
    reset() {
      try { const p = ph(); if (p) p.reset(); } catch (e) {}
      try { if (window.Sentry && window.Sentry.setUser) window.Sentry.setUser(null); } catch (e) {}
    },
    error(err, context) {
      try { if (window.Sentry && window.Sentry.captureException) window.Sentry.captureException(err, { extra: context || {} }); } catch (e) {}
    }
  };
})();
