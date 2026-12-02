import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';

// material
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';

// myrmidon
import { EnvService, RamStorageService } from '@myrmidon/ngx-tools';
import { ThemeToggleComponent } from '@myrmidon/ngx-mat-tools';

// bricks
import {
  LOOKUP_CONFIGS_KEY,
  RefLookupConfig,
} from '@myrmidon/cadmus-refs-lookup';
import {
  LOOKUP_TAXOSTORE_CONFIGS_KEY,
  TaxoStoreLookupConfig,
} from '@myrmidon/cadmus-refs-asserted-ids';
import { ViafRefLookupService } from '@myrmidon/cadmus-refs-viaf-lookup';
import { GeoNamesRefLookupService } from '@myrmidon/cadmus-refs-geonames-lookup';
import {
  GeoJsonFeature,
  WhgRefLookupService,
} from '@myrmidon/cadmus-refs-whg-lookup';
import {
  CIT_SCHEME_SERVICE_SETTINGS_KEY,
  CitMappedValues,
  CitSchemeSettings,
  MapFormatter,
} from '@myrmidon/cadmus-refs-citation';
import { ZoteroRefLookupService } from '@myrmidon/cadmus-refs-zotero-lookup';
import {
  PLEIADES_LOOKUP_OPTIONS_DIALOG_CONFIG,
  PLEIADES_QUERY_DIALOG_CONFIG,
  PleiadesLookupOptionsComponent,
  PleiadesQueryDialogComponent,
  PleiadesRefLookupService,
  PleiadesSearchResult,
} from '@myrmidon/cadmus-refs-pleiades-lookup';
import {
  ICONCLASS_BUILDER_DIALOG_CONFIG,
  IconclassBuilderDialogComponent,
  IconclassNotation,
  IconclassRefLookupService,
} from '@myrmidon/cadmus-refs-iconclass-lookup';
import { MufiRefLookupService } from '@myrmidon/cadmus-refs-mufi-lookup';
import { MolRefLookupService } from '@myrmidon/cadmus-refs-mol-lookup';

// local
import { WebColorLookup } from './components/refs/ref-lookup-pg/ref-lookup-pg.component';
import { DC_SCHEME, OD_SCHEME } from './cit-schemes';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterModule,
    MatButtonModule,
    MatDividerModule,
    MatMenuModule,
    MatDividerModule,
    MatToolbarModule,
    ThemeToggleComponent,
  ],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss',
})
export class App {
  public readonly version: string;

  constructor(env: EnvService, storage: RamStorageService) {
    this.version = env.get('version') || '';

    // configure external lookup for asserted composite IDs
    this.configureLookup(storage);

    // configure taxonomy lookup for asserted composite IDs
    this.configureTaxoLookup(storage);

    // configure citation service
    this.configureCitationService(storage);
  }

