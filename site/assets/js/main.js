(() => {
    const toggle = document.querySelector('.site-header__toggle');
    const header = toggle?.closest('.site-header');
    const navigation = document.getElementById(toggle?.getAttribute('aria-controls'));
    const firstLink = navigation?.querySelector('a[href]');

    if (!(toggle instanceof HTMLButtonElement) || !header || !navigation || !firstLink) {
        return;
    }

    const desktop = window.matchMedia('(min-width: 48em)');

    function setMobileMenu(expanded) {
        navigation.hidden = !expanded;
        toggle.setAttribute('aria-expanded', String(expanded));
        header.classList.toggle('site-header--menu-open', expanded);

        if (expanded) {
            // The header can move out of view when it stops being sticky.
            document.activeElement.scrollIntoView({block: 'nearest'});
        }
    }

    function syncLayout() {
        const focused = document.activeElement;

        if (desktop.matches) {
            navigation.hidden = false;
            toggle.setAttribute('aria-expanded', 'true');
            header.classList.remove('site-header--menu-open');

            if (focused === toggle) {
                firstLink.focus();
            }

            toggle.hidden = true;
            return;
        }

        setMobileMenu(navigation.contains(focused));
        toggle.hidden = false;
    }

    toggle.addEventListener('click', () => {
        toggle.focus();
        setMobileMenu(navigation.hidden);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !toggle.hidden && !navigation.hidden) {
            toggle.focus();
            setMobileMenu(false);
        }
    });

    navigation.addEventListener('click', (event) => {
        if (toggle.hidden || !(event.target instanceof Element) || !event.target.closest('a[href]')) {
            return;
        }

        if (navigation.contains(document.activeElement)) {
            toggle.focus();
        }

        setMobileMenu(false);
    });

    desktop.addEventListener('change', syncLayout);
    syncLayout();
})();

