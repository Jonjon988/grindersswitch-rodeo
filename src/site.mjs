// Facts used across the site. Change them here, then run the build.
export const site = {
  name: "Grinders Switch Rodeo",
  url: "https://grindersswitch.rodeo/",
  tagline: "Investing in the future of agriculture, one rodeo at a time.",
  phone: "931-623-3339",
  facebook: "https://www.facebook.com/profile.php?id=61583968534432",
  sponsorPdf: "/files/grinders-switch-rodeo-sponsorship-2027.pdf",
  year: 2026,
  cssVersion: "25",
  // Fixed photo behind every page: Jennifer's black and white bronc shot, the same one the old GoDaddy site used.
  background: "bronc-bw",
  venue: {
    name: "Cross Roads Cowboy Church",
    // Street address from the 2027 flyer.
    address: { streetAddress: "9460 Missionary Ridge Rd", addressLocality: "Bon Aqua", addressRegion: "TN", postalCode: "37025", addressCountry: "US" },
  },
};

export const contacts = [
  { label: "General questions", email: "info@grindersswitch.rodeo" },
  { label: "Sponsorships", email: "sponsor@grindersswitch.rodeo" },
  { label: "Vendors", email: "vendor@grindersswitch.rodeo" },
  { label: "Rodeo queens", email: "queens@grindersswitch.rodeo" },
  { label: "Volunteers", email: "volunteer@grindersswitch.rodeo" },
];

// Start times are not set yet, so these are dates only. When times are known use e.g. "2027-04-02T19:00-05:00".
export const eventNights = [
  { label: "Night 1", date: "2027-04-02", start: "2027-04-02" },
  { label: "Night 2", date: "2027-04-03", start: "2027-04-03" },
];

// Sponsors thanked on /sponsors/. Add a sponsor only after the rodeo confirms them.
// level must be one of the keys in sponsorLevels. url is optional (their own website or Facebook page).
// Example: { name: "Smith Feed and Seed", level: "arena", url: "https://example.com" }
export const sponsors = [];

