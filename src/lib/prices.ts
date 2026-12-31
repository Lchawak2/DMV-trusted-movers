// Our price list, shown on the public Prices page (/pricing).
// The instant price after the quote form is worked out in the database (private.instant_price); change both together.
// Only 2-mover crews for now.

// Home moves: one flat price per size for 2 movers, truck and gas, up to a set number of hours.
// Past those hours, extra time is MOVE_RATE an hour. Studios book as 1 bedroom.
export const HOME_MOVES: { size: string; label?: string; price: number; hours: number }[] = [
  // The starting price is also in index.html (search and link-preview text)
  { size: '1 bedroom', label: 'Studio or 1 bedroom', price: 645, hours: 3 },
  { size: '2 bedrooms', price: 760, hours: 4 },
  { size: '3 bedrooms', price: 875, hours: 5 },
]
export const MOVE_FROM = HOME_MOVES[0].price
// Small office (1 to 10 people); bigger offices come to the admin to price
export const SMALL_OFFICE = { size: 'Small office', price: 999, hours: 5 }
export const MOVE_RATE = 50
// Running over by this much or less is free; past it, every minute over is billed (private.add_extra_time)
export const FREE_MINUTES = 15
// Saturday and Sunday home and office moves cost this much more
export const WEEKEND_FEE = 100
// Share of the price paid up front to book (instant quotes use the same in public.instant_quote)
export const DEPOSIT_SHARE = 0.25
export const depositFor = (price: number) => Math.round(price * DEPOSIT_SHARE * 100) / 100


// Junk removal is hidden from customers for now (len, 2026-12-31: "do not add it"). Set to true to
// bring back the /junk-removal page, menu and footer links, home section, Junk tab and booking choice.
export const JUNK_ON = false

// Junk removal (len chose these 2026-12-31). Priced by how much of the trailer the junk fills;
// 2 people, loading, hauling and dump fees included. The instant price (private.instant_price) uses
// the same numbers and the same names (saved as the request's home_size); change both together.
export const JUNK_LOADS: { size: string; label: string; price: number; about: string; hours: number }[] = [
  { size: 'Minimum pickup', label: 'Minimum pickup', price: 169, about: '1 or 2 bulky items, like a couch or a mattress', hours: 1 },
  { size: '1/4 load', label: 'Quarter load', price: 299, about: 'About 1.5 pickup truck beds', hours: 1.5 },
  { size: '1/2 load', label: 'Half load', price: 449, about: 'About 3 pickup truck beds', hours: 2 },
  { size: '3/4 load', label: 'Three-quarter load', price: 599, about: 'About 4.5 pickup truck beds', hours: 2.5 },
  { size: 'Full load', label: 'Full load', price: 749, about: 'About 6 pickup truck beds (15 cubic yards)', hours: 3 },
]
export const JUNK_FROM = JUNK_LOADS[0].price
// Things that cost more to get rid of; each one picked is saved once in the request's special_items
export const JUNK_ADDONS: { name: string; price: number }[] = [
  { name: 'Mattress or box spring', price: 30 },
  { name: 'Fridge, freezer or AC', price: 50 },
  { name: 'TV or monitor', price: 25 },
]
export const JUNK_WEEKEND_FEE = 50
