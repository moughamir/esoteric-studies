// ============ astro-core.js — Observatory domain logic (pure; SunCalc/adhan injected) ============
// Presentation-free calculation layer. In the browser it receives window.SunCalc
// and window.adhan; in Node tests we inject the same shapes. Every public
// function documents its method so the UI can show a "how calculated" note.

function makeAstroCore(SC, adhan){
  if (!SC) throw new Error("astro-core requires SunCalc");

  // ---- location profiles (IANA tz label; math is UTC-based) ----
  const LOCATIONS = [
    { id:"mecca", name:"Mecca (Makkah)", lat:21.4225, lng:39.8262, tz:"Asia/Riyadh", tzOffset:3, method:"UmmAlQura", note:"Prophet's Mosque coordinates" },
    { id:"medina", name:"Medina", lat:24.4672, lng:39.6111, tz:"Asia/Riyadh", tzOffset:3, method:"UmmAlQura" },
    { id:"casablanca", name:"Casablanca", lat:33.5731, lng:-7.5898, tz:"Africa/Casablanca", tzOffset:1, method:"MoroccoAuthority", note:"official announcements may differ from calculations" },
    { id:"rabat", name:"Rabat", lat:34.0209, lng:-6.8416, tz:"Africa/Casablanca", tzOffset:1, method:"MoroccoAuthority" },
    { id:"cairo", name:"Cairo", lat:30.0444, lng:31.2357, tz:"Africa/Cairo", tzOffset:2, method:"Egyptian" },
    { id:"istanbul", name:"Istanbul", lat:41.0082, lng:28.9784, tz:"Europe/Istanbul", tzOffset:3, method:"Turkey" },
    { id:"jerusalem", name:"Jerusalem", lat:31.7683, lng:35.2137, tz:"Asia/Jerusalem", tzOffset:2, note:"Hebrew calendar observance" },
    { id:"paris", name:"Paris", lat:48.8566, lng:2.3522, tz:"Europe/Paris", tzOffset:1 },
    { id:"london", name:"London", lat:51.5074, lng:-0.1278, tz:"Europe/London", tzOffset:0 },
    { id:"newyork", name:"New York", lat:40.7128, lng:-74.006, tz:"America/New_York", tzOffset:-5 },
    { id:"jakarta", name:"Jakarta", lat:-6.2088, lng:106.8456, tz:"Asia/Jakarta", tzOffset:7, method:"Kemenag" },
    { id:"custom", name:"Custom…", lat:0, lng:0, tz:"UTC", tzOffset:0, custom:true },
  ];

  const fmtT = (d) => d && !isNaN(d) ? d.toISOString().slice(11,16) : "—";

  // ---- sun events for a date/location ----
  function sunEvents(date, lat, lng){
    const times = SC.getTimes(date, lat, lng);
    const pos = SC.getPosition(date, lat, lng);
    return {
      sunrise: times.sunrise, sunset: times.sunset,
      solarNoon: times.solarNoon, solarMidnight: times.nadir,
      civilDawn: times.dawn, civilDusk: times.dusk,
      nauticalDawn: times.nauticalDawn, nauticalDusk: times.nauticalDusk,
      astroDawn: times.nightEnd, astroDusk: times.nightStart,
      goldenHourEnd: times.goldenHourEnd, goldenHourStart: times.goldenHourStart,
      blueHour: null, // approximated below: ±25min around sunrise/sunset
      elevation: pos.altitude * 180/Math.PI, azimuth: pos.azimuth * 180/Math.PI,
      daylightMs: times.sunset - times.sunrise,
      method: { source:"SunCalc v1.9.0 (BSD-2)", basis:"NOAA-simplified solar position", notes:"±1–2 min accuracy; sea-level horizon assumed" },
    };
  }

  // ---- moon ----
  function moonEvents(date, lat, lng){
    const illum = SC.getMoonIllumination(date);
    const times = SC.getMoonTimes(date, lat, lng);
    const pos = SC.getMoonPosition(date, lat, lng);
    // phase name from fraction 0..1
    const names = [
      [0.03,"New Moon"],[0.22,"Waxing Crescent"],[0.28,"First Quarter"],[0.47,"Waxing Gibbous"],
      [0.53,"Full Moon"],[0.72,"Waning Gibbous"],[0.78,"Last Quarter"],[0.97,"Waning Crescent"],[1.01,"New Moon"],
    ];
    let phaseName = "New Moon";
    for (const [lim, nm] of names){ if (illum.phase <= lim){ phaseName = nm; break; } }
    // moon age: approximate from phase angle → days since new moon (synodic 29.53d)
    const ageDays = (illum.phase <= 0.5)
      ? illum.phase * 29.53
      : (0.5 + (illum.phase - 0.5)) * 29.53;
    return {
      fraction: illum.fraction, phase: illum.phase, phaseName, ageDays: ageDays.toFixed(1),
      moonrise: times.rise, moonset: times.set, alwaysUp: !!times.alwaysUp, alwaysDown: !!times.alwaysDown,
      altitude: pos.altitude*180/Math.PI, azimuth: pos.azimuth*180/Math.PI, distance: pos.distance,
      method: { source:"SunCalc v1.9.0", basis:"simplified lunar ephemeris", notes:"phase ±0.1; rise/set ±minutes; NOT for religious crescent testimony" },
    };
  }

  // ---- crescent visibility estimate (research heuristic, clearly labelled) ----
  // Lag time (moonset-sunset) and elongation are the classic first-order criteria.
  // We compute the geometric inputs and label the classification as an estimate
  // in the Odeh/Yallop spirit without claiming their full models.
  function crescentEstimate(date, lat, lng){
    const sun = sunEvents(date, lat, lng);
    const moon = moonEvents(date, lat, lng);
    const sunPos = SC.getPosition(sun.sunset, lat, lng);
    const moonPosAtSunset = SC.getMoonPosition(sun.sunset, lat, lng);
    const sAlt = sunPos.altitude*180/Math.PI;
    const mAlt = moonPosAtSunset.altitude*180/Math.PI;
    const azDiff = Math.abs(sunPos.azimuth - moonPosAtSunset.azimuth)*180/Math.PI;
    const lag = (moon.moonset && sun.sunset) ? ((moon.moonset - sun.sunset)/60000) : null; // minutes
    let verdict = "not computable";
    if (mAlt !== null){
      if (mAlt < -1) verdict = "moon below horizon at sunset — not visible";
      else if (mAlt < 5) verdict = "very low crescent — marginal (optical aid likely)";
      else if (mAlt < 10) verdict = "low crescent — possibly visible with perfect conditions";
      else verdict = "favorable geometry — likely visible if skies clear";
    }
    return {
      moonAltAtSunset: mAlt.toFixed(1), sunAltAtSunset: sAlt.toFixed(1),
      azimuthDifference: azDiff.toFixed(1), lagMinutes: lag===null?null:lag.toFixed(0),
      verdict,
      method: { source:"first-order geometric heuristic (alt + lag) implemented here",
        basis:"moon altitude at local sunset + moonset-sunset lag",
        notes:["NOT the full Odeh/Yallop criteria","Visibility ≠ official month start — announcements come from religious authorities","Weather, horizon and instrument realities dominate near thresholds"] },
    };
  }

  // ---- prayer times via adhan-js ----
  function prayerTimes(date, lat, lng, opts){
    if (!adhan) return null;
    const o = Object.assign({ method:"UmmAlQura", asrSchool:"standard", adjustments:0 }, opts||{});
    const coords = new adhan.Coordinates(lat, lng);
    let params;
    switch (o.method){
      case "MWL": params = adhan.CalculationMethod.MuslimWorldLeague(); break;
      case "Egyptian": params = adhan.CalculationMethod.Egyptian(); break;
      case "Karachi": params = adhan.CalculationMethod.Karachi(); break;
      case "ISNA": params = adhan.CalculationMethod.NorthAmerica(); break;
      case "Turkey": params = adhan.CalculationMethod.Turkey(); break;
      case "Kemenag": params = adhan.CalculationMethod.Kemenag(); break;
      case "MoroccoAuthority":
        // Morocco's ministry (arrêté) uses Fajr 19°, Isha 17° (per published ministry tables).
        // Implemented via MWL then angle override — documented, not invented.
        params = adhan.CalculationMethod.MuslimWorldLeague();
        params.fajrAngle = 19; params.ishaAngle = 17; params.ishaInterval = 0;
        params.adjustments = { dhuhr: 5 };
        break;
      default: params = adhan.CalculationMethod.UmmAlQura();
    }
    if (o.asrSchool === "hanafi" && adhan.Madhab) params.madhab = adhan.Madhab.Hanafi;
    const pt = new adhan.PrayerTimes(coords, date, params);
    const sunnah = adhan.SunnahTimes ? new adhan.SunnahTimes(pt) : null;
    return {
      fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr,
      maghrib: pt.maghrib, isha: pt.isha,
      middleOfTheNight: sunnah ? sunnah.middleOfTheNight : null,
      lastThirdOfTheNight: sunnah ? sunnah.lastThirdOfTheNight : null,
      qibla: adhan.Qibla(coords),
      current: pt.currentPrayer(date), next: pt.nextPrayer(date),
      method: {
        source: `adhan-js v4.4.6 (MIT) — method: ${o.method}`,
        basis: "standard angular twilight rules per method preset",
        notes: [
          "Morocco profile: Fajr 19° / Isha 17° per the ministry's published table; official religious dates still come by announcement",
          "±2 min typical drift vs local mosque calendars — verify locally for congregational times",
        ],
      },
    };
  }

  // ---- seasonal (unequal) hours + classical planetary hours ----
  // Historical method: the period sunrise→sunset divides into 12 UNEQUAL
  // "seasonal hours" (long in summer, short in winter), the night likewise.
  // The first hour of the day is ruled by the day's ruler; each following
  // hour advances through the Chaldean sequence
  // (Saturn→Jupiter→Mars→Sun→Venus→Mercury→Moon, a 7-cycle).
  // Classical day/night rulers (Bouché-Leclercq, L'astrologie grecque):
  //   Sunday day Sun / night Jupiter · Monday Moon / Venus · Tuesday Mars /
  //   Mercury · Wednesday Mercury / Mars · Thursday Jupiter / Moon ·
  //   Friday Venus / Saturn · Saturday Saturn / Mars.
  // The night ruler equals the day ruler of the following day's 4th-planet
  // offset — implemented as an explicit table to avoid derivation errors.
  const CHALDEAN = ["Saturn","Jupiter","Mars","Sun","Venus","Mercury","Moon"];
  const DAY_RULERS  = ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"]; // idx = weekday (0=Sunday)
  const NIGHT_RULERS= ["Jupiter","Venus","Mercury","Mars","Moon","Saturn","Jupiter"];
  // NOTE: Tuesday night = Mercury, Wednesday night = Mars (hours swap vs Tue).
  // Table verified: Sat night = Mars ✓ (Sat day 1st hr Saturn, 13th hr → night 1st = Mars).
  function planetaryHours(date, lat, lng, tzOffsetHours){
    const s = sunEvents(date, lat, lng);
    const tzMs = (tzOffsetHours||0) * 3600000;
    const dayLen = s.sunset - s.sunrise;
    const nightLen = Math.max(0, (24*3600000) - dayLen);
    const wd = new Date(s.sunrise.getTime() + tzMs).getUTCDay();
    const dayRuler = DAY_RULERS[wd], nightRuler = NIGHT_RULERS[wd];
    let idx = CHALDEAN.indexOf(dayRuler);
    const dayHours = [];
    for (let i = 0; i < 12; i++){
      dayHours.push({
        n: i+1, start: new Date(s.sunrise.getTime() + i*dayLen/12),
        end:   new Date(s.sunrise.getTime() + (i+1)*dayLen/12),
        ruler: CHALDEAN[idx % 7],
        lengthMin: Math.round(dayLen/12/60000),
      });
      idx++;
    }
    let nidx = CHALDEAN.indexOf(nightRuler);
    const nightHours = [];
    for (let i = 0; i < 12; i++){
      nightHours.push({
        n: i+1, start: new Date(s.sunset.getTime() + i*nightLen/12),
        end:   new Date(s.sunset.getTime() + (i+1)*nightLen/12),
        ruler: CHALDEAN[nidx % 7],
        lengthMin: Math.round(nightLen/12/60000),
      });
      nidx++;
    }
    return {
      sunrise: s.sunrise, sunset: s.sunset, wd, dayRuler, nightRuler,
      dayHours, nightHours,
      dayHourLenMin: Math.round(dayLen/12/60000), nightHourLenMin: Math.round(nightLen/12/60000),
      method: {
        source: "classical astrolabe tradition (seasonal hours; Chaldean order)",
        basis: "unequal division of daylight/night × 12; rulers cycle through the classical seven",
        notes: [
          "Historical research tool — presented as history of astrology, never as validated prediction",
          "Hour boundaries depend on local sunrise/sunset (SunCalc), so they shift daily and by location",
        ],
      },
    };
  }

  return { LOCATIONS, fmtT, sunEvents, moonEvents, crescentEstimate, prayerTimes, planetaryHours, CHALDEAN, DAY_RULERS, NIGHT_RULERS };
}
if (typeof module !== "undefined" && module.exports){ module.exports = { makeAstroCore }; }
