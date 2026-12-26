/** Foundation copy that is not tabular. Mission / Vision / Action text is preserved verbatim from the original site. */
export const CHAPTERS = [
  {
    id: 'mission',
    label: 'Mission',
    title: 'Education for people of every age',
    photo: 'https://i.imgur.com/R56hfXl.jpeg',
    alt: 'Children playing harmonium and tabla at a Baal-Sanskaar gathering',
    text: 'The Vasant Shobha Foundation was established with the mission to provide quality education to people of all ages. We believe in the power of education to transform lives and communities, creating opportunities for growth, independence, and progress for society. Through our diverse programs and initiatives, we strive to create a world where knowledge is accessible to all, enabling individuals to reach their full potential and contribute meaningfully to society.',
  },
  {
    id: 'vision',
    label: 'Vision',
    title: 'Teachers who come from the community',
    photo: 'https://i.imgur.com/dHCDgPv.jpeg',
    alt: 'A community gathering seated together outdoors at a temple courtyard in Mul',
    text: 'Our dedicated team of educators and volunteers, many of whom hail from similar backgrounds as those we serve, bring a unique perspective and deep understanding of the challenges faced by our community members. They serve as mentors and role models, inspiring students to reach their full potential despite any obstacles they may encounter. This shared connection creates a supportive environment where individuals feel valued and confident as they pursue their educational goals.',
  },
  {
    id: 'action',
    label: 'Action',
    title: 'Working alongside local partners',
    photo: 'https://i.imgur.com/eHG5ICP.jpeg',
    alt: 'Students and teachers at the career and study guidance panel at Nav Bharat Vidyalay, Mul',
    text: 'We partner with local schools, community centers, and other organizations to offer a variety of educational opportunities. Together, we develop innovative initiatives tailored to the specific needs of each group, building a culture of lifelong learning. Additionally, these partnerships enable us to share resources and expertise, maximizing the impact of our educational efforts and creating lasting change in the communities we serve.',
  },
];

/** Photos for the Classes page strip (the original slideshow, preserved) + the previously unused local class photos. */
export const CLASS_PHOTOS = [
  { src: 'https://i.imgur.com/SI2M4yN.jpeg', alt: 'Community planting drive in Chandrapur' },
  { src: 'https://i.imgur.com/5rHjVWK.jpeg', alt: 'Mahila Day celebration' },
  { src: 'https://i.imgur.com/njc0pg1.jpeg', alt: 'Morning yoga session' },
  { src: 'https://i.imgur.com/iZOowWK.jpeg', alt: 'Baal-Sanskaar cultural presentation' },
  { src: 'kidpic1', alt: 'Children meditating together at a class in Mul' },
  { src: 'kidpic2', alt: 'Children with hands in prayer during a meditation class' },
  { src: 'https://i.imgur.com/4QVHDpm.jpeg', alt: 'Volunteers planting trees together' },
  { src: 'kidpic3', alt: 'Young learners seated together in a class' },
  { src: 'https://i.imgur.com/9VMmXuT.jpeg', alt: 'Community yoga practice' },
  { src: 'kidpic4', alt: 'Children playing a balloon game during a class' },
];

/** Existing Jotform registration infrastructure — kept as the single mechanism for sign-ups and messages. */
export const FORMS = {
  classSignup: 'https://form.jotform.com/241497010596156',
  eventSignup: 'https://form.jotform.com/242300202386140',
  contact: 'https://form.jotform.com/241497124570154',
};

export function formUrl(base, params = {}) {
  // encodeURIComponent (spaces as %20): the form does not decode "+" in pre-filled values.
  const q = Object.entries(params).filter(([, v]) => v).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  return q ? `${base}?${q}` : base;
}
