# Google Tag Manager Container Import (`GTM-WKCFZ6MT`)

## How to Import
1. Open [Google Tag Manager](https://tagmanager.google.com/) and select container **`GTM-WKCFZ6MT`**.
2. Go to **Admin → Import Container**.
3. Choose **`aumveda-gtm-container-GTM-WKCFZ6MT.json`**.
4. Select your workspace (e.g. **Default Workspace**) and choose **Merge** (recommended) or **Overwrite**.
5. `Variables → User-Defined Variables → Const - GA4 Measurement ID` is already pre-set to **`G-Q333JGPQ4W`**.
6. Click **Preview** to verify events on your site, then **Submit / Publish**.

## Included Data Layer Variables
- `event_id`, `custom_event_name`, `meta_event_name`
- `value`, `currency` (defaults to `INR`), `transaction_id`, `order_id`, `payment_method`, `num_items`
- `content_id`, `content_ids`, `content_name`, `content_category`, `content_type`, `ecommerce.items`
- `lead_source`, `tool`, `goal`, `result`
- `fbp`, `fbc`

## Included Tags
- `GA4 - Google Tag Config` (`G-Q333JGPQ4W`)
- `GA4 - Event - page_view (SPA)`
- `GA4 - Event - generate_lead` (all lead forms, assessments, contact, events, restock alerts, retreat enquiries, discovery bookings)
- `GA4 - Event - view_item` (product detail views)
- `GA4 - Event - add_to_cart`
- `GA4 - Event - begin_checkout`
- `GA4 - Event - purchase` (with GA4 ecommerce `items`, `transaction_id`, `value`, `currency`, `payment_method`)
- `GA4 - Event - sign_up` (portal registration completion)
- `GA4 - Event - sanctuary_action` (logged-in Client Sanctuary actions: daily dose, check-in, routine, homework, AI journal reflection, package/community upgrades)
- `GA4 - Event - coach_action` (logged-in Coach/Practitioner actions: session notes, daily dose overrides, session updates, sanctuary studio edits)
- `Clarity - Forward DataLayer Events` (forwards `Event`, `custom_event_name`, `lead_source`, `order_id` to `window.clarity` when initialized)

> Notes:
> - Meta Pixel (`1085181147075446`) is loaded directly in the Next.js app with `eventID` deduplication against Meta CAPI, so do not add a duplicate Meta Pixel base tag inside GTM.
> - Microsoft Clarity is initialized via `@microsoft/clarity` in the Next.js app (`NEXT_PUBLIC_CLARITY_PROJECT_ID`), with automatic `identify`, `setTag`, `event`, `consentV2`, and `upgrade` on leads, checkouts, and purchases.
