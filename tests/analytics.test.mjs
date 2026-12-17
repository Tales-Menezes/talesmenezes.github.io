import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Script } from 'node:vm';

const origin = 'https://talesmenezes.com';
const measurementId = 'G-K234ZF408X';
const preferenceKey = 'portfolio.analytics-consent.v1';
const disabledFlag = `ga-disable-${measurementId}`;
const githubProfile = 'https://github.com/Tales-Menezes';
const cvPath = '/assets/documents/Tales_Menezes_CV_Public.pdf';
const source = readFileSync(new URL('../site/assets/js/analytics.js', import.meta.url), 'utf8');
const analytics = new Script(source, { filename: 'site/assets/js/analytics.js' });

class EventTargetStub {
    listeners = new Map();

    addEventListener(type, callback, { once = false } = {}) {
        const listeners = this.listeners.get(type) ?? [];
        listeners.push({ callback, once });
        this.listeners.set(type, listeners);
    }

    emit(type, event = {}) {
        const listeners = this.listeners.get(type) ?? [];
        this.listeners.set(type, listeners.filter((listener) => !listener.once));
        for (const { callback } of listeners) callback(event);
    }
}

class ElementStub extends EventTargetStub {
    children = [];
    attributes = new Map();
    dataset = {};

    constructor(tag) {
        super();
        this.tag = tag;
    }

    set innerHTML(value) {
        this.markup = value;
        // The banner template has a section to which the real module adds its controls.
        if (value.trimStart().startsWith('<section')) this.append(new ElementStub('section'));
    }

    get firstElementChild() {
        return this.children[0];
    }

    append(...children) {
        for (const child of children) {
            child.parent = this;
            this.children.push(child);
        }
    }

    remove() {
        const children = this.parent.children;
        children.splice(children.indexOf(this), 1);
    }

    contains(element) {
        return this === element || this.children.some((child) => child.contains(element));
    }

    closest(selector) {
        assert.equal(selector, 'a[href]');
        if (this.tag === 'a' && this.hasAttribute('href')) return this;
        return this.parent?.closest(selector) ?? null;
    }

    setAttribute(name, value) {
        this.attributes.set(name, value);
    }

    hasAttribute(name) {
        return this.attributes.has(name);
    }
}

class ButtonStub extends ElementStub {
    constructor(value) {
        super('button');
        this.value = value;
    }
}

function page(url = origin, { storage = new Map(), referrer = '', cookies = [] } = {}) {
    const location = new URL(url);
    const window = new EventTargetStub();
    const document = new EventTargetStub();
    const main = new ElementStub('main');
    const settings = location.pathname === '/privacy.html' ? new ElementStub('section') : null;
    const cookieJar = new Map(cookies);
    const cookieWrites = [];
    const events = [];
    const ids = new Map([['main-content', main]]);
    if (settings) ids.set('cookie-preferences', settings);
    Object.assign(document, {
        referrer,
        activeElement: null,
        body: new ElementStub('body'),
        head: new ElementStub('head'),
        createElement: (tag) => new ElementStub(tag),
        getElementById: (id) => ids.get(id) ?? null,
        querySelector(selector) {
            assert.equal(selector, 'main');
            return main;
        },
    });
    main.focus = () => { document.activeElement = main; };
    Object.defineProperty(document, 'cookie', {
        get: () => [...cookieJar].map(([name, value]) => `${name}=${value}`).join('; '),
        set: (value) => {
            cookieWrites.push(value);
            assert.match(value, /; Max-Age=0; Path=\/; Secure/);
            cookieJar.delete(value.split('=', 1)[0]);
        },
    });
    analytics.runInNewContext({
        window, document, location, URL, Element: ElementStub, HTMLButtonElement: ButtonStub,
        localStorage: {
            getItem: (key) => storage.get(key) ?? null,
            setItem: (key, value) => storage.set(key, value),
        },
    });

    return {
        window, document, main, settings, storage, events, cookieWrites, cookieJar,
        scripts: document.head.children,
        get commands() {
            return Array.from(window.dataLayer ?? [], (entry) => JSON.parse(JSON.stringify(Array.from(entry))));
        },
        get banner() { return document.body.firstElementChild; },
        choose(choice) {
            const panel = settings?.firstElementChild ?? this.banner.firstElementChild;
            const controls = panel.children.find((child) => child.className === 'analytics-consent__actions');
            const button = new ButtonStub(choice);
            controls.append(button);
            document.activeElement = button;
            controls.emit('click', { target: button });
        },
        loadTag() {
            assert.equal(this.scripts.length, 1, 'one in-memory tag request');
            const layer = window.dataLayer;
            const push = layer.push.bind(layer);
            layer.push = (...entries) => {
                for (const entry of entries) {
                    const [command, name, parameters] = entry;
                    if (window[disabledFlag]) continue;
                    if (command === 'config' && parameters.send_page_view !== false) {
                        events.push(['page_view', { automatic: true }]);
                    }
                    if (command === 'event') events.push([name, { ...parameters }]);
                }
                return push(...entries);
            };
            this.scripts[0].emit('load');
        },
        click(href, { download = false, method, child = false } = {}) {
            const link = new ElementStub('a');
            link.setAttribute('href', href);
            link.href = new URL(href, location).href;
            if (download) link.setAttribute('download', '');
            if (method) link.dataset.analyticsContact = method;
            const target = child ? new ElementStub('span') : link;
            if (child) link.append(target);
            const event = {
                target,
                defaultPrevented: false,
                preventDefault() { this.defaultPrevented = true; },
            };
            document.emit('click', event);
            return event;
        },
    };
}

