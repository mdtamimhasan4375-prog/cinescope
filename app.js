"use strict";
/* CineScope — movie database & reviews. Every film, person and service here is
   an original fictional creation. Accounts, ratings, watchlists, lists and
   orders stay in this browser (localStorage). Passwords are only ever kept as
   a salted hash on this device and are never sent anywhere. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("cinescope_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem("cinescope_"+k,JSON.stringify(v))}};
function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3600)}
const tk=n=>"৳"+Number(n).toLocaleString("en-IN");
const fmtN=n=>n>=1000000?(n/1000000).toFixed(1).replace(/\.0$/,"")+"M":n>=1000?(n/1000).toFixed(1).replace(/\.0$/,"")+"K":String(n);
const qs=k=>new URLSearchParams(location.search).get(k);
function hashPw(salt,pw){let h1=0xdeadbeef,h2=0x41c6ce57;const s=salt+"::"+pw;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(16)}
const uid=p=>p+"-"+Math.random().toString(36).slice(2,8).toUpperCase();
const initials=n=>n.split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
const starsHTML=r=>{const f=Math.round(r/2);return '<span class="stars">'+"★".repeat(f)+'<span class="off">'+"★".repeat(5-f)+"</span></span>"};
const runtimeFmt=m=>Math.floor(m/60)+"h "+(m%60)+"m";

/* ---------------- catalogue: 25 fictional films ---------------- */
/* fields: id,title,year,genres,runtime(min),lang,country,director,cast,synopsis,rating(/10),votes,boxoffice,img,move(chart),cert */
const MOVIES=[
{id:"last-lighthouse",title:"The Last Lighthouse",year:2023,genres:["Drama","Romance"],runtime:128,lang:"Bangla",country:"Bangladesh",director:"Farhana Karim",cast:["Arif Chowdhury","Mehnaz Rahman","Salim Uddin"],synopsis:"A lighthouse keeper on a storm-battered island off Cox's Bazar writes letters he never sends — until a Dhaka photojournalist arrives to document the light's final winter before automation.",rating:9.1,votes:482000,boxoffice:"$18.4M",img:"images/lighthouse.jpg",move:2,cert:"PG"},
{id:"neon-rain-district",title:"Neon Rain District",year:2024,genres:["Crime","Thriller"],runtime:141,lang:"Japanese",country:"Japan",director:"Kenji Mori",cast:["Yuki Tanaka","Ren Ishikawa","Aya Sato"],synopsis:"In a rain-drowned port city where every alley glows, a disgraced detective and a street-food vendor's daughter hunt the forger who can copy anyone's signature — including the mayor's.",rating:8.9,votes:391000,boxoffice:"$96.2M",img:"images/neon-city.jpg",move:4,cert:"R"},
{id:"orbit-of-silence",title:"Orbit of Silence",year:2022,genres:["Sci-Fi","Drama"],runtime:152,lang:"English",country:"United Kingdom",director:"Elena Voss",cast:["Marcus Hale","Priya Nair","Jonas Lindqvist"],synopsis:"The last crew member awake on a generation ship discovers the sleeping passengers have been dreaming the same dream for forty years — and it is starting to answer back.",rating:9.0,votes:655000,boxoffice:"$412M",img:"images/astronaut.jpg",move:-1,cert:"PG-13"},
{id:"padma-crossing",title:"Padma Crossing",year:2021,genres:["Drama","History"],runtime:137,lang:"Bangla",country:"Bangladesh",director:"Tanvir Ahmed",cast:["Sharmin Akter","Rafid Hasan","Nusrat Jahan"],synopsis:"Three generations of a ferry family on the Padma River face the bridge that will end their way of life, in a sweeping story of water, debt and stubborn love.",rating:8.8,votes:214000,boxoffice:"$9.7M",img:"images/river-boat.jpg",move:1,cert:"PG"},
{id:"the-cartographers-daughter",title:"The Cartographer's Daughter",year:2019,genres:["Adventure","Romance"],runtime:124,lang:"French",country:"France",director:"Claire Dubois",cast:["Léa Moreau","Hugo Bernard","Inès Fabre"],synopsis:"She inherits her father's unfinished atlas of places that no longer exist — and a train ticket dated thirty years before she was born.",rating:8.7,votes:298000,boxoffice:"$74.5M",img:"images/train.jpg",move:0,cert:"PG"},
{id:"harbor-of-thieves",title:"Harbor of Thieves",year:2020,genres:["Crime","Action"],runtime:133,lang:"Bangla",country:"Bangladesh",director:"Rashed Khan",cast:["Imran Hossain","Farid Uddin","Tania Sultana"],synopsis:"Chattogram's boat yards hide a smuggling ring run by retired sailors. One young customs officer decides to sink it from the inside.",rating:8.4,votes:176000,boxoffice:"$12.1M",img:"images/harbor.jpg",move:6,cert:"PG-13"},
{id:"mist-over-the-pines",title:"Mist Over the Pines",year:2018,genres:["Mystery","Thriller"],runtime:118,lang:"English",country:"Canada",director:"Sarah Whitlock",cast:["Daniel Reeve","Mara Kline","Tom Okafor"],synopsis:"A true-crime podcaster returns to the foggy logging town she fled at seventeen, where the forest still keeps the secret that made her famous.",rating:8.6,votes:342000,boxoffice:"$58.9M",img:"images/misty-forest.jpg",move:-2,cert:"R"},
{id:"empire-of-sand",title:"Empire of Sand",year:2023,genres:["Epic","Adventure"],runtime:168,lang:"Arabic",country:"Morocco",director:"Yasmine El Amrani",cast:["Omar Benali","Layla Haddad","Karim Ziani"],synopsis:"Two rival caravan queens race across a shifting desert to claim a buried city before the dunes — and an empire's army — swallow it again.",rating:8.8,votes:427000,boxoffice:"$231M",img:"images/sand-dunes.jpg",move:3,cert:"PG-13"},
{id:"the-ninth-wave",title:"The Ninth Wave",year:2016,genres:["Action","Drama"],runtime:129,lang:"English",country:"Australia",director:"Jack Callahan",cast:["Ruby Fletcher","Sam Whitmore","Nina Petrova"],synopsis:"A rescue-boat captain who swore off the sea takes one last run into a once-in-a-century storm to reach a sinking research vessel.",rating:8.3,votes:265000,boxoffice:"$143M",img:"images/ocean-storm.jpg",move:-3,cert:"PG-13"},
{id:"old-town-lullaby",title:"Old Town Lullaby",year:2015,genres:["Romance","Drama"],runtime:112,lang:"Italian",country:"Italy",director:"Giulia Romano",cast:["Matteo Ricci","Sofia Bianchi","Enzo Marino"],synopsis:"A violin repairer and the night-shift baker across the alley trade notes in a shared courtyard wall for a whole summer before they ever meet.",rating:8.5,votes:198000,boxoffice:"$41.3M",img:"images/old-town.jpg",move:1,cert:"PG"},
{id:"rice-and-thunder",title:"Rice and Thunder",year:2024,genres:["Drama"],runtime:121,lang:"Bangla",country:"Bangladesh",director:"Farhana Karim",cast:["Mehnaz Rahman","Arif Chowdhury","Ruma Khatun"],synopsis:"In the haor wetlands, a schoolteacher rows a floating classroom between villages while her brother bets the family land on a single monsoon harvest.",rating:9.2,votes:156000,boxoffice:"$7.9M",img:"images/rice-terraces.jpg",move:8,cert:"PG"},
{id:"the-volcano-bride",title:"The Volcano Bride",year:2017,genres:["Fantasy","Romance"],runtime:126,lang:"Indonesian",country:"Indonesia",director:"Dewi Anggraini",cast:["Putri Ayu","Bagas Prasetyo","Sari Wulandari"],synopsis:"Every generation, the island offers the volcano a bride of flowers. This year the flower-maker's daughter offers it a bargain instead.",rating:8.2,votes:143000,boxoffice:"$36.8M",img:"images/volcano.jpg",move:-1,cert:"PG"},
{id:"skyline-heist",title:"Skyline Heist",year:2025,genres:["Action","Crime"],runtime:119,lang:"English",country:"United States",director:"Victor Crane",cast:["Dana Cross","Leo Martins","Ivy Chen"],synopsis:"Four window-washers, one glass tower, and the vault on the 88th floor that only opens during a blackout. The city is about to go dark.",rating:8.1,votes:512000,boxoffice:"$388M",img:"images/skyline-dusk.jpg",move:5,cert:"PG-13"},
{id:"the-archivists-secret",title:"The Archivist's Secret",year:2014,genres:["Mystery","History"],runtime:134,lang:"German",country:"Germany",director:"Hans Berger",cast:["Anna Weiss","Felix Braun","Clara Vogel"],synopsis:"A librarian finds a 1911 diary describing events that have not happened yet — written in her own handwriting.",rating:8.7,votes:231000,boxoffice:"$52.6M",img:"images/library.jpg",move:0,cert:"PG-13"},
{id:"monsoon-wedding-blues",title:"Monsoon Wedding Blues",year:2022,genres:["Comedy","Romance"],runtime:108,lang:"Bangla",country:"Bangladesh",director:"Nabila Chowdhury",cast:["Tania Sultana","Rafid Hasan","Sharmin Akter"],synopsis:"Two rival wedding-planning families in Sylhet are forced to co-host the biggest shaadi of the season — during the wettest week of the decade.",rating:8.0,votes:98700,boxoffice:"$5.4M",img:"images/rain-window.jpg",move:2,cert:"PG"},
{id:"summit-of-echoes",title:"Summit of Echoes",year:2020,genres:["Adventure","Drama"],runtime:145,lang:"Nepali",country:"Nepal",director:"Pasang Sherpa",cast:["Tenzin Lama","Anisha Gurung","Bikash Thapa"],synopsis:"A retired Himalayan guide climbs one final peak to scatter his brother's ashes, carrying a radio that keeps picking up a voice from 1978.",rating:8.9,votes:187000,boxoffice:"$29.4M",img:"images/snow-peak.jpg",move:-2,cert:"PG"},
{id:"the-temple-of-ember",title:"The Temple of Ember",year:2019,genres:["Fantasy","Adventure"],runtime:139,lang:"Khmer",country:"Cambodia",director:"Sophea Chan",cast:["Virak Sok","Malis Keo","Dara Pich"],synopsis:"A stone-carver's apprentice discovers the ancient temple she restores is rebuilding itself at night — one carved warning at a time.",rating:8.4,votes:164000,boxoffice:"$47.1M",img:"images/ancient-temple.jpg",move:1,cert:"PG-13"},
{id:"midnight-bazaar",title:"Midnight Bazaar",year:2021,genres:["Fantasy","Comedy"],runtime:116,lang:"Hindi",country:"India",director:"Arjun Mehta",cast:["Kavya Reddy","Rohan Kapoor","Meera Joshi"],synopsis:"The bazaar that appears in Old Delhi only between midnight and dawn sells memories by the gram. A broke chef trades his happiest one for a recipe.",rating:8.6,votes:356000,boxoffice:"$88.3M",img:"images/street-food.jpg",move:3,cert:"PG"},
{id:"desert-highway",title:"Desert Highway",year:2013,genres:["Western","Drama"],runtime:131,lang:"Spanish",country:"Mexico",director:"Lucía Fernández",cast:["Diego Vargas","Carmen Ruiz","Héctor Luna"],synopsis:"A retired getaway driver crosses the Sonoran desert one last time, with a trunk she is not allowed to open and a granddaughter who asks too many questions.",rating:8.5,votes:209000,boxoffice:"$63.7M",img:"images/desert-road.jpg",move:-4,cert:"R"},
{id:"the-waterfall-pact",title:"The Waterfall Pact",year:2018,genres:["Drama","Romance"],runtime:109,lang:"Portuguese",country:"Brazil",director:"Rafael Costa",cast:["Beatriz Lima","Thiago Santos","Larissa Almeida"],synopsis:"Childhood sweethearts who swore to meet at the falls every ten years keep the promise through marriages, migrations and one unforgettable flood.",rating:8.1,votes:121000,boxoffice:"$24.9M",img:"images/waterfall.jpg",move:0,cert:"PG"},
{id:"festival-of-lanterns",title:"Festival of Lanterns",year:2023,genres:["Animation","Family"],runtime:97,lang:"Mandarin",country:"Taiwan",director:"Lin Hsiao-Yun",cast:["Chen Wei","Huang Mei","Zhou Kai"],synopsis:"A paper-lantern maker who fears the dark must light the whole river valley before the festival moon rises, with help from a very brave firefly.",rating:8.8,votes:274000,boxoffice:"$112M",img:"images/festival-lights.jpg",move:4,cert:"G"},
{id:"the-final-reel",title:"The Final Reel",year:2024,genres:["Drama","Comedy"],runtime:123,lang:"Bangla",country:"Bangladesh",director:"Tanvir Ahmed",cast:["Salim Uddin","Nusrat Jahan","Imran Hossain"],synopsis:"Dhaka's oldest single-screen cinema gets one month to prove it deserves to survive. Its projectionist of forty years has a plan involving every film he ever loved.",rating:9.0,votes:132000,boxoffice:"$6.8M",img:"images/film-set.jpg",move:7,cert:"PG"},
{id:"island-of-the-tide",title:"Island of the Tide",year:2016,genres:["Adventure","Family"],runtime:104,lang:"English",country:"New Zealand",director:"Mereana Hohepa",cast:["Kaia Ropata","Wiremu Paraone","Ella Fraser"],synopsis:"Twins stranded on an island that appears only at low tide must solve the puzzle of its vanished mapmaker before the sea takes it back.",rating:8.2,votes:176000,boxoffice:"$71.5M",img:"images/tropical-island.jpg",move:-1,cert:"PG"},
{id:"the-mountain-postman",title:"The Mountain Postman",year:2012,genres:["Drama","History"],runtime:127,lang:"Bangla",country:"Bangladesh",director:"Rashed Khan",cast:["Farid Uddin","Ruma Khatun","Arif Chowdhury"],synopsis:"For thirty years he carried letters up the Bandarban hills. On his final route, one envelope addressed to himself changes everything he thought he knew.",rating:8.9,votes:143000,boxoffice:"$4.6M",img:"images/mountain.jpg",move:2,cert:"PG"},
{id:"popcorn-and-promises",title:"Popcorn and Promises",year:2025,genres:["Comedy","Romance"],runtime:101,lang:"English",country:"United States",director:"June Calloway",cast:["Ivy Chen","Leo Martins","Dana Cross"],synopsis:"Rival ushers at a beloved neighbourhood cinema compete for the manager's job — and keep getting assigned the same midnight screenings.",rating:7.9,votes:88400,boxoffice:"$54.2M",img:"images/popcorn.jpg",move:9,cert:"PG"}];
const movieById=id=>MOVIES.find(m=>m.id===id);
const GENRES=[...new Set(MOVIES.flatMap(m=>m.genres))].sort();
const LANGS=[...new Set(MOVIES.map(m=>m.lang))].sort();
const GENRE_ART={"Drama":"images/river-boat.jpg","Romance":"images/old-town.jpg","Crime":"images/harbor.jpg","Thriller":"images/misty-forest.jpg","Sci-Fi":"images/astronaut.jpg","Adventure":"images/sand-dunes.jpg","Comedy":"images/popcorn.jpg","Fantasy":"images/ancient-temple.jpg","Action":"images/skyline-dusk.jpg","Mystery":"images/library.jpg","History":"images/train.jpg","Epic":"images/desert-road.jpg","Animation":"images/festival-lights.jpg","Family":"images/tropical-island.jpg","Western":"images/desert-road.jpg"};

