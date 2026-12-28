import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import { withServices } from '../src/index.js';
import { CookieConsent } from './support/browser.js';
import { config, serviceNames, serviceRows, translation } from './support/config.js';

const english = translation('Cookies', {
    matomo: { label: 'Matomo statistics', description: 'Counts <b>visits</b>.' },
    clarity: 'Clarity recordings',
});

const german = translation('Cookies (DE)', {
    matomo: { label: 'Matomo-Statistik', description: 'Zählt Besuche.' },
    clarity: 'Clarity-Aufzeichnungen',
});

async function run(options) {
    await CookieConsent.run(withServices(options));
    CookieConsent.showPreferences();
}

beforeEach(() => {
    mock.method(console, 'warn', () => {});
});

afterEach(() => {
    CookieConsent.reset(true);
    document.body.innerHTML = '';
    document.documentElement.className = '';
    mock.restoreAll();
});

describe('names and descriptions', () => {
    test('come from the translation', async () => {
        await run(config({ en: english }));

        const [matomo, clarity] = serviceRows();

        assert.equal(matomo.name, 'Matomo statistics');
        assert.equal(matomo.description, 'Counts <b>visits</b>.');
        assert.equal(clarity.name, 'Clarity recordings');
        assert.equal(clarity.description, undefined);
    });

    test('follow the language', async () => {
        await run(config({ en: english, de: german }));
        await CookieConsent.setLanguage('de');

        assert.deepEqual(serviceNames(), ['Matomo-Statistik', 'Clarity-Aufzeichnungen']);
        assert.equal(serviceRows()[0].description, 'Zählt Besuche.');

        await CookieConsent.setLanguage('en');

        assert.deepEqual(serviceNames(), ['Matomo statistics', 'Clarity recordings']);
    });

    test('fall back to the label of the config, then to the key', async () => {
        await run(config({ en: english, sk: translation('Cookies (SK)') }));
        await CookieConsent.setLanguage('sk');

        assert.deepEqual(serviceNames(), ['Matomo', 'clarity']);
    });

    test('fall back when only the description is translated', async () => {
        await run(config({ en: translation('Cookies', { matomo: { description: 'Counts visits.' } }) }));

        assert.equal(serviceRows()[0].name, 'Matomo');
        assert.equal(serviceRows()[0].description, 'Counts visits.');
    });

    test('keep the accessible name of the switch short', async () => {
        await run(config({ en: english }));

        assert.deepEqual(
            serviceRows().map(({ toggleName }) => toggleName),
            ['Matomo statistics', 'Clarity recordings'],
        );
    });

    test('of the same service in two categories stay apart', async () => {
        const texts = translation('Cookies', { google: 'Google Analytics' });
        texts.preferencesModal.sections.push({
            title: 'Ads',
            linkedCategory: 'ads',
            services: { google: 'Google Ads' },
        });

        await run(
            config({ en: texts }, { analytics: { services: { google: {} } }, ads: { services: { google: {} } } }),
        );

        assert.deepEqual(serviceNames(), ['Google Analytics', 'Google Ads']);
    });
});

describe('cookie tables', () => {
    const headers = { name: 'Cookie', duration: 'Expires "after"' };
    const body = [{ name: '_pk_id', duration: '13 months' }, { name: '_pk_ses' }];

    function tableOf(cookieTable, extra) {
        return run(config({ en: translation('Cookies', { matomo: { cookieTable } }, extra) }));
    }

    test('have the columns of the headers', async () => {
        await tableOf({ headers, body });

        const table = document.querySelector('.pm__service .pm__section-table');
        const cells = [...table.querySelectorAll('td')];

        assert.deepEqual(
            [...table.querySelectorAll('th')].map((th) => th.textContent),
            ['Cookie', 'Expires "after"'],
        );
        assert.deepEqual(
            cells.map((td) => td.textContent),
            ['_pk_id', '13 months', '_pk_ses', ''],
        );
        assert.equal(cells[1].dataset.column, 'Expires "after"');
    });

    test('use the shared headers of the language', async () => {
        await tableOf({ body }, { serviceCookieHeaders: headers });

        assert.equal(document.querySelectorAll('.pm__service th').length, 2);
    });

    test('are closed under a caption', async () => {
        await tableOf({ caption: '2 cookies', headers, body });

        const details = document.querySelector('.pm__service details');

        assert.equal(details.open, false);
        assert.equal(details.querySelector('summary').textContent, '2 cookies');
        assert.equal(serviceRows()[0].toggleName, 'Matomo');
    });

    test('are left out when they are empty', async () => {
        await tableOf({ caption: 'No cookies', body: [] });

        assert.equal(document.querySelector('.pm__service table'), null);
    });

    test('are left out without headers, and the banner still works', async () => {
        const error = mock.method(console, 'error', () => {});

        await tableOf({ body });

        assert.equal(error.mock.callCount(), 1);
        assert.match(error.mock.calls[0].arguments[0], /serviceCookieHeaders/);
        assert.equal(document.querySelector('.pm__service table'), null);
        assert.deepEqual(serviceNames(), ['Matomo', 'clarity']);
    });

    test('use the shared headers when their own are empty in the JSON', async () => {
        await tableOf({ headers: null, body }, { serviceCookieHeaders: headers });

        assert.equal(document.querySelectorAll('.pm__service th').length, 2);
    });
});

