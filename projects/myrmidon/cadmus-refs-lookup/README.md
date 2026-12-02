# CadmusRefsLookup

📦 `@myrmidon/cadmus-refs-lookup`

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.0.0.

- [CadmusRefsLookup](#cadmusrefslookup)
  - [RefLookupComponent](#reflookupcomponent)
    - [Usage](#usage)
  - [RefLookupSetComponent](#reflookupsetcomponent)
    - [Configuring Set](#configuring-set)
    - [More Dialogs](#more-dialogs)
    - [Using Lookup Providers in Real Apps](#using-lookup-providers-in-real-apps)
    - [Configuring Lookup Scopes](#configuring-lookup-scopes)
  - [LookupDocReferencesComponent](#lookupdocreferencescomponent)
  - [History](#history)
    - [11.1.0](#1110)
    - [10.0.8](#1008)
    - [10.0.7](#1007)
    - [10.0.5](#1005)
    - [10.0.3](#1003)
    - [10.0.2](#1002)
    - [10.0.1](#1001)
    - [10.0.0](#1000)
    - [9.0.1](#901)

## RefLookupComponent

Generic reference lookup component. This can be used to provide quick lookup into some data repository by just typing some letters of a resource's label. For instance, you might want to pick a VIAF record from its name, a geographical place by its toponym, etc.

- 🔑 `RefLookupComponent`
- 🚩 `cadmus-refs-lookup`
- ▶️ input:
  - `label` (`string?`)
  - `limit` (`number`, default=10): max number of items to retrieve for lookup.
  - `baseFilter` (`unknown`): the base filter object to supply when filtering data in this lookup. If you have more filtering criteria set by your client code, set this property to an object representing the filter criteria. This object will be used as the base object when invoking the lookup service.
  - `service`\* (`RefLookupService`)
  - `item` (`unknown?`): current lookup item.
  - `itemId` (`string?`): optional item ID to resolve via `service.getById()`. When set, the component calls `getById()` to resolve the full item. This should be the raw service-native ID; use `itemIdParser` on `RefLookupConfig` to strip consumer-level decoration before passing to this input.
  - `required` (`boolean?`)
  - `hasMore` (`boolean?`): true to show the _More_ button, emitting `moreRequest` when clicked.
  - `moreDialog` (`unknown`): the component to open in a dialog when the user clicks the _More_ button, to pick an item in a different way (e.g. with a full search UI). When set, the _More_ button is shown even if `hasMore` is false, and the item picked in the dialog becomes the lookup's `item` (emitting `itemChange`); `moreRequest` is not emitted. See [More Dialogs](#more-dialogs).
  - `moreDialogConfig` (`RefLookupMoreDialogConfig?`): the configuration of the dialog hosting `moreDialog`: like `optDialogConfig` (`title`, `width`, `height`, `minWidth`, `minHeight`, `maxWidth`, `maxHeight`, `panelClass`), plus `data`, any additional data for the dialog component.
  - `linkTemplate` (`string?`): the optional template to be used when building the URI pointing to the external resource and linked by the _Link_ button. The ID placeholder is represented by a property path included in `{}`, e.g. `{id}` or `{some.id}`. If undefined, no link button will be displayed.
  - `optDialog` (`unknown`): when using quick options, this is a component used to customize the lookup `options`.
  - `optDialogConfig` (`RefLookupOptDialogConfig?`): the configuration of the dialog hosting `optDialog`: `title`, `width`, `height`, `minWidth`, `minHeight`, `maxWidth`, `maxHeight`, `panelClass`. Use it for options components larger than a simple form, e.g. those including a map. When `height` is set, the options component fills the dialog's height (as a flex item), rather than scrolling within the default max height of the dialog content.
  - `options` (`unknown`): options for lookup.
  - `lookupProviderOptions` (`LookupProviderOptions?`): preset scopes for automatic options configuration. See [Configuring Lookup Scopes](#configuring-lookup-scopes).
- 🔥 output:
  - `itemChange` (`unknown`): fired when an item is picked.
  - `moreRequest` (`unknown?`): request for a more complex lookup. This receives the current item, if any. It is not emitted when `moreDialog` is set.

The lookup component is a general purpose lookup where:

- users can type some letters and get a list of matching items to pick from, thus using a quick search;
- the picked item can be 2-way bound with a parent component;
- optionally, users can have a button which opens web resource corresponding to the picked item directly in the browser;
- optionally, users can customize some quick-search options and have them passed to the search service;
- optionally, users can click a `more` button to get to some specialized UI allowing them to pick items with more advanced search criteria.

### Usage

To use the lookup, you must set the `service` property to the lookup service, implementing the `LookupService` interface, and optionally the current lookup `item`. Optionally set the `label` and `limit`, and `hasMore` to true if you want a _more_ button for more complex lookup.

(1) create a **service** acting as an adapter for the quick search by implementing interface `RefLookupService`. This interface has:

- `id`: a unique string identifier for the service (e.g. `'viaf'`, `'biblissima'`). Used to match against `lookupProviderOptions`.
- `getName`: function to retrieve a user-friendly name from the item model.
- `lookup`: function getting a filter implementing `RefLookupFilter`, returning an observable with matching items.
- `getById`: function getting a native item ID string, returning an observable with the matching item or undefined. The returned item must have the same shape as items returned by `lookup()`. Services that cannot support ID-based retrieval should return `of(undefined)`.

For an example, serverless implementation see [WebColorLookup](../../../src/app/refs/ref-lookup-pg/ref-lookup-pg.component.ts) in the demo app.

This service is then injected into the component hosting the lookup control, and passed to it via its `service` property.

(2) if your service requires **additional options**, just extend `RefLookupFilters` if they are provided by your program. In this case, typically your code will set the lookup's component `baseFilter` property so that it represents the additional filter criteria you want to preset. If instead the additional options can be changed by users, create a component representing these options, like `RefLookupDummyOptComponent` in the demo project.

This options component is a normal Angular component, but in its constructor you must inject:

- `@Inject(MAT_DIALOG_DATA) public data: any`: this gets the data with the options to be changed. Options are stored under the `options` property of `data`.
- `private _dialogRef: MatDialogRef<RefLookupOptionsComponent>`: this gets the reference to the dialog hosting your options component, so that you can use it to close the dialog, returning updated data if required.

Once you have created this options component, the component hosting the lookup control should provide two public properties:

- a property for the options component: e.g. `public optDialog: Type<any> = RefLookupDummyOptComponent;`.
- a property for the options data, e.g. `public options: any;`.
- optionally, a property for the options dialog configuration (`RefLookupOptDialogConfig`), e.g. to give it a title and a larger size: `public optDialogConfig = { title: 'Options', width: '90vw', height: '80vh' };`. When it has a height, the hosting dialog makes your component fill that height, so give your component's host a flex column layout to fill it (e.g. `:host { display: flex; flex-direction: column; height: 100%; }`).

These must then be bound to the lookup control, e.g.:

```html
<cadmus-refs-lookup [service]="service" [item]="item" [required]="true" [hasMore]="true" [optDialog]="optDialog" [options]="options" linkTemplate="http://www.colors.org/web-{name}.html" label="color" (itemChange)="onItemChange($event)" (moreRequest)="onMoreRequest()" />
```

Once this is in place, when the user clicks the options button he gets to a dialog with your options component. The options are then passed to the adapter service together with the filter whenever a search is requested.

(3) apart from the required properties `service` (and `optDialog` and `options` for user-defined options), when using your control you can also set:

- `baseFilter`: an object to be augmented with `text` and `limit` by the lookup component when fetching data from its service. This can contain additional filtering criteria, preset by your consumer code.
- `hasMore`: true to show the More button to open an advanced search.
- `item`: the currently picked item. The corresponding event is `itemChange`.
- `label`: the label to show in the lookup control.
- `linkTemplate`: a template used to build a full URI which can be visited for the picked item. This template should include between braces the name of the property representing the item's ID for the picked item. This name can also be a path, e.g. it can be `id` or `some.path.to.id`. You can add as many placeholders as you want with the same mechanism.
- `required`: true to make the item selection required. In this case, the lookup control will be wrapped in a red rectangle when no item is selected.

Useful events:

- `itemChange` fired when the user picks an item from the list resulting from a quick search.
- `moreRequest` fired when the user requests the advanced search by clicking the _More_ button. The component hosting the lookup control should handle this event and typically open some dialog with a search, lending back the item to be picked. Usually, you should rather set `moreDialog` to let the lookup itself open the dialog and pick its item: this is the only way which works also when the lookup is not directly in your template, e.g. inside a lookup set, an asserted composite ID, or an asserted chronotope (see [More Dialogs](#more-dialogs)).

## RefLookupSetComponent

A set of lookup items. Each has its own configuration and uses a specific service.

- 🔑 `RefLookupSetComponent`
- 🚩 `cadmus-refs-lookup-set`
- ▶️ input:
  - `configs`\* (`RefLookupConfig[]`)
  - `configId` (`string?`): the ID (`service.id`) of the configuration to select. When set and matching any of `configs`, that configuration is selected without emitting `configChange`; otherwise, the first configuration is selected.
  - `iconSize` (`IconSize`, default=24x24)
  - `lookupProviderOptions` (`LookupProviderOptions?`): preset scopes for automatic options configuration. See [Configuring Lookup Scopes](#configuring-lookup-scopes).
- 🔥 output:
  - `configChange` (`RefLookupConfig`): emitted when the currently selected lookup configuration changes.
  - `itemChange` (`RefLookupSetEvent`)
  - `moreRequest` (`RefLookupSetEvent`)

A lookup set is a combination of several lookup components, each connected to a different source.

Each lookup is **configured** via an instance of `RefLookupConfig`, having these properties:

- `name`: a human-friendly name for the lookup. Users will pick from a list displaying this name for each configuration.
- `iconUrl`: an optional icon URL to be displayed next to the name in the list. Icon size is specified by the `iconSize` property of the lookup set.
- `description`: a lookup description.
- `label`: the label to be displayed in the lookup control.
- `limit`: the maximum number of items to retrieve at each lookup. Default is 10.
- `baseFilter`: the base filter object to supply when filtering data in this lookup. If you have more filtering criteria set by your client code, set this property to an object representing the filter criteria. This object will be used as the base object when invoking the lookup service.
- `service`: the lookup service to use.
- `item`: the current lookup item, or undefined to start the lookup blank.
- `itemId`: the optional item ID to resolve via `service.getById()`. When set, the lookup component will call `getById()` to resolve the full item object. This should be a raw service-native ID; use `itemIdParser` to strip any consumer-level decoration.
- `itemIdGetter`: the optional function to get a string ID from an item. If undefined, the `item` object will be used.
- `itemIdParser`: optional function to parse a decorated/stored ID into the raw service-native ID. This is the inverse of `itemIdGetter` when it applies decoration (e.g. prefixing). If not set, `itemId` is used as-is.
- `itemLabelGetter`: the optional function to get a string label from an item. If undefined, the item object will be used.
- `required`: true if a value is required.
- `hasMore`: true to add a "More" button for more complex lookup. When the user clicks it, the corresponding `moreRequest` event will be emitted (unless `moreDialog` is set).
- `moreDialog`: the component to open in a dialog when the user clicks the "More" button. When set, the button is shown even if `hasMore` is false, and the item picked in the dialog becomes the lookup's item, emitting `itemChange` like an item picked from the quick search. See [More Dialogs](#more-dialogs).
- `moreDialogConfig` (`RefLookupMoreDialogConfig`): the configuration of the dialog hosting `moreDialog` (title, size, and additional `data`).
- `linkTemplate`: the optional template to be used when building the URI pointing to the external resource and linked by the Link button. The ID placeholder is represented by a property path included in `{}`, e.g. `{id}` or `{some.id}`. If undefined, no link button will be displayed.
- `optDialog`: when using quick options, this is a component used to customize the options bound to options.
- `optDialogConfig`: the configuration of the dialog hosting `optDialog` (title and size).
- `options`: the options for the lookup service.

The **set component** has these properties:

- `configs`: an array of configuration objects as illustrated above.
- `iconSize`: the size of the icons to use in the lookups list. Default is 24x24.

The events are:

- `itemChange`: emitted when an item is picked.
- `moreRequest`: emitted when a more request is issued.

Both these events provide the picked item, wrapped into a set of metadata:

- `configs`: the array of configurations used.
- `config`: the current config.
- `item`: the picked item.
- `itemId`: the ID of the picked item.
- `itemLabel`: the label of the picked item.

### Configuring Set

Typically you configure the lookup set at the application level:

(1) install all the lookup services you want to use, e.g.:

```bash
npm i @myrmidon/cadmus-refs-dbpedia-lookup @myrmidon/cadmus-refs-geonames-lookup @myrmidon/cadmus-refs-viaf-lookup
```

(2) for each of these services, provide an image in your app's assets. Typically you can use a 128x128 PNG image (see the examples in [this repository](https://github.com/vedph/cadmus_pura_app/tree/master/src/assets/img)).

(3) provide configuration for all the desired services which require it. In the case of this example, VIAF requires JSONP, geonames an API-enabled username, and DBPedia a proxy as it does not support neither CORS nor JSONP. So, in the `providers` array add:

```ts
// GeoNames lookup (see environment.prod.ts for the username)
{
  provide: GEONAMES_USERNAME_TOKEN,
  useValue: 'YOUR-GEONAMES-USERNAME',
},
// proxy
// ⚠️ if using interceptor options, ensure you add withInterceptorsFromDi() to the provideHttpClient call!
{
  provide: PROXY_INTERCEPTOR_OPTIONS,
  useValue: {
    proxyUrl: (window as any).__env?.apiUrl + 'proxy',
    urls: [
      'http://lookup.dbpedia.org/api/search',
      'http://lookup.dbpedia.org/api/prefix',
    ],
  },
},
```

To support JSONP you must either use `provideHttpClient(withJsonpSupport())` in `app.config.ts` (for module-less apps), or import `HttpClientJsonpModule` (because of a long-standing bug in Angular, remember to place this import BEFORE the `HttpClientModule` import!).

(4) configure the services in your consumer component or in the app's root component:

```ts
// sample app.component.ts

import { ASSERTED_COMPOSITE_ID_CONFIGS_KEY } from "@myrmidon/cadmus-refs-asserted-ids";
import { ViafRefLookupService } from "@myrmidon/cadmus-refs-viaf-lookup";
import { DbpediaRefLookupService } from "@myrmidon/cadmus-refs-dbpedia-lookup";
import { GeoNamesRefLookupService } from "@myrmidon/cadmus-refs-geonames-lookup";
import { RefLookupConfig } from "@myrmidon/cadmus-refs-lookup";

@Component({
  selector: "app-root",
  imports: [RouterOutlet, RouterModule, MatButtonModule, MatDividerModule, MatMenuModule, MatDividerModule, MatToolbarModule],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.scss",
})
export class AppComponent {
  public readonly version: string;

  constructor(env: EnvService, storage: RamStorageService) {
    this.version = env.get("version") || "";
    // ...
    // configure external lookup for asserted composite IDs
    this.configureLookup(storage);
  }

  private configureLookup(storage: RamStorageService): void {
    storage.store(ASSERTED_COMPOSITE_ID_CONFIGS_KEY, [
      {
        name: "colors",
        iconUrl: "/img/colors128.png",
        description: "Colors",
        label: "color",
        service: new WebColorLookup(),
        itemIdGetter: (item: any) => item?.value,
        itemLabelGetter: (item: any) => item?.name,
      },
      {
        name: "VIAF",
        iconUrl: "/img/viaf128.png",
        description: "Virtual International Authority File",
        label: "ID",
        service: inject(ViafRefLookupService),
        itemIdGetter: (item: any) => item?.viafid,
        itemLabelGetter: (item: any) => item?.term,
      },
      {
        name: "geonames",
        iconUrl: "/img/geonames128.png",
        description: "GeoNames",
        label: "ID",
        service: inject(GeoNamesRefLookupService),
        itemIdGetter: (item: any) => item?.geonameId,
        itemLabelGetter: (item: any) => item?.name,
      },
      {
        name: "whg",
        iconUrl: "/img/whg128.png",
        description: "World Historical Gazetteer",
        label: "ID",
        service: inject(WhgRefLookupService),
        itemIdGetter: (item: GeoJsonFeature) => item?.properties.place_id,
        itemLabelGetter: (item: GeoJsonFeature) => item?.properties.title,
      },
    ] as RefLookupConfig[]);
  }
}
```

### More Dialogs

A lookup provides a quick search: users type some letters and pick an item from a short list. This is fine when you know what you are looking for, but not when you need to explore the source in search of your item, or to set many search criteria. For these cases, a lookup provider can offer a dialog with a full-fledged UI (e.g. a search with maps for places, or a builder for Iconclass identifiers), opened by the lookup's _More_ button. Whatever the way used to get to it, the item picked in this dialog is the same kind of item picked by the quick search, so that consumers do not need to know where it comes from.

To use it, just set `moreDialog` (and optionally `moreDialogConfig`) in the lookup configuration, or bind them to the lookup component. When the user clicks _More_, the lookup:

1. opens `moreDialog` in a dialog, configured by `moreDialogConfig` (except for its `title` and `data`), passing it `RefLookupMoreDialogData` via `MAT_DIALOG_DATA`:
   - `title`: from `moreDialogConfig.title`;
   - `item`: the current lookup item, if any, so that the dialog can start from it;
   - `options`: the current lookup options, if any;
   - any property in `moreDialogConfig.data`.
2. when the dialog is closed with an item, sets it as the lookup's item, emitting `itemChange` (which in a lookup set becomes its `itemChange` event, with ID and label got via `itemIdGetter` and `itemLabelGetter`). When the dialog is closed without an item (`undefined` or `null`), the current item is not changed.

Lookup providers with a more dialog export its component and a default configuration for it:

| provider                                 | `moreDialog`                      | `moreDialogConfig`                |
| ---------------------------------------- | --------------------------------- | --------------------------------- |
| `@myrmidon/cadmus-refs-iconclass-lookup` | `IconclassBuilderDialogComponent` | `ICONCLASS_BUILDER_DIALOG_CONFIG` |
| `@myrmidon/cadmus-refs-pleiades-lookup`  | `PleiadesQueryDialogComponent`    | `PLEIADES_QUERY_DIALOG_CONFIG`    |

To **implement** a more dialog for your provider, create a component which:

- injects `MAT_DIALOG_DATA` to get its `RefLookupMoreDialogData` (you can extend this interface with your own properties, to be set via `moreDialogConfig.data`);
- injects `MatDialogRef` to close the dialog with the picked item, or with `undefined` when the user cancels. ⚠️ The item **must have the same shape** of the items returned by the `lookup` and `getById` methods of your lookup service, as it becomes the lookup's item: its name is got from the service's `getName`, and its ID and label from the configuration's `itemIdGetter` and `itemLabelGetter`;
- fills the dialog, when it has a height: give its host a flex column layout (e.g. `:host { display: flex; flex-direction: column; height: 100%; }`), and let `mat-dialog-content` grow (`flex: 1 1 auto; max-height: none; min-height: 0;`).

Then export a default `RefLookupMoreDialogConfig` for it, e.g. `{ title: 'My search', width: '95vw', maxWidth: '1600px', height: '90vh', maxHeight: '90vh' }`. Set its `maxHeight` too, as apps often set a default dialog max height (`MAT_DIALOG_DEFAULT_OPTIONS`) too low for a full UI.

`moreRequest` is still emitted when there is no `moreDialog`, so existing consumers handling it are not affected. Anyway, this event only reaches the component which directly hosts the lookup: when the lookup is inside another brick, the event bubbles up as an output (if at all), and there is no way to set the picked item back into the lookup. So, prefer `moreDialog` for any provider-specific UI.

### Using Lookup Providers in Real Apps

In a Cadmus app, lookups are rarely used directly in your templates. Rather, they are configured once at the app level, and used by bricks like asserted composite IDs (`@myrmidon/cadmus-refs-asserted-ids`), asserted chronotopes (`@myrmidon/cadmus-refs-asserted-chronotope`), or lookup doc references (`LookupDocReferencesComponent`), which read the configurations from the app settings (`RamStorageService`) under `LOOKUP_CONFIGS_KEY`, and render them via `RefLookupSetComponent` (or `RefLookupComponent`). So, to add a lookup provider to your app:

(1) **install** its package with its peer dependencies (listed in its README), e.g. for Iconclass:

```bash
npm i @myrmidon/cadmus-refs-iconclass-lookup @myrmidon/iconclass-api @myrmidon/iconclass-ui @myrmidon/iconclass-builder
```

(2) **provide** what the provider requires in `app.config.ts`: e.g. API keys or user names via injection tokens, or the proxy for services which do not support CORS (see [Configuring Set](#configuring-set)), and set the corresponding variables in `env.js`. If the provider uses a backend API, ensure that your API hosts it (see the provider's README).

(3) **configure** the lookup in your app component, setting all the properties you need, including its more dialog, if any:

```ts
import { inject } from "@angular/core";
import { LOOKUP_CONFIGS_KEY, RefLookupConfig } from "@myrmidon/cadmus-refs-lookup";
import { ICONCLASS_BUILDER_DIALOG_CONFIG, IconclassBuilderDialogComponent, IconclassNotation, IconclassRefLookupService } from "@myrmidon/cadmus-refs-iconclass-lookup";
import { PLEIADES_LOOKUP_OPTIONS_DIALOG_CONFIG, PLEIADES_QUERY_DIALOG_CONFIG, PleiadesLookupOptionsComponent, PleiadesQueryDialogComponent, PleiadesRefLookupService, PleiadesSearchResult } from "@myrmidon/cadmus-refs-pleiades-lookup";

// in your app component constructor, with storage: RamStorageService
storage.store(LOOKUP_CONFIGS_KEY, [
  {
    name: "Iconclass",
    iconUrl: "/img/iconclass128.png",
    description: "Iconclass classification system",
    label: "ID",
    service: inject(IconclassRefLookupService),
    itemIdGetter: (item: IconclassNotation) => item?.n,
    itemLabelGetter: (item: IconclassNotation) => item?.txt?.en || item?.n,
    linkTemplate: "https://iconclass.org/{n}",
    // More opens the Iconclass builder
    moreDialog: IconclassBuilderDialogComponent,
    moreDialogConfig: ICONCLASS_BUILDER_DIALOG_CONFIG,
  },
  {
    name: "Pleiades",
    iconUrl: "/img/pleiades128.png",
    description: "Pleiades gazetteer of ancient places",
    label: "ID",
    service: inject(PleiadesRefLookupService),
    itemIdGetter: (item: PleiadesSearchResult) => item?.id,
    itemLabelGetter: (item: PleiadesSearchResult) => item?.name,
    // the settings button opens the lookup filters
    optDialog: PleiadesLookupOptionsComponent,
    optDialogConfig: PLEIADES_LOOKUP_OPTIONS_DIALOG_CONFIG,
    // More opens the full Pleiades search
    moreDialog: PleiadesQueryDialogComponent,
    moreDialogConfig: PLEIADES_QUERY_DIALOG_CONFIG,
  },
] as RefLookupConfig[]);
```

The bricks read the configurations from the app settings, so store them before any brick is shown: typically, in the constructor of the app's root component, where `inject` is available as above.

(4) add the provider's icon (e.g. `iconclass128.png`) to your `public/img` folder.

That's all: every brick using the lookup configurations now shows the provider, with its _More_ button opening its dialog, and the item picked there is handled like any item picked from the quick search. You can customize a more dialog via `moreDialogConfig`, e.g. to change its title or size, or to pass it additional data supported by its component:

```ts
moreDialogConfig: {
  ...ICONCLASS_BUILDER_DIALOG_CONFIG,
  title: "Build subject",
  data: { language: "it", expandRefs: true },
},
```

### Configuring Lookup Scopes

The `RefLookupComponent` allows data lookup from a backend repository, using a modular approach. The component is generic, while the lookup service (and its eventual options) can be changed at will. Each lookup service is implemented in its own library in this workspace: so you will find libraries named `cadmus-refs-...-lookup` which implement lookup providers for API services like VIAF, WHG, Zotero, Biblissima, MOL, MUFI, DBpedia, etc.

In turn, a `RefLookupSetComponent` is just a collection of lookup providers where users pick a provider and then use a `RefLookupComponent` fed by it.

Use `lookupProviderOptions` to provide preset option scopes for lookup services. This allows consumer code to automatically configure lookup options based on context (e.g., limiting Biblissima searches to people only).

While lookup usually just relies on an input string typed by users, sometimes backend data is so huge that further options can be configured for each lookup provider in order to narrow the scope of the search. The original design for lookup providers relies on custom dialogs to let users set these options at will when needed. This is fine, but there also is an alternative mechanism to provide options. Some client code requires to change the options of their lookup sets or lookup components according to their context. For instance, a consumer component using a lookup set might want to change the options of a Biblissima lookup provider so that when it is looking for people it adds an option to limit results to a specific class of entities (`Q168`=human). This way, users will not get noise within results, which will be focused only on people and not other types of entities.

In these cases, you might want to provide a set of options presets for one or more lookup services. This is accomplished via the `lookupProviderOptions` property of both `RefLookupSetComponent` and `RefLookupComponent` (according to what you are using). This property is of type `LookupProviderOptions`; this can be undefined, and in this case everything will work just as it normally does. When defined, this property is essentially a map of maps, where:

- each provider to be configured is a property named after that provider ID (a string), whose value is an object; e.g. if the provider for VIAF has ID `viaf`, then the property name is `viaf`;
- this object is another map where each scope to be configured is a property with an arbitrary name (e.g. `q168` for the people scope in Biblissima+), whose value is an object.
- the object value has a `label` property (of type `string`, used to display the scope in the UI with a human-friendly name) and an `options` property (of `any` type, this will depend on the lookup provider and represents its options).

For instance this property value might look like this:

```json
{
  "biblissima": {
    "default": null,
    "q168": {
      "label": "people",
      "options": {
        "type": "Q168"
      }
    },
    "q282950": {
      "label": "works",
      "options": {
        "type": "Q282950"
      }
    }
  }
```

The corresponding type definition is:

```ts
interface LookupProviderOptionScope {
  label: string; // Display label for scope selector
  options: any; // Options to pass to the lookup service
}

type LookupProviderOptions = {
  [providerId: string]: {
    [scopeKey: string]: LookupProviderOptionScope | null;
  };
};
```

This means that when we select the lookup provider for Biblissima, there are 3 possible sets of options to be automatically defined:

```ts
public lookupProviderOptions: LookupProviderOptions = {
  biblissima: {
    default: null,  // Allow unlimited search
    q168: { label: 'people', options: { type: 'Q168' } },
    q282950: { label: 'works', options: { type: 'Q282950' } },
  }
};
```

- `q168` to search for people only.
- `q282950` to search for works only.
- there is also a `default` scope with null meaning that users can still search without any options, so in the full unlimited scope. If this is missing instead, users will be forced to pick a specific set, unless there is a single set; in this case, this single set will be automatically picked. So, if the consumer code just passed this value for `lookupProviderOptions`:

Both the `RefLookupSetComponent` and `RefLookupComponent` will have this additional property; the set component will pass it down to its child `RefLookupComponent`, e.g.:

```html
<cadmus-refs-lookup-set [configs]="configs" [lookupProviderOptions]="lookupProviderOptions" (itemChange)="onItemChange($event)" />
```

>Note that each service has a readonly string property implemented from the `RefLookupService` interface, which returns a unique ID for the service, named after it: so, for instance the VIAF lookup service will return `viaf` as its ID; the WHG lookup service will return `whg` as its ID; and so forth. These are just conventional constants. This is required in this scenario, because it allows us to uniquely identify each service from its key, and we need this ability to determine whether there is an automatic set of options for any given lookup service. Both the `RefLookupSetComponent` and `RefLookupComponent` receive as input lookup services, so both will have this ID at hand.

| Configuration            | Result                                           |
| ------------------------ | ------------------------------------------------ |
| Multiple scopes          | Shows scope selector, first option auto-selected |
| Single scope             | Auto-applied, no selector shown                  |
| `default: null` included | Allows unlimited search alongside scoped options |
| No `default` key         | Forces user to select a specific scope           |
| Empty or undefined       | Original behavior, no scope management           |

- whenever a lookup provider is selected in the component:
  - if `lookupProviderOptions` is defined, AND it has a property whose value is equal to the ID of the selected lookup provider:
    - if the object under that key has a single property, directly apply its `options` to the provider, i.e. cache these options as the current ones. Then, whenever `RefLookupService.lookup` is called, these options will be passed along and the provider will use them according to its own logic.
    - else if the object under that key is empty, just reset the cached options.
    - else if the object under that key has multiple properties, show an additional select control in the UI (using Angular Material, so `MatSelect`, just like for any other components in this workspace), populated with objects from `lookupProviderOptions`: each has a label to be displayed as the option text. Once populated, automatically pick the first option as the current one (this might also be `default`, with value=null, in case we allow non-scoped searches).
  - else, just reset the cached options.

Each `RefLookupService` has a readonly `id` property used for matching:

| Service                    | ID           |
| -------------------------- | ------------ |
| BiblissimaRefLookupService | `biblissima` |
| ViafRefLookupService       | `viaf`       |
| WhgRefLookupService        | `whg`        |
| DbpediaRefLookupService    | `dbpedia`    |
| GeoNamesRefLookupService   | `geonames`   |
| ZoteroRefLookupService     | `zotero`     |
| MufiRefLookupService       | `mufi`       |
| MolRefLookupService        | `mol`        |
| PinRefLookupService        | `pin`        |
| ItemRefLookupService       | `item`       |

The whole existing lookup logic is not affected by this addition. Existing code will continue to work without issues or regressions.
For those consumers which opt into this new feature, they will just provide `lookupProviderOptions` to their lookup components, whether they are sets or single lookup components. This will automatically enable the whole logic for pre-configuring options and/or letting users pick one of the options presets from a list.

## LookupDocReferencesComponent

A set of documental references (with the same model as those in `@myrmidon/cadmus-refs-doc-references`) with lookup capabilities. Each documental reference has a `citation` mandatory property representing the reference; lookup can provide this value using a set of lookup components and/or a citation.

- 🔑 `LookupDocReferencesComponent`
- 🚩 `cadmus-refs-lookup-doc-references`
- ▶️ input:
  - `references` (`DocReference[]`)
  - `typeEntries` (`ThesaurusEntry[]` or undefined, from 📚 `doc-reference-types`)
  - `tagEntries` (`ThesaurusEntry[]` or undefined, from 📚 `doc-reference-tags`)
  - `noLookup` (`boolean`) to disable the lookup set
  - `noCitation` (`boolean`) to disable the citation set
  - `defaultPicker` (`string`): either `citation` or `lookup` to set the default picker
  - `autoCloseOnPick` (`boolean`): true to auto-close the picker when a lookup item is picked
- 🔥 output:
  - `referencesChange` (`DocReference[]`)

Usage:

1. citation schemes and lookup providers are configured via injection, using `CitSchemeService` and `RamStorageService`. So, in your root component configure them like in this snippet:

```ts
// lookup
import { LOOKUP_CONFIGS_KEY, RefLookupConfig } from "@myrmidon/cadmus-refs-lookup";
// import the desired providers, e.g.:
import { ViafRefLookupService } from "@myrmidon/cadmus-refs-viaf-lookup";
import { GeoNamesRefLookupService } from "@myrmidon/cadmus-refs-geonames-lookup";
import { GeoJsonFeature, WhgRefLookupService } from "@myrmidon/cadmus-refs-whg-lookup";

// citation
import { CIT_SCHEME_SERVICE_SETTINGS_KEY, CitMappedValues, CitSchemeSettings, MapFormatter } from "@myrmidon/cadmus-refs-citation";

// ...
export class App {
  constructor() {
    // configure external lookup for asserted composite IDs
    this.configureLookup(storage);

    // configure citation service
    this.configureCitationService(storage);
  }

  private configureLookup(storage: RamStorageService): void {
    storage.store(LOOKUP_CONFIGS_KEY, [
      {
        name: "colors",
        iconUrl: "/img/colors128.png",
        description: "Colors",
        label: "color",
        service: new WebColorLookup(),
        itemIdGetter: (item: any) => item?.value,
        itemLabelGetter: (item: any) => item?.name,
      },
      {
        name: "VIAF",
        iconUrl: "/img/viaf128.png",
        description: "Virtual International Authority File",
        label: "ID",
        service: inject(ViafRefLookupService),
        itemIdGetter: (item: any) => item?.viafid,
        itemLabelGetter: (item: any) => item?.term,
      },
      {
        name: "geonames",
        iconUrl: "/img/geonames128.png",
        description: "GeoNames",
        label: "ID",
        service: inject(GeoNamesRefLookupService),
        itemIdGetter: (item: any) => item?.geonameId,
        itemLabelGetter: (item: any) => item?.name,
      },
      {
        name: "whg",
        iconUrl: "/img/whg128.png",
        description: "World Historical Gazetteer",
        label: "ID",
        service: inject(WhgRefLookupService),
        itemIdGetter: (item: GeoJsonFeature) => item?.properties.place_id,
        itemLabelGetter: (item: GeoJsonFeature) => item?.properties.title,
      },
    ] as RefLookupConfig[]);
  }

  private configureCitationService(storage: RamStorageService): void {
    // agl formatter for Odyssey
    const aglFormatter = new MapFormatter();
    const aglMap: CitMappedValues = {};
    for (let n = 0x3b1; n <= 0x3c9; n++) {
      // skip final sigma
      if (n === 0x3c2) {
        continue;
      }
      aglMap[String.fromCharCode(n)] = n - 0x3b0;
    }
    aglFormatter.configure(aglMap);

    storage.store(CIT_SCHEME_SERVICE_SETTINGS_KEY, {
      formats: {},
      schemes: {
        dc: DC_SCHEME,
        od: OD_SCHEME,
      },
      formatters: {
        agl: aglFormatter,
      },
    } as CitSchemeSettings);
  }
}
```

2. in your consumer component, import the component:

```ts
import { LookupDocReferencesComponent } from "@myrmidon/cadmus-refs-lookup";

// in imports, add:
// LookupDocReferencesComponent
```

3. in your consumer component template, use the component like this:

```html
<cadmus-refs-lookup-doc-references [typeEntries]="typeEntries" [references]="references" (referencesChange)="onReferencesChange($event)" />
```

## History

### 11.1.1

- 2026-12-02: 🐛 fixed `RefLookupComponent` rendering the options got by a previous service after its service changed (e.g. when switching provider in a `RefLookupSetComponent`), passing to the new service's `getName` items of another shape, which could throw (e.g. `Cannot read properties of undefined (reading 'indexOf')` when switching to ICONCLASS after picking an item from another provider). `items$` now emits the options with the service which got them (`RefLookupItems`), and only the options of the current service are rendered.
- 2026-12-02: 🐛 fixed the autocomplete `displayWith` of `RefLookupComponent`, which was passed the unbound `getLookupName` method, so that it always got an empty string: it now uses the bound `displayLookupName`.

### 11.1.0

- 2026-11-26: added more dialogs, so that the _More_ button of a lookup can open a provider-specific UI to pick the item, working wherever the lookup is used (see [More Dialogs](#more-dialogs)). Previously, the button just emitted `moreRequest`, which could be handled only by the component directly hosting the lookup: inside other bricks (lookup sets, asserted composite IDs, asserted chronotopes) the picked item could not be set back into the lookup. These changes are backwards compatible:
  - `RefLookupComponent`: new `moreDialog` and `moreDialogConfig` inputs, and `showMore` signal. When `moreDialog` is set, the _More_ button is shown even without `hasMore`, opens the dialog with `RefLookupMoreDialogData` (`title`, `item`, `options`, and the properties of `moreDialogConfig.data`), and sets the item it closes with as the lookup's item; `moreRequest` is not emitted. Without `moreDialog`, nothing changes.
  - `RefLookupConfig`: new `moreDialog` and `moreDialogConfig` properties, passed by `RefLookupSetComponent` (and by the place lookup of `AssertedChronotopeComponent`, from `@myrmidon/cadmus-refs-asserted-chronotope` 12.1.0).
  - new `RefLookupMoreDialogConfig` and `RefLookupMoreDialogData` interfaces.

### unreleased

- 2026-10-30: added `optDialogConfig` to `RefLookupComponent` (and to `RefLookupConfig`, passed by `RefLookupSetComponent` and by the place lookup of `AssertedChronotopeComponent`), so that the options dialog can have a title and a custom size, e.g. for an options component with a map. With a `height`, `RefLookupOptionsComponent` makes the options component fill the dialog instead of capping it at the default content max height. `RefLookupOptionsComponent` no longer renders an empty title when there is none.

- 2026-10-13: added `configId` to `RefLookupSetComponent` to let consumers select a lookup configuration by its service ID. Also, when the selected configuration is removed from `configs` the first one is selected.
- 2026-10-01: `RefLookupComponent` options list: `@for` now tracks by `$index` instead of by item identity. Each lookup response carries fresh item objects, and items have no common identity field because each service defines its own shape. So identity tracking destroyed and re-created every `mat-option` on each response, which Angular reports as `NG0956` in dev mode. Index tracking reuses the option elements and updates their bindings, and picking a reused option still selects the item currently shown.
- 2026-10-01: fixed 5 failing `RefLookupComponent` tests (harness issues): the `items$` tests now run change detection after setting the lookup value, because `toObservable` emits only then; the clear button accessibility test waits for rendering to complete, because `MatTooltip` sets `aria-describedby` in an `afterNextRender` hook.

### 10.0.8

- 2026-02-06:
  - added `getById(id)` to `RefLookupService` interface for reverse-lookup by ID.
  - added `itemId` input to `RefLookupComponent` for resolving an item from its ID via `getById`.
  - added `itemId`, `itemIdParser` to `RefLookupConfig` for set component support.
  - implemented `getById` in all lookup service adapters (VIAF, WHG, GeoNames, Zotero, MUFI, MOL, ITEM; stubs for DBpedia, Biblissima, PIN).

### 10.0.7

- 2026-02-04: added lookup scopes.

### 10.0.5

- 2025-10-01:
  - lookup: added progress bar.
  - lookup doc references:
    - full reactivity.
    - added `autoCloseOnPick` to `LookupDocReferencesComponent` and `LookupDocReferenceComponent`.
  - added Zotero infrastructure to app.

### 10.0.3

- 2025-09-10: refactored for `OnPush`.

### 10.0.2

- 2025-07-30: fix missing thesauri in doc references of asserted chronotope date.

### 10.0.1

- 2025-07-15: make lookup doc references deal with missing lookup or citation configurations.

### 10.0.0

- 2025-07-15: ⚠️ renamed selectors with `cadmus-ref-` to `cadmus-refs-` to get uniform naming conventions.

### 9.0.1

- 2025-06-04: ⚠️ added constant `LOOKUP_CONFIGS_KEY` to replace `ASSERTED_COMPOSITE_ID_CONFIGS_KEY` from `cadmus-refs-asserted-ids` which would cause a cyclic reference as `cadmus-refs-asserted-ids` depends on this `cadmus-refs-lookup` library, which in turn would depend on `cadmus-refs-asserted-ids` for that constant. Consequently, the const has been renamed with a more generic name.
- 2025-03-25: added `LookupDocReferencesComponent`. This implied adding these additional dependencies to this library:
  - `@myrmidon/cadmus-refs-doc-references` (for the references data model);
  - `@myrmidon/cadmus-refs-citation` (for citations).
- 2025-01-27: fix `baseFilter` accessor (and similar signalized properties) in [ref-lookup-component](./src/lib/ref-lookup/ref-lookup.component.ts).
