# Full test cycle — every tagged control in the app, by area

Built from the app's code (`ab6dcd0`, 10 Dec 2026): every `data-testid` / `testID` in `frontend/app` and `frontend/components`. **3801 controls in 269 files.** `{…}` stands for an id that repeats per row (one per quote line, per photo, per crew member…).

A control counts as tested when it has been used at least once and did what it should. Anything not reached is listed as **not tested** — never as passed.

| Area | Files | Controls |
|---|---|---|
| A — Sign-up, sign-in, the shell | 28 | 198 |
| B — Settings (every page), Quote setup, Invoice setup | 36 | 449 |
| C — Library, tasks, products | 11 | 174 |
| D — CRM — leads, clients, inbox, messages | 10 | 327 |
| E — Quotes — list, builder, photos, review and send | 23 | 546 |
| F — The client's pages — quote, invoice, variation, report | 4 | 53 |
| G — Jobs — board, job page, variations, photos, files | 17 | 328 |
| H — Calendar | 9 | 114 |
| I — Invoices and credit notes | 7 | 211 |
| J — Crew, from the office — employees, contracts, training, performance, equipment, timesheets, daily reports | 49 | 581 |
| K — Dashboard, Lucy, Archive, the owner-only Platform pages | 23 | 314 |
| L — The crew app | 52 | 506 |
| **All** | **269** | **3801** |

## A — Sign-up, sign-in, the shell

**`app/admin/_layout.tsx`** — 1

`access-bounce-toast`

**`app/admin/billing-success.tsx`** — 2

`subscription-active-card`, `back-to-dashboard`

**`app/admin/forgot-password.tsx`** — 6

`forgot-success`, `forgot-back-login`, `forgot-error`, `forgot-email`, `forgot-submit`, `forgot-cancel`

**`app/admin/help.tsx`** — 2

`help-screen`, `help-tips`

**`app/admin/login.tsx`** — 11

`login-error`, `login-username`, `login-password`, `login-eye`, `login-forgot`, `login-submit`, `login-signup-link`, `login-crew-link`, `login-copyright`, `login-terms-link`, `login-footer-mobile`

**`app/admin/reset-password.tsx`** — 8

`reset-success`, `reset-go-login`, `reset-error`, `reset-password`, `reset-eye`, `reset-confirm`, `reset-submit`, `reset-cancel`

**`app/admin/signup.tsx`** — 21

`signup-409-login`, `signup-409-reset`, `signup-{…}`, `signup-{…}-error`, `signup-done`, `signup-done-email`, `signup-done-trial`, `signup-go-dashboard`, `signup-page`, `signup-error`, `signup-password`, `signup-eye`, `signup-rule-{…}`, `signup-password-error`, `signup-code`, `signup-code-error`, `signup-terms-box`, `signup-terms-link`, `signup-agree`, `signup-submit`, `signup-to-login`

**`app/index.tsx`** — 5

`brand-bar`, `cta-admin`, `cta-onboard`, `cta-login`, `cta-qr`

**`app/welcome.tsx`** — 26

`top-nav`, `nav-brand`, `nav-signin-cta`, `nav-signup-cta`, `hero-primary-cta`, `hero-signin-cta`, `stat-{…}`, `shot-dot-{…}`, `video-play-button`, `billing-toggle-monthly`, `billing-toggle-annual`, `pricing-standard-cta`, `pricing-pro-cta`, `faq-accordion-item-{…}`, `contact-section`, `contact-success`, `contact-success-cta`, `contact-name`, `contact-email`, `contact-phone`, `contact-business`, `contact-message`, `contact-error`, `contact-submit`, `final-cta`, `welcome-copyright`

**`components/AccomplishmentPopup.tsx`** — 1

`crew-accomplishment-close`

**`components/AdminShell.tsx`** — 3

`admin-shell`, `admin-sidebar`, `admin-page-body`

**`components/ConfirmModal.tsx`** — 4

`confirm-modal-title`, `confirm-modal-message`, `confirm-modal-cancel`, `confirm-modal-confirm`

**`components/FeatureGate.tsx`** — 2

`feature-gate`, `feature-gate-upgrade-btn`

**`components/InstallAppBanner.tsx`** — 3

`install-app-banner`, `install-app-button`, `install-app-dismiss`

**`components/PlanCard.tsx`** — 3

`plan-card-{…}`, `plan-card-link-{…}`, `plan-card-ask-{…}`

**`components/ProLockedPage.tsx`** — 2

`pro-locked-page`, `pro-locked-back-btn`

**`components/design-system/Sidebar.tsx`** — 19

`sidebar`, `sidebar-brand`, `sidebar-brand-text`, `sidebar-brand-name`, `sidebar-brand-sub`, `sidebar-bottom-nav`, `sidebar-user-row`, `sidebar-profile-name`, `sidebar-profile-role`, `sidebar-user-menu-backdrop`, `sidebar-user-menu`, `sidebar-menu-account`, `sidebar-menu-signout`, `sidebar-toggle`, `sidebar-tip`, `sidebar-nav-{…}`, `sidebar-pro-{…}`, `sidebar-plan-{…}`, `sidebar-feedback-badge`

**`components/feedback/ExportModal.tsx`** — 8

`fb-export-modal`, `fb-export-close`, `fb-export-scope`, `fb-export-scope-{…}`, `fb-export-count`, `fb-export-text`, `fb-export-copy`, `fb-export-download`

**`components/feedback/FeedbackDrawer.tsx`** — 9

`fb-msg-{…}`, `fb-shot`, `fb-set-{…}`, `fb-drawer`, `fb-tester-link`, `fb-tester-mail`, `fb-msgs`, `fb-reply`, `fb-reply-send`

**`components/help/HelpGuides.tsx`** — 4

`help-guide-{…}`, `help-guide-{…}-toggle`, `help-guide-{…}-open`, `help-guides`

**`components/help/SupportForm.tsx`** — 10

`support-form-success`, `support-form-again`, `support-form`, `support-category-chips`, `support-category-{…}`, `support-subject-input`, `support-message-input`, `support-email-input`, `support-form-error`, `support-form-submit`

**`components/legal/LegalBanner.tsx`** — 3

`legal-banner`, `legal-banner-read`, `legal-banner-dismiss`

**`components/tester/HelperBubble.tsx`** — 7

`sup-panel`, `sup-preview`, `crew-phone`, `tc-bubble-drag`, `tc-bubble`, `tc-badge`, `lucy-toast`

**`components/tester/HelperPanel.tsx`** — 7

`tc-panel`, `tc-back`, `tc-avatar`, `tc-wide`, `tc-more`, `ai-new-chat-btn`, `tc-menu`

**`components/tester/ThreadView.tsx`** — 13

`tc-msg-{…}`, `tc-shot`, `tc-body`, `tc-sys-fixed`, `tc-sys-parked`, `tc-picks`, `tc-pick-{…}`, `tc-context`, `tc-attach-chip`, `tc-attach-remove`, `tc-attach`, `tc-input`, `tc-send`

**`components/whatsnew/NewVersionLine.tsx`** — 3

`wn-newver`, `wn-reload`, `wn-reload-later`

**`components/whatsnew/UpdateViewer.tsx`** — 11

`wn-viewer`, `wn-pos`, `wn-close`, `wn-track`, `wn-card-0`, `wn-card-{…}`, `wn-try-{…}`, `wn-prev`, `wn-dots`, `wn-next`, `wn-done`

**`components/whatsnew/WhatsNewHost.tsx`** — 4

`wn-popup`, `wn-count`, `wn-later`, `wn-show`

## B — Settings (every page), Quote setup, Invoice setup

**`app/admin/settings.tsx`** — 10

`admin-plan-badge`, `admin-plan-upgrade`, `billing-menu-item`, `briefing-details-toggle`, `briefing-details-panel`, `briefing-location`, `briefing-time`, `save-briefing-details-btn`, `send-test-briefing-btn`, `settings-logout-btn`

**`components/estimates/QsPdfTab.tsx`** — 18

`qs-pdf`, `qs-live-preview`, `qs-accent-pick`, `qs-accent`, `qs-accent-{…}`, `qs-sections`, `qs-sec-{…}`, `qs-sec-up-{…}`, `qs-sec-down-{…}`, `qs-sec-on-{…}`, `qs-about-blurb`, `qs-stats`, `qs-stat-{…}-value`, `qs-stat-{…}-label`, `qs-stat-remove-{…}`, `qs-stat-add`, `qs-footer`, `qs-preview`

**`components/estimates/QsPresBlocks.tsx`** — 36

`pres-photo`, `qs-jobpick-strip-{…}`, `qs-job-{…}-{…}`, `qs-blk-{…}`, `qs-slot-{…}-{…}`, `qs-slot-rm-{…}-{…}`, `qs-slot-add-{…}-{…}`, `qs-slot-cap-{…}-{…}`, `qs-hero-{…}`, `qs-hero-replace-{…}`, `qs-hero-remove-{…}`, `qs-hero-cap-{…}`, `qs-jobpick-{…}`, `qs-layout-{…}`, `qs-layout-{…}-{…}`, `qs-blk-text-{…}`, `qs-blk-reviews-note`, `qs-pres-drive-photos`, `qs-pres-drive-videos`, `qs-pres-video-{…}`, `qs-pres-video-add`, `qs-pres-editor`, `qs-pres-name`, `qs-pres-type-{…}`, `qs-pres-counters`, `qs-pres-photo-count`, `qs-pres-page-count`, `qs-blocks`, `qs-blk-up-{…}`, `qs-blk-down-{…}`, `qs-blk-rm-{…}`, `qs-blk-head-{…}`, `qs-blk-add`, `qs-blk-menu`, `qs-blk-add-{…}`, `qs-pres-delete-{…}`

**`components/estimates/QsPresPreview.tsx`** — 3

`qs-preview-pane`, `qs-preview-close`, `qs-prev-page{…}`

**`components/estimates/QsPresentationTab.tsx`** — 20

`qs-pres-back`, `qs-pres-preview`, `qs-pres-delete-confirm`, `qs-presentation`, `qs-pres-default`, `qs-pres-new`, `qs-pres-{…}`, `qs-pres-edit-{…}`, `qs-ratings`, `qs-ratings-count`, `qs-rating-{…}`, `qs-rating-platform-{…}`, `qs-rating-stars-{…}`, `qs-rating-count-{…}`, `qs-rating-url-{…}`, `qs-rating-remove-{…}`, `qs-rating-new`, `qs-rating-add`, `qs-ratings-err`, `qs-reviews-save`

**`components/estimates/QsPricingTab.tsx`** — 17

`qs-pricing`, `qs-tax-label`, `qs-tax-rate`, `qs-currency-{…}`, `qs-tax-default`, `qs-tax-inclusive`, `qs-paint-charge`, `qs-labour`, `qs-overhead`, `qs-markup`, `qs-validity`, `qs-prefix`, `qs-seq`, `qs-deposit`, `qs-progress-count`, `qs-auto-deposit`, `qs-auto-deposit-locked`

**`components/estimates/QsTermsTab.tsx`** — 12

`qs-terms`, `qs-terms-list`, `qs-tpl-{…}`, `qs-tpl-default-{…}`, `qs-tpl-edit-{…}`, `qs-tpl-delete-{…}`, `qs-tpl-body`, `qs-tpl-format`, `qs-tpl-save`, `qs-tpl-new-name`, `qs-tpl-new-add`, `qs-tpl-delete-confirm`

**`components/estimates/QuotePdfPreview.tsx`** — 6

`{…}-preview-doc`, `{…}-preview-pane`, `{…}-preview-updating`, `{…}-preview-close`, `{…}-preview-error`, `{…}-preview-retry`

**`components/estimates/qsUtils.tsx`** — 2

`{…}-cancel`, `{…}-ok`

**`components/invoices/IsNumberingTab.tsx`** — 9

`is-numbering`, `is-prefix`, `is-seq`, `is-cn-prefix`, `is-term-{…}`, `is-terms`, `is-acct-name`, `is-bsb`, `is-acct-no`

**`components/invoices/IsPdfTab.tsx`** — 13

`is-pdf`, `is-live-preview`, `is-accent-pick`, `is-accent`, `is-accent-{…}`, `is-accent-same`, `is-sections`, `is-sec-{…}`, `is-sec-up-{…}`, `is-sec-down-{…}`, `is-sec-on-{…}`, `is-footer`, `is-preview`

**`components/settings/EmailDomainCard.tsx`** — 7

`email-domain-unavailable`, `email-domain-card`, `email-domain-input`, `email-domain-add`, `email-domain-recheck`, `email-domain-remove`, `email-domain-copy-{…}`

**`components/settings/SettingsDesktop.tsx`** — 1

`settings-toast`

**`components/settings/SettingsShell.tsx`** — 4

`settings-shell`, `set-rail`, `set-rail-group-{…}`, `set-rail-{…}`

**`components/settings/pages/AccountPage.tsx`** — 17

`my-profile-photo`, `set-page-account`, `account-billing-line`, `account-billing-link`, `sec-profile`, `my-profile-photo-upload`, `my-profile-photo-remove`, `my-profile-dob`, `my-profile-personal_address`, `sec-team`, `sec-subscription`, `sec-security`, `sec-your-data`, `set-savebar`, `set-dirty`, `set-cancel`, `set-save`

**`components/settings/pages/AlertsEvents.tsx`** — 5

`alerts-group-{…}`, `alert-ev-row-{…}`, `alert-ev-{…}`, `alerts-events`, `alerts-count`

**`components/settings/pages/AlertsHero.tsx`** — 12

`alerts-phone-steps`, `alerts-card`, `alerts-device-status`, `alerts-ios-steps`, `alerts-device`, `alerts-blocked`, `alerts-test`, `alerts-preview`, `alerts-devices`, `alerts-no-devices`, `alerts-device-row`, `alerts-remove-{…}`

