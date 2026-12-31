import {defineArrayMember, defineField, defineType} from 'sanity'

/** One document for site-wide content. The Studio shows it as a single page (sanity.config.ts). */
export const siteSettingsType = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'announcementBar',
      title: 'Announcement bar',
      type: 'object',
      fields: [
        defineField({
          name: 'enabled',
          title: 'Show the announcement bar',
          type: 'boolean',
          initialValue: true,
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'messages',
          title: 'Messages',
          description: 'Short messages shown above the header, in this order.',
          type: 'array',
          of: [defineArrayMember({type: 'string', validation: (rule) => rule.required().max(60)})],
          validation: (rule) => rule.max(6),
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Site settings'}),
  },
})