(() => {
    const categories = ['cloud-infrastructure', 'identity-security', 'modern-workplace', 'development-ai', 'all'];

    function isCalendarDate(value) {
        if (typeof value !== 'string' || value.length !== 10 || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return false;
        }

        const [year, month, day] = value.split('-').map(Number);
        const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
        const daysPerMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= daysPerMonth[month - 1];
    }

    function localCalendarDate(date = new Date()) {
        const year = String(date.getFullYear()).padStart(4, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function resolveCredentialStatus(status, expiry, today) {
        if ((status === null || status === 'active') && isCalendarDate(expiry) && isCalendarDate(today) && today > expiry) {
            return 'expired';
        }

        return status;
    }

    function applyCredentialExpiry(today = localCalendarDate()) {
        for (const card of document.querySelectorAll('.credential-card[data-expires]')) {
            const status = card.getAttribute('data-status');
            const effective = resolveCredentialStatus(status, card.dataset.expires, today);
            const label = card.querySelector('[data-credential-status]');

            if (label && effective !== status) {
                card.dataset.status = effective;
                label.textContent = 'Expired';
            }
        }
    }

    function earnedCards(grid) {
        return [...grid.querySelectorAll(':scope > .credential-card')];
    }

    function lifecycleRank(card) {
        switch (card.dataset.status) {
            case 'active': return 0;
            case 'expired': return 2;
            default: return 1;
        }
    }

    function applyCategoryFilter(grid, buttons, results, selected) {
        const cards = earnedCards(grid);
        const category = selected.dataset.credentialFilter;
        let visible = 0;

        for (const card of cards) {
            card.hidden = category !== 'all' && card.dataset.category !== category;
            visible += Number(!card.hidden);
        }

        for (const button of buttons) {
            button.setAttribute('aria-pressed', String(button === selected));
        }

        const noun = cards.length === 1 ? 'qualification' : 'qualifications';
        results.textContent = visible > 0
            ? `Showing ${visible} of ${cards.length} ${noun}`
            : 'No qualifications in this category yet.';
    }

    function initializeCredentialFilters() {
        const catalogue = document.getElementById('earned-credentials');
        const grid = catalogue?.querySelector('.credential-catalogue__grid');
        const controls = catalogue?.querySelector('.credential-filters');
        const results = catalogue?.querySelector('.credential-results[role="status"]');

        if (!grid || !controls || !results) {
            return;
        }

        const buttons = [...controls.querySelectorAll('button, [data-credential-filter]')];
        if (buttons.length !== categories.length || !buttons.every((button, index) =>
            button instanceof HTMLButtonElement && button.type === 'button' && !button.disabled &&
            button.dataset.credentialFilter === categories[index] &&
            ['false', 'true'].includes(button.getAttribute('aria-pressed')))) {
            return;
        }

        grid.append(...earnedCards(grid).sort((a, b) => lifecycleRank(a) - lifecycleRank(b)));

        for (const button of buttons) {
            button.addEventListener('click', () => {
                button.focus({preventScroll: true});
                applyCategoryFilter(grid, buttons, results, button);
            });
        }

        controls.hidden = false;
        results.hidden = false;
        applyCategoryFilter(grid, buttons, results, buttons[0]);
    }

    applyCredentialExpiry();
    initializeCredentialFilters();
})();

(function initializeProjectCatalogue() {
    const catalogue = document.querySelector('.project-catalogue');

    if (!catalogue || catalogue.dataset.enhanced === 'true') {
        return;
    }

    const cards = catalogue.querySelector('.project-catalogue__cards');
    const controls = catalogue.querySelector('.project-filters');
    const results = catalogue.querySelector('.project-results[role="status"]');
    const summary = document.querySelector('dl#project-summary');

    if (!cards || !controls || !results || !summary) {
        console.warn('Project catalogue: missing enhancement markup.');
        return;
    }

    const articles = [...cards.querySelectorAll(':scope > article.project-card--detailed')];
    const projectIds = new Set();
    const categories = new Map();
    const memberships = new Map();
    const maturityLabels = new Map([
        ['completed', 'Completed'],
        ['working-prototype', 'Working prototype'],
        ['paused-prototype', 'Paused prototype'],
        ['in-development', 'In development'],
        ['planned', 'Planned'],
        ['archived', 'Archived']
    ]);
    const counts = new Map();
    const normaliseLabel = (value) => value.replace(/\s+/g, ' ').trim();

    for (const article of articles) {
        const projectId = article.dataset.projectId?.trim();
        const {status} = article.dataset;
        const categoryItems = article.querySelectorAll('.project-card__category');

        if (!projectId || projectIds.has(projectId) || !categoryItems.length || !maturityLabels.has(status)) {
            console.warn('Project catalogue: invalid metadata on a detailed project article.', article);
            return;
        }

        const projectCategories = new Set();

        for (const item of categoryItems) {
            const category = item.dataset.category;
            const label = normaliseLabel(item.textContent);
            const existing = categories.get(category);

            if (!category?.trim() || category !== category.trim() || !label || projectCategories.has(category) ||
                (existing && existing.label !== label)) {
                console.warn('Project catalogue: invalid category on a detailed project article.', article);
                return;
            }

            projectCategories.add(category);
            categories.set(category, {label, count: (existing?.count ?? 0) + 1});
        }

        projectIds.add(projectId);
        memberships.set(article, projectCategories);
        counts.set(status, (counts.get(status) ?? 0) + 1);
    }

    function createMetric(key, label, count) {
        const metric = document.createElement('div');
        const term = document.createElement('dt');
        const value = document.createElement('dd');
        metric.className = 'project-summary__metric';
        metric.dataset.projectMetric = key;
        term.textContent = label;
        value.textContent = String(count).padStart(2, '0');
        metric.append(term, value);
        return metric;
    }

    const total = articles.length;
    const noun = total === 1 ? 'project' : 'projects';
    const formatResults = (visible) => `Showing ${visible} of ${total} ${noun}`;
    const buttons = [...controls.querySelectorAll(':scope > button')];
    const expectedFilters = [['', {label: 'All', count: total}], ...categories];

    if (total > 0 && (buttons.length !== expectedFilters.length ||
        buttons.some((button, index) => {
            const [category, {label, count}] = expectedFilters[index];
            return button.type !== 'button' || !button.disabled || button.dataset.projectFilter !== category ||
                button.getAttribute('aria-pressed') !== String(category === '') ||
                normaliseLabel(button.textContent) !== `${label} (${count})`;
        }) || results.textContent.trim() !== formatResults(total))) {
        console.warn('Project catalogue: pre-rendered filters or result count do not match the cards.');
        return;
    }

    const metrics = [createMetric('total', 'Projects', total)];

    for (const [status, label] of maturityLabels) {
        if (counts.has(status)) {
            metrics.push(createMetric(status, label, counts.get(status)));
        }
    }

    function applyFilter(category, selected) {
        let visible = 0;

        for (const [article, projectCategories] of memberships) {
            article.hidden = category !== null && !projectCategories.has(category);
            visible += Number(!article.hidden);
        }

        for (const button of buttons) {
            button.setAttribute('aria-pressed', String(button === selected));
        }

        const count = formatResults(visible);
        if (results.textContent !== count) {
            results.textContent = count;
        }
    }

    summary.replaceChildren(...metrics);

    if (total === 0) {
        return;
    }

    for (const button of buttons) {
        const category = button.dataset.projectFilter || null;
        button.setAttribute('aria-pressed', String(category === null));
        button.addEventListener('click', () => {
            button.focus({preventScroll: true});
            applyFilter(category, button);
        });
        button.disabled = false;
    }

    catalogue.dataset.enhanced = 'true';
})();

(function initializeCaseStudyContents() {
    const toc = document.querySelector('.case-study-layout > .case-study-toc');

    if (!toc || toc.dataset.enhanced === 'true') {
        return;
    }

    const heading = toc.querySelector('.case-study-toc__heading');
    const toggle = toc.querySelector('.case-study-toc__toggle');
    const list = toc.querySelector('.case-study-toc__list');
    const links = [...(list?.querySelectorAll('a[href]') ?? [])];
    const article = toc.parentElement.querySelector(':scope > .case-study-content');

    if (!(toggle instanceof HTMLButtonElement) || toggle.type !== 'button' || toggle.disabled ||
        !heading || !list?.id || toggle.getAttribute('aria-controls') !== list.id ||
        document.getElementById(list.id) !== list || !links.length || !article) {
        return;
    }

    function fragmentId(hash) {
        if (!hash?.startsWith('#') || hash.length === 1) {
            return null;
        }

        try {
            return decodeURIComponent(hash.slice(1));
        } catch {
            return null;
        }
    }

    const sections = [...article.querySelectorAll(':scope > .case-study-section')];
    const targets = new Map();
    const sectionLinks = new Map();
    const linkTargets = new Map();

    for (const section of sections) {
        if (section.id && document.getElementById(section.id) === section) {
            targets.set(section.id, section);
        }
    }

    for (const link of links) {
        const target = targets.get(fragmentId(link.getAttribute('href')));

        if (target) {
            linkTargets.set(link, target);
            sectionLinks.set(target, link);
        }
    }

    const desktop = window.matchMedia('(min-width: 64em)');
    let expanded = false;
    let currentLink;
    let scheduleActive;

    function setExpanded(value) {
        expanded = value;
        list.hidden = !value;
        toggle.setAttribute('aria-expanded', String(value));
    }

    function syncLayout() {
        const focused = document.activeElement;
        heading.hidden = !desktop.matches;

        if (desktop.matches) {
            list.hidden = false;
            toggle.setAttribute('aria-expanded', 'true');

            if (focused === toggle) {
                (currentLink ?? links[0]).focus();
            }

            toggle.hidden = true;
            if (currentLink) {
                revealInSidebar(currentLink);
            }
        } else {
            toggle.hidden = false;
            // Keep a focused contents link available when switching to the disclosure.
            setExpanded(expanded || list.contains(focused));
        }

        scheduleActive?.({layoutChanged: true});
    }

    toggle.addEventListener('click', () => {
        toggle.focus({preventScroll: true});
        setExpanded(!expanded);
    });

    toc.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !desktop.matches && expanded &&
            (event.target === toggle || list.contains(event.target))) {
            event.stopPropagation();
            toggle.focus();
            setExpanded(false);
        }
    });

    list.addEventListener('click', (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
            event.shiftKey || event.altKey || !(event.target instanceof Element)) {
            return;
        }

        const link = event.target.closest('a[href]');
        const target = linkTargets.get(link);

        if (!target || (link.target && link.target !== '_self') || link.hasAttribute('download')) {
            return;
        }

        if (!desktop.matches) {
            // Move focus before hiding the list. The anchor's default action scrolls after collapse.
            target.focus({preventScroll: true});
            if (list.contains(document.activeElement)) {
                toggle.focus({preventScroll: true});
            }
            setExpanded(false);
        }

        scheduleActive?.({fromFragment: true});
    });

    desktop.addEventListener('change', syncLayout);
    syncLayout();
    toc.dataset.enhanced = 'true';

    if (linkTargets.size !== links.length || sectionLinks.size !== links.length ||
        sectionLinks.size !== sections.length || typeof window.requestAnimationFrame !== 'function') {
        return;
    }

    const header = document.querySelector('.site-header');
    const root = document.documentElement;
    let pendingFrame = false;
    let preferFragment = false;
    let remeasure = false;
    let lastScrollY;

    function sectionAtReadingLine() {
        const remaining = root.scrollHeight - window.innerHeight;

        if (remaining > 2 && remaining - window.scrollY <= 2) {
            return sections.at(-1);
        }

        const stickyBottom = header && getComputedStyle(header).position === 'sticky'
            ? header.getBoundingClientRect().bottom : 0;
        const scrollPadding = parseFloat(getComputedStyle(root).scrollPaddingBlockStart) || 0;
        const line = Math.min(window.innerHeight - 1,
            Math.max(stickyBottom, scrollPadding) + Math.min(64, window.innerHeight * 0.12));

        // Use the last section to cross one reading line, even when several fit on screen.
        let current = sections[0];
        for (const section of sections) {
            if (section.getBoundingClientRect().top > line) {
                break;
            }
            current = section;
        }
        return current;
    }

    function revealInSidebar(link) {
        if (!desktop.matches || toc.scrollHeight <= toc.clientHeight || toc.matches(':hover, :focus-within')) {
            return;
        }

        // Scroll only the sidebar. Leave it alone when the reader is using its links.
        const inset = parseFloat(getComputedStyle(toc).scrollPaddingBlockStart) || 0;
        const top = toc.getBoundingClientRect().top + toc.clientTop + inset;
        const bottom = top + toc.clientHeight - 2 * inset;
        const bounds = link.getBoundingClientRect();

        if (bounds.top < top) {
            toc.scrollTop += bounds.top - top;
        } else if (bounds.bottom > bottom) {
            toc.scrollTop += bounds.bottom - bottom;
        }
    }

    scheduleActive = ({fromFragment = false, layoutChanged = false} = {}) => {
        preferFragment ||= fromFragment;
        remeasure ||= layoutChanged;
        if (pendingFrame) {
            return;
        }

        pendingFrame = true;
        window.requestAnimationFrame(() => {
            pendingFrame = false;
            // A trailing scroll notification from the same fragment landing need not select again.
            if (!preferFragment && !remeasure && lastScrollY === window.scrollY) {
                return;
            }

            lastScrollY = window.scrollY;
            remeasure = false;
            const fragment = preferFragment && targets.get(fragmentId(window.location.hash));
            preferFragment = false;
            const nextLink = sectionLinks.get(fragment || sectionAtReadingLine());

            if (nextLink !== currentLink) {
                currentLink?.removeAttribute('aria-current');
                currentLink = nextLink;
                currentLink.setAttribute('aria-current', 'location');
                revealInSidebar(currentLink);
            }
        });
    };

    window.addEventListener('scroll', () => scheduleActive(), {passive: true});
    window.addEventListener('resize', () => scheduleActive({layoutChanged: true}));
    window.addEventListener('hashchange', () => scheduleActive({fromFragment: true}));
    window.addEventListener('pageshow', () => scheduleActive({fromFragment: true}));
    scheduleActive({fromFragment: true});
})();