**`components/settings/pages/AlertsPage.tsx`** — 1

`set-page-alerts`

**`components/settings/pages/BillingPage.tsx`** — 31

`set-page-billing`, `billing-status`, `plan-btn-{…}`, `plan-card-{…}`, `plan-whatif-{…}`, `billing-drawer-scrim`, `billing-drawer`, `billing-drawer-close`, `billing-drawer-launch-line`, `sec-your-plan`, `billing-plan-card`, `billing-plan-pill`, `billing-plan-title`, `billing-payment-method`, `billing-invoices`, `billing-add-card`, `billing-keep-plan`, `billing-cancel`, `billing-resume`, `billing-fact-{…}`, `billing-fact-invoice`, `sec-plans`, `billing-launch-line`, `billing-plans`, `sec-compare`, `billing-compare`, `compare-head-{…}`, `sec-good-to-know`, `drawer-not-now`, `drawer-confirm`, `drawer-keep`

**`components/settings/pages/BusinessPage.tsx`** — 12

`{…}-line`, `set-page-business`, `sec-brand`, `sec-details`, `sec-contact`, `biz-address`, `biz-address-pin`, `sec-online`, `set-savebar`, `set-dirty`, `set-cancel`, `set-save`

**`components/settings/pages/ConnectionsPage.tsx`** — 13

`storage-mode-{…}`, `drive-connect-reason`, `{…}-connect-btn`, `{…}-open-btn`, `{…}-disconnect-btn`, `set-page-connections`, `sec-storage`, `storage-options`, `storage-mode-builtin`, `sec-accounting`, `connections-also`, `connections-calendars-link`, `connections-messages-link`

**`components/settings/pages/CrewAppPage.tsx`** — 25

`mr-title`, `set-page-crew`, `sec-onboarding`, `crew-headline`, `crew-note`, `crew-note-count`, `crew-preview`, `sec-must-reads`, `sec-features`, `crew-features`, `crew-feat-row-{…}`, `crew-feat-{…}`, `sec-signin`, `crew-radius`, `crew-radius-note`, `crew-rule-{…}`, `sec-notifications`, `crew-notifications`, `crew-notif-row-{…}`, `crew-notif-{…}`, `set-savebar`, `set-dirty`, `mr-line`, `set-cancel`, `set-save`

**`components/settings/pages/CrewAppParts.tsx`** — 11

`crew-video-card`, `crew-video-status`, `crew-video-replace`, `crew-video-remove`, `crew-video-upload`, `crew-phone-scrim`, `crew-phone`, `crew-phone-close`, `crew-phone-video`, `crew-phone-headline`, `crew-phone-note`

**`components/settings/pages/CrewMustReads.tsx`** — 36

`mr-drawer-scrim`, `mr-drawer`, `mr-drawer-title`, `mr-drawer-sub`, `mr-drawer-close`, `mr-who`, `mr-who-name`, `mr-who-all`, `mr-phone`, `mr-phone-lead`, `mr-phone-card`, `mr-phone-none`, `mr-phone-note`, `mr-list`, `mr-empty`, `mr-add`, `mr-examples`, `mr-err`, `mr-item-{…}`, `mr-title-count`, `mr-title`, `mr-text-count`, `mr-text`, `mr-done`, `mr-cancel`, `mr-up-{…}`, `mr-down-{…}`, `mr-title-{…}`, `mr-text-{…}`, `mr-new-{…}`, `mr-changed-{…}`, `mr-read-{…}`, `mr-edit-{…}`, `mr-remove-{…}`, `mr-count`, `mr-preview`

**`components/settings/pages/DataExportSection.tsx`** — 4

`data-export`, `data-export-status`, `data-export-download`, `data-export-start`

**`components/settings/pages/MyobRow.tsx`** — 22

`acct-myob`, `stMyob`, `myob-reconnect-line`, `myob-unconfigured`, `myob-other-connected`, `myob-connect-reason`, `myob-connect-btn`, `myob-settings-btn`, `myob-disconnect-btn`, `myob-drawer`, `myob-subtitle`, `myob-close`, `myob-org-card`, `myob-org`, `myob-sales`, `myob-bank`, `myob-tax`, `myob-from`, `myob-loading`, `myob-error`, `myob-cancel`, `myob-save`

**`components/settings/pages/OperatingHours.tsx`** — 6

`sec-hours`, `biz-hours-start`, `biz-hours-end`, `biz-hours-note`, `biz-hours-days`, `biz-day-{…}`

**`components/settings/pages/PlatformPage.tsx`** — 1

`set-page-platform`

**`components/settings/pages/SecuritySection.tsx`** — 12

`my-profile-change-password`, `my-profile-password-form`, `my-profile-pw-current`, `my-profile-pw-new`, `my-profile-pw-confirm`, `my-profile-pw-cancel`, `my-profile-pw-submit`, `security-card`, `security-session-{…}`, `security-signout-{…}`, `security-message`, `security-signout-others`

**`components/settings/pages/SupplierCrewPreview.tsx`** — 5

`sup-preview-scrim`, `sup-preview`, `sup-preview-close`, `sup-preview-empty`, `sup-preview-{…}`

**`components/settings/pages/SupplierPanel.tsx`** — 13

`{…}-limit`, `sup-scrim`, `sup-panel`, `sup-panel-title`, `sup-close`, `sup-f-brand`, `sup-f-other`, `sup-f-counter`, `sup-f-show`, `sup-f-notes`, `sup-panel-remove`, `sup-cancel`, `sup-save`

**`components/settings/pages/SuppliersPage.tsx`** — 16

`set-page-suppliers`, `sup-crew-preview`, `sup-add`, `sup-search`, `sup-count`, `sup-crew-count`, `sup-acc-count`, `sup-empty`, `sup-add-empty`, `sup-nomatch`, `sup-card-{…}`, `sup-menu-{…}`, `sup-copy-{…}`, `sup-noacc-{…}`, `sup-badge-{…}`, `sup-pop`

**`components/settings/pages/TeamAdminsSection.tsx`** — 19

`team-admin-access-panel-{…}`, `team-admin-preset-{…}-{…}`, `team-admin-area-{…}-{…}`, `team-admin-access-done-{…}`, `team-admins-card`, `team-admin-row-{…}`, `team-admin-access-{…}`, `team-admin-access-btn-{…}`, `team-admin-lock-{…}`, `team-admin-delete-{…}`, `team-admin-add-btn`, `team-access-note`, `team-admin-form`, `team-admin-name`, `team-admin-username`, `team-admin-password`, `team-admin-access`, `team-admin-error`, `team-admin-create`

**`components/settings/pages/XeroRow.tsx`** — 22

`acct-xero`, `stXero`, `xero-reconnect-line`, `xero-unconfigured`, `xero-other-connected`, `xero-connect-reason`, `xero-connect-btn`, `xero-settings-btn`, `xero-disconnect-btn`, `xero-drawer`, `xero-subtitle`, `xero-close`, `xero-org-card`, `xero-org`, `xero-sales`, `xero-bank`, `xero-tax`, `xero-from`, `xero-loading`, `xero-error`, `xero-cancel`, `xero-save`

**`components/shared/AddressField.tsx`** — 4

`{…}-wrap`, `{…}-ac`, `{…}-opt-{…}`, `{…}-pin`

**`components/shared/SetupPanel.tsx`** — 4

`{…}-close`, `{…}-tab-{…}`, `{…}-dirty`, `{…}-discard`

## C — Library, tasks, products

**`app/admin/library/add-task.tsx`** — 30

`{…}-{…}`, `task-photo`, `add-task-screen`, `lp-group`, `task-close`, `task-name`, `task-about`, `task-applies`, `task-attach`, `task-price-block`, `task-unit`, `task-rate`, `task-minutes`, `task-dim-note`, `task-material-{…}`, `task-material-add`, `task-method-tab-{…}`, `task-method-name-{…}`, `task-method-add`, `task-process`, `task-method-remove`, `task-product-search`, `task-product-hit-{…}`, `task-products-empty`, `task-product-{…}`, `task-hazard`, `task-hazard-toggle`, `task-stop-work`, `task-cancel`, `task-save`

**`app/admin/library/add-variant.tsx`** — 34

`{…}-input`, `{…}-add`, `{…}-row`, `rate-{…}`, `time-{…}`, `variant-toast`, `variant-back`, `lp-category`, `variant-photo-box`, `variant-photo-input`, `variant-photo-preview`, `variant-photo-remove`, `variant-name`, `variant-about`, `priced-{…}`, `hourly-rate`, `hourly-hours`, `prep-tile`, `prep-about`, `method-{…}`, `method-special`, `special`, `material-{…}`, `material-addbtn`, `material`, `product-tag-{…}`, `product-remove-{…}`, `variant-product-search`, `product-no-match`, `product-dropdown`, `product-opt-{…}`, `variant-process`, `variant-cancel`, `variant-save`

**`app/admin/library/index.tsx`** — 14

`library-home`, `library-explainer-toggle`, `library-search`, `library-search-results`, `library-hit-{…}`, `library-explainer`, `library-explainer-close`, `library-attn`, `library-card-{…}`, `library-setup-{…}`, `library-chip-{…}-{…}`, `library-chip-{…}-more`, `library-add-{…}`, `library-recent-{…}`

**`app/admin/library/items.tsx`** — 11

`library-items`, `library-toast`, `library-add-variant`, `library-search-items`, `library-content`, `library-loading`, `library-error`, `library-retry`, `library-empty-state`, `library-group-{…}`, `library-card-{…}`

**`app/admin/library/products.tsx`** — 24

`material-card-{…}`, `prod-head-{…}`, `prod-logo-{…}`, `no-sizes-{…}`, `size-{…}-{…}`, `prod-price-{…}`, `no-price-{…}`, `price-{…}`, `per-litre-{…}`, `list-price-{…}`, `your-price-tag-{…}`, `pro-cta-{…}`, `verify-btn-{…}`, `edit-btn-{…}`, `archive-btn-{…}`, `products-crumb`, `materials-title`, `prod-settings`, `materials-add`, `materials-search`, `materials-search-clear`, `products-toast`, `upgrade-modal-close`, `upgrade-modal-cta`

**`app/admin/library/tasks.tsx`** — 9

`library-tasks`, `tasks-toast`, `tasks-add`, `library-search-tasks`, `tasks-content`, `library-loading`, `library-empty-state`, `tasks-group-head-{…}`, `task-card-{…}`

**`components/library/LibraryShell.tsx`** — 4

`{…}-crumb-library`, `{…}-clear`, `{…}-{…}`, `{…}-more`

**`components/materials/BrandTiles.tsx`** — 7

`brand-logo-{…}`, `brand-logo-edit-{…}`, `brand-tiles`, `brand-filter-All`, `brand-filter-{…}`, `brand-logo-img-{…}`, `brand-mark-{…}`

**`components/materials/CategoryPills.tsx`** — 2

`category-pills`, `cat-filter-{…}`

**`components/materials/ProductForm.tsx`** — 26

`pf-scrim`, `pf-modal`, `pf-close`, `pf-brand`, `pf-brand-list`, `pf-brand-opt-{…}`, `pf-brand-add`, `pf-name`, `pf-cat-{…}`, `pf-use`, `pf-desc`, `pf-base`, `pf-coverage`, `pf-coverage-hint`, `pf-sizes`, `pf-size-{…}`, `pf-size-{…}-label`, `pf-size-{…}-litres`, `pf-size-{…}-retail`, `pf-size-{…}-yours`, `pf-size-{…}-perl`, `pf-size-{…}-margin`, `pf-size-add`, `pf-error`, `pf-cancel`, `pf-save`

**`components/materials/ProductsSetupPanel.tsx`** — 13

`ps-logo-{…}`, `ps-logo-pick-{…}`, `ps-logo-preview-{…}`, `ps-logo-remove-{…}`, `ps-brand-{…}`, `ps-body`, `ps-warn-{…}`, `ps-mine-{…}`, `ps-brand-remove-{…}`, `ps-brand-add-name`, `ps-brand-add`, `ps-error`, `ps-markup`

## D — CRM — leads, clients, inbox, messages

**`components/crm/CommsTimeline.tsx`** — 2

`comms-timeline-empty`, `project-timeline-row`

**`components/crm/v2/ClientPage.tsx`** — 45

`client-lead-log`, `client-lead-log-row-{…}`, `client-rail`, `customer-edit-btn`, `customer-call-btn`, `customer-sms-btn`, `customer-email-btn`, `customer-missing-contact`, `customer-add-contact`, `client-records`, `client-record-{…}`, `client-next-actions`, `client-add-reminder`, `next-pause-{…}`, `next-done-{…}`, `client-lead-card`, `customer-detail`, `client-page-top`, `customer-detail-back`, `client-name`, `client-add-tag-input`, `client-add-tag`, `client-sub`, `customer-edit-btn-top`, `client-menu`, `client-menu-list`, `client-menu-merge`, `client-menu-optout`, `client-menu-archive`, `customer-new-quote-btn`, `client-strip`, `client-strip-{…}`, `client-cols`, `client-communication`, `client-ai-summary`, `client-ai-refresh`, `customer-ai-summary-body`, `timeline-filter-{…}`, `customer-comms-timeline`, `timeline-more`, `client-properties`, `client-quote-site`, `client-map`, `client-site-map`, `timeline-row`

**`components/crm/v2/ClientsView.tsx`** — 59

