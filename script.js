document.addEventListener('DOMContentLoaded', function () {
    const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');
    const currentTheme = localStorage.getItem('theme') || 'light';

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        toggleSwitch.checked = theme === 'dark';
        toggleSwitch.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        const label = toggleSwitch.closest('label');
        if (label) label.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    }

    setTheme(currentTheme);

    toggleSwitch.addEventListener('change', function (event) {
        setTheme(event.target.checked ? 'dark' : 'light');
    });

    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));

    function removeAllActiveClasses() {
        navLinks.forEach(link => link.classList.remove('active'));
    }

    function showPage(id, updateHash = true) {
        const targetId = sections.some(section => section.id === id) ? id : 'about';
        const target = document.getElementById(targetId);

        sections.forEach(section => {
            section.classList.toggle('portfolio-page-active', section === target);
            section.hidden = section !== target;
        });

        removeAllActiveClasses();
        const activeLink = document.querySelector(`nav a[href="#${targetId}"]`);
        if (activeLink) activeLink.classList.add('active');

        if (updateHash && window.location.hash !== `#${targetId}`) {
            history.pushState(null, '', `#${targetId}`);
        }

        window.scrollTo({ top: 0, behavior: 'instant' });
        document.body.dataset.currentPage = targetId;
    }

    navLinks.forEach(link => {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            showPage(this.getAttribute('href').slice(1));
        });
    });

    window.addEventListener('hashchange', function () {
        showPage(window.location.hash.slice(1), false);
    });

    document.querySelectorAll('.quick-link').forEach(link => {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            showPage(this.getAttribute('href').slice(1));
        });
    });

    const main = document.querySelector('main');
    const pageNav = document.createElement('nav');
    pageNav.className = 'page-pagination';
    pageNav.setAttribute('aria-label', 'Page navigation');

    function updatePagination(id) {
        const currentIndex = sections.findIndex(section => section.id === id);
        const previous = sections[(currentIndex - 1 + sections.length) % sections.length];
        const next = sections[(currentIndex + 1) % sections.length];

        pageNav.innerHTML = `
            <button type="button" class="page-direction previous" data-page="${previous.id}" aria-label="Previous: ${previous.querySelector('h1, h2')?.textContent || previous.id}" title="Previous page">
                <span aria-hidden="true">←</span>
            </button>
            <button type="button" class="page-direction next" data-page="${next.id}" aria-label="Next: ${next.querySelector('h1, h2')?.textContent || next.id}" title="Next page">
                <span aria-hidden="true">→</span>
            </button>
        `;

        pageNav.querySelectorAll('button').forEach(button => {
            button.addEventListener('click', () => showPage(button.dataset.page));
        });
    }

    main.appendChild(pageNav);

    const initialId = window.location.hash.slice(1) || 'about';
    showPage(initialId, false);

    const observer = new MutationObserver(() => {
        updatePagination(document.body.dataset.currentPage || 'about');
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-current-page'] });
    updatePagination(initialId);

    window.onscroll = null;
});
