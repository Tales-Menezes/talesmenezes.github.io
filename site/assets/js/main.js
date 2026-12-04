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
    const maturityLabels = new Map([
        ['completed', 'Completed'],
        ['working-prototype', 'Working prototype'],
        ['in-development', 'In development'],
        ['planned', 'Planned'],
        ['archived', 'Archived']
    ]);
    const counts = new Map();

    for (const article of articles) {
        const {projectId, category, status} = article.dataset;
        const label = article.querySelector('.project-card__category')?.textContent.trim();

        if (!projectId?.trim() || projectIds.has(projectId.trim()) || !category?.trim() || !label ||
            !maturityLabels.has(status) || (categories.has(category) && categories.get(category) !== label)) {
            console.warn('Project catalogue: invalid metadata on a detailed project article.', article);
            return;
        }

        projectIds.add(projectId.trim());
        categories.set(category, label);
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
    const metrics = [createMetric('total', 'Projects', total)];

    for (const [status, label] of maturityLabels) {
        if (counts.has(status)) {
            metrics.push(createMetric(status, label, counts.get(status)));
        }
    }

    const buttons = [];

    function applyFilter(category, selected) {
        let visible = 0;

        for (const article of articles) {
            article.hidden = category !== null && article.dataset.category !== category;
            visible += Number(!article.hidden);
        }

        for (const button of buttons) {
            button.setAttribute('aria-pressed', String(button === selected));
        }

        const noun = total === 1 ? 'project' : 'projects';
        results.textContent = total === 0 ? 'No projects have been published yet.' : `Showing ${visible} of ${total} ${noun}`;
    }

    if (total > 0) {
        for (const [category, label] of [[null, 'All projects'], ...categories]) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'button button--secondary';
            button.textContent = label;
            button.addEventListener('click', () => {
                button.focus({preventScroll: true});
                applyFilter(category, button);
            });
            buttons.push(button);
        }
    }

    summary.replaceChildren(...metrics);
    controls.replaceChildren(...buttons);
    applyFilter(null, buttons[0]);
    controls.hidden = total === 0;
    results.hidden = false;
    catalogue.dataset.enhanced = 'true';
})();
