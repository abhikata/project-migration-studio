import {it,expect} from 'vitest';
import {doneToday,localDay} from './studyDay';
it('completion stays true on the day saved',()=>expect(doneToday([{date:'2026-11-06'}],new Date(2026,10,6,23,50))).toBe(true));
it('a new day requires another check-in',()=>expect(doneToday([{date:'2026-11-06'}],new Date(2026,10,7,0,1))).toBe(false));
it('uses the participant calendar day',()=>expect(localDay(new Date(2026,10,6))).toBe('2026-11-06'));