`crm-view-clients`, `clients-stats`, `stat-clients`, `stat-quoting`, `stat-owes`, `stat-leads`, `clients-toolbar`, `tab-attention`, `tab-{…}`, `customers-sort`, `customers-search-input`, `customers-table`, `customers-empty`, `customers-more`, `clients-archived-footer`, `clients-archive-link`, `customers-export-btn`, `customers-add-btn`, `customer-row-{…}`, `client-via-{…}`, `customer-missing-contact-{…}`, `customer-row-menu-{…}`, `row-menu`, `customer-drawer`, `drawer-menu`, `drawer-menu-list`, `drawer-edit`, `drawer-merge`, `drawer-archive`, `drawer-restore`, `drawer-delete`, `drawer-open-client`, `drawer-archived-banner`, `drawer-{…}`, `drawer-edit-contact`, `customer-missing-contact`, `drawer-records`, `drawer-record-{…}`, `drawer-activity`, `customer-form`, `customer-form-close`, `customer-save-btn`, `customer-name-input`, `customer-phone-input`, `customer-email-input`, `customer-dupe-warning`, `customer-dupe-open-{…}`, `customer-address-input`, `customer-kind-{…}`, `customer-source-{…}`, `customer-preferred`, `customer-more-details`, `customer-company-input`, `customer-tags-input`, `customer-notes-input`, `merge-pick-{…}`, `merge-modal`, `merge-confirm`, `merge-search`

**`components/crm/v2/CommunicationSettings.tsx`** — 88

`comms-settings`, `comms-page-top`, `crm-setup-crumb`, `crm-setup-crumb-crm`, `crm-setup-back`, `comms-open-inbox`, `comms-save`, `crm-setup-note`, `comms-jump`, `comms-jump-{…}`, `comms-inbox`, `comms-inbox-sync`, `comms-inbox-disconnect`, `comms-inbox-send-as`, `comms-inbox-connect-{…}`, `crm-setup-sending-domain`, `int-email-status`, `int-email-test-to`, `int-email-test-send`, `int-email-test-msg`, `comms-sms`, `comms-sms-test-number`, `comms-sms-test`, `comms-sms-two-way`, `comms-sms-stop`, `comms-sms-quiet`, `crm-setup-twilio`, `int-twilio-sid`, `int-twilio-token`, `int-twilio-from`, `int-twilio-enabled`, `int-twilio-test-to`, `int-twilio-test-send`, `int-twilio-test-msg`, `comms-automations`, `comms-new-rule`, `crm-setup-notify`, `int-notify-view`, `int-notify-accept`, `int-notify-paid`, `comms-templates`, `comms-tpl-mode-{…}`, `comms-tpl-{…}`, `comms-new-tpl`, `comms-ai`, `comms-ai-tone-note`, `comms-ai-tone-link`, `comms-ai-signoff`, `comms-ai-suggest`, `comms-ai-summaries`, `comms-ai-style`, `comms-ai-never-invent`, `comms-links`, `comms-review-link`, `comms-calendar-link`, `comms-signature`, `comms-rule-{…}`, `comms-rule-toggle-{…}`, `comms-rule-editor`, `comms-rule-name`, `comms-rule-trigger`, `comms-rule-wait-kind`, `comms-rule-wait-days`, `comms-rule-channel-{…}`, `comms-rule-template`, `comms-rule-sms-template`, `comms-rule-stop`, `comms-rule-quiet`, `comms-rule-preview`, `comms-rule-delete`, `comms-rule-save`, `comms-tpl-editor`, `comms-tpl-name`, `comms-tpl-category`, `comms-tpl-subject`, `comms-tpl-tag-{…}`, `comms-tpl-body`, `comms-tpl-ai-prompt`, `comms-tpl-ai`, `comms-tpl-preview`, `comms-tpl-delete`, `comms-tpl-save`, `comms-imap-form`, `comms-imap-address`, `comms-imap-password`, `comms-imap-host`, `comms-smtp-host`, `comms-imap-connect`

**`components/crm/v2/Composer.tsx`** — 19

`composer-intent-{…}`, `composer-tone`, `composer-gap`, `composer`, `composer-tab-{…}`, `composer-body`, `composer-send-note`, `composer-to`, `composer-template`, `composer-subject`, `composer-hint`, `composer-send-email_draft`, `composer-send-{…}`, `composer-call-{…}`, `composer-call-mins`, `composer-call-tel`, `composer-send-call`, `composer-reminder-date`, `composer-send-reminder`

**`components/crm/v2/Contacts.tsx`** — 43

`contact-editor`, `cm-remove`, `cm-cancel`, `cm-save`, `cm-error`, `cm-name`, `cm-role`, `cm-phone`, `cm-email`, `cm-notes`, `cm-quotes`, `cm-invoices`, `contacts-block`, `contacts-head`, `contact-add`, `contacts-empty`, `contacts-list`, `contact-row-{…}`, `contact-role-{…}`, `contact-gets-{…}`, `contact-migrated-{…}`, `contact-tidy-{…}`, `contact-menu-{…}`, `contact-rowmenu`, `contact-rowmenu-edit`, `contact-rowmenu-send`, `contact-rowmenu-remove`, `f-contacts`, `f-contact-add`, `f-contact-primary`, `f-contact-row-{…}`, `f-contact-name-{…}`, `f-contact-role-{…}`, `f-contact-phone-{…}`, `f-contact-email-{…}`, `f-contact-quotes-{…}`, `f-contact-invoices-{…}`, `f-contact-remove-{…}`, `rs-to-list`, `rs-cc`, `rs-cc-add`, `rs-cc-error`, `rs-cc-chips`

**`components/crm/v2/CrmHome.tsx`** — 9

`crm-hub`, `crm-page-top`, `crm-page-sub`, `crm-settings`, `crm-export-btn`, `crm-new-client-btn`, `crm-vseg`, `crm-view-{…}-btn`, `crm-badge-{…}`

**`components/crm/v2/InboxView.tsx`** — 24

`crm-view-inbox`, `inbox-list-pane`, `inbox-filter-{…}`, `inbox-search`, `inbox-empty`, `inbox-thread-{…}`, `inbox-unread-{…}`, `inbox-pane`, `inbox-back`, `inbox-open-client`, `inbox-thread-scroll`, `inbox-msg-{…}`, `inbox-suggested-reply`, `inbox-use-reply`, `inbox-unmatched-lead`, `inbox-unmatched-client`, `inbox-unmatched-link`, `inbox-unmatched-ignore`, `inbox-link-modal`, `inbox-link-search`, `inbox-link-pick-{…}`, `inbox-name-modal`, `inbox-name-confirm`, `inbox-name-input`

**`components/crm/v2/LeadsView.tsx`** — 35

`lead-convert-{…}`, `lead-contacted-{…}`, `lead-new-quote-{…}`, `lead-estimate-{…}`, `lead-client-{…}`, `crm-view-leads`, `leads-stat-new`, `leads-stat-inplay`, `leads-stat-quoted`, `leads-stat-winrate`, `leads-tab-{…}`, `leads-mode`, `leads-search`, `leads-table`, `leads-empty`, `lead-row-{…}`, `leads-board`, `pipeline-col-{…}`, `lead-card-{…}`, `lead-drawer`, `lead-lost`, `lead-contacted`, `lead-convert`, `lead-new-quote`, `lead-open-estimate`, `lead-reopen`, `lead-open-client`, `lead-stale-banner`, `lead-note-input`, `lead-note-add`, `lead-timeline`, `lead-timeline-row-{…}`, `lead-lost-modal`, `lead-lost-confirm`, `lead-lost-reason`

**`components/crm/v2/kit.tsx`** — 3

`{…}-{…}`, `toast`, `drawer-close`

## E — Quotes — list, builder, photos, review and send

**`app/admin/estimates.tsx`** — 42

`send-failed-{…}`, `estimate-flag-{…}`, `estimate-revised-{…}`, `estimates-page`, `estimates-page-top`, `estimates-page-sub`, `est-settings`, `estimates-open-library`, `new-estimate-btn`, `estimates-stats`, `status-tabs`, `estimates-search-input`, `estimates-table`, `estimate-row-{…}`, `estimate-client-{…}`, `estimate-row-menu-{…}`, `estimates-show-more`, `qs-toast`, `estimate-drawer`, `drawer-open-editor`, `drawer-mark-as-toggle`, `estimate-status-timeline`, `drawer-quiet-banner`, `drawer-action-copy-link-{…}`, `drawer-action-resend-{…}`, `drawer-action-pdf-{…}`, `drawer-action-invoice-{…}`, `drawer-action-create-project-{…}`, `estimate-followup-form`, `estimate-followup-note`, `estimate-followup-date`, `estimate-followup-cancel`, `estimate-followup-save`, `estimate-followup-{…}`, `drawer-open-customer`, `drawer-totals`, `drawer-subtotal`, `drawer-discount`, `drawer-tax`, `drawer-total`, `drawer-error`, `estimates-toast`

**`components/design-system/estimate/AreaCard.tsx`** — 11

`area-card`, `{…}-name`, `{…}-archived`, `{…}-subtotal`, `{…}-w`, `{…}-l`, `{…}-h`, `{…}-kebab`, `{…}-summary`, `{…}-calcs`, `{…}-add-line`

**`components/design-system/estimate/DescriptionEditor.tsx`** — 7

`desc-editor`, `{…}-readonly`, `{…}-textarea`, `{…}-preview`, `{…}-insert-btn`, `{…}-menu`, `{…}-menu-{…}`

**`components/design-system/estimate/LineItemRow.tsx`** — 9

`line-item-row`, `{…}-media`, `{…}-crew-hidden`, `{…}-archived`, `{…}-pricing-mode`, `{…}-kebab`, `{…}-menu-edit`, `{…}-menu-delete`, `{…}-subline`

**`components/design-system/estimate/PricingModeSelector.tsx`** — 9

`pricing-mode`, `{…}-segments`, `{…}-seg-{…}`, `{…}-hours`, `{…}-rate`, `{…}-qty`, `{…}-unit`, `{…}-cost`, `{…}-total`

**`components/estimate/ResetToDraftConfirm.tsx`** — 6

`reset-job`, `reset-inv`, `reset-dep`, `reset-confirm`, `reset-lead`, `reset-points`

**`components/estimate/v2/AddWorkSheet.tsx`** — 38

`measure-strip`, `strip-{…}`, `strip-sqm`, `new-pill`, `nav-{…}-{…}`, `custom-name`, `lib-row-{…}`, `lib-thumb-{…}`, `lib-name-{…}`, `lib-add-{…}`, `task-row-{…}`, `task-add-{…}`, `add-to-library-{…}`, `sheet-other-side`, `add-work-sheet`, `sheet-area`, `sheet-on-paper`, `sheet-search`, `custom-add`, `sheet-done`, `sheet-rail`, `search-empty`, `search-custom`, `search-custom-btn`, `search-library-btn`, `addwork-footnote`, `custom-form`, `kind-{…}`, `prod-chip-{…}`, `custom-qty`, `custom-unit`, `custom-subcost`, `custom-rate`, `custom-markup`, `trade-shown`, `custom-hours`, `custom-note`, `custom-show`

**`components/estimate/v2/AreaPicker.tsx`** — 10

`add-area-dialog`, `pk-count`, `pk-summary`, `pk-done`, `pk-sheet`, `pk-search`, `pk-custom`, `pk-custom-name`, `pk-custom-add`, `pk-body`

**`components/estimate/v2/Builder.tsx`** — 59

`revised-tag`, `builder-signin-card`, `builder-signin`, `area-w-{…}`, `{…}-action`, `builder-root`, `topbar`, `back-btn`, `est-number`, `status-pill`, `type-chip`, `save-indicator`, `view-{…}`, `photos-btn`, `photos-badge`, `eb-details`, `more-btn`, `more-menu`, `more-revise`, `more-back`, `more-live-project`, `send-btn`, `client-view`, `paper`, `client-add-email`, `add-job-address`, `card-start`, `pick-start-date`, `add-start-date`, `add-interior-area`, `add-exterior-zone`, `add-area-btn`, `panel-paint`, `line-{…}`, `line-open-{…}`, `line-kind-{…}`, `line-name-{…}`, `line-meta-{…}`, `line-note-{…}`, `line-note-onquote-{…}`, `line-qty-{…}`, `line-reset-{…}`, `line-rate-{…}`, `line-amount-{…}`, `line-menu-{…}`, `line-menu-pop`, `line-menu-photo`, `area-{…}`, `area-num-{…}`, `area-up-{…}`, `area-down-{…}`, `area-name-{…}`, `area-{…}-{…}`, `area-derived-{…}`, `area-total-{…}`, `area-menu-{…}`, `area-menu-pop`, `area-note-{…}`, `add-work-{…}`

**`components/estimate/v2/ClientDoc.tsx`** — 15

`doc-row-{…}`, `client-doc`, `client-doc-logo`, `doc-title`, `doc-job-details`, `doc-area-{…}`, `doc-area-note-{…}`, `extra-{…}`, `extra-remove-{…}`, `doc-paint-line`, `doc-disclosures`, `doc-totals`, `doc-discount`, `doc-total`, `cdoc-gst-incl`

**`components/estimate/v2/Dialogs.tsx`** — 80

