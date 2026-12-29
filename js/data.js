// Everything written on the page, and every assumption behind it.
// Hours are my estimates unless a source is given.
export const SRC = {
  blog: ['Sonder Health blog: why you started the company', 'https://www.sonderhealth.co/blog-posts/why-we-started-sonder-health'],
  site: ['Sonder Health website', 'https://www.sonderhealth.co/'],
  order: ['UMC committee packet, January 22, 2025: the CarePort order', 'https://apps.umcsn.com/UploadFiles/HAB/Addendums/Meeting%20Book%20-%20UMC%20Audit%20and%20Finance%20Committee%20Meeting%20(01.22.25).pdf'],
  master: ['UMC committee packet, February 15, 2023: the master agreement', 'https://apps.umcsn.com/UploadFiles/HAB/Addendums/Meeting%20Book%20-%20Audit%20and%20Finance%20Committee%20(WEB).pdf'],
  fha: ['Florida Hospital Association survey of patients waiting to leave, 2024 to 2025', 'https://members.homecarefla.org/news/Details/florida-hospital-survey-reveals-2-5-billion-cost-of-delayed-discharges-strengthening-case-for-prior-authorization-reform-362531'],
  taheri: ['Taheri and others, 2000: what the last hospital day costs', 'https://www.clinician.com/articles/68520-relevance-of-length-of-stay-reductions'],
  rauh: ['Rauh and others, 2011: why better care doesn’t always save hospitals money', 'https://doi.org/10.1056/nejmp1111662'],
  hcup: ['AHRQ: where patients go after the hospital, 2013', 'https://www.hcup-us.ahrq.gov/reports/statbriefs/sb205-Hospital-Discharge-Postacute-Care.jsp'],
  va: ['VA study on avoidable hospital days, 2025', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12699839/'],
  pa: ['CMS fact sheet on prior authorization deadlines', 'https://www.cms.gov/files/document/fact-sheet-cms-interoperability-and-prior-authorization-final-rule-cms-0057-f.pdf'],
  hr: ['H.R. 3514, passed by the House December 2, 2026', 'https://www.govinfo.gov/app/details/BILLS-119hr3514rfs'],
  team: ['CMS fact sheet on the TEAM payment model', 'https://www.cms.gov/priorities/innovation/files/team-pac-providers-fs.pdf'],
  cop: ['42 CFR 482.43: discharge planning and patient choice', 'https://www.law.cornell.edu/cfr/text/42/482.43'],
  yes: ['Skilled Nursing News, December 2025: how often referrals are accepted (WellSky data)', 'https://skillednursingnews.com/2025/12/hospital-to-skilled-nursing-facility-referral-rate-stable-admission-rate-rises/'],
  gaps: ['Adler-Milstein and others, 2021: what hospitals leave out when they send patients to nursing facilities', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7809587/'],
  oig: ['Hall Render, July 2026: federal opinion on fees for referral software', 'https://hallrender.com/2026/07/10/post-acute-update-hhs-oig-issues-unfavorable-advisory-opinion-on-subscription-based-referral-management-software/'],
  fcc: ['FCC ruling on AI voices in phone calls', 'https://www.fcc.gov/node/261903'],
  tcpa: ['47 CFR 64.1200: caller ID and consent', 'https://www.law.cornell.edu/cfr/text/47/64.1200'],
  chai: ['Joint Commission and CHAI guidance on AI in hospitals', 'https://www.aha.org/news/headline/2025-09-18-joint-commission-unveils-first-ai-guidance-partnership-coalition-health-ai'],
  risk: ['45 CFR 164.402: what counts as a breach', 'https://www.law.cornell.edu/cfr/text/45/164.402'],
  baa: ['45 CFR 164.410: telling a hospital about a breach', 'https://www.law.cornell.edu/cfr/text/45/164.410'],
  deid: ['45 CFR 164.514: removing patient identity', 'https://www.law.cornell.edu/cfr/text/45/164.514'],
  aedt: ['New York City rules on automated hiring tools', 'https://www.nyc.gov/site/dca/about/automated-employment-decision-tools.page'],
  fifa: ['New York City rules on paying freelancers', 'https://www.nyc.gov/site/dca/workers/workersrights/freelancer-workers.page'],
  rd: ['IRS: research credit against payroll tax', 'https://www.irs.gov/businesses/small-businesses-self-employed/qualified-small-business-payroll-tax-credit-for-increasing-research-activities'],
  pay: ['Salary.com: implementation manager pay in New York', 'https://www.salary.com/research/salary/benchmark/implementation-manager-salary/ny'],
  law: ['Clio: lawyer rates in New York, 2026', 'https://www.clio.com/resources/legal-trends/compare-lawyer-rates/ny/'],
  ctrl: ['Go Fractional: part-time controller rates', 'https://www.gofractional.com/insights/rates/controller'],
  soc: ['Drata: what a SOC 2 audit costs', 'https://drata.com/blog/soc-2-audit-cost'],
  peo: ['Fit Small Business: Justworks pricing', 'https://fitsmallbusiness.com/best-peo-companies/'],
  epic: ['Insight Global: contract Epic analyst pay', 'https://insightglobal.com/jobs/find_a_job/california/sacramento/epic-aura-natera-application-analyst/job-550168/'],
};

export const FAMILY = { golive: 'Implementation lead', nurse: 'Nurse reviewer', finance: 'Controller', privacy: 'Privacy lead', data: 'Data analyst' };
export const OWNER = { agent: 'AI agent', contractor: 'Outside help', hire: 'Full-time hire', ops: 'Your operations lead', me: 'Me', founders: 'You two' };

// checkable: someone can check the result against a document faster than doing it over
// judgment: someone has to make the call or keep the relationship
// licensed: needs a license, or someone independent; outside: a service that already exists
// tolerance and reps: mistakes we could live with, and how many of these come up per unit
export const TASKS = [
  { fn: 'Finance', name: 'Send invoices and follow up on late payments', driver: 'signed', hours: 5, checkable: 1, tolerance: .02, reps: 6,
    spec: { starts: 'A contract is signed, a hospital goes live, or a year is up', does: 'Drafts the invoice, matches the payment, sends reminders at 30 and 45 days', stops: 'Someone disputes a bill, asks for a credit, or is 60 days late' } },
  { fn: 'Finance', name: 'Sort card and vendor charges', driver: 'month', hours: 14, checkable: 1, tolerance: .02, reps: 160,
    spec: { starts: 'A new charge appears', does: 'Matches the receipt and puts it in the right category', stops: 'It’s a new vendor, there’s no receipt, or it’s over $2,500' } },
  { fn: 'Finance', name: 'Track what each placement costs Sonder to run', driver: 'month', hours: 6, checkable: 1, tolerance: .05, reps: 40,
    spec: { starts: 'Every Monday', does: 'Adds up AI, phone and hosting charges and divides by placements at each hospital', stops: 'The cost moves by 20% in a week' } },
  { fn: 'Finance', name: 'Close the books each month', driver: 'month', hours: 18, family: 'finance', why: 'This needs an accountant a few days a month. It won’t be a full-time job until several hospitals are billing and there’s an audit.' },
  { fn: 'Finance', name: 'Work out when each contract’s revenue counts', short: 'Revenue accounting for the contract', driver: 'signed', hours: 7, family: 'finance', why: 'The setup fee usually gets spread over the contract, so cash and revenue won’t match. Investors will ask about the gap.' },
  { fn: 'Finance', name: 'Taxes, research credit and share valuation', driver: 'month', hours: 5, licensed: 1, rate: 250, why: 'A CPA and an outside valuation firm have to sign these. The research credit is worth chasing early. A small company that qualifies can take up to $500,000 of it against payroll tax.', src: ['rd'] },
  { fn: 'Finance', name: 'Forecast cash for the next 13 weeks', driver: 'month', hours: 8, judgment: 1, owner: 'me', why: 'The math is easy. The hard part is being honest about which hospital will really be live in March.' },
  { fn: 'Finance', name: 'Prepare the board update', driver: 'month', hours: 9, judgment: 1, owner: 'me', why: 'I’d show signed revenue and live revenue separately on the first page, so nobody confuses them.' },

  { fn: 'Legal', name: 'First read of a hospital’s contract', driver: 'signed', hours: 12, checkable: 1, tolerance: .005, reps: 45,
    spec: { starts: 'The hospital sends its version', does: 'Compares each clause with what we usually accept and marks the differences', stops: 'The clause covers liability, data rights, or something we haven’t seen before' } },
  { fn: 'Legal', name: 'List what we promised in each signed contract', driver: 'signed', hours: 7, checkable: 1, tolerance: .02, reps: 34,
    spec: { starts: 'Both sides have signed', does: 'Lists every promise with a date, an owner and a page number. There’s a real example on the Contract page', stops: 'Two parts of the contract disagree. It shows both and doesn’t pick' } },
  { fn: 'Legal', name: 'NDAs and small vendor contracts', driver: 'month', hours: 5, checkable: 1, tolerance: .05, reps: 6,
    spec: { starts: 'Someone asks for one', does: 'Fills in our template, or marks up theirs to match it', stops: 'There’s an exclusivity clause, or anything about who owns our work' } },
  { fn: 'Legal', name: 'Lawyer review of the riskiest clauses', driver: 'signed', hours: 11, licensed: 1, rate: 550, why: 'I’d send a healthcare lawyer the four clauses that matter, with what we want and what we’d accept. That costs far less than sending the whole contract.', src: ['law'] },
  { fn: 'Legal', name: 'Negotiate with the hospital', driver: 'signed', hours: 14, judgment: 1, owner: 'me', why: 'Hospital deals usually stall between departments. Someone has to notice that purchasing is waiting on security, and pick up the phone.' },
  { fn: 'Legal', name: 'Board paperwork and state registrations', driver: 'month', hours: 3, outside: 1, rate: 238, why: 'A paralegal service. Each new state with an employee adds registrations and payroll filings.', src: ['law'] },

  { fn: 'Compliance', name: 'Hospital security questionnaires', driver: 'signed', hours: 16, checkable: 1, tolerance: .02, reps: 220,
    spec: { starts: 'The questionnaire arrives', does: 'Answers each question from our policies and audit report, and attaches the proof', stops: 'We can’t prove a yes, or the question is about training AI on patient data' } },
  { fn: 'Compliance', name: 'Monthly security checks', driver: 'month', hours: 9, checkable: 1, tolerance: .05, reps: 60,
    spec: { starts: 'Every month, and when someone joins or leaves', does: 'Picks up what Vanta flags, finds the missing records and lists accounts that shouldn’t still be open', stops: 'An account needs to be shut off. A person does that' } },
  { fn: 'Compliance', name: 'Answer the hospital’s AI committee', driver: 'signed', hours: 14, judgment: 1, owner: 'me', why: 'The committee will ask whether it works on their patients, who watches it, and how a case manager overrules it. The Joint Commission now tells hospitals to ask. I’d want to be in that room.', src: ['chai'] },
  { fn: 'Compliance', name: 'HIPAA policies, training and yearly risk review', driver: 'month', hours: 10, family: 'privacy', why: 'A part-time privacy officer to start. It becomes a hire when a large health system wants a named person on its calls.' },
  { fn: 'Compliance', name: 'SOC 2 audit and security testing', driver: 'month', hours: 5, licensed: 1, flat: 28000 / 12, why: 'This has to be independent. I used about $28,000 a year, Drata’s figure for a 25-person startup.', src: ['soc'] },
  { fn: 'Compliance', name: 'Check phone-call rules in each state', short: 'Lawyer check of phone-call rules', driver: 'golive', hours: 7, licensed: 1, rate: 550, why: 'The FCC treats an AI voice like a recorded one. The call has to say who’s calling, and calling a cell phone needs permission first. Many admissions coordinators at nursing facilities work from their own cell.', src: ['fcc', 'tcpa'] },
  { fn: 'Compliance', name: 'Decide if a mistake is a breach', driver: 'month', hours: 4, judgment: 1, owner: 'me', why: 'HIPAA sets out what to weigh, and there’s a deadline. I’d decide this with the privacy officer and a lawyer the same day.', src: ['risk', 'baa'] },

  { fn: 'People', name: 'Payroll, benefits and leave', driver: 'head', hours: .5, outside: 1, flat: 124, why: 'A service like Justworks runs this for about $124 a person each month, and it covers most state registrations too.', src: ['peo'] },
  { fn: 'People', name: 'Find candidates and book interviews', driver: 'hire', hours: 22, checkable: 1, tolerance: .05, reps: 70,
    spec: { starts: 'We agree on what the job needs', does: 'Searches, writes the first message, and books the calls', stops: 'Someone has to be compared or ruled out. In New York City, using software for that takes a bias audit first' }, src: ['aedt'] },
  { fn: 'People', name: 'Set up new hires', driver: 'hire', hours: 7, checkable: 1, tolerance: .05, reps: 12,
    spec: { starts: 'An offer is signed', does: 'Orders the laptop, opens accounts, assigns HIPAA training', stops: 'The person needs access to patient data. I approve that' } },
  { fn: 'People', name: 'Interviews, pay and offers', driver: 'hire', hours: 20, judgment: 1, owner: 'me', why: 'The first ten people set the pay and the standard for everyone after them.' },
  { fn: 'People', name: 'Contractor agreements', driver: 'month', hours: 4, judgment: 1, owner: 'me', why: 'New York wants a written agreement from $800 and payment within 30 days unless the agreement says otherwise. If a contractor works full time on our schedule for long, the state may see an employee.', src: ['fifa'] },

  { fn: 'Vendors', name: 'Check new software before we buy it', driver: 'month', hours: 8, checkable: 1, tolerance: .02, reps: 5,
    spec: { starts: 'Someone wants a new tool', does: 'Asks first whether patient data will go into it, then checks price and security', stops: 'Patient data is involved and there’s no HIPAA agreement. That includes free trials' } },
  { fn: 'Vendors', name: 'Renewals and tools nobody uses', driver: 'month', hours: 4, checkable: 1, tolerance: .05, reps: 25,
    spec: { starts: '90 days before a renewal', does: 'Shows who uses it, what it costs and when we have to decide', stops: 'The product depends on it' } },
  { fn: 'Vendors', name: 'Negotiate the AI, phone and hosting contracts', driver: 'month', hours: 5, judgment: 1, owner: 'me', why: 'These three decide what each placement costs you. They also limit what you can promise a hospital about downtime.' },

  { fn: 'Going live', name: 'Run each go-live', short: 'Someone to run the go-live', driver: 'golive', hours: 130, family: 'golive', why: 'About ten hours a week with the hospital’s project manager, its IT analyst and the head of case management.' },
  { fn: 'Going live', name: 'Connect to the hospital’s records system', short: 'Connecting to the records system', driver: 'golive', hours: 60, outside: 1, rate: 130, why: 'A contractor who has done it on the same system before. Agencies list these jobs at up to $97 an hour in pay. I added their markup.', src: ['epic'] },
  { fn: 'Going live', name: 'Learn how the case managers really work', driver: 'golive', hours: 30, judgment: 1, owner: 'founders', why: 'Which insurers stall, which facilities never call back, when to give up on a referral. I’d have one of you there with your operations lead for the first few hospitals, because it’s how the product gets better.' },
  { fn: 'Going live', name: 'Train the staff and stay on the floor', short: 'Training and time on the floor', driver: 'golive', hours: 56, family: 'golive', training: 1, why: 'CarePort’s contract with UMC allows up to 8 hours of training, 24 hours of sitting in on sessions and three days of cover. I used the same. Your website says hospitals don’t need retraining, so you may need far less.', src: ['order', 'site'] },
  { fn: 'Going live', name: 'Introduce Sonder to local nursing facilities', short: 'Introductions to local facilities', driver: 'golive', hours: 50, family: 'golive', why: 'If the busiest facilities hang up on the AI, nothing else works. A person should introduce it, ask how they want to be called, and get permission.' },
  { fn: 'Going live', name: 'Nurse review of calls and paperwork', short: 'Nurse review of calls and paperwork', driver: 'live', hours: 16, family: 'nurse', why: 'A nurse who has worked in case management listens to a sample of calls each week and tells us what the AI got wrong.' },
  { fn: 'Going live', name: 'Nights and weekends support', short: 'Nights and weekends support', driver: 'live', hours: 7, outside: 1, rate: 45, why: 'An answering service with one clear rule: if the AI is down, the work goes straight back to the case managers.' },
  { fn: 'Going live', name: 'Stay close to the executive who signed', driver: 'live', hours: 3, judgment: 1, owner: 'founders', why: 'They signed because of the two of you.' },
  { fn: 'Going live', name: 'Weekly call with the head of case management', driver: 'live', hours: 5, judgment: 1, owner: 'me', why: 'This is where I’d hear that the calls are fine but the staff don’t trust them yet.' },

  { fn: 'Proof', name: 'Collect the “before” numbers', short: 'Collecting the “before” numbers', driver: 'golive', hours: 30, family: 'data', why: 'Most hospitals don’t record when a patient was medically ready to leave. Someone has to agree on a stand-in with the case managers and check it by hand on about 50 charts.', src: ['va'] },
  { fn: 'Proof', name: 'Agree how we’ll measure success', driver: 'golive', hours: 9, judgment: 1, owner: 'me', why: 'What we’ll measure, which units we’ll compare, and what would make us stop. This is close to the KPI planning I do now.' },
  { fn: 'Proof', name: 'Monthly results for each hospital', driver: 'live', hours: 7, checkable: 1, tolerance: .01, reps: 24,
    spec: { starts: 'The third business day of the month', does: 'Builds the report the way we agreed, and shows what’s missing', stops: 'More than 5% of the times are missing, or someone wants to change a definition' } },
  { fn: 'Proof', name: 'Quarterly meeting with the CFO and chief nurse', driver: 'live', hours: 4, judgment: 1, owner: 'me', why: 'They want different things from the same numbers. The CFO asks whether the bed was used again. The chief nurse asks whether her staff got time back.' },
  { fn: 'Proof', name: 'Check every number before we use it', driver: 'month', hours: 3, judgment: 1, owner: 'me', why: 'Anything on the website, in a deck or in a contract should have a source and a date.' },
];
TASKS.forEach((t, i) => (t.id = i));

export const GATES = [
  { id: 'sign', name: 'Contract signed', weeks: 0, owner: 'You two', needs: [], close: 'The order, the HIPAA agreement and the data terms are signed together.', risk: 'The HIPAA agreement gets left for later. We can’t touch any data until it’s signed.' },
  { id: 'sec', name: 'Security review', weeks: 6, owner: 'Me', needs: ['sign'], early: 5, close: 'The hospital’s security team approves in writing.', risk: 'Everyone waits for the contract before starting. An NDA is enough to begin.' },
  { id: 'ai', name: 'The hospital’s AI committee', weeks: 5, owner: 'Me', needs: ['sign'], early: 5, close: 'The committee approves it and names someone to watch it.', risk: 'Many committees meet once a month. Miss one deadline and you lose four weeks.', src: ['chai'] },
  { id: 'base', name: '“Before” numbers collected', weeks: 5, owner: 'Data analyst', needs: ['sign'], door: 1, close: 'We have a year of referral, insurance and discharge times, with 50 charts checked by hand.', risk: 'We leave it until after launch. By then nobody can say how things worked before, and there’s no untouched unit to compare with.', src: ['va'] },
  { id: 'plan', name: 'Agreement on how to measure', weeks: 1, owner: 'Me', needs: ['base'], door: 1, close: 'The CFO’s office and case management agree on what counts and what a day is worth.', risk: 'We show the CFO a result first and argue about the method after.' },
  { id: 'adt', name: 'Connection to the records system', weeks: 10, owner: 'Outside specialist', needs: ['sign'], early: 4, close: 'Patient lists, charts and notes go both ways, including the odd cases like transfers and name changes.', risk: 'We’re waiting in the hospital IT team’s line, and we don’t control it. I’d ask for a place in week one.' },
  { id: 'rules', name: 'How the case managers really work', weeks: 4, owner: 'Your operations lead, with one of you', needs: ['sign'], close: 'It’s written down and tested against ten past patients.', risk: 'We write down the official policy instead of what people do.' },
  { id: 'calls', name: 'Introductions and calling rules', weeks: 3, owner: 'Your operations lead and a lawyer', needs: ['rules'], close: 'The 20 busiest facilities know who’s calling, and we have permission to call cell phones.', risk: 'The AI calls someone’s cell phone before we have permission.', src: ['fcc', 'tcpa'] },
  { id: 'choice', name: 'Patient choice', weeks: 1, owner: 'Me', needs: ['rules'], close: 'Every patient sees the full list of facilities with quality ratings, and the chart shows they chose.', risk: 'Referral Intelligence ranks facilities by who’s likely to say yes. If patients only see the top three, the hospital could be out of line with Medicare rules.', src: ['cop'] },
  { id: 'silent', name: 'Practice run', weeks: 3, owner: 'Nurse reviewer', needs: ['adt', 'calls', 'choice', 'sec', 'ai'], close: 'The AI prepares the paperwork, case managers send it, and 150 in a row go out without a serious mistake.', risk: 'We skip it because the demo went well.' },
  { id: 'train', name: 'Staff training', weeks: 2, owner: 'Your operations lead', needs: ['adt', 'rules'], close: 'Every shift on the first units is trained, including weekends.', risk: 'Only the day shift gets trained.' },
  { id: 'live', name: 'First units go live', weeks: 1, owner: 'All of us', needs: ['silent', 'train', 'plan'], close: 'The hospital confirms it in writing. That’s also when we send the invoice.', risk: 'The whole hospital goes live at once, and there’s nothing left to compare with.' },
];

// What each person is likely to ask. These are my guesses, not quotes. show = rows of MEASURES.
export const ROLES = [
  { id: 'cfo', name: 'CFO', ask: 'Did anyone use the empty bed?', claim: '$1 to 3M in annual capacity recovered for a 200-bed hospital', show: [3], bring: 'The careful number below, next to patients waiting in the ER and transfers the hospital had to turn away. I’d agree on the value of a day before launch.', avoid: 'Savings. You say “capacity” on your website, and that’s the right word. No budget goes down because one patient left early.' },
  { id: 'cno', name: 'Chief nurse', ask: 'Did my case managers get time back, or another screen to watch?', claim: '3 to 4x increase in case manager capacity', show: [2], bring: 'Minutes spent on each placement, timed for two months before launch and two months after. No system records this, so it has to start before you go live.', avoid: 'Anything about needing fewer people.' },
  { id: 'cm', name: 'Head of case management', ask: 'What happens when the AI gets something wrong?', claim: '3 to 4x increase in case manager capacity', show: [0, 1], bring: 'How fast facilities answer, how fast the paperwork goes out, and a short list of what the AI got wrong that month and what changed.', avoid: 'Any comparison between one case manager and another.' },
  { id: 'cmo', name: 'Chief medical officer', ask: 'Are patients leaving sooner, or leaving too early?', claim: '0.5 to 1 fewer excess days per delayed placement', show: [3, 4], bring: 'Days from medically ready to leaving, with readmissions on the same page every month.', avoid: 'That readmissions are fine. There won’t be enough patients to know.' },
];
// sd and effect are in each measure's own units. They are guesses until a first hospital gives us real numbers.
export const MEASURES = [
  { name: 'How long a facility takes to answer a referral', unit: 'hours faster', sd: 24, effect: 10, who: 'Head of case management' },
  { name: 'How long it takes us to send the insurance paperwork', unit: 'hours faster', sd: 20, effect: 8, who: 'Head of case management' },
  { name: 'Case manager time on each placement', unit: 'minutes less', sd: 90, effect: 60, who: 'Chief nurse', n: 94, baseline: 2 },
  { name: 'Days from medically ready to leaving', unit: 'days fewer', sd: 3, effect: .75, who: 'CFO and chief medical officer', main: 1 },
  { name: 'Patients back within 30 days', unit: 'points', sd: 40, effect: 3, n: 94, who: 'Chief medical officer' },
];
export const NOISE = [
  { t: 'Insurers are answering faster', d: 'Since January 2026, Medicare Advantage plans have had 7 days to answer a standard request and 72 hours for an urgent one. Compare against 2025 and Sonder gets credit for that too.', src: ['pa'] },
  { t: 'Congress may speed it up more', d: 'The House passed a prior authorization bill on December 2, 2026. I found no Senate vote as of mid-December. If it becomes law partway through, waits could drop everywhere.', src: ['hr'] },
  { t: 'Some surgery patients get extra attention', d: 'Under Medicare’s TEAM program, more than 700 hospitals are now responsible for certain surgery costs for 30 days after discharge. I’d look at those patients separately.', src: ['team'] },
  { t: 'Case managers who cover both groups', d: 'If the same person works on both sets of units, the new habits spread and the difference shrinks. I’d pick units with separate staff.' },
];

export const CLAUSES = [
  { name: 'The right to measure results', call: 'Your call', saw: 'I found nothing about this in CarePort’s order.', ask: 'A year of discharge times before we start. Permission to combine results across hospitals with patient identities removed.', fall: 'The hospital pulls the numbers itself and approves each use within 15 days.', walk: 'No “before” numbers, or no combining.', why: 'I’d give up other things to get this one. No single hospital can settle your claim about shorter stays, so the early contracts all need the same wording.' },
  { name: 'When the annual fee is due', call: 'My call', saw: 'CarePort’s fee is due at go-live or on December 31, 2025, whichever comes first. The master agreement says payment is due in “thirty (45) days.”', where: 'Order p. 147, master p. 201', ask: 'At go-live, or 120 days after signing if that comes first. Payment within 30 days.', fall: 'Half at signing and half at go-live.', walk: 'Payment when the hospital “accepts” the system, with no date.', why: 'The hospital’s IT team controls when you go live. It shouldn’t also control when you get paid.', src: ['order', 'master'] },
  { name: 'Money back if results fall short', call: 'Your call', saw: 'I found no guarantee in CarePort’s order.', ask: 'None in the first year. Offer credits for things we control, like how fast we send the first referral.', fall: 'Up to 10% of the annual fee, tied to days from medically ready to leaving, measured the way we agreed.', walk: 'Any promise about the hospital’s overall length of stay or readmissions.', why: 'Placements are a small share of a hospital’s patients, so the overall average barely moves even when Sonder works.' },
  { name: 'Using data with identities removed', call: 'Your call, with a lawyer', saw: 'CarePort keeps this right after the contract ends.', where: 'Order p. 149', ask: 'The right to use it to improve the product and compare hospitals, with a plain paragraph on what trains AI and what never does.', fall: 'The hospital opts out of AI training. We keep the right to measure results.', walk: 'Losing the combined results.', why: 'Referral Intelligence only gets better with each hospital if you keep this.', src: ['order', 'deid'] },
  { name: 'How much we could owe', call: 'Your call, with a lawyer and the insurance broker', saw: 'Capped at the fees paid in the last 12 months.', where: 'Master p. 202', ask: 'The same cap, plus a higher one for a patient data breach that matches our insurance.', fall: 'Twice the annual fees for ordinary claims.', walk: 'No limit on a data breach.', why: 'I’d call the insurance broker before we answer the hospital, so we never promise more than we’re covered for.', src: ['master'] },
  { name: 'Telling the hospital about a breach', call: 'My call', saw: '“Promptly,” with details within 60 days.', where: 'Master p. 218', ask: 'Five business days after we confirm it.', fall: '72 hours after we confirm it, with updates as we learn more.', walk: '24 hours for something we only suspect.', why: 'Our own vendors have to tell us sooner than we have to tell the hospital. I’d check those contracts first.', src: ['master', 'baa'] },
  { name: 'Changing our own vendors', call: 'My call', saw: 'CarePort’s vendors have to follow the same rules on patient data.', where: 'Master p. 218', ask: 'A public list, and 30 days’ notice before we add one.', fall: 'The hospital can object and leave during that notice.', walk: 'Approval every time the AI is updated.', why: 'The AI underneath will change every few months. I’d offer to retest it on the hospital’s own cases first and share the result.', src: ['master', 'chai'] },
  { name: 'Downtime and support', call: 'My call, with engineering', saw: 'A 99.5% target, written for another WellSky product. Urgent calls answered within four hours where reasonable.', where: 'Master pp. 215 and 252', ask: '99.5%, and if the AI is down, the work goes back to the case managers within 15 minutes.', fall: 'Credits of up to 10% of a month’s fee.', walk: 'Anything better than our own vendors promise us.', why: 'If hosting, phones and AI are each up 99.9% of the time, together that’s about 99.7%. I’d do that math before we promise anything.', src: ['master'] },
  { name: 'Leaving early', call: 'My call', saw: '60 days for a serious problem. A public hospital can leave with 120 days’ notice if its budget isn’t approved.', where: 'Order p. 144, master p. 204', ask: 'A 12-month minimum. Accept the budget clause for public hospitals, with no refund.', fall: 'After the first year, 90 days’ notice for any reason.', walk: 'Leaving for any reason in the first year.', why: 'Public hospitals can’t drop the budget clause. I’d accept it and not count their second year as certain.', src: ['order', 'master'] },
];

// day = when I'd want it done
export const PLAN = [
  { day: 14, what: 'Read every contract and make one list of what we’ve promised.', done: 'Every go-live has a date for its “before” numbers' },
  { day: 45, what: 'Get the books closing within ten business days. Make sure every vendor that touches patient data has signed a HIPAA agreement. Call the 20 facilities our first hospital uses most.', done: 'You can see cash, signed and live on one page' },
  { day: 75, what: 'Line up two go-live contractors. Agree with the first hospital on how we’ll measure results.', done: 'The second hospital can reuse the first one’s checklist' },
  { day: 90, what: 'Swap my hour estimates for the real ones, then decide on the hire.', done: 'You have a yes or a no, and the hours behind it' },
];

// Akash's post lists these. What I've done, and who I'd bring in.
export const FIT = [
  { need: 'Finance', me: 'I owned our NYC office budget. I’ve also built investment cases and financial models, down to unit economics.', with: 'A part-time controller closes the books' },
  { need: 'Legal', me: 'I handled the office lease and contracting.', with: 'A healthcare lawyer reads the riskiest clauses' },
  { need: 'Compliance', me: 'This is where I’d lean on other people the most.', with: 'A part-time privacy lead and an outside auditor' },
  { need: 'People', me: 'I set up recruiting events, sourced candidates and led interviews, then onboarded and trained the people who joined.', with: 'A payroll and benefits service' },
  { need: 'Vendors', me: 'I owned these for the office too.', with: 'Nobody, I’d run these' },
  { need: 'What AI handles', me: 'I made an “Org Chart of Responsibilities and Skills” to sort what AI could do, what we could teach and when to hire. I also set up an AI-enabled project system for our practice, and built my own tools with Claude and ChatGPT.', with: 'You two, for anything near a patient' },
  { need: 'Projects nobody owns', me: 'I’ve kept 10+ client projects moving at once, with three or four engagement managers.', with: 'Your operations lead, on go-lives' },
  { need: 'Proving impact', me: 'I’ve built KPI plans, run research with physicians, patients and payers, and written seven whitepapers.', with: 'A data analyst for the “before” numbers' },
];

// Share of 471 hospital and nursing facility pairs where the facility said this was routinely missing.
export const GAPS = [['How the patient has been behaving', 67.7], ['Their situation at home', 65.7], ['Who to call after hours', 53.9], ['Mental status', 44.1], ['How much they can do on their own', 35.8]];
