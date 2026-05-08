"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";

import { GA_MEASUREMENT_ID, META_PIXEL_ID } from "@/lib/analytics";
import {
  DEFAULT_CONSENT,
  getConsentForAnalytics,
  subscribeToConsent,
  type CookieConsent,
} from "@/lib/consent";

function getServerSnapshot(): CookieConsent {
  return DEFAULT_CONSENT;
}

export default function Analytics() {
  const consent = useSyncExternalStore(
    subscribeToConsent,
    getConsentForAnalytics,
    getServerSnapshot,
  );

  const loadGA = Boolean(GA_MEASUREMENT_ID && consent.analytics);
  const loadMeta = Boolean(META_PIXEL_ID && consent.marketing);

  return (
    <>
      {loadGA ? (
        <>
          <Script
            id="ga4-lib"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script
            id="ga4-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`,
            }}
          />
        </>
      ) : null}
      {loadMeta ? (
        <Script
          id="meta-pixel-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`,
          }}
        />
      ) : null}
    </>
  );
}