`chooser`, `chooser-back`, `start-blank`, `tpl-{…}`, `tpl-use-{…}`, `tpl-delete-yes-{…}`, `tpl-delete-{…}`, `client-dialog`, `client-change`, `client-save`, `client-name`, `client-phone`, `client-email`, `client-address`, `client-suburb`, `client-state`, `client-postcode`, `new-client-dialog`, `client-create`, `new-name`, `new-phone`, `new-email`, `new-email-hint`, `new-address`, `new-suburb`, `new-state`, `new-postcode`, `new-more`, `new-more-fields`, `new-company`, `new-source`, `new-other-name`, `new-other-phone`, `new-other-email`, `new-notes`, `choose-client-dialog`, `client-search`, `cust-{…}`, `leads-divider`, `lead-{…}`, `client-new`, `address-dialog`, `address-save`, `address-same`, `address-street`, `address-suburb`, `address-state`, `address-postcode`, `details-dialog`, `details-save`, `details-duration`, `details-start`, `details-start-on-accept`, `details-start-legacy`, `area-note-dialog`, `area-note-save`, `area-note-text`, `area-note-show`, `{…}-discount-add`, `discount-row`, `discount-edit`, `discount-editor`, `discount-type`, `{…}-discount-value`, `discount-reason-{…}`, `discount-reason`, `discount-remove`, `{…}-discount-apply`, `template-dialog`, `template-save`, `template-name`, `payment-plan`, `payment-plan-edit`, `payment-stage-{…}`, `payment-plan-editor`, `payment-plan-count`, `payment-plan-pct-{…}`, `payment-plan-sum`, `payment-plan-cancel`, `payment-plan-apply`

**`components/estimate/v2/LinePanel.tsx`** — 73

`line-panel`, `panel-header`, `panel-title`, `panel-total`, `panel-delete`, `panel-save`, `panel-name`, `panel-area`, `panel-qty`, `panel-unit`, `panel-qtymode`, `panel-qty-typed`, `panel-unit-note`, `panel-unit-reset`, `panel-rate-head`, `step-{…}`, `step-toggle-{…}`, `prep-about`, `prep-edit`, `prep-summary`, `step-rate-{…}`, `step-min-{…}`, `panel-flat-rate`, `panel-use-steps`, `panel-product-search`, `prod-group-own`, `prod-own-{…}`, `prod-own-empty`, `prod-{…}`, `prod-none`, `prod-new`, `panel-colour`, `apply-area`, `apply-everywhere`, `panel-rate`, `hazard-{…}`, `panel-subcost`, `panel-markup`, `panel-kind-{…}`, `panel-hours`, `panel-product-block`, `prod-group-all`, `prod-list`, `prod-nomatch`, `panel-note`, `panel-show-note`, `panel-optional`, `panel-add-photo`, `panel-paint`, `paint-litres`, `paint-mode-auto`, `paint-mode-manual`, `pl_paintl`, `pl_paintnote`, `prep-scrim`, `prep-pop`, `prep-close`, `prep-search`, `prep-list`, `prep-empty`, `prep-item-{…}`, `prep-toggle-{…}`, `prep-remove-{…}`, `prep-new`, `prep-add-own`, `prep-extra`, `prep-show`, `prep-apply-area`, `prep-apply-all`, `prep-count`, `prep-cancel`, `prep-done`, `prep-toast`

**`components/estimate/v2/NewProductForm.tsx`** — 10

`new-product-form`, `np-brand`, `np-name`, `np-pack`, `np-material`, `np-cost`, `np-pin`, `np-error`, `np-cancel`, `np-add`

**`components/estimate/v2/PaintCard.tsx`** — 19

`eb-paint`, `paint-subtitle`, `paint-charge`, `paint-charge-rates`, `paint-charge-top`, `paint-table`, `paint-row-{…}`, `paint-litres-{…}`, `paint-tin-{…}-{…}`, `paint-tins-done-{…}`, `paint-tins-auto-{…}`, `paint-tins-{…}`, `paint-tins-edit-{…}`, `paint-cost-{…}`, `paint-set-{…}`, `paint-why-{…}`, `paint-nocov-{…}`, `paint-empty`, `paint-hint`

**`components/estimate/v2/Photos.tsx`** — 20

`photos-dialog`, `photos-storage`, `photos-storage-note`, `photo-capture`, `photo-upload`, `photos-hint`, `ph-all`, `ph-back`, `ph-grid`, `photo-card-{…}`, `photo-marks-{…}`, `photo-kind-{…}`, `photo-name-{…}`, `photo-edit-{…}`, `photo-delete-{…}`, `ph-group-{…}`, `ph-empty`, `photo-undo`, `photo-undo-btn`, `photo-editor-native`

**`components/estimate/v2/PresentationPages.tsx`** — 10

`cdoc-rating-{…}`, `cdoc-blk-hero`, `cdoc-pres-hero`, `cdoc-blk-grid`, `cdoc-blk-message`, `cdoc-blk-about`, `cdoc-pres-reviews`, `cdoc-pres-links`, `presentation-pages`, `cdoc-pres-page{…}`

**`components/estimate/v2/QuoteDetails.tsx`** — 25

`eb-totals`, `eb-total`, `eb-subtotal`, `eb-paint-row`, `eb-gst-incl`, `eb-gst`, `eb-drawer`, `ed-close`, `ed-plan-{…}`, `ed-plan-bar`, `ed-name-{…}`, `ed-pct-{…}`, `ed-plan-sum`, `ed-plan-defaults`, `ed-gst-toggle`, `ed-gst-text`, `ed-pres-toggle`, `ed-tpl-loading`, `ed-tpl-none`, `ed-tpl-{…}`, `ed-pres-preview`, `ed-crew-visible`, `ed-crew-notes`, `ed-crew-save`, `ed-done`

**`components/estimate/v2/ReviewSend.tsx`** — 25

`review-and-send-modal`, `rs-title`, `rs-close`, `rs-sent`, `rs-link`, `rs-copy-link`, `rs-done`, `rs-left`, `rs-checklist`, `rs-fix-{…}`, `rs-check-attachments`, `rs-attach-pdf`, `rs-subject`, `rs-ai-draft`, `rs-body`, `rs-signature-preview`, `rs-signature-edit`, `rs-sms-toggle`, `rs-sms-phone`, `rs-sms-contact`, `rs-sms-text`, `rs-error`, `rs-send`, `rs-total`, `rs-preview`

**`components/estimate/v2/TermsCard.tsx`** — 18

`eb-terms`, `terms-own`, `terms-sub`, `terms-cancel`, `terms-done`, `terms-reset`, `terms-template`, `terms-edit`, `terms-editor`, `terms-title-{…}`, `terms-text-{…}`, `terms-remove-{…}`, `terms-add`, `terms-note`, `terms-empty`, `terms-start`, `terms-list`, `terms-locked`

**`components/estimate/v2/libraryReturn.tsx`** — 3

`lp-return`, `lp-back`, `lp-saved`

**`components/estimate/v2/ui.tsx`** — 9

`dialog-close`, `sheet-close`, `toast`, `undo-toast`, `undo-btn`, `menu-sub-{…}`, `{…}-{…}`, `area-sqm-{…}`, `area-sqm-typed-{…}`

**`components/photo-editor/PhotoEditor.tsx`** — 36

`photo-editor`, `marks-count`, `photo-cancel`, `photo-save`, `step-{…}`, `tool-{…}`, `tag-picker`, `tagpick-{…}`, `tagpick-custom`, `colour-{…}`, `width-{…}`, `size-{…}`, `mark-undo`, `mark-redo`, `mark-delete`, `zoom-out`, `zoom-fit`, `zoom-in`, `mark-stage`, `editor-loading`, `markerjs-attribution`, `zoom-badge`, `tool-hint`, `sel-card`, `sel-delete`, `sel-size`, `sel-text`, `sel-tag`, `sel-note`, `photo-name`, `photo-tag`, `photo-kind`, `photo-pair`, `photo-note`, `marks-list`, `marks-list-{…}`

**`components/photo-editor/PhotoStep.tsx`** — 12

`rot-left`, `rot-right`, `flip`, `straighten`, `straighten-value`, `crop-clear`, `photo-original`, `photo-apply`, `confirm-bar`, `confirm-clear`, `confirm-keep`, `photo-step-canvas`

## F — The client's pages — quote, invoice, variation, report

**`app/invoice/[token].tsx`** — 6

`public-loading`, `public-invoice`, `public-invoice-logo`, `public-invoice-square`, `public-pdf`, `public-print`

**`app/quote/[token].tsx`** — 24

`sign-pad`, `sign-clear`, `client-updating`, `public-quote`, `public-pdf`, `public-print`, `client-reaccept-note`, `accepted-banner`, `declined-banner`, `public-files`, `public-file-{…}`, `public-bar`, `bar-total`, `decline-btn`, `accept-btn`, `accept-dialog`, `accept-submit`, `accept-name`, `sig-{…}`, `sig-typed`, `accept-terms`, `decline-dialog`, `decline-submit`, `decline-reason`

**`app/report/[token].tsx`** — 5

`report-page`, `report-pdf-link`, `report-preview-bar`, `report-hero`, `report-review-btn`

**`components/project/detail/VariationApproval.tsx`** — 18

`variation-error`, `public-variation-card`, `cv-logo`, `cv-business`, `cv-business-lines`, `cv-doc-title`, `cv-job`, `cv-title`, `variation-public-lines`, `cv-totals`, `variation-price`, `variation-total`, `variation-gst-incl`, `cv-approve-panel`, `variation-done-box`, `variation-signer-name`, `variation-approve-btn`, `variation-decline-btn`

## G — Jobs — board, job page, variations, photos, files

**`app/admin/project/[id].tsx`** — 76

`project-page`, `project-page-top`, `project-back`, `project-title`, `project-status-pill`, `project-status-link`, `report-btn`, `project-drawer-toggle`, `project-strip`, `project-start-date`, `project-target-date`, `project-schedule`, `project-start-btn`, `project-projected-profit`, `project-cols`, `project-crew-card`, `project-crew-toggle`, `crew-tile-{…}`, `crew-remove-{…}`, `project-crew-picker`, `crew-pick-{…}`, `project-links-card`, `project-link-{…}`, `project-money-locked`, `project-variation-nudge`, `variation-nudge-{…}`, `variation-nudge-add-{…}`, `project-variations-card`, `new-variation-btn`, `variation-row-{…}`, `variation-edit-{…}`, `variation-send-{…}`, `variation-delete-{…}`, `project-equipment-card`, `equipment-total`, `equipment-add`, `equipment-form`, `equipment-form-editing`, `equipment-name`, `equipment-status`, `equipment-details`, `equipment-supplier`, `equipment-from`, `equipment-to`, `equipment-cost`, `equipment-save`, `equipment-edit-{…}`, `equipment-delete-{…}`, `equipment-row-{…}`, `project-expenses-card`, `expense-toggle`, `expense-form`, `expense-label`, `expense-amount`, `expense-category`, `expense-date`, `expense-add`, `expense-delete-{…}`, `expense-row-{…}`, `project-labor-card`, `project-labor-total`, `project-labor-reports`, `labor-row-{…}`, `pm-colour-{…}`, `product-colour-from-{…}`, `project-comms-card`, `project-open-crm`, `project-ai-summary`, `project-ai-summary-body`, `project-comms-timeline`, `project-photos-card`, `project-attachments-card`, `project-archive`, `rs-edit`, `pm-colour-swatch`, `ai-summary-gap`

**`app/admin/projects.tsx`** — 24

`project-card-{…}`, `tile-ticks`, `project-card-nobudget-{…}`, `advance-{…}`, `projects-page`, `projects-page-top`, `projects-title`, `projects-page-sub`, `projects-view-{…}`, `projects-go-to-estimates`, `projects-stats`, `projects-tabs`, `tab-{…}`, `tab-past`, `projects-search`, `projects-past-note`, `projects-board`, `column-{…}`, `projects-list`, `project-list-row-{…}`, `row-ticks`, `from-estimate-modal`, `from-estimate-row-{…}`, `from-estimate-create-{…}`

**`components/files/AttachmentHomes.tsx`** — 21

`att-card`, `att-add`, `att-drop`, `att-empty`, `att-error`, `att-foot`, `ed-attachments`, `ed-att-add`, `ed-att-drop`, `ed-att-empty`, `ed-att-error`, `ed-att-total`, `ed-att-over`, `rs-att-list`, `rs-att-pdf`, `rs-att-{…}`, `rs-att-total`, `cl-files-group-{…}`, `cl-files-open-{…}`, `cl-files-empty`, `cl-files-error`

**`components/files/Attachments.tsx`** — 15

`{…}-row-{…}`, `{…}-rename-in`, `{…}-rename-ok`, `{…}-name-{…}`, `{…}-origin-{…}`, `{…}-sent-{…}`, `{…}-crew-{…}`, `{…}-att-send-{…}`, `{…}-menu-{…}`, `{…}-rowmenu`, `{…}-open`, `{…}-download`, `{…}-rename`, `{…}-delete`, `{…}-file`

**`components/lists/ListKit.tsx`** — 6

`stat-{…}`, `tab-attention`, `{…}-clear`, `drawer-close`, `{…}-list`, `{…}-{…}`

**`components/lists/PhotosLinkRow.tsx`** — 6

`drawer-photos-link`, `drawer-photos-link-edit`, `drawer-photos-link-add`, `drawer-photos-link-input`, `drawer-photos-link-cancel`, `drawer-photos-link-save`

**`components/maps/SiteMap.tsx`** — 1

`site-map-pin`

**`components/project/ProjectDrawer.tsx`** — 23

`project-drawer`, `project-mark-as-toggle`, `project-status-timeline`, `status-{…}`, `status-{…}-date`, `project-hold-block`, `project-hold-toggle`, `project-drawer-tab-{…}`, `project-activity-input`, `project-activity-add`, `project-activity-{…}`, `project-notes-tab`, `project-note-input`, `project-note-visible`, `project-note-add`, `note-reminder-date`, `note-reminder-save`, `note-reminder`, `project-report-{…}`, `project-drawer-photo-counts`, `project-drawer-photos-jump`, `project-photos-link`, `project-photos-edit`

**`components/project/YearlyPerformance.tsx`** — 1

`projects-yearly-performance`