describe('translations', () => {
    test('can be functions', async () => {
        await run(config({ en: () => english, de: async () => german }));
        assert.deepEqual(serviceNames(), ['Matomo statistics', 'Clarity recordings']);

        await CookieConsent.setLanguage('de');
        assert.deepEqual(serviceNames(), ['Matomo-Statistik', 'Clarity-Aufzeichnungen']);
    });

    test('can be JSON files', async () => {
        const request = mock.method(globalThis, 'fetch', async () => Response.json(german));

        await run(config({ en: english, de: '/translations/de.json' }));
        await CookieConsent.setLanguage('de');

        assert.deepEqual(request.mock.calls[0].arguments, ['/translations/de.json']);
        assert.deepEqual(serviceNames(), ['Matomo-Statistik', 'Clarity-Aufzeichnungen']);
    });

    test('that cannot be loaded give the error of CookieConsent', async () => {
        mock.method(globalThis, 'fetch', async () => new Response('', { status: 404 }));
        await run(config({ en: english, de: '/translations/de.json' }));

        await assert.rejects(
            async () => CookieConsent.setLanguage('de'),
            (error) => error === "Could not load translation for the 'de' language",
        );
        assert.deepEqual(serviceNames(), ['Matomo statistics', 'Clarity recordings']);
    });

    test('that load at the same time do not mix', async () => {
        const gate = Promise.withResolvers();
        const load = async (texts) => {
            await gate.promise;
            return texts;
        };

        await run(config({ en: english, de: () => load(german), sk: () => load(translation('Cookies (SK)')) }));

        const changes = [CookieConsent.setLanguage('de'), CookieConsent.setLanguage('sk')];
        gate.resolve();
        await Promise.all(changes);

        assert.equal(document.querySelector('.pm__title').textContent, 'Cookies (SK)');
        assert.deepEqual(serviceNames(), ['Matomo', 'clarity']);
    });

    test('without a preferences window or services still work', async () => {
        const onlyBanner = { consentModal: { title: 'Cookies', acceptAllBtn: 'OK' } };
        const wrapped = withServices(config({ en: onlyBanner }, { necessary: {} }));

        assert.deepEqual(wrapped.language.translations.en, onlyBanner);
        await CookieConsent.run(wrapped);
        assert.equal(document.querySelector('.cm__title').textContent, 'Cookies');
    });
});

test('the services keep working after a language change', async () => {
    const onAccept = mock.fn();
    const services = { matomo: { label: 'Matomo', onAccept }, clarity: {} };

    await run(config({ en: english, de: german }, { analytics: { services } }));
    await CookieConsent.setLanguage('de');
    CookieConsent.acceptService('matomo', 'analytics');

    assert.equal(onAccept.mock.callCount(), 1);
    assert.deepEqual(CookieConsent.getUserPreferences().acceptedServices.analytics, ['matomo']);
    assert.equal(serviceRows()[0].input.checked, true);
});

test('the given config is not changed', async () => {
    const options = config({ en: english, de: german });
    const before = structuredClone(options);

    await run(options);
    await CookieConsent.setLanguage('de');

    assert.deepEqual(options, before);
});

test('a text for an unknown service gives a warning', async () => {
    withServices(config({ en: translation('Cookies', { matomoo: 'Matomo' }) }));

    assert.equal(console.warn.mock.callCount(), 1);
    assert.match(console.warn.mock.calls[0].arguments[0], /"matomoo".*"analytics"/);
});

test('a translation from a CMS can have "services": null', async () => {
    const translated = translation('Cookies', null);

    translated.preferencesModal.sections[0].services = null;

    await run(config({ en: translated }));

    assert.deepEqual(serviceNames(), ['Matomo', 'clarity']);
});