  private configureLookup(storage: RamStorageService): void {
    const mol = inject(MolRefLookupService);
    const mufi = inject(MufiRefLookupService);
    storage.store(LOOKUP_CONFIGS_KEY, [
      // Web color lookup (mock)
      {
        name: 'colors',
        iconUrl: '/img/colors128.png',
        description: 'Colors',
        label: 'color',
        service: new WebColorLookup(),
        itemIdGetter: (item: any) => item?.value,
        itemLabelGetter: (item: any) => item?.name,
      },
      // VIAF
      {
        name: 'VIAF',
        iconUrl: '/img/viaf128.png',
        description: 'Virtual International Authority File',
        label: 'ID',
        service: inject(ViafRefLookupService),
        itemIdGetter: (item: any) => item?.viafid,
        itemLabelGetter: (item: any) => item?.term,
      },
      // Geonames
      {
        name: 'geonames',
        iconUrl: '/img/geonames128.png',
        description: 'GeoNames',
        label: 'ID',
        service: inject(GeoNamesRefLookupService),
        itemIdGetter: (item: any) => item?.geonameId,
        itemLabelGetter: (item: any) => item?.name,
      },
      // WHG (World Historical Gazetteer)
      {
        name: 'whg',
        iconUrl: '/img/whg128.png',
        description: 'World Historical Gazetteer',
        label: 'ID',
        service: inject(WhgRefLookupService),
        itemIdGetter: (item: GeoJsonFeature) => item?.properties.place_id,
        itemLabelGetter: (item: GeoJsonFeature) => item?.properties.title,
      },
      // Pleiades
      {
        name: 'Pleiades',
        iconUrl: '/img/pleiades128.png',
        description: 'Pleiades gazetteer of ancient places',
        label: 'ID',
        service: inject(PleiadesRefLookupService),
        itemIdGetter: (item: PleiadesSearchResult) => item?.id,
        itemLabelGetter: (item: PleiadesSearchResult) => item?.name,
        optDialog: PleiadesLookupOptionsComponent,
        optDialogConfig: PLEIADES_LOOKUP_OPTIONS_DIALOG_CONFIG,
        // the More button opens the full Pleiades search
        moreDialog: PleiadesQueryDialogComponent,
        moreDialogConfig: PLEIADES_QUERY_DIALOG_CONFIG,
      },
      // ICONCLASS
      {
        name: 'Iconclass',
        iconUrl: '/img/iconclass128.png',
        description: 'Iconclass classification system',
        label: 'ID',
        service: inject(IconclassRefLookupService),
        itemIdGetter: (item: IconclassNotation) => item?.n,
        itemLabelGetter: (item: IconclassNotation) => item?.txt?.en || item?.n,
        linkTemplate: 'https://iconclass.org/{n}',
        // the More button opens the Iconclass builder
        moreDialog: IconclassBuilderDialogComponent,
        moreDialogConfig: ICONCLASS_BUILDER_DIALOG_CONFIG,
      },
      // MOL
      {
        name: 'MOL',
        iconUrl: '/img/mol128.png',
        description: 'Manus Online Authority File',
        label: 'ID',
        service: mol,
        itemIdGetter: (item: any) => item?.id,
        itemLabelGetter: (item: any) => mol.getName(item),
      },
      // MUFI
      {
        name: 'MUFI',
        iconUrl: '/img/mufi128.png',
        description: 'Medieval Unicode Font Initiative',
        label: 'ID',
        service: inject(MufiRefLookupService),
        itemIdGetter: (item: any) => item?.id,
        itemLabelGetter: (item: any) => mufi.getName(item),
      },
      // Zotero
      {
        name: 'Zotero',
        iconUrl: '/img/zotero128.png',
        description: 'Zotero bibliography',
        label: 'ID',
        service: inject(ZoteroRefLookupService),
        itemIdGetter: (item: any) =>
          // use a global ID by concatenating library ID and item key
          item ? `${item.library?.id}/${item.key}` : '',
        itemLabelGetter: (item: any) => {
          // customize this as you prefer
          if (!item) {
            return '';
          }
          const sb: string[] = [];
          if (item.data?.creators && Array.isArray(item.data.creators)) {
            const creators = item.data.creators;
            for (let i = 0; i < creators.length; i++) {
              const c = creators[i];
              if (i > 0) {
                sb.push('; ');
              }
              if (c.lastName) {
                sb.push(c.lastName);
              }
              if (c.firstName) {
                sb.push(' ' + c.firstName.charAt(0) + '.');
              }
            }
          }
          sb.push(': ');
          if (item.title) {
            sb.push(item.title);
          } else if (item.data?.title) {
            sb.push(item.data?.title);
          }
          return sb.join('');
        },
      },
    ] as RefLookupConfig[]);
  }

  private configureTaxoLookup(storage: RamStorageService): void {
    storage.store(LOOKUP_TAXOSTORE_CONFIGS_KEY, [
      {
        treeId: 'animals',
        treeName: 'animals',
        canEdit: false,
        canAdd: false,
        canDelete: false,
      },
      {
        treeId: 'food',
        treeName: 'food',
        canEdit: false,
        canAdd: false,
        canDelete: false,
      },
    ] as TaxoStoreLookupConfig[]);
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
