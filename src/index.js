/**
 * Lets the translations of a CookieConsent config carry the texts of the services:
 * their names, descriptions and cookie lists. Returns a new config for `CookieConsent.run()`.
 */
export function withServices(config) {
    const categories = copyCategories(config.categories);
    const services = listServices(config.categories, categories);
    const { translations } = config.language;

    return {
        ...config,
        categories,
        language: {
            ...config.language,
            translations: mapValues(translations, (translation) => wrapTranslation(translation, services)),
        },
    };
}

function wrapTranslation(translation, services) {
    if (typeof translation === 'string') {
        return async () => addServices(await fetchTranslation(translation), services);
    }

    if (typeof translation === 'function') {
        return async () => addServices(await translation(), services);
    }

    return addServices(translation, services);
}

/**
 * CookieConsent reads `sections` once, at the moment it draws the preferences window, and the
 * service labels right after it. Setting the labels in the getter keeps them in the language that
 * is being drawn, even if several translations are loading at the same time.
 */
function addServices(translation, services) {
    if (!translation?.preferencesModal?.sections) {
        return translation;
    }

    const { sections, serviceCookieHeaders } = translation.preferencesModal;

    warnAboutUnknownServices(sections, services);

    const labels = services.map(({ category, name, defaultLabel }) =>
        renderService({
            defaultLabel,
            text: findText(sections, category, name),
            cookieHeaders: serviceCookieHeaders,
        }),
    );

    return {
        ...translation,
        preferencesModal: {
            ...translation.preferencesModal,
            get sections() {
                services.forEach(({ target }, index) => (target.label = labels[index]));

                return sections;
            },
        },
    };
}

function findText(sections, category, name) {
    const section = sections.find(({ linkedCategory, services }) => linkedCategory === category && services?.[name]);

    return section?.services[name];
}

function warnAboutUnknownServices(sections, services) {
    sections.forEach(({ linkedCategory, services: texts }) => {
        Object.keys(texts ?? {})
            .filter((key) => !services.some(({ category, name }) => category === linkedCategory && name === key))
            .forEach((key) => {
                console.warn(
                    `[cookieconsent-services] The translation describes the service "${key}", ` +
                        `but the category "${linkedCategory}" has no such service.`,
                );
            });
    });
}

/**
 * The name stays a plain text at the start of the label: CookieConsent uses the text outside of
 * tags as the accessible name of the switch.
 */
function renderService({ defaultLabel, text, cookieHeaders }) {
    if (!text || typeof text === 'string') {
        return text || defaultLabel;
    }

    const { label, description, cookieTable } = text;

    const details = [
        description && `<div class="pm__service-desc">${description}</div>`,
        cookieTable?.body?.length > 0 &&
            renderCookieTable({ ...cookieTable, headers: cookieTable.headers ?? cookieHeaders }),
    ].filter(Boolean);

    return (label || defaultLabel) + details.join('');
}

function renderCookieTable({ caption, headers, body }) {
    // An exception here would leave the visitor without the whole cookie banner.
    if (!headers) {
        console.error(
            '[cookieconsent-services] A cookie table is left out because it has no headers: set `headers` in the ' +
                'table or `serviceCookieHeaders` in `preferencesModal`.',
        );

        return '';
    }

    const table = [
        '<table class="pm__section-table"><thead class="pm__table-head"><tr>',
        ...Object.values(headers).map((header) => `<th class="pm__table-th" scope="col">${header}</th>`),
        '</tr></thead><tbody class="pm__table-body">',
        ...body.map((row) => renderCookie(row, headers)),
        '</tbody></table>',
    ].join('');

    if (!caption) {
        return `<div class="pm__service-cookies">${table}</div>`;
    }

    return `<details class="pm__service-cookies"><summary>${caption}</summary>${table}</details>`;
}

function renderCookie(row, headers) {
    const cells = Object.entries(headers).map(
        ([key, header]) =>
            `<td class="pm__table-td" data-column="${escapeAttribute(header)}"><div>${row[key] ?? ''}</div></td>`,
    );

    return `<tr class="pm__table-tr">${cells.join('')}</tr>`;
}

function escapeAttribute(value) {
    return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}

/** Behaves like CookieConsent itself: a failed request gives `false`, and CookieConsent reports it. */
async function fetchTranslation(url) {
    try {
        const response = await fetch(url);

        return response.ok && (await response.json());
    } catch (error) {
        console.error(error);

        return false;
    }
}

function listServices(originals, copies) {
    return Object.entries(originals).flatMap(([category, { services }]) =>
        Object.entries(services ?? {}).map(([name, service]) => ({
            category,
            name,
            defaultLabel: service?.label || name,
            target: copies[category].services[name],
        })),
    );
}

function copyCategories(categories) {
    return mapValues(categories, (category) => {
        if (!category.services) {
            return category;
        }

        return { ...category, services: mapValues(category.services, (service) => ({ ...service })) };
    });
}

function mapValues(object, callback) {
    return Object.fromEntries(Object.entries(object).map(([key, value]) => [key, callback(value)]));
}
