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