**`components/project/detail/JobMoneyCard.tsx`** — 14

`project-donut`, `project-donut-margin`, `project-donut-revenue-label`, `jm-line-{…}`, `jm-big`, `project-money`, `project-margin-chip`, `project-money-quoted`, `project-money-actual`, `project-money-invoiced`, `project-create-invoice`, `project-chase-payment`, `project-no-budget`, `project-budget-bar`

**`components/project/detail/JobPaintCard.tsx`** — 34

`project-products-card`, `project-products-subtitle`, `project-products-from-quote`, `project-products-toggle`, `project-products-table`, `project-products-empty`, `project-products-hint`, `row-tins-edit-{…}`, `product-row-{…}`, `row-litres-input-{…}`, `row-litres-{…}`, `row-tins-{…}`, `row-tinsub-{…}`, `row-short-{…}`, `row-cost-{…}`, `row-price-{…}`, `product-remove-{…}`, `tins-editor-row-{…}`, `tins-editor-{…}`, `tins-loading-{…}`, `tin-count-{…}-{…}`, `tin-price-{…}-{…}`, `tins-sum-{…}`, `tins-error-{…}`, `tins-auto-{…}`, `tins-done-{…}`, `project-products-picker`, `project-products-search`, `project-products-pick-{…}`, `picker-step-litres`, `picker-litres`, `picker-fit`, `picker-back`, `picker-add`

**`components/project/detail/JobSiteCard.tsx`** — 19

`project-site-card`, `project-resync-site`, `project-client-name`, `project-open-customer`, `project-location-address`, `project-fact-{…}`, `project-geofence`, `project-geofence-radius`, `project-geofence-none`, `project-directions`, `project-text-client`, `project-location-edit`, `project-location-form`, `project-location-address-input`, `project-location-lat`, `project-location-lng`, `project-location-save`, `project-map`, `project-site-map`

**`components/project/detail/JobWorkCard.tsx`** — 15

`wk-history-scrim`, `wk-history`, `wk-history-sub`, `wk-history-close`, `wk-history-row`, `wk-card`, `wk-empty`, `wk-history-open`, `wk-count`, `wk-bar`, `wk-area-{…}`, `wk-area-count-{…}`, `wk-line-{…}`, `wk-who-{…}`, `wk-note`

**`components/project/detail/OnJobEquipment.tsx`** — 3

`project-equipment-card`, `project-eq-{…}`, `project-eq-return-{…}`

**`components/project/detail/VariationModal.tsx`** — 25

`variation-modal`, `variation-title`, `variation-area`, `variation-area-{…}`, `variation-area-new`, `variation-timeframe`, `variation-notes`, `variation-line-{…}`, `variation-line-{…}-qty`, `variation-line-{…}-rate`, `variation-line-{…}-total`, `variation-line-{…}-remove`, `variation-add-library`, `variation-add-custom`, `variation-library-picker`, `variation-library-search`, `variation-library-kind-{…}`, `variation-library-list`, `variation-library-group-{…}`, `variation-library-row-{…}`, `variation-price`, `variation-gst-note`, `variation-cancel`, `variation-save`, `variation-save-send`

**`components/project/photos/ProjectPhotos.tsx`** — 30

`photo-kind-{…}`, `photos-card`, `photo-add`, `photo-tile-{…}`, `photo-video-{…}`, `photo-saved-to`, `photo-pair-btn`, `photo-drive-link`, `photo-folder-path`, `photo-upload-progress`, `photo-day-filter`, `photo-day-clear`, `photo-filter-{…}`, `pair-{…}`, `unpair-{…}`, `pair-dialog`, `pair-save`, `pair-pick-{…}-{…}`, `photo-viewer`, `viewer-video`, `viewer-pin-{…}`, `viewer-pop`, `viewer-filed-under`, `viewer-filed-as`, `viewer-file-{…}`, `viewer-edit`, `viewer-delete`, `viewer-close`, `viewer-marks`, `viewer-note`

**`components/project/photos/ReportModal.tsx`** — 15

`report-modal`, `report-preview`, `report-pdf`, `report-send`, `report-sent-banner`, `report-notdone-banner`, `report-sec-{…}`, `report-sec-sub-{…}`, `report-no-photos`, `report-photo-{…}`, `report-preview-list`, `report-message`, `done-hint`, `done-hint-open`, `done-hint-close`

## H — Calendar

**`app/admin/events.tsx`** — 1

`event-date-input`

**`components/DesktopCalendar.tsx`** — 9

`calendar-view-{…}`, `calendar-root`, `page-top`, `calendar-new-event`, `ctool`, `calendar-today`, `calendar-title`, `calendar-search`, `cal-grid`

**`components/calendar/CalAttention.tsx`** — 5

`cal-attention`, `cal-attention-count`, `cal-attention-pop`, `attention-row-{…}`, `attention-more`

**`components/calendar/CalDrawer.tsx`** — 42

`calendar-drawer`, `job-start-date`, `job-end-date`, `job-open-estimate`, `job-open-project`, `invoice-send-reminder`, `invoice-record-payment`, `invoice-open`, `followup-done`, `followup-open`, `reminder-for`, `reminder-snooze`, `reminder-done`, `event-delete`, `event-edit`, `outlook-open`, `gcal-open`, `birthday-open`, `birthday-message`, `document-open`, `document-upload`, `leave-open`, `billing-open`, `event-editor`, `event-title`, `event-date`, `event-end`, `event-days`, `event-category`, `event-all-day`, `event-time-row`, `event-start`, `event-end-time`, `event-times-hint`, `event-job`, `event-more-options`, `event-location`, `event-remind`, `event-remind-custom`, `event-remind-hint`, `event-notes`, `event-save`

**`components/calendar/CalRail.tsx`** — 9

`quick-add`, `quick-add-title`, `quick-add-date`, `quick-add-start`, `quick-add-end`, `quick-add-category`, `quick-add-job`, `quick-add-more`, `quick-add-save`

**`components/calendar/CalViews.tsx`** — 10

`cal-entry-{…}`, `calendar-view-month`, `month-day-{…}`, `month-cell-{…}`, `month-more-{…}`, `week-day-head-{…}`, `crew-cell-{…}`, `crew-avatar-{…}-{…}`, `allday-row`, `allday-{…}`

**`components/calendar/CalendarSettings.tsx`** — 24

`cs-google`, `cs-google-disconnect`, `cs-google-connect`, `gcal-connect-reason`, `cs-google-show`, `cs-apple`, `cs-apple-disconnect`, `cs-apple-connect`, `cs-apple-show`, `cs-apple-id`, `cs-apple-password`, `cs-apple-error`, `cs-apple-save`, `cs-outlook`, `cs-outlook-disconnect`, `cs-outlook-connect`, `cs-outlook-show`, `cs-feed`, `cs-feed-url`, `cs-feed-copy`, `cs-feed-reset`, `cs-timezone-now`, `cs-timezone`, `cs-time-format`

**`components/calendar/ShowMenu.tsx`** — 10

`cal-show`, `cal-show-dots`, `show-dot-{…}`, `cal-show-label`, `cal-show-pop`, `show-row-{…}`, `show-check-{…}`, `show-count-{…}`, `show-all`, `show-none`

**`components/calendar/WeekGrid.tsx`** — 4

`week-grid`, `now-line`, `week-{…}-{…}`, `week-event-{…}`

## I — Invoices and credit notes

**`app/admin/invoice/new.tsx`** — 1

`new-invoice-creating`

**`app/admin/invoices.tsx`** — 41

`inv-from-acceptance-{…}`, `invoice-record-payment`, `invoice-send-reminder`, `invoice-send`, `invoice-copy-link`, `invoice-download-pdf`, `invoice-restore`, `invoices-page`, `invoices-page-top`, `invoices-page-sub`, `inv-settings`, `convert-from-estimate-btn`, `new-invoice-btn`, `invoices-stats`, `status-tabs`, `invoices-search-input`, `invoices-table`, `invoice-row-{…}`, `invoice-client-{…}`, `invoice-balance-{…}`, `invoice-row-menu-{…}`, `invoices-show-more`, `invoice-drawer`, `invoice-drawer-open`, `invoice-mark-as-toggle`, `invoice-status-timeline`, `invoice-balance-block`, `invoice-payment-form`, `invoice-payment-amount`, `invoice-payment-method-{…}`, `invoice-payment-date`, `invoice-payment-note`, `invoice-payment-cancel`, `invoice-payment-save`, `invoice-payment-{…}`, `invoice-drawer-customer`, `invoice-drawer-source`, `invoice-archive`, `invoice-drawer-error`, `invoices-toast`, `is-toast`

**`components/invoice/v2/InvDialogs.tsx`** — 47

`quote-picker`, `picker-cancel`, `picker-search`, `picker-empty`, `picker-quote-{…}`, `picker-use-{…}`, `inv-details-dialog`, `details-cancel`, `details-save`, `details-issue`, `details-reference`, `terms-{…}`, `details-due-date`, `details-terms-custom`, `details-gst`, `payment-dialog`, `payment-cancel`, `payment-save`, `payment-owing`, `payment-over`, `payment-keep-credit`, `payment-amount`, `payment-full`, `payment-half`, `payment-date`, `method-{…}`, `payment-note`, `payment-error`, `line-details-dialog`, `line-details-cancel`, `line-details-save`, `line-details-name`, `line-details-detail`, `line-kind-{…}`, `credit-dialog`, `credit-cancel`, `credit-confirm`, `credit-note-dialog`, `credit-note-error`, `credit-note-create`, `credit-kind-{…}`, `credit-lines`, `credit-line-{…}`, `credit-qty-{…}`, `credit-amount`, `credit-reason`, `credit-preview`

**`components/invoice/v2/InvoiceBuilder.tsx`** — 92

`invoice-loading`, `inv-covers`, `line-rate-{…}`, `open-quote`, `unlink-quote`, `inv-paper`, `inv-title`, `card-client`, `card-client-action`, `client-email`, `client-add-email`, `card-job`, `open-quote-card`, `card-job-action`, `card-job-type`, `card-job-address`, `card-details`, `card-details-action`, `status-stamp`, `lock-bar`, `lock-credit`, `billing-totals`, `kind-seg`, `kind-{…}`, `inv-ms-{…}`, `inv-ms-state-{…}`, `bill-ms-{…}`, `inv-variations`, `inv-var-{…}`, `inv-var-tick-{…}`, `covers-footer`, `charges-subtotal`, `line-{…}`, `line-kind-{…}`, `line-name-{…}`, `line-detail-{…}`, `line-qty-{…}`, `line-unit-{…}`, `line-gst-{…}`, `line-amount-{…}`, `line-menu-{…}`, `line-menu-pop-{…}`, `inv-add-line`, `add-line-form`, `new-kind-{…}`, `new-name`, `new-qty`, `new-unit`, `new-rate`, `new-add`, `add-line-close`, `ib-totals`, `ib-due`, `ib-total`, `ib-subtotal`, `discount-row`, `ib-gst`, `ib-gst-incl`, `ib-paid`, `ib-balance`, `inv-message`, `inv-add-message`, `ledger`, `ledger-{…}`, `ledger-credit-{…}`, `ledger-balance`, `ledger-empty`, `apply-credit-strip`, `apply-credit-{…}`, `credit-notes-panel`, `credit-note-{…}`, `credit-note-pdf-{…}`, `credit-note-send-{…}`, `credit-note-refund-{…}`, `invoice-root`, `inv-topbar`, `back-btn`, `inv-number`, `status-pill`, `source-chip`, `save-indicator`, `view-{…}`, `more-btn`, `more-menu`, `record-payment-btn`, `send-btn`, `client-view`, `client-view-caption`, `job-dialog`, `job-address`, `job-cancel`, `job-save`

**`components/invoice/v2/InvoiceDoc.tsx`** — 24

`invoice-doc`, `doc-banner-paid`, `doc-banner-overdue`, `invoice-doc-logo`, `doc-number`, `doc-due`, `doc-reference`, `doc-bill-to`, `doc-job`, `doc-job-type`, `doc-covers`, `doc-subtotal-head`, `doc-row-{…}`, `doc-row-scope-{…}`, `doc-message`, `doc-totals`, `doc-gst-incl`, `doc-balance-box`, `doc-credits`, `doc-payments`, `doc-how-to-pay`, `doc-bank`, `doc-bank-reference`, `doc-terms`

**`components/invoice/v2/MyobLine.tsx`** — 3

`inv-myob`, `inv-myob-open`, `inv-myob-retry`

**`components/invoice/v2/XeroLine.tsx`** — 3

`inv-xero`, `inv-xero-open`, `inv-xero-retry`

## J — Crew, from the office — employees, contracts, training, performance, equipment, timesheets, daily reports

**`app/admin/contracts.tsx`** — 6

`ct-tab-{…}`, `ct-page`, `ct-issue`, `is-replace-confirm`, `is-withdraw-confirm`, `ct-toast`

**`app/admin/daily-reports.tsx`** — 4

`dr-page`, `dr-export`, `dr-new`, `dr-toast`

**`app/admin/employee-detail.tsx`** — 15

`employee-detail-root`, `back-to-employees`, `dossier`, `jump-row`, `jump-{…}`, `add-note-btn`, `attention-strip`, `attn-{…}`, `edit-{…}`, `edit-modal`, `edit-role`, `edit-employment_type`, `edit-address`, `edit-err`, `edit-save`

**`app/admin/equipment.tsx`** — 4

`eq-tab-{…}`, `eq-page`, `eq-add`, `eq-toast`

**`app/admin/performance.tsx`** — 8

`pf-tab-{…}`, `pf-page`, `pf-settings`, `pf-rate`, `pf-period`, `pf-period-{…}`, `pf-error`, `pf-toast`

