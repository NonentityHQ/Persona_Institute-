import { defineField, defineType } from 'sanity';
import { ACCEPTED_IMAGE_TYPES, imageValidation } from '../lib/imageValidation';

const text = (name: string, title: string, description?: string, extra: Record<string, unknown> = {}) =>
  defineField({ name, title, type: 'string', description, ...extra });

export default defineType({
  name: 'facultyPageSettings',
  title: 'Faculty Page Content',
  type: 'document',
  groups: [
    { name: 'hero', title: 'Hero', default: true },
    { name: 'stats', title: 'Stats bar' },
    { name: 'list', title: 'Faculty section' },
    { name: 'banner', title: 'Action banner' },
    { name: 'cta', title: 'Bottom call-to-action' },
  ],
  fields: [
    // ---- hero ----
    text('heroBadge', 'Small badge', 'e.g. Our Faculties', { group: 'hero', initialValue: 'Our Faculties' }),
    text('titleLine1', 'Headline - line 1', 'e.g. Meet the Educators', { group: 'hero', initialValue: 'Meet the Educators' }),
    text('titleLine2', 'Headline - line 2', 'e.g. Behind Your', { group: 'hero', initialValue: 'Behind Your' }),
    text('titleAccent', 'Headline - coloured line 3', 'Shown in blue/purple gradient', { group: 'hero', initialValue: 'English Success' }),
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 3, group: 'hero' }),
    defineField({ name: 'chips', title: 'Feature chips (4)', type: 'array', of: [{ type: 'string' }], group: 'hero', validation: (Rule) => Rule.max(4), description: 'Two words each, e.g. "Expert Mentors". Icons are fixed in order.' }),
    text('primaryCtaLabel', 'Main button text', undefined, { group: 'hero', initialValue: 'Meet Our Team' }),
    text('watchIntroLabel', 'Watch intro text', undefined, { group: 'hero', initialValue: 'Watch Intro' }),
    text('introVideoUrl', 'Intro video (YouTube link)', 'Opens in a popup for "Watch Intro" and "Watch Demo Class".', { group: 'hero' }),
    text('founderName', 'Handwritten label - name', 'e.g. Ajay Sir', { group: 'hero' }),
    text('founderRole', 'Handwritten label - role', 'e.g. (Founder)', { group: 'hero' }),
    defineField({ name: 'heroImage', title: 'Hero photo (legacy / currently not displayed)', type: 'image', validation: imageValidation({ maxKB: 1200, warnKB: 800, maxWidth: 2000 }), options: { hotspot: false, accept: ACCEPTED_IMAGE_TYPES }, group: 'hero', description: 'Legacy CMS field retained for existing content. The current faculty hero uses /images/ajay-sir-tablet.webp from the frontend.' }),

    // ---- stats ----
    defineField({
      name: 'stats', title: 'Stats (4)', type: 'array', group: 'stats', validation: (Rule) => Rule.max(4),
      of: [{
        type: 'object', name: 'stat',
        fields: [
          defineField({ name: 'value', title: 'Number', type: 'number', validation: (Rule) => Rule.required() }),
          defineField({ name: 'suffix', title: 'Suffix', type: 'string', initialValue: '+' }),
          defineField({ name: 'label', title: 'Label', type: 'string', validation: (Rule) => Rule.required() }),
        ],
        preview: { select: { v: 'value', s: 'suffix', l: 'label' }, prepare: ({ v, s, l }) => ({ title: `${v ?? ''}${s ?? ''}`, subtitle: l }) },
      }],
    }),

    // ---- faculty section ----
    text('sectionKicker', 'Small heading', 'e.g. OUR FACULTIES', { group: 'list' }),
    text('sectionTitle', 'Title (dark part)', 'e.g. Meet Our', { group: 'list' }),
    text('sectionTitleAccent', 'Title (coloured part)', 'e.g. Expert Faculties', { group: 'list' }),
    defineField({ name: 'sectionSubtitle', title: 'Subtitle', type: 'text', rows: 2, group: 'list', description: 'Teachers themselves are managed in "Faculty Members".' }),

    // ---- banner ----
    text('bannerTitle', 'Title (white)', 'e.g. See Our Faculties', { group: 'banner' }),
    text('bannerTitleAccent', 'Title (blue line)', 'e.g. in Action', { group: 'banner' }),
    defineField({ name: 'bannerDescription', title: 'Description', type: 'text', rows: 2, group: 'banner' }),
    text('bannerButtonLabel', 'Button text', 'e.g. Watch Demo Class', { group: 'banner' }),
    text('bannerChecklistTitle', 'Handwritten heading', 'e.g. English', { group: 'banner' }),
    defineField({ name: 'bannerChecklist', title: 'Checklist items', type: 'array', of: [{ type: 'string' }], group: 'banner', validation: (Rule) => Rule.max(6) }),
    defineField({ name: 'bannerImage', title: 'Banner photo (transparent cut-out)', type: 'image', validation: imageValidation({ maxKB: 1200, warnKB: 800, maxWidth: 2000 }), options: { accept: ACCEPTED_IMAGE_TYPES }, group: 'banner', description: 'Leave empty to use the default photo.' }),

    // ---- cta ----
    defineField({ name: 'ctaTitle', title: 'Title', type: 'text', rows: 2, group: 'cta', description: 'Press Enter for a new line.' }),
    text('ctaDescription', 'Description', undefined, { group: 'cta' }),
    text('ctaButtonLabel', 'Button text', undefined, { group: 'cta' }),
    text('ctaButtonUrl', 'Button link', 'e.g. /courses', { group: 'cta' }),
  ],
  preview: { prepare: () => ({ title: 'Faculty Page Content', subtitle: 'Hero, stats, banner and bottom section' }) },
});
