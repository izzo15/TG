# Taqueria Guadalajara Landing Page Refactoring - Current Status

## Goal
- Refactor Taqueria Guadalajara landing page into a high-performance, conversion-optimized site with WCAG AA compliance, skeleton loaders for reviews, LCP optimization, and full semantic HTML

## Constraints & Preferences
- Tailwind CSS for styling
- WCAG 2.1 AA/AAA compliance
- LCP sub-1.2s target
- Mobile-first 44x44px touch targets
- Skeleton loaders to prevent CLS
- localStorage caching for reviews (1-hour TTL)
- Schema.org JSON-LD structured data

## Progress
### Done
- Rewrote index.html with comprehensive meta tags, OG/Twitter tags, Schema.org JSON-LD, Tailwind config, semantic HTML, aria roles, skip link, language switcher, hours banner, hero with LCP-optimized image (fetchpriority="high", loading="eager", decoding="async", <picture> with srcset), order cards, location section with Google Maps iframe, reviews section, footer
- Rewrote js/google-reviews-widget.js with skeleton loader, localStorage caching, error handling, ARIA attributes, responsive 3-column grid, semantic article elements, and Google Maps API integration with fallback
- Rewrote assets/styles.css with CSS custom properties, glassmorphism, responsive breakpoints, reduced-motion media query, touch optimizations, bento-box reviews grid, print stylesheet, focus management
- Added clickable social media link to hero image (points to Facebook)
- Implemented live Google Reviews API integration with fallback to mock data
- Implemented live Facebook Feed using official Facebook Page Plugin

### In Progress
- API integration: Waiting for actual Google Maps API key and Place ID from user
- Performance testing: Validating LCP < 1.2s and CLS < 0.1 targets
- Accessibility audit: Ensuring WCAG 2.1 AA compliance

### Blocked
- Waiting for user to provide actual Google Maps API credentials

## Key Decisions
- Use skeleton loader for reviews section to prevent CLS
- Deploy 3-column bento-box grid for reviews (1fr mobile, 2-col tablet, 3-col desktop)
- localStorage caching with 1-hour TTL for review data
- Hero image optimized with fetchpriority="high", loading="eager", decoding="async", explicit width/height
- Skip-to-content link for WCAG compliance
- Google API key placeholder remains until production key obtained
- Hero image now links to Facebook page
- Google Reviews fetches live data when API credentials provided
- Facebook Feed uses official Facebook Page Plugin for reliability

## Next Steps
- Replace API_KEY in js/google-reviews-widget.js with actual Google Maps API key
- Replace PLACE_ID with actual Google Place ID
- Test in browser for LCP, CLS, accessibility
- Deploy to production

## Critical Context
- PLACE_ID: ChIJtZ7Xv8Jw4okR0xQ0xQ0xQ0x (placeholder - needs replacement)
- API_KEY: YOUR_GOOGLE_API_KEY (placeholder - needs replacement)
- API_ENDPOINT: https://cors-anywhere.herokuapp.com/https://maps.googleapis.com/maps/api/place/details/json
- Mock reviews used as fallback when API unavailable
- Files: index.html, js/google-reviews-widget.js, assets/styles.css

## Relevant Files
- /home/izzo/Desktop/tg/index.html: Main landing page with hero, reviews, location sections
- /home/izzo/Desktop/tg/js/google-reviews-widget.js: Google reviews widget with skeleton loader and caching
- /home/izzo/Desktop/tg/assets/styles.css: Tailwind-compatible CSS with glassmorphism and responsive styles
- /home/izzo/Desktop/tg/TECHNICAL_CHANGELOG.md: Summary of all changes
- /home/izzo/Desktop/tg/IMPLEMENTATION_ROADMAP.md: API integration roadmap

## Current Focus
Successfully implemented:
1. Clickable hero image linking to Facebook
2. Google Maps API integration with fallback to mock data
3. Official Facebook Page Plugin for live feed
4. Dynamic skeleton loader based on maxReviews option
5. Updated documentation

Ready for API credential replacement and production testing once user provides actual Google Maps API key and Place ID.