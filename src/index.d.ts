import type * as CookieConsent from 'vanilla-cookieconsent';

export interface ServiceCookieTable {
    /** Closes the table under this text. Without it the table is always open. */
    caption?: string;

    /** Column names. Default: `preferencesModal.serviceCookieHeaders`. */
    headers?: Record<string, string>;

    body: Record<string, string>[];
}

export interface ServiceText {
    /** Default: the `label` from the config, then the key of the service. */
    label?: string;

    /** Text under the name, can contain HTML. */
    description?: string;

    cookieTable?: ServiceCookieTable;
}

export interface Section extends CookieConsent.Section {
    /** Texts of the services of `linkedCategory`. A string is only the name. */
    services?: Record<string, string | ServiceText>;
}

export interface PreferencesModalOptions extends Omit<CookieConsent.PreferencesModalOptions, 'sections'> {
    sections: Section[];

    /** Column names for all the service cookie tables of this language. */
    serviceCookieHeaders?: Record<string, string>;
}

export interface Translation extends Omit<CookieConsent.Translation, 'preferencesModal'> {
    preferencesModal: PreferencesModalOptions;
}

export interface Config extends Omit<CookieConsent.CookieConsentConfig, 'language'> {
    language: Omit<CookieConsent.CookieConsentConfig['language'], 'translations'> & {
        translations: Record<string, string | Translation | (() => Translation) | (() => Promise<Translation>)>;
    };
}

/** Returns a new config for `CookieConsent.run()`. The given config is not changed. */
export function withServices(config: Config): CookieConsent.CookieConsentConfig;
