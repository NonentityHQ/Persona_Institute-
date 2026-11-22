import { defineField, defineType } from 'sanity';
import { ACCEPTED_IMAGE_TYPES, imageValidation } from '../lib/imageValidation';

export default defineType({
  name: 'galleryItem',
  title: 'Gallery Photo',
  type: 'document',
  fields: [
    defineField({ name: 'active', title: 'Show on website', type: 'boolean', initialValue: true }),
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required(), description: 'e.g. Interactive Classroom Session with Ajay Sir' }),
    defineField({
      name: 'category', title: 'Category', type: 'string', validation: (Rule) => Rule.required(), initialValue: 'Classes',
      options: { list: ['Classes', 'Events', 'Seminars', 'Workshops', 'Achievements', 'Meetups', 'Videos'], layout: 'radio' },
    }),
    defineField({ name: 'image', title: 'Photo', type: 'image', validation: imageValidation({ required: true, maxKB: 2000, warnKB: 1200, minWidth: 1000, maxWidth: 2400 }), options: { hotspot: true, accept: ACCEPTED_IMAGE_TYPES }, description: 'Landscape 3:2 or 4:3 works best (min 1200px wide). After uploading, click "Edit" on the image and drag the hotspot onto the faces so heads are never cut in the cube, moving strip and tiles. This photo appears everywhere on the Gallery page (cube, moving strip, snapshots and All Memories).' }),
    defineField({ name: 'caption', title: 'Short description', type: 'text', rows: 2, description: 'Shown in the featured section and when the photo is opened.' }),
    defineField({ name: 'eventDate', title: 'Date (optional)', type: 'date', options: { dateFormat: 'DD MMM YYYY' } }),
    defineField({ name: 'videoUrl', title: 'YouTube link (optional)', type: 'url', description: 'If set, this photo opens as a video with a play button.' }),
    defineField({ name: 'featured', title: 'Show in "Featured Event" section', type: 'boolean', initialValue: false, description: 'Featured items rotate automatically in the big banner.' }),
    defineField({ name: 'order', title: 'Display order', type: 'number', initialValue: 10, description: 'Lower number appears first.' }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'category', media: 'image', active: 'active', featured: 'featured' },
    prepare: ({ title, subtitle, media, active, featured }) => ({ title: `${active === false ? '⚪' : featured ? '⭐' : '🟢'} ${title || 'Untitled'}`, subtitle, media }),
  },
  orderings: [{ title: 'Display order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
});
