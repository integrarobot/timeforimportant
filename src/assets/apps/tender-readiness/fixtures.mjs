// Original synthetic fixtures. CC BY 4.0. No statutory rule or real tender is encoded.
export const VERSION='0.1.0';
export const CASE_ID='SAMPLE-ES-AST-01';
export const CONTEXT={country:'Spain',territory:'Asturias (synthetic sample)',regime:'Fictional Spain-like procedure 1.0',portal:'Embedded fictional buyer profile'};
export const SOURCES={
 notice:{id:'notice',kind:'notice',version:1,issued:'2026-01-02 (fictional)',checkedAt:'Embedded fixture review: 2026-12-10',location:'sources.html#notice',title:'Fictional closed buyer notice',text:'SAMPLE-ES-AST-01. Sample Regional Works Authority (fictional). Historical closed demonstration. Lot L1: roof survey. Lot L2: lifting works. Only the lot(s) explicitly selected belong in the matrix. Buyer country Spain; territory Asturias. Governing sample procedure: Fictional Spain-like procedure 1.0. Buyer portal: Embedded fictional buyer profile. Currency EUR. Language English for the sample; no inference from language or domain.'},
 rules:{id:'rules',kind:'specification',version:1,issued:'2026-01-02 (fictional)',checkedAt:'Embedded fixture review: 2026-12-10',location:'sources.html#rules',title:'Manually extracted fictional specification v1',text:'§C1 (common): organisation declaration draft. §L1.1: Lot L1 method statement. §L1.2: Lot L1 delivery schedule. §L1.3: Lot L1 reference pack. §L1.4: Lot L1 cost schedule. §L2.1: Lot L2 lifting equipment inventory. §D1 (common): deadline raw text 15 January 2026, 12:00. Timezone not stated here. All requirements concern bid preparation in this fixture, not a later evidence stage. No real legal form equivalence is asserted.'},
 timezone:{id:'timezone',kind:'clarification',version:1,issued:'2026-01-03 (fictional)',checkedAt:'Embedded fixture review: 2026-12-10',location:'sources.html#timezone',title:'Fictional buyer clarification TZ1',text:'For SAMPLE-ES-AST-01 §D1 only: the sample buyer verifies Europe/Madrid, UTC+01:00 for the January 2026 deadline. This is separate evidence; the timezone must not be inferred from Spain, language or a national default.'},
 amendment:{id:'amendment',kind:'amendment',version:2,issued:'2026-01-07 (fictional)',checkedAt:'Embedded fixture review: 2026-12-10',location:'sources.html#amendment',title:'Fictional amendment A2 — one changed requirement',text:'SAMPLE-ES-AST-01, amendment A2 §D1, page 1: replace the deadline with 20 January 2026, 12:00 Europe/Madrid (UTC+01:00). All other requirements, stages and lots remain unchanged. The deadline review must reopen; unaffected requirement IDs and checks remain. This is a fictional amendment, not a VIPASA document.'},
 conflict:{id:'conflict',kind:'clarification',version:2,issued:'2026-01-07 (fictional)',checkedAt:'Embedded fixture review: 2026-12-10',location:'sources.html#conflict',title:'Fictional conflicting clarification B2',text:'SAMPLE-ES-AST-01 §D1, page 1: an alternative simultaneous source says 21 January 2026, 12:00 Europe/Madrid (UTC+01:00). This conflicts with A2. A reviewer must choose the governing source and record a reason; the app must not infer precedence.'}
};
export const REQUIREMENTS=[
 {id:'C-DECL',lot:'common',text:'Organisation declaration draft',source:'rules',section:'§C1',page:'1',stage:'bid preparation',evidence:'E-DECL'},
 {id:'L1-METHOD',lot:'L1',text:'Roof survey method statement',source:'rules',section:'§L1.1',page:'1',stage:'bid preparation',evidence:'E-METHOD'},
 {id:'L1-SCHEDULE',lot:'L1',text:'Roof survey delivery schedule',source:'rules',section:'§L1.2',page:'1',stage:'bid preparation',evidence:'E-SCHEDULE'},
 {id:'L1-REF',lot:'L1',text:'Roof survey reference pack',source:'rules',section:'§L1.3',page:'1',stage:'bid preparation',evidence:'E-REF'},
 {id:'L1-COST',lot:'L1',text:'Roof survey cost schedule',source:'rules',section:'§L1.4',page:'1',stage:'bid preparation',evidence:'E-COST'},
 {id:'L2-PLANT',lot:'L2',text:'Lifting equipment inventory — L2 only',source:'rules',section:'§L2.1',page:'1',stage:'bid preparation',evidence:'E-PLANT'},
 {id:'D-DEADLINE',lot:'common',text:'Buyer deadline and verified timezone',source:'rules',section:'§D1',page:'1',stage:'bid preparation',evidence:null}
];
export const EVIDENCE={
 'E-DECL':{id:'E-DECL',status:'readable',version:1,location:'sources.html#bidder',section:'§E1',text:'Fictional organisation declaration draft; supplied in this fixture. Not a signed certificate.'},
 'E-METHOD':{id:'E-METHOD',status:'readable',version:1,location:'sources.html#bidder',section:'§E2',text:'Fictional roof survey method statement, L1 only.'},
 'E-SCHEDULE':{id:'E-SCHEDULE',status:'readable',version:1,location:'sources.html#bidder',section:'§E3',text:'Fictional delivery schedule, L1 only.'},
 'E-REF':{id:'E-REF',status:'missing',version:1,location:'sources.html#bidder',section:'§E4',text:'Reference pack deliberately omitted. Independent open gap.'},
 'E-COST':{id:'E-COST',status:'unreadable',version:1,location:'sources.html#bidder',section:'§E5',text:'Cost schedule deliberately unreadable. No text extraction or PDF parsing was attempted.'},
 'E-PLANT':{id:'E-PLANT',status:'readable',version:1,location:'sources.html#bidder',section:'§E6',text:'Fictional lifting inventory, L2 only; never evidence for L1.'}
};
export const PACKETS={
 baseline:{id:'baseline',caseId:CASE_ID,version:1,source:'rules',deadline:'15 January 2026, 12:00',zone:null},
 amendment:{id:'amendment',caseId:CASE_ID,version:2,source:'amendment',deadline:'20 January 2026, 12:00 Europe/Madrid (UTC+01:00)',zone:'Europe/Madrid'},
 conflict:{id:'conflict',caseId:CASE_ID,version:2,source:'conflict',deadline:'21 January 2026, 12:00 Europe/Madrid (UTC+01:00)',zone:'Europe/Madrid'}
};
