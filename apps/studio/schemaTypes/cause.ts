import {defineField, defineType, getPublishedId} from 'sanity'

export const causeType = defineType({
  name: 'cause',
  title: 'Cause',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'name'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'dailyKarmaId',
      title: 'DailyKarma nonprofit ID',
      description:
        'The number DailyKarma uses for this nonprofit. It is written to the cart and the order, so it must match DailyKarma exactly.',
      type: 'number',
      validation: (rule) =>
        rule
          .required()
          .integer()
          .positive()
          .custom(async (value, context) => {
            if (value === undefined) return true
            const id = getPublishedId(context.document?._id ?? '')
            const client = context.getClient({apiVersion: '2025-02-19'})
            const duplicates = await client.fetch<number>(
              'count(*[_type == "cause" && dailyKarmaId == $value && !sanity::versionOf($id)])',
              {value, id},
            )
            return duplicates === 0 || 'Another cause already uses this DailyKarma ID.'
          }),
    }),
    defineField({
      name: 'mission',
      title: 'Mission',
      description: 'One or two sentences shown in the cause picker.',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          validation: (rule) =>
            rule.custom((alt, context) => {
              const parent = context.parent as {asset?: unknown} | undefined
              return !parent?.asset || alt ? true : 'Describe the logo for screen readers.'
            }),
        }),
      ],
    }),
    defineField({
      name: 'sortOrder',
      title: 'Sort order',
      description: 'Lower numbers show first in the picker.',
      type: 'number',
      initialValue: 100,
      validation: (rule) => rule.required().integer(),
    }),
  ],
  orderings: [
    {title: 'Sort order', name: 'sortOrderAsc', by: [{field: 'sortOrder', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'name', id: 'dailyKarmaId', media: 'logo'},
    prepare: ({title, id, media}) => ({title, subtitle: `DailyKarma ID ${id ?? '—'}`, media}),
  },
})