**`app/admin/timesheets.tsx`** — 20

`ts-tab-{…}`, `ts-tab-live-count`, `ts-page`, `ts-page-body`, `ts-settings`, `ts-export`, `ts-week-prev`, `ts-week-label`, `ts-week-next`, `ts-week-today`, `ts-week-status`, `ts-lock`, `ts-lockbar`, `ts-reexport`, `ts-unlock`, `ts-openbar`, `ts-offbar`, `ts-summary`, `ts-error`, `ts-toast`

**`app/admin/training-videos.tsx`** — 8

`tv-page`, `tv-add`, `tv-tab-library`, `tv-tab-progress`, `tv-search`, `tv-sort-{…}`, `tv-empty`, `tv-toast`

**`components/contracts/CountersignModal.tsx`** — 7

`is-countersign-modal`, `is-countersign-name`, `is-countersign-save`, `is-end-modal`, `is-end-date`, `is-end-note`, `is-end-save`

**`components/contracts/IssueWizard.tsx`** — 18

`iw-modal`, `iw-crew`, `iw-doc-{…}`, `iw-position`, `iw-type`, `iw-class`, `iw-rate`, `iw-loading`, `iw-hours`, `iw-notice`, `iw-offer`, `iw-start`, `iw-unresolved`, `iw-ready`, `iw-preview-{…}`, `iw-back`, `iw-next`, `iw-send`

**`components/contracts/IssuedDrawer.tsx`** — 10

`is-drawer`, `is-timeline`, `is-doc`, `is-countersign`, `is-given-{…}`, `is-pdf`, `is-remind`, `is-end`, `is-replace`, `is-done`

**`components/contracts/IssuedTable.tsx`** — 7

`is-status-{…}`, `is-type`, `is-crew`, `is-search`, `is-row-{…}`, `is-pill-{…}`, `is-menu-{…}`

**`components/contracts/TemplateEditor.tsx`** — 13

`ct-notice`, `ct-empty`, `ct-start`, `ct-name`, `ct-discard`, `ct-save`, `ct-preview-toggle`, `ct-edit`, `ct-fields`, `ct-field-notes`, `ct-text`, `ct-paper`, `ct-casual-note`

**`components/contracts/TemplateList.tsx`** — 2

`ct-type-{…}`, `ct-status-{…}`

**`components/daily-reports/ExportModal.tsx`** — 12

`dr-export-modal`, `dr-export-close`, `dr-export-format`, `dr-export-fmt-{…}`, `dr-export-range`, `dr-export-crew`, `dr-export-from`, `dr-export-to`, `dr-export-photos`, `dr-export-preview`, `dr-export-cancel`, `dr-export-go`

**`components/daily-reports/FilterBar.tsx`** — 11

`dr-search`, `dr-search-clear`, `dr-range`, `dr-from`, `dr-to`, `dr-crew`, `dr-project`, `dr-issues`, `dr-photos`, `dr-clear`, `dr-count`

**`components/daily-reports/ReportDrawer.tsx`** — 18

`dr-scrim`, `dr-drawer`, `dr-drawer-title`, `dr-close`, `dr-project-link`, `dr-flag-banner`, `dr-open-viewer`, `dr-photo-{…}`, `dr-fb-input`, `dr-fb-cancel`, `dr-fb-send`, `dr-fb`, `dr-fb-edit`, `dr-prev`, `dr-next`, `dr-pos`, `dr-flag`, `dr-pdf`

**`components/daily-reports/ReportsList.tsx`** — 8

`dr-day-{…}`, `dr-menu-{…}-{…}`, `dr-row-{…}`, `dr-menu-{…}`, `dr-menu-pop-{…}`, `dr-table`, `dr-empty`, `dr-more`

**`components/employees/CrewMessages.tsx`** — 8

`crew-messages`, `cm-empty`, `cm-row-{…}`, `cm-reply-{…}`, `cm-delete-confirm-{…}`, `cm-delete-{…}`, `cm-reply-text`, `cm-reply-send`

**`components/employees/EmpDialogs.tsx`** — 22

`add-{…}`, `add-employee-drawer`, `add-save`, `add-address`, `add-suburb`, `add-pay-note`, `add-password`, `add-generate`, `add-send-invite`, `add-error`, `access-dialog`, `access-{…}`, `access-save`, `invite-dialog`, `invite-qr`, `invite-error`, `invite-url`, `invite-copy`, `invite-rotate`, `invite-done`, `remove-dialog`, `remove-confirm`

**`components/employees/EmployeesWall.tsx`** — 24

`emp-avatar-{…}`, `emp-card-{…}`, `emp-menu-{…}`, `emp-flag-{…}`, `emp-restore-{…}`, `employees-root`, `page-top`, `employees-sub`, `coaching-settings-btn`, `invite-link-btn`, `add-employee-btn`, `split`, `employees-search`, `segments`, `seg-{…}`, `group-{…}`, `employees-empty`, `dock`, `dock-clear`, `dock-row-{…}`, `dock-show-all`, `dock-week`, `emp-card-menu`, `menu-{…}`

**`components/employees/detail/ContractsCard.tsx`** — 3

`emp-contracts-card`, `emp-contract-{…}`, `emp-contract-pdf-{…}`

**`components/employees/detail/FileCard.tsx`** — 35

`signed-contracts`, `signed-contract-{…}`, `signed-contract-download-{…}`, `file-card`, `emp-detail-avatar`, `emp-name`, `clock-line`, `restore-btn`, `edit-btn`, `access-change`, `doc-file-input`, `doc-row-{…}`, `doc-expiry-{…}`, `doc-replace-{…}`, `doc-upload-{…}`, `doc-type-remove-{…}`, `doc-type-add-form`, `doc-type-add-input`, `doc-type-add-save`, `doc-type-add-cancel`, `doc-type-add`, `rate-hourly`, `rate-daily`, `rate-overtime`, `rate-help`, `rate-save`, `updates-review-all`, `update-{…}`, `update-line`, `update-none`, `update-reviewed-{…}`, `updates-more`, `module-{…}`, `private-notes`, `remove-link`

**`components/employees/detail/Happening.tsx`** — 31

`pay-week-line`, `week-card`, `bar-{…}`, `week-totals`, `week-rule`, `coaching-card`, `coaching-tally`, `suggest-checkin`, `notice-limit`, `composer-collapsed`, `composer`, `type-{…}`, `note-topic`, `note-video`, `note-what`, `note-good`, `note-talked`, `note-shared`, `note-save`, `note-{…}`, `mark-talked-{…}`, `shifts-card`, `shifts-week-{…}`, `shift-{…}`, `shift-in`, `shift-out`, `shift-reason`, `shift-save`, `shift-edit-{…}`, `activity-card`, `activity-show-all`

**`components/equipment/ByCrewTab.tsx`** — 6

`eq-crew-search`, `eq-crew-pane`, `eq-crew-profile`, `eq-crew-assign`, `eq-crew-empty`, `eq-crew-item-{…}`

**`components/equipment/ItemDrawer.tsx`** — 13

`eq-drawer`, `eq-drawer-title`, `eq-drawer-close`, `eq-drawer-cond`, `eq-drawer-where`, `eq-drawer-check`, `eq-drawer-banner`, `eq-drawer-overdue`, `eq-edit`, `eq-history`, `eq-history-{…}`, `eq-retire`, `eq-done`

**`components/equipment/ItemModal.tsx`** — 35

`eq-add-modal`, `eq-add-name`, `eq-add-suggestions`, `eq-add-sug-{…}`, `eq-add-cat`, `eq-add-tag`, `eq-add-serial`, `eq-add-check`, `eq-add-cond`, `eq-add-purchased`, `eq-add-cost`, `eq-add-where`, `eq-add-notes`, `eq-add-error`, `eq-add-save`, `eq-assign-modal`, `eq-assign-crew`, `eq-assign-note`, `eq-assign-save`, `eq-job-modal`, `eq-job-project`, `eq-job-save`, `eq-cond-modal`, `eq-cond-seg`, `eq-cond-{…}`, `eq-cond-note`, `eq-cond-save`, `eq-checkdate-modal`, `eq-checkdate`, `eq-checkdate-plus-{…}`, `eq-checkdate-clear`, `eq-checkdate-save`, `eq-decline-modal`, `eq-decline-note`, `eq-decline-save`

**`components/equipment/ItemsTab.tsx`** — 16

`eq-menu-{…}-{…}`, `eq-search`, `eq-cat`, `eq-where`, `eq-cond`, `eq-check`, `eq-clear`, `eq-count`, `eq-table`, `eq-empty`, `eq-group-{…}`, `eq-row-{…}`, `eq-check-{…}`, `eq-menu-{…}`, `eq-menu-pop-{…}`, `eq-menu-open-{…}`

**`components/equipment/PickFromYardModal.tsx`** — 6

`eq-pick-modal`, `eq-pick-search`, `eq-pick-{…}`, `eq-pick-empty`, `eq-pick-new`, `eq-pick-save`

**`components/equipment/RequestsTab.tsx`** — 7

`eq-req-pending`, `eq-req-history`, `eq-req-empty`, `eq-req-{…}`, `eq-req-status-{…}`, `eq-req-decline-{…}`, `eq-req-approve-{…}`

**`components/equipment/eqUtils.tsx`** — 1

`{…}-close`

**`components/performance/PerformanceSetupPanel.tsx`** — 5

`pf-settings-body`, `pf-setting-window`, `pf-setting-min`, `pf-setting-checkin`, `pf-setting-notices`

**`components/performance/PersonDrawer.tsx`** — 19

`pf-chart`, `pf-r-{…}`, `pf-rx-{…}`, `pf-share-{…}`, `pf-edit-{…}`, `pf-del-{…}`, `pf-drawer`, `pf-drawer-sub`, `pf-drawer-period`, `pf-drawer-period-{…}`, `pf-cats`, `pf-coaching-link`, `pf-coaching`, `pf-ai`, `pf-ai-btn`, `pf-ai-off`, `pf-rlist`, `pf-drawer-done`, `pf-drawer-rate`

**`components/performance/RateModal.tsx`** — 15

`pf-rate-photo`, `pf-rate-modal`, `pf-rate-who`, `pf-rate-job`, `pf-rate-date`, `pf-rate-{…}`, `pf-rate-{…}-{…}`, `pf-rate-overall`, `pf-rate-note`, `pf-rate-private`, `pf-rate-photos-count`, `pf-rate-photos`, `pf-rate-keep-private`, `pf-rate-error`, `pf-rate-save`

**`components/performance/RatingDialogs.tsx`** — 6

`pf-note-modal`, `pf-note-shared`, `pf-note-private`, `pf-note-save`, `pf-delete-modal`, `pf-delete-confirm`

**`components/performance/RatingsTab.tsx`** — 14

`pf-ratings`, `pf-q`, `pf-f-emp`, `pf-f-job`, `pf-f-score`, `pf-f-share`, `pf-f-clear`, `pf-r-count`, `pf-r-empty`, `pf-month`, `pf-lr-{…}`, `pf-menu-{…}`, `pf-menu-{…}-{…}`, `pf-more`

**`components/performance/RecognitionTab.tsx`** — 16

`pf-cel-modal`, `pf-cel-quick-{…}`, `pf-cel-reason`, `pf-cel-pick`, `pf-cel-everyone`, `pf-cel-pick-{…}`, `pf-cel-send`, `pf-praise-modal`, `pf-praise-who`, `pf-praise-what`, `pf-praise-save`, `pf-recog`, `pf-celebrate`, `pf-cel-{…}`, `pf-praise`, `pf-pr-{…}`

**`components/performance/TeamTab.tsx`** — 8

`pf-team`, `pf-summary`, `pf-sort`, `pf-show-removed`, `pf-row-{…}`, `pf-score-{…}`, `pf-trend-{…}`, `pf-rate-{…}`

**`components/timesheets/LiveTab.tsx`** — 9

`ts-live`, `ts-live-count`, `ts-live-refresh`, `ts-live-{…}`, `ts-live-off-{…}`, `ts-live-empty`, `ts-live-meta`, `ts-live-not-count`, `ts-live-out-{…}`

**`components/timesheets/LockWeekModal.tsx`** — 7

`ts-lock-modal`, `ts-lock-open`, `ts-lock-unapproved`, `ts-lock-approve-all`, `ts-lock-error`, `ts-lock-cancel`, `ts-lock-go`

**`components/timesheets/MyHoursTab.tsx`** — 21

`mh-range-{…}`, `mh-page`, `mh-range`, `mh-from`, `mh-to`, `mh-export`, `mh-error`, `mh-days`, `mh-days-count`, `mh-empty`, `mh-day-{…}`, `mh-session-{…}`, `mh-still-open`, `mh-total`, `mh-stat-days`, `mh-stat-avg`, `mh-stat-longest`, `mh-stat-sessions`, `mh-stat-now`, `mh-note`, `mh-security-link`

**`components/timesheets/PersonDrawer.tsx`** — 19

`ts-delete-dialog`, `ts-delete-sub`, `ts-delete-reason`, `ts-delete-err`, `ts-delete-cancel`, `ts-delete-confirm`, `ts-drawer`, `ts-drawer-title`, `ts-drawer-sub`, `ts-drawer-close`, `ts-day-{…}`, `ts-session-{…}`, `ts-edit-{…}`, `ts-delete-{…}`, `ts-add-{…}`, `ts-history`, `ts-drawer-done`, `ts-unapprove`, `ts-approve`

**`components/timesheets/SessionModal.tsx`** — 8

`ts-session-modal`, `ts-in`, `ts-out`, `ts-job`, `ts-reason`, `ts-session-error`, `ts-session-cancel`, `ts-session-save`

