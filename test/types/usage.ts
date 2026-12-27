import * as CookieConsent from 'vanilla-cookieconsent';
import { withServices, type Translation } from 'cookieconsent-services';

const english: Translation = {
    consentModal: { title: 'Cookies' },
    preferencesModal: {
        serviceCookieHeaders: { name: 'Cookie', duration: 'Expires' },
        sections: [
            {
                linkedCategory: 'analytics',
                services: {
                    matomo: {
                        label: 'Matomo',
                        description: 'Counts visits.',
                        cookieTable: { caption: 'Cookies', body: [{ name: '_pk_id', duration: '13 months' }] },
                    },
                    clarity: 'Clarity',
                },
            },
        ],
    },
};

await CookieConsent.run(
    withServices({
        guiOptions: { preferencesModal: { layout: 'box' } },
        categories: { analytics: { services: { matomo: {}, clarity: { cookies: [{ name: /^_cl/ }] } } } },
        language: {
            default: 'en',
            translations: { en: english, de: '/de.json', sk: () => english, cs: async () => english },
        },
    }),
);

const wrongDescription: Translation['preferencesModal']['sections'][number]['services'] = {
    // @ts-expect-error a description is a text
    matomo: { description: 1 },
};

withServices({ categories: {}, language: { default: 'en', translations: {} } });
void wrongDescription;