function acceptedPage(url = origin, options) {
    const visit = page(url, options);
    visit.choose('accepted');
    visit.loadTag();
    return visit;
}

const routing = { send_to: measurementId };

test('rejection persists across documents and sends no Google commands', () => {
    const visit = page();
    assert.match(visit.banner.className, /analytics-consent-banner/);
    assert.equal(visit.scripts.length, 0);
    visit.click(cvPath, { download: true });
    assert.deepEqual(visit.commands, []);
    visit.choose('rejected');
    visit.click(githubProfile);
    assert.equal(visit.storage.get(preferenceKey), 'rejected');
    assert.equal(visit.banner, undefined);
    assert.equal(visit.document.activeElement, visit.main);
    assert.equal(visit.window[disabledFlag], true);
    const next = page(`${origin}/about.html`, { storage: visit.storage });
    assert.equal(next.banner, undefined);
    assert.equal(next.scripts.length, 0);
    assert.deepEqual(next.commands, []);
});

test('eligible acceptance loads one direct tag and sends one sanitised page view', () => {
    const visit = page(`${origin}/projects/azure-portfolio.html#main-content`);
    visit.choose('accepted');
    assert.equal(visit.storage.get(preferenceKey), 'accepted');
    assert.equal(visit.scripts[0].src, `https://www.googletagmanager.com/gtag/js?id=${measurementId}`);
    assert.equal(visit.scripts[0].referrerPolicy, 'no-referrer');
    visit.window.emit('storage', { key: preferenceKey });
    visit.window.emit('pageshow', { persisted: true });
    assert.equal(visit.scripts.length, 1);
    visit.click(cvPath, { download: true });
    assert.deepEqual(visit.commands, []);
    visit.loadTag();
    assert.deepEqual(visit.commands.map(([name]) => name), ['consent', 'js', 'config', 'event']);
    assert.deepEqual(visit.commands[0], ['consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    }]);
    const config = visit.commands[2][2];
    assert.equal(config.send_page_view, false);
    assert.equal(config.allow_google_signals, false);
    assert.equal(config.allow_ad_personalization_signals, false);
    assert.equal(config.page_location, `${origin}/projects/azure-portfolio.html`);
    assert.equal(config.page_referrer, '');
    assert.equal('cookie_expires' in config || 'cookie_update' in config, false);
    assert.deepEqual(visit.events, [['page_view', routing]]);
});

test('saved acceptance initialises each document once', () => {
    const first = acceptedPage();
    const second = page(`${origin}/about.html`, { storage: first.storage });
    assert.equal(second.banner, undefined);
    assert.equal(second.scripts.length, 1);
    second.loadTag();
    assert.deepEqual(first.events, [['page_view', routing]]);
    assert.deepEqual(second.events, [['page_view', routing]]);
    assert.equal(second.commands[2][2].page_title, 'About');
});

test('repeated acceptance, storage events and BFCache restoration do not duplicate tag or page view', () => {
    const visit = acceptedPage(`${origin}/privacy.html#cookie-preferences`);
    visit.choose('accepted');
    visit.window.emit('storage', { key: preferenceKey });
    visit.window.emit('hashchange');
    visit.window.emit('pagehide', { persisted: true });
    assert.equal(visit.window[disabledFlag], true);
    visit.click(cvPath, { download: true });
    visit.window.emit('pageshow', { persisted: true });
    visit.window.emit('pageshow', { persisted: true });
    visit.scripts[0].emit('load');
    assert.equal(visit.window[disabledFlag], false);
    assert.equal(visit.scripts.length, 1);
    assert.equal(visit.commands.filter(([command]) => command === 'config').length, 1);
    assert.deepEqual(visit.events, [['page_view', routing]]);
});

test('withdrawal stops collection before Google can finish loading', () => {
    const visit = page(`${origin}/privacy.html`);
    visit.choose('accepted');
    visit.choose('rejected');
    visit.loadTag();
    assert.equal(visit.window[disabledFlag], true);
    assert.deepEqual(visit.commands, []);
    assert.deepEqual(visit.events, []);
});

test('withdrawal clears accessible analytics cookies and suppresses subsequent events', () => {
    const visit = acceptedPage(`${origin}/privacy.html`, {
        cookies: [['_ga', 'fixture-cookie'], ['_ga_EXAMPLE', 'fixture-cookie'], ['other', 'keep']],
    });
    visit.choose('rejected');
    visit.click(cvPath, { download: true });
    visit.click(githubProfile);
    assert.equal(visit.storage.get(preferenceKey), 'rejected');
    assert.equal(visit.window[disabledFlag], true);
    assert.deepEqual(visit.events, [['page_view', routing]]);
    assert.deepEqual([...visit.cookieJar], [['other', 'keep']]);
    assert.deepEqual(visit.cookieWrites, ['_ga', '_ga_EXAMPLE'].flatMap((name) => {
        const expiry = `${name}=; Max-Age=0; Path=/; Secure`;
        return [expiry, `${expiry}; Domain=talesmenezes.com`];
    }));
});

test('withdrawal in another document and re-acceptance do not duplicate setup', () => {
    const visit = acceptedPage();
    const preferences = page(`${origin}/privacy.html`, { storage: visit.storage });
    preferences.choose('rejected');
    visit.window.emit('storage', { key: preferenceKey });
    visit.click(cvPath, { download: true });
    assert.equal(visit.window[disabledFlag], true);
    preferences.choose('accepted');
    visit.window.emit('storage', { key: preferenceKey });
    visit.click(cvPath, { download: true });
    assert.equal(visit.window[disabledFlag], false);
    assert.equal(visit.scripts.length, 1);
    assert.equal(visit.commands.filter(([command]) => command === 'config').length, 1);
    assert.deepEqual(visit.events, [['page_view', routing], ['cv_download', { ...routing, document_id: 'public_cv' }]]);
});

for (const url of [
    'http://localhost:5500/', 'http://127.0.0.1:5500/', 'http://[::1]:5500/',
    'https://preview.azurestaticapps.net/', 'http://talesmenezes.com/', 'https://www.talesmenezes.com/',
]) {
    test(`consent stays local on ${url}`, () => {
        const visit = page(url);
        assert.ok(visit.banner);
        visit.choose('accepted');
        visit.click(cvPath, { download: true });
        assert.equal(visit.storage.get(preferenceKey), 'accepted');
        assert.equal(visit.window[disabledFlag], true);
        assert.equal(visit.scripts.length, 0);
        assert.deepEqual(visit.commands, []);
    });
}

test('URL eligibility excludes unknown routes, query strings, unsafe referrers and unknown fragments', () => {
    const scenarios = [
        [`${origin}/not-a-public-route`, {}],
        [`${origin}/?value=synthetic`, {}],
        [`${origin}/#unknown-fragment`, {}],
        [origin, { referrer: 'https://example.invalid/?value=synthetic' }],
    ];
    for (const [url, options] of scenarios) {
        const visit = page(url, options);
        visit.choose('accepted');
        assert.equal(visit.window[disabledFlag], true, url);
        assert.equal(visit.scripts.length, 0, url);
        assert.deepEqual(visit.commands, [], url);
    }
});

test('contact and GitHub events carry only approved identifiers', () => {
    const visit = acceptedPage(`${origin}/contact.html`);
    visit.click('mailto:fixture@example.invalid', { method: 'email', child: true });
    visit.click('https://example.invalid/?value=synthetic', { method: 'linkedin' });
    visit.click(githubProfile, { method: 'github' });
    visit.click(`${githubProfile}/talesmenezes.github.io`);
    visit.click(githubProfile);
    visit.click('https://example.invalid/', { method: 'fixture-unapproved' });
    assert.deepEqual(visit.events.slice(1), [
        ['contact_click', { ...routing, contact_method: 'email' }],
        ['contact_click', { ...routing, contact_method: 'linkedin' }],
        ['contact_click', { ...routing, contact_method: 'github' }],
        ['github_click', { ...routing, project_id: 'azure-portfolio' }],
        ['github_click', routing],
    ]);
});

test('a CV activation sends only public_cv and preserves default download behaviour', () => {
    const visit = acceptedPage(`${origin}/projects/azure-portfolio.html`);
    const click = visit.click(`..${cvPath}`, { download: true, child: true });
    visit.click(cvPath);
    visit.click(`${cvPath}?value=synthetic`, { download: true });
    visit.click('/assets/documents/other.pdf', { download: true });
    assert.equal(click.defaultPrevented, false);
    assert.deepEqual(visit.events.slice(1), [['cv_download', { ...routing, document_id: 'public_cv' }]]);
});
