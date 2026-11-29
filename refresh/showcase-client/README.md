# Customer showcase with automatic offline storage

Production path: `/karatnik-catalog/showcase/`.

The app uses only `catalog.json` and immutable photos under its own GitHub Pages origin for shopping. Its design and public components are derived from the approved Sites source commit `db1646c0050e614c29dcd8385d7c81f177af7101`. Employee editing remains an authenticated online feature on the existing service and is never cached.

The publishing workflow runs on source changes and every 30 minutes. The independent customer workflow restores the latest successfully published main-branch Pages artifact, preserving the staff catalog byte-for-byte except for its showcase navigation link. The original stock, label and owner-report workflow keeps its existing verification guards. Both workflows serialize through `catalog-pages` and rebuild the customer route before deployment, so a later stock publication cannot remove it. `export-customer-data.mjs` projects that verified published inventory, preserving its real source timestamp, preserving current public photo choices, positioning and confirmed descriptions from the public API. No internal product index is bundled. `build_showcase.py` enforces an explicit customer-field whitelist, copies photos to immutable local URLs, and only replaces the output after the complete snapshot validates. A failed update leaves the previously deployed publication intact.

The browser automatically stores the app shell, valid public snapshot and all photo URLs, with a visible progress indicator. It updates on opening, reconnecting, becoming visible and every 30 minutes while open. An offline copy is clearly dated. Browser storage can be cleared or evicted; the UI reports incomplete saving. No authenticated API response, employee code, token or internal selection traits enter this cache. The worker is scoped to the customer subdirectory and never controls the staff catalog.

Rebuild the client here with `npm install` and `npm run build`; commit source and `dist/` together. The projection bundle is generated from the approved server's public `projectShowcase` function with the internal product-index JSON explicitly excluded. Changes to retail rules should update this bundle alongside the Sites implementation. Keep the shared public projection regression test.

Checks: `node refresh/test-offline-projection.mjs`, `node refresh/showcase-client/test_sw.mjs`, and `python -m unittest discover -s refresh -p 'test_offline_showcase.py'`.
