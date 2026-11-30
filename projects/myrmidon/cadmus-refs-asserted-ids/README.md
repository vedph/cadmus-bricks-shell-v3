# CadmusRefsAssertedIds

📦 `@myrmidon/cadmus-refs-asserted-ids`

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.0.0.

- [CadmusRefsAssertedIds](#cadmusrefsassertedids)
  - [External IDs](#external-ids)
  - [Internal IDs](#internal-ids)
  - [ID Components](#id-components)
    - [AssertedCompositeIdComponent](#assertedcompositeidcomponent)
      - [Tag Settings](#tag-settings)
      - [Features](#features)
    - [AssertedCompositeIdsComponent](#assertedcompositeidscomponent)
    - [AssertedIdFeaturesComponent](#assertedidfeaturescomponent)
    - [PinTargetLookupComponent](#pintargetlookupcomponent)
  - [Configuring Asserted ID](#configuring-asserted-id)
    - [Configuring Lookup Providers](#configuring-lookup-providers)
    - [Configuring Taxonomy Store](#configuring-taxonomy-store)
    - [Configuring Features](#configuring-features)
      - [App-Level Settings](#app-level-settings)
      - [Editor-Level Settings](#editor-level-settings)
      - [Feature Settings Reference](#feature-settings-reference)
      - [Things to Consider](#things-to-consider)
    - [Defining Index Lookups](#defining-index-lookups)
  - [Legacy Components](#legacy-components)
    - [AssertedIdComponent](#assertedidcomponent)
    - [AssertedIdsComponent](#assertedidscomponent)
  - [History](#history)
    - [10.0.14](#10014)
    - [10.0.13](#10013)
    - [10.0.10](#10010)
    - [10.0.9](#1009)
    - [10.0.8](#1008)
    - [10.0.5](#1005)
    - [10.0.4](#1004)
    - [10.0.3](#1003)
    - [10.0.2](#1002)
    - [10.0.0](#1000)
    - [9.0.0](#900)
    - [8.0.1](#801)

The asserted ID and asserted composite IDs bricks provide a way to include _external_ or _internal_ references to resource identifiers, whatever their type and origin. These components are the foundation for pin-based links in links part and links fragment types, as they provide both external and internal links, optionally accompanied by an assertion.

Additionally, since version 10.1.0 they can target also editable taxonomies from the [Cadmus Taxonomies Store](https://vedph.github.io/cadmus-doc/models/taxonomies.html).

## External IDs

External IDs are provided by users, either manually or with the aid of lookup services. Cadmus already provides a set of builtin lookup providers for popular web APIs like VIAF, DBPedia, Geonames, and WHG, and you can add as many as you want.

At a minimum, an external ID is just a string representing an identifier. Usually this is globally unique, or it is unique only within the scope defined by its context. For instance, a DBPedia ID is a URI, which makes it a globally unique identifier; while the numeric ID assigned to an entity in a RDBMS is unique only in the scope of its table in that database.

According to their type and purpose, such IDs can thus be totally opaque for human users, like a number; or provide a hint about their target, like e.g. the URI for Marco Polo in DBPedia: <http://dbpedia.org/resource/Marco_Polo>.

So, in its most complete model an external ID has:

- a value for the ID itself, whether it's globally unique or not.
- a human-friendly label conventionally attached to the ID.
- an optional scope.
- an optional tag, which can be used to group or classify IDs in some way.

An external ID can also come from a taxonomy. In this case:

- the GID is built as `@TX:TREEID/NODEKEY` where `@TX:` is a fixed prefix (meaning the GID refers to a taxonomy), `TREEID` is the tree's ID (an arbitrary ID), and `NODEKEY` the node's key. The node's key is a string unique only within its tree; that's why we build a global ID by prefixing its tree ID. Internally, in the taxonomies store each ID has a unique numeric ID, but this is just an implementation detail and nodes are always referred by their key.
- the label comes from the node's label.

## Internal IDs

Every Cadmus object (item, part or fragment) has its own own _globally unique identifier_, which is an opaque GUID like `401267e7-282c-40e6-8f47-67be54382b07`. These identify the objects; but the framework is completely agnostic with reference to their model: the item is just an empty box, while objects put in it (parts or fragments) can have any model. This is a requirement for those objects to be composable and reusable in the context of an open-ended, dynamic modeling.

The only way Cadmus has to link a part or an entry inside it is via "**pins**", i.e. name=value pairs which the part or fragment exposes in the index whenever it is saved. The part or fragment is the only component which knows what is inside its model; for the rest of the system, it is (and must be) a blackbox. Therefore, these pins are assigned by the object itself by reflecting on its own data, and act as target points for internal links.

Typically, according to the nature of each model, some pins can be designed to be used as anchor points and refer to the object as a whole, or to an entry in its model, when the model contains multiple entries. For instance, in a part with a list of manuscript [decorations](https://github.com/vedph/cadmus-codicology/blob/master/docs/cod-decorations.md), there are multiple entries, one per decoration; and one might want to target a specific decoration. To this end, each decoration has an `eid` property which represents a human-friendly, arbitrary string used to identify it, like `angel`. These identifiers are like the IDs you may type in a TEI document using the `@xml:id` attribute: they are short and human-friendly, and also allow to deeply link a subset of the object's data.

So, internal IDs are human-friendly identifiers connected to any data in the Cadmus database. They can refer to:

- a specific _internal entry_ inside a part or fragment containing multiple entries (typically via a property conventionally named `eid`);
- a specific _part or fragment_ (via any of its pins designed or chosen to represent the object as a whole);
- an _item_ as a whole (via its [metadata part](https://github.com/vedph/cadmus-general/blob/master/docs/metadata.md)'s `eid` metadatum): this is more tricky, because items are just containers of parts and fragments. So, they have no pins at all on their own, except for those connected to their fixed set of metadata (like title), which usually are not convenient as identifiers, unless you have a well-defined convention for assigning titles. So, conventionally the metadata part is used to provide a human-friendly ID for the item as a whole: whenever the item contains that part, and that part has a metadatum with name=`eid`, this is assumed to be the item's human-friendly ID. So, a user might enter a metadatum like e.g. `eid`=`vat_lat_123`, and use it as the human friendly identifier for a manuscript item corresponding to Vat.Lat.123.

Thus, ultimately all EIDs are based on a search pins. Each _pin name is unique only in the context of the part or fragment defining it_, so that pin design is not constrained; yet, a pin can easily be turned into a globally unique identifier by adding to it other data. For instance, given that every part or fragment has its own globally unique ID, you can just prepend it to the pin name to get a globally unique internal ID pointing to a specific feature of a specific part or fragment. Thus, we get the best of both worlds: when entering data, users are free to define pins as arbitrary, easy to use strings (e.g. "angel1", "angel2", "devil", etc.); but the general architecture also provides a way for making them globally unique, so they do not have to worry about that. All what they need to care about is that they are unique within the part or fragment they are editing.

---

## ID Components

The asserted ID library provides a number of components which can be used to easily refer to the entities identified with external or internal IDs.

According to the scenario illustrated above, the basic requirements for ID components are:

- provide a general lookup mechanism for external and/or internal IDs.
- for internal IDs, be able to draw data _from parts or from items_, assuming the convention by which an item can be assigned an EID via its generic _metadata_ part; and provide a quick way to build a globally unique identifier from an EID. Optionally, a component can also allow users pick _the preferred combination_ of components which once assembled build a unique, yet human-friendly identifier.

>👉 The demo found in this workspace uses a [mock data service](../../../src/app/services/mock-item.service.ts) instead of the real one, which provides a minimal set of data and functions, just required for the components to function.

Various components from this library provide a different level of complexity, so you can pick the one which best fits your purposes; in general, the most powerful and versatile ID picker is represented by the [asserted composite ID](#assertedcompositeidcomponent) and its multiple-targets counterpart [asserted composite IDs](#assertedcompositeidscomponent), which can be used for both external and internal IDs and editable taxonomies, with full lookup support. Other components in this library should be considered obsolete.

### AssertedCompositeIdComponent

- 🔑 `AssertedCompositeIdComponent`
- 🚩 `cadmus-refs-asserted-composite-id`
- ▶️ input:
  - `id` (`AssertedId`)
  - `pinByTypeMode` (`boolean?`)
  - `canSwitchMode` (`boolean?`)
  - `canEditTarget` (`boolean?`)
  - `defaultPartTypeKey` (`string?|null`)
  - `lookupDefinitions` (`IndexLookupDefinitions?`)
  - `tagSettings` (`AssertedCompositeIdTagSettings?`): see [tag settings](#tag-settings).
  - `featureSettings` (`ThesOrTaxoSettings?|null`): the settings for picking [features](#features). These override the app-level settings, if any (see [configuring features](#configuring-features)).
- 📚 thesauri:
  - `asserted-id-scopes` (for `idScopeEntries`)
  - `asserted-id-tags` (for `idTagEntries`)
  - `assertion-tags` (for `assTagEntries`)
  - `doc-reference-types` (for `refTypeEntries`)
  - `doc-reference-tags` (for `refTagEntries`)
  - `asserted-id-features` (for `featureEntries`)
- ⚡ output:
  - `idChange` (`AssertedId[]`)
  - `editorClose`
  - `extMoreRequest` (`RefLookupSetEvent`): the user requested more about the current external lookup source.

This is the most complete ID reference, which can be used for both external and internal IDs, providing full lookup in either cases. Each asserted composite ID has:

- a `target`, representing the pin-based target of the ID. The target model has these properties:
  - a global ID, `gid`, built from the pin or manually defined;
  - a human-friendly `label` for the target, built from the pin or manually defined;
  - for _internal_ links only:
    - `itemId` for the item the pin derives from;
    - when the pin derives from a part, an optional `partId`, `partTypeId`, `roleId`;
    - the `name` and `value` of the pin.
- an optional `scope`, representing the context the ID originates from (e.g. an ontology, a repository, a website, etc.).
- an optional `tag`, possibly used to group or classify the ID.
- an optional set of `features`, i.e. binary features of the link, like the role(s) of a person linked to an object (customer, seller, creator, etc.). See [features](#features).
- an optional `note`, a free text.
- an optional `assertion`, possibly used to define the uncertainty level of the assignment of this ID to the context it applies to.

To distinguish among link targets:

- when the ID is **external**, the only properties set for the target model are `gid` (=the ID) and `label`. So, they never have the `name` property, which instead is required for internal links.
- when the ID is a **taxonomy** node, it is just like an external link, but the `gid` always starts with prefix `@TX:`.
- when the ID is **internal**, it has the `name` property (which is the pin's name, a pin being required by definition for an internal link).
- You can easily distinguish between an external and internal ID by looking at a property like `name`, which is always present for internal IDs, and never present for external IDs.

For internal lookup, with thousands of parts/fragments providing dozens of pins, you quickly end up with a lot of them. So, to ease their lookup in this control, you can filter them. This component provides _two modes_ to get to a pin-based link target:

- _by item instance_ (option `pinByTypeMode`=`false`): lookup pins filtered by a specific item (via its assigned EID in its metadata part), and optionally by any of its parts. This is the default mode, as in most cases users have a top-bottom approach and think first of the item they want to target, and then, possibly, to a specific portion of its data (unless they are just happy to target the item as a whole).
- _by part type_ (option `pinByTypeMode`=`true`): directly lookup by pin value, in the context of a specific part type and pin namem, as specified by index lookup definitions (`indexLookupDefinitions` property). The list of part types may come from several sources:
  - explicitly set via the component `lookupDefinitions` property;
  - if this is not set, the lookup definitions will be got via injection when available;
  - if the injected definitions are empty, the lookup definitions will be built from the `model-types` thesaurus;
  - if this is not available either, the _by-type_ lookup will be disabled.

>Filtering by item essentially means filtering by an object instance: for instance a specific manuscript object. Filtering by type instead means filtering by pin class, as each part or fragment provides its own set of search pins, whose names are meaningful and unique only in their context.
>You can use options `canSwitchMode` to allow users switching between by-type and by-item modes, and `canEditTarget` to allow users edit the link target GID and label also for internal pins, where they are automatically provided by pin lookup.

According to the target type and component settings, the following modes are available:

- external:
  - pick an ID from 1 or more lookup providers
  - manually type or paste an ID
  - manually build an ID from the target object's properties
- internal:
  - from pin lookup:
    - by type: pick a preset (as specified by lookup index definitions) and then lookup a pin within its scope.
    - by item:
      - filter by item: lookup pins limited to a specific item.
      - filter by item's part: lookup pins limited to a specific item's part.
      - lookup pin directly from its name
  - manual
  - both
- taxonomy: from 1 tree's node.

Once the user picks an internal pin, the target is automatically filled with data from the pin itself. Two values are calculated:

- `gid`, the global ID for the target is `P<part-id>/<pin-value>` when the pin is from a part; or `I<item-id>/<pin-value>` when it is from an item only.
- `label`, the human-friendly label for the target, is `<pin-value> | <item-title> (<part-type>[, <part-role>])`, where `<part-type>` is either the human-friendly name of the part type ID (as drawn from the `model-types` thesaurus), or the part type ID itself.

Optionally, users can customize both `gid` and `label` (when `canBuildGid` and `canBuildLabel` are true). As for `gid`, users have access to a full set of metadata about the target, so that they can build their own global ID. Once a pin value is picked, the lookup control shows all the relevant data which can be used as components for the ID to build:

- the item GUID.
- the item title.
- the part GUID.
- the part type ID.
- the item's metadata part entries.

The user can then use buttons to append each of these components to the ID being built, and/or variously edit it. When he's ok with the ID, he can then use it as the reference ID being edited.

#### Tag Settings

By default, the tag of an asserted composite ID is picked from a closed list when `idTagEntries` (thesaurus `asserted-id-tags`) is set, or else freely typed. The optional `tagSettings` input (`AssertedCompositeIdTagSettings`) refines this behavior, and also allows hiding some of the globally configured lookup sources in a specific instance of the component:

- `hiddenLookupProviderIds`: the IDs of the [lookup providers](#configuring-lookup-providers) to hide. The ID of a provider is the ID of its lookup service (`RefLookupConfig.service.id`, e.g. `viaf`, `whg`, `geonames`), not its human-friendly `name`.
- `hiddenTaxoTreeIds`: the IDs of the [taxonomy trees](#configuring-taxonomy-store) to hide (`TaxoStoreLookupConfig.treeId`). When all the trees are hidden, the taxonomy source is no longer available. An existing ID whose target comes from a hidden tree can still be edited with its own tree.
- `tagThesaurusMap`: maps the ID of a lookup source (a lookup provider ID or a taxonomy tree ID) to the ID of the thesaurus providing the tags for that source. When the currently selected source has an entry in this map, the tags are loaded from that thesaurus via `ThesaurusService`, overriding `idTagEntries`. In any other case (no map, source not found in the map, internal source, thesaurus empty or not found) the default behavior applies.

```ts
public tagSettings: AssertedCompositeIdTagSettings = {
  hiddenLookupProviderIds: ['whg'],
  hiddenTaxoTreeIds: ['food'],
  tagThesaurusMap: {
    // lookup provider ID => thesaurus ID
    viaf: 'asserted-id-tags-viaf',
    // taxonomy tree ID => thesaurus ID
    animals: 'asserted-id-tags-animals',
  },
};
```

```html
<cadmus-refs-asserted-composite-id
  [idTagEntries]="idTagEntries"
  [tagSettings]="tagSettings"
  [(id)]="id"
/>
```

The currently selected source is:

- in _taxonomy_ mode, the selected tree. For an existing ID, this is the tree its GID refers to.
- in _external_ mode, the lookup provider selected in the providers list. For an existing ID, this is the provider whose ID is equal to the ID's scope, if any; else, it is the first visible provider, which is selected by default.
- in _internal_ mode there is no such source, so the default behavior applies.

When the user changes the source, a tag which does not belong to the tags of the new source is cleared.

Also, whenever the user picks a target from a lookup source, the ID's `scope` is set to the ID of that source (the lookup provider ID or the taxonomy tree ID), whatever its current value. This happens for a taxonomy node as soon as it is picked, and for an external lookup item when the target is confirmed with the GID got from lookup. Instead, a manually entered target does not change the scope.

#### Features

The `features` of an asserted composite ID are a list of strings, each representing a binary feature of the link. Their source is configurable. It can be:

- a **thesaurus** (default): the features are the IDs of thesaurus entries. By default, the entries come from `featureEntries` (thesaurus `asserted-id-features`), which the editor gets from its wrapper feature. Alternatively, settings can specify the ID of a thesaurus to load.
- a **taxonomy**: the features are the keys of nodes from a [TaxoStore](https://github.com/vedph/taxo-store) tree. This is useful for much larger sets of features, e.g. those derived from a LOD ontology.
- **unbound**: the features are free text typed by users.

When you set nothing, features are picked from `featureEntries`, and the features UI is hidden when there are no entries. The source is set by `featureSettings`, or app-wide via injection: see [configuring features](#configuring-features) for a guide.

According to the source, the UI is:

- **thesaurus**: the thesaurus entries picker (`ThesaurusEntriesPickerComponent`), showing the picked entries as chips which can be reordered by drag and drop, and a list or tree to pick from.
- **taxonomy**: the picked features as chips with their labels, and a taxonomy picker (`ThesOrTaxoPicker` from `@myrmidon/cadmus-ui-thestaxo`). Each node picked from it is added to the features, and the picker is reset for the next pick.
- **unbound**: the picked features as chips, and a textbox to type a feature and add it (with Enter or the add button).

In all modes, picking a feature twice has no effect, and features keep the order they were added in. When the source is not available (no thesaurus entries, an empty thesaurus, or a taxonomy without tree ID), the features UI is hidden, but the features of the edited ID are preserved.

Features which are not found in their source (e.g. legacy data) are never hidden or lost: they are shown with their raw value as their label, and kept when picking other features.

### AssertedCompositeIdsComponent

A collection of asserted composite IDs.

- 🔑 `AssertedCompositeIdsComponent`
- 🚩 `cadmus-refs-asserted-composite-ids`
- ▶️ input:
  - `ids` (`AssertedId[]`)
  - `pinByTypeMode` (`boolean?`)
  - `canSwitchMode` (`boolean?`)
  - `canEditTarget` (`boolean?`)
  - `defaultPartTypeKey` (`string?|null`)
  - `lookupDefinitions` (`IndexLookupDefinitions?`)
  - `tagSettings` (`AssertedCompositeIdTagSettings?`): passed to the ID editor; see [tag settings](#tag-settings).
  - `featureSettings` (`ThesOrTaxoSettings?|null`): passed to the ID editor; see [features](#features).
- 📚 thesauri:
  - `asserted-id-scopes` (for `idScopeEntries`)
  - `asserted-id-tags` (for `idTagEntries`)
  - `assertion-tags` (for `assTagEntries`)
  - `doc-reference-types` (for `refTypeEntries`)
  - `doc-reference-tags` (for `refTagEntries`)
  - `asserted-id-features` (for `featureEntries`)
- ⚡ output:
  - `idsChange` (`AssertedCompositeId[]`)

The list shows the labels of the features of each ID, according to the same feature settings used by the editor. For taxonomy features, labels are fetched from the TaxoStore API (once per key, as they are cached).

### AssertedIdFeaturesComponent

The picker for the [features](#features) of an asserted composite ID. It is used by `AssertedCompositeIdComponent`, but you can also use it on its own for any list of features.

- 🔑 `AssertedIdFeaturesComponent`
- 🚩 `cadmus-refs-asserted-id-features`
- ▶️ input:
  - `features` (`string[]`): the picked features (two-way bindable).
  - `entries` (`ThesaurusEntry[]?|null`): the thesaurus entries provided by the editor, used in thesaurus mode unless settings specify a thesaurus ID.
  - `settings` (`ThesOrTaxoSettings?|null`): the feature settings, merged over the app-level ones.
  - `label` (`string`): the label of the control. Default is `features`.
- 🔥 output:
  - `featuresChange` (`string[]`): emitted only when the user changes the features.

```html
<cadmus-refs-asserted-id-features
  [entries]="featureEntries()"
  [settings]="featureSettings()"
  [(features)]="features"
/>
```

### PinTargetLookupComponent

This component is not designed for direct use by higher-level consumer components. It is embedded by other components to edit their target.

- ▶️ input:
  - `target` (`PinTarget? | null`)
  - `pinByTypeMode` (`boolean?`)
  - `canSwitchMode` (`boolean?`)
  - `canEditTarget` (`boolean?`)
  - `defaultPartTypeKey` (`string?|null`)
  - `lookupDefinitions` (`IndexLookupDefinitions?`)
  - `extLookupConfigs` (`RefLookupConfig[]`): the configurations of external lookup providers, if any.
  - `extLookupConfigId` (`string?`): the ID (`service.id`) of the external lookup provider to select; when not set, the first one is selected.
- 🔥 output:
  - `targetChange` (`PinTarget`)
  - `editorClose`
  - `extLookupConfigChange` (`RefLookupConfig`): the user selected another external lookup provider.
  - `extItemPick` (`RefLookupSetEvent`): the user picked an item from an external lookup. This just fills GID and label; the target changes when the user confirms it.

## Configuring Asserted ID

### Configuring Lookup Providers

Lookup providers must be configured once in the app's root component. Typically (see [app.ts](../../../src/app/app.ts) in this repository):

1. add a `configureLookup` function to your app's component code:

    ```ts
    private configureLookup(): void {
      const storage = inject(RamStorageService);
      storage.store(LOOKUP_CONFIGS_KEY, [
        // the colors provider is a mock provider using local data
        {
          name: 'colors',
          iconUrl: '/img/colors128.png',
          description: 'Colors',
          label: 'color',
          service: new WebColorLookup(),
          // compute the lookup item's ID
          itemIdGetter: (item: any) => item?.value,
          // compute the lookup item's human-friendly label
          itemLabelGetter: (item: any) => item?.name,
        },
        // the VIAF provider consumes the public VIAF API
        {
          name: 'VIAF',
          iconUrl: '/img/viaf128.png',
          description: 'Virtual International Authority File',
          label: 'ID',
          service: inject(ViafRefLookupService),
          itemIdGetter: (item: any) => item?.viafid,
          itemLabelGetter: (item: any) => item?.term,
        },
        // ... etc.
    }
    ```

2. call this function from your app's constructor.

>It is suggested to add an icon for each provider so you can easily identify it. You can grab icons for existing providers from this repository (see the `public` folder).

### Configuring Taxonomy Store

The taxonomy store can be configured as follows:

1. ensure to add TaxoStore packages: `pnpm i @myrmidon/taxo-store-api @myrmidon/taxo-store-picker`.
2. add a `configureTaxoLookup` function to your app's component code, adding an entry for each taxonomy tree you want to expose:

    ```ts
    private configureTaxoLookup(storage: RamStorageService): void {
      storage.store(LOOKUP_TAXOSTORE_CONFIGS_KEY, [
        {
          treeId: 'animals',
          treeName: 'animals',
          // user can edit nodes
          canEdit: false,
          // user can add new nodes
          canAdd: false,
          // user can delete nodes
          canDelete: false,
        },
        {
          treeId: 'food',
          treeName: 'food',
          canEdit: false,
          canAdd: false,
          canDelete: false,
        },
        // ... etc.
      ] as TaxoStoreLookupConfig[]);
    }
    ```

    >Note that here you can be very granular in your settings: for each taxonomy tree, you can define its UI label and whether its nodes can be edited, deleted and added by users, and set other options to change the picker's behavior (see `TaxoStoreLookupConfig`).

3. call this function from your app's constructor.

### Configuring Features

By default, [features](#features) are picked from the `asserted-id-features` thesaurus, whose entries the editor passes via `featureEntries`. If this is what you want, there is nothing to configure.

To use another source, you set a `ThesOrTaxoSettings` object (from `@myrmidon/cadmus-ui-thestaxo`). The settings come from three levels, which are merged in this order, so that each defined property overrides the same property of the previous level:

1. the **defaults**: `DEFAULT_ASSERTED_ID_FEATURE_SETTINGS` (`{ mode: 'thesaurus' }`).
2. the **app-level** settings, got via injection from `ASSERTED_ID_FEATURE_SETTINGS`. These apply to all the asserted composite IDs in the app.
3. the **editor-level** settings, got from the `featureSettings` input of `AssertedCompositeIdComponent` or `AssertedCompositeIdsComponent`. These apply only to that instance.

Undefined or null properties override nothing, so that each level changes only what it specifies. You can get the merged settings with `resolveAssertedIdFeatureSettings(appSettings, inputSettings)`.

#### App-Level Settings

This is the usual way of configuring features. For instance, to pick features from the `link-features` taxonomy in all the asserted composite IDs of your app:

1. make sure your app has the required packages: `pnpm i @myrmidon/cadmus-ui-thestaxo @myrmidon/taxo-store-api @myrmidon/taxo-store-picker`. `@myrmidon/cadmus-ui-thestaxo` is a peer dependency of this library, so you need it anyway.
2. make sure that your app's `env.js` has the TaxoStore API base URL in `taxoUrl`, as for any other TaxoStore component (see [configuring taxonomy store](#configuring-taxonomy-store)).
3. add the settings provider to your `app.config.ts`:

    ```ts
    import { provideAssertedIdFeatureSettings } from '@myrmidon/cadmus-refs-asserted-ids';

    export const appConfig: ApplicationConfig = {
      providers: [
        // ...
        provideAssertedIdFeatureSettings({
          mode: 'taxonomy',
          source: 'link-features',
          // let users add new nodes while picking
          canAddNode: true,
        }),
      ],
    };
    ```

Other examples:

```ts
// load the features from a specific thesaurus rather than from the
// entries provided by the editor (thesaurus IDs include the language)
provideAssertedIdFeatureSettings({ mode: 'thesaurus', source: 'link-roles@en' });

// let users type any features
provideAssertedIdFeatureSettings({ mode: 'unbound' });
```

You can also provide the token directly, e.g. with a factory, or in a component's `providers` to scope it to a subtree of your app:

```ts
{
  provide: ASSERTED_ID_FEATURE_SETTINGS,
  useValue: { mode: 'taxonomy', source: 'link-features' },
}
```

#### Editor-Level Settings

When only some editors need a different source, pass the settings to them via `featureSettings`:

```ts
public readonly featureSettings: ThesOrTaxoSettings = {
  mode: 'taxonomy',
  source: 'decoration-roles',
};
```

```html
<cadmus-refs-asserted-composite-ids
  [featureEntries]="featureEntries()"
  [featureSettings]="featureSettings"
  [ids]="ids()"
  (idsChange)="onIdsChange($event)"
/>
```

In a Cadmus part or fragment editor, the best place for these settings is the editor settings. These are defined per app (and optionally per part role) in the profile, and loaded via `initSettings`. This is the same pattern used by the historical events part (`@myrmidon/cadmus-part-general-ui`) for its event type. For instance:

```ts
export interface PinLinksPartSettings {
  features?: ThesOrTaxoSettings;
}

public readonly featureSettings = signal<ThesOrTaxoSettings | undefined>(undefined);

// in the editor's constructor
this.initSettings<PinLinksPartSettings>(PIN_LINKS_PART_TYPEID, (settings) =>
  this.featureSettings.set(settings?.features),
);
```

```html
<cadmus-refs-asserted-composite-ids [featureSettings]="featureSettings()" ... />
```

So, the profile of a project dealing with a LOD ontology can just add:

```json
"settings": {
  "it.vedph.pin-links": {
    "features": { "mode": "taxonomy", "source": "link-features" }
  }
}
```

#### Feature Settings Reference

The `ThesOrTaxoSettings` properties, as used for features, are:

- `mode`: `thesaurus` (default), `taxonomy`, or `unbound`.
- `source`:
  - in `thesaurus` mode: the ID of the thesaurus to load (e.g. `link-roles@en`). When set, `featureEntries` is ignored. When not set, `featureEntries` is used.
  - in `taxonomy` mode: the ID of the TaxoStore tree. This is required: without it, the features UI is hidden.
  - in `unbound` mode: not used.
- `hasTopNodeFilter`: true to show the top-level nodes filter in the taxonomy picker (default true).
- `canEditNode`, `canAddNode`, `canDeleteNode`: whether users can edit, add or delete taxonomy nodes while picking (default false).

`thesaurusView` is not used for features: the thesaurus entries picker shows a tree when entries are hierarchical.

#### Things to Consider

- Features are stored as plain strings, whatever their source: thesaurus entry IDs, taxonomy node keys, or typed text. Unlike the target GID of a taxonomy node, they have no prefix telling their source, so their meaning depends on the configured source. If you change the source of a project with existing data, old features are still kept and shown, but with their raw value, as their labels are no longer found.
- Node keys are unique only within their tree, so a given editor should pick its features from a single tree.
- Taxonomies are usually shared, so editing nodes from within the picker is disabled by default. Enable it with care.
- Taxonomy labels are fetched via `ThesOrTaxoSourceService` (from `@myrmidon/cadmus-ui-thestaxo`), which caches them. If taxonomies are edited elsewhere while the app runs, call its `clearCache()` to refresh labels.

### Defining Index Lookups

The part type ID and pin name filter (i.e. the _index lookup definitions_) can be set from many sources:

1. directly from the consumer code by setting `lookupDefinitions`;
2. from injection, when (1) is not used;
3. from thesaurus `model-types`, when (2) is empty.

The typical approach is via `lookupDefinitions`. To this end:

1. add an `index-lookup-definitions.ts` file to your app with code like this (change the array to fit your scenario):

    ```ts
    import { IndexLookupDefinitions } from '@myrmidon/cadmus-core';
    import {
      HISTORICAL_EVENTS_PART_TYPEID,
      METADATA_PART_TYPEID,
    } from '@myrmidon/cadmus-part-general-ui';
    import { COD_CONTENTS_PART_TYPEID } from '@myrmidon/cadmus-part-codicology-contents';
    import { COD_DECORATIONS_PART_TYPEID } from '@myrmidon/cadmus-part-codicology-decorations';
    import { COD_EDITS_PART_TYPEID } from '@myrmidon/cadmus-part-codicology-edits';
    import { COD_HANDS_PART_TYPEID } from '@myrmidon/cadmus-part-codicology-hands';
    import { COD_MATERIAL_DSC_PART_TYPEID } from '@myrmidon/cadmus-part-codicology-material-dsc';

    export const INDEX_LOOKUP_DEFINITIONS: IndexLookupDefinitions = {
      // item's metadata
      meta_eid: {
        typeId: METADATA_PART_TYPEID,
        name: 'eid',
      },
      // general parts
      event_eid: {
        typeId: HISTORICAL_EVENTS_PART_TYPEID,
        name: 'eid',
      },
      // codicology parts
      cod_unit_eid: {
        typeId: COD_MATERIAL_DSC_PART_TYPEID,
        name: 'unit-eid',
      },
      cod_hand_eid: {
        typeId: COD_HANDS_PART_TYPEID,
        name: 'eid',
      },
      cod_decoration_eid: {
        typeId: COD_DECORATIONS_PART_TYPEID,
        name: 'eid',
      },
      cod_artist_eid: {
        typeId: COD_DECORATIONS_PART_TYPEID,
        name: 'artist-id',
      },
      cod_content_eid: {
        typeId: COD_CONTENTS_PART_TYPEID,
        name: 'eid',
      },
      cod_edit_eid: {
        typeId: COD_EDITS_PART_TYPEID,
        name: 'eid',
      },
    };
    ```

These definitions are used to define preset filters for internal lookup:

- each object is a filter, with its name (e.g. `meta_eid`).
- `typeId` defines the type ID of the part/fragment where the ID to be looked up is stored.
- `roleId` (optional) can be used to specify the part or fragment's role ID.
- `name` defines the corresponding data pin's name to search in.

>Note that while pin name and type will not be displayed to the end user, the key of each definition will. Unless you have a single definition, the lookup component will display a dropdown list with all the available keys, so that the user can select the lookup's scope. So, use short, yet meaningful keys here, like in the above sample (`meta_eid`, `event_eid`).

This way, a pin-based lookup will be limited within the scope defined by the combination of object's type ID and pin's name, thus focusing on a specific subset of pins.

Once this definition is in place, it can be injected where needed by adding this among the consumer class constructor’s arguments:

```ts
@Inject(INDEX_LOOKUP_DEFINITIONS)
private _lookupDefs: IndexLookupDefinitions
```

## Legacy Components

### AssertedIdComponent

>⚠️ Obsolete, use [AssertedCompositeIdComponent](#assertedcompositeidcomponent).

- 🔑 `AssertedIdComponent`
- 🚩 `cadmus-refs-asserted-id`
- ▶️ input:
  - `id` (`AssertedId? | null`)
  - `noEidLookup` (`boolean?`)
  - `hasSubmit` (`boolean?`)
- 📚 thesauri:
  - `asserted-id-scopes` (for `idScopeEntries`)
  - `asserted-id-tags` (for `idTagEntries`).
  - `assertion-tags` (for `assTagEntries`).
  - `doc-reference-types` (for `refTypeEntries`).
  - `doc-reference-tags` (for `refTagEntries`).
  - `asserted-id-features` (for `featureEntries`).
- 🔥 output:
  - `idChange` (`AssertedId`)
  - `editorClose`
  - `extMoreRequest` (`RefLookupSetEvent`): the user requested more about the current external lookup source.

The asserted ID component allows editing a simple model representing a generic ID with an optional assertion. The ID has:

- **value**: the ID itself.
- **scope**: the context the ID originates from (e.g. an ontology, a repository, a website, etc.).
- an optional **tag**, used to group or classify the ID.
- an optional set of **features**, from a hierarchical thesaurus. For instance, these could be the role(s) of a person linked to an object, like customer, seller, creator, etc.
- an optional **note**.
- an optional **assertion**, used to define the uncertainty level of the assignment of this ID to the context it applies to.

The asserted ID component provides an internal lookup mechanism based on data pins and metadata conventions. When users want to add an ID referring to some internal entity, either found in a part or corresponding to an item, he just has to pick the type of desired lookup (when more than a single lookup search definition is present), and type some characters to get the first N pins starting with these characters; he can then pick one from the list. Once a pin value is picked, the lookup control shows all the relevant data which can be used as components for the ID to build:

- the item GUID.
- the item title.
- the part GUID.
- the part type ID.
- the item's metadata part entries.

The user can then use buttons to append each of these components to the ID being built, and/or variously edit it. When he's ok with the ID, he can then use it as the reference ID being edited.

### AssertedIdsComponent

>⚠️ Obsolete, use [AssertedCompositeIdsComponent](#assertedcompositeidscomponent).

An editable list of asserted IDs.

- 🔑 `AssertedIdsComponent`
- 🚩 `cadmus-refs-asserted-ids`
- ▶️ input:
  - `ids` (`AssertedId[]`)
- 📚 thesauri:
  - `asserted-id-scopes` (for `idScopeEntries`)
  - `asserted-id-tags` (for `idTagEntries`)
  - `assertion-tags` (for `assTagEntries`)
  - `doc-reference-types` (for `refTypeEntries`)
  - `doc-reference-tags` (for `refTagEntries`)
  - `asserted-id-features` (for `featureEntries`).
- 🔥 output:
  - `idsChange` (`AssertedId[]`)

## History

- 2026-11-30: v11.1.1
  - 🐛 fixed `PinTargetLookupComponent` showing empty GID and label when reopening an external target with its source mode commanded by `externalMode` (as in `AssertedCompositeIdComponent`): GID and label were rebuilt from the missing pin data before the external mode was applied.
- 2026-11-24: v11.1.0
  - 🆕 the features of asserted composite IDs can now be picked from a thesaurus (default, as before), a taxonomy, or typed, according to `ThesOrTaxoSettings` set app-wide via `provideAssertedIdFeatureSettings` (`ASSERTED_ID_FEATURE_SETTINGS`), or per instance via the new `featureSettings` input of `AssertedCompositeIdComponent` and `AssertedCompositeIdsComponent`. See [configuring features](#configuring-features).
  - 🆕 added `AssertedIdFeaturesComponent`, used by `AssertedCompositeIdComponent` to pick features.
  - ⚠️ added peer dependency `@myrmidon/cadmus-ui-thestaxo` (`>=0.0.2 <1.0.0`).
  - fixed features not found in the thesaurus being hidden, and silently dropped as soon as the user changed features. Features are now also kept in their stored order rather than in thesaurus order, so that reordering them by drag and drop works.
  - `AssertedCompositeIdComponent.idFeatures` is deprecated, as it is no longer used.
- 2026-10-18: v11.0.8
  - fixed `AssertedCompositeIdComponent` reverting to external source mode when picking the taxonomy (or internal) source for a newly added ID: resetting its empty target brought the draft back in sync with the bound ID, so that its source mode was derived again from the empty target, overriding the user's choice. The source mode is now derived only once per bound ID.
  - ⚠️ updated to `@myrmidon/taxo-store-api` and `@myrmidon/taxo-store-picker` 1.3.0. Breaking change: in `TaxoStoreLookupConfig`, `hasFlagsFilter` and `availableFlags` (`FlagOption[]`) were renamed to `hasFeaturesFilter` and `availableFeatures` (`FeatureOption[]`), following the picker's features filter.
- 2026-10-13:
  - 🆕 added `tagSettings` (`AssertedCompositeIdTagSettings`) to `AssertedCompositeIdComponent` and `AssertedCompositeIdsComponent`, to hide some of the configured lookup providers and taxonomy trees, and to feed the tag from a thesaurus depending on the selected lookup source. See [tag settings](#tag-settings).
  - picking a target from a lookup source (lookup provider or taxonomy tree) now always sets the scope to the ID of that source.
  - an existing external ID whose scope is the ID of a lookup provider now preselects that provider.
  - fixed the scope not following the first change of lookup provider: the first change was ignored, as a leftover from when the lookup set emitted its initial selection.
  - added `extLookupConfigId` and `extItemPick` to `PinTargetLookupComponent`.
- 2026-06-11: 🆕 added taxonomies mode to `AssertedCompositeId` and `AssertedCompositeIds`.

### 10.0.14

- 2026-02-01: minor fix to pin target lookup component template.

### 10.0.13

- 2026-01-17: added `features` (from thesaurus `asserted-id-features`) and `note` to asserted IDs.

### 10.0.10

- 2025-09-15: refactored `AssertedIdsComponent` and `AssertedCompositeIdsComponent` dropping form.

### 10.0.9

- 2025-09-11: refactored for `OnPush`.

### 10.0.8

- 2025-08-06: automatically update scope in asserted composite ID only when not updating form and lookup is external and scope is empty.

### 10.0.5

- 2025-06-27:
  - fixes to asserted composite IDs.
  - removed `internalDefault` from this component which did no longer make sense.

### 10.0.4

- 2025-06-21: fixes to asserted composite IDs.
- 2025-06-20:
  - updated Angular and packages.
  - minor refactoring in asserted composite ID reactivity (`@myrmidon/cadmus-refs-asserted-ids`).

### 10.0.3

- 2025-06-13: added pin name in pin info.

### 10.0.2

- 2025-06-03:
  - UI improvements.
  - checked imports and peer dependencies.
  - 👉 removed constant `ASSERTED_COMPOSITE_ID_CONFIGS_KEY` to avoid circular dependencies. Replace this with `LOOKUP_CONFIGS_KEY` from `@myrmidon/cadmus-refs-lookup`.

### 10.0.0

- 2025-05-29: ⚠️ upgraded to Angular 20.

### 9.0.0

- 2025-01-03: ⚠️ updated [Cadmus dependencies](https://github.com/vedph/cadmus-shell-v3) to version 11 (standalone components).

### 8.0.1

- 2025-01-01: fixed missing unsubscribe in `AssertedCompositeIdComponent`.
