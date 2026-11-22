import { defineField, defineType } from 'sanity';

/** Created by the website form (/api/demo-request). Staff only change the status / notes. */
export default defineType({
  name: 'demoRequest',
  title: 'Offline Demo Request',
  type: 'document',
  fields: [
    defineField({ name: 'status', title: 'Status', type: 'string', initialValue: 'new', options: { layout: 'radio', list: [
      { title: '🆕 New', value: 'new' }, { title: '📞 Contacted', value: 'contacted' }, { title: '✅ Demo booked', value: 'booked' },
      { title: '🎓 Attended', value: 'attended' }, { title: '❌ Not interested', value: 'closed' },
    ] } }),
    defineField({ name: 'notes', title: 'Internal notes', type: 'text', rows: 3 }),
    defineField({ name: 'name', title: 'Name', type: 'string', readOnly: true }),
    defineField({ name: 'phone', title: 'Mobile', type: 'string', readOnly: true }),
    defineField({ name: 'email', title: 'Email', type: 'string', readOnly: true }),
    defineField({ name: 'level', title: 'English level', type: 'string', readOnly: true }),
    defineField({ name: 'preferredDate', title: 'Preferred date', type: 'string', readOnly: true }),
    defineField({ name: 'preferredSlot', title: 'Preferred time', type: 'string', readOnly: true }),
    defineField({ name: 'center', title: 'Center', type: 'string', readOnly: true }),
    defineField({ name: 'message', title: 'Message', type: 'text', rows: 3, readOnly: true }),
    defineField({ name: 'consent', title: 'Agreed to be contacted', type: 'boolean', readOnly: true }),
    defineField({ name: 'source', title: 'Source', type: 'string', readOnly: true }),
    defineField({ name: 'submittedAt', title: 'Submitted at', type: 'datetime', readOnly: true }),
  ],
  preview: {
    select: { title: 'name', phone: 'phone', date: 'preferredDate', slot: 'preferredSlot', status: 'status' },
    prepare: ({ title, phone, date, slot, status }) => ({
      title: `${status === 'new' || !status ? '🆕 ' : ''}${title || 'Unnamed'} · ${phone || ''}`,
      subtitle: [date, slot].filter(Boolean).join(' · ') || 'No preferred date',
    }),
  },
  orderings: [{ title: 'Newest first', name: 'newest', by: [{ field: 'submittedAt', direction: 'desc' }] }],
});
