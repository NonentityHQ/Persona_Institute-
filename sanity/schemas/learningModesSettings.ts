import { defineField, defineType } from 'sanity';
import { ACCEPTED_IMAGE_TYPES, imageValidation } from '../lib/imageValidation';

const str = (name: string, title: string, group: string, description?: string) => defineField({ name, title, type: 'string', group, description });
const txt = (name: string, title: string, group: string) => defineField({ name, title, type: 'text', rows: 2, group });
const features = (name: string, group: string) => defineField({ name, title: 'Four points shown with icons (one per line)', type: 'array', of: [{ type: 'string' }], group, validation: (Rule) => Rule.max(4) });
const photo = (name: string, group: string, title: string) => defineField({
  name, title, type: 'image', group,
  options: { hotspot: true, accept: ACCEPTED_IMAGE_TYPES },
  validation: imageValidation({ maxKB: 1500, warnKB: 900, minWidth: 600, maxWidth: 1600 }),
  description: 'Portrait or square photo works best (about 3:4). Use the hotspot tool to choose the part that must stay visible.',
});

export default defineType({
  name: 'learningModesSettings',
  title: 'Home — Learning Modes (Online / Offline)',
  type: 'document',
  groups: [
    { name: 'header', title: 'Heading', default: true },
    { name: 'online', title: 'Online card' },
    { name: 'offline', title: 'Offline card' },
    { name: 'demo', title: 'Free demo strip' },
  ],
  fields: [
    str('pill', 'Small pill text', 'header'),
    str('titleBefore', 'Title — dark part', 'header', 'e.g. Choose Your'),
    str('titleAccent', 'Title — coloured part', 'header', 'e.g. Learning Mode'),
    txt('intro', 'Intro line', 'header'),

    str('onlineTag', 'Small tag', 'online'),
    str('onlineTitle', 'Heading — dark part', 'online'),
    str('onlineAccent', 'Heading — coloured part', 'online'),
    txt('onlineDescription', 'Description', 'online'),
    features('onlineFeatures', 'online'),
    photo('onlineImage', 'online', 'Online card photo'),
    str('onlineImageAlt', 'Photo description (for accessibility)', 'online'),
    str('onlinePrimaryButton', 'Main button text', 'online'),
    str('onlineSecondaryButton', 'Second button text', 'online'),

    str('offlineTag', 'Small tag', 'offline'),
    str('offlineTitle', 'Heading — dark part', 'offline'),
    str('offlineAccent', 'Heading — coloured part', 'offline'),
    txt('offlineDescription', 'Description', 'offline'),
    features('offlineFeatures', 'offline'),
    photo('offlineImage', 'offline', 'Offline card photo'),
    str('offlineImageAlt', 'Photo description (for accessibility)', 'offline'),
    str('offlinePrimaryButton', 'Main button text', 'offline'),
    str('offlineSecondaryButton', 'Second button text', 'offline'),
    str('offlineCenterName', 'Center name shown above the address', 'offline', 'The address itself comes from Contact settings.'),

    str('demoTag', 'Small tag', 'demo'),
    str('demoTitle', 'Heading — dark part', 'demo'),
    str('demoAccent', 'Heading — coloured part', 'demo'),
    txt('demoText', 'Description', 'demo'),
    defineField({ name: 'demoSteps', title: 'Three steps (write "First line|Second line")', type: 'array', of: [{ type: 'string' }], group: 'demo', validation: (Rule) => Rule.max(3) }),
    str('demoButton', 'Button text', 'demo'),
  ],
  preview: { prepare: () => ({ title: 'Home — Learning Modes', subtitle: 'Online / Offline cards, photos and demo strip' }) },
});