// Sponsors of the first rodeo (April 2026), thanked on /sponsors/. Package levels were not tracked that year.
// url is the business's own website, or its Facebook page when it has no working website; checked against the rodeo's own
// Sponsorship Spotlight posts. Left out when we cannot be sure which page is theirs. about is one plain sentence on what they do.
// logo is the key of src/img/sponsor-logo-<key>.webp, made by scripts/sponsor_logos.py; left out when they have no real logo.
export const sponsors2026 = [
  { name: "Advocate Auto Body", kind: "auto", logo: "advocate", url: "https://advocateautobody.com", about: "Collision repair and paint shop on Highway 100 in Lyles." },
  { name: "All Tennessee Truck and Equipment Repair", kind: "auto", url: "https://www.facebook.com/p/All-Tennessee-Truck-and-Equipment-Repair-61576969105446/", about: "Truck and equipment repair, including hydraulics, based in Centerville." },
  { name: "BooneTop Farms & Feed", kind: "farm", logo: "boonetop", url: "https://boonetopfarmsandfeed.com/", about: "Family-run feed store in Centerville selling livestock and pet feed." },
  { name: "Breece Excavating", kind: "build", url: "https://www.breecetruckingandexcavating.com/", about: "Grading, excavating, land clearing and trucking company in Bon Aqua." },
  { name: "Brothers In Business", kind: "build", logo: "brothers", url: "https://brothersinbusiness.org", about: "Family- and veteran-owned roofing, remodeling and construction company in Dickson." },
  { name: "Burke Building & Feed Supplies", kind: "build", logo: "burke", url: "https://www.facebook.com/Burke2345", about: "Building, roofing and feed supply store in Dickson." },
  { name: "Bylers Building Supply", kind: "build", logo: "bylers-supply", url: "https://bylers.us/", about: "Building supply store in Centerville." },
  { name: "Bylers Quality Construction", kind: "build", logo: "bylers-construction", url: "https://bylersqualityconstruction.co/", about: "Builds barndominiums, homes, garages, shops and pole barns in Centerville." },
  { name: "Centerville Custom & Collision", kind: "auto", logo: "centerville-custom", url: "https://www.facebook.com/p/Centerville-Custom-Collision-100095418769333/", about: "Body shop in Centerville that repairs and customizes cars, trucks and motorcycles." },
  { name: "Centerville Print Lab", kind: "shops", logo: "print-lab", url: "https://www.facebook.com/profile.php?id=61572949233863", about: "Makes custom prints, vinyl decals and signs in Centerville." },
  { name: "Cross Roads Cowboy Church", kind: "community", logo: "crossroads", url: "https://crossroadscowboychurch.org", about: "Cowboy church in Bon Aqua and the home of our rodeo." },
  { name: "Diamond D Performance Horses", kind: "farm" },
  { name: "Dickson County Equipment Co.", kind: "farm", logo: "dce", url: "https://dicksoncountyequipment.com/", about: "Family-owned lawn and farm equipment dealer in Dickson, with parts and service." },
  { name: "Double R Ranch Horses", kind: "farm", url: "https://www.facebook.com/doublerranchhorses/", about: "Horse ranch in Lyles that trains and sells trail and ranch horses." },
  { name: "Farm Bureau Insurance", kind: "community", logo: "farm-bureau", url: "https://www.fbitn.com/tn/hickman-county/centerville/hickman-centerville-agency", about: "Farm, home, auto and life insurance office in Centerville." },
  { name: "Farm Credit Mid-America", kind: "farm", logo: "fcma", url: "https://www.fcma.com/locations/detail/dickson-tn", about: "Farm and rural lending cooperative; its Dickson office serves Hickman County." },
  { name: "Farmers Friend", kind: "farm", logo: "farmers-friend", url: "https://farmersfriend.com", about: "Makes and sells high tunnels, tools and supplies for small farms, based in Centerville." },
  { name: "Fussell's Shop", kind: "shops", logo: "fussells", url: "https://www.fussellsshop.com/", about: "Men's and boys' clothing store in Dickson, with western wear, open since 1936." },
  { name: "Linita's Catering & Food Truck", kind: "shops", url: "https://www.linitascateringtruck.com/", about: "Catering and food truck based in Nunnelly, serving Hickman County and nearby counties." },
  { name: "McEwen Logging", kind: "build", logo: "mcewen", url: "https://mcewenexcavation.com/", about: "Family-owned logging, land clearing and excavation company in Vanleer." },
  { name: "Papa KayJoe's BBQ", kind: "shops", url: "https://www.facebook.com/p/Papa-KayJoes-BBQ-100057749406028/", about: "Family-run barbecue restaurant in Centerville, open since 2000." },
  { name: "Pears Farrier Co.", kind: "farm", logo: "pears", url: "https://www.facebook.com/profile.php?id=61579429491839", about: "Horseshoeing and farrier work across middle Tennessee." },
  { name: "Piney River Resort", kind: "shops", logo: "piney", url: "https://www.pineyriverresort.com/", about: "RV park and campground with tiny homes and glamping on the Piney River in Bon Aqua." },
  { name: "Prince Hardware", kind: "build", logo: "prince", url: "https://www.facebook.com/princehardwarellc/", about: "Long-running hardware store on North Central Avenue in Centerville." },
  { name: "Reiselman Ford", kind: "auto", logo: "reiselman", url: "https://www.reiselmanford.com/", about: "Ford dealership in Dickson that sells and services new and used vehicles." },
  { name: "Salvation Seekers", kind: "shops", about: "Faith-based shop selling accessories, gifts and home decor." },
  { name: "Straight N Square Fencing", kind: "farm", url: "https://www.facebook.com/p/Straight-N-Square-fencing-and-Handyman-100069834909315/", about: "Builds farm and livestock fencing and does handyman work." },
  { name: "Superior Gutter Solutions", kind: "build", logo: "superior", url: "https://www.superiorguttersolutions.com", about: "Installs, cleans and repairs seamless gutters and gutter guards, based in Centerville." },
  { name: "WoodmenLife", kind: "community", logo: "woodmen", url: "https://www.woodmenlife.org", about: "Member-owned life insurance company whose local chapters do community service." },
];

// Groups for the 2026 sponsor wall, in the order they show on /sponsors/.
export const sponsorKinds = [
  { key: "farm", label: "Farm, ranch and horses" },
  { key: "build", label: "Building and land" },
  { key: "auto", label: "Cars and trucks" },
  { key: "shops", label: "Food, shops and fun" },
  { key: "community", label: "Faith, insurance and community" },
];

// Package levels, biggest first. These match the packages on /sponsor/.
export const sponsorLevels = [
  { key: "outgate", label: "Out Gate Banner" },
  { key: "chute", label: "Chute Gate Banners" },
  { key: "event", label: "Event Sponsors" },
  { key: "pickup", label: "Pickup Men Shirts" },
  { key: "arena", label: "Arena Banners" },
  { key: "driveway", label: "Driveway Signs" },
];

// Rodeo store: a Printify Pop-Up Store. Printify hosts the cart and checkout, and prints and ships each order.
// url: the Pop-Up Store address once it is set up, for example "https://grinders-switch-rodeo.printify.me".
// Each product: { name, price (retail dollars, a number), url (its page on the Pop-Up Store),
//   image (photo slug made by scripts/photos.py from the Printify mockup), alt, colors (short text, optional) }.
// While products is empty, /store/ says "Coming soon".
export const store = { url: "", products: [] };
