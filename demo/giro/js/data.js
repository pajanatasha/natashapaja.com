// Everything about the five days. Order of `stops` is the order of the day.
export const DAYS = [
  { n: 1, name: 'Gladiator', tail: 'Power and strength', bg: 'day1-bg', place: 'day1-place', tone: '#EE763A', look: 'solid', date: '2023-05-12',
    head: 'Dinner in the very heart of Ancient Rome, inside the Colosseum.', route: 'Rome',
    line: 'You will feel the shiver of the Città Eterna, made of beauty and fights.',
    stops: [{ at: 'rome', time: '19:30', what: 'Dinner inside the Colosseum', city: 'Rome' }] },
  { n: 2, name: 'Explorer', bg: 'day2-bg', place: 'day2-place', tone: '#E1D084', look: 'solid', date: '2023-05-13',
    head: 'Itinerary from Rome to Punta Ala (GR)', route: 'Rome to Punta Ala',
    line: 'You will feel the desire of exploration and the magnificence of the sea.',
    stops: [
      { at: 'rome', time: '08:30', what: 'Breakfast in Rome', city: 'Rome' },
      { at: 'capra', time: '11:00', what: 'Coffee break in Palazzo Farnese, Caprarola', city: 'Caprarola' },
      { at: 'bagno', time: '13:00', what: 'Lunch in Civita di Bagnoregio', city: 'Civita di Bagnoregio' },
      { at: 'puntaala', time: '20:00', what: 'Dinner in Marina di Punta Ala', city: 'Punta Ala' }] },
  { n: 3, name: 'Renaissance Dreamer', bg: 'day3-bg', place: 'day3-place', tone: '#FFFFFF', look: 'line', date: '2023-05-14',
    head: 'Itinerary from Punta Ala (GR) to Florence', route: 'Punta Ala to Florence',
    line: 'You will taste the flavour of knowledge able to change the culture.',
    stops: [
      { at: 'puntaala', time: '08:30', what: 'Breakfast in Punta Ala', city: 'Punta Ala' },
      { at: 'velona', time: '11:00', what: 'Coffee break in Castello di Velona', city: 'Castello di Velona' },
      { at: 'siena', time: '13:30', what: 'Lunch in Siena with guarded parking in Piazza del Campo', city: 'Siena' },
      { at: 'florence', time: '20:00', what: 'Dinner in Florence with guarded parking in Piazzale Michelangelo', city: 'Florence' }] },
  { n: 4, name: 'Motor Valley Hero', bg: 'day4-bg', place: 'day4-place', tone: '#E1D084', look: 'solid', date: '2023-05-15',
    head: 'Itinerary from Florence to Bologna crossing the challenging Passo della Futa', route: 'Florence to Bologna',
    line: 'You will touch the fire of a roaring Italian dream.',
    stops: [
      { at: 'florence', time: '08:30', what: 'Breakfast in Florence', city: 'Florence' },
      { at: 'bolognese', time: '11:30', what: 'Arrival in Sala Bolognese (BO)', city: 'Sala Bolognese' },
      { at: 'bologna', time: '13:30', what: 'Lunch in Bologna with guarded parking in Piazza Maggiore', city: 'Bologna' },
      { at: 'gala', time: '20:30', what: 'Gala dinner', city: 'Gala dinner' }] },
  { n: 5, name: 'Magister Elegantiarum', bg: 'hero-red', place: 'day5-place', tone: '#FFFFFF', look: 'line', date: '2023-05-16',
    head: 'Elegance contest in Piazza Maggiore (Bologna)', route: 'Bologna',
    line: 'You will show yourself, as you are: a Lamborghini lover.',
    stops: [
      { at: 'gala', time: '09:30', what: 'Drive to the city centre', city: 'Gala dinner' },
      { at: 'bologna', time: '11:00', what: 'Elegance contest in Piazza Maggiore', city: 'Bologna' },
      { at: 'bologna', time: '13:30', what: 'Lunch in Palazzo Re Enzo', city: 'Bologna' }] },
]

export const PHOTOS = [
  { d: 1, f: 'day1-shot', t: 'Fontana di Trevi, Rome', pos: '50% 60%' }, { d: 1, f: 'day1-place', t: 'Three on the grid', wide: 1 },
  { d: 2, f: 'day2-shot', t: 'Ready to leave', wide: 1 }, { d: 2, f: 'day2-place', t: 'First light over the water' },
  { d: 3, f: 'day3-bg', t: 'Ponte Vecchio at dusk', wide: 1 }, { d: 3, f: 'day3-place', t: 'Waiting for the start', tall: 1 },
  { d: 3, f: 'home-bg', t: 'Above the Duomo', tall: 1 },
  { d: 4, f: 'day4-bg', t: 'Open road', wide: 1 }, { d: 4, f: 'day4-place', t: 'Golden hour by the water' }, { d: 4, f: 'home-place', t: 'Chasing the sun', wide: 1 },
  { d: 4, f: 'hero-night', t: 'Full throttle', wide: 1 }, { d: 5, f: 'hero-red', t: 'Red on green', wide: 1 }, { d: 5, f: 'day5-place', t: 'Bologna from above' },
  { d: 5, f: 'dest-bg', t: 'After the rain', tall: 1 }, { d: 5, f: 'thanks', t: 'Last lights', tall: 1 },
]

export const MODELS = ['Aventador', 'Aventador SVJ', 'Aventador Ultimae', 'Countach', 'Diablo', 'Gallardo', 'Huracán', 'Huracán Performante', 'Miura', 'Murciélago', 'Urus']
export const DEALERS = ['Milano', 'Roma', 'Bologna', 'Torino', 'München', 'Paris', 'London', 'Zürich']
export const COUNTRIES = ['Albania', 'Austria', 'Belgium', 'France', 'Germany', 'Italy', 'Netherlands', 'Spain', 'Switzerland', 'United Kingdom', 'United States']
export const ROOMS = ['Double room / King size bed', 'Single room / King size bed', 'Twin room (2 separate beds)']
export const PACKS = ['2 people in a double room', '2 people in 2 separate rooms, single occupancy', '1 person in a double room, single occupancy']
export const FOOD = ['Vegetarian', 'Kosher', 'Gluten free', 'Other']

export const LORENZO = {
  user: 'lorenzo.manco', pass: 'Giro2023', temp: false,
  title: 'Mr', first: 'Lorenzo', last: 'Manco', gender: 'Male', phone: '+39 000 000 0000', email: 'lorenzo.manco@example.com', city: 'Milano', country: 'Italy',
  alone: 'No', c_title: 'Ms', c_first: 'Maria', c_last: 'Manco', c_gender: 'Female', c_phone: '+39 000 000 0001', c_email: 'maria.manco@example.com',
  model: 'Aventador Ultimae', vin: 'ZHWSAMPLE00000060', plate: 'GI 060 RO', dealer: 'Milano', inspected: false,
  room: ROOMS[0], food: ['Kosher'], c_food: ['Vegetarian'], pack: PACKS[0],
  status: 'selected', notes: [
    { id: 'n3', t: 'You have been selected', b: 'Your Lamborghini is one of the 150. The next step is the payment of the deposit.', go: '/profile/payment', day: '2 May', read: false },
    { id: 'n2', t: 'Car inspection', b: 'Book the inspection at an authorised Lamborghini service point before the start.', go: '/profile/vehicle', day: '28 April', read: false },
    { id: 'n1', t: 'Application received', b: 'Thank you. You will be notified if you are selected.', go: '/profile/profile', day: '20 April', read: true }],
}