/* ---------------- people ---------------- */
const PEOPLE=[
{id:"farhana-karim",name:"Farhana Karim",role:"Director",country:"Bangladesh",born:1982,bio:"Dhaka-born filmmaker whose patient, luminous dramas turned the Bengal delta into a character of its own. Two of her films sit in the CineScope Top 10."},
{id:"tanvir-ahmed",name:"Tanvir Ahmed",role:"Director",country:"Bangladesh",born:1976,bio:"A former ferry-company clerk who shoots on real rivers with real boat families. His long takes and river light defined a generation of Bangla cinema."},
{id:"rashed-khan",name:"Rashed Khan",role:"Director",country:"Bangladesh",born:1980,bio:"Chattogram's genre craftsman — harbour crime, mountain melodrama and everything between, always shot on location with local crews."},
{id:"nabila-chowdhury",name:"Nabila Chowdhury",role:"Director",country:"Bangladesh",born:1990,bio:"The sharpest comic voice in contemporary Bangla film, famous for wedding chaos, monsoon timing and dialogue audiences quote for years."},
{id:"kenji-mori",name:"Kenji Mori",role:"Director",country:"Japan",born:1974,bio:"Neo-noir stylist of rain, neon and moral fog. Mori storyboards every frame himself and shoots almost entirely at night."},
{id:"elena-voss",name:"Elena Voss",role:"Director",country:"United Kingdom",born:1979,bio:"Astrophysicist turned director. Her science fiction treats silence as a special effect and earned her a shelf of international awards."},
{id:"claire-dubois",name:"Claire Dubois",role:"Director",country:"France",born:1985,bio:"Romantic cartographer of European railways and lost places. Dubois shoots on film and edits to the rhythm of train wheels."},
{id:"yasmine-el-amrani",name:"Yasmine El Amrani",role:"Director",country:"Morocco",born:1983,bio:"Epic storyteller of desert trade routes, mounting vast caravan sequences with thousands of extras and no digital crowds."},
{id:"arjun-mehta",name:"Arjun Mehta",role:"Director",country:"India",born:1981,bio:"Magical-realist showman whose bazaars, kitchens and night markets glow like lanterns. A master of the joyful ensemble scene."},
{id:"arif-chowdhury",name:"Arif Chowdhury",role:"Actor",country:"Bangladesh",born:1988,bio:"Quiet intensity is his signature — lighthouse keepers, farmers and postmen who say everything with a look. Three national acting honours."},
{id:"mehnaz-rahman",name:"Mehnaz Rahman",role:"Actor",country:"Bangladesh",born:1991,bio:"From floating classrooms to storm-lashed islands, Rahman carries films with warmth and steel in equal measure."},
{id:"sharmin-akter",name:"Sharmin Akter",role:"Actor",country:"Bangladesh",born:1989,bio:"A stage veteran whose screen work spans river epics and wedding comedies, equally at home weeping or landing a punchline."},
{id:"rafid-hasan",name:"Rafid Hasan",role:"Actor",country:"Bangladesh",born:1993,bio:"The ferry family's son, the wedding planner's rival — Hasan is Bangla cinema's most likeable leading man of his generation."},
{id:"tania-sultana",name:"Tania Sultana",role:"Actor",country:"Bangladesh",born:1994,bio:"Comic timing like a metronome and a dramatic range directors fight over. Sultana headlines both thrillers and shaadi chaos."},
{id:"salim-uddin",name:"Salim Uddin",role:"Actor",country:"Bangladesh",born:1958,bio:"A living legend of the single-screen era, still stealing scenes at sixty-seven with a raised eyebrow and perfect timing."},
{id:"ivy-chen",name:"Ivy Chen",role:"Actor",country:"United States",born:1996,bio:"Action-comedy double threat: vault-cracking window-washer by day, midnight-screening usher by night."},
{id:"leo-martins",name:"Leo Martins",role:"Actor",country:"Brazil",born:1992,bio:"Charm in human form, equally convincing dangling from a skyscraper or falling in love over popcorn."},
{id:"priya-nair",name:"Priya Nair",role:"Actor",country:"India",born:1990,bio:"Her voice alone carried the most famous scene in modern sci-fi. Nair chooses one film a year and makes it count."}];
const personFilms=p=>MOVIES.filter(m=>m.director===p.name||m.cast.includes(p.name));
const personByName=n=>PEOPLE.find(p=>p.name===n);

