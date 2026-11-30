import PeopleCSV from '../csv/OurTeam.csv';
import { loadCsv, slugify } from './csv';

/** Verbatim excerpts lifted from each biography (verified by a unit test). */
export const PULL_QUOTES = {
  'Megha Jangada': 'Motivated by her family’s example, Megha established the Vasant Shobha Foundation with the goal of impacting communities positively.',
  'Mangala Satish Sunkarwar': "Mangala's journey from an accomplished student-athlete to a respected educator and community leader reflects her lifelong mission of giving back to society and nurturing future generations.",
  'Smita Shinde': 'She actively contributes to the Bal Sanskar Varga, where she teaches traditional values and shlokas, supporting cultural awareness and spiritual growth among young learners.',
  'Rajesh Sawarkar': 'His ongoing dedication to education and community development continues to inspire and impact the lives of many in his community and beyond.',
};

/** Short credential badges for the phone team cards. Each `source` must appear verbatim in the person's biography (checked by a test). */
export const BADGES = {
  'Megha Jangada': { text: 'Teaching since 1995', source: 'Her teaching career started in 1995' },
  'Mangala Satish Sunkarwar': { text: '33 years teaching', source: 'dedicated 33 years to teaching' },
  'Smita Shinde': { text: '15+ years teaching', source: 'over 15 years of teaching experience' },
  'Rajesh Sawarkar': { text: 'Head Master', source: 'Head Master of Deonil Vidyalaya' },
  'Shobha Chaware': { text: '37 years teaching', source: 'dedicated 37 years to teaching in Mul' },
  'Rashmi Adkine': { text: 'Head of Bal Sanskar Varga', source: 'Head of the Bal Sanskar Varga in Mul' },
};

const LEADERSHIP = /president|treasurer|secretary/i;

export async function loadTeam() {
  const rows = await loadCsv(PeopleCSV);
  return rows.filter((r) => r.Name).map((r) => ({
    id: slugify(r.Name),
    name: r.Name,
    town: r.Town,
    position: r.Position,
    bio: r.Description || '',
    paragraphs: (r.Description || '').split(/\n+/).filter(Boolean),
    photo: r.Photo,
    leadership: LEADERSHIP.test(r.Position),
    quote: PULL_QUOTES[r.Name] || null,
    badge: BADGES[r.Name]?.text || null,
  }));
}
