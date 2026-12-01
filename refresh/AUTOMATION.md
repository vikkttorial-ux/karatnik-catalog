# Autonomous owner refresh

Existing `publish.yml` runs hourly at minute 03 UTC (08:03 Moscow included), as well as manual dispatch and relevant pushes. GitHub may delay scheduled starts; this is not a guaranteed wall-clock deadline. No additional workflow or scheduler was created.

## Automated coverage

- Read-only full bounded Google Sheets reads: master products, articles, confirmed sets, both store sales sheets; current headers and numeric source facts are checked.
- Rebuild sales, stock, analytics, marketing and promotions from the same source read; preserve source rules, photo gallery and PRC of historical sales.
- Existing source/privacy/photo/stock tests and public-artifact scan remain mandatory. Customer/public artifact has no owner sales or raw source rows.
- Existing GitHub OIDC stages five owner files, then changes the committed manifest only after successful Pages deployment. An incomplete/failed build keeps the last successful active owner version. The UI already displays source freshness and fallback warning.
- Existing shared `catalog-pages` concurrency serializes this workflow with the customer showcase publisher; the separate customer schedule is unchanged.

## Not automated by this change

- 1C exports/imports are manual. The workflow consumes the latest confirmed AX/AY/AZ snapshot in the master; a newly read Sheet does not mean a fresh 1C export.
- Financial-result Excel files, payment calendar and private finance dataset are outside the five-file owner ingest and are not refreshed by this workflow.
- Apps Script remains responsible for model fields/photos, Articles stock and live label manifest. It is not replaced or disabled.
- The GPT morning audit also checked the photo-service product dictionary, sync conflicts and financial files. Keep it until every remaining function has a separate tested replacement.

## Existing access limitation

The owner Site and the current owner-data feed are publicly routed in the existing deployment; the title “owner” is not an access boundary. This schedule change does not change Site audience, API authorization or add owner data to public Pages. Closing owner access must cover the existing owner data API and old/static copies as well as the Site, without breaking the public stock/promotion consumers. Do not describe the current owner report as access-protected.
