/* Booking and phone clicks indicate intent, not a completed appointment or call.
   GA4 events: phone_click (tel: links) and booking_click (GoHighLevel booking widget links).
   call_click is still sent alongside phone_click so existing GA4 reports and key events keep working;
   drop it once phone_click is marked as a key event in GA4. */
(function () {
  'use strict';
  if (window.sfmClickTrackingInstalled) return;
  window.sfmClickTrackingInstalled = true;

  document.addEventListener('click', function (event) {
    var target = event.target;
    var link = target && target.closest ? target.closest('a[href]') : null;
    if (!link) return;
    var destination;
    try { destination = new URL(link.href, window.location.href); } catch (_) { return; }
    var isPhone = destination.protocol === 'tel:';
    var isBooking = destination.protocol === 'https:' &&
      destination.hostname === 'link.salesfunnelmarketing.us' &&
      /^\/widget\/bookings?\//.test(destination.pathname);
    if (!isPhone && !isBooking) return;

    var parameters = {
      page_path: window.location.pathname,
      cta_location: link.getAttribute('data-cta-location') ||
        (link.closest('nav') ? 'navigation' : link.closest('footer') ? 'footer' : 'body'),
      transport_type: 'beacon',
      send_to: ['G-CDLWCX753N', 'G-41WDXQSBD3']
    };
    // Never send query strings, contact form fields, or visitor details.
    if (isBooking) parameters.link_url = destination.origin + destination.pathname;
    if (window.location.pathname.replace(/\.html$/, '') === '/sfm-homebuilders') {
      parameters.page_category = 'homebuilders';
    }
    try {
      // Only the live domain reports to GA4, so Netlify previews never reach production data.
      if (typeof window.gtag === 'function' && window.sfmGaLive !== false) {
        if (isPhone) {
          window.gtag('event', 'phone_click', parameters);
          window.gtag('event', 'call_click', parameters);
        } else {
          window.gtag('event', 'booking_click', parameters);
        }
      }
    } catch (_) { /* Tracking must never interrupt navigation. */ }
    try {
      if (typeof window.fbq === 'function') {
        if (isPhone) window.fbq('track', 'Contact', {content_name: 'Phone Click'});
        else window.fbq('trackCustom', 'BookingClick', {content_name: 'Booking Click', cta_location: parameters.cta_location});
      }
    } catch (_) { /* Preserve the user's click if a vendor script fails. */ }
  }, true);
}());
