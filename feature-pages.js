(function () {
    'use strict';

    const nav = document.querySelector('.navbar');
    const button = nav.querySelector('.mobile-menu-btn');
    const links = nav.querySelector('.nav-links');
    const progress = document.querySelector('.reading-progress');
    const article = document.querySelector('.article-content');
    const backToTop = document.querySelector('.back-to-top');

    function closeMenu() {
        button.setAttribute('aria-expanded', 'false');
    }

    button.addEventListener('click', () => {
        button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
    });
    document.addEventListener('click', event => {
        if (!button.contains(event.target)) closeMenu();
    });
    document.addEventListener('focusin', event => {
        if (event.target !== button && !links.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
            closeMenu();
            button.focus();
        }
    });
    nav.classList.add('enhanced');

    const previews = document.querySelector('.preview-controls');
    if (previews) {
        previews.hidden = false;
        const choices = previews.querySelectorAll('button');
        choices.forEach(choice => choice.addEventListener('click', () => {
            choices.forEach(option => {
                option.setAttribute('aria-pressed', String(option === choice));
                document.getElementById(option.getAttribute('aria-controls')).hidden = option !== choice;
            });
        }));
    }

    function updateScroll() {
        const top = window.scrollY;
        if (article && progress) {
            const fraction = (top - article.offsetTop + window.innerHeight * .3) / article.offsetHeight;
            progress.style.width = Math.min(100, Math.max(0, fraction * 100)) + '%';
        }
        nav.classList.toggle('scrolled', top > 12);
        if (backToTop) backToTop.classList.toggle('visible', top > 500);
    }

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('pageshow', updateScroll);
    if (backToTop) backToTop.addEventListener('click', () => {
        nav.querySelector('.logo').focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
    });
}());