/* ---------------- seeded reviews & lists ---------------- */
const REVIEW_POOL=[
{name:"Rifat Hasan",stars:5,title:"Stayed with me for weeks",text:"The kind of film you keep thinking about on the bus home. Every department is working at full stretch, and the final act earns every tear."},
{name:"Emily Carter",stars:5,title:"A modern classic",text:"Beautifully shot, patiently told and acted with real restraint. I went in expecting a good evening and came out recommending it to everyone I know."},
{name:"Tanvir Islam",stars:4,title:"Nearly perfect",text:"A slow middle stretch is the only thing between this and five stars. The performances and the score carry it through to a superb ending."},
{name:"Sofia Marino",stars:5,title:"Cinema at its best",text:"This is why we still go to a dark room with strangers. The audience laughed, gasped and applauded together — twice."},
{name:"Arman Sheikh",stars:4,title:"Worth every minute",text:"Craft you can feel in every frame. A couple of subplots could be trimmed, but the central story lands beautifully."},
{name:"Nusrat Jahan",stars:5,title:"I cried, then booked again",text:"Went back the next weekend with my mother. It worked even better the second time — so many small details I had missed."},
{name:"David Osei",stars:4,title:"Strong and assured",text:"Confident direction, a script that trusts its audience, and a lead performance that deserves every award conversation it gets."},
{name:"Priya Das",stars:5,title:"Unforgettable",text:"Some films entertain you; this one rearranges something in you. The last ten minutes are as fine as anything released this decade."}];
function seededReviews(m){const seed=[...m.id].reduce((a,c)=>a+c.charCodeAt(0),0);return [0,1,2].map(i=>{const r=REVIEW_POOL[(seed+i*3)%REVIEW_POOL.length];return{...r,date:["12 Nov 2026","28 Oct 2026","3 Oct 2026"][i],seeded:true}})}
const CURATED_LISTS=[
{id:"bangla-essentials",title:"Bangla Cinema Essentials",by:"CineScope Editors",desc:"The defining Bangla-language films of the last fifteen years — rivers, haors, harbours and one beloved old cinema hall.",films:["rice-and-thunder","last-lighthouse","the-final-reel","padma-crossing","the-mountain-postman","harbor-of-thieves","monsoon-wedding-blues"]},
{id:"rainy-night",title:"Rainy Night, Big Feelings",by:"CineScope Editors",desc:"For monsoon evenings and one good blanket: slow-burn romances and dramas that reward your full attention.",films:["last-lighthouse","old-town-lullaby","the-waterfall-pact","monsoon-wedding-blues","popcorn-and-promises"]},
{id:"edge-of-seat",title:"Edge of Your Seat",by:"CineScope Editors",desc:"Heists, storms, fog and forgers — thrillers and action films that never let the tension drop.",films:["neon-rain-district","skyline-heist","the-ninth-wave","mist-over-the-pines","harbor-of-thieves"]},
{id:"world-tour",title:"A World Tour in Six Films",by:"CineScope Editors",desc:"Morocco to Taiwan, Nepal to Cambodia: six countries, six cinemas, one unforgettable passport of a list.",films:["empire-of-sand","festival-of-lanterns","summit-of-echoes","the-temple-of-ember","midnight-bazaar","the-cartographers-daughter"]},
{id:"family-matinee",title:"Family Matinee Favourites",by:"CineScope Editors",desc:"Gentle adventures and glowing animation the whole family can argue about happily afterwards.",films:["festival-of-lanterns","island-of-the-tide","the-volcano-bride","popcorn-and-promises"]}];
const PLANS=[
{id:"monthly",name:"Premium Monthly",price:349,per:"/month",tag:"Flexible, cancel anytime",feats:["Advanced chart filters & decade deep-dives","Unlimited lists and diary exports","Early access to festival coverage","Ad-free browsing everywhere","Members-only review badge"]},
{id:"yearly",name:"Premium Yearly",price:2999,per:"/year",tag:"Best value — two months free",hot:true,feats:["Everything in Premium Monthly","Annual printed CineScope almanac","Exclusive director Q&A screenings","Priority review featuring","Gift a month to a friend, twice a year"]},
{id:"lifetime",name:"Premium Lifetime",price:14999,per:"one-time",tag:"Pay once, belong forever",feats:["Everything in Premium Yearly, forever","Your name in the CineScope credits wall","Lifetime almanac delivery","Founding-member badge on reviews","Invitations to annual members' gala"]}];
const SERVICES=[{name:"KinoStream",note:"Stream in 4K"},{name:"ReelRoom",note:"Rent or buy"},{name:"DhakaPlay",note:"Stream with Bangla subtitles"}];
const FAQS=[
["How does the CineScope rating work?","Every film carries a weighted average out of 10 from verified member votes. Your own star rating (1–5) is saved to your account and diary, and Premium members' votes carry a small extra weight in the charts."],
["Are the films on CineScope real?","CineScope celebrates the craft of cinema with an original catalogue: every title, person and studio here is a fictional creation, so you can rate, review and build lists freely."],
["How do I keep a watchlist and diary?","Open any film page and tap Add to Watchlist, or mark it Watched to stamp it into your diary with today's date. Both live in your dashboard and survive reloads on this device."],
["What does Premium add?","Advanced chart filters, unlimited lists, diary exports, ad-free browsing, a members-only review badge and — on yearly and lifetime plans — our printed almanac and director Q&A screenings."],
["Which payment methods do you accept?","bKash, Nagad and all major cards. Yearly and lifetime plans can use the promo code CINE20 for 20% off at checkout."],
["Can I change my rating or review later?","Yes. Revisit the film page and tap a different star count, or write a fresh review — your newest version replaces the old one in your dashboard."],
["Is my password safe?","Your account lives only in this browser. Your password is stored solely as a salted hash on your device and is never sent to any server."],
["How are chart movements calculated?","Charts refresh from member votes, ratings velocity and list additions. The arrows show how many places a film moved since the previous chart."]];

/* ---------------- state ---------------- */
const user=()=>store.get("session",null);
const identity=()=>{const u=user();return u?u.email:"guest"};
const bucket=(kind)=>{const all=store.get(kind,{});return all[identity()]||(kind==="ratings"?{}:[])};
function saveBucket(kind,val){const all=store.get(kind,{});all[identity()]=val;store.set(kind,all)}
const myRatings=()=>bucket("ratings");
const myWatchlist=()=>bucket("watchlist");
const myWatched=()=>bucket("watched"); /* [{id,date}] */
const myLists=()=>bucket("lists"); /* [{id,title,desc,films[]}] */
const myReviews=()=>store.get("reviews",[]).filter(r=>r.owner===identity());
const premium=()=>{const all=store.get("premium",{});return all[identity()]||null};
function mergeGuest(email){
  ["ratings","watchlist","watched","lists","premium"].forEach(kind=>{
    const all=store.get(kind,{});if(!all.guest)return;
    if(kind==="ratings")all[email]={...all.guest,...(all[email]||{})};
    else if(kind==="premium"){if(!all[email])all[email]=all.guest}
    else{const cur=all[email]||[];const seen=new Set(cur.map(x=>x.id));all[email]=[...cur,...all.guest.filter(x=>!seen.has(x.id))]}
    delete all.guest;store.set(kind,all)});
  const revs=store.get("reviews",[]);revs.forEach(r=>{if(r.owner==="guest")r.owner=email});store.set("reviews",revs);
}
function toggleWatchlist(id){let w=myWatchlist();const on=w.includes(id);w=on?w.filter(x=>x!==id):[...w,id];saveBucket("watchlist",w);toast(on?"Removed from your watchlist":"Added to your watchlist ★");return !on}
function toggleWatched(id){let w=myWatched();const on=w.some(x=>x.id===id);w=on?w.filter(x=>x.id!==id):[...w,{id,date:new Date().toISOString().slice(0,10)}];saveBucket("watched",w);toast(on?"Removed from your diary":"Marked as watched — added to your diary");return !on}

