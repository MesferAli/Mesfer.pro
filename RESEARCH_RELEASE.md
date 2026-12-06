# EIAM research library — release checklist
Arabic-first research section at /research. Includes full HTML reading edition of EIAM-001, methodology, report filtering, sitemap, navigation, metadata and structured data. WSM remains private and is intentionally excluded.
Before production release:
1. Place the original approved EIAM_001_Arabic_Report.pdf and EIAM_001_reproduce.py in public/research-assets/. The article detects these files and enables download links only when present. The original PDF must not be replaced with simulated or truncated content. Optionally add the approved cover asset.
2. Run npm ci (or npm install if no lockfile), npm run build, and verify the research page, report, category filters, mobile RTL, download files, sitemap and existing Arabic/English navigation. Confirm deployed URLs before claiming public launch.
3. The email CTA opens an explicit opt-in request to the existing public contact address; it is not an automated mailing list. Configure a consent-based mailing service, privacy disclosure and unsubscribe process before automating subscriptions.
4. Review and merge this branch, then redeploy the correct existing Mesfer.pro project. No deployment has been started from this branch.
