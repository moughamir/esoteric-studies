#!/usr/bin/env node
// test-webapp.js — 19 checks: calendar anchors, cycle properties, astronomy, data integrity
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'web-src', 'cal-core.js'));
const { makeAstroCore } = require(path.join(ROOT, 'web-src', 'astro-core.js'));
const SC = require(path.join(ROOT, 'web-src', 'libs', 'suncalc.js'));
const adhan = require(path.join(ROOT, 'web-src', 'libs', 'adhan.umd.js'));
const N = require(path.join(ROOT, 'web-src', 'numerology.js'));
const D = require(path.join(ROOT, 'web-src', 'data-hijri.js'));
let p=0,f=0; const T=(n,c)=>{ c?p++:f++; console.log((c?'✓':'✗')+' '+n); };
// calendars
T('tabular 1/1/1 → 622-07-19', C.jdnToIsoDate(C.tabularHijriToJdn(1,1,1))==='0622-07-19');
T('hebrew NY 5784 = 2023-09-16', C.jdnToIsoDate(C.hebrewNewYearExact(5784))==='2023-09-16');
T('hebrew NY 5785 = 2024-10-03', C.jdnToIsoDate(C.hebrewNewYearExact(5785))==='2024-10-03');
T('Hanukkah 5787 = 2026-12-05', C.jdnToIsoDate(C.hebrewToJdnFull(5787,9,25))==='2026-12-05');
T('1 Nisan 5784 = 2024-04-09', C.jdnToIsoDate(C.hebrewToJdnFull(5784,1,1))==='2024-04-09');
T('hebrew 5787 is leap', C.hebrewLeap(5787)===true);
const j=C.gregToJdn(2026,12,14); const u=C.uaqFromJdn(j);
T('uaq today = 1448 AH', u && u.y===1448);
const alk=C.makeAlKhuzaModel();
T('alk leap years in cycle = 7', [...Array(19)].filter((_,i)=>alk.isLeap(i+1)).length===7);
T('alk Safar al-Awwal in leap month 2', alk.monthNames(3)[1]==='Safar al-Awwal');
T('alk 19y ≈ Metonic 6939d ±', Math.abs(alk.toJdn(20,1,1)-alk.toJdn(1,1,1)-6939)<4);
// astro
const A=makeAstroCore(SC,adhan);
const pt=A.prayerTimes(new Date('2026-12-14T10:00:00Z'),33.5731,-7.5898,{method:'MoroccoAuthority'});
T('Casablanca qibla ~94°', Math.round(pt.qibla)===94);
T('maghrib after asr', pt.maghrib>pt.asr);
const ph=A.planetaryHours(new Date('2026-12-14T10:00:00Z'),21.4225,39.8262,3);
T('24 planetary hours', ph.dayHours.length===12&&ph.nightHours.length===12);
// numerology
T('abjad basmala 786', N.abjadValue('بسم الله الرحمن الرحيم').total===786);
T('gematria עץ חיים 228', N.gematriaValue('עץ חיים').total===228);
// data
T('TOC 22 chapters', D.HIJRI_TOC.length===22);
T('evidence 18 items', D.EVIDENCE_REGISTRY.length===18);
T('all evidence have page refs', D.EVIDENCE_REGISTRY.every(e=>e.printedPage>0));
T('book attribution preserved', D.HIJRI_BOOK.attributionCondition.includes('citing this source'));
console.log(`\n${p} passed, ${f} failed`); process.exit(f?1:0);