/* ---------------- shared chrome ---------------- */
const NAV=[["index.html","Home","home"],["movies.html","Movies","movies"],["charts.html","Charts","charts"],["people.html","People","people"],["lists.html","Lists","lists"],["pricing.html","Premium","pricing"]];
function renderChrome(){
  const page=document.body.dataset.page||"";
  const theme=store.get("theme","dark");document.documentElement.dataset.theme=theme;
  const u=user();
  const header=document.createElement("header");
  header.innerHTML=`<div class="wrap nav">
    <a class="logo" href="index.html">Cine<b>Scope</b><i>.</i></a>
    <nav id="mainNav">${NAV.map(([href,label,key])=>`<a href="${href}" class="${page===key?"on":""}">${label}</a>`).join("")}
    ${u?`<a href="dashboard.html" class="${page==="dashboard"?"on":""}">My Cinema</a>`:`<a href="login.html" class="${page==="login"?"on":""}">Log in</a><a href="signup.html" class="${page==="signup"?"on":""}">Join free</a>`}
    </nav>
    <button class="iconbtn" id="themeBtn" title="Toggle dark / light theme" aria-label="Toggle theme">${theme==="dark"?"☀":"☾"}</button>
    <button class="iconbtn burger" id="burgerBtn" aria-label="Menu">☰</button></div>`;
  document.body.prepend(header);
  const footer=document.createElement("footer");
  footer.innerHTML=`<div class="wrap"><div class="foot-grid">
    <div><a class="logo" href="index.html">Cine<b>Scope</b><i>.</i></a>
      <p class="muted" style="margin-top:12px;max-width:34ch">The movie database for people who stay for the credits. Rate, review, chart and diary the films you love.</p></div>
    <div><h4>Explore</h4><a href="movies.html">Browse movies</a><a href="charts.html">Top 25 chart</a><a href="people.html">Directors & actors</a><a href="lists.html">Curated lists</a></div>
    <div><h4>Your cinema</h4><a href="dashboard.html">My dashboard</a><a href="pricing.html">CineScope Premium</a><a href="login.html">Log in</a><a href="signup.html">Create account</a></div>
    <div><h4>The Sunday Matinee</h4><p class="muted" style="margin-bottom:12px">One thoughtful email a week: chart movers, a director deep-dive and three films worth your evening.</p>
      <form class="news-form" id="newsForm"><input type="email" id="newsEmail" aria-label="Email address" required><button class="btn sm" type="submit">Subscribe</button></form>
      <p class="muted" style="margin-top:10px;font-size:.85rem">Join 84,000 film lovers. Unsubscribe anytime.</p></div>
    </div>
    <div class="foot-bottom"><span>© 2026 CineScope. Every film, person and studio in this catalogue is an original fictional creation.</span>
    <span><a href="about.html" style="display:inline">About</a> · <a href="contact.html" style="display:inline">Contact</a> · <a href="faq.html" style="display:inline">FAQ</a></span></div></div>`;
  document.body.appendChild(footer);
  $("#themeBtn").onclick=()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;store.set("theme",next);$("#themeBtn").textContent=next==="dark"?"☀":"☾";toast(next==="dark"?"Dark cinema mode on":"Light mode on")};
  $("#burgerBtn").onclick=()=>$("#mainNav").classList.toggle("open");
  $("#newsForm").onsubmit=e=>{e.preventDefault();const em=$("#newsEmail").value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){toast("Please enter a valid email address");return}
    const subs=store.get("newsletter",[]);if(!subs.includes(em))subs.push(em);store.set("newsletter",subs);
    $("#newsEmail").value="";toast("Welcome to The Sunday Matinee, "+em)};
}
function posterCard(m,rank){
  return `<article class="poster-card"><a href="movie.html?id=${m.id}"><div class="poster">
    <img src="${m.img}" alt="Poster art for ${esc(m.title)}" loading="lazy">
    <span class="score">★ ${m.rating.toFixed(1)}</span>${rank?`<span class="rankbadge">#${rank}</span>`:""}</div></a>
    <div class="body"><h3><a href="movie.html?id=${m.id}">${esc(m.title)}</a></h3>
    <p class="meta">${m.year} · ${m.genres.join(" / ")} · ${runtimeFmt(m.runtime)}</p>
    <p style="margin-top:6px">${starsHTML(m.rating)} <span class="meta">${fmtN(m.votes)} votes</span></p></div></article>`;
}
function reviewCard(r){
  return `<article class="review"><div class="head"><div class="avatar sm">${initials(r.name)}</div>
    <div><b>${esc(r.name)}</b><p class="meta">${esc(r.date||"")}</p></div>
    <span style="margin-left:auto">${starsHTML(r.stars*2)}</span></div>
    <h3 style="margin-bottom:6px">${esc(r.title)}</h3><p class="muted">${esc(r.text)}</p></article>`;
}
function animateCounters(){
  $$("[data-count]").forEach(el=>{const target=+el.dataset.count;let cur=0;const step=Math.max(1,Math.round(target/60));
    const t=setInterval(()=>{cur+=step;if(cur>=target){cur=target;clearInterval(t)}el.textContent=fmtN(cur)},24)});
}

/* ---------------- home ---------------- */
function initHome(){
  animateCounters();
  const trending=[...MOVIES].sort((a,b)=>b.move-a.move).slice(0,10);
  $("#trendingStrip").innerHTML=trending.map(m=>posterCard(m)).join("");
  const top=[...MOVIES].sort((a,b)=>b.rating-a.rating||b.votes-a.votes).slice(0,6);
  $("#topRated").innerHTML=top.map((m,i)=>posterCard(m,i+1)).join("");
  $("#genreTiles").innerHTML=["Drama","Romance","Crime","Sci-Fi","Comedy","Fantasy"].map(g=>{
    const n=MOVIES.filter(m=>m.genres.includes(g)).length;
    return `<a class="tile" href="movies.html?genre=${encodeURIComponent(g)}"><img src="${GENRE_ART[g]}" alt="${g} films"><span class="cap"><b>${g}</b><br><span>${n} films in the catalogue</span></span></a>`}).join("");
  const latest=[...myReviews()].reverse().slice(0,2).map(r=>({...r,movie:movieById(r.movieId)}));
  const seeded=[{...seededReviews(movieById("rice-and-thunder"))[0],movie:movieById("rice-and-thunder")},
                {...seededReviews(movieById("the-final-reel"))[1],movie:movieById("the-final-reel")}];
  $("#latestReviews").innerHTML=[...latest,...seeded].slice(0,4).map(r=>
    `<div>${reviewCard(r)}<p class="meta" style="margin-top:8px">On <a class="amber" href="movie.html?id=${r.movie.id}"><b>${esc(r.movie.title)}</b></a> (${r.movie.year})</p></div>`).join("");
  const chartTop=[...MOVIES].sort((a,b)=>b.rating-a.rating||b.votes-a.votes).slice(0,5);
  $("#chartTeaser").innerHTML=`<table><thead><tr><th>#</th><th>Film</th><th>Rating</th><th class="hide-sm">Movement</th></tr></thead><tbody>${
    chartTop.map((m,i)=>`<tr><td><b class="serif" style="font-size:1.3rem">${i+1}</b></td>
      <td><a href="movie.html?id=${m.id}"><b>${esc(m.title)}</b></a> <span class="meta">(${m.year})</span></td>
      <td class="amber"><b>★ ${m.rating.toFixed(1)}</b></td><td class="hide-sm">${moveHTML(m.move)}</td></tr>`).join("")}</tbody></table>`;
}
const moveHTML=mv=>mv>0?`<span class="mov-up">▲ ${mv}</span>`:mv<0?`<span class="mov-down">▼ ${-mv}</span>`:`<span class="mov-same">— 0</span>`;

/* ---------------- browse movies ---------------- */
function initMovies(){
  const genreSel=$("#fGenre"),langSel=$("#fLang");
  genreSel.innerHTML=`<option value="">All genres</option>`+GENRES.map(g=>`<option>${g}</option>`).join("");
  langSel.innerHTML=`<option value="">All languages</option>`+LANGS.map(l=>`<option>${l}</option>`).join("");
  if(qs("genre")&&GENRES.includes(qs("genre")))genreSel.value=qs("genre");
  let view="grid";
  function render(){
    const q=$("#fSearch").value.trim().toLowerCase(),g=genreSel.value,dec=$("#fDecade").value,
          lang=langSel.value,min=+$("#fRating").value,sort=$("#fSort").value;
    let list=MOVIES.filter(m=>
      (!q||(m.title+" "+m.director+" "+m.cast.join(" ")).toLowerCase().includes(q))&&
      (!g||m.genres.includes(g))&&(!lang||m.lang===lang)&&m.rating>=min&&
      (!dec||Math.floor(m.year/10)*10===+dec));
    const by={rating:(a,b)=>b.rating-a.rating,year:(a,b)=>b.year-a.year,title:(a,b)=>a.title.localeCompare(b.title),votes:(a,b)=>b.votes-a.votes};
    list.sort(by[sort]);
    $("#resultCount").textContent=list.length+" of "+MOVIES.length+" films";
    $("#movieGrid").className=view==="grid"?"grid":"";
    $("#movieGrid").style.display=view==="grid"?"":"grid";
    $("#movieGrid").style.gap=view==="grid"?"":"14px";
    $("#movieGrid").innerHTML=list.length?list.map(m=>view==="grid"?posterCard(m):`
      <div class="list-row"><a href="movie.html?id=${m.id}"><img src="${m.img}" alt="Poster art for ${esc(m.title)}"></a>
      <div style="flex:1;min-width:0"><h3><a href="movie.html?id=${m.id}">${esc(m.title)}</a> <span class="meta">(${m.year})</span></h3>
      <p class="meta">${m.genres.join(" / ")} · ${runtimeFmt(m.runtime)} · ${m.lang} · Dir. ${esc(m.director)}</p>
      <p class="muted" style="margin-top:6px">${esc(m.synopsis)}</p></div>
      <div style="text-align:right;flex:none"><b class="amber" style="font-size:1.3rem">★ ${m.rating.toFixed(1)}</b><p class="meta">${fmtN(m.votes)} votes</p></div></div>`).join("")
      :`<div class="empty" style="grid-column:1/-1"><h3>No films match those filters</h3><p class="muted" style="margin:8px 0 16px">Try widening the rating floor or clearing the search.</p><button class="btn ghost sm" id="clearFilters">Clear all filters</button></div>`;
    const cf=$("#clearFilters");if(cf)cf.onclick=()=>{$("#fSearch").value="";genreSel.value="";langSel.value="";$("#fDecade").value="";$("#fRating").value="0";render()};
  }
  ["fSearch","fGenre","fDecade","fLang","fRating","fSort"].forEach(id=>$("#"+id).addEventListener("input",render));
  $("#viewGrid").onclick=()=>{view="grid";$("#viewGrid").classList.add("on");$("#viewList").classList.remove("on");render()};
  $("#viewList").onclick=()=>{view="list";$("#viewList").classList.add("on");$("#viewGrid").classList.remove("on");render()};
  render();
}

/* ---------------- movie detail ---------------- */
function breakdown(m){
  const seed=[...m.id].reduce((a,c)=>a+c.charCodeAt(0),0);
  const base=[62,21,10,4,3].map((v,i)=>Math.max(1,v+((seed>>(i*2))%9)-4));
  const total=base.reduce((a,b)=>a+b,0);
  return base.map(v=>Math.round(v/total*100));
}
function initMovie(){
  const m=movieById(qs("id"))||MOVIES[0];
  document.title=m.title+" ("+m.year+") — CineScope";
  const dir=personByName(m.director);
  const castHTML=m.cast.map(name=>{const p=personByName(name);
    return `<div class="list-row"><div class="avatar">${initials(name)}</div><div><b>${p?`<a href="people.html?id=${p.id}">${esc(name)}</a>`:esc(name)}</b><p class="meta">${p?esc(p.role)+" · "+esc(p.country):"Cast"}</p></div></div>`}).join("");
  const similar=MOVIES.filter(x=>x.id!==m.id&&x.genres.some(g=>m.genres.includes(g)))
    .sort((a,b)=>b.rating-a.rating).slice(0,5);
  const bars=breakdown(m);
  $("#movieDetail").innerHTML=`
  <div class="detail-grid">
    <div><article class="poster-card"><div class="poster"><img src="${m.img}" alt="Poster art for ${esc(m.title)}">
      <span class="score">★ ${m.rating.toFixed(1)}</span></div></article>
      <div style="display:grid;gap:10px;margin-top:16px">
        <button class="btn wide" id="wlBtn"></button>
        <button class="btn ghost wide" id="watchedBtn"></button>
        <button class="btn ghost wide" id="shareBtn">⧉ Copy link to this film</button>
      </div></div>
    <div>
      <div class="eyebrow">${m.genres.join(" · ")} · ${esc(m.country)}</div>
      <h1>${esc(m.title)}</h1>
      <p class="meta" style="font-size:1rem;margin-top:10px">${m.year} · ${runtimeFmt(m.runtime)} · ${m.lang} · Rated ${m.cert} · Box office ${m.boxoffice}</p>
      <p style="margin-top:14px;font-size:1.15rem">${starsHTML(m.rating)} <b class="amber">${m.rating.toFixed(1)} / 10</b> <span class="muted">from ${fmtN(m.votes)} member votes</span></p>
      <p class="muted" style="margin-top:18px;font-size:1.06rem;max-width:68ch">${esc(m.synopsis)}</p>
      <p style="margin-top:18px"><b>Directed by</b> ${dir?`<a class="amber" href="people.html?id=${dir.id}"><b>${esc(m.director)}</b></a>`:esc(m.director)}</p>
      <p style="margin-top:6px">${m.genres.map(g=>`<a class="chip hot" href="movies.html?genre=${encodeURIComponent(g)}">${g}</a>`).join("")}</p>
      <div class="grid2" style="margin-top:28px;align-items:start">
        <div class="card"><div class="body"><h3 style="margin-bottom:12px">Rate this film</h3>
          <div class="rate-stars" id="rateStars">${[1,2,3,4,5].map(n=>`<button data-star="${n}" aria-label="${n} stars">★</button>`).join("")}</div>
          <p class="meta" id="rateNote" style="margin-top:8px"></p>
          <h3 style="margin:22px 0 10px">Rating breakdown</h3>
          ${bars.map((pct,i)=>`<div class="bar-row"><span>${5-i} ★</span><span class="bar"><i style="width:${pct}%"></i></span><span>${pct}%</span></div>`).join("")}
        </div></div>
        <div class="card"><div class="body"><h3 style="margin-bottom:12px">Where to watch</h3>
          ${SERVICES.map(s=>`<div class="list-row" style="margin-bottom:10px"><div class="avatar sm">${initials(s.name)}</div>
            <div style="flex:1"><b>${s.name}</b><p class="meta">${s.note}</p></div>
            <button class="btn sm ghost watchBtn" data-service="${s.name}">Watch</button></div>`).join("")}
          <p class="meta">Availability checked for Bangladesh. Premium members see price history and alerts.</p>
        </div></div>
      </div>
    </div>
  </div>
  <section style="padding-bottom:0"><div class="sec-head"><div><div class="eyebrow">Cast & crew</div><h2>The people behind ${esc(m.title)}</h2></div>
    <a class="btn ghost sm" href="people.html">All people →</a></div>
    <div class="grid2">${dir?`<div class="list-row"><div class="avatar">${initials(dir.name)}</div><div><b><a href="people.html?id=${dir.id}">${esc(dir.name)}</a></b><p class="meta">Director · ${esc(dir.country)} · b. ${dir.born}</p></div></div>`:""}${castHTML}</div></section>
  <section style="padding-bottom:0"><div class="sec-head"><div><div class="eyebrow">Member voices</div><h2>Reviews</h2></div></div>
    <div class="grid2" id="reviewList"></div>
    <div class="card" style="margin-top:24px"><div class="body"><h3 style="margin-bottom:14px">Write your review</h3>
      <form id="reviewForm">
        <div class="field"><label for="revTitle">Headline</label><input id="revTitle" maxlength="90" required></div>
        <div class="field"><label>Your stars</label><div class="rate-stars" id="revStars">${[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}" aria-label="${n} stars">★</button>`).join("")}</div></div>
        <div class="field"><label for="revText">Your review</label><textarea id="revText" rows="4" maxlength="1200" required></textarea>
        <p class="err" id="revErr"></p></div>
        <button class="btn" type="submit">Publish review</button>
      </form></div></div></section>
  <section><div class="sec-head"><div><div class="eyebrow">Keep watching</div><h2>More like this</h2></div>
    <a class="btn ghost sm" href="movies.html">Browse all films →</a></div>
    <div class="strip">${similar.map(x=>posterCard(x)).join("")}</div></section>`;
  function paintButtons(){
    const wl=myWatchlist().includes(m.id),wt=myWatched().some(x=>x.id===m.id);
    $("#wlBtn").textContent=wl?"★ In your watchlist — tap to remove":"+ Add to watchlist";
    $("#wlBtn").classList.toggle("crim",wl);
    $("#watchedBtn").textContent=wt?"✓ Watched — in your diary":"Mark as watched";
  }
  paintButtons();
  $("#wlBtn").onclick=()=>{toggleWatchlist(m.id);paintButtons()};
  $("#watchedBtn").onclick=()=>{toggleWatched(m.id);paintButtons()};
  $("#shareBtn").onclick=async()=>{const url=location.href;
    try{await navigator.clipboard.writeText(url);toast("Link copied — share the film love")}
    catch(e){toast("Copy this link: "+url)}};
  $$(".watchBtn").forEach(b=>b.onclick=()=>toast(m.title+" is ready on "+b.dataset.service+" — enjoy the film"));
  function paintRating(){
    const mine=myRatings()[m.id]||0;
    $$("#rateStars button").forEach(b=>b.classList.toggle("lit",+b.dataset.star<=mine));
    $("#rateNote").textContent=mine?("You rated this "+mine+" of 5 stars. Tap again to change it."):"Tap a star — your rating is saved to your diary.";
  }
  paintRating();
  $$("#rateStars button").forEach(b=>b.onclick=()=>{
    const r=myRatings();r[m.id]=+b.dataset.star;saveBucket("ratings",r);paintRating();
    toast("You rated "+m.title+" "+b.dataset.star+" stars ★")});
  let revStars=5;
  function paintRevStars(){$$("#revStars button").forEach(b=>b.classList.toggle("lit",+b.dataset.star<=revStars))}
  paintRevStars();
  $$("#revStars button").forEach(b=>b.onclick=()=>{revStars=+b.dataset.star;paintRevStars()});
  function paintReviews(){
    const mine=store.get("reviews",[]).filter(r=>r.movieId===m.id).reverse();
    $("#reviewList").innerHTML=[...mine,...seededReviews(m)].map(reviewCard).join("");
  }
  paintReviews();
  $("#reviewForm").onsubmit=e=>{e.preventDefault();
    const title=$("#revTitle").value.trim(),text=$("#revText").value.trim();
    if(title.length<4||text.length<20){$("#revErr").textContent="Give your review a headline and at least a sentence or two (20+ characters).";return}
    $("#revErr").textContent="";
    const u=user();
    const revs=store.get("reviews",[]);
    revs.push({movieId:m.id,owner:identity(),name:u?u.name:"Guest cinephile",stars:revStars,title,text,
      date:new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})});
    store.set("reviews",revs);
    const r=myRatings();r[m.id]=revStars;saveBucket("ratings",r);paintRating();
    $("#revTitle").value="";$("#revText").value="";paintReviews();
    toast("Your review of "+m.title+" is live ★")};
}

/* ---------------- charts ---------------- */
function chartTable(list){
  return `<table><thead><tr><th>#</th><th></th><th>Film</th><th class="hide-sm">Genres</th><th>Rating</th><th class="hide-sm">Votes</th><th>Move</th></tr></thead><tbody>${
  list.map((m,i)=>`<tr><td><b class="serif" style="font-size:1.35rem">${i+1}</b></td>
    <td><a href="movie.html?id=${m.id}"><img class="thumb" src="${m.img}" alt="Poster art for ${esc(m.title)}"></a></td>
    <td><a href="movie.html?id=${m.id}"><b>${esc(m.title)}</b></a><p class="meta">${m.year} · ${esc(m.director)}</p></td>
    <td class="hide-sm">${m.genres.map(g=>`<span class="chip">${g}</span>`).join("")}</td>
    <td class="amber"><b>★ ${m.rating.toFixed(1)}</b></td><td class="hide-sm">${fmtN(m.votes)}</td>
    <td>${moveHTML(m.move)}</td></tr>`).join("")}</tbody></table>`;
}
function initCharts(){
  const ranked=[...MOVIES].sort((a,b)=>b.rating-a.rating||b.votes-a.votes);
  let mode="top";
  function render(){
    $$("#chartTabs .tab").forEach(t=>t.classList.toggle("on",t.dataset.mode===mode));
    if(mode==="top"){$("#chartBody").innerHTML=chartTable(ranked.slice(0,25));$("#chartNote").textContent="The definitive CineScope Top 25, weighted by member votes and rating velocity."}
    else if(mode==="genre"){
      $("#chartNote").textContent="The highest-rated film in every genre, ranked against each other.";
      const best=GENRES.map(g=>({g,m:[...MOVIES].filter(x=>x.genres.includes(g)).sort((a,b)=>b.rating-a.rating)[0]}))
        .sort((a,b)=>b.m.rating-a.m.rating);
      $("#chartBody").innerHTML=`<table><thead><tr><th>Genre</th><th>Champion film</th><th>Rating</th><th class="hide-sm">Films in genre</th></tr></thead><tbody>${
        best.map(({g,m})=>`<tr><td><a class="amber" href="movies.html?genre=${encodeURIComponent(g)}"><b>${g}</b></a></td>
        <td><a href="movie.html?id=${m.id}"><b>${esc(m.title)}</b></a> <span class="meta">(${m.year})</span></td>
        <td class="amber"><b>★ ${m.rating.toFixed(1)}</b></td><td class="hide-sm">${MOVIES.filter(x=>x.genres.includes(g)).length}</td></tr>`).join("")}</tbody></table>`;
    }else{
      $("#chartNote").textContent="Each decade's finest, side by side — proof that great cinema never goes out of style.";
      const decades=[...new Set(MOVIES.map(m=>Math.floor(m.year/10)*10))].sort();
      $("#chartBody").innerHTML=decades.map(d=>{
        const list=ranked.filter(m=>Math.floor(m.year/10)*10===d).slice(0,5);
        return `<h3 class="serif" style="margin:26px 0 12px;font-size:1.4rem">Best of the ${d}s</h3>${chartTable(list)}`}).join("");
    }
  }
  $$("#chartTabs .tab").forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
  render();
}

/* ---------------- people ---------------- */
function initPeople(){
  function render(){
    const q=$("#pSearch").value.trim().toLowerCase(),role=$("#pRole").value;
    const list=PEOPLE.filter(p=>(!q||(p.name+" "+p.country).toLowerCase().includes(q))&&(!role||p.role===role));
    $("#peopleCount").textContent=list.length+" of "+PEOPLE.length+" people";
    $("#peopleGrid").innerHTML=list.length?list.map(p=>{
      const films=personFilms(p);
      return `<article class="card"><div class="body">
        <div style="display:flex;gap:14px;align-items:center"><div class="avatar">${initials(p.name)}</div>
        <div><h3>${esc(p.name)}</h3><p class="meta">${p.role} · ${esc(p.country)} · b. ${p.born}</p></div></div>
        <p class="muted" style="margin:14px 0">${esc(p.bio)}</p>
        <p class="meta">${films.length} film${films.length===1?"":"s"} in the catalogue</p>
        <button class="btn sm ghost" style="margin-top:12px" data-person="${p.id}">View filmography</button>
      </div></article>`}).join("")
      :`<div class="empty" style="grid-column:1/-1"><h3>Nobody matches that search</h3><p class="muted" style="margin-top:8px">Try a different name or country.</p></div>`;
    $$("[data-person]").forEach(b=>b.onclick=()=>openPerson(b.dataset.person));
  }
  function openPerson(id){
    const p=PEOPLE.find(x=>x.id===id);if(!p)return;
    const films=personFilms(p).sort((a,b)=>b.year-a.year);
    $("#personModalBody").innerHTML=`
      <div style="display:flex;gap:16px;align-items:center"><div class="avatar" style="width:80px;height:80px;font-size:1.7rem">${initials(p.name)}</div>
      <div><h2 style="margin:0">${esc(p.name)}</h2><p class="meta">${p.role} · ${esc(p.country)} · Born ${p.born}</p></div></div>
      <p class="muted" style="margin:18px 0">${esc(p.bio)}</p>
      <h3 style="margin-bottom:12px">Filmography on CineScope</h3>
      <div style="display:grid;gap:10px">${films.map(m=>`
        <div class="list-row"><a href="movie.html?id=${m.id}"><img src="${m.img}" alt="Poster art for ${esc(m.title)}"></a>
        <div style="flex:1"><b><a href="movie.html?id=${m.id}">${esc(m.title)}</a></b>
        <p class="meta">${m.year} · ${m.director===p.name?"Director":"Cast"} · ${m.genres.join(" / ")}</p></div>
        <b class="amber">★ ${m.rating.toFixed(1)}</b></div>`).join("")}</div>`;
    $("#personModal").classList.add("open");
  }
  $("#pSearch").addEventListener("input",render);
  $("#pRole").addEventListener("input",render);
  $("#personModalClose").onclick=()=>$("#personModal").classList.remove("open");
  $("#personModal").addEventListener("click",e=>{if(e.target.id==="personModal")e.target.classList.remove("open")});
  render();
  if(qs("id"))openPerson(qs("id"));
}

/* ---------------- lists ---------------- */
function listCard(l,mine){
  const films=l.films.map(movieById).filter(Boolean);
  return `<article class="card"><div style="display:grid;grid-template-columns:repeat(4,1fr)">
    ${films.slice(0,4).map(m=>`<a href="movie.html?id=${m.id}"><img src="${m.img}" alt="Poster art for ${esc(m.title)}" style="width:100%;height:130px;object-fit:cover"></a>`).join("")}</div>
    <div class="body"><h3>${esc(l.title)}</h3><p class="meta">By ${esc(l.by||"You")} · ${films.length} films</p>
    <p class="muted" style="margin:10px 0">${esc(l.desc)}</p>
    <div>${films.map(m=>`<a class="chip" href="movie.html?id=${m.id}">${esc(m.title)}</a>`).join("")}</div>
    ${mine?`<button class="btn sm ghost" style="margin-top:14px" data-dellist="${l.id}">Delete this list</button>`:""}
    </div></article>`;
}
function initLists(){
  $("#curatedLists").innerHTML=CURATED_LISTS.map(l=>listCard(l,false)).join("");
  $("#filmPicker").innerHTML=MOVIES.map(m=>`<label><input type="checkbox" value="${m.id}">
    <img src="${m.img}" alt=""><span><b>${esc(m.title)}</b> <span class="meta">(${m.year}) · ★ ${m.rating.toFixed(1)}</span></span></label>`).join("");
  function paintMine(){
    const mine=myLists();
    $("#myLists").innerHTML=mine.length?mine.map(l=>listCard(l,true)).join("")
      :`<div class="empty" style="grid-column:1/-1"><h3>No lists of your own yet</h3>
        <p class="muted" style="margin-top:8px">Build your first one below — rainy-day favourites, Bangla essentials, anything.</p></div>`;
    $$("[data-dellist]").forEach(b=>b.onclick=()=>{
      saveBucket("lists",myLists().filter(l=>l.id!==b.dataset.dellist));paintMine();toast("List deleted")});
  }
  paintMine();
  $("#listForm").onsubmit=e=>{e.preventDefault();
    const title=$("#listTitle").value.trim(),desc=$("#listDesc").value.trim();
    const films=$$("#filmPicker input:checked").map(i=>i.value);
    if(title.length<3){$("#listErr").textContent="Give your list a title of at least 3 characters.";return}
    if(films.length<2){$("#listErr").textContent="Pick at least two films for your list.";return}
    $("#listErr").textContent="";
    const mine=myLists();mine.unshift({id:uid("LIST"),title,desc:desc||"A personal CineScope collection.",films});
    saveBucket("lists",mine);paintMine();
    $("#listTitle").value="";$("#listDesc").value="";$$("#filmPicker input:checked").forEach(i=>i.checked=false);
    toast("List “"+title+"” saved with "+films.length+" films ★");
    $("#myLists").scrollIntoView({behavior:"smooth"})};
}

/* ---------------- pricing & checkout ---------------- */
function initPricing(){
  let selected=PLANS[1],promo=0,method="bkash";
  const cur=premium();
  if(cur)$("#premiumStatus").innerHTML=`<div class="card" style="border-color:var(--amber);margin-bottom:26px"><div class="body">
    <b class="amber">★ You are a CineScope Premium member</b>
    <p class="muted" style="margin-top:6px">Plan: ${esc(cur.planName)} · Order ${esc(cur.orderId)} · ${cur.until?"Active until "+esc(cur.until):"Lifetime access"}. Thank you for keeping the projector running.</p></div></div>`;
  function paintPlans(){
    $("#planGrid").innerHTML=PLANS.map(p=>`<article class="plan ${p.hot?"hot":""}">
      ${p.hot?`<span class="hot-tag">Most loved</span>`:""}
      <h3>${p.name}</h3><p class="meta">${p.tag}</p>
      <p style="margin-top:14px"><span class="price">${tk(p.price)}</span> <span class="muted">${p.per}</span></p>
      <ul>${p.feats.map(f=>`<li>${f}</li>`).join("")}</ul>
      <button class="btn wide ${selected.id===p.id?"":"ghost"}" data-plan="${p.id}">${selected.id===p.id?"✓ Selected":"Choose "+p.name.replace("Premium ","")}</button>
    </article>`).join("");
    $$("[data-plan]").forEach(b=>b.onclick=()=>{selected=PLANS.find(p=>p.id===b.dataset.plan);paintPlans();paintSummary()});
  }
  function total(){return Math.round(selected.price*(1-promo))}
  function paintSummary(){
    $("#orderSummary").innerHTML=`
      <div style="display:flex;justify-content:space-between;padding:6px 0"><span>${selected.name}</span><b>${tk(selected.price)}</b></div>
      ${promo?`<div style="display:flex;justify-content:space-between;padding:6px 0;color:var(--green)"><span>Promo CINE20 (−20%)</span><b>−${tk(selected.price-total())}</b></div>`:""}
      <div style="display:flex;justify-content:space-between;padding:12px 0 4px;border-top:1px solid var(--line);font-size:1.15rem"><span>Total due today</span><b class="amber">${tk(total())}</b></div>`;
    $("#payBtn").textContent="Pay "+tk(total())+" & go Premium";
  }
  paintPlans();paintSummary();
  $("#promoBtn").onclick=()=>{
    const code=$("#promoCode").value.trim().toUpperCase();
    if(code==="CINE20"){promo=0.2;$("#promoMsg").textContent="CINE20 applied — 20% off. Nice taste in films and prices.";$("#promoMsg").style.color="var(--green)"}
    else{promo=0;$("#promoMsg").textContent="That code is not recognised. Try CINE20.";$("#promoMsg").style.color="var(--crimson)"}
    paintSummary()};
  $$("input[name=paymethod]").forEach(r=>r.onchange=()=>{
    method=r.value;
    $$(".pay-opt").forEach(o=>o.classList.toggle("sel",o.querySelector("input").value===method));
    $("#mobileField").style.display=method==="card"?"none":"";
    $("#cardFields").style.display=method==="card"?"":"none";
    $("#mobileLabel").textContent=(method==="bkash"?"bKash":"Nagad")+" account number";
  });
  $("#checkoutForm").onsubmit=e=>{e.preventDefault();
    const name=$("#coName").value.trim(),email=$("#coEmail").value.trim();
    let err="";
    if(name.length<3)err="Please enter your full name.";
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))err="Please enter a valid email address.";
    else if(method!=="card"&&!/^01[3-9]\d{8}$/.test($("#coMobile").value.trim()))err="Enter a valid 11-digit mobile number starting with 01.";
    else if(method==="card"){
      const num=$("#coCard").value.replace(/\s/g,"");
      if(!/^\d{16}$/.test(num))err="Card number must be 16 digits.";
      else if(!/^\d{2}\/\d{2}$/.test($("#coExpiry").value.trim()))err="Expiry must look like MM/YY.";
      else if(!/^\d{3}$/.test($("#coCvc").value.trim()))err="CVC must be 3 digits.";
    }
    $("#coErr").textContent=err;if(err)return;
    const orderId=uid("CS");
    const until=selected.id==="lifetime"?null:new Date(Date.now()+(selected.id==="yearly"?365:30)*864e5).toISOString().slice(0,10);
    const all=store.get("premium",{});
    all[identity()]={plan:selected.id,planName:selected.name,orderId,total:total(),method,until,date:new Date().toISOString().slice(0,10)};
    store.set("premium",all);
    const orders=store.get("orders",[]);orders.push({orderId,plan:selected.name,total:total(),method,email,date:new Date().toISOString().slice(0,10)});
    store.set("orders",orders);
    $("#checkoutWrap").innerHTML=`<div class="empty" style="border-style:solid;border-color:var(--amber)">
      <div class="avatar" style="margin:0 auto 16px">★</div>
      <h2>Welcome to Premium, ${esc(name.split(" ")[0])}!</h2>
      <p class="muted" style="margin:10px auto;max-width:52ch">Order <b>${orderId}</b> confirmed — ${selected.name} for ${tk(total())} via ${method==="card"?"card":method}.
      ${until?"Your membership runs until "+until+".":"Your lifetime membership never expires."}
      A receipt is on its way to ${esc(email)}.</p>
      <a class="btn" href="dashboard.html">Open my dashboard</a> <a class="btn ghost" href="charts.html">Explore Premium charts</a></div>`;
    toast("Premium activated ★ Order "+orderId);
    $("#checkoutWrap").scrollIntoView({behavior:"smooth"})};
}

/* ---------------- auth ---------------- */
const users=()=>store.get("users",[]);
function saveSession(u){store.set("session",{name:u.name,email:u.email})}
function initSignup(){
  if(user()){location.href="dashboard.html";return}
  $("#signupForm").onsubmit=e=>{e.preventDefault();
    const name=$("#suName").value.trim(),email=$("#suEmail").value.trim().toLowerCase(),
          pw=$("#suPw").value,pw2=$("#suPw2").value;
    let err="";
    if(name.length<3)err="Please enter your full name.";
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))err="Please enter a valid email address.";
    else if(pw.length<8)err="Password must be at least 8 characters.";
    else if(pw!==pw2)err="Passwords do not match.";
    else if(users().some(u=>u.email===email))err="An account with this email already exists — try logging in.";
    $("#suErr").textContent=err;if(err)return;
    const salt=uid("SALT");
    const all=users();all.push({name,email,salt,hash:hashPw(salt,pw),joined:new Date().toISOString().slice(0,10)});
    store.set("users",all);saveSession({name,email});mergeGuest(email);
    toast("Welcome to CineScope, "+name.split(" ")[0]+" ★");
    setTimeout(()=>location.href="dashboard.html",700)};
}
function initLogin(){
  if(user()){location.href="dashboard.html";return}
  $("#loginForm").onsubmit=e=>{e.preventDefault();
    const email=$("#liEmail").value.trim().toLowerCase(),pw=$("#liPw").value;
    const u=users().find(x=>x.email===email);
    if(!u||u.hash!==hashPw(u.salt,pw)){$("#liErr").textContent="Email or password is incorrect. New here? Create a free account.";return}
    $("#liErr").textContent="";saveSession(u);mergeGuest(email);
    toast("Welcome back, "+u.name.split(" ")[0]+" ★");
    setTimeout(()=>location.href="dashboard.html",700)};
}
function initForgot(){
  $("#forgotForm").onsubmit=e=>{e.preventDefault();
    const email=$("#foEmail").value.trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){$("#foErr").textContent="Please enter a valid email address.";return}
    const u=users().find(x=>x.email===email);
    $("#foErr").textContent="";
    $("#forgotWrap").innerHTML=`<div class="empty" style="border-style:solid">
      <div class="avatar" style="margin:0 auto 16px">✉</div><h2>Check your inbox</h2>
      <p class="muted" style="margin:10px auto;max-width:50ch">${u?
        "We sent a password reset link to <b>"+esc(email)+"</b>. It stays valid for 30 minutes — check spam if it hides.":
        "If an account exists for <b>"+esc(email)+"</b>, a reset link is on its way. New to CineScope? Joining takes a minute."}</p>
      <a class="btn" href="login.html">Back to log in</a> <a class="btn ghost" href="signup.html">Create account</a></div>`;
    toast("Reset instructions sent to "+email)};
}

/* ---------------- dashboard ---------------- */
function initDashboard(){
  const u=user();
  if(!u){$("#dashWrap").innerHTML=`<div class="empty"><div class="avatar" style="margin:0 auto 16px">★</div>
    <h2>Your cinema awaits</h2><p class="muted" style="margin:10px auto;max-width:48ch">Log in to see your watchlist, diary, ratings, reviews and lists — or join free and start your first list tonight.</p>
    <a class="btn" href="login.html">Log in</a> <a class="btn ghost" href="signup.html">Join free</a></div>`;return}
  const wl=myWatchlist().map(movieById).filter(Boolean);
  const diary=myWatched().map(x=>({...x,movie:movieById(x.id)})).filter(x=>x.movie).sort((a,b)=>b.date.localeCompare(a.date));
  const ratings=myRatings();
  const rated=Object.entries(ratings).map(([id,s])=>({movie:movieById(id),stars:s})).filter(x=>x.movie);
  const reviews=[...myReviews()].reverse();
  const lists=myLists();
  const hours=Math.round(diary.reduce((a,x)=>a+x.movie.runtime,0)/60*10)/10;
  const avg=rated.length?(rated.reduce((a,x)=>a+x.stars,0)/rated.length).toFixed(1):"—";
  const genreCount={};diary.forEach(x=>x.movie.genres.forEach(g=>genreCount[g]=(genreCount[g]||0)+1));
  const favGenre=Object.entries(genreCount).sort((a,b)=>b[1]-a[1])[0];
  const prem=premium();
  $("#dashWrap").innerHTML=`
    <div class="sec-head"><div><div class="eyebrow">My cinema</div>
      <h2>Good evening, ${esc(u.name.split(" ")[0])}</h2>
      <p class="muted">${esc(u.email)} ${prem?`· <span class="amber"><b>★ ${esc(prem.planName)}</b></span>`:`· <a class="amber" href="pricing.html"><b>Go Premium</b></a>`}</p></div>
      <button class="btn ghost sm" id="logoutBtn">Log out</button></div>
    <div class="kpi-grid">
      <div class="kpi"><b>${diary.length}</b><span class="muted">Films watched</span></div>
      <div class="kpi"><b>${hours}h</b><span class="muted">Hours in the dark</span></div>
      <div class="kpi"><b>${avg}${rated.length?" ★":""}</b><span class="muted">Your average rating</span></div>
      <div class="kpi"><b style="font-size:1.5rem;padding-top:8px">${favGenre?esc(favGenre[0]):"—"}</b><span class="muted">Favourite genre</span></div>
    </div>
    <section style="padding-bottom:0"><div class="sec-head"><h2 style="font-size:1.6rem">Watchlist</h2>
      <a class="btn ghost sm" href="movies.html">Find more films →</a></div>
      ${wl.length?`<div class="grid">${wl.map(m=>posterCard(m)).join("")}</div>`
        :`<div class="empty"><h3>Your watchlist is empty</h3><p class="muted" style="margin:8px 0 16px">Every great evening starts with a list.</p><a class="btn sm" href="charts.html">Start with the Top 25</a></div>`}</section>
    <section style="padding-bottom:0"><h2 style="font-size:1.6rem;margin-bottom:18px">Watched diary</h2>
      ${diary.length?`<div style="display:grid;gap:12px">${diary.map(x=>`
        <div class="list-row"><a href="movie.html?id=${x.movie.id}"><img src="${x.movie.img}" alt="Poster art for ${esc(x.movie.title)}"></a>
        <div style="flex:1"><b><a href="movie.html?id=${x.movie.id}">${esc(x.movie.title)}</a></b>
        <p class="meta">Watched ${esc(x.date)} · ${x.movie.year} · ${runtimeFmt(x.movie.runtime)}${ratings[x.movie.id]?" · You rated it "+ratings[x.movie.id]+" ★":""}</p></div>
        <button class="btn sm ghost" data-unwatch="${x.movie.id}">Remove</button></div>`).join("")}</div>`
        :`<div class="empty"><h3>No diary entries yet</h3><p class="muted" style="margin-top:8px">Mark a film as watched and it will be stamped here with the date.</p></div>`}</section>
    <section style="padding-bottom:0"><h2 style="font-size:1.6rem;margin-bottom:18px">My ratings & reviews</h2>
      ${rated.length?`<div style="display:grid;gap:12px;margin-bottom:20px">${rated.map(x=>`
        <div class="list-row"><a href="movie.html?id=${x.movie.id}"><img src="${x.movie.img}" alt="Poster art for ${esc(x.movie.title)}"></a>
        <div style="flex:1"><b><a href="movie.html?id=${x.movie.id}">${esc(x.movie.title)}</a></b>
        <p class="meta">CineScope ★ ${x.movie.rating.toFixed(1)}</p></div>
        <span>${starsHTML(x.stars*2)} <b>${x.stars}/5</b></span></div>`).join("")}</div>`:`<p class="muted" style="margin-bottom:16px">You have not rated any films yet — tap the stars on any film page.</p>`}
      ${reviews.length?`<div class="grid2">${reviews.map(r=>{const m=movieById(r.movieId);return `<div>${reviewCard(r)}${m?`<p class="meta" style="margin-top:8px">On <a class="amber" href="movie.html?id=${m.id}"><b>${esc(m.title)}</b></a></p>`:""}</div>`}).join("")}</div>`:""}</section>
    <section style="padding-bottom:0"><div class="sec-head"><h2 style="font-size:1.6rem">My lists</h2>
      <a class="btn ghost sm" href="lists.html">Create a list →</a></div>
      ${lists.length?`<div class="grid2">${lists.map(l=>listCard(l,true)).join("")}</div>`
        :`<div class="empty"><h3>No lists yet</h3><p class="muted" style="margin-top:8px">Curate your own festival programme.</p></div>`}</section>
    <section><h2 style="font-size:1.6rem;margin-bottom:18px">Account settings</h2>
      <div class="card"><div class="body">
      <form id="settingsForm">
        <div class="field"><label for="setName">Display name</label><input id="setName" value="${esc(u.name)}" required></div>
        <div class="field"><label for="setEmail">Email</label><input id="setEmail" type="email" value="${esc(u.email)}" required></div>
        <div class="field"><label for="setTheme">Theme</label>
          <select id="setTheme"><option value="dark">Dark cinema</option><option value="light">Light matinee</option></select></div>
        <p class="err" id="setErr"></p>
        <button class="btn" type="submit">Save settings</button>
      </form>
      <p class="muted" style="margin-top:18px">${prem?`Premium: <b>${esc(prem.planName)}</b> · Order ${esc(prem.orderId)} · ${prem.until?"Until "+esc(prem.until):"Lifetime"}`:`You are on the free plan. <a class="amber" href="pricing.html"><b>Explore Premium →</b></a>`}</p>
      </div></div></section>`;
  $("#setTheme").value=store.get("theme","dark");
  $$("[data-unwatch]").forEach(b=>b.onclick=()=>{toggleWatched(b.dataset.unwatch);initDashboard()});
  $$("[data-dellist]").forEach(b=>b.onclick=()=>{saveBucket("lists",myLists().filter(l=>l.id!==b.dataset.dellist));toast("List deleted");initDashboard()});
  $("#logoutBtn").onclick=()=>{localStorage.removeItem("cinescope_session");toast("Logged out — see you at the next screening");setTimeout(()=>location.href="index.html",700)};
  $("#settingsForm").onsubmit=e=>{e.preventDefault();
    const name=$("#setName").value.trim(),email=$("#setEmail").value.trim().toLowerCase();
    if(name.length<3){$("#setErr").textContent="Display name needs at least 3 characters.";return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){$("#setErr").textContent="Please enter a valid email address.";return}
    if(email!==u.email&&users().some(x=>x.email===email)){$("#setErr").textContent="That email already belongs to another account.";return}
    $("#setErr").textContent="";
    const all=users();const rec=all.find(x=>x.email===u.email);
    if(rec){rec.name=name;rec.email=email;store.set("users",all)}
    if(email!==u.email){["ratings","watchlist","watched","lists","premium"].forEach(kind=>{
      const b=store.get(kind,{});if(b[u.email]!==undefined){b[email]=b[u.email];delete b[u.email];store.set(kind,b)}});
      const revs=store.get("reviews",[]);revs.forEach(r=>{if(r.owner===u.email)r.owner=email});store.set("reviews",revs)}
    saveSession({name,email});
    const theme=$("#setTheme").value;store.set("theme",theme);document.documentElement.dataset.theme=theme;
    toast("Settings saved ★");initDashboard()};
}

/* ---------------- contact & faq ---------------- */
function initContact(){
  $("#contactForm").onsubmit=e=>{e.preventDefault();
    const name=$("#ctName").value.trim(),email=$("#ctEmail").value.trim(),
          topic=$("#ctTopic").value,msg=$("#ctMsg").value.trim();
    let err="";
    if(name.length<3)err="Please enter your name.";
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))err="Please enter a valid email address.";
    else if(msg.length<15)err="Tell us a little more — at least 15 characters.";
    $("#ctErr").textContent=err;if(err)return;
    const all=store.get("messages",[]);all.push({name,email,topic,msg,date:new Date().toISOString().slice(0,10)});
    store.set("messages",all);
    $("#contactWrap").innerHTML=`<div class="empty" style="border-style:solid">
      <div class="avatar" style="margin:0 auto 16px">✉</div><h2>Message received</h2>
      <p class="muted" style="margin:10px auto;max-width:50ch">Thanks, ${esc(name.split(" ")[0])}. Our ${esc(topic.toLowerCase())} team replies within one working day to ${esc(email)}.</p>
      <a class="btn" href="movies.html">Back to the movies</a></div>`;
    toast("Message sent — talk soon")};
}
function initFaq(){
  $("#faqList").innerHTML=FAQS.map(([q,a])=>`<div class="item">
    <button class="q" type="button">${esc(q)}<span>+</span></button><div class="a">${esc(a)}</div></div>`).join("");
  $$("#faqList .item").forEach(item=>{
    item.querySelector(".q").onclick=()=>{
      const open=item.classList.contains("open");
      $$("#faqList .item").forEach(i=>{i.classList.remove("open");i.querySelector(".q span").textContent="+"});
      if(!open){item.classList.add("open");item.querySelector(".q span").textContent="−"}}});
}

/* ---------------- boot ---------------- */
document.addEventListener("DOMContentLoaded",()=>{
  renderChrome();
  const page=document.body.dataset.page;
  ({home:initHome,movies:initMovies,movie:initMovie,charts:initCharts,people:initPeople,
    lists:initLists,pricing:initPricing,login:initLogin,signup:initSignup,forgot:initForgot,
    dashboard:initDashboard,contact:initContact,faq:initFaq}[page]||(()=>{}))();
});
