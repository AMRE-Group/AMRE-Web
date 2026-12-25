// Story chapters. Each one filters the map. Copy uses only figures in projects.js.
const N=(...a)=>p=>a.includes(p.name), C=(...a)=>p=>a.includes(p.cat);
window.CHAPTERS=[
{t:"The whole picture",pick:()=>true,body:[
"Four groups are reshaping Los Angeles at the same time: public agencies, private developers, studios and tech companies, and institutions such as hospitals, universities and museums.",
"They are not moving at the same speed. Public agencies have the money and long timelines. Developers have approvals and few cranes. Studios are in a shakeout. Institutions are quietly buying.",
"Step through the chapters to see each part of the story on the map, or use the filters to explore on your own."]},
{t:"Public money leads",pick:C("transit","government"),body:[
D=>{const t=D.reduce((s,p)=>s+(p.cost||0),0),g=D.filter(p=>["transit","government"].includes(p.cat)).reduce((s,p)=>s+(p.cost||0),0);return `About ${Math.round(g/t*100)}% of the reported dollars here are public. Metro, the airport, the city and the county account for roughly $${Math.round(g/1e9)}B of the $${Math.round(t/1e9)}B total.`},
"The biggest numbers are also the furthest away. The Sepulveda line ($24B) and the K Line north through West Hollywood (up to $15B) have approved routes and no construction date.",
"What is real now: the subway to Westwood, due in 2027; the airport rebuild; and the $2.6B Convention Center expansion, under construction since October 2025."]},
{t:"2028 sets the calendar",pick:N("LA Convention Center expansion","LAX roadway improvements (ATMP)","LAX Terminal 5 rebuild","LAX Automated People Mover","Metro D Line Extension, Section 2","Metro D Line Extension, Section 3","Vermont Avenue bus rapid transit","The Broad expansion","La Brea Tar Pits rebuild","SoFi Stadium World Cup and Olympic changes","Intuit Dome","UCLA Olympic Village","Exposition Park south lawn park and garage","Crypto.com Arena renovation","Lucas Museum of Narrative Art","Samuel Oschin Air and Space Center","LACMA David Geffen Galleries","Hollywood Park Studios","Warner Bros. Ranch Lot","Kali Hotel and Rooftop","Colburn Center","Dodger Stadium upgrades","Inglewood Transit Connector","Inglewood transit and mobility improvements"),body:[
"The Olympics are the deadline everyone is building toward. The Convention Center must be Games-ready by March 2028, then pauses for the summer and finishes in 2029. LAX Terminal 5 reopens in 2028. The last two subway sections open in 2027.",
"Culture is timed to it too. The Lucas Museum, LACMA's new building and the Air and Space Center all opened in 2026. The Broad expansion and the Tar Pits reopen in 2028.",
"Not everything made it. Inglewood's $2B people mover was cancelled and replaced with a $261M street and transit plan. The airport's own people mover is built and still not open."]},
{t:"Approved is not built",pick:p=>["development","hotel"].includes(p.cat)&&["Approved","Planned","Stalled"].includes(p.status),body:[
D=>{const d=D.filter(p=>["development","hotel"].includes(p.cat)),n=f=>d.filter(f).length;return `City Hall keeps saying yes. Of ${d.length} private development and hotel projects on this map, ${n(p=>["Approved","Planned"].includes(p.status))} are approved or planned. Only ${n(p=>p.status==="Under construction")} are under construction.`},
"Approvals are piling up without cranes. Crossroads Hollywood was approved in 2019. Times Mirror Square and the 70-story 1045 Olive were approved in 2021. None has started. The Oceanwide graffiti towers sat unfinished from 2019 until new buyers began cleaning them in July 2026.",
"The pattern suggests the bottleneck is financing, not permission. A vote at City Council is the start of the story, not the end."]},
{t:"Offices become homes",pick:p=>/conversion|to apartments/i.test(p.name)&&p.cat==="development"||N("Wilshire Courtyard towers","2143 E Violet towers","10950 Washington (former NFL Media)","Modera Santa Monica","1723 Cloverfield","Landmark Residences (Barrington Plaza)")(p),body:[
"Developers are giving up on new offices. Onni dropped its office plans for apartments twice in 2026: 2,586 homes in two 67-story towers at Wilshire Courtyard, and two towers on Violet Street in the Arts District.",
"Jamison is turning six office buildings along Wilshire and Downtown into more than 2,500 homes, including the former ARCO tower and the LA World Trade Center.",
"The same switch is happening in Westwood, Santa Monica and Culver City, where office sites are being refiled as apartments."]},
{t:"The studio shakeout",pick:C("studio"),body:[
"The biggest studio landlord of the last cycle came apart in 2026. Hackman Capital paid $1.85B for Radford Studio Center in 2021. After a default, Netflix bought it for $380M.",
"Television City's $1.25B expansion won City Council approval in January 2025 and was in default by June 2026. New stages in Boyle Heights opened without an anchor tenant.",
"Companies that make their own content are still building: Fox has a $1.5B plan in Century City, Warner Bros. opened 16 stages at its Ranch lot, and new stages are rising in Hollywood and Inglewood."]},
{t:"Tech picks its spots",pick:p=>p.cat==="tech"||p.name==="UCLA Research Park",body:[
"Tech is growing where it owns and shrinking where it rents. Apple is building a 536,000 sq ft campus it owns in Culver City. Google filed in December 2026 for a new 268,000 sq ft building on land it owns in Playa Vista.",
"Meanwhile Meta is leaving its Playa Vista offices, and Google never moved into the former Westside Pavilion. UCLA bought that building for $700M and is turning it into a research park.",
"TikTok still leases about 262,000 sq ft in Culver City, with no change found since its January 2026 ownership deal."]},
{t:"Institutions are the steady buyers",pick:p=>["institution","culture"].includes(p.cat)||N("LA County HQ move to Gas Company Tower","Capital Group headquarters")(p),body:[
"When private buyers pull back, hospitals, universities and government step in. Cedars-Sinai bought the Beverly Connection shopping center for $270M. LA County bought the Gas Company Tower for $200M. Capital Group bought its own headquarters for $210M.",
"UCLA is building in Westwood, Mid-Wilshire and Rancho Park at once. Cedars-Sinai is building a new hospital in Marina del Rey and two towers at its main campus.",
"Museums delivered: about $2.2B of new buildings opened in 2026 at the Lucas Museum, LACMA and the California Science Center."]},
{t:"Luxury still gets financed",pick:p=>p.cat==="hotel"||N("One Beverly Hills (Aman hotel and residences)","Louis Vuitton flagship (former Cheval Blanc site)","Century City Center")(p),body:[
"The top of the market is the exception to the financing problem. One Beverly Hills, with its Aman hotel and residences, closed $4.3B in financing in March 2026 and is now reported as a $10B project.",
"Around it: a Corinthia hotel announced in December 2026, a Frank Gehry Louis Vuitton building on Rodeo Drive, and a new Century City tower leased to CAA.",
"Ordinary hotels are a different story. Big plans in Downtown and Santa Monica are approved and waiting, and few new rooms will open before the Games."]},
{t:"Crenshaw to Culver City",pick:N("Apple Culver Crossings campus","Apple 8777 Washington","Cumulus District","Habitat","Costco and 800 apartments","3200 S La Cienega","Stocker Street Creative","Baldwin Hills Crenshaw Plaza","Destination Crenshaw","9000 Venice Blvd","Amazon at Culver Studios and Culver Steps","TikTok US headquarters","5757 Uplander Way","6201 Bristol Parkway","10950 Washington (former NFL Media)"),body:[
"One corridor shows every part of the story at once. Apple is finishing its campus on the Culver City line. A Costco with 800 apartments above it opens in early 2027 in Baldwin Hills.",
"The Baldwin Hills Crenshaw Plaza redevelopment broke ground in March 2026 after years of planning. A studio campus on Stocker Street cleared its appeals in June.",
"Housing is following the Expo Line: 379 apartments approved by the La Cienega/Jefferson station, next to Cumulus and the new Habitat complex."]}
];
