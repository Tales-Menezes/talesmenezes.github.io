const productionOrigin = 'https://talesmenezes.com';
const measurementId = 'G-K234ZF408X';
const preferenceKey = 'portfolio.analytics-consent.v1';
const disabledFlag = `ga-disable-${measurementId}`;
const pageTitles = new Map([
    ['/', 'Home'],
    ['/about.html', 'About'],
    ['/projects.html', 'Projects'],
    ['/contact.html', 'Contact'],
    ['/privacy.html', 'Privacy and cookies'],
    ['/404.html', 'Page not found'],
    ['/projects/azure-portfolio.html', 'Azure Portfolio Platform'],
    ['/projects/m365-governance.html', 'Microsoft 365 Governance and Remediation'],
    ['/projects/telephony-provisioning.html', 'Telephony Provisioning Automation'],
    ['/projects/hybrid-autopilot.html', 'Hybrid Autopilot Provisioning Recovery'],
    ['/projects/sharepoint-library-sync.html', 'Automated SharePoint Library Synchronisation'],
    ['/projects/service-desk-ai.html', 'Service Desk AI Knowledge Base']
]);
const contactMethods = new Set(['email', 'linkedin', 'github']);
const githubProfile = 'https://github.com/Tales-Menezes';
const portfolioRepository = `${githubProfile}/talesmenezes.github.io`;
const publicCv = `${productionOrigin}/assets/documents/Tales_Menezes_CV_Public.pdf`;

const isProduction = location.origin === productionOrigin;
initialiseConsent();

