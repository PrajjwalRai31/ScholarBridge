const NSP = 'https://scholarships.gov.in';
const B4S = 'https://www.buddy4study.com';
const NE_STATES = ['Arunachal Pradesh', 'Assam', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Sikkim', 'Tripura'];

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu', 'Delhi (NCT)',
  'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
];

const LEVELS = {
  class10: 'Class 10',
  class12: 'Class 11–12',
  undergraduate: 'Undergraduate',
  postgraduate: 'Postgraduate',
  phd: 'PhD / Research'
};

const FIELDS = {
  stem: 'Engineering, Technology & Science',
  health: 'Medical & Health',
  business: 'Commerce & Management',
  arts: 'Arts, Humanities & Law',
  agri: 'Agriculture'
};

const TYPES = {
  central: 'Central Govt.',
  state: 'State Govt.',
  private: 'Private / Foundation'
};

const INCOME = {
  'lt1':    { label: 'Below ₹1 lakh', low: 0, high: 1 },
  '1-2.5':  { label: '₹1 – 2.5 lakh', low: 1, high: 2.5 },
  '2.5-5':  { label: '₹2.5 – 5 lakh', low: 2.5, high: 5 },
  '5-8':    { label: '₹5 – 8 lakh', low: 5, high: 8 },
  'gt8':    { label: 'Above ₹8 lakh', low: 8, high: Infinity }
};

const CATEGORIES = { general: 'General', obc: 'OBC', sc: 'SC', st: 'ST', ews: 'EWS', na: 'Prefer not to say' };

const ALL_LEVELS = ['class10', 'class12', 'undergraduate', 'postgraduate', 'phd'];
const POSTMATRIC = ['class12', 'undergraduate', 'postgraduate', 'phd'];

