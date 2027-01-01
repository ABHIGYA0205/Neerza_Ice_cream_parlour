export const store = {
  name: 'Neerza Amul Ice Cream Parlour',
  // The website's own address. Change it here if you buy a domain.
  url: 'https://neerza-ice-cream-parlour.vercel.app',
  area: 'Mansarovar, Jaipur',
  address: 'Shop 69/396, Madhyam Marg, Mansarovar Sector 6, Jaipur 302020',
  hours: 'Daily, 9 AM – 10 PM',
  opensAt: 9,
  closesAt: 22,
  phone: '+91 82095 24367',
  phoneHref: 'tel:+918209524367',
  whatsappNumber: '918209524367',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Amul+Ice+Cream+Parlour,+69%2F396+Madhyam+Marg,+Mansarovar+Sector+6,+Jaipur+302020',
  // From Google Cloud. Not a secret. Keep it the same as in backend/src/config/env.js.
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '572873642996-5emj68fkjg1mm3ki2sr3912gtjnjjme5.apps.googleusercontent.com',
  reviews: 'https://share.google/wYsDSvwcdIta0wmmq',
};
