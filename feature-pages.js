(function () {
    'use strict';

    const menuButton = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    menuButton.addEventListener('click', function () {
        const isOpen = navLinks.classList.toggle('active');
        menuButton.classList.toggle('active', isOpen);
        menuButton.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', function (event) {
        if (!menuButton.contains(event.target) && !navLinks.contains(event.target)) {
            navLinks.classList.remove('active');
            menuButton.classList.remove('active');
            menuButton.setAttribute('aria-expanded', 'false');
        }
    });
}());
