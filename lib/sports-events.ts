import type { Area } from './planner';

export type SportEvent = {
  id: string; sports: string[]; name: string; venue: string; city: Area; start: string; end?: string; time?: string;
  kind: 'Tournament' | 'League' | 'Drop-in' | 'Watch' | 'Free'; who: string; fee?: string; note: string; url: string; source: string;
};
/** Date these were last checked against the organiser or listing pages below. */
export const SPORTS_CHECKED = '2026-12-21';

// Real events, collected from public organiser and listing pages. Wording is our own. Always confirm on the linked page before you go.
export const SPORT_EVENTS: SportEvent[] = [
  { id: 'brampton-free-skate', sports: ['skating'], name: 'Free holiday indoor skating', venue: 'Seven Brampton recreation centres', city: 'Brampton', start: '2026-12-19', end: '2027-01-03', kind: 'Free', who: 'Everyone', fee: 'Free',
    note: 'The City opens public ice at seven rec centres over the holidays. Outdoor rinks at Gage Park and Chinguacousy Park are also listed.', url: 'https://eawaz.com/lifestyle/guide-making-most-winter-fun-brampton/', source: 'Brampton winter guide' },
  { id: 'cavalcade', sports: ['skating'], name: 'Cavalcade of Lights skating', venue: 'Nathan Phillips Square', city: 'Toronto', start: '2026-12-21', end: '2027-01-07', time: 'Nightly', kind: 'Free', who: 'Everyone', fee: 'Free',
    note: 'Skate in front of City Hall under the holiday lights.', url: 'https://www.familyfuncanada.com/toronto/skating-events/', source: 'Family Fun Canada' },
  { id: 'steelheads', sports: ['hockey'], name: 'Brampton Steelheads home games (OHL)', venue: 'CAA Centre', city: 'Brampton', start: '2027-01-02', end: '2027-01-29', kind: 'Watch', who: 'Spectators',
    note: 'Home dates in this window: Jan 2 (4 PM, Sudbury), Jan 8 (7 PM, Barrie), Jan 10 (2 PM, Ottawa), Jan 15 (7 PM, Soo), Jan 17 (2 PM, Niagara), Jan 29 (7 PM, Barrie).', url: 'https://www.ticketmaster.ca/mississauga-steelheads-tickets/artist/1753776', source: 'Ticketmaster and OurSports Central' },
  { id: 'union-roller', sports: ['skating'], name: 'Union Winter Roller Express', venue: 'Union Station', city: 'Toronto', start: '2027-01-01', end: '2027-01-31', kind: 'Free', who: 'Everyone', fee: 'Free',
    note: 'Free roller skating with skates and pads provided. Reservations are recommended.', url: 'https://torontodo.com/january-in-toronto', source: 'Toronto Do' },
  { id: 'skate-lake', sports: ['skating'], name: 'Skate by the Lake and DJ skate nights', venue: 'Harbourfront Centre', city: 'Toronto', start: '2027-01-01', end: '2027-01-31', kind: 'Free', who: 'Everyone', fee: 'Free skating, rentals extra',
    note: 'DJ skate nights are listed for Jan 2, 9, 16, 23 and 30.', url: 'https://torontodo.com/january-in-toronto', source: 'Toronto Do' },
  { id: 'stickpuck', sports: ['hockey'], name: 'Drop-in Stick and Puck, 18+', venue: 'Meadowvale 4 Rinks, Iceland Arena, Mississauga Valley', city: 'Mississauga', start: '2027-01-04', end: '2027-03-31', kind: 'Drop-in', who: 'Adults 18+',
    note: 'Weekly sessions run Jan to March, mostly weekday afternoons plus Saturday at 7 PM at Meadowvale. Register for each session through the city.', url: 'https://anc.ca.apm.activecommunities.com/activemississauga/activity/search?onlineSiteId=0&activity_select_param=2&activity_keyword=Hockey+Stick+&viewMode=list', source: 'ActiveMississauga' },
  { id: 'bsl', sports: ['basketball', 'pickleball', 'cricket'], name: 'Brampton Sports League, winter session', venue: 'Brampton recreation centres', city: 'Brampton', start: '2027-01-04', end: '2027-03-28', kind: 'League', who: 'Adults',
    note: 'The City league covers badminton, basketball, flag football, pickleball, volleyball, touch rugby and cricket. Registration opened Dec 7 and fills fast.', url: 'https://bramptoniq.ca/recreation/', source: 'Brampton IQ guide to city programs' },
  { id: 'prc-lessons', sports: ['pickleball'], name: 'Learn to Play pickleball lessons', venue: 'Premier Racquet Club', city: 'Mississauga', start: '2027-01-06', end: '2027-01-27', time: 'Wednesdays', kind: 'Drop-in', who: 'Beginners',
    note: 'Four Wednesday sessions on indoor courts. A Friday skills and drills series runs Jan 8 to 29.', url: 'https://www.premierracquetclubs.com/pickleball-mississauga', source: 'Premier Racquet Club' },
  { id: 'mghl-aa', sports: ['hockey'], name: 'MGHL Winter AA Showcase (girls, U11 to U18)', venue: 'Iceland Arena and CAA Centre', city: 'Mississauga', start: '2027-01-07', end: '2027-01-10', kind: 'Tournament', who: 'Teams, spectators welcome',
    note: 'Sanctioned girls AA tournament split between Mississauga and Brampton rinks.', url: 'https://mghl.ca/Pages/1328/Winter_Classic_and_AA_Showcase/', source: 'Mississauga Girls Hockey League' },
  { id: 'backyard-pro', sports: ['pickleball'], name: 'Backyard Club PRO Moneyball Series', venue: 'The Backyard Club', city: 'Vaughan', start: '2027-01-09', end: '2027-01-10', kind: 'Tournament', who: 'Players and spectators', fee: '$8,000+ prize money',
    note: 'Pro-level pickleball weekend. Entry is through the tournament page.', url: 'https://easypb.net/ontario', source: 'EasyPB Ontario calendar' },
  { id: 'skating-nats', sports: ['skating'], name: 'Canadian National Skating Championships', venue: 'Paramount Fine Foods Centre', city: 'Mississauga', start: '2027-01-12', end: '2027-01-17', kind: 'Watch', who: 'Spectators',
    note: 'The national figure skating championships come to Mississauga for the week.', url: 'https://skateontario.org/events/category/competitions/list/', source: 'Skate Ontario' },
  { id: 'futsal-cup-1', sports: ['futsal'], name: 'Ontario Futsal Cup, preliminary round (U14, U15)', venue: 'Sheridan College', city: 'Brampton', start: '2027-01-16', kind: 'Tournament', who: 'Youth teams, spectators welcome',
    note: 'Round-robin groups for under-14 and under-15 boys and girls. Another round runs here on Jan 23 and Feb 13 (U14 only).', url: 'https://www.ontariosoccer.net/ontario-futsal-cup', source: 'Ontario Soccer' },
  { id: 'futsal-cup-2', sports: ['futsal'], name: 'Ontario Futsal Cup, second Brampton round', venue: 'Sheridan College', city: 'Brampton', start: '2027-01-23', kind: 'Tournament', who: 'Youth teams, spectators welcome',
    note: 'Division assignments are set after the entry deadline, so check which age groups play this day.', url: 'https://www.ontariosoccer.net/ontario-futsal-cup', source: 'Ontario Soccer' },
  { id: 'aj-futsal', sports: ['futsal'], name: 'Winter co-ed futsal league (5-on-5)', venue: 'Brampton and Mississauga gyms', city: 'Brampton', start: '2027-01-04', kind: 'League', who: 'Adults, teams or solo',
    note: 'Monday night games at 7, 8 and 9 PM starts. The listed registration deadline is Jan 13.', url: 'https://www.averagejoesports.ca/sports-soccer-leagues-mississauga', source: 'Average Joe\'s Sports' },
  { id: 'vince-spag', sports: ['hockey'], name: 'Vince Spagnuolo Tournament of Champions', venue: 'Mississauga rinks', city: 'Mississauga', start: '2027-01-22', end: '2027-01-24', kind: 'Tournament', who: 'House league teams',
    note: 'Annual house league tournament run by the Heartland Dragons.', url: 'https://heartlanddragons.com/vince-spagnuolo-tournament-of-champions/', source: 'Heartland Dragons Hockey Association' },
  { id: 'pwa-premier', sports: ['pickleball'], name: 'PWA Season Premier 2027', venue: 'Pickleplex Social Club, Downsview', city: 'Toronto', start: '2027-01-21', end: '2027-01-24', kind: 'Tournament', who: 'Players and spectators',
    note: 'Professional pickleball tour stop in North York.', url: 'https://easypb.net/ontario', source: 'EasyPB Ontario calendar' },
  { id: 'apa-united', sports: ['pickleball'], name: 'APA United Open', venue: 'Picklers Hub', city: 'Mississauga', start: '2027-01-27', end: '2027-01-31', kind: 'Tournament', who: 'Players and spectators',
    note: 'Skill-level and age divisions over five days.', url: 'https://easypb.net/ontario', source: 'EasyPB Ontario calendar' },
  { id: 'aj-basket', sports: ['basketball'], name: 'Winter 4-on-4 basketball league', venue: 'Brampton gyms', city: 'Brampton', start: '2027-01-26', end: '2027-04-06', time: 'Tuesday nights', kind: 'League', who: 'Adults, teams or solo', fee: '$159 solo, $969 per team',
    note: 'Wednesday and Thursday divisions also start the same week.', url: 'https://www.averagejoesports.ca/sports-basketball-leagues-brampton-', source: 'Average Joe\'s Sports' },
  { id: 'layup', sports: ['basketball'], name: 'Lay-Up Cup 3x3', venue: 'Toronto (venue on the event page)', city: 'Toronto', start: '2027-01-30', kind: 'Tournament', who: 'Adults 18+', fee: '$2,000 team fundraising commitment',
    note: 'All-day charity 3x3 with round robin, playoffs and a final. Half of the registration fee is tax-receipt eligible.', url: 'https://www.layup.ca/layupcup', source: 'Lay-Up Cup' },
  { id: 'backyard-super', sports: ['pickleball'], name: 'Backyard Club Super Series', venue: 'The Backyard Club', city: 'Vaughan', start: '2027-02-06', end: '2027-02-07', kind: 'Tournament', who: 'Players and spectators',
    note: 'Two days of divisions run with the Ontario Pickleball Association.', url: 'https://easypb.net/ontario', source: 'EasyPB Ontario calendar' },
  { id: 'lug', sports: ['hockey'], name: 'Sunday adult hockey, free agents welcome', venue: 'Westwood Arena', city: 'Brampton', start: '2026-12-21', end: '2027-04-30', time: 'Sundays', kind: 'League', who: 'Adults, solo or team',
    note: 'Men\'s adult league playing September to April. Sign up solo and the league places you on a team.', url: 'https://www.lugsports.com/adult-hockey-league-lug-oa', source: 'LUG Sports' },
  { id: 'bslc', sports: ['cricket'], name: 'Brampton Super League Cricket, 2027 season', venue: 'Brampton', city: 'Brampton', start: '2026-12-21', end: '2027-04-30', kind: 'League', who: 'Competitive teams',
    note: 'Expressions of interest are open for teams joining the 2027 T20 season.', url: 'https://bslcricket.ca/', source: 'BSLC' },
  { id: 'classic-bowl', sports: ['bowling'], name: 'Fall and winter bowling leagues', venue: 'Classic Bowl', city: 'Mississauga', start: '2026-12-21', end: '2027-03-31', kind: 'League', who: 'All levels',
    note: 'The centre lists 2026 to 2027 league sign-ups. Contact them for night and level.', url: 'https://www.classicbowl.com/', source: 'Classic Bowl' },
  { id: 'canadettes', sports: ['hockey'], name: 'Brampton Canadettes Easter Tournament', venue: 'Brampton rinks', city: 'Brampton', start: '2027-03-25', end: '2027-03-28', kind: 'Tournament', who: 'Girls and women teams, spectators welcome',
    note: 'The 58th edition of a long-running female hockey tournament with hundreds of games over the weekend.', url: 'https://www.owha.on.ca/content/competitive-listing', source: 'OWHA sanction listing' },
];