function initialiseConsent() {
    const main = document.querySelector('main');
    const settings = document.getElementById('cookie-preferences');
    const pagePath = location.pathname === '/index.html' ? '/' : location.pathname;
    const pageTitle = pageTitles.get(pagePath);
    const referrer = document.referrer ? new URL(document.referrer) : null;
    const safeReferrer = !referrer || (!referrer.search && !referrer.hash &&
        (referrer.pathname === '/' || (referrer.origin === productionOrigin && pageTitles.has(referrer.pathname))));
    let preference;
    let tagRequested = false;
    let tagLoaded = false;
    let tagConfigured = false;
    let banner;

    window[disabledFlag] = true;

    function readPreference() {
        try {
            const saved = localStorage.getItem(preferenceKey);
            return saved === 'accepted' || saved === 'rejected' ? saved : null;
        } catch {
            return preference ?? null;
        }
    }

    function eligiblePage() {
        // Read known page names only. Keep unknown paths and query strings out of the tag.
        return isProduction && Boolean(pageTitle) && safeReferrer && !location.search &&
            (!location.hash || document.getElementById(location.hash.slice(1)) !== null);
    }

    function sendEvent(name, parameters = {}) {
        if (tagConfigured && !window[disabledFlag] && eligiblePage()) {
            window.gtag('event', name, {...parameters, send_to: measurementId});
        }
    }

    function syncTag() {
        window[disabledFlag] = preference !== 'accepted' || !eligiblePage();
        if (window[disabledFlag]) return;

        if (!tagRequested) {
            tagRequested = true;
            window.dataLayer = window.dataLayer || [];
            window.gtag = function () {
                window.dataLayer.push(arguments);
            };

            const script = document.createElement('script');
            script.async = true;
            script.referrerPolicy = 'no-referrer';
            script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
            script.addEventListener('load', () => {
                tagLoaded = true;
                syncTag();
            }, {once: true});
            document.head.append(script);
            return;
        }

        if (!tagLoaded || tagConfigured) return;

        window.gtag('consent', 'default', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });
        window.gtag('js', new Date());
        window.gtag('config', measurementId, {
            send_page_view: false,
            page_location: `${productionOrigin}${pagePath}`,
            page_title: pageTitle,
            page_referrer: '',
            ignore_referrer: true,
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            cookie_domain: 'none',
            cookie_path: '/'
        });
        tagConfigured = true;
        sendEvent('page_view');
    }

    function clearAnalyticsCookies() {
        try {
            for (const cookie of document.cookie.split(';')) {
                const name = cookie.split('=', 1)[0].trim();
                if (!/^_ga(?:_[a-z0-9]+)?$/i.test(name)) continue;

                const expiry = `${name}=; Max-Age=0; Path=/; Secure`;
                document.cookie = expiry;
                document.cookie = `${expiry}; Domain=${location.hostname}`;
            }
        } catch {
            // Tracking is already disabled if the browser prevents cookie access.
        }
    }

    function createControls(compact = false) {
        const controls = document.createElement('div');
        controls.className = 'analytics-consent__actions';
        controls.innerHTML = `
            <button class="button button--secondary" type="button" value="accepted"
                aria-label="Accept analytics">${compact ? 'Accept' : 'Accept analytics'}</button>
            <button class="button button--secondary" type="button" value="rejected"
                aria-label="Reject analytics">${compact ? 'Reject' : 'Reject analytics'}</button>
        `;
        controls.addEventListener('click', (event) => {
            if (!(event.target instanceof HTMLButtonElement)) return;
            const choice = event.target.value;
            try {
                localStorage.setItem(preferenceKey, choice);
            } catch {
                // Keep the explicit choice for this document if storage is blocked.
            }
            applyPreference(choice);
        });
        return controls;
    }

    let status;
    if (settings) {
        const panel = document.createElement('div');
        panel.className = 'analytics-consent';
        status = document.createElement('p');
        status.setAttribute('role', 'status');
        panel.append(createControls(), status);
        settings.append(panel);
    }

    function showPreference() {
        if (status) {
            status.textContent = {
                accepted: isProduction ? 'Analytics is allowed on eligible pages.' : 'Preference accepted. Analytics is off on this origin.',
                rejected: 'Analytics is off.',
                null: 'No preference saved. Analytics is off.'
            }[preference];
        } else if (preference === null && !banner) {
            banner = document.createElement('div');
            banner.className = 'container analytics-consent-banner';
            banner.innerHTML = `
                <section class="analytics-consent" aria-labelledby="analytics-consent-heading">
                    <div class="analytics-consent__copy">
                        <h2 id="analytics-consent-heading">Analytics preferences</h2>
                        <p>Optional Google Analytics helps me understand how this portfolio is used.
                            <a href="/privacy.html">Privacy &amp; cookies</a></p>
                    </div>
                </section>
            `;
            banner.firstElementChild.append(createControls(true));
            document.body.append(banner);
        } else if (preference !== null && banner) {
            if (banner.contains(document.activeElement)) main.focus({preventScroll: true});
            banner.remove();
            banner = null;
        }
    }

    function applyPreference(choice) {
        const previous = preference;
        preference = choice;
        syncTag();
        if (isProduction && (choice === 'rejected' || (previous === 'accepted' && choice === null))) {
            clearAnalyticsCookies();
        }
        showPreference();
    }

    document.addEventListener('click', (event) => {
        const link = event.target instanceof Element && event.target.closest('a[href]');
        if (!link) return;

        const method = link.dataset.analyticsContact;
        if (link.hasAttribute('download') && link.href === publicCv) {
            sendEvent('cv_download', {document_id: 'public_cv'});
        } else if (contactMethods.has(method)) {
            sendEvent('contact_click', {contact_method: method});
        } else if (link.href === portfolioRepository) {
            sendEvent('github_click', {project_id: 'azure-portfolio'});
        } else if (link.href === githubProfile) {
            sendEvent('github_click');
        }
    });

    window.addEventListener('storage', (event) => {
        if (event.key === preferenceKey || event.key === null) applyPreference(readPreference());
    });
    window.addEventListener('pagehide', (event) => {
        if (event.persisted) window[disabledFlag] = true;
    });
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) applyPreference(readPreference());
    });
    window.addEventListener('hashchange', syncTag);

    applyPreference(readPreference());
}