/*
  Fields per scholarship:
   type    central | state | private
   states  (optional) – only for students from these states / UTs
   levels  education levels it applies to
   fields  'any' or array of FIELDS keys
   cats    null (all) or array of categories allowed
   gender  null or 'female' / 'male'
   inc     family income cap in lakh (null = no cap)
   req     required profile flags: minority, pwd, singlegirl
*/
const SCHOLARSHIPS = [
  /* ================= CENTRAL ================= */
  { id: 'csss', type: 'central', name: 'Central Sector Scholarship (CSSS)', org: 'Dept. of Higher Education, Ministry of Education',
    levels: ['undergraduate', 'postgraduate'], fields: 'any', cats: null, gender: null, inc: 4.5, req: [],
    amount: '₹12,000–20,000/yr', window: 'Usually Aug–Oct on NSP',
    note: 'For students in the top 20 percentile of their Class 12 board in the stream, studying in a regular college/university course.', url: NSP },
  { id: 'pm-yasasvi', type: 'central', name: 'PM YASASVI (OBC / EBC / DNT)', org: 'Ministry of Social Justice & Empowerment',
    levels: ['class10', 'class12'], fields: 'any', cats: ['obc'], gender: null, inc: 2.5, req: [],
    amount: 'Up to ₹1,25,000/yr', window: 'Entrance test (YET) notified yearly on NSP',
    note: 'For OBC / EBC / DNT students studying in Class 9 or 11 in selected top-class schools; selected through the YASASVI entrance test.', url: NSP },
  { id: 'pm-sc', type: 'central', name: 'Post-Matric Scholarship for SC Students', org: 'Ministry of Social Justice & Empowerment',
    levels: POSTMATRIC, fields: 'any', cats: ['sc'], gender: null, inc: 2.5, req: [],
    amount: 'Course fee + maintenance allowance', window: 'Usually Jul–Nov on NSP / state portal',
    note: 'Covers compulsory fees and a monthly maintenance allowance for SC students studying after Class 10.', url: NSP },
  { id: 'pm-st', type: 'central', name: 'Post-Matric Scholarship for ST Students', org: 'Ministry of Tribal Affairs',
    levels: POSTMATRIC, fields: 'any', cats: ['st'], gender: null, inc: 2.5, req: [],
    amount: 'Course fee + maintenance allowance', window: 'Usually Jul–Nov on NSP / state portal',
    note: 'Financial support for ST students pursuing post-matric education in recognised institutions.', url: NSP },
  { id: 'pm-minority', type: 'central', name: 'Post-Matric Scholarship for Minorities', org: 'Ministry of Minority Affairs',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: null, gender: null, inc: 2, req: ['minority'],
    amount: 'Admission & tuition fee + maintenance', window: 'Usually Aug–Nov on NSP',
    note: 'For students of notified minority communities (Muslim, Christian, Sikh, Buddhist, Jain, Parsi) with at least 50% marks in the previous exam.', url: NSP },
  { id: 'mcm-minority', type: 'central', name: 'Merit-cum-Means Scholarship (Minorities)', org: 'Ministry of Minority Affairs',
    levels: ['undergraduate', 'postgraduate'], fields: ['stem', 'health', 'business'], cats: null, gender: null, inc: 2.5, req: ['minority'],
    amount: 'Up to ₹30,000/yr', window: 'Usually Aug–Nov on NSP',
    note: 'For minority students in professional and technical courses (engineering, medical, management, etc.).', url: NSP },
  { id: 'aicte-pragati', type: 'central', name: 'AICTE Pragati Scholarship for Girls', org: 'AICTE, Govt. of India',
    levels: ['undergraduate'], fields: ['stem'], cats: null, gender: 'female', inc: 8, req: [],
    amount: '₹50,000/yr', window: 'Usually Sep–Dec on NSP',
    note: 'For girl students in AICTE-approved technical degree/diploma programmes; maximum two girls per family.', url: NSP },
  { id: 'aicte-saksham', type: 'central', name: 'AICTE Saksham Scholarship (Specially-abled)', org: 'AICTE, Govt. of India',
    levels: ['undergraduate'], fields: ['stem'], cats: null, gender: null, inc: 8, req: ['pwd'],
    amount: '₹50,000/yr', window: 'Usually Sep–Dec on NSP',
    note: 'For students with at least 40% disability in AICTE-approved technical degree/diploma courses.', url: NSP },
  { id: 'pm-pwd', type: 'central', name: 'Post-Matric Scholarship for Students with Disabilities', org: 'Dept. of Empowerment of Persons with Disabilities',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: null, gender: null, inc: 2.5, req: ['pwd'],
    amount: 'Course fee + maintenance allowance', window: 'Usually Aug–Nov on NSP',
    note: 'For students with 40% or more disability studying in Class 11 and above.', url: NSP },
  { id: 'indira-gandhi', type: 'central', name: 'Indira Gandhi Scholarship for Single Girl Child', org: 'UGC, Govt. of India',
    levels: ['postgraduate'], fields: 'any', cats: null, gender: 'female', inc: null, req: ['singlegirl'],
    amount: '₹36,200/yr (2 years)', window: 'Usually Oct–Dec',
    note: 'For the only girl child of the family, under 30, admitted to a regular full-time PG course.', url: 'https://www.ugc.gov.in' },
  { id: 'ishan-uday', type: 'central', name: 'Ishan Uday (North Eastern Region)', org: 'UGC, Govt. of India',
    states: NE_STATES, levels: ['undergraduate'], fields: 'any', cats: null, gender: null, inc: 4.5, req: [],
    amount: '₹5,400–7,800/month', window: 'Usually Sep–Dec on NSP',
    note: 'For students from the North Eastern states pursuing general, technical or medical degrees.', url: NSP },
  { id: 'pmsss', type: 'central', name: 'PM Special Scholarship Scheme (J&K and Ladakh)', org: 'AICTE, Govt. of India',
    states: ['Jammu & Kashmir', 'Ladakh'], levels: ['undergraduate'], fields: 'any', cats: null, gender: null, inc: 8, req: [],
    amount: 'Fee support + ₹1 lakh/yr maintenance', window: 'Usually Jun–Sep',
    note: 'For students from J&K and Ladakh who take admission in institutions outside the region.', url: 'https://www.aicte-jk-scholarship-gov.in' },
  { id: 'inspire-she', type: 'central', name: 'INSPIRE Scholarship (SHE)', org: 'Dept. of Science & Technology, GoI',
    levels: ['undergraduate'], fields: ['stem'], cats: null, gender: null, inc: null, req: [],
    amount: '₹80,000/yr', window: 'Usually Oct–Dec',
    note: 'For top-1% Class 12 board performers (or JEE/NEET rankers) taking up natural & basic sciences at the BSc / Int. MSc level.', url: 'https://online-inspire.gov.in' },
  { id: 'icar-nts', type: 'central', name: 'ICAR National Talent Scholarship (UG)', org: 'ICAR, Govt. of India',
    levels: ['undergraduate'], fields: ['agri'], cats: null, gender: null, inc: null, req: [],
    amount: '₹2,000/month', window: 'Through ICAR UG admission counselling',
    note: 'For students admitted to agricultural universities through the ICAR AIEEA (UG) entrance.', url: 'https://icar.org.in' },
  { id: 'pmrf', type: 'central', name: "Prime Minister's Research Fellowship (PMRF)", org: 'Govt. of India',
    levels: ['postgraduate', 'phd'], fields: ['stem'], cats: null, gender: null, inc: null, req: [],
    amount: '₹70,000–80,000/month', window: 'Rounds in Jan & Aug (approx.)',
    note: 'Direct PhD fellowship in science & technology at IITs, IISc, IISERs, NITs and other premier institutes.', url: 'https://pmrf.in' },
  { id: 'ugc-net-jrf', type: 'central', name: 'UGC-NET Junior Research Fellowship', org: 'UGC / NTA',
    levels: ['postgraduate', 'phd'], fields: ['arts', 'business'], cats: null, gender: null, inc: null, req: [],
    amount: '₹37,000/month', window: 'NET held twice a year',
    note: 'Fellowship for PhD research in humanities, social sciences and commerce after qualifying UGC-NET with JRF.', url: 'https://ugcnet.nta.ac.in' },
  { id: 'csir-net', type: 'central', name: 'CSIR-UGC NET Junior Research Fellowship', org: 'CSIR / NTA',
    levels: ['postgraduate', 'phd'], fields: ['stem'], cats: null, gender: null, inc: null, req: [],
    amount: '₹37,000/month', window: 'NET held twice a year',
    note: 'Fellowship for research in science and engineering subjects after qualifying CSIR-UGC NET with JRF.', url: 'https://csirnet.nta.ac.in' },
  { id: 'icmr-jrf', type: 'central', name: 'ICMR Junior Research Fellowship', org: 'Indian Council of Medical Research',
    levels: ['postgraduate', 'phd'], fields: ['health'], cats: null, gender: null, inc: null, req: [],
    amount: '₹37,000/month', window: 'Notified once a year',
    note: 'Fellowship for PhD-level biomedical and health research through the ICMR JRF exam.', url: 'https://www.icmr.gov.in' },
  { id: 'icssr', type: 'central', name: 'ICSSR Doctoral Fellowship', org: 'Indian Council of Social Science Research',
    levels: ['phd'], fields: ['arts', 'business'], cats: null, gender: null, inc: null, req: [],
    amount: 'As per ICSSR norms', window: 'Notified once a year',
    note: 'Doctoral fellowship for full-time research scholars in social sciences.', url: 'https://icssr.org' },
  { id: 'top-class-sc', type: 'central', name: 'Top Class Education Scheme for SC Students', org: 'Ministry of Social Justice & Empowerment',
    levels: ['undergraduate', 'postgraduate'], fields: 'any', cats: ['sc'], gender: null, inc: 8, req: [],
    amount: 'Tuition fee + allowances', window: 'Usually Jul–Oct on NSP',
    note: 'For SC students admitted to notified top institutions (IITs, NITs, IIMs, medical colleges, etc.).', url: NSP },
  { id: 'nfsc', type: 'central', name: 'National Fellowship for SC Students', org: 'Ministry of Social Justice & Empowerment',
    levels: ['phd'], fields: 'any', cats: ['sc'], gender: null, inc: null, req: [],
    amount: 'UGC JRF / SRF rates', window: 'Usually via UGC NET result',
    note: 'Fellowship for SC students pursuing MPhil / PhD, selected through the UGC NET/JRF process.', url: NSP },
  { id: 'nfst', type: 'central', name: 'National Fellowship for ST Students', org: 'Ministry of Tribal Affairs',
    levels: ['phd'], fields: 'any', cats: ['st'], gender: null, inc: null, req: [],
    amount: 'UGC JRF / SRF rates', window: 'Usually via UGC NET result',
    note: 'Fellowship for ST students pursuing MPhil / PhD, selected through the UGC NET/JRF process.', url: NSP },

  /* ================= STATE ================= */
  { id: 'up-postmatric', type: 'state', states: ['Uttar Pradesh'], name: 'UP Scholarship & Fee Reimbursement', org: 'Govt. of Uttar Pradesh',
    levels: ['class10', 'class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: null, gender: null, inc: 2.5, req: [],
    amount: 'Scholarship + fee reimbursement', window: 'Usually Jul–Dec', note: 'For students of UP studying in recognised institutions, across General / OBC / SC / ST / minority categories.', url: 'https://scholarship.up.gov.in' },
  { id: 'br-postmatric', type: 'state', states: ['Bihar'], name: 'Bihar Post-Matric Scholarship', org: 'Govt. of Bihar',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: ['sc', 'st', 'obc'], gender: null, inc: 2.5, req: [],
    amount: 'Fees + maintenance', window: 'Usually Aug–Dec', note: 'State post-matric scholarship for SC / ST / OBC / EBC students of Bihar.', url: 'https://pmsonline.bihar.gov.in' },
  { id: 'br-kanya', type: 'state', states: ['Bihar'], name: 'Mukhyamantri Kanya Utthan Yojana', org: 'Govt. of Bihar',
    levels: ['class12', 'undergraduate'], fields: 'any', cats: null, gender: 'female', inc: null, req: [],
    amount: '₹25,000 (Inter) / ₹50,000 (Graduation)', window: 'After passing the exam', note: 'One-time incentive for girls of Bihar on passing Intermediate and on completing graduation.', url: 'https://medhasoft.bihar.gov.in' },
  { id: 'rj-postmatric', type: 'state', states: ['Rajasthan'], name: 'Rajasthan Post-Matric Scholarship', org: 'Dept. of Social Justice & Empowerment, Rajasthan',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: ['sc', 'st', 'obc'], gender: null, inc: 2.5, req: [],
    amount: 'Fees + maintenance', window: 'Usually Aug–Dec', note: 'State-run post-matric support for SC / ST / OBC students of Rajasthan.', url: 'https://sje.rajasthan.gov.in' },
  { id: 'mh-ebc', type: 'state', states: ['Maharashtra'], name: 'Rajarshi Shahu Maharaj Fee Reimbursement (EBC)', org: 'Govt. of Maharashtra',
    levels: ['undergraduate', 'postgraduate'], fields: ['stem', 'health', 'business'], cats: null, gender: null, inc: 8, req: [],
    amount: '50% tuition fee reimbursement', window: 'Usually Aug–Dec on MahaDBT', note: 'For economically backward students of Maharashtra in professional courses.', url: 'https://mahadbt.maharashtra.gov.in' },
  { id: 'mh-postmatric', type: 'state', states: ['Maharashtra'], name: 'Maharashtra Post-Matric Scholarship (SC/ST/OBC/VJNT/SBC)', org: 'Govt. of Maharashtra',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: ['sc', 'st', 'obc'], gender: null, inc: 2.5, req: [],
    amount: 'Tuition fee + maintenance', window: 'Usually Aug–Dec on MahaDBT', note: 'Apply through the MahaDBT portal.', url: 'https://mahadbt.maharashtra.gov.in' },
  { id: 'gj-mysy', type: 'state', states: ['Gujarat'], name: 'Mukhyamantri Yuva Swavalamban Yojana (MYSY)', org: 'Govt. of Gujarat',
    levels: ['undergraduate', 'postgraduate'], fields: 'any', cats: null, gender: null, inc: 6, req: [],
    amount: '50% tuition fee (up to ₹2 lakh)', window: 'Usually Jul–Oct', note: 'Fee assistance for meritorious Gujarat students (80+ percentile in Class 12).', url: 'https://mysy.guj.nic.in' },
  { id: 'mp-mvy', type: 'state', states: ['Madhya Pradesh'], name: 'Medhavi Vidyarthi Yojana (MVY)', org: 'Govt. of Madhya Pradesh',
    levels: ['undergraduate', 'postgraduate'], fields: 'any', cats: null, gender: null, inc: 6, req: [],
    amount: 'Full fee reimbursement', window: 'Usually Aug–Dec', note: 'For MP students scoring 70%+ in Class 12 and securing admission to top institutes via an entrance exam.', url: 'https://scholarshipportal.mp.nic.in' },
  { id: 'wb-svmcm', type: 'state', states: ['West Bengal'], name: 'Swami Vivekananda Merit-cum-Means (SVMCM)', org: 'Govt. of West Bengal',
    levels: ['undergraduate', 'postgraduate'], fields: 'any', cats: null, gender: null, inc: 2.5, req: [],
    amount: '₹12,000–60,000/yr', window: 'Usually Aug–Nov', note: 'Merit-cum-means scholarship for students of West Bengal.', url: 'https://svmcm.wbhed.gov.in' },
  { id: 'wb-kanyashree', type: 'state', states: ['West Bengal'], name: 'Kanyashree Prakalpa', org: 'Govt. of West Bengal',
    levels: ['class10', 'class12', 'undergraduate'], fields: 'any', cats: null, gender: 'female', inc: 1.2, req: [],
    amount: '₹1,000/yr + ₹25,000 one-time', window: 'Through your school / college', note: 'Cash support for girls of West Bengal continuing education (income relaxed for orphans / PwD).', url: 'https://wbkanyashree.gov.in' },
  { id: 'tn-pudhumai', type: 'state', states: ['Tamil Nadu'], name: 'Pudhumai Penn Scheme', org: 'Govt. of Tamil Nadu',
    levels: ['undergraduate'], fields: 'any', cats: null, gender: 'female', inc: null, req: [],
    amount: '₹1,000/month', window: 'Through your college', note: 'For girls who studied Classes 6–12 in government schools and now pursue UG / diploma / ITI.', url: 'https://www.pudhumaipenn.tn.gov.in' },
  { id: 'tn-puthalvan', type: 'state', states: ['Tamil Nadu'], name: 'Tamil Puthalvan Scheme', org: 'Govt. of Tamil Nadu',
    levels: ['undergraduate'], fields: 'any', cats: null, gender: 'male', inc: null, req: [],
    amount: '₹1,000/month', window: 'Through your college', note: 'For boys who studied Classes 6–12 in government schools and now pursue higher education.', url: null },
  { id: 'kl-egrantz', type: 'state', states: ['Kerala'], name: 'Kerala e-Grantz (Post-Matric)', org: 'Govt. of Kerala',
    levels: ['class12', 'undergraduate', 'postgraduate', 'phd'], fields: 'any', cats: ['sc', 'st', 'obc'], gender: null, inc: null, req: [],
    amount: 'Fees + stipend', window: 'Usually Jul–Dec', note: 'Single window for SC / ST / OBC(H) post-matric grants in Kerala.', url: 'https://egrantz.kerala.gov.in' },
  { id: 'tg-epass', type: 'state', states: ['Telangana'], name: 'Telangana ePASS Post-Matric & Fee Reimbursement', org: 'Govt. of Telangana',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: ['sc', 'st', 'obc', 'ews'], gender: null, inc: 2, req: [],
    amount: 'Tuition fee + maintenance', window: 'Usually Aug–Dec', note: 'For SC / ST / BC / EBC / minority students of Telangana.', url: 'https://telanganaepass.cgg.gov.in' },
  { id: 'ap-postmatric', type: 'state', states: ['Andhra Pradesh'], name: 'AP Post-Matric & Fee Reimbursement', org: 'Govt. of Andhra Pradesh',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: ['sc', 'st', 'obc', 'ews'], gender: null, inc: 2.5, req: [],
    amount: 'Tuition fee + maintenance', window: 'Usually Aug–Dec', note: 'For SC / ST / BC / EBC / minority students of Andhra Pradesh.', url: 'https://jnanabhumi.ap.gov.in' },
  { id: 'hr-postmatric', type: 'state', states: ['Haryana'], name: 'Haryana Post-Matric Scholarship', org: 'Govt. of Haryana',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: ['sc', 'obc'], gender: null, inc: 2.5, req: [],
    amount: 'Fees + maintenance', window: 'Usually Aug–Dec', note: 'For SC and backward-class students of Haryana.', url: 'https://haryanascholarship.gov.in' },
  { id: 'od-postmatric', type: 'state', states: ['Odisha'], name: 'Odisha Post-Matric Scholarship', org: 'Govt. of Odisha',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: ['sc', 'st', 'obc'], gender: null, inc: 2.5, req: [],
    amount: 'Fees + maintenance', window: 'Usually Aug–Dec', note: 'State scholarship for SC / ST / OBC / SEBC students of Odisha.', url: 'https://scholarship.odisha.gov.in' },
  { id: 'ka-vidyasiri', type: 'state', states: ['Karnataka'], name: 'Vidyasiri (Food & Accommodation)', org: 'Backward Classes Welfare Dept., Karnataka',
    levels: ['undergraduate', 'postgraduate'], fields: 'any', cats: ['sc', 'st', 'obc'], gender: null, inc: 2.5, req: [],
    amount: '₹1,500/month (10 months)', window: 'Usually Aug–Dec', note: 'Support for students who do not get hostel accommodation.', url: null },
  { id: 'pb-postmatric', type: 'state', states: ['Punjab'], name: 'Punjab Post-Matric Scholarship (SC)', org: 'Govt. of Punjab',
    levels: ['class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: ['sc'], gender: null, inc: 2.5, req: [],
    amount: 'Fees + maintenance', window: 'Usually Aug–Dec', note: 'State post-matric scholarship for SC students of Punjab.', url: null },

  /* ================= PRIVATE / FOUNDATION ================= */
  { id: 'reliance-ug', type: 'private', name: 'Reliance Foundation UG Scholarship', org: 'Reliance Foundation',
    levels: ['class12', 'undergraduate'], fields: 'any', cats: null, gender: null, inc: 15, req: [],
    amount: 'Up to ₹2,00,000', window: 'Usually Aug–Oct', note: 'Merit-cum-means scholarship for first-year UG students; need-based preference for lower incomes.', url: 'https://www.reliancefoundation.org' },
  { id: 'hdfc-ecss', type: 'private', name: 'HDFC Parivartan ECSS Scholarship', org: 'HDFC Bank Parivartan',
    levels: ['class10', 'class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: null, gender: null, inc: 2.5, req: [],
    amount: '₹15,000–75,000', window: 'Usually Jul–Oct', note: 'Educational crisis support scholarship for students from low-income families.', url: B4S },
  { id: 'vidyadhan', type: 'private', name: 'Vidyadhan Scholarship', org: 'Sarojini Damodaran Foundation',
    levels: ['class10'], fields: 'any', cats: null, gender: null, inc: 2, req: [],
    amount: '₹10,000/yr', window: 'Apply after Class 10 results', note: 'For students with high Class 10 marks entering Class 11, with family income under ₹2 lakh.', url: 'https://www.vidyadhan.org' },
  { id: 'sbi-asha', type: 'private', name: 'SBI Platinum Jubilee Asha Scholarship', org: 'SBI Foundation',
    levels: ['class10', 'class12', 'undergraduate', 'postgraduate'], fields: 'any', cats: null, gender: null, inc: 3, req: [],
    amount: '₹15,000–7,50,000 (by level)', window: 'Usually Jul–Nov', note: 'Wide-ranging scholarship from school to premier institutes such as IITs and IIMs.', url: 'https://www.sbifoundation.in' },
  { id: 'ffe', type: 'private', name: 'FFE Scholarship', org: 'Foundation for Excellence',
    levels: ['class12', 'undergraduate'], fields: ['stem', 'health'], cats: null, gender: null, inc: 3, req: [],
    amount: 'Need-based fees + living support', window: 'Usually Jun–Sep', note: 'For talented students from low-income families entering engineering, medical and similar professional courses.', url: 'https://www.ffe.org' },
  { id: 'kotak-kanya', type: 'private', name: 'Kotak Kanya Scholarship', org: 'Kotak Education Foundation',
    levels: ['class12', 'undergraduate'], fields: ['stem', 'health', 'arts'], cats: null, gender: 'female', inc: 6, req: [],
    amount: 'Up to ₹1,50,000/yr', window: 'Usually Aug–Nov', note: 'For meritorious girls entering professional UG courses (engineering, medical, law, etc.).', url: B4S },
  { id: 'loreal-fyws', type: 'private', name: "L'Oréal India For Young Women in Science", org: "L'Oréal India",
    levels: ['class12', 'undergraduate'], fields: ['stem', 'health'], cats: null, gender: 'female', inc: 6, req: [],
    amount: 'Up to ₹2,50,000', window: 'Usually Jul–Oct', note: 'For girls with a strong Class 12 science record who want to pursue science degrees.', url: B4S },
  { id: 'infosys-stem', type: 'private', name: 'Infosys Foundation STEM Stars', org: 'Infosys Foundation',
    levels: ['undergraduate', 'postgraduate'], fields: ['stem'], cats: null, gender: 'female', inc: 8, req: [],
    amount: '₹1,00,000/yr', window: 'Usually Aug–Nov', note: 'For girls in engineering and other STEM courses at recognised institutes.', url: B4S }
];

/* ---------------------------------------------------------
   State portal directory (fallback card on the dashboard)
   --------------------------------------------------------- */
const STATE_PORTALS = {
  'Uttar Pradesh': 'https://scholarship.up.gov.in',
  'Bihar': 'https://pmsonline.bihar.gov.in',
  'Rajasthan': 'https://sje.rajasthan.gov.in',
  'Maharashtra': 'https://mahadbt.maharashtra.gov.in',
  'Gujarat': 'https://mysy.guj.nic.in',
  'Madhya Pradesh': 'https://scholarshipportal.mp.nic.in',
  'West Bengal': 'https://svmcm.wbhed.gov.in',
  'Kerala': 'https://egrantz.kerala.gov.in',
  'Telangana': 'https://telanganaepass.cgg.gov.in',
  'Andhra Pradesh': 'https://jnanabhumi.ap.gov.in',
  'Haryana': 'https://haryanascholarship.gov.in',
  'Odisha': 'https://scholarship.odisha.gov.in'
};
function statePortalUrl(state) {
  return STATE_PORTALS[state] ||
    'https://www.google.com/search?q=' + encodeURIComponent(state + ' state scholarship portal official');
}
function applyUrl(s) {
  return s.url || 'https://www.google.com/search?q=' + encodeURIComponent(s.name + ' official apply');
}

/* ---------------------------------------------------------
   Matching engine
   evaluate() -> null if the student is not eligible,
   otherwise { score, notes[] }
   --------------------------------------------------------- */
function evaluate(s, p) {
  if (!s.levels.includes(p.level)) return null;
  if (s.states && !s.states.includes(p.state)) return null;
  if (s.fields !== 'any' && p.field !== 'all' && !s.fields.includes(p.field)) return null;
  if (s.cats && !s.cats.includes(p.category)) return null;
  if (s.gender && p.gender !== s.gender) return null;
  const flags = p.flags || [];
  if (s.req.some((f) => !flags.includes(f))) return null;

  const notes = [];
  const bucket = INCOME[p.income];
  if (s.inc != null && bucket) {
    if (bucket.low >= s.inc) return null;
    if (bucket.high > s.inc) notes.push('Family income must be under ₹' + s.inc + ' lakh');
  }

  let score = 58;
  if (s.fields !== 'any' && s.fields.includes(p.field)) score += 14;
  if (s.states) score += 8;
  if (s.cats) score += 10;
  if (s.gender) score += 6;
  if (s.req.length) score += 8;
  if (s.inc != null && bucket && bucket.high <= s.inc) score += 6;
  return { score: Math.min(score, 98), notes };
}

function matchAll(p) {
  return SCHOLARSHIPS
    .map((s) => ({ s, m: evaluate(s, p) }))
    .filter((x) => x.m)
    .sort((a, b) => b.m.score - a.m.score || a.s.name.localeCompare(b.s.name));
}