**`components/timesheets/TimesheetSetupPanel.tsx`** — 9

`ts-settings-body`, `ts-setting-week`, `ts-setting-round`, `ts-setting-otday`, `ts-setting-otweek`, `ts-setting-radius-link`, `ts-setting-radius-open`, `ts-setting-hours`, `ts-setting-auto`

**`components/timesheets/UnlockModal.tsx`** — 4

`ts-unlock-modal`, `ts-unlock-reason`, `ts-unlock-cancel`, `ts-unlock-go`

**`components/timesheets/WeekGrid.tsx`** — 6

`ts-approved-{…}`, `ts-grid`, `ts-row-{…}`, `ts-cell-{…}-{…}`, `ts-total-{…}`, `ts-footer`

**`components/training/LibraryParts.tsx`** — 7

`tv-view-{…}`, `tv-rail`, `tv-col-menu-{…}`, `tv-col-delete`, `tv-new-collection-input`, `tv-new-collection`, `tv-card-{…}`

**`components/training/PlayerPanel.tsx`** — 12

`tv-player`, `tv-frame`, `tv-ptitle`, `tv-save`, `tv-open-yt`, `tv-edit`, `tv-more`, `tv-more-menu`, `tv-remove`, `tv-desc`, `tv-required`, `tv-watched`

**`components/training/ProgressTab.tsx`** — 4

`tv-prow-{…}`, `tv-drawer`, `tv-drawer-profile`, `tv-drawer-done`

**`components/training/VideoModal.tsx`** — 14

`tv-modal`, `tv-modal-close`, `tv-url`, `tv-title`, `tv-col`, `tv-col-{…}`, `tv-desc-input`, `tv-req`, `tv-modal-error`, `tv-save-video`, `tv-move-modal`, `tv-move-col`, `tv-move-col-{…}`, `tv-move-save`

## K — Dashboard, Lucy, Archive, the owner-only Platform pages

**`app/admin/ai-audit-log.tsx`** — 8

`audit-back-btn`, `audit-refresh-btn`, `audit-stats-card`, `audit-tool-chip-{…}`, `audit-status-{…}`, `audit-clear-tool-filter`, `audit-empty`, `audit-row-{…}`

**`app/admin/ai-chat.tsx`** — 5

`ai-chat-back-btn`, `ai-chat-audit-btn`, `ai-new-chat-btn`, `ai-conv-open-{…}`, `ai-conv-delete-{…}`

**`app/admin/archive.tsx`** — 27

`archive-page`, `ar-page`, `ar-sub`, `ar-settings`, `ar-tabs`, `ar-tab-{…}`, `ar-search`, `ar-groupline`, `ar-groupline-settings`, `ar-table`, `ar-empty`, `ar-row-{…}`, `ar-linked-{…}`, `ar-restore-{…}`, `ar-delete-{…}`, `ar-confirm-scrim`, `ar-confirm`, `ar-confirm-cancel`, `ar-confirm-ok`, `ar-toast`, `ar-settings-scrim`, `ar-settings-pop`, `ar-settings-close`, `ar-setting-purge`, `ar-setting-due`, `ar-setting-cancel`, `ar-setting-save`

**`app/admin/dashboard.tsx`** — 19

`admin-dashboard-scroll`, `dashboard-header`, `dashboard-greeting`, `dashboard-section-overview`, `dashboard-kpi-grid`, `kpi-estimates-outstanding`, `kpi-live-projects`, `dash-live-not-started`, `kpi-invoices-outstanding`, `kpi-crew-hours`, `dashboard-halves`, `dashboard-left-half`, `dashboard-left-cards`, `kpi-scheduled`, `kpi-estimates-accepted`, `dashboard-recent-activity`, `activity-more`, `dashboard-right-half`, `activity-row`

**`components/AIChatModal.tsx`** — 7

`ai-new-chat-btn`, `ai-close-btn`, `ai-remove-image`, `ai-camera-btn`, `ai-upload-btn`, `ai-text-input`, `ai-send-btn`

**`components/dashboard/JobMap.tsx`** — 9

`map-pin-office`, `map-pin-run-{…}`, `map-pin-hold-{…}`, `map-pin-done-{…}`, `map-panel`, `map-legend`, `map-no-location`, `map`, `map-empty`

**`components/dashboard/MorningBrief.tsx`** — 13

`dashboard-morning-brief`, `brief-off`, `brief-needs`, `brief-tick-{…}`, `brief-act-{…}`, `brief-more`, `brief-meetings`, `brief-meet-{…}`, `brief-birthdays`, `brief-bday-{…}`, `brief-ideas`, `brief-idea-{…}`, `brief-closer`

**`components/dashboard/WeatherStrip.tsx`** — 5

`weather-strip`, `weather-areas`, `weather-area`, `weather-area-{…}`, `weather-area-base`

**`components/lucy/LucyCard.tsx`** — 18

`lucy-act`, `lucy-act-kick`, `lucy-act-title`, `lucy-act-step-{…}`, `lucy-act-state`, `lucy-act-warn`, `lucy-act-confirm-input`, `lucy-act-approve`, `lucy-act-change`, `lucy-act-cancel`, `lucy-act-link`, `lucy-reports`, `lucy-reports-back`, `lucy-reports-count`, `lucy-report-{…}`, `lucy-report-status`, `lucy-report-reply`, `lucy-report-add-{…}`

**`components/lucy/LucyChat.tsx`** — 27

`tc-body`, `ai-conv-{…}`, `ai-conv-delete-confirm-{…}`, `ai-conv-delete-{…}`, `ai-off`, `ai-welcome`, `ai-line`, `ai-what-text`, `ai-what`, `lucy-open`, `lucy-next`, `lucy-open-setup`, `ai-sources`, `ai-copy`, `ai-still-working`, `ai-typing`, `ai-step`, `ai-usage-line`, `ai-image-chip`, `ai-remove-image`, `ai-attach-btn`, `ai-attach-menu`, `ai-camera-btn`, `ai-upload-btn`, `ai-text-input`, `ai-send-btn`, `ai-hints`

**`components/lucy/LucyFace.tsx`** — 1

`lucy-face-{…}`

**`components/lucy/LucySendCard.tsx`** — 16

`lucy-act-inreply`, `lucy-act-mail`, `lucy-act-to`, `lucy-act-subject`, `lucy-act-body`, `lucy-act-count`, `lucy-act-sig`, `lucy-act-files`, `lucy-act-attach`, `lucy-act-preview`, `lucy-act-checks`, `lucy-act-fix`, `lucy-act-approve`, `lucy-act-change`, `lucy-act-cancel`, `lucy-act-state`

**`components/lucy/LucySetupPanel.tsx`** — 38

`ai-settings-body`, `lucy-perms`, `lucy-perm-ask`, `lucy-perms-sub`, `lucy-perm-{…}`, `lucy-perms-inbox`, `lucy-perm-mail`, `lucy-perm-files`, `lucy-perm-send`, `lucy-perm-delete`, `ai-tone`, `ai-tone-custom`, `ai-instructions-empty`, `ai-instruction-row`, `ai-instruction-toggle`, `ai-instruction-remove`, `ai-instruction-input`, `ai-instruction-add`, `ai-briefing-enabled`, `ai-briefing-hour`, `ai-briefing-minute`, `ai-briefing-notes`, `ai-brief-meetings`, `ai-brief-birthdays`, `ai-brief-closer`, `ai-brief-reminders`, `ai-brief-ideas`, `ai-reminders`, `ai-reminder-{…}`, `ai-reminder-done-{…}`, `ai-reminder-delete-{…}`, `ai-ideas`, `ai-idea-{…}`, `ai-idea-archive-{…}`, `ai-feature-assistant_chat`, `ai-usage-today`, `ai-budget`, `ai-open-audit`

**`components/platform/FeedbackTab.tsx`** — 7

`fb-page`, `fb-export`, `fb-kind`, `fb-tester`, `fb-empty`, `fb-row-{…}`, `fb-status-{…}`

**`components/platform/InviteModal.tsx`** — 13

`ti-modal`, `ti-done`, `ti-cancel`, `ti-create`, `ti-email-error`, `ti-once`, `ti-code`, `ti-copy-code`, `ti-link`, `ti-copy-link`, `ti-email-status`, `ti-preview`, `ti-preview-body`

**`components/platform/PlatformTabs.tsx`** — 2

`platform-tabs`, `platform-tab-{…}-n`

**`components/platform/SignupLeadsTab.tsx`** — 7

`leads-page`, `leads-export-btn`, `leads-email-filter`, `leads-email-filter-clear`, `leads-empty`, `lead-card-{…}`, `lead-status-{…}`

**`components/platform/SpeedTab.tsx`** — 5

`platform-speed-card`, `platform-speed-copy`, `platform-speed-run`, `platform-speed-err`, `platform-speed-result`

**`components/platform/StartFreshTab.tsx`** — 26

`sf-page`, `sf-count`, `sf-failed`, `sf-open`, `sf-list`, `sf-row-{…}`, `sf-row-employees`, `sf-last`, `sf-export-link`, `sf-note`, `sf-drawer`, `sf-close`, `sf-done`, `sf-done-{…}`, `sf-export`, `sf-error`, `sf-progress`, `sf-prog`, `sf-sec`, `sf-total`, `sf-stay`, `sf-confirm`, `sf-done-btn`, `sf-ok`, `sf-cancel`, `sf-go`

**`components/platform/StorageTab.tsx`** — 20

`storage-card`, `storage-check`, `storage-dry-run`, `storage-error`, `storage-collections`, `storage-coll-{…}`, `storage-largest`, `storage-large-{…}`, `storage-dry`, `storage-dry-none{…}`, `storage-dry{…}-{…}`, `storage-backup-note`, `storage-apply`, `storage-applied`, `storage-applied-{…}`, `storage-confirm`, `storage-confirm-cancel`, `storage-confirm-go`, `storage-confirm-input`, `storage-confirm-error`

**`components/platform/TesterInvitesTab.tsx`** — 9

`ti-page`, `ti-new`, `ti-search`, `ti-empty`, `ti-row-{…}`, `ti-mailfail-{…}`, `ti-status-{…}`, `ti-menu-{…}`, `ti-menu-open`

**`components/platform/UpdatesTab.tsx`** — 28

`wn-card-upload-{…}`, `wn-tab`, `wn-preview`, `wn-new`, `wn-list`, `wn-empty`, `wn-row-{…}`, `wn-status-{…}`, `wn-editor`, `wn-preview-one`, `wn-unpublish`, `wn-delete`, `wn-publish`, `wn-title`, `wn-n`, `wn-audience`, `wn-audience-{…}`, `wn-email`, `wn-card-edit-{…}`, `wn-card-remove-{…}`, `wn-card-title-{…}`, `wn-card-link-{…}`, `wn-card-img-{…}`, `wn-card-text-{…}`, `wn-card-icon-{…}-{…}`, `wn-card-crew-{…}`, `wn-add-card`, `wn-none`

**`components/platform/platformKit.tsx`** — 4

`pf-count`, `{…}-{…}`, `{…}-close`, `{…}-body`

## L — The crew app

**`app/employee/(tabs)/_layout.tsx`** — 5

`crew-today-date`, `crew-title-{…}`, `crew-tabbar`, `crew-tab-{…}`, `crew-tab-dashboard-badge`

**`app/employee/(tabs)/dashboard.tsx`** — 20

`crew-pane-today`, `crew-pane-dashboard`, `crew-today-weather`, `crew-dash-onclock`, `crew-today-loading`, `crew-must-card`, `crew-today-nojob`, `crew-today-jobcard`, `crew-today-jobcard-name`, `crew-today-jobcard-pill`, `crew-today-jobcard-crew`, `crew-today-jobcard-note`, `crew-today-directions`, `crew-today-openjob`, `crew-today-morejobs`, `crew-today-notifs-all`, `crew-today-notifs`, `crew-today-notifs-empty`, `crew-notif-row`, `crew-today-report`

**`app/employee/(tabs)/inbox.tsx`** — 8

`crew-pane-inbox`, `crew-inbox-readall`, `crew-inbox-back`, `crew-inbox-message`, `crew-inbox-head`, `crew-inbox-list`, `crew-inbox-empty`, `crew-notif-row`

**`app/employee/(tabs)/jobs.tsx`** — 6

`crew-pane-jobs`, `crew-jobs-seg`, `crew-jobs-seg-{…}`, `crew-jobs-list`, `crew-jobs-empty`, `crew-job-row`

**`app/employee/(tabs)/learn.tsx`** — 3

`crew-pane-learn`, `crew-learn-coaching`, `crew-learn-validations`

**`app/employee/(tabs)/me.tsx`** — 17

`crew-pane-me`, `crew-me-profile`, `crew-me-name`, `crew-me-role`, `crew-me-contracts`, `crew-me-must`, `crew-me-events`, `crew-me-alerts`, `crew-me-alerts-switch`, `crew-me-alerts-test`, `crew-me-alerts-msg`, `crew-me-pin`, `crew-me-demo`, `crew-me-signout`, `crew-me-privacy`, `crew-me-terms`, `crew-me-notice`

**`app/employee/(tabs)/operations.tsx`** — 5

`crew-pane-ops`, `crew-ops-list`, `crew-ops-hours`, `crew-ops-equipment`, `crew-ops-training`

**`app/employee/_layout.tsx`** — 2

`crew-column-page`, `crew-column`

**`app/employee/contracts.tsx`** — 27

