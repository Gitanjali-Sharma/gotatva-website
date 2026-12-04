// Team members, open positions, partner logos and partner photos, from the content files the admin dashboard edits
// (see the company() plugin in vite.config.js). Only entries marked "show" are here.
import { TEAM, JOBS, PARTNERS, PARTNER_PHOTOS } from 'virtual:company'

export { TEAM, JOBS, PARTNERS, PARTNER_PHOTOS }
export const LEADERSHIP = TEAM.filter((p) => p.group === 'leadership')
export const STAFF = TEAM.filter((p) => p.group === 'team')
export const PERSON_BY_SLUG = Object.fromEntries(TEAM.map((p) => [p.slug, p]))
/** The team page joins the menus once someone is shown on it. */
export const HAS_TEAM = TEAM.length > 0
