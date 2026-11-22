import { defineField, defineType } from 'sanity';

const str = (name: string, title: string, group: string, description?: string) => defineField({ name, title, type: 'string', group, description });

export default defineType({
  name: 'galleryPageSettings',
  title: 'Gallery Page Content',
  type: 'document',
  groups: [{ name: 'hero', title: 'Hero', default: true }, { name: 'sections', title: 'Sections' }, { name: 'end', title: 'Bottom banner' }],
  fields: [
    str('kicker', 'Small heading', 'hero', 'e.g. PERSONA GALLERY'),
    str('titleLine1', 'Title - line 1', 'hero', 'e.g. Persona'),
    str('titleAccent', 'Title - coloured line 2', 'hero', 'e.g. Memories'),
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 2, group: 'hero' }),
    str('primaryButton', 'Main button text', 'hero'),
    str('secondaryButton', 'Second button text', 'hero'),
    defineField({ name: 'reelVideoUrl', title: 'Gallery reel video (YouTube link)', type: 'url', group: 'hero', description: 'Opens when someone taps "Watch Gallery Reel" or the play button.' }),
    defineField({ name: 'reelLabels', title: 'Words written along the moving film strip', type: 'array', of: [{ type: 'string' }], group: 'hero', validation: (Rule) => Rule.max(10) }),
    str('exploreTitle', 'Filter heading (dark part)', 'sections', 'e.g. Explore'),
    str('exploreAccent', 'Filter heading (coloured part)', 'sections', 'e.g. Our Moments'),
    str('snapshotsTitle', 'Snapshots heading (dark)', 'sections', 'e.g. Gallery'),
    str('snapshotsAccent', 'Snapshots heading (coloured)', 'sections', 'e.g. Snapshots'),
    defineField({ name: 'snapshotsText', title: 'Snapshots description', type: 'text', rows: 2, group: 'sections' }),
    str('endTitle', 'Bottom banner title', 'end', 'e.g. More Memories'),
    str('endAccent', 'Bottom banner coloured word', 'end', 'e.g. Await...'),
    defineField({ name: 'endText', title: 'Bottom banner text', type: 'text', rows: 2, group: 'end' }),
    str('endButtonLabel', 'Button text', 'end'),
    str('endButtonUrl', 'Button link', 'end', 'e.g. /contact'),
  ],
  preview: { prepare: () => ({ title: 'Gallery Page Content', subtitle: 'Hero, reel, headings and bottom banner' }) },
});
