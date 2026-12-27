import '/node_modules/vanilla-cookieconsent/dist/cookieconsent.umd.js';
import { withServices } from '/src/index.js';

const { CookieConsent } = window;

await CookieConsent.run(
    withServices({
        hideFromBots: false,
        categories: {
            necessary: { enabled: true, readOnly: true },
            analytics: {
                services: {
                    matomo: { cookies: [{ name: /^_pk_/ }] },
                    youtube: {},
                },
            },
        },
        language: {
            default: 'en',
            rtl: 'ar',
            translations: {
                en: '/demo/translations/en.json',
                de: '/demo/translations/de.json',
                ar: '/demo/translations/ar.json',
            },
        },
    }),
);

CookieConsent.showPreferences();

document.querySelectorAll('[data-language]').forEach((button) => {
    button.addEventListener('click', () => CookieConsent.setLanguage(button.dataset.language));
});

document.querySelector('#theme').addEventListener('click', () => {
    document.documentElement.classList.toggle('cc--darkmode');
});