`crew-contract-unfilled`, `crew-doc`, `crew-doc-back`, `crew-doc-meta`, `crew-contract-text`, `crew-contract-question`, `crew-contract-question-input`, `crew-contract-question-err`, `crew-contract-question-sent`, `crew-contract-question-send`, `crew-contract-download`, `crew-contract-notready`, `crew-contract-sign`, `crew-sign`, `crew-sign-mode`, `crew-sign-mode-{…}`, `crew-sign-pad`, `crew-sign-input`, `crew-sign-preview`, `crew-sign-err`, `crew-sign-cancel`, `crew-sign-confirm`, `crew-docs`, `crew-docs-back`, `crew-docs-meta`, `crew-docs-empty`, `crew-docs-row`

**`app/employee/daily-report/[id].tsx`** — 17

`crew-report`, `crew-report-back`, `crew-report-edit`, `crew-report-title`, `crew-report-meta`, `crew-report-load-error`, `crew-report-problem-view`, `crew-report-done-view`, `crew-report-photos-view`, `crew-report-photo-view-{…}`, `crew-report-site-view`, `crew-report-tomorrow-view`, `crew-report-checklist-view`, `crew-report-notes-view`, `crew-report-reply`, `crew-report-noreply`, `crew-report-lightbox`

**`app/employee/daily-report/index.tsx`** — 9

`crew-reports`, `crew-reports-back`, `crew-reports-title`, `crew-reports-new`, `crew-reports-error`, `crew-reports-empty`, `crew-report-row`, `crew-report-row-flagged`, `crew-report-row-replied`

**`app/employee/daily-report/new.tsx`** — 6

`crew-report-new`, `crew-report-form-back`, `crew-report-form-title`, `crew-report-form-date`, `crew-report-error`, `crew-report-send`

**`app/employee/feedback.tsx`** — 12

`crew-feedback`, `crew-feedback-body`, `crew-feedback-text`, `crew-feedback-count`, `crew-feedback-err`, `crew-feedback-send`, `crew-feedback-sent`, `crew-feedback-list`, `crew-feedback-empty`, `crew-feedback-row`, `crew-feedback-reply`, `crew-feedback-noreply`

**`app/employee/login.tsx`** — 16

`crew-login`, `crew-pin-login`, `crew-pin-hello`, `crew-pin`, `crew-pin-use-password`, `crew-login-name`, `emp-login-username`, `emp-login-password`, `emp-login-show`, `employee-login-forgot`, `emp-login-error`, `emp-login-submit`, `crew-login-admin-row`, `crew-login-admin-link`, `crew-login-privacy`, `crew-login-terms`

**`app/employee/must-reads.tsx`** — 3

`crew-must`, `crew-must-intro`, `crew-must-empty`

**`app/employee/my-validations/[id].tsx`** — 6

`crew-rating`, `crew-rating-title`, `crew-rating-cat`, `crew-rating-note`, `crew-rating-photos`, `crew-rating-lightbox`

**`app/employee/my-validations/index.tsx`** — 4

`crew-going`, `crew-going-empty`, `crew-going-trend`, `crew-going-row`

**`app/employee/onboarding.tsx`** — 36

`crew-onb-invalid`, `crew-onb-title`, `crew-onb-signin`, `crew-onb`, `crew-onb-back`, `crew-onb-step`, `crew-onb-headline`, `crew-onb-note`, `crew-onb-start`, `crew-onb-name`, `crew-onb-dob`, `crew-onb-minor`, `crew-onb-phone`, `crew-onb-email`, `crew-onb-address`, `crew-onb-suburb`, `crew-onb-temp-password`, `crew-onb-password-show`, `crew-onb-password`, `crew-onb-next`, `crew-onb-photo`, `crew-onb-photo-add`, `crew-onb-doc-{…}`, `crew-onb-must-intro`, `crew-onb-notice`, `crew-onb-agree`, `crew-onb-terms`, `crew-onb-dup`, `crew-onb-dup-signin`, `crew-onb-err`, `crew-onb-join`, `crew-onb-done`, `crew-onb-today`, `crew-onb-pending-done`, `crew-onb-setpin`, `crew-onb-brand`

**`app/employee/profile.tsx`** — 14

`crew-profile`, `crew-profile-back`, `crew-profile-err`, `crew-profile-photo`, `crew-profile-photo-add`, `crew-profile-name`, `crew-profile-dob`, `crew-profile-phone`, `crew-profile-email`, `crew-profile-address`, `crew-profile-suburb`, `crew-profile-password`, `crew-profile-doc-{…}`, `crew-profile-save`

**`app/employee/project/[id].tsx`** — 20

`crew-job`, `crew-job-back`, `crew-job-title`, `crew-job-sub`, `crew-job-directions`, `crew-job-report-btn`, `crew-job-error`, `crew-job-crew`, `crew-job-site-contact`, `crew-job-notes`, `crew-job-work`, `crew-job-quote`, `crew-job-paints`, `crew-job-paint`, `crew-job-files`, `crew-job-file`, `crew-job-photos`, `crew-job-reports`, `crew-job-report`, `crew-job-toast`

**`app/employee/project/[id]/quote.tsx`** — 21

`crew-quote-hero`, `crew-quote-logo`, `crew-quote-business`, `crew-quote-word`, `crew-quote-status`, `crew-quote-about`, `crew-quote-client`, `crew-quote-jobdetails`, `crew-quote-area`, `crew-quote-line`, `crew-quote-material`, `crew-quote-optional`, `crew-quote-product`, `crew-quote-disclosure`, `crew-quote-terms`, `crew-quote-foot`, `crew-quote`, `crew-quote-body`, `crew-quote-error`, `crew-quote-paper`, `crew-quote-note`

**`app/employee/request-equipment/[id].tsx`** — 5

`crew-item`, `crew-item-notfound`, `crew-item-title`, `crew-item-reported`, `crew-item-problem`

**`app/employee/request-equipment/index.tsx`** — 7

`crew-equip`, `crew-equip-empty`, `crew-equip-item`, `crew-equip-new`, `crew-equip-requests-empty`, `crew-equip-request`, `crew-equip-request-cancel`

**`app/employee/reset-password.tsx`** — 16

`crew-reset`, `crew-reset-back`, `crew-reset-title`, `crew-reset-line`, `crew-reset-email`, `crew-reset-err`, `crew-reset-send`, `crew-reset-code`, `crew-reset-code-err`, `crew-reset-password`, `crew-reset-pass-err`, `crew-reset-save`, `crew-reset-again`, `crew-reset-email-back`, `crew-reset-done`, `crew-reset-signin`

**`app/employee/set-pin.tsx`** — 4

`crew-set-pin`, `set-pin-title`, `set-pin`, `set-pin-skip`

**`app/employee/strike-system.tsx`** — 8

`crew-coaching`, `crew-coaching-empty`, `crew-coaching-err`, `crew-coaching-note`, `crew-coaching-type`, `crew-coaching-good`, `crew-coaching-video`, `crew-coaching-gotit`

**`app/employee/team-events.tsx`** — 13

`crew-events`, `crew-events-body`, `crew-events-err`, `crew-events-birthdays`, `crew-events-birthday`, `crew-events-list`, `crew-events-empty`, `crew-event-row`, `crew-event-title`, `crew-event-invited`, `crew-event-when`, `crew-event-count`, `crew-event-rsvp`

**`app/employee/time-clock.tsx`** — 16

`crew-hours`, `crew-hours-back`, `crew-hours-title`, `crew-hours-error`, `crew-hours-prev`, `crew-hours-week-title`, `crew-hours-week-range`, `crew-hours-next`, `crew-hours-week`, `crew-hours-week-total`, `crew-hours-week-pill`, `crew-hours-week-split`, `crew-hours-empty`, `crew-hours-day`, `crew-hours-session`, `crew-hours-foot`

**`app/employee/training/[id].tsx`** — 11

`crew-video`, `crew-video-meta`, `crew-video-notfound`, `crew-video-title`, `crew-video-player`, `crew-video-open-youtube`, `crew-video-watched`, `crew-video-mark`, `crew-video-save`, `crew-video-err`, `crew-video-desc`

**`app/employee/training/index.tsx`** — 7

`crew-training`, `crew-training-seg`, `crew-training-seg-{…}`, `crew-training-required`, `crew-training-empty`, `crew-training-group`, `crew-video-row`

**`components/crew/AppDemo.tsx`** — 13

`crew-demo-pic-clock`, `crew-demo-pic-panel`, `crew-demo-pic-work`, `crew-demo-pic-detail`, `crew-demo`, `crew-demo-kicker`, `crew-demo-skip`, `crew-demo-stage`, `crew-demo-title`, `crew-demo-body`, `crew-demo-dots`, `crew-demo-back`, `crew-demo-next`

**`components/crew/AskSheet.tsx`** — 5

`crew-clock-ask`, `crew-clock-ask-title`, `crew-clock-ask-sub`, `crew-clock-ask-anyway`, `crew-clock-ask-cancel`

**`components/crew/ClockCard.tsx`** — 11

`crew-today-clock`, `crew-today-clock-status`, `crew-today-clock-big`, `crew-today-clock-line`, `crew-today-job`, `crew-today-job-chevron`, `crew-clock-offsite`, `crew-clock-nogps`, `crew-today-clock-btn`, `crew-clock-error`, `crew-clock-legal`

**`components/crew/CrewAlerts.tsx`** — 7

`crew-alerts-card`, `crew-alerts-title`, `crew-alerts-dismiss`, `crew-alerts-ios-steps`, `crew-alerts-turn-on`, `crew-alerts-android-install`, `crew-alerts-msg`

**`components/crew/DocSheet.tsx`** — 8

`crew-doc-sheet`, `crew-doc-sheet-camera`, `crew-doc-sheet-file`, `crew-doc-sheet-expiry`, `crew-doc-sheet-view`, `crew-doc-sheet-replace`, `crew-doc-sheet-err`, `crew-doc-sheet-done`

**`components/crew/EdgeClock.tsx`** — 8

`crew-edge-handle`, `crew-edge-line`, `crew-edge-panel`, `crew-edge-scrim`, `crew-edge-sheet`, `crew-edge-title`, `crew-edge-close`, `crew-edge-hint`

**`components/crew/JobPicker.tsx`** — 3

`crew-clock-picker`, `crew-clock-pick`, `crew-clock-picker-cancel`

**`components/crew/Lightbox.tsx`** — 1

`{…}-caption`

**`components/crew/MustReads.tsx`** — 7

`{…}-item`, `{…}-title`, `{…}-tag`, `{…}-text`, `{…}-when`, `{…}-gotit`, `{…}-err`

**`components/crew/PasswordSheet.tsx`** — 7

`crew-pw-sheet`, `crew-pw-current`, `crew-pw-new`, `crew-pw-forgot`, `crew-pw-err`, `crew-pw-cancel`, `crew-pw-save`

**`components/crew/PhotoSheet.tsx`** — 4

`crew-photo-sheet`, `crew-photo-camera`, `crew-photo-library`, `crew-photo-cancel`

**`components/crew/PinPad.tsx`** — 5

`pin`, `{…}-pad`, `{…}-box-{…}`, `{…}-input`, `{…}-error`

**`components/crew/ProblemSheet.tsx`** — 6

`crew-problem`, `crew-problem-text`, `crew-problem-err`, `crew-problem-photo`, `crew-problem-send`, `crew-problem-cancel`

**`components/crew/ReportForm.tsx`** — 31

`{…}-line-{…}`, `{…}-add`, `{…}-error`, `crew-report-form`, `crew-report-job`, `crew-report-site`, `crew-report-site-error`, `crew-report-hours`, `crew-report-done-from`, `crew-report-photos`, `crew-report-photo-{…}`, `crew-report-photo-remove-{…}`, `crew-report-photo-add`, `crew-report-photo-error`, `crew-report-photo-hint`, `crew-report-problem`, `crew-report-problem-{…}`, `crew-report-problem-text`, `crew-report-weather`, `crew-report-weather-{…}`, `crew-report-team`, `crew-report-team-chip-{…}`, `crew-report-team-others`, `crew-report-checklist`, `crew-report-check-{…}`, `crew-report-check-{…}-{…}`, `crew-report-notes`, `crew-report-photo-scrim`, `crew-report-photo-camera`, `crew-report-photo-library`, `crew-report-photo-cancel`

**`components/crew/RequestSheet.tsx`** — 10

`crew-req`, `crew-req-back`, `crew-req-title`, `crew-req-cat`, `crew-req-items`, `crew-req-item-{…}`, `crew-req-err`, `crew-req-reason`, `crew-req-send`, `crew-req-cancel`

**`components/crew/ScopeBody.tsx`** — 18

`crew-scope-photo`, `crew-job-work`, `crew-scope-progress`, `crew-scope-summary`, `crew-scope-area`, `crew-scope-area-done`, `crew-scope-area-note`, `crew-scope-area-photos`, `crew-scope-tick`, `crew-scope-line`, `crew-scope-done`, `crew-scope-tick-error`, `crew-scope-detail`, `crew-scope-note`, `crew-scope-product`, `crew-scope-photos`, `crew-scope-added`, `crew-scope-lightbox`

**`components/crew/SignaturePad.tsx`** — 3

`crew-sign-pad-box`, `{…}-hint`, `crew-sign-clear`

**`components/crew/VideoPlayer.tsx`** — 1

`crew-video-caption`

**`components/crew/WelcomeVideo.tsx`** — 2

`crew-onb-video`, `crew-onb-video-play`

**`components/crew/useCopyGuard.ts`** — 1

`{…}`

**`components/daily-report/AddReportModal.tsx`** — 8

`dr-new-close`, `dr-new-submit`, `admin-report-employee-{…}`, `dr-new-site`, `project-chip-none`, `project-chip-{…}`, `hours-worked-input`, `weather-option-{…}`

**`components/daily-report/DailyReportPhotos.tsx`** — 3

`dr-photo-{…}`, `dr-photo-remove-{…}`, `dr-add-photo`
