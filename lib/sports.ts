import { DEMO } from './demo';
import type { Listing } from './planner';

export type Sport = { id: string; label: string; words: string[]; hue: [string, string] };
export const SPORTS: Sport[] = [
  { id: 'hockey', label: 'Ice hockey', words: ['hockey', 'arena', 'ice rink', 'skating', 'ice complex', 'ice sports', 'sportsplex'], hue: ['#2B6CB0', '#63B3ED'] },
  { id: 'futsal', label: 'Futsal & soccer', words: ['futsal', 'soccer', 'football', 'turf', 'sports dome', 'dome', 'indoor field'], hue: ['#2F855A', '#9AE6B4'] },
  { id: 'cricket', label: 'Cricket', words: ['cricket'], hue: ['#C05621', '#F6AD55'] },
  { id: 'basketball', label: 'Basketball', words: ['basketball', 'hoops', 'courts'], hue: ['#DD6B20', '#FBD38D'] },
  { id: 'pickleball', label: 'Pickleball', words: ['pickleball', 'pickle', 'racquet', 'racket', 'badminton', 'tennis', 'squash'], hue: ['#6B46C1', '#D6BCFA'] },
  { id: 'bowling', label: 'Bowling', words: ['bowl', 'lanes'], hue: ['#C53030', '#FEB2B2'] },
  { id: 'outdoors', label: 'Outdoors', words: ['park', 'trail', 'conservation', 'lake', 'beach', 'waterfront', 'valley', 'ravine', 'greenhouse', 'golf', 'mini golf', 'skate', 'climb', 'ski', 'toboggan', 'rec centre', 'recreation'], hue: ['#276749', '#C6F6D5'] },
];
const has = (t: string, ws: string[]) => ws.some((w) => t.includes(w));

/** Which sports a real listing fits, judged from its name and price note. Empty means it is not a sports place. */
export function sportsOf(l: Pick<Listing, 'name' | 'price_note' | 'type' | 'kind'>): string[] {
  if (l.kind !== 'place' || l.type !== 'Activity') return [];
  const t = `${l.name} ${l.price_note ?? ''}`.toLowerCase();
  const notPlay = /cinema|\bmall\b|centre mall|plaza|college|museum|hall of fame|gallery|\bcentre\b(?!.*(ice|rink|arena|sport))/.test(t);
  if (/hall of fame|museum/.test(t)) return [];
  return SPORTS.filter((s) => !(s.id === 'outdoors' && notPlay) && has(t, s.words)).map((s) => s.id);
}

export type Fixture = { id: string; sport: string; name: string; venue: string; city: string; date: string; time: string; fee: number; level: string; format: string; blurb: string; sample: true };
const day = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const toSat = () => (6 - new Date().getDay() + 7) % 7;

/** Invented tournaments and drop-ins, so the section is not empty before real ones are posted. Dates follow today. */
export function sampleFixtures(): Fixture[] {
  if (!DEMO) return [];
  const f = (id: string, sport: string, name: string, venue: string, city: string, date: string, time: string, fee: number, level: string, format: string, blurb: string): Fixture =>
    ({ id: `sf-${id}`, sport, name, venue, city, date, time, fee, level, format, blurb, sample: true });
  return [
    f('hockey', 'hockey', 'Winter Shinny Cup', 'Northside Ice Centre', 'Brampton', day(toSat()), '7 PM', 40, 'Beginner to mid', 'Team of 8', 'One-day round robin. Bring your own helmet and stick.'),
    f('hockey2', 'hockey', 'Adult Drop-in Hockey', 'Lakeshore Arena', 'Mississauga', day(2), '9:30 PM', 18, 'All levels', 'Drop-in', 'Pay at the door. Goalies skate free.'),
    f('futsal', 'futsal', 'Midnight Futsal 5s', 'Dome 905', 'Brampton', day(toSat() + 1), '10 PM', 60, 'Open', 'Team of 5', 'Fast 5-a-side on indoor turf. Eight teams, knockout finish.'),
    f('futsal2', 'futsal', 'Friday Futsal Pickup', 'Eastgate Sports Dome', 'Toronto', day((5 - new Date().getDay() + 7) % 7), '8 PM', 12, 'All levels', 'Pickup', 'Show up solo, get put on a team.'),
    f('cricket', 'cricket', 'Indoor Box Cricket League', 'Pitch Perfect Indoor', 'Vaughan', day(toSat() + 1), '6 PM', 35, 'Social', 'Team of 6', 'Six-over matches under lights. Tape ball.'),
    f('cricket2', 'cricket', 'Spring Hardball Trials', 'Riverside Cricket Ground', 'Mississauga', day(14), '9 AM', 0, 'Competitive', 'Trials', 'Open trials for a local club side.'),
    f('basket', 'basketball', '3v3 Street Ball Showdown', 'Central Courts', 'Toronto', day(toSat()), '1 PM', 30, 'Open', 'Team of 3', 'Half-court bracket with a cash prize.'),
    f('pickle', 'pickleball', 'Beginner Pickleball Night', 'Paddle House', 'Brampton', day(3), '7 PM', 15, 'Beginner', 'Social', 'Paddles provided. Short lesson, then rotating games.'),
    f('pickle2', 'pickleball', 'Doubles Ladder Kickoff', 'Paddle House', 'Brampton', day(9), '6 PM', 25, 'Intermediate', 'Doubles', 'Six-week ladder with weekly standings.'),
    f('bowl', 'bowling', 'Glow Bowl League Night', 'Strike Zone Lanes', 'Mississauga', day(4), '8 PM', 20, 'Social', 'Team of 4', 'Cosmic bowling with shoe rental included.'),
    f('out', 'outdoors', 'Frozen Lake Walk and Skate', 'Waterfront Trail Loop', 'Toronto', day(toSat() + 1), '11 AM', 0, 'Easy', 'Open meetup', 'Group walk, then a skate if the ice allows.'),
  ].sort((a, b) => a.date.localeCompare(b.date));
}
