import { defineField, defineType } from 'sanity';
import { ACCEPTED_IMAGE_TYPES, imageValidation } from '../lib/imageValidation';

export default defineType({
  name: 'facultyMember',
  title: 'Faculty Member',
  type: 'document',
  fields: [
    defineField({ name: 'active', title: 'Show on website', type: 'boolean', initialValue: true, description: 'Turn off to hide this teacher without deleting.' }),
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (Rule) => Rule.required(), description: "e.g. Rohit Sir, Khushi Ma'am" }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', options: { source: 'name', maxLength: 60 }, description: 'Click Generate. Used for the profile link.' }),
    defineField({ name: 'role', title: 'Role / Title', type: 'string', description: 'e.g. Grammar Expert', validation: (Rule) => Rule.required() }),
    defineField({ name: 'bio', title: 'Short description', type: 'text', rows: 3, description: 'Shown on the card when it is opened (1-2 lines).' }),
    defineField({ name: 'tags', title: 'Tags', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' }, validation: (Rule) => Rule.max(4), description: 'e.g. Grammar, Competitive (max 4).' }),
    defineField({ name: 'yearsText', title: 'Experience line (optional)', type: 'string', description: 'e.g. 4+ Years Experience. Leave empty to hide.' }),
    defineField({ name: 'learnersText', title: 'Learners line (optional)', type: 'string', description: 'e.g. 30,000+ Learners. Leave empty to hide.' }),
    defineField({ name: 'photo', title: 'Photo', type: 'image', validation: imageValidation({ maxKB: 1000, warnKB: 600, minWidth: 500, maxWidth: 1800 }), options: { hotspot: true, accept: ACCEPTED_IMAGE_TYPES }, description: 'Portrait, ideally 3:4 (vertical). Face in the upper half. Without a photo a clean placeholder is shown (no fake images).' }),
    defineField({
      name: 'imagePosition', title: 'Photo focus', type: 'string', initialValue: 'center 18%',
      options: { list: [{ title: 'Top (face high)', value: 'center 10%' }, { title: 'Upper-middle (recommended)', value: 'center 18%' }, { title: 'Center', value: 'center center' }] },
    }),
    defineField({ name: 'isFounder', title: 'Founder (show crown)', type: 'boolean', initialValue: false }),
    defineField({ name: 'openByDefault', title: 'Open details by default', type: 'boolean', initialValue: false, description: 'Only one teacher should have this on. First one is used.' }),
    defineField({ name: 'profileUrl', title: 'View Profile link (optional)', type: 'string', description: 'e.g. /about or a full URL. Defaults to /about.' }),
    defineField({ name: 'order', title: 'Display order', type: 'number', initialValue: 10, description: 'Lower number appears first.' }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'role', media: 'photo', active: 'active' },
    prepare: ({ title, subtitle, media, active }) => ({ title: `${active === false ? '⚪' : '🟢'} ${title || 'Untitled'}`, subtitle, media }),
  },
  orderings: [{ title: 'Display order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
});
