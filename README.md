# cookieconsent-services

Translated names, descriptions and cookie lists for every service in [CookieConsent](https://github.com/orestbida/cookieconsent) v3.

![Preferences window: each service has a description and a list of its cookies](docs/preferences.png)

CookieConsent lets visitors switch single services on and off, but a service has only a `label`, and it is the same in all languages. This package adds the missing texts to your translation files:

- **Service names in each language**, loaded together with the translation.
- **A description** under the name.
- **A cookie table for each service**, open or folded.

It works with the original library, not a fork of it.

## Install

```sh
npm install vanilla-cookieconsent github:bydarkpixel/cookieconsent-services#v0.1.1
```

You need `vanilla-cookieconsent` 3.1 or newer.

## Use

Wrap your config in `withServices()`:

```js
import * as CookieConsent from 'vanilla-cookieconsent';
import { withServices } from 'cookieconsent-services';

import 'vanilla-cookieconsent/dist/cookieconsent.css';
import 'cookieconsent-services/style.css';

CookieConsent.run(
    withServices({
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
            translations: {
                en: '/cookies/en.json',
                de: '/cookies/de.json',
            },
        },
    }),
);
```

Then describe the services in each translation, in the section of their category:

```json
{
    "preferencesModal": {
        "serviceCookieHeaders": {
            "name": "Cookie",
            "purpose": "Purpose",
            "duration": "Expires"
        },
        "sections": [
            {
                "title": "Statistics and media",
                "linkedCategory": "analytics",
                "services": {
                    "matomo": {
                        "label": "Matomo",
                        "description": "Counts visits. The data stays on our own server.",
                        "cookieTable": {
                            "caption": "2 cookies",
                            "body": [
                                { "name": "_pk_id", "purpose": "Recognises a returning visitor", "duration": "13 months" },
                                { "name": "_pk_ses", "purpose": "Groups the pages of one visit", "duration": "30 minutes" }
                            ]
                        }
                    },
                    "youtube": "YouTube videos"
                }
            }
        ]
    }
}
```

Translations can be objects, URLs or functions, as in CookieConsent itself.

## Options

Each service in `services` is a string (only the name) or an object:

| Key | What it does |
| --- | --- |
| `label` | The name. Without it, the `label` from your config is used, then the service key. |
| `description` | Text under the name. |
| `cookieTable.body` | One object per cookie. |
| `cookieTable.headers` | Columns of this table. Without it, `serviceCookieHeaders` is used. |
| `cookieTable.caption` | With a caption the table is folded, and a click opens it. Without a caption it is always open. |

A service without texts looks the same as before. If a translation describes a service that is not in the config, you get a warning in the console.

## Good to know

- Texts are inserted as HTML, like all other texts in CookieConsent. Do not put visitor input into them.
- The tables are information for people. To delete cookies when a service is switched off, use `cookies` in the [service config](https://cookieconsent.orestbida.com/reference/configuration-reference.html), as before.
- Dark mode, right-to-left languages and your own `--cc-*` colours keep working.
- TypeScript types are included.

## Demo

```sh
git clone https://github.com/bydarkpixel/cookieconsent-services
cd cookieconsent-services && npm install && npm run demo
```

## Help

Questions and bugs: [open an issue](https://github.com/bydarkpixel/cookieconsent-services/issues). If you want somebody to set this up for you, write to [DarkPixel](https://dark-pixel.com).

## License

MIT. This is an independent add-on, not made by the author of CookieConsent.