(function initializeCodeSnippets() {
    const snippets = document.querySelectorAll('.code-snippet');
    const manualCopy = 'Clipboard access is unavailable. Select and copy the code manually.';

    snippets.forEach((snippet, index) => {
        const code = snippet.querySelector('pre > code');
        const button = snippet.querySelector('.code-snippet__copy');
        const feedback = snippet.querySelector('.code-snippet__feedback[role="status"]');

        if (snippet.dataset.enhanced === 'true' || !code || !feedback ||
            !(button instanceof HTMLButtonElement) || button.type !== 'button' || button.disabled) {
            return;
        }

        snippet.dataset.enhanced = 'true';
        feedback.hidden = false;

        if (typeof navigator.clipboard?.writeText !== 'function') {
            feedback.textContent = manualCopy;
            return;
        }

        if (!button.getAttribute('aria-label')?.trim()) {
            const title = snippet.querySelector('.code-snippet__title')?.textContent.trim();
            button.setAttribute('aria-label', `Copy ${title || `code snippet ${index + 1}`}`);
        }

        let latestRequest = 0;

        button.addEventListener('click', async () => {
            button.focus({preventScroll: true});
            const request = ++latestRequest;
            feedback.textContent = '';

            let message;
            try {
                await navigator.clipboard.writeText(code.textContent);
                message = 'Copied to clipboard.';
            } catch {
                message = manualCopy;
            }

            // A slow response must not replace feedback from a newer activation of this button.
            if (request === latestRequest) {
                feedback.textContent = message;
            }
        });

        button.hidden = false;
    });
})();
