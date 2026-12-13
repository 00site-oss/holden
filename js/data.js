/* One place for prices, services and business info.
   The booking popup (js/site.js) and the chat assistant (js/ai-agent.js) both read this file. */
window.HOLDEN = {
  phone: '971-677-0201', tel: 'tel:+19716770201', sms: 'sms:+19716770201',
  email: 'support@callholden.com', license: 'Oregon CCB License #253995',
  hours: ['Mon – Fri 7AM – 7PM', 'Sat 8AM – 4PM', 'Sun by appointment'],

  /* Holden CRM: every booking goes here first. Email (below) is the backup if the CRM can't be reached.
     Leave url empty to turn the CRM off and use email only. */
  crm: { url: 'https://holden-crm.vercel.app/api/bookings' },

  /* Paste your EmailJS keys here (one place for every page) */
  emailjs: { publicKey: '', serviceId: '', templateId: '' },

  /* price: number = shown price, null = quoted after a visit
     crm: which CRM service the item belongs to;  offer: offer code recorded in the CRM */
  categories: [
    { key: 'ac', name: 'Air Conditioner', image: 'images/ac.svg', page: 'ac-repair.html', services: [
      { name: 'Air Conditioning System Diagnostic', crm: 'ac-repair', price: 89, desc: 'Professional system evaluation to find the root cause of your cooling issue.' },
      { name: 'Air Conditioner Tune-Up & Safety Inspection', crm: 'tune-up-maintenance', price: 89, desc: 'Maintenance and safety inspection for your AC system.' },
      { name: 'Air Conditioner & Furnace Tune-Up', crm: 'tune-up-maintenance', price: 179, desc: 'Combined AC and furnace tune-up.' },
      { name: 'New AC Installation – Estimate', crm: 'cooling-install', offer: 'FREEEST', price: 0, desc: 'Free on-site estimate, no obligation. Up to $500 repair credit with a new system install.' } ] },
    { key: 'furnace', name: 'Heater - Furnace', image: 'images/furnace.svg', page: 'furnace-repair.html', services: [
      { name: 'Furnace Diagnostic', crm: 'furnace-repair', price: 89, desc: 'Full diagnostic to find the cause of heating problems.' },
      { name: 'Furnace Tune-Up & Safety Inspection', crm: 'tune-up-maintenance', price: 89, desc: 'Complete furnace maintenance and safety check.' },
      { name: 'Furnace & AC Tune-Up Combo', crm: 'tune-up-maintenance', price: 179, desc: 'Both systems tuned up in one visit.' },
      { name: 'New Furnace Installation – Estimate', crm: 'heating-install', offer: 'FREEEST', price: 0, desc: 'Free on-site estimate, no obligation. Up to $500 repair credit with a new system install.' } ] },
    { key: 'heatpump', name: 'Heat Pump', image: 'images/heatpump.svg', page: 'heat-pump-repair.html', services: [
      { name: 'Heat Pump Diagnostic', crm: 'heat-pump-repair', price: 89, desc: 'Expert evaluation of your heat pump system.' },
      { name: 'Heat Pump Tune-Up', crm: 'tune-up-maintenance', price: 89, desc: 'Seasonal maintenance for heat pump performance.' },
      { name: 'A/C & Heat Pump Tune-Up', crm: 'tune-up-maintenance', price: 179, desc: 'Dual-system tune-up.' },
      { name: 'New Heat Pump Installation – Estimate', crm: 'heating-install', offer: 'FREEEST', price: 0, desc: 'Free on-site estimate, no obligation. Up to $500 repair credit with a new system install.' } ] },
    { key: 'minisplit', name: 'Mini Split', image: 'images/minisplit.svg', page: 'mini-splits.html', services: [
      { name: 'Mini Split Diagnostic', crm: 'mini-splits', price: 89, desc: 'Expert evaluation of your ductless system.' },
      { name: 'Mini Split Tune-Up', crm: 'mini-splits', price: 89, desc: 'Cleaning and seasonal maintenance for ductless units.' },
      { name: 'New Mini Split Installation – Estimate', crm: 'mini-splits', offer: 'FREEEST', price: 0, desc: 'Free on-site estimate, no obligation. Up to $500 repair credit with a new system install.' } ] },
    { key: 'commercial', name: 'Commercial HVAC', image: 'images/commercial.svg', page: 'heating-cooling.html', services: [
      { name: 'Commercial System Diagnostic', crm: 'commercial-hvac', price: 149, desc: 'Diagnostic for light commercial HVAC equipment.' },
      { name: 'Commercial Maintenance Visit', crm: 'commercial-hvac', price: 179, desc: 'Scheduled maintenance for commercial systems.' } ] },
    { key: 'air', name: 'Indoor Air Quality', image: 'images/air.svg', page: 'heating-cooling.html#air-quality', services: [
      { name: 'Air Filtration', crm: 'air-quality', price: null, desc: 'Whole-home air filtration.' },
      { name: 'Air Purification', crm: 'air-quality', price: null, desc: 'Whole-home air purification.' },
      { name: 'Humidity Control', crm: 'air-quality', price: null, desc: 'Humidity control solutions for healthier indoor air.' } ] },
    { key: 'plan', name: 'Offers & Service Plans', image: 'images/plan.svg', page: 'offers.html', services: [
      { name: 'Limited-Time Maintenance Special', crm: 'tune-up-maintenance', offer: 'TUNEUP89', price: 89, was: 179, desc: 'A/C, furnace & heat pump professional maintenance.' },
      { name: 'One-Year Service Plan', crm: 'tune-up-maintenance', price: 165, desc: '2 visits per year.' },
      { name: 'On-Site Estimate', crm: 'estimate', offer: 'FREEEST', price: 0, desc: 'No obligation.' } ] }
  ],

  areas: {
    'Portland Metro': ['Portland','Beaverton','Hillsboro','Tigard','Lake Oswego','Tualatin','West Linn','Oregon City','Milwaukie','Happy Valley','Clackamas','Forest Grove','Cornelius','Sherwood','Wilsonville','Newberg','Troutdale','Gladstone','Canby'],
    'Mid-Willamette Valley': ['Salem','Silverton','Woodburn','Stayton','Mt. Angel','Molalla']
  },
  guarantees: ['Up-Front Pricing','Trusted Employees','Professional Team','Property Protection','Cleaner Than We Found It','One-Year Guarantee'],
  priceText: function (s) { return s.price === null ? 'Call for quote' : s.price === 0 ? 'Free' : '$' + s.price; }
};
