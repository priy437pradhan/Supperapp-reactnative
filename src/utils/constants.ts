export const STATUS = {
  DRAFT: 1,
  WAITING_IN_INPUT: 2,
  WAITING_IN_OUTPUT: 3,
  REJECTED: 4,
  PUBLISHED: 5,
  DELETED: 6,
  INPUT_TO_STRINGER: 7,
  OUTPUT_TO_INPUT: 8,
  INPUT_WIP: 9,
  OUTPUT_WIP: 10,
  OUTPUT_TO_STRINGER: 11,
} as const;

export const ROLE = {
  STRINGER: 'ROLE_STRINGER',
} as const;

// Stringer-specific: which lists this app shows in the bottom nav / dashboard
export const STRINGER_LISTS = [
  { key: 'draft', label: 'Drafts', status: STATUS.DRAFT, countKey: 'draft' },
  { key: 'waitlist', label: 'Submitted', status: STATUS.WAITING_IN_INPUT, countKey: 'waitList' },
  { key: 'input-to-stringer', label: 'Returned (Input)', status: STATUS.INPUT_TO_STRINGER, countKey: 'inputToStringer' },
  { key: 'output-to-stringer', label: 'Returned (Output)', status: STATUS.OUTPUT_TO_STRINGER, countKey: 'outputToStringer' },
  { key: 'rejected', label: 'Rejected', status: STATUS.REJECTED, countKey: 'rejected' },
  { key: 'published', label: 'Published', status: STATUS.PUBLISHED, countKey: 'published' },
] as const;