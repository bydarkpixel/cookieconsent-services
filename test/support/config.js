export function translation(title, services, extra = {}) {
    return {
        consentModal: { title, acceptAllBtn: 'OK', showPreferencesBtn: 'More' },
        preferencesModal: {
            title,
            savePreferencesBtn: 'Save',
            ...extra,
            sections: [{ title: 'Intro' }, { title: 'Analytics', linkedCategory: 'analytics', services }],
        },
    };
}

export function config(translations, categories) {
    return {
        categories: categories ?? {
            necessary: { enabled: true, readOnly: true },
            analytics: {
                services: {
                    matomo: { label: 'Matomo', cookies: [{ name: /^_pk/ }] },
                    clarity: {},
                },
            },
        },
        language: { default: 'en', translations },
    };
}

export function serviceRows() {
    return [...document.querySelectorAll('.pm__service')].map((row) => ({
        title: row.querySelector('.pm__service-title'),
        name: row.querySelector('.pm__service-title').firstChild.textContent,
        description: row.querySelector('.pm__service-desc')?.innerHTML,
        toggleName: row.querySelector('.toggle__label').textContent,
        input: row.querySelector('input'),
    }));
}

export function serviceNames() {
    return serviceRows().map(({ name }) => name);
}
