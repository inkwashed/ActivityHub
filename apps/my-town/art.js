/* Original schematic landmarks; no textbook artwork is embedded. */
(() => {
 const symbols=['⌂','tree','book','columns','H','BUS','rail','P','F','〒','book','fork','cart','castle','gate','temple','cross','fish','ball','paw','wheel','24','school','school'];
 function icon(name,{map=false}={}){const i=window.TownModel.places.indexOf(name),symbol=symbols[i],color=['#d98770','#85ab86','#759fb6','#b29bc1','#e3bb6a'][i%5];let detail='';
 // House silhouette stays readable in the small map and palette thumbnails.
 if(name==='house')return wrap('<path d="M67 31V14h12v29" fill="#c68b6b"/><path d="M20 43v43h60V43L50 19Z" fill="#f1dfb4"/><path d="M10 44L50 12l40 32-6 7-34-27-34 27Z" fill="#c66b57"/><rect x="28" y="49" width="17" height="17" rx="1.5" fill="#b7dce0"/><path d="M36.5 49v17M28 57.5h17" stroke-width="1.7"/><rect x="56" y="49" width="15" height="37" rx="2" fill="#a77c5d"/><circle cx="60" cy="68" r="1.6" fill="#fff4cf" stroke="none"/><path d="M52 87h23M16 87h32"/><path d="M23 70h25" stroke="#85ab86" stroke-width="4"/>');
 // A small landscape rather than a building: open lawn, path and seating.
 if(symbol==='tree')return wrap('<rect x="9" y="43" width="82" height="44" rx="12" fill="#b7ce9c"/><path d="M45 85c-16-12 22-19 8-40" stroke="#f5e4be" stroke-width="11"/><path d="M27 39v24M74 34v20" stroke="#8a6c4e" stroke-width="5"/><path d="M13 35c-5-8 1-17 8-17 2-10 16-10 19 0 10 2 12 16 3 21-5 8-17 8-22 2-5 1-8-2-8-6Z" fill="#85ab86"/><path d="M63 18c3-9 16-9 19 0 9 4 9 16 1 20-8 7-22 2-23-7-2-5-1-10 3-13Z" fill="#9fbc7d"/><rect x="63" y="59" width="22" height="8" rx="1.5" fill="#c68b6b"/><path d="M62 71h24M66 67v12M82 67v12"/><path d="M18 75l2-5 3 5M30 81l2-4 3 4" stroke="#739465" stroke-width="1.7"/>');
 // Library: broad wings, raised central entrance and an open-book sign.
 if(name==='library')return wrap('<path d="M10 36h80v47H10Z" fill="#a7c3cc"/><path d="M8 31h84v7H8Z" fill="#759fb6"/><path d="M31 24h38v59H31Z" fill="#f1dfb4"/><path d="M27 24L50 12l23 12v5H27Z" fill="#759fb6"/><path d="M37 35q7-3 13 1 6-4 13-1v16q-7-3-13 1-6-4-13-1Z" fill="#fffefa"/><path d="M50 36v16" stroke-width="1.7"/><rect x="17" y="46" width="8" height="25" rx="2" fill="#dceef0"/><rect x="75" y="46" width="8" height="25" rx="2" fill="#dceef0"/><path d="M17 58h8M75 58h8" stroke-width="1.7"/><path d="M40 82V61h20v21" fill="#759fb6"/><path d="M50 61v21M46 70v4M54 70v4" stroke-width="1.7"/><path d="M35 83h30v5H35Z" fill="#d9d6c6"/><path d="M29 89h42"/>');
 // Classical museum portico: the columns form the building itself.
 if(name==='museum')return wrap('<path d="M17 34h66v43H17Z" fill="#c6b393"/><path d="M44 76V56a6 6 0 0 1 12 0v20" fill="#807562"/><path d="M10 29L50 10l40 19v6H10Z" fill="#e3d3b3"/><path d="M29 26l21-10 21 10Z" fill="#c6b393" stroke-width="1.7"/><path d="M14 35h72v6H14Z" fill="#f2e5ca"/><g fill="#f2e5ca"><path d="M20 41h9v36h-9Z M37 41h9v36h-9Z M54 41h9v36h-9Z M71 41h9v36h-9Z"/></g><path d="M18 77h13M35 77h13M52 77h13M69 77h13"/><path d="M14 77h72v6H14Z" fill="#e3d3b3"/><path d="M9 83h82v6H9Z" fill="#d3c2a2"/>');
 // Hospital: three floors, white facade and a prominent medical sign.
 if(name==='hospital')return wrap('<rect x="14" y="13" width="72" height="74" rx="2" fill="#fffefa"/><path d="M12 13h76"/><path d="M46 18h8v6h6v8h-6v6h-8v-6h-6v-8h6Z" fill="#cf615c" stroke="none"/><g fill="#b7dce0" stroke-width="1.7"><rect x="23" y="22" width="10" height="12" rx="1"/><rect x="67" y="22" width="10" height="12" rx="1"/><rect x="23" y="45" width="10" height="12" rx="1"/><rect x="45" y="45" width="10" height="12" rx="1"/><rect x="67" y="45" width="10" height="12" rx="1"/><rect x="23" y="68" width="10" height="12" rx="1"/><rect x="67" y="68" width="10" height="12" rx="1"/></g><path d="M40 87V70h20v17" fill="#b7dce0"/><path d="M50 71v16" stroke-width="1.7"/><path d="M37 65h26v5H37Z" fill="#759fb6"/><path d="M11 88h78"/>');
 // Bus stop: shaded seating with a separate sign and timetable.
 if(name==='bus stop')return wrap('<path d="M12 35h48v47H12Z" fill="#dceef0"/><path d="M10 84V34M62 84V34"/><path d="M7 34l7-13h44l8 13Z" fill="#759fb6"/><path d="M16 58h40v9H16Z" fill="#c68b6b"/><path d="M15 72h42M20 67v15M52 67v15"/><path d="M79 37v48M70 87h18"/><rect x="68" y="12" width="23" height="28" rx="5" fill="#f1dfb4"/><rect x="73" y="17" width="13" height="16" rx="3" fill="#fffefa" stroke-width="1.7"/><path d="M73 25h13M75 33v3M84 33v3" stroke-width="1.7"/><circle cx="76" cy="29" r="1" fill="#31483f" stroke="none"/><circle cx="83" cy="29" r="1" fill="#31483f" stroke="none"/><rect x="71" y="45" width="17" height="24" rx="2" fill="#fffefa" stroke-width="1.7"/><path d="M75 51h9M75 56h9M75 61h9" stroke-width="1.7"/><path d="M7 87h58"/>');
 // Map stations sit on the same ground line as other buildings; palette tracks keep their cue.
 if(name==='station')return wrap('<g data-part="station-building"'+(map?' transform="translate(0 12)"':'')+'><path d="M15 32h70v38H15Z" fill="#e8d9ba"/><path d="M10 32l9-12h62l9 12Z" fill="#759b87"/><path d="M36 16h28v54H36Z" fill="#f4e9cf"/><path d="M32 17L50 8l18 9Z" fill="#759b87"/><circle cx="50" cy="27" r="7" fill="#fffefa"/><path d="M50 23v4h4" stroke-width="1.7"/><path d="M43 69V48a7 7 0 0 1 14 0v21" fill="#759fb6"/><path d="M50 49v20" stroke-width="1.7"/><g fill="#b7dce0" stroke-width="1.7"><rect x="21" y="41" width="9" height="15" rx="1"/><rect x="70" y="41" width="9" height="15" rx="1"/></g><path d="M10 70h80v5H10Z" fill="#c7c7b7"/></g>'+(map?'':'<g data-part="station-track"><path d="M16 79v13M29 79v13M42 79v13M55 79v13M68 79v13M81 79v13" stroke="#9e8063" stroke-width="4"/><path d="M7 82h86M7 89h86" stroke-width="2.5"/></g>')+'');
 // Familiar Japanese neighborhood police box, readable at map scale.
 if(name==='police station')return wrap('<rect x="17" y="28" width="66" height="58" rx="2" fill="#fffefa"/><path d="M12 24h76v8H12Z" fill="#759fb6"/><path d="M44 23v-6a6 6 0 0 1 12 0v6" fill="#cf615c"/><path d="M41 24h18"/><path d="M50 36l3 5 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1Z" fill="#e3bb6a" stroke-width="1.7"/><text x="50" y="64" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="bold" letter-spacing="1" fill="#31483f" stroke="none">KOBAN</text><rect x="24" y="69" width="20" height="13" rx="1" fill="#b7dce0" stroke-width="1.7"/><path d="M34 69v13" stroke-width="1.7"/><path d="M55 86V69h18v17" fill="#b7dce0"/><path d="M64 70v16" stroke-width="1.7"/><path d="M14 88h72"/>');
 // Fire station: open garage frames a front-facing engine.
 if(name==='fire station')return wrap('<rect x="12" y="24" width="76" height="62" rx="2" fill="#eadac1"/><path d="M9 19h82v9H9Z" fill="#c66b57"/><path d="M20 86V39h44v47" fill="#6c796f"/><path d="M18 35h48v6H18Z" fill="#fffefa"/><rect x="72" y="38" width="9" height="14" rx="1" fill="#b7dce0" stroke-width="1.7"/><path d="M72 85V64h9v21" fill="#a77c5d" stroke-width="1.7"/><g data-part="fire-engine"><path d="M29 81v6M55 81v6" stroke-width="6"/><rect x="26" y="48" width="32" height="35" rx="5" fill="#cf615c"/><path d="M31 48v-5h8v5M45 48v-5h8v5" fill="#e48673" stroke-width="1.7"/><rect x="30" y="53" width="24" height="12" rx="2" fill="#b7dce0" stroke-width="1.7"/><path d="M42 53v12" stroke-width="1.7"/><rect x="36" y="70" width="12" height="7" rx="1" fill="#d9d6c6" stroke-width="1.7"/><circle cx="31" cy="73" r="2.5" fill="#fff4cf" stroke="none"/><circle cx="53" cy="73" r="2.5" fill="#fff4cf" stroke="none"/><path d="M26 81h32" stroke="#d9d6c6" stroke-width="3"/></g><path d="M9 89h82"/>');
 // Japanese post office: postal mark and a red street-side collection box.
 if(name==='post office')return wrap('<rect x="10" y="24" width="66" height="60" rx="2" fill="#fffefa"/><path d="M7 19h72v9H7Z" fill="#cf615c"/><path d="M33 36h20M33 43h20M43 43v12" stroke="#cf615c" stroke-width="4" stroke-linecap="butt"/><rect x="17" y="61" width="23" height="16" rx="1" fill="#b7dce0" stroke-width="1.7"/><path d="M28.5 61v16" stroke-width="1.7"/><path d="M48 84V61h20v23" fill="#b7dce0"/><path d="M58 62v22" stroke-width="1.7"/><path d="M45 58h26" stroke="#cf615c" stroke-width="3"/><path d="M81 76v11M74 88h16"/><rect x="71" y="50" width="20" height="27" rx="3" fill="#cf615c"/><path d="M75 57h12" stroke-width="2"/><path d="M77 63h8M77 67h8M81 67v6" stroke="#fffefa" stroke-width="1.7" stroke-linecap="butt"/><path d="M7 87h62"/>');
 // Modern bookshop: broad glazed display, deep-green fascia and open-book sign.
 if(name==='bookstore')return wrap('<rect x="10" y="19" width="80" height="66" rx="2" fill="#e8d9ba"/><path d="M8 16h84v25H8Z" fill="#41705a"/><path d="M37 22q7-3 13 1 6-4 13-1v12q-7-3-13 1-6-4-13-1Z" fill="#fffefa" stroke="#dce5d3" stroke-width="1.7"/><path d="M50 23v12" stroke="#41705a" stroke-width="1.7"/><rect x="16" y="47" width="43" height="30" rx="1" fill="#dceef0"/><path d="M66 85V47h17v38" fill="#b7dce0"/><path d="M70 63v7" stroke-width="1.7"/><g stroke-width="1.5"><path d="M21 70V57h6v13" fill="#c66b57"/><path d="M28 70V54h7v16" fill="#e3bb6a"/><path d="M36 70V58h6v12" fill="#759fb6"/><path d="M45 70l-3-13 6-1 3 14" fill="#85ab86"/></g><path d="M19 71h36M38 47v7" stroke-width="1.7"/><path d="M13 81h49" stroke="#41705a" stroke-width="4"/><path d="M7 88h86"/>');
 // Cafe-style restaurant with striped awning and outdoor seating.
 if(name==='restaurant')return wrap('<rect x="12" y="20" width="68" height="65" rx="2" fill="#f1dfb4"/><path d="M10 17h72v14H10Z" fill="#c66b57"/><g stroke="#fffefa" stroke-width="1.7"><path d="M39 20v8M36 20v4h6v-4M52 20v8M52 20q-5 3 0 4"/></g><rect x="19" y="45" width="29" height="27" rx="2" fill="#b7dce0"/><path d="M33.5 45v27" stroke-width="1.7"/><path d="M57 85V45h16v40" fill="#a77c5d"/><rect x="60" y="49" width="10" height="17" rx="1" fill="#b7dce0" stroke-width="1.7"/><path d="M12 31h68l5 11H7Z" fill="#fffefa"/><path d="M16 31h9l-2 11H12Z M35 31h9v11H34Z M54 31h9l2 11H54Z M72 31h8l5 11H75Z" fill="#c66b57" stroke="none"/><path d="M7 42h78"/><path d="M0 88h85"/><g data-part="cafe-table" transform="translate(92 0) scale(-1 1)"><path d="M74 72v15M68 88h12M54 76v10M54 80h9v7M91 76v10M84 80h7M84 80v7"/><ellipse cx="74" cy="72" rx="14" ry="4" fill="#c68b6b"/><path d="M70 65h6v5h-6Z M76 66h3v3h-3" fill="#fffefa" stroke-width="1.5"/></g>');
 // Broad Japanese neighborhood supermarket with a bold fascia and produce stand.
 if(name==='supermarket')return wrap('<rect x="7" y="31" width="86" height="53" rx="2" fill="#fffefa"/><path d="M5 17h90v23H5Z" fill="#cf615c"/><path d="M9 40h82v5H9Z" fill="#e3bb6a"/><g stroke="#fffefa" stroke-width="2" fill="none"><path d="M36 23h5l3 10h15l4-8H42"/><circle cx="47" cy="36" r="1" fill="#fffefa" stroke="none"/><circle cx="57" cy="36" r="1" fill="#fffefa" stroke="none"/></g><rect x="13" y="50" width="24" height="25" rx="1" fill="#b7dce0"/><rect x="65" y="50" width="22" height="25" rx="1" fill="#b7dce0"/><path d="M43 84V50h16v34" fill="#dceef0"/><path d="M51 50v34M25 50v25M76 50v25" stroke-width="1.7"/><path d="M46 67h2M54 67h2" stroke-width="1.7"/><g data-part="produce-stand"><path d="M11 77h25v10H11Z" fill="#c68b6b"/><g stroke-width="1.5"><circle cx="16" cy="75" r="4" fill="#85ab86"/><circle cx="24" cy="74" r="4" fill="#9fbc7d"/><circle cx="31" cy="76" r="3.5" fill="#e3bb6a"/></g><path d="M12 80h23" stroke-width="1.7"/></g><path d="M5 89h90"/>');
 // Japanese castle keep: tiered tiled roofs above a sloped stone foundation.
 if(name==='castle')return wrap('<path d="M22 70h56l10 19H12Z" fill="#b5b5a4"/><path d="M19 81h62M32 72l-3 9M61 81l3 8M44 81v8" stroke="#7e8c7c" stroke-width="1.7"/><path d="M23 49h54v22H23Z" fill="#fffefa"/><path d="M30 31h40v21H30Z" fill="#fffefa"/><path d="M38 15h24v19H38Z" fill="#fffefa"/><path d="M31 18q9-2 19-11 10 9 19 11l-3 4H34Z" fill="#627b78"/><path d="M22 36q12-3 17-11h22q5 8 17 11l-3 4H25Z" fill="#627b78"/><path d="M13 55q14-3 20-12h34q6 9 20 12l-3 4H16Z" fill="#627b78"/><path d="M44 71v-8h12v8" fill="#627b78"/><path d="M32 63v5M37 63v5M63 63v5M68 63v5M38 43v5M43 43v5M57 43v5M62 43v5M46 25v5M54 25v5" stroke-width="2"/>');
 // Broad blue-glass aquarium with a wave-like roof and fish emblem.
 // Neighborhood convenience store with striped fascia and 24-hour sign.
 if(name==='convenience store')return wrap('<rect x="10" y="27" width="80" height="58" rx="2" fill="#fffefa"/><path d="M8 23h84v20H8Z" fill="#fffefa"/><path d="M9 24h82v5H9Z" fill="#85ab86" stroke="none"/><path d="M9 37h82v5H9Z" fill="#759fb6" stroke="none"/><rect x="34" y="14" width="32" height="22" rx="4" fill="#fffefa"/><text x="50" y="29" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" font-weight="bold" fill="#31483f" stroke="none">24h</text><rect x="16" y="49" width="36" height="27" rx="1" fill="#b7dce0"/><path d="M34 49v27" stroke-width="1.7"/><path d="M60 85V49h23v36" fill="#dceef0"/><path d="M71.5 49v36M67 65v5M76 65v5" stroke-width="1.7"/><path d="M20 69h10M38 69h10" stroke="#fffefa" stroke-width="3"/><path d="M21 59h3v7h-3Z M27 57h3v9h-3Z" fill="#e3bb6a" stroke="none"/><path d="M38 60h4v6h-4Z M44 58h4v8h-4Z" fill="#cf615c" stroke="none"/><path d="M13 81h42" stroke="#85ab86" stroke-width="4"/><path d="M7 89h86"/>');
 // Elementary school: classroom wings around a clock and central entrance.
 if(name==='elementary school')return wrap('<path d="M9 31h82v54H9Z" fill="#f1dfb4"/><path d="M6 26h88v7H6Z" fill="#c66b57"/><path d="M37 20h26v65H37Z" fill="#fffefa"/><path d="M34 16h32v7H34Z" fill="#c66b57"/><circle cx="50" cy="35" r="9" fill="#fffefa"/><path d="M50 29v6h5" stroke-width="1.7"/><g fill="#b7dce0" stroke-width="1.7"><rect x="15" y="41" width="7" height="11" rx="1"/><rect x="26" y="41" width="7" height="11" rx="1"/><rect x="67" y="41" width="7" height="11" rx="1"/><rect x="78" y="41" width="7" height="11" rx="1"/><rect x="15" y="61" width="7" height="11" rx="1"/><rect x="26" y="61" width="7" height="11" rx="1"/><rect x="67" y="61" width="7" height="11" rx="1"/><rect x="78" y="61" width="7" height="11" rx="1"/></g><path d="M43 85V60h14v25" fill="#b7dce0"/><path d="M50 61v24" stroke-width="1.7"/><path d="M40 55h20v5H40Z" fill="#c66b57"/><path d="M35 89h30M6 86h29M65 86h29"/>');
 // Junior high school: long concrete classroom wings and a central clock/stairwell.
 if(name==='junior high school'){
  const windows=[36,52,68].map(y=>`<path d="M13 ${y}h22v10H13Z M65 ${y}h22v10H65Z"/><path d="M20 ${y}v10M28 ${y}v10M72 ${y}v10M80 ${y}v10"/>`).join('');
  return wrap(`<path d="M7 29h86v56H7Z" fill="#d5d8d2"/><path d="M5 25h90v5H5Z" fill="#9baaa7"/><path d="M10 49h80M10 65h80" stroke="#a7b1a8" stroke-width="1.5"/><g fill="#b7d4dc" stroke-width="1.5">${windows}</g><path d="M39 17h22v68H39Z" fill="#eeeae0"/><path d="M37 14h26v5H37Z" fill="#9baaa7"/><circle cx="50" cy="32" r="8" fill="#fffefa"/><path d="M50 27v5h4" stroke-width="1.7"/><rect x="46" y="46" width="8" height="13" rx="1" fill="#b7d4dc" stroke-width="1.7"/><path d="M43 85V71h14v14" fill="#759fb6"/><path d="M50 72v13" stroke-width="1.7"/><path d="M35 65h30l3 5H32Z" fill="#9baaa7"/><path d="M33 85h34v4H33Z" fill="#c5c7bc"/><path d="M4 90h92"/><path d="M10 84q-4-10 3-10 3-6 7-1 8-2 8 11Z M72 84q-1-10 6-10 3-6 7-1 7-1 7 11Z" fill="#85ab86" stroke-width="1.7"/>`);
 }
 if(symbol==='fish')return wrap('<path d="M9 34h82v51H9Z" fill="#86bacd"/><path d="M7 33q20-23 43-12t43 0v15H7Z" fill="#759fb6"/><path d="M16 43h68v34H16Z" fill="#b7dce0"/><path d="M30 43v34M44 43v18M58 43v18M71 43v34M16 59h22M64 59h20" stroke="#627b78" stroke-width="1.7"/><path d="M21 47l5 7M63 47l4 5M76 63l4 5" stroke="#edf7f4" stroke-width="2"/><rect x="33" y="20" width="34" height="25" rx="12" fill="#dceef0"/><path d="M42 32q9-12 19 0-10 12-19 0l-6-6v12Z" fill="#759fb6" stroke-width="1.7"/><circle cx="55" cy="30" r="1.2" fill="#31483f" stroke="none"/><path d="M39 85V65h22v20" fill="#759fb6"/><path d="M50 66v19M45 74v4M55 74v4" stroke-width="1.7"/><path d="M35 63h30" stroke-width="3"/><path d="M10 82h25M65 82h25" stroke="#759fb6" stroke-width="4"/><path d="M6 89h88"/>');
 else if(symbol==='book')detail='<path d="M28 30q12-5 22 1 10-6 22-1v27q-12-5-22 1-10-6-22-1z" fill="#fffefa"/><path d="M50 31v27"/>';
 // Shrine hall behind a foreground torii; the gate remains the strongest cue.
 else if(symbol==='gate')return wrap('<path d="M29 33h42v37H29Z" fill="#e8d9ba"/><path d="M25 70h50v5H25Z M21 75h58v5H21Z" fill="#b5b5a4"/><path d="M21 34q13-4 29-20 16 16 29 20l-4 5H25Z" fill="#627b78"/><path d="M43 16l14-10M57 16L43 6" stroke="#a77c5d" stroke-width="3"/><path d="M39 69V45h22v24" fill="#a77c5d"/><path d="M50 45v24M33 43v23M67 43v23" stroke-width="1.7"/><path d="M30 42q20 7 40 0" stroke="#c4a76b" stroke-width="2"/><path d="M46 44l-2 5 4 2-2 5M56 44l-2 5 4 2-2 5" stroke="#fffefa" stroke-width="2"/><g transform="translate(0 5)" stroke="#b96856" stroke-linecap="butt"><path d="M12 39q38 7 76 0" stroke-width="7"/><path d="M15 53h70" stroke-width="6"/><path d="M25 44L23 88M75 44l2 44" stroke-width="7"/><path d="M50 44v9" stroke-width="5"/></g><path d="M18 94h10M72 94h10"/>');
 // Amusement park entrance in front of a colorful Ferris wheel.
 else if(symbol==='wheel')return wrap('<path d="M9 88h82"/><circle cx="50" cy="32" r="24" fill="#fff5dc" stroke="#759fb6"/><path d="M50 8v48M26 32h48M33 15l34 34M67 15L33 49M50 32L35 72M50 32l15 40" stroke="#759fb6" stroke-width="1.7"/><circle cx="50" cy="32" r="4" fill="#e3bb6a"/><g stroke-width="1.7"><rect x="45" y="5" width="10" height="8" rx="3" fill="#cf615c"/><rect x="69" y="28" width="10" height="8" rx="3" fill="#e3bb6a"/><rect x="21" y="28" width="10" height="8" rx="3" fill="#b29bc1"/><rect x="62" y="11" width="10" height="8" rx="3" fill="#85ab86"/><rect x="28" y="11" width="10" height="8" rx="3" fill="#e3bb6a"/></g><path d="M18 47V33M82 47V33"/><path d="M18 33h12l-5 5h-7M82 33h12l-5 5h-7" fill="#cf615c" stroke-width="1.7"/><rect x="12" y="59" width="14" height="28" rx="2" fill="#f1dfb4"/><rect x="74" y="59" width="14" height="28" rx="2" fill="#f1dfb4"/><path d="M9 59l10-13 10 13Z M71 59l10-13 10 13Z" fill="#cf615c"/><path d="M26 56q24-14 48 0v9q-24-12-48 0Z" fill="#e3bb6a"/><path d="M50 50l2 4 5 1-4 3 1 4-4-2-4 2 1-4-4-3 5-1Z" fill="#fffefa" stroke-width="1.3"/><rect x="16" y="65" width="6" height="9" rx="1" fill="#b7dce0" stroke-width="1.5"/><rect x="78" y="65" width="6" height="9" rx="1" fill="#b7dce0" stroke-width="1.5"/><path d="M39 88l6-20h10l6 20" fill="#f1dfb4" stroke="none"/>');
 // Simple white A-frame church with a cross above the roof peak.
 else if(symbol==='cross')return wrap('<path d="M22 62L50 24l28 38v24H22Z" fill="#fffefa"/><path d="M15 65L50 18l35 47-6 4-29-39-29 39Z" fill="#859aab"/><path d="M50 7v15M44 12h12" stroke-width="3"/><circle cx="50" cy="49" r="7" fill="#b7dce0"/><path d="M50 42v14M43 49h14" stroke-width="1.7"/><path d="M40 86V72a10 10 0 0 1 20 0v14" fill="#a77c5d"/><path d="M50 65v21" stroke-width="1.7"/><path d="M35 87h30v4H35Z" fill="#d9d6c6"/><path d="M18 91h64"/>');
 else if(symbol==='paw')return wrap('<rect x="8" y="51" width="84" height="37" rx="14" fill="#b7ce9c"/><path d="M37 87l8-30h10l8 30" fill="#f1dfb4" stroke="none"/><path d="M15 49V30M84 50V31" stroke="#a77c5d" stroke-width="4"/><path d="M6 31c-4-9 6-16 12-12 9-6 17 3 12 10 3 11-13 18-18 10-5 1-8-3-6-8Z" fill="#85ab86"/><path d="M71 31c-3-9 5-16 12-12 9-4 16 5 10 12 3 9-10 14-15 8-5 1-8-3-7-8Z" fill="#9fbc7d"/><path d="M9 67h16M9 76h16M75 67h16M75 76h16M13 62v19M20 62v19M80 62v19M87 62v19" stroke="#a77c5d" stroke-width="2"/><path d="M26 41h8v44h-8Z M66 41h8v44h-8Z" fill="#c68b6b"/><path d="M22 40V27q28-17 56 0v13Z" fill="#e3bb6a"/><text x="50" y="35" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" font-weight="bold" letter-spacing="1" fill="#31483f" stroke="none">ZOO</text><path d="M34 59l7-5v25l-7 5M66 59l-7-5v25l7 5" fill="#a7c3a0" stroke-width="1.7"/><path d="M24 88h12M64 88h12"/>');
 // Oval sports arena: open field and curved stands above a substantial outer wall.
 else if(symbol==='ball')return wrap('<path d="M8 42v24c0 27 84 27 84 0V42Z" fill="#a7bcc1"/><ellipse cx="50" cy="42" rx="42" ry="25" fill="#e2e7df"/><ellipse cx="50" cy="42" rx="33" ry="18" fill="#759fb6"/><ellipse cx="50" cy="43" rx="26" ry="13" fill="#85ab86"/><path d="M32 37h36v12H32Z M50 37v12" stroke="#fffefa" stroke-width="1.5"/><ellipse cx="50" cy="43" rx="5" ry="3" stroke="#fffefa" stroke-width="1.5"/><path d="M16 61v13M27 67v13M73 67v13M84 61v13" stroke="#627b78" stroke-width="1.7"/><path d="M41 86V75q9-5 18 0v11" fill="#627b78"/><path d="M50 74v13" stroke="#dceef0" stroke-width="1.7"/><path d="M35 90h30"/><path d="M21 27V14M79 27V14"/><rect x="14" y="10" width="14" height="6" rx="2" fill="#fff4cf" stroke-width="1.7"/><rect x="72" y="10" width="14" height="6" rx="2" fill="#fff4cf" stroke-width="1.7"/>');
 else if(symbol==='fork')detail='<path d="M35 23v36M27 24v15h16V24M65 23v36M65 23q-14 10 0 18"/>';
 // Buddhist temple hall with broad tiled eaves and a timber veranda.
 else if(symbol==='temple')return wrap('<path d="M19 43h62v31H19Z" fill="#e8d9ba"/><path d="M14 74h72v6H14Z" fill="#a77c5d"/><path d="M32 80h36v5H32Z M26 85h48v5H26Z" fill="#b5b5a4"/><path d="M39 49h22v25H39Z" fill="#a77c5d"/><path d="M50 50v24M44 53v18M56 53v18" stroke-width="1.7"/><path d="M25 49v24M75 49v24" stroke="#a77c5d" stroke-width="5"/><path d="M30 53v14M33 53v14M67 53v14M70 53v14" stroke-width="1.7"/><path d="M9 42q15-4 24-23h34q9 19 24 23l-5 7H14Z" fill="#627b78"/><path d="M31 18h38" stroke-width="4"/><path d="M25 37h50M36 26l-6 11M46 26l-2 11M54 26l2 11M64 26l6 11" stroke="#a8b7ac" stroke-width="1.5"/><path d="M34 45l16-13 16 13Z" fill="#e8d9ba"/><path d="M31 46l19-17 19 17" stroke="#31483f" stroke-width="3"/><rect x="46" y="39" width="8" height="10" rx="1" fill="#c4a76b" stroke-width="1.7"/><path d="M12 90h76"/>');
 else detail=`<text x="50" y="49" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="${['BUS','⌂'].includes(symbol)?17:25}" fill="#31483f" stroke="none">${symbol==='⌂'?'HOME':symbol}</text>`;
 return wrap(`<rect x="16" y="19" width="68" height="66" rx="5" fill="${color}"/><path d="M12 19h76"/>${detail}<path d="M43 85V68h14v17" fill="#fffefa"/>`);
 }
 function wrap(s){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#31483f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;}
 const point=n=>window.TownModel.point(n);
 function map(state,routeMode){const M=window.TownModel,height=M.mapHeight(state.blocks),point=n=>M.point(n,state.blocks),shift=y=>M.shift(y,state.blocks);let out='<rect width="720" height="720" rx="20" fill="#e7edda"/><path d="M0 0H65Q30 180 65 360T60 720H0Z" fill="#9bc4cc"/><path d="M20 70q15 25 4 50m0 180q15 25 4 50m0 180q15 25 4 50" fill="none" stroke="#d9eff1" stroke-width="4"/>';
 out=out.replace('height="720"',`height="${height}"`).replace('T60 720H0Z',`T60 ${height}H0Z`);
 // River meets the coastal water at the left; roads follow both banks.
 const riverOffset=shift(218)-20;
 out+=`<g transform="translate(0 ${riverOffset})"><path d="M38 208C56 220 60 238 84 238H720V302H84C60 302 56 320 38 332Z" fill="#c4d6af"/><path d="M0 218H36C55 230 60 252 84 252H720V288H84C60 288 55 310 36 322H0Z" fill="#9bc4cc"/><path d="M38 221C56 233 61 251 84 251H720M38 319C56 307 61 289 84 289H720" fill="none" stroke="#a6bc91" stroke-width="2"/><path d="M150 263h38m115 14h45m100-14h43m105 14h38" stroke="#d9eff1" stroke-width="2.5" stroke-linecap="round"/></g>`;
 // Paint all pavement before markings so intersections remain continuous.
 const roadRows=[70,200,300,430,560].map(y=>y+shift(y));
 const railApproaches=M.railRows(state.blocks).map(r=>[200,430,560][r]+shift([200,430,560][r])-M.railSpacing);
 // Frame every non-building island, including river and rail corridors.
 // Draw beneath roads/bridges/tracks so their surfaces remain uninterrupted.
 const islandRows=[0,...roadRows,...railApproaches,height].sort((a,b)=>a-b);
 for(let row=0;row<islandRows.length-1;row++){
  const top=islandRows[row],bottom=islandRows[row+1];
  const railStrip=railApproaches.includes(top);
  const y=top===0?-20:top+(railStrip?-16:16),end=bottom===height?height+20:bottom-16,h=end-y;
  if(h<16)continue;
  for(let col=0;col<5;col++){
   const x=116+col*130,w=col===4?104:98;
   if(state.blocks.some((_,i)=>{const r=M.blockRect(i,state.blocks);return r.x===x&&r.y<end&&r.y+r.height>y;}))continue;
   out+=`<path d="M${x} ${y+9}V${y}h9Q${x} ${y} ${x} ${y+9}ZM${x+w-9} ${y}h9v9Q${x+w} ${y} ${x+w-9} ${y}ZM${x} ${end-9}V${end}h9Q${x} ${end} ${x} ${end-9}ZM${x+w-9} ${end}h9v-9Q${x+w} ${end} ${x+w-9} ${end}Z" fill="#707977"/>`;
   out+=`<rect data-open-sidewalk="true" x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" rx="5" fill="none" stroke="#cbd0cc" stroke-width="8"/>`;
  }
 }
 const roads=[...Array.from({length:5},(_,c)=>`M${100+c*130} 0V${height}`),...roadRows.map(y=>`M84 ${y}H720`)];
 out+=`<path d="${roads.join(' ')}" fill="none" stroke="#707977" stroke-width="32" stroke-linecap="butt"/>`;
 // Keep intersection centers and crosswalk approaches free of lane dashes.
 const xs=[100,230,360,490,620],ys=[...roadRows,...railApproaches].sort((a,b)=>a-b),lane=[];
 for(const x of xs){let start=0;for(const y of ys){if(y-31>start)lane.push(`M${x} ${start}V${y-31}`);start=y+31;}lane.push(`M${x} ${start}V${height}`);}
 for(const y of roadRows){for(let c=0;c<xs.length;c++){const end=c+1<xs.length?xs[c+1]-31:720;lane.push(`M${xs[c]+31} ${y}H${end}`);}}
 out+=`<path d="${lane.join(' ')}" fill="none" stroke="#fffefa" stroke-width="2" stroke-dasharray="10 10"/>`;
 let walks='';
 for(const y of roadRows)for(const x of xs)for(const offset of [-12,-6,0,6,12]){
  walks+=`M${x+offset} ${y-28}v8M${x+offset} ${y+20}v8M${x+20} ${y+offset}h8`;
  if(x!==100)walks+=`M${x-28} ${y+offset}h8`;
 }
 // North-of-rail nodes are straight-through approaches, not junctions.
 for(const y of railApproaches)for(const x of xs)for(const offset of [-12,-6,0,6,12])walks+=`M${x+offset} ${y-28}v8`;
 out+=`<path data-crosswalks="true" d="${walks}" fill="none" stroke="#fffefa" stroke-width="3"/>`;
 for(let c=0;c<5;c++){
  const x=100+c*130,offset=shift(218)-20;
  out+=`<g transform="translate(0 ${offset})" data-bridge="${c}">`;
  for(const side of [-1,1]){
   const edge=x+side*20;
   out+=`<rect x="${edge-4}" y="245" width="8" height="50" rx="2" fill="#d9d6c6"/><path d="M${edge} 246v48" stroke="#536e6a" stroke-width="4"/><path d="M${edge-1} 248v44" stroke="#c0d1c9" stroke-width="1.5"/>`;
   for(const y of [246,262,278,294])out+=`<rect x="${edge-4}" y="${y-3}" width="8" height="6" rx="1" fill="#e5e5d9" stroke="#536e6a" stroke-width="1.5"/>`;
  }
  out+='</g>';
 }
 state.blocks.forEach((name,i)=>{const {x,y}=M.blockRect(i,state.blocks);out+=`<rect x="${x}" y="${y}" width="98" height="98" fill="#707977"/><rect data-sidewalk="${i}" x="${x+4}" y="${y+4}" width="90" height="90" rx="5" fill="#d6e2cb" stroke="#cbd0cc" stroke-width="8"/>`;if(!name)out+=`<text x="${x+49}" y="${y+55}" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" fill="#627067">${String.fromCharCode(65+i%4)}${1+Math.floor(i/4)}</text>`;if(name)out+=icon(name,{map:true}).replace('<svg ',`<svg x="${x+8}" y="${y+8}" width="82" height="82" `);});
 // Shared railway for each row containing one or more stations.
 for(const r of window.TownModel.railRows(state.blocks)){
  const base=[200,430,560][r],south=base+shift(base),y=south-32;
  out+=`<g data-rail-row="${r}"><g data-rail-bridge="${r}"><path d="M0 ${y-13}H72v26H0Z" fill="#d9d6c6"/>`;
  for(const side of [-1,1]){
   const edge=y+side*13;
   out+=`<rect x="0" y="${edge-4}" width="72" height="8" rx="2" fill="#d9d6c6"/><path d="M0 ${edge}H72" stroke="#536e6a" stroke-width="4"/><path d="M0 ${edge-1}H72" stroke="#c0d1c9" stroke-width="1.5"/>`;
   for(const x of [6,22,38,54,70])out+=`<rect x="${x-3}" y="${edge-4}" width="6" height="8" rx="1" fill="#e5e5d9" stroke="#536e6a" stroke-width="1.5"/>`;
  }
  out+=`</g><path d="M0 ${y-9}H720v18H0Z" fill="#d9d6c6"/>`;
  for(let x=8;x<720;x+=14)out+=`<path d="M${x} ${y-8}v16" stroke="#a18b71" stroke-width="3"/>`;
  out+=`<path d="M0 ${y-5}H720M0 ${y+5}H720" stroke="#627067" stroke-width="2.5"/>`;
  for(let c=0;c<5;c++){const x=100+c*130;out+=`<path d="M${x-21} ${y-13}v26M${x+21} ${y-13}v26" stroke="#e3bb6a" stroke-width="4"/><path d="M${x-21} ${y-13}v5m0 5v5m0 5v6M${x+21} ${y-13}v5m0 5v5m0 5v6" stroke="#31483f" stroke-width="4"/>`;}
  // One parked carriage per station, centered between crossings on its actual railway.
  for(let col=0;col<4;col++)if(state.blocks[r*4+col]==='station'){
   const lot=M.blockRect(r*4+col,state.blocks),cx=lot.x+lot.width/2;
   out+=`<g data-station-train="${r*4+col}" transform="translate(${cx} ${y})" stroke="#31483f" stroke-width="1.6" stroke-linejoin="round"><circle cx="-22" cy="5" r="3.5" fill="#627067"/><circle cx="22" cy="5" r="3.5" fill="#627067"/><rect x="-34" y="-15" width="68" height="20" rx="5" fill="#e5e5d9"/><path d="M-33 0h66" stroke="#759fb6" stroke-width="4"/><g fill="#b7dce0"><rect x="-27" y="-11" width="10" height="7" rx="1"/><rect x="-12" y="-11" width="10" height="7" rx="1"/><rect x="3" y="-11" width="10" height="7" rx="1"/><rect x="20" y="-11" width="8" height="14" rx="1"/></g><path d="M-25 -15h46" stroke="#a7b5b1" stroke-width="2"/></g>`;
  }
  out+='</g>';
 }
 if(routeMode&&Number.isInteger(state.destination)){
  const {x,y,width,height}=M.blockRect(state.destination,state.blocks);
  out+=`<g data-route-endpoint="B"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="10" fill="none" stroke="#417655" stroke-width="3"/>${endpointBadge(x+width-12,y+12,'B')}</g>`;
 }
 if(routeMode&&state.route.length>1)out+=`<polyline points="${state.route.map(n=>point(n).join(',')).join(' ')}" fill="none" stroke="#ffe581" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
 if(routeMode&&Number.isInteger(state.startNode)){
  const [x,y]=point(state.startNode);
  out+=`<g data-route-endpoint="A">${endpointBadge(x+25,y+16,'A')}</g>`;
 }
 const carNode=routeMode?state.route.at(-1):state.route[0];
 const carHeading=routeMode&&state.route.length>1?window.TownModel.heading(state.route.at(-2),carNode):state.facing;
 const [x,y]=point(carNode);
 out+=`<g data-town-car="" transform="translate(${x} ${y}) rotate(${carHeading*90})">${carArt()}</g>`;
 // Coordinate guides occupy the unused north/west margins and follow railway row shifts.
 out+='<g data-map-coordinates="true" font-family="Arial,sans-serif" font-size="26" font-weight="bold" text-anchor="middle" dominant-baseline="central" fill="#ffe581" stroke="#111" stroke-width="4" stroke-linejoin="round" paint-order="stroke fill">';
 for(let col=0;col<4;col++){const r=M.blockRect(col,state.blocks);out+=`<text x="${r.x+r.width/2}" y="29">${String.fromCharCode(65+col)}</text>`;}
 for(let row=0;row<3;row++){const r=M.blockRect(row*4,state.blocks);out+=`<text x="60" y="${r.y+r.height/2}">${row+1}</text>`;}
 out+='</g>';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 720 ${height}"><defs><clipPath id="town-map-crop"><rect width="720" height="${height}"/></clipPath></defs><g clip-path="url(#town-map-crop)">${out}</g></svg>`;
 }
 function endpointBadge(x,y,letter){
  return `<circle cx="${x}" cy="${y}" r="12" fill="#31483f" stroke="#fff4c8" stroke-width="1.5"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" font-size="15" font-weight="bold" fill="#fff4c8">${letter}</text>`;
 }
 function carArt(){
  return `<g stroke="#31483f" stroke-width="1.5" stroke-linejoin="round">
 <path d="M-12-10V-4M12-10V-4M-12 7V13M12 7V13" stroke-width="4" stroke-linecap="round"/>
 <rect x="-11" y="-19" width="22" height="38" rx="7" fill="#83b9d8"/>
 <path d="M-7-8Q0-11 7-8L6-2H-6Z" fill="#e4f2f3"/>
 <rect x="-6" y="0" width="12" height="10" rx="2" fill="#a6cde3"/>
 <path d="M-6 12H6L7 15H-7Z" fill="#e4f2f3"/>
 <path d="M-7-15H-4M4-15H7" stroke="#fff4c8" stroke-width="2.5" stroke-linecap="round"/>
 <path d="M-7 17H-4M4 17H7" stroke="#c66b65" stroke-width="2"/>
 </g>`;
 }
 const carIcon=()=>`<svg viewBox="-22 -22 44 44" aria-hidden="true">${carArt()}</svg>`;
 window.TownArt={icon,map,point,carIcon};
})();
