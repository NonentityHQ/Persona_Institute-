# Public navbar reference update

- Reworked the desktop public header to match the supplied reference: transparent full-width header chrome, brand at the left, a separate centered rounded white navigation pill with a soft shadow, and the login action at the right.
- Removed the public-header search icon/link from desktop and mobile layouts.
- Kept the existing public routes, About Us submenu, mobile menu, active-route indicator, and scroll-hide / scroll-pause reveal behavior.
- Mobile continues to use a compact white floating header card for legibility.

Validation: inspected the modified component and verified the packaged archive contains the updated source. A production Next.js build was not run because dependencies are not installed in this workspace.
