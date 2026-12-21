/* Permanent Summer Voyages — content data (FR / EN) */
window.CONFIG = {
  brand: "Permanent Summer",
  sub: "Voyages",
  phone: "+351 924 477 353",
  whatsapp: "351924477353",          // international format, digits only
  email: "contact@permanentsummervoyages.com",
  calendly: "https://calendly.com/permanentsummer/30min",
  formEndpoint: "https://api.web3forms.com/submit", // brief, quote and venue forms post here (Web3Forms); empty = WhatsApp/email fallback
  formKey: "ae8706f8-69b7-46ea-bfd6-c9eda57715db", // Web3Forms access key (public by design, submissions go to permanentsummerlda@gmail.com)
  social: { facebook: "", instagram: "" }, // paste full profile URLs here; empty = icon shown as "link to add"
  hours: { fr: "Du lundi au samedi. Assistance voyage 7j/7.", en: "Monday to Saturday. Travel support 7 days a week." }
};

window.IMG = {
  mauritius:"1513415277900-a62401e19be4", mauritius2:"1513415563383-4e580ed27a46", mauritius3:"1537640685236-a9df2496e232", mauritius4:"1507187632231-5beb21a654a2", mauritius5:"1513414653395-3bb68df4b2b3", mauritius6:"1513415431848-a433b3de449f",
  rodrigues:"1729702792235-2087c8511337", rodrigues2:"1730882995557-67318f396e12",
  reunion:"1585697386654-e025feaa654a", reunion2:"1580910727537-e4c80c6a6a29",
  seychelles:"1553829176-61484f865ac3", seychelles2:"1617362985992-d0b6814cacef",
  maldives:"1590523277543-a94d2e4eb00b", maldives2:"1602002418679-43121356bf41",
  madagascar:"1558694440-03ade9215d7b", madagascar2:"1570742544137-3a469196c32b",
  capetown:"1580060839134-75a5edca2e99", capetown2:"1581596326248-f55ac7852760",
  kruger:"1580552309834-9a9b1de80492", kruger2:"1586943353950-95bdbe3207a1",
  zanzibar:"1575999502951-4ab25b5ca889", zanzibar2:"1646668072507-b2215b873c70",
  kenya:"1519659528534-7fd733a832a0", kenya2:"1518459384564-ecfd8e80721f",
  marrakech:"1597212618440-806262de4f6b", marrakech2:"1587974928442-77dc3e0dba72",
  dubai:"1512453979798-5ea266f8880c", dubai2:"1580674684081-7617fbf3d745",
  abudhabi:"1512632578888-169bbbc64f33", abudhabi2:"1612207644086-243779ab1013",
  oman:"1585134339424-0fc98d0bfe86", oman2:"1621680696874-edd80ce57b72",
  india:"1603262110263-fb0112e7cc33", india2:"1477587458883-47145ed94245",
  srilanka:"1566296314736-6eaac1ca0cb9", srilanka2:"1612862862126-865765df2ded",
  bali:"1555400038-63f5ba517a47", bali2:"1558005530-a7958896ec60",
  thailand:"1519451241324-20b4ea2c4220", thailand2:"1506665531195-3566af2b4dfa",
  singapore:"1525625293386-3f8f99389edd", singapore2:"1496939376851-89342e90adcd",
  japan:"1545569341-9eb8b30979d9", japan2:"1526481280693-3bfa7568e0f3",
  hongkong:"1620015092538-e33c665fc181", hongkong2:"1536599018102-9f803c140fc1",
  paris:"1499856871958-5b9627545d1a", paris2:"1502602898657-3e91760cbb34",
  london:"1513635269975-59663e0ac1ad", london2:"1486299267070-83823f5448dd",
  italy:"1583844056361-4418a8f2a985", italy2:"1568282167464-cb0d811b05c2",
  santorini:"1580502304784-8985b7eb7260", santorini2:"1570077188670-e3a8d69ac5ff",
  lisbon:"1585208798174-6cedd86e019a", lisbon2:"1558102400-72da9fdbecae",
  alps:"1507039102241-5ec61d624406", alps2:"1586752488885-6ce47fdfd874",
  lourdes:"1641070496002-8077aefba51c", lourdes2:"1641070977656-40142308ab27",
  rome:"1531572753322-ad063cecc140", rome2:"1610655769765-be8a0dd9627a",
  australia:"1624138784614-87fd1b6528f8", australia2:"1506973035872-a4ec16b8e8d9",
  honeymoon:"1568050878862-c8b4bdc99bc3", family:"1475503572774-15a45e5d60b9", wedding:"1605985687770-2e2e82c9b5f1",
  corporate:"1542744173-8e7e53415bb0", corporate2:"1524178232363-1fb2b075b655", ski:"1550503736-c1a2c9033c03",
  candles:"1476900164809-ff19b8ae5968", safari:"1577971132997-c10be9372519", souk:"1593029098077-ee36a677007c",
  reunite:"1558828514-2b140e975af2", market:"1535898331935-2d274aff0fbc", spa:"1729003702131-51807464dcec",
  plane:"1436491865332-7a61a109cc05", plane2:"1488085061387-422e29b40080", pool:"1543489822-c49534f3271f",
  map:"1516738901171-8eb4fc13bd20", cruise:"1554254648-2d58a1bc3fd5"
};

window.REGIONS = [
  { k:"eu", fr:"Europe", en:"Europe" },
  { k:"af", fr:"Afrique & Moyen-Orient", en:"Africa & Middle East" },
  { k:"as", fr:"Asie & océan Indien", en:"Asia & Indian Ocean" }
];

/* Group leisure trips (friends, families, celebrations, clubs).
   th = themes: amis friends · fam extended families · cel weddings & celebrations · club associations & clubs
   sport sports teams · pil pilgrimages · ski snow · sun winter sun · saf safaris · city city breaks
   fl = how to get there from Europe (indicative) */
window.DESTS = [
 { s:"portugal", r:"eu", img:["lisbon2","algarve2"], th:["amis","fam","cel","city","sun"],
   n:{fr:"Lisbonne & Algarve",en:"Lisbon & Algarve"}, c:{fr:"Portugal",en:"Portugal"},
   t:{fr:"Tramways, pastéis et falaises dorées, à 2 h 30 de presque partout.",en:"Trams, pastéis and golden cliffs, 2.5 hours from almost anywhere."},
   d:{fr:"Notre base. Deux nuits à Lisbonne, puis une grande villa en Algarve pour tout le groupe : la formule idéale pour un anniversaire, des retrouvailles entre amis ou une semaine en famille.",en:"Our home base. Two nights in Lisbon, then a big villa in the Algarve for the whole group: ideal for a milestone birthday, a friends' reunion or a family week."},
   when:{fr:"Avril à octobre ; l'Algarve est doux même en hiver.",en:"April to October; the Algarve stays mild even in winter."},
   fl:{fr:"Vols directs vers Lisbonne et Faro depuis la plupart des villes européennes, environ 2 à 3 h.",en:"Direct flights to Lisbon and Faro from most European cities, about 2–3 h."},
   it:{fr:["Alfama et le tram 28","Palais de Sintra","Villa en Algarve et grottes de Benagil en bateau","Dîner de poissons à Tavira"],en:["Alfama and tram 28","Sintra's palaces","Algarve villa and a boat to the Benagil caves","Seafood dinner in Tavira"]}},
 { s:"paris", r:"eu", img:["paris","paris2"], th:["city","fam","cel"],
   n:{fr:"Paris",en:"Paris"}, c:{fr:"France",en:"France"},
   t:{fr:"Un week-end de groupe qui ne s'improvise pas.",en:"A group weekend that shouldn't be improvised."},
   d:{fr:"Hôtel bien placé pour tout le monde, dîner privatisé, croisière sur la Seine et billets coupe-file : on gère le casse-tête des groupes dans une ville très demandée.",en:"A well-located hotel for everyone, a private dinner, a Seine cruise and skip-the-line tickets: we handle the group puzzle in a high-demand city."},
   when:{fr:"Mai–juin et septembre ; décembre pour les illuminations.",en:"May–June and September; December for the lights."},
   fl:{fr:"Vols directs et trains rapides depuis toute l'Europe.",en:"Direct flights and fast trains from all over Europe."},
   it:{fr:["Croisière privée sur la Seine","Montmartre avec un guide","Château de Versailles","Dîner privatisé dans un bistrot"],en:["Private Seine cruise","Montmartre with a guide","Palace of Versailles","Private dinner in a bistro"]}},
 { s:"londres", r:"eu", img:["london","london2"], th:["city"],
   n:{fr:"Londres",en:"London"}, c:{fr:"Royaume-Uni",en:"United Kingdom"},
   t:{fr:"Musées, West End et pubs, pour 10 ou pour 60.",en:"Museums, the West End and pubs, for 10 or 60."},
   d:{fr:"Places de comédie musicale, visites guidées et hôtels bien placés : un week-end prolongé en couple, en famille ou entre amis, avec les vols ou l'Eurostar réservés pour vous.",en:"Musical seats, guided tours and well-located hotels: a long weekend as a couple, a family or with friends, with flights or the Eurostar booked for you."},
   when:{fr:"Mai à septembre, et décembre.",en:"May to September, and December."},
   fl:{fr:"Vols directs depuis toute l'Europe, ou l'Eurostar depuis Paris et Bruxelles.",en:"Direct flights from all over Europe, or the Eurostar from Paris and Brussels."},
   it:{fr:["Westminster et Big Ben","British Museum","Comédie musicale dans le West End","Escapade à Oxford"],en:["Westminster and Big Ben","British Museum","A West End musical","Day trip to Oxford"]}},
 { s:"italie", r:"eu", img:["italy","italy2"], th:["cel","amis","fam"],
   n:{fr:"Côte amalfitaine",en:"Amalfi Coast"}, c:{fr:"Italie",en:"Italy"},
   t:{fr:"Positano, citrons et bateaux privés.",en:"Positano, lemons and private boats."},
   d:{fr:"Le décor rêvé pour un mariage à l'étranger ou un grand anniversaire : villas sur la falaise, bateau privé vers Capri et dîners en terrasse. Nous gérons les invités venus de plusieurs pays.",en:"The dream setting for a destination wedding or a big birthday: clifftop villas, a private boat to Capri and terrace dinners. We handle guests flying in from several countries."},
   when:{fr:"Mai, juin et septembre.",en:"May, June and September."},
   fl:{fr:"Vols directs vers Naples depuis la plupart des villes européennes, puis transfert.",en:"Direct flights to Naples from most European cities, then a transfer."},
   it:{fr:["Bateau privé vers Capri","Ruelles de Positano","Jardins de Ravello","Cours de cuisine à Sorrente"],en:["Private boat to Capri","The lanes of Positano","Ravello's gardens","Cooking class in Sorrento"]}},
 { s:"santorin", r:"eu", img:["santorini","santorini2"], th:["cel","amis"],
   n:{fr:"Santorin & Cyclades",en:"Santorini & Cyclades"}, c:{fr:"Grèce",en:"Greece"},
   t:{fr:"Dômes bleus, catamaran et couchers de soleil sur la caldeira.",en:"Blue domes, catamarans and sunsets over the caldera."},
   d:{fr:"Villas avec vue pour un groupe d'amis ou une célébration, catamaran privatisé, puis Paros ou Naxos en ferry pour prolonger.",en:"View villas for a group of friends or a celebration, a private catamaran, then a ferry to Paros or Naxos to extend the trip."},
   when:{fr:"Mai, juin et septembre.",en:"May, June and September."},
   fl:{fr:"Vols directs saisonniers depuis de nombreuses villes européennes, ou via Athènes.",en:"Seasonal direct flights from many European cities, or via Athens."},
   it:{fr:["Coucher de soleil à Oia","Catamaran privatisé dans la caldeira","Dégustation de vins volcaniques","Ferry vers Paros"],en:["Sunset in Oia","Private catamaran around the caldera","Volcanic wine tasting","Ferry to Paros"]}},
 { s:"rome", r:"eu", img:["rome","rome2"], th:["pil","city"],
   n:{fr:"Rome & Vatican",en:"Rome & the Vatican"}, c:{fr:"Italie",en:"Italy"},
   t:{fr:"Pèlerinages, voyages culturels et sorties d'associations.",en:"Pilgrimages, cultural trips and association outings."},
   d:{fr:"Musées réservés à l'avance, guides francophones ou anglophones, audiences et autocar privé : tout ce qui rend un voyage de groupe fluide à Rome.",en:"Museums booked ahead, French- or English-speaking guides, audiences and a private coach: everything that makes a group trip to Rome run smoothly."},
   when:{fr:"Mars à juin et septembre à novembre.",en:"March to June and September to November."},
   fl:{fr:"Vols directs vers Rome depuis toute l'Europe.",en:"Direct flights to Rome from all over Europe."},
   it:{fr:["Basilique Saint-Pierre","Musées du Vatican et Chapelle Sixtine","Colisée et Forum","Assise en excursion"],en:["St Peter's Basilica","Vatican Museums and Sistine Chapel","Colosseum and Forum","Day trip to Assisi"]}},
 { s:"lourdes", r:"eu", img:["lourdes","lourdes2","candles"], th:["pil"],
   n:{fr:"Lourdes",en:"Lourdes"}, c:{fr:"France, Pyrénées",en:"France, Pyrenees"},
   t:{fr:"Pèlerinages de paroisse, organisés de A à Z.",en:"Parish pilgrimages, organised end to end."},
   d:{fr:"Vols de groupe, hôtels proches du sanctuaire, accompagnement des personnes âgées ou à mobilité réduite, et extension possible à Paris ou Nevers.",en:"Group flights, hotels near the sanctuary, support for elderly and reduced-mobility pilgrims, and an optional extension to Paris or Nevers."},
   when:{fr:"Avril à octobre.",en:"April to October."},
   fl:{fr:"Vols vers Lourdes-Tarbes ou Toulouse, ou TGV depuis Paris.",en:"Flights to Lourdes-Tarbes or Toulouse, or the high-speed train from Paris."},
   it:{fr:["Procession aux flambeaux","Grotte de Massabielle","Messe internationale","Extension à Paris ou Nevers"],en:["Candlelight procession","Grotto of Massabielle","International Mass","Extension to Paris or Nevers"]}},
 { s:"alpes", r:"eu", img:["alps","alps2","ski"], th:["ski","fam","amis"],
   n:{fr:"Alpes",en:"The Alps"}, c:{fr:"Suisse, France, Autriche",en:"Switzerland, France, Austria"},
   t:{fr:"Chalets entiers, forfaits et cours de ski pour tout le groupe.",en:"Whole chalets, lift passes and ski lessons for the group."},
   d:{fr:"Un chalet avec chef pour 12 à 30 personnes, location de matériel réservée, moniteurs par niveau : la semaine au ski entre amis ou en famille, sans les heures de coordination.",en:"A catered chalet for 12 to 30 people, equipment hire booked, instructors by level: the ski week with friends or family, without the hours of coordination."},
   when:{fr:"Décembre à avril pour le ski, juin à septembre pour la randonnée.",en:"December to April for skiing, June to September for hiking."},
   fl:{fr:"Vols vers Genève, Zurich, Lyon ou Innsbruck, puis transfert en minibus.",en:"Flights to Geneva, Zurich, Lyon or Innsbruck, then a minibus transfer."},
   it:{fr:["Chalet avec chef","Cours de ski par niveau","Soirée fondue en altitude","Glacier Express ou randonnée en raquettes"],en:["Catered chalet","Ski lessons by level","Fondue night up the mountain","Glacier Express or snowshoe hike"]}},
 { s:"barcelone", r:"eu", img:["barcelona","barcelona2"], th:["city","amis"],
   n:{fr:"Barcelone",en:"Barcelona"}, c:{fr:"Espagne",en:"Spain"},
   t:{fr:"Gaudí, tapas et plage, pour tous les groupes.",en:"Gaudí, tapas and beach, for every kind of group."},
   d:{fr:"Un long week-end en couple, en famille ou entre amis : appartements avec terrasse, visites coupe-file de la Sagrada Família et les bonnes tables réservées pour vous.",en:"A long weekend as a couple, a family or with friends: apartments with terraces, skip-the-line Sagrada Família visits and the right tables booked for you."},
   when:{fr:"Avril à juin, septembre-octobre.",en:"April to June, September–October."},
   fl:{fr:"Vols directs depuis la quasi-totalité des villes européennes.",en:"Direct flights from almost every European city."},
   it:{fr:["Sagrada Família coupe-file","Tapas dans le Born","Catamaran au coucher du soleil","Montserrat en excursion"],en:["Skip-the-line Sagrada Família","Tapas in El Born","Sunset catamaran","Day trip to Montserrat"]}},
 { s:"marrakech", r:"af", img:["marrakech","marrakech2","agafay"], th:["cel","amis","sun","city"],
   n:{fr:"Marrakech",en:"Marrakech"}, c:{fr:"Maroc",en:"Morocco"},
   t:{fr:"Riads privatisés, souks et nuits dans l'Agafay.",en:"Private riads, souks and nights in the Agafay."},
   d:{fr:"La destination des grands anniversaires et des mariages à l'étranger : un riad entier pour le groupe, un dîner dans le désert, une journée dans l'Atlas.",en:"The go-to for milestone birthdays and destination weddings: a whole riad for the group, a desert dinner, a day in the Atlas."},
   when:{fr:"Mars à mai et septembre à novembre.",en:"March to May and September to November."},
   fl:{fr:"Vols directs depuis la plupart des villes européennes, environ 3 à 4 h.",en:"Direct flights from most European cities, about 3–4 h."},
   it:{fr:["Jardin Majorelle","Médina et souks avec un guide","Déjeuner dans l'Atlas","Nuit en camp dans l'Agafay"],en:["Jardin Majorelle","Medina and souks with a guide","Lunch in the Atlas","Night at an Agafay desert camp"]}},
 { s:"cape-town", r:"af", img:["capetown","capetown2"], th:["amis","fam","sun"],
   n:{fr:"Le Cap",en:"Cape Town"}, c:{fr:"Afrique du Sud",en:"South Africa"},
   t:{fr:"Table Mountain, vignobles et soleil pendant l'hiver européen.",en:"Table Mountain, winelands and sun during the European winter."},
   d:{fr:"Une ville à combiner avec Stellenbosch et un safari : parfait pour un grand voyage entre amis, une tournée sportive ou trois générations en famille.",en:"A city to pair with Stellenbosch and a safari: perfect for a big friends' trip, a sports tour or three generations travelling together."},
   when:{fr:"Octobre à avril.",en:"October to April."},
   fl:{fr:"Vols directs depuis Londres, Paris, Francfort ou Amsterdam (environ 11 à 12 h).",en:"Direct flights from London, Paris, Frankfurt or Amsterdam (about 11–12 h)."},
   it:{fr:["Téléphérique de Table Mountain","Pingouins de Boulders Beach","Dégustation à Stellenbosch","Route vers le Cap de Bonne-Espérance"],en:["Table Mountain cableway","Penguins at Boulders Beach","Wine tasting in Stellenbosch","Drive to the Cape of Good Hope"]}},
 { s:"kruger", r:"af", img:["kruger","kruger2","safari"], th:["saf","fam","amis"],
   n:{fr:"Kruger & Sabi Sand",en:"Kruger & Sabi Sand"}, c:{fr:"Afrique du Sud",en:"South Africa"},
   t:{fr:"Le Big Five, avec un lodge entier pour le groupe.",en:"The Big Five, with a whole lodge for the group."},
   d:{fr:"Lodges privatisés, safaris en 4x4 à l'aube et au crépuscule, dîners en boma. Facile à combiner avec Le Cap.",en:"Exclusive-use lodges, 4x4 game drives at dawn and dusk, boma dinners. Easy to pair with Cape Town."},
   when:{fr:"Mai à septembre, saison sèche.",en:"May to September, dry season."},
   fl:{fr:"Vol vers Johannesburg, puis vol court vers Skukuza ou Hoedspruit.",en:"Fly to Johannesburg, then a short hop to Skukuza or Hoedspruit."},
   it:{fr:["Vol vers Skukuza ou Hoedspruit","Safari à l'aube","Bush walk avec un ranger","Dîner en boma sous les étoiles"],en:["Fly to Skukuza or Hoedspruit","Dawn game drive","Bush walk with a ranger","Boma dinner under the stars"]}},
 { s:"kenya", r:"af", img:["kenya","kenya2"], th:["saf","cel"],
   n:{fr:"Kenya",en:"Kenya"}, c:{fr:"Masai Mara",en:"Masai Mara"},
   t:{fr:"La grande migration, au premier rang.",en:"The great migration, front row."},
   d:{fr:"Camps de toile privatisés, montgolfière au lever du jour et fin de séjour sur la côte de Diani : un voyage de célébration qu'un groupe n'oublie pas.",en:"Exclusive tented camps, a hot-air balloon at sunrise and a final stretch on the Diani coast: a celebration trip a group never forgets."},
   when:{fr:"Juillet à octobre pour la migration.",en:"July to October for the migration."},
   fl:{fr:"Vols directs vers Nairobi depuis Paris, Londres ou Amsterdam, puis vol de brousse.",en:"Direct flights to Nairobi from Paris, London or Amsterdam, then a bush flight."},
   it:{fr:["Vol de brousse vers le Mara","Montgolfière à l'aube","Rencontre dans un village masaï","Plage de Diani"],en:["Bush flight to the Mara","Sunrise hot-air balloon","Visit to a Maasai village","Diani beach"]}},
 { s:"zanzibar", r:"af", img:["zanzibar","zanzibar2"], th:["sun","amis","saf"],
   n:{fr:"Zanzibar",en:"Zanzibar"}, c:{fr:"Tanzanie",en:"Tanzania"},
   t:{fr:"Stone Town, épices et boutres au couchant.",en:"Stone Town, spices and dhows at sunset."},
   d:{fr:"Plages de Nungwi et Paje, ruelles de Stone Town, à combiner avec un safari en Tanzanie. Un grand voyage de groupe au soleil d'hiver.",en:"The beaches of Nungwi and Paje, the alleys of Stone Town, paired with a Tanzanian safari. A big winter-sun group trip."},
   when:{fr:"Juin à octobre et décembre à février.",en:"June to October and December to February."},
   fl:{fr:"Une escale, ou vols directs saisonniers depuis certaines villes européennes.",en:"One stop, or seasonal direct flights from some European cities."},
   it:{fr:["Ruelles de Stone Town","Ferme aux épices","Sortie en boutre à Nungwi","Snorkeling à Mnemba"],en:["Stone Town alleys","Spice farm tour","Dhow cruise at Nungwi","Snorkelling at Mnemba"]}},
 { s:"dubai", r:"af", img:["dubai","dubai2","souk"], th:["sun","city","fam","amis"],
   n:{fr:"Dubaï",en:"Dubai"}, c:{fr:"Émirats arabes unis",en:"United Arab Emirates"},
   t:{fr:"Soleil garanti en hiver, désert et hôtels pour les grands groupes.",en:"Guaranteed winter sun, desert and hotels built for big groups."},
   d:{fr:"Grands hôtels avec tarifs de groupe, safari dans le désert, sortie en dhow : une destination simple pour 15 ou 150 personnes, à 6 ou 7 h de l'Europe.",en:"Big hotels with group rates, a desert safari, a dhow cruise: an easy destination for 15 or 150 people, 6–7 hours from Europe."},
   when:{fr:"Novembre à mars.",en:"November to March."},
   fl:{fr:"Vols directs depuis la plupart des grandes villes européennes, environ 6 à 7 h.",en:"Direct flights from most major European cities, about 6–7 h."},
   it:{fr:["Burj Khalifa au coucher du soleil","Safari dans le désert et dîner","Souks de l'or et des épices","Croisière en dhow dans la marina"],en:["Burj Khalifa at sunset","Desert safari with dinner","Gold and spice souks","Dhow cruise in the marina"]}},
 { s:"oman", r:"af", img:["oman","oman2"], th:["sun","amis"],
   n:{fr:"Oman",en:"Oman"}, c:{fr:"Mascate & désert",en:"Muscat & desert"},
   t:{fr:"Wadis, forts et dunes de Wahiba.",en:"Wadis, forts and the Wahiba dunes."},
   d:{fr:"Un road trip en 4x4 avec chauffeurs pour tout le groupe, des camps dans le désert et des hôtels de grande qualité. Le Golfe sans les gratte-ciel.",en:"A 4x4 road trip with drivers for the whole group, desert camps and excellent hotels. The Gulf without the skyscrapers."},
   when:{fr:"Octobre à avril.",en:"October to April."},
   fl:{fr:"Vols directs ou une escale vers Mascate, environ 7 h.",en:"Direct or one stop to Muscat, about 7 h."},
   it:{fr:["Grande mosquée de Mascate","Baignade au Wadi Shab","Nuit dans les sables de Wahiba","Fort de Nizwa"],en:["Muscat Grand Mosque","Swimming in Wadi Shab","Night in the Wahiba Sands","Nizwa Fort"]}},
 { s:"thailande", r:"as", img:["thailand","thailand2"], th:["amis","sun","fam"],
   n:{fr:"Thaïlande",en:"Thailand"}, c:{fr:"Bangkok, Chiang Mai, îles",en:"Bangkok, Chiang Mai, islands"},
   t:{fr:"Street food, temples et îles d'Andaman.",en:"Street food, temples and the Andaman islands."},
   d:{fr:"Le grand voyage entre amis par excellence : Bangkok, un sanctuaire d'éléphants éthique, puis une villa sur une île. Nous coordonnons les vols de chacun.",en:"The ultimate friends' trip: Bangkok, an ethical elephant sanctuary, then a villa on an island. We coordinate everyone's flights."},
   when:{fr:"Novembre à mars.",en:"November to March."},
   fl:{fr:"Vols directs vers Bangkok depuis plusieurs villes européennes, ou une escale.",en:"Direct flights to Bangkok from several European cities, or one stop."},
   it:{fr:["Temples et marchés de Bangkok","Sanctuaire d'éléphants éthique","Phi Phi en bateau privé","Villa avec chef à Koh Samui ou Krabi"],en:["Bangkok temples and markets","Ethical elephant sanctuary","Phi Phi by private boat","Villa with a chef on Koh Samui or in Krabi"]}},
 { s:"bali", r:"as", img:["bali","bali2"], th:["amis","cel"],
   n:{fr:"Bali",en:"Bali"}, c:{fr:"Indonésie",en:"Indonesia"},
   t:{fr:"Rizières, temples et grandes villas pour le groupe.",en:"Rice terraces, temples and big villas for the group."},
   d:{fr:"Ubud pour la culture, Uluwatu pour les couchers de soleil, Canggu pour le surf. Des villas de 6 à 12 chambres, idéales pour une célébration entre amis.",en:"Ubud for culture, Uluwatu for sunsets, Canggu for surf. Villas with 6 to 12 bedrooms, perfect for a celebration with friends."},
   when:{fr:"Avril à octobre.",en:"April to October."},
   fl:{fr:"Une escale, souvent via Singapour, Doha ou Dubaï.",en:"One stop, often via Singapore, Doha or Dubai."},
   it:{fr:["Rizières de Tegallalang","Temple d'Uluwatu au couchant","Journée à Nusa Penida","Cours de cuisine balinaise"],en:["Tegallalang rice terraces","Uluwatu temple at sunset","Day trip to Nusa Penida","Balinese cooking class"]}},
 { s:"japon", r:"as", img:["japan","japan2"], th:["city","amis"],
   n:{fr:"Japon",en:"Japan"}, c:{fr:"Tokyo, Kyoto, Osaka",en:"Tokyo, Kyoto, Osaka"},
   t:{fr:"Temples, shinkansen et ryokans, réglés à la minute.",en:"Temples, bullet trains and ryokans, timed to the minute."},
   d:{fr:"Un voyage qui demande une organisation précise, encore plus en groupe : trains réservés, ryokans pour tous, guides et restaurants privatisés.",en:"A trip that needs precise planning, even more so as a group: trains reserved, ryokans for everyone, guides and private restaurants."},
   when:{fr:"Fin mars–avril (cerisiers) et novembre (érables).",en:"Late March–April (cherry blossom) and November (maples)."},
   fl:{fr:"Vols directs vers Tokyo depuis Paris, Londres, Francfort ou Amsterdam.",en:"Direct flights to Tokyo from Paris, London, Frankfurt or Amsterdam."},
   it:{fr:["Shibuya et Asakusa à Tokyo","Shinkansen vers Kyoto","Fushimi Inari et Gion","Nuit en ryokan à Hakone"],en:["Shibuya and Asakusa in Tokyo","Bullet train to Kyoto","Fushimi Inari and Gion","Ryokan night in Hakone"]}},
 { s:"sri-lanka", r:"as", img:["srilanka","srilanka2"], th:["fam","amis","sun"],
   n:{fr:"Sri Lanka",en:"Sri Lanka"}, c:{fr:"Île de thé et de temples",en:"Island of tea and temples"},
   t:{fr:"Trains dans le thé et plages du sud.",en:"Trains through tea country and southern beaches."},
   d:{fr:"Un circuit compact en minibus privé : Sigiriya, Kandy, Ella en train, puis la côte de Galle. Parfait pour une famille élargie ou un groupe d'amis.",en:"A compact circuit by private minibus: Sigiriya, Kandy, the train to Ella, then the Galle coast. Perfect for an extended family or a group of friends."},
   when:{fr:"Décembre à avril pour le sud et l'ouest.",en:"December to April for the south and west."},
   fl:{fr:"Une escale, souvent via le Golfe.",en:"One stop, usually via the Gulf."},
   it:{fr:["Rocher de Sigiriya","Temple de la Dent à Kandy","Train panoramique vers Ella","Fort de Galle"],en:["Sigiriya Rock","Temple of the Tooth, Kandy","Scenic train to Ella","Galle Fort"]}},
 { s:"inde", r:"as", img:["india","india2"], th:["cel","pil"],
   n:{fr:"Inde",en:"India"}, c:{fr:"Rajasthan & Triangle d'or",en:"Rajasthan & Golden Triangle"},
   t:{fr:"Palais, couleurs et mariages hors du commun.",en:"Palaces, colour and unforgettable weddings."},
   d:{fr:"Delhi, Agra, Jaipur et Udaipur, ou un mariage dans un palais du Rajasthan. Nous gérons visas, trains, autocars et hébergements pour tous les invités.",en:"Delhi, Agra, Jaipur and Udaipur, or a wedding in a Rajasthan palace. We handle visas, trains, coaches and rooms for every guest."},
   when:{fr:"Octobre à mars.",en:"October to March."},
   fl:{fr:"Vols directs vers Delhi et Mumbai depuis plusieurs villes européennes.",en:"Direct flights to Delhi and Mumbai from several European cities."},
   it:{fr:["Vieux Delhi en rickshaw","Taj Mahal au lever du soleil","Fort d'Amber à Jaipur","Lacs d'Udaipur"],en:["Old Delhi by rickshaw","Taj Mahal at sunrise","Amber Fort, Jaipur","The lakes of Udaipur"]}},
 { s:"maurice", r:"as", img:["mauritius","mauritius3","mauritius5"], th:["cel","fam","sun"],
   n:{fr:"Île Maurice",en:"Mauritius"}, c:{fr:"Océan Indien",en:"Indian Ocean"},
   t:{fr:"Lagons, resorts et mariages au soleil d'hiver.",en:"Lagoons, resorts and winter-sun weddings."},
   d:{fr:"Resorts adaptés aux grands groupes, catamaran vers l'île aux Cerfs, randonnée au Morne. Une destination idéale pour un mariage à l'étranger ou une grande réunion de famille.",en:"Resorts that suit large groups, a catamaran to Île aux Cerfs, a hike up Le Morne. Ideal for a destination wedding or a big family reunion."},
   when:{fr:"Mai à décembre.",en:"May to December."},
   fl:{fr:"Vols directs depuis Paris et Londres (environ 11 à 12 h), ou via Dubaï.",en:"Direct flights from Paris and London (about 11–12 h), or via Dubai."},
   it:{fr:["Catamaran vers l'île aux Cerfs","Chamarel et Black River Gorges","Randonnée du Morne","Dîner sur la plage"],en:["Catamaran to Île aux Cerfs","Chamarel and Black River Gorges","Le Morne hike","Dinner on the beach"]}},
 { s:"seychelles", r:"as", img:["seychelles","seychelles2"], th:["cel","sun"],
   n:{fr:"Seychelles",en:"Seychelles"}, c:{fr:"Mahé, Praslin, La Digue",en:"Mahé, Praslin, La Digue"},
   t:{fr:"Granit rose et catamaran entre les îles.",en:"Pink granite and island-hopping by catamaran."},
   d:{fr:"Un catamaran privatisé pour 8 à 12 personnes, ou un combiné d'îles en ferry : la célébration la plus mémorable de l'océan Indien.",en:"A private catamaran for 8 to 12 people, or island-hopping by ferry: the most memorable celebration in the Indian Ocean."},
   when:{fr:"Avril–mai et octobre–novembre, mer calme.",en:"April–May and October–November, calm seas."},
   fl:{fr:"Une escale via le Golfe, ou vols directs saisonniers.",en:"One stop via the Gulf, or seasonal direct flights."},
   it:{fr:["Arrivée à Mahé, Beau Vallon","Ferry pour Praslin, Vallée de Mai","Anse Source d'Argent à La Digue","Snorkeling à Curieuse"],en:["Arrive in Mahé, Beau Vallon","Ferry to Praslin, Vallée de Mai","Anse Source d'Argent on La Digue","Snorkelling at Curieuse"]}},
 { s:"maldives", r:"as", img:["maldives","maldives2"], th:["cel","sun"],
   n:{fr:"Maldives",en:"Maldives"}, c:{fr:"Atolls de l'océan Indien",en:"Indian Ocean atolls"},
   t:{fr:"Une île-hôtel entière pour votre groupe.",en:"A whole island resort for your group."},
   d:{fr:"Pour un anniversaire marquant ou un voyage de célébration : nous comparons les resorts, les transferts en hydravion et les formules repas pour le groupe.",en:"For a landmark birthday or a celebration trip: we compare resorts, seaplane transfers and meal plans for the group."},
   when:{fr:"Novembre à avril, saison sèche.",en:"November to April, dry season."},
   fl:{fr:"Une escale via le Golfe ou Istanbul, puis hydravion ou bateau.",en:"One stop via the Gulf or Istanbul, then seaplane or speedboat."},
   it:{fr:["Hydravion au-dessus des atolls","Plongée avec raies manta","Dîner sur banc de sable","Croisière au coucher du soleil"],en:["Seaplane over the atolls","Diving with manta rays","Dinner on a sandbank","Sunset cruise"]}}
];

window.THEMES = [
 { k:"amis", img:"grp_friends", fr:"Entre amis", en:"Friends' trips", d:{fr:"Un grand voyage à 10, 20 ou 30 : villas, activités et vols de chacun depuis sa ville, sans tableur partagé.",en:"A big trip for 10, 20 or 30: villas, activities and everyone's flights from their own city, with no shared spreadsheet."}},
 { k:"cel", img:"grp_celebrate", fr:"Mariages & célébrations", en:"Weddings & celebrations", d:{fr:"Mariage à l'étranger, anniversaire marquant, enterrement de vie de célibataire : les invités arrivent de partout, on coordonne tout.",en:"Destination weddings, milestone birthdays, bachelor and bachelorette trips: guests fly in from everywhere, we coordinate it all."}},
 { k:"fam", img:"family", fr:"Grandes familles", en:"Extended families", d:{fr:"Trois générations, plusieurs villes de départ, un seul dossier et un seul interlocuteur.",en:"Three generations, several departure cities, one booking and one contact."}},
 { k:"pil", img:"candles", fr:"Pèlerinages", en:"Pilgrimages", d:{fr:"Lourdes, Rome, l'Inde : des voyages de foi organisés avec soin pour les paroisses et associations.",en:"Lourdes, Rome, India: faith journeys carefully organised for parishes and associations."}},
 { k:"ski", img:"ski", fr:"Neige & montagne", en:"Snow & mountains", d:{fr:"Un chalet entier, les forfaits et les cours : la semaine au ski en groupe, organisée pour vous.",en:"A whole chalet, lift passes and lessons: the group ski week, organised for you."}},
 { k:"sun", img:"zanzibar2", fr:"Soleil d'hiver", en:"Winter sun", d:{fr:"Quand l'hiver s'installe en Europe, cap vers le soleil, à 3 ou 12 heures de vol.",en:"When winter settles over Europe, head for the sun, 3 or 12 hours away."}},
 { k:"saf", img:"safari", fr:"Safaris en groupe", en:"Group safaris", d:{fr:"Le Big Five en Afrique du Sud, au Kenya ou en Tanzanie, avec un lodge privatisé.",en:"The Big Five in South Africa, Kenya or Tanzania, with an exclusive-use lodge."}},
 { k:"city", img:"paris2", fr:"Escapades urbaines", en:"City breaks", d:{fr:"Quatre jours bien construits pour un groupe valent mieux que dix jours improvisés.",en:"Four well-planned days for a group beat ten improvised ones."}}
];

/* SAMPLE testimonials, shown with an "example" label. Replace with real client quotes (name, role, company) as soon as you have them. */
/* sample programmes shown on the business homepage (real formats we organise, not client quotes) */
window.PROGRAMS = [
 { r:"ericeira", img:"act_surfteam", pax:25, nights:3, t:{fr:"Surf avec moniteurs chaque matin, ateliers l'après-midi dans un hôtel perché sur la falaise, poisson grillé au port le soir.",en:"Surf with instructors every morning, workshops in the afternoon at a clifftop hotel, grilled fish at the harbour in the evening."}},
 { r:"lisbonne", img:"act_nata", pax:40, nights:3, t:{fr:"Atelier pastel de nata à Belém, chasse au trésor dans les ruelles de l'Alfama, voilier au coucher du soleil sur le Tage.",en:"Pastel de nata workshop in Belém, treasure hunt through the lanes of Alfama, sunset sailing on the Tagus."}},
 { r:"rome", img:"act_pasta", pax:30, nights:3, t:{fr:"Cours de pâtes fraîches avec une cheffe romaine, Colisée en visite privée à l'ouverture, dîner dans le Trastevere.",en:"Fresh pasta class with a Roman chef, private Colosseum visit at opening time, dinner in Trastevere."}},
 { r:"toscane", img:"act_wine", pax:18, nights:4, t:{fr:"Dégustation de Chianti chez le vigneron, vélo électrique dans le Val d'Orcia, dîner long table au milieu des vignes.",en:"Chianti tasting with the winemaker, e-bikes through the Val d'Orcia, a long-table dinner among the vines."}},
 { r:"majorque", img:"act_yachtparty", pax:20, nights:3, t:{fr:"Fête privée en bateau dans les criques, randonnée dans la Serra de Tramuntana, barbecue à la grande table d'un manoir majorquin.",en:"Private boat party in the coves, a hike in the Serra de Tramuntana, barbecue at the long table of a Mallorcan manor."}},
 { r:"marrakech", img:"act_quad", pax:40, nights:3, t:{fr:"Quad dans le désert d'Agafay, dîner sous une tente berbère au coucher du soleil, balade guidée dans la médina.",en:"Quad biking in the Agafay desert, sunset dinner under a Berber tent, a guided walk through the medina."}}
];

/* ---------- HOT DESTINATIONS (home "Group trips") — order = display order, use slugs from DESTS ---------- */
window.HOT = ["portugal","alpes","italie","santorin","cape-town","dubai"];

/* ---------- OFFERS — add new ones at the top. sample:true shows an "example" label; remove it for real offers.
   id: short url name · dest: slug from DESTS (optional) · img: key from IMG · price: text as shown · per: "per person" note
   tag: small label · valid: validity text · inc: what's included · cond: conditions ---------- */
window.OFFERS = []; /* real offers only: id, rdest, img, tag, title, price, per, valid, inc, cond (FR/EN) */

window.AMBASSADORS = []; /* traveller videos: { name, handle, dest, poster, video:"videos/x.mp4", trip, q } (FR/EN) */

/* ---------- COMPANY RETREATS ---------- */
window.RREGIONS = [
 { k:"pt", fr:"Portugal", en:"Portugal" },
 { k:"es", fr:"Espagne", en:"Spain" },
 { k:"it", fr:"Italie & Malte", en:"Italy & Malta" },
 { k:"gr", fr:"Grèce", en:"Greece" },
 { k:"fr", fr:"France", en:"France" },
 { k:"uk", fr:"Royaume-Uni & Irlande", en:"UK & Ireland" },
 { k:"bnl", fr:"Benelux", en:"Benelux" },
 { k:"nord", fr:"Pays nordiques", en:"Nordics" },
 { k:"ce", fr:"Europe centrale", en:"Central Europe" },
 { k:"ea", fr:"Balkans", en:"Balkans" },
 { k:"tr", fr:"Turquie & Géorgie", en:"Turkey & Georgia" },
 { k:"ma", fr:"Maroc", en:"Morocco" },
 { k:"afr", fr:"Maurice & Afrique du Sud", en:"Mauritius & South Africa" },
 { k:"me", fr:"Moyen-Orient", en:"Middle East" },
 { k:"latam", fr:"Amérique latine & Caraïbes", en:"Latin America & Caribbean" },
 { k:"na", fr:"Amérique du Nord", en:"North America" },
 { k:"asia", fr:"Asie", en:"Asia" },
 { k:"oc", fr:"Océanie", en:"Oceania" }
];

/* s: slug · r: region · img: [hero, second] · vibe: short tags · prog: 3-day sample programme */
window.RETREATS = [
 { s:"algarve", r:"pt", img:["algarve","algarve2"], vibe:{fr:["Mer","Surf","Villas"],en:["Sea","Surf","Villas"]},
   n:{fr:"Algarve",en:"Algarve"}, c:{fr:"Portugal",en:"Portugal"},
   t:{fr:"Falaises dorées, villas sur la mer et 300 jours de soleil.",en:"Golden cliffs, sea-view villas and 300 days of sun."},
   d:{fr:"Notre terrain de jeu. Des villas privatisées pour 10 à 40 personnes, des hôtels avec salles de réunion face à l'océan, et des activités à dix minutes : surf, bateau vers les grottes de Benagil, randonnée sur les falaises.",en:"Our home turf. Private villas for 10 to 40 people, hotels with meeting rooms facing the ocean, and activities ten minutes away: surf, boat trips to the Benagil caves, clifftop hikes."},
   acts:{fr:["Cours de surf en groupe","Bateau vers les grottes de Benagil","Randonnée des Sept Vallées suspendues","Dîner de fruits de mer face au coucher de soleil"],en:["Group surf lessons","Boat trip to the Benagil caves","Seven Hanging Valleys hike","Seafood dinner at sunset"]},
   stay:{fr:"Villas privées, quintas, hôtels boutique",en:"Private villas, quintas, boutique hotels"},
   fly:{fr:"Aéroport de Faro, vols directs depuis la plupart des capitales européennes (environ 2 à 3 h).",en:"Faro airport, direct flights from most European capitals (about 2–3 h)."},
   when:{fr:"Mars à juin, septembre à novembre.",en:"March to June, September to November."},
   prog:{fr:["Arrivée, villa, apéritif au coucher du soleil","Atelier le matin, surf l'après-midi, dîner sur la plage","Bateau vers Benagil, déjeuner, départ"],en:["Arrival, villa check-in, sunset drinks","Morning workshop, afternoon surf, beach dinner","Boat to Benagil, lunch, departures"]}},
 { s:"lisbonne", r:"pt", img:["lisbon","lisbon2"], vibe:{fr:["Ville","Rooftops","Culture"],en:["City","Rooftops","Culture"]},
   n:{fr:"Lisbonne",en:"Lisbon"}, c:{fr:"Portugal",en:"Portugal"},
   t:{fr:"Une capitale lumineuse, facile d'accès depuis toute l'Europe.",en:"A sunlit capital, easy to reach from anywhere in Europe."},
   d:{fr:"Idéale pour une équipe dispersée : beaucoup de vols directs, des lieux de travail inspirants et une vie le soir. Sintra et la côte sont à 30 minutes pour la journée nature.",en:"Ideal for a distributed team: plenty of direct flights, inspiring workspaces and great evenings. Sintra and the coast are 30 minutes away for the nature day."},
   acts:{fr:["Atelier dans un rooftop privatisé","Cours de cuisine portugaise","Tuk-tuk et Alfama","Journée à Sintra et Cascais"],en:["Workshop on a private rooftop","Portuguese cooking class","Tuk-tuk through Alfama","Day trip to Sintra and Cascais"]},
   stay:{fr:"Hôtels design, appartements de groupe, palais",en:"Design hotels, group apartments, palaces"},
   fly:{fr:"Vols directs depuis la plupart des villes européennes (environ 2 à 3 h).",en:"Direct flights from most European cities (about 2–3 h)."},
   when:{fr:"Toute l'année ; idéal de mars à juin et en septembre-octobre.",en:"Year-round; best March to June and September–October."},
   prog:{fr:["Arrivée, dîner dans l'Alfama","Atelier le matin, cours de cuisine, soirée sur un rooftop","Sintra et Cascais, départ"],en:["Arrival, dinner in Alfama","Morning workshop, cooking class, rooftop evening","Sintra and Cascais, departures"]}},
 { s:"ericeira", r:"pt", img:["ericeira","ericeira2"], vibe:{fr:["Surf","Nature","Décontracté"],en:["Surf","Nature","Laid-back"]},
   n:{fr:"Ericeira",en:"Ericeira"}, c:{fr:"Portugal",en:"Portugal"},
   t:{fr:"Réserve mondiale de surf, à 45 minutes de Lisbonne.",en:"A World Surfing Reserve, 45 minutes from Lisbon."},
   d:{fr:"Le spot préféré des startups. Selon le style de l'équipe, nous travaillons avec un hôtel boutique perché sur une falaise face à l'Atlantique, avec spa, chambres vue océan et espaces de réunion, ou avec une résidence les pieds dans le sable de la Praia do Sul : 35 appartements avec service quotidien, du studio au quatre-chambres, piscines intérieure et extérieure et un restaurant à cuisine ouverte face à la mer. Les vagues pour débutants et confirmés sont à deux pas.",en:"A startup favourite. Depending on the team's style, we work with a boutique clifftop hotel facing the Atlantic, with a spa, ocean-view rooms and meeting spaces, or with a beachfront residence right on Praia do Sul: 35 serviced apartments from studios to four-bedrooms, indoor and outdoor pools and an open-kitchen restaurant overlooking the sea. Waves for beginners and pros are steps away."},
   acts:{fr:["Cours de surf tous niveaux","Yoga au lever du soleil","Vélo électrique le long de la côte","Barbecue au coucher du soleil"],en:["Surf lessons for every level","Sunrise yoga","E-bike ride along the coast","Sunset barbecue"]},
   stay:{fr:"Hôtel boutique avec spa sur la falaise, appartements en bord de plage, surf houses",en:"Clifftop boutique hotel with spa, beachfront apartments, surf houses"},
   fly:{fr:"Aéroport de Lisbonne, puis 45 minutes de route.",en:"Lisbon airport, then a 45-minute drive."},
   when:{fr:"Avril à octobre.",en:"April to October."},
   prog:{fr:["Arrivée, surf house, barbecue","Yoga, atelier, session de surf","Vélo sur la côte, départ"],en:["Arrival, surf house, barbecue","Yoga, workshop, surf session","Coastal e-bike ride, departures"]}},
 { s:"porto", r:"pt", img:["porto","porto2"], vibe:{fr:["Ville","Vin","Vallée du Douro"],en:["City","Wine","Douro Valley"]},
   n:{fr:"Porto & Douro",en:"Porto & Douro"}, c:{fr:"Portugal",en:"Portugal"},
   t:{fr:"Une ville de caractère, puis les vignes en terrasses du Douro.",en:"A city with character, then the terraced vineyards of the Douro."},
   d:{fr:"Deux jours en ville, un jour dans une quinta du Douro : le meilleur des deux mondes. Parfait pour une équipe qui aime la bonne table.",en:"Two days in the city, one at a Douro wine estate: the best of both. Perfect for teams who love good food."},
   acts:{fr:["Croisière sur le Douro","Dégustation dans une quinta","Visite des caves de porto","Atelier dans un ancien entrepôt"],en:["Douro river cruise","Tasting at a wine estate","Port wine cellar visit","Workshop in a converted warehouse"]},
   stay:{fr:"Hôtels boutique, quintas viticoles",en:"Boutique hotels, wine estates"},
   fly:{fr:"Vols directs depuis de nombreuses villes européennes (environ 2 à 3 h).",en:"Direct flights from many European cities (about 2–3 h)."},
   when:{fr:"Avril à octobre ; septembre pour les vendanges.",en:"April to October; September for the harvest."},
   prog:{fr:["Arrivée, dîner dans la Ribeira","Atelier, caves de porto, soirée","Journée dans le Douro, départ"],en:["Arrival, dinner in Ribeira","Workshop, port cellars, evening out","Douro Valley day, departures"]}},
 { s:"madere", r:"pt", img:["madeira","madeira2"], vibe:{fr:["Nature","Randonnée","Aventure"],en:["Nature","Hiking","Adventure"]},
   n:{fr:"Madère",en:"Madeira"}, c:{fr:"Portugal",en:"Portugal"},
   t:{fr:"L'île de l'éternel printemps, entre falaises et forêts.",en:"The island of eternal spring, all cliffs and forests."},
   d:{fr:"Pour une équipe qui veut se dépasser : randonnées le long des levadas, canyoning, sorties en mer avec les dauphins. Le climat est doux toute l'année.",en:"For a team that wants a challenge: levada hikes, canyoning, boat trips with dolphins. Mild weather all year round."},
   acts:{fr:["Randonnée des levadas","Canyoning","Sortie en mer avec les dauphins","Dîner dans une quinta historique"],en:["Levada hike","Canyoning","Boat trip with dolphins","Dinner at a historic quinta"]},
   stay:{fr:"Quintas, hôtels avec vue mer",en:"Quintas, sea-view hotels"},
   fly:{fr:"Environ 1 h 45 depuis Lisbonne ; vols directs depuis plusieurs villes européennes.",en:"About 1 h 45 from Lisbon; direct flights from several European cities."},
   when:{fr:"Toute l'année.",en:"Year-round."},
   prog:{fr:["Arrivée, dîner à Funchal","Randonnée des levadas, atelier en fin de journée","Mer et dauphins, départ"],en:["Arrival, dinner in Funchal","Levada hike, late-afternoon workshop","Dolphin boat trip, departures"]}},
 { s:"acores", r:"pt", img:["azores","azores2"], vibe:{fr:["Nature","Volcans","Original"],en:["Nature","Volcanoes","Off the beaten track"]},
   n:{fr:"Açores",en:"Azores"}, c:{fr:"Portugal",en:"Portugal"},
   t:{fr:"Volcans, lacs verts et sources chaudes au milieu de l'Atlantique.",en:"Volcanoes, green lakes and hot springs in the middle of the Atlantic."},
   d:{fr:"La destination qui marque les esprits. Paysages de Nouvelle-Zélande en Europe, bains chauds naturels, observation des baleines. Idéal pour un séminaire déconnexion.",en:"The destination people remember. New Zealand landscapes in Europe, natural hot springs, whale watching. Ideal for a disconnect retreat."},
   acts:{fr:["Observation des baleines","Bain dans les sources chaudes","Randonnée autour des lacs de cratère","Repas cuit dans la terre volcanique"],en:["Whale watching","Hot-spring bathing","Crater-lake hike","Lunch cooked in volcanic ground"]},
   stay:{fr:"Hôtels nature, maisons de campagne",en:"Nature hotels, country houses"},
   fly:{fr:"Environ 2 h 30 depuis Lisbonne ; quelques vols directs depuis l'Europe.",en:"About 2 h 30 from Lisbon; some direct flights from Europe."},
   when:{fr:"Mai à octobre.",en:"May to October."},
   prog:{fr:["Arrivée à São Miguel, sources chaudes","Lacs de cratère, atelier, dîner local","Baleines, départ"],en:["Arrival on São Miguel, hot springs","Crater lakes, workshop, local dinner","Whale watching, departures"]}},
 { s:"majorque", r:"es", img:["mallorca","mallorca2"], vibe:{fr:["Mer","Villas","Soleil"],en:["Sea","Villas","Sun"]},
   n:{fr:"Majorque",en:"Mallorca"}, c:{fr:"Espagne",en:"Spain"},
   t:{fr:"Criques turquoise, fincas avec piscine et montagnes de la Tramuntana.",en:"Turquoise coves, fincas with pools and the Tramuntana mountains."},
   d:{fr:"Loin des plages bondées, nos lieux partenaires sont des manoirs majorquins au pied de la Serra de Tramuntana : une dizaine de suites, une grande salle de travail qui sert aussi de salle de yoga, une piscine, une cuisine partagée et une longue table à l'ombre pour les repas en équipe. Vélo, randonnée et catamaran sont organisés depuis le lieu, à 25 minutes de l'aéroport de Palma.",en:"Away from the crowded beaches, our partner venues are Mallorcan manor houses at the foot of the Serra de Tramuntana: around ten suites, a large workroom that doubles as a yoga studio, a pool, a shared kitchen and a long shaded table for team meals. Cycling, hiking and catamaran days are arranged from the venue, 25 minutes from Palma airport."},
   acts:{fr:["Journée en catamaran","Vélo dans la Tramuntana","Randonnée vers les villages de pierre","Barbecue et dîner à la grande table du manoir"],en:["Catamaran day","Cycling in the Tramuntana","Hike to the stone villages","Barbecue and dinner at the manor's long table"]},
   stay:{fr:"Manoirs et fincas privatisés de 10 à 20 chambres, hôtels boutique",en:"Exclusive-use manors and fincas with 10 to 20 rooms, boutique hotels"},
   fly:{fr:"Aéroport de Palma, vols directs depuis la plupart des villes européennes (environ 2 h).",en:"Palma airport, direct flights from most European cities (about 2 h)."},
   when:{fr:"Avril à juin, septembre-octobre.",en:"April to June, September–October."},
   prog:{fr:["Arrivée, finca, dîner sous les étoiles","Atelier, après-midi en catamaran","Village de Deià ou Sóller, départ"],en:["Arrival, finca, dinner under the stars","Workshop, afternoon catamaran","Deià or Sóller village, departures"]}},
 { s:"barcelone", r:"es", img:["barcelona","barcelona2"], vibe:{fr:["Ville","Plage","Gastronomie"],en:["City","Beach","Food"]},
   n:{fr:"Barcelone",en:"Barcelona"}, c:{fr:"Espagne",en:"Spain"},
   t:{fr:"Ville, plage et tapas, le trio gagnant.",en:"City, beach and tapas: the winning trio."},
   d:{fr:"Une valeur sûre pour les équipes tech : beaucoup de vols, des espaces de travail créatifs, la mer en ville et une scène culinaire unique.",en:"A safe bet for tech teams: lots of flights, creative workspaces, the sea in the city and a unique food scene."},
   acts:{fr:["Cours de paella","Voile au large de Barcelone","Visite Gaudí privée","Tour des bars à tapas"],en:["Paella cooking class","Sailing off Barcelona","Private Gaudí tour","Tapas crawl"]},
   stay:{fr:"Hôtels design, lofts, villas sur la côte",en:"Design hotels, lofts, coastal villas"},
   fly:{fr:"Vols directs depuis la plupart des villes européennes (environ 2 h).",en:"Direct flights from most European cities (about 2 h)."},
   when:{fr:"Avril à juin, septembre-octobre.",en:"April to June, September–October."},
   prog:{fr:["Arrivée, tapas dans le Born","Atelier, cours de paella, rooftop","Voile, départ"],en:["Arrival, tapas in El Born","Workshop, paella class, rooftop","Sailing, departures"]}},
 { s:"seville", r:"es", img:["seville","act_dinner2"], vibe:{fr:["Culture","Flamenco","Soleil"],en:["Culture","Flamenco","Sun"]},
   n:{fr:"Séville",en:"Seville"}, c:{fr:"Espagne",en:"Spain"},
   t:{fr:"Patios fleuris, flamenco et longues soirées andalouses.",en:"Flower-filled patios, flamenco and long Andalusian evenings."},
   d:{fr:"Une ville chaleureuse et très conviviale, parfaite pour célébrer une belle année. Les haciendas autour de la ville accueillent des groupes entiers.",en:"A warm, convivial city, perfect for celebrating a great year. Haciendas around the city host whole groups."},
   acts:{fr:["Soirée flamenco privée","Cours de cuisine andalouse","Kayak sur le Guadalquivir","Dîner dans une hacienda"],en:["Private flamenco evening","Andalusian cooking class","Kayaking on the Guadalquivir","Dinner at a hacienda"]},
   stay:{fr:"Haciendas, hôtels-palais",en:"Haciendas, palace hotels"},
   fly:{fr:"Vols directs depuis de nombreuses villes européennes (environ 2 à 3 h).",en:"Direct flights from many European cities (about 2–3 h)."},
   when:{fr:"Mars à mai, octobre-novembre (l'été est très chaud).",en:"March to May, October–November (summer is very hot)."},
   prog:{fr:["Arrivée, tapas dans Triana","Atelier, cours de cuisine, flamenco","Kayak, départ"],en:["Arrival, tapas in Triana","Workshop, cooking class, flamenco","Kayaking, departures"]}},
 { s:"rome", r:"it", img:["rome","rome2"], vibe:{fr:["Culture","Histoire","Gastronomie"],en:["Culture","History","Food"]},
   n:{fr:"Rome",en:"Rome"}, c:{fr:"Italie",en:"Italy"},
   t:{fr:"La ville éternelle, version équipe.",en:"The Eternal City, team edition."},
   d:{fr:"Des visites privées tôt le matin, un cours de pâtes fraîches et des dîners sur les places. Rome donne de l'ampleur à n'importe quel séminaire.",en:"Early private tours, a fresh pasta class and dinners on the piazzas. Rome gives any offsite a sense of occasion."},
   acts:{fr:["Cours de pâtes fraîches","Visite privée du Colisée","Vespa ou golf-cart dans la ville","Dîner sur une terrasse au coucher du soleil"],en:["Fresh pasta class","Private Colosseum tour","Vespa or golf-cart city tour","Sunset terrace dinner"]},
   stay:{fr:"Hôtels-palais, villas aux portes de Rome",en:"Palace hotels, villas just outside Rome"},
   fly:{fr:"Vols directs depuis la plupart des villes européennes (environ 2 à 3 h).",en:"Direct flights from most European cities (about 2–3 h)."},
   when:{fr:"Mars à juin, septembre à novembre.",en:"March to June, September to November."},
   prog:{fr:["Arrivée, dîner dans le Trastevere","Atelier, cours de pâtes, Rome en Vespa","Colisée au petit matin, départ"],en:["Arrival, dinner in Trastevere","Workshop, pasta class, Vespa tour","Early Colosseum visit, departures"]}},
 { s:"toscane", r:"it", img:["tuscany","tuscany2"], vibe:{fr:["Vignes","Villas","Art"],en:["Vineyards","Villas","Art"]},
   n:{fr:"Florence & Toscane",en:"Florence & Tuscany"}, c:{fr:"Italie",en:"Italy"},
   t:{fr:"Une villa dans les collines, Florence pour la journée.",en:"A villa in the hills, Florence for the day."},
   d:{fr:"Le décor parfait pour un séminaire de direction ou un comité stratégique : silence, beauté, très bonne table. Florence est à une demi-heure.",en:"The perfect setting for a leadership offsite: quiet, beauty, excellent food. Florence is half an hour away."},
   acts:{fr:["Dégustation de chianti","Cours de cuisine toscane","Vélo dans les vignes","Visite privée de Florence"],en:["Chianti tasting","Tuscan cooking class","Cycling through the vineyards","Private Florence tour"]},
   stay:{fr:"Villas, agritourismes, domaines viticoles",en:"Villas, agriturismi, wine estates"},
   fly:{fr:"Aéroports de Florence et Pise (environ 2 h depuis de nombreuses villes).",en:"Florence and Pisa airports (about 2 h from many cities)."},
   when:{fr:"Avril à juin, septembre-octobre.",en:"April to June, September–October."},
   prog:{fr:["Arrivée à la villa, dîner toscan","Atelier, dégustation, cours de cuisine","Florence, départ"],en:["Villa arrival, Tuscan dinner","Workshop, tasting, cooking class","Florence, departures"]}},
 { s:"milan-come", r:"it", img:["como","milan"], vibe:{fr:["Lac","Élégance","Design"],en:["Lake","Elegance","Design"]},
   n:{fr:"Milan & lac de Côme",en:"Milan & Lake Como"}, c:{fr:"Italie",en:"Italy"},
   t:{fr:"Le design milanais, puis les villas du lac de Côme.",en:"Milanese design, then the villas of Lake Como."},
   d:{fr:"Un jour à Milan pour l'inspiration, deux jours au lac pour réfléchir. Idéal pour récompenser une équipe ou recevoir des clients.",en:"One day in Milan for inspiration, two at the lake to think. Ideal to reward a team or host clients."},
   acts:{fr:["Bateau privé sur le lac","Apéritif milanais","Visite design à Milan","Randonnée au-dessus du lac"],en:["Private boat on the lake","Milanese aperitivo","Design tour in Milan","Hike above the lake"]},
   stay:{fr:"Villas historiques, hôtels au bord du lac",en:"Historic villas, lakeside hotels"},
   fly:{fr:"Aéroports de Milan ; le lac est à environ 1 h de route.",en:"Milan airports; the lake is about 1 h by road."},
   when:{fr:"Avril à octobre.",en:"April to October."},
   prog:{fr:["Arrivée à Milan, apéritif","Route vers le lac, atelier dans une villa","Bateau privé, départ"],en:["Arrival in Milan, aperitivo","Drive to the lake, workshop in a villa","Private boat, departures"]}},
 { s:"pouilles", r:"it", img:["puglia2","puglia"], vibe:{fr:["Mer","Masserias","Authentique"],en:["Sea","Masserias","Authentic"]},
   n:{fr:"Pouilles",en:"Puglia"}, c:{fr:"Italie",en:"Italy"},
   t:{fr:"Masserias blanches, oliviers centenaires et eau cristalline.",en:"White masserias, ancient olive trees and crystal-clear water."},
   d:{fr:"L'Italie authentique, encore peu connue des équipes. Une masseria privatisée, des trulli d'Alberobello et des criques pour se baigner.",en:"Authentic Italy, still little known by teams. A private masseria, the trulli of Alberobello and coves for swimming."},
   acts:{fr:["Cours d'orecchiette","Bateau le long des grottes","Visite d'Alberobello","Dîner sous les oliviers"],en:["Orecchiette pasta class","Boat trip along the sea caves","Alberobello visit","Dinner under the olive trees"]},
   stay:{fr:"Masserias, villas",en:"Masserias, villas"},
   fly:{fr:"Aéroports de Bari et Brindisi, vols directs depuis plusieurs villes européennes.",en:"Bari and Brindisi airports, direct flights from several European cities."},
   when:{fr:"Mai à juin, septembre-octobre.",en:"May to June, September–October."},
   prog:{fr:["Arrivée à la masseria, dîner","Atelier, cours de pâtes, baignade","Bateau, Polignano a Mare, départ"],en:["Masseria arrival, dinner","Workshop, pasta class, swim","Boat trip, Polignano a Mare, departures"]}},
 { s:"vienne", r:"ce", img:["vienna","vienna2"], vibe:{fr:["Ville","Élégance","Cafés"],en:["City","Elegance","Cafés"]},
   n:{fr:"Vienne",en:"Vienna"}, c:{fr:"Autriche",en:"Austria"},
   t:{fr:"Palais, cafés viennois et vignes au bord de la ville.",en:"Palaces, Viennese cafés and vineyards on the edge of town."},
   d:{fr:"Très bien organisée, élégante et facile d'accès depuis toute l'Europe centrale. Les heurigen, ces tavernes viticoles, sont parfaits pour un dîner d'équipe.",en:"Well organised, elegant and easy to reach from all of Central Europe. The heurigen wine taverns are perfect for a team dinner."},
   acts:{fr:["Atelier dans un palais","Dîner dans un heuriger","Vélo le long du Danube","Cours de pâtisserie viennoise"],en:["Workshop in a palace","Dinner at a heuriger","Cycling along the Danube","Viennese pastry class"]},
   stay:{fr:"Hôtels historiques, hôtels design",en:"Historic hotels, design hotels"},
   fly:{fr:"Vols directs depuis la plupart des villes européennes (environ 1 h 30 à 2 h 30).",en:"Direct flights from most European cities (about 1 h 30–2 h 30)."},
   when:{fr:"Avril à octobre ; décembre pour les marchés de Noël.",en:"April to October; December for the Christmas markets."},
   prog:{fr:["Arrivée, dîner viennois","Atelier dans un palais, cours de pâtisserie","Vélo sur le Danube, heuriger, départ"],en:["Arrival, Viennese dinner","Palace workshop, pastry class","Danube bike ride, heuriger, departures"]}},
 { s:"prague", r:"ce", img:["prague","prague2"], vibe:{fr:["Ville","Histoire","Soirées"],en:["City","History","Nightlife"]},
   n:{fr:"Prague",en:"Prague"}, c:{fr:"Tchéquie",en:"Czechia"},
   t:{fr:"Une ville de conte, très accessible pour les budgets d'équipe.",en:"A fairy-tale city that suits team budgets."},
   d:{fr:"Le meilleur rapport qualité-prix d'Europe centrale : hôtels de caractère, lieux historiques à privatiser et soirées animées.",en:"The best value in Central Europe: characterful hotels, historic venues to privatise and lively evenings."},
   acts:{fr:["Croisière privée sur la Vltava","Dégustation de bières tchèques","Chasse au trésor dans la vieille ville","Dîner dans une cave médiévale"],en:["Private Vltava river cruise","Czech beer tasting","Old Town treasure hunt","Dinner in a medieval cellar"]},
   stay:{fr:"Hôtels historiques, hôtels design",en:"Historic hotels, design hotels"},
   fly:{fr:"Vols directs depuis la plupart des villes européennes (environ 1 h 30 à 2 h 30).",en:"Direct flights from most European cities (about 1 h 30–2 h 30)."},
   when:{fr:"Avril à octobre ; décembre pour l'ambiance de Noël.",en:"April to October; December for the Christmas atmosphere."},
   prog:{fr:["Arrivée, dîner en cave","Atelier, chasse au trésor, croisière","Château de Prague, départ"],en:["Arrival, cellar dinner","Workshop, treasure hunt, river cruise","Prague Castle, departures"]}},
 { s:"budapest", r:"ce", img:["budapest","budapest2"], vibe:{fr:["Ville","Bains","Soirées"],en:["City","Spas","Nightlife"]},
   n:{fr:"Budapest",en:"Budapest"}, c:{fr:"Hongrie",en:"Hungary"},
   t:{fr:"Bains thermaux, Danube et ruin bars.",en:"Thermal baths, the Danube and ruin bars."},
   d:{fr:"Une ville spectaculaire et abordable. Les bains thermaux pour se détendre après les ateliers, le Danube pour les soirées.",en:"A spectacular, affordable city. Thermal baths to unwind after workshops, the Danube for the evenings."},
   acts:{fr:["Session privée aux bains thermaux","Croisière-dîner sur le Danube","Visite des ruin bars","Cours de cuisine hongroise"],en:["Private thermal bath session","Danube dinner cruise","Ruin bar tour","Hungarian cooking class"]},
   stay:{fr:"Hôtels historiques, hôtels sur le Danube",en:"Historic hotels, Danube-side hotels"},
   fly:{fr:"Vols directs depuis la plupart des villes européennes (environ 2 à 2 h 30).",en:"Direct flights from most European cities (about 2–2 h 30)."},
   when:{fr:"Avril à octobre.",en:"April to October."},
   prog:{fr:["Arrivée, croisière-dîner","Atelier, bains thermaux, ruin bars","Colline du château, départ"],en:["Arrival, dinner cruise","Workshop, thermal baths, ruin bars","Castle Hill, departures"]}},
 { s:"serbie", r:"ea", img:["belgrade","act_kayak"], vibe:{fr:["Ville","Nature","Original"],en:["City","Nature","Off the beaten track"]},
   n:{fr:"Belgrade & Serbie",en:"Belgrade & Serbia"}, c:{fr:"Serbie",en:"Serbia"},
   t:{fr:"Une capitale qui vit la nuit, et la nature sauvage à quelques heures.",en:"A capital that comes alive at night, and wild nature a few hours away."},
   d:{fr:"La surprise de la liste : accueil très chaleureux, prix doux, soirées sur les péniches du Danube et rafting sur la Drina dans le parc national de Tara.",en:"The surprise on the list: warm welcome, gentle prices, evenings on the Danube river barges and rafting on the Drina in Tara National Park."},
   acts:{fr:["Rafting sur la Drina","Soirée sur une péniche","Forteresse de Kalemegdan","Dîner traditionnel avec musique live"],en:["Rafting on the Drina","Evening on a river barge","Kalemegdan fortress","Traditional dinner with live music"]},
   stay:{fr:"Hôtels design à Belgrade, lodges dans la nature",en:"Design hotels in Belgrade, nature lodges"},
   fly:{fr:"Vols directs depuis de nombreuses villes européennes (environ 2 à 3 h).",en:"Direct flights from many European cities (about 2–3 h)."},
   when:{fr:"Mai à septembre.",en:"May to September."},
   prog:{fr:["Arrivée, dîner avec musique live","Atelier, Kalemegdan, soirée sur le Danube","Rafting ou nature, départ"],en:["Arrival, dinner with live music","Workshop, Kalemegdan, Danube evening","Rafting or nature day, departures"]}},
 { s:"croatie", r:"ea", img:["croatia","croatia2"], vibe:{fr:["Mer","Voile","Îles"],en:["Sea","Sailing","Islands"]},
   n:{fr:"Split & îles croates",en:"Split & Croatian islands"}, c:{fr:"Croatie",en:"Croatia"},
   t:{fr:"Une flottille de voiliers pour toute l'équipe.",en:"A flotilla of sailboats for the whole team."},
   d:{fr:"Le format qui soude le plus : plusieurs voiliers avec skippers, une île différente chaque soir. Ou une villa à Split pour un format plus classique.",en:"The format that bonds teams the most: several skippered sailboats, a different island every evening. Or a villa in Split for a classic format."},
   acts:{fr:["Régate entre voiliers","Baignade dans les criques","Visite du palais de Dioclétien","Dîner sur l'île de Hvar"],en:["Sailboat regatta","Swimming in the coves","Diocletian's Palace tour","Dinner on Hvar island"]},
   stay:{fr:"Voiliers avec skipper, villas, hôtels",en:"Skippered sailboats, villas, hotels"},
   fly:{fr:"Aéroport de Split, vols directs depuis de nombreuses villes en saison.",en:"Split airport, many direct flights in season."},
   when:{fr:"Mai à juin, septembre.",en:"May to June, September."},
   prog:{fr:["Arrivée à Split, embarquement","Navigation, régate, dîner à Hvar","Criques, retour à Split, départ"],en:["Arrival in Split, boarding","Sailing, regatta, dinner on Hvar","Coves, back to Split, departures"]}},
 { s:"istanbul", r:"tr", img:["istanbul","istanbul2"], vibe:{fr:["Ville","Culture","Deux continents"],en:["City","Culture","Two continents"]},
   n:{fr:"Istanbul",en:"Istanbul"}, c:{fr:"Turquie",en:"Türkiye"},
   t:{fr:"Entre deux continents, une ville qui ne dort jamais.",en:"Between two continents, a city that never sleeps."},
   d:{fr:"Une énergie unique, une cuisine incroyable et des lieux spectaculaires sur le Bosphore. Très bien reliée au monde entier, pratique pour des équipes internationales.",en:"Unique energy, incredible food and spectacular venues on the Bosphorus. Very well connected worldwide, handy for international teams."},
   acts:{fr:["Croisière privée sur le Bosphore","Cours de cuisine turque","Hammam","Grand Bazar avec un guide"],en:["Private Bosphorus cruise","Turkish cooking class","Hammam","Grand Bazaar with a guide"]},
   stay:{fr:"Hôtels sur le Bosphore, hôtels boutique",en:"Bosphorus hotels, boutique hotels"},
   fly:{fr:"Vols directs depuis la plupart des villes européennes (environ 3 à 4 h).",en:"Direct flights from most European cities (about 3–4 h)."},
   when:{fr:"Avril à juin, septembre à novembre.",en:"April to June, September to November."},
   prog:{fr:["Arrivée, dîner avec vue sur le Bosphore","Atelier, cours de cuisine, hammam","Croisière, Grand Bazar, départ"],en:["Arrival, Bosphorus-view dinner","Workshop, cooking class, hammam","Cruise, Grand Bazaar, departures"]}},
 { s:"georgie", r:"tr", img:["tbilisi","georgia2"], vibe:{fr:["Original","Vin","Montagnes"],en:["Off the beaten track","Wine","Mountains"]},
   n:{fr:"Tbilissi & Géorgie",en:"Tbilisi & Georgia"}, c:{fr:"Géorgie",en:"Georgia"},
   t:{fr:"Le berceau du vin, des montagnes du Caucase et une hospitalité légendaire.",en:"The birthplace of wine, Caucasus mountains and legendary hospitality."},
   d:{fr:"Pour l'équipe qui a déjà tout vu. Tbilissi est créative et abordable, les vignes de Kakhétie et les montagnes de Kazbegi sont à quelques heures.",en:"For the team that has seen it all. Tbilisi is creative and affordable; the Kakheti vineyards and Kazbegi mountains are a few hours away."},
   acts:{fr:["Supra, le festin géorgien","Dégustation de vin en amphore","Excursion à Kazbegi","Bains de soufre"],en:["Supra, the Georgian feast","Amphora wine tasting","Kazbegi excursion","Sulphur baths"]},
   stay:{fr:"Hôtels design, domaines viticoles",en:"Design hotels, wine estates"},
   fly:{fr:"Vols directs depuis plusieurs villes européennes (environ 4 à 5 h).",en:"Direct flights from several European cities (about 4–5 h)."},
   when:{fr:"Mai à octobre.",en:"May to October."},
   prog:{fr:["Arrivée, supra géorgienne","Atelier, vieille ville, bains de soufre","Kazbegi ou Kakhétie, départ"],en:["Arrival, Georgian supra","Workshop, old town, sulphur baths","Kazbegi or Kakheti, departures"]}},
 { s:"marrakech", r:"ma", img:["agafay","marrakech"], vibe:{fr:["Désert","Riads","Soirées"],en:["Desert","Riads","Evenings"]},
   n:{fr:"Marrakech & Agafay",en:"Marrakech & Agafay"}, c:{fr:"Maroc",en:"Morocco"},
   t:{fr:"Un riad privatisé, puis une nuit sous les étoiles dans le désert.",en:"A private riad, then a night under the stars in the desert."},
   d:{fr:"Dépaysement total à quelques heures de l'Europe. Riads entiers pour l'équipe, ateliers dans les jardins, et le camp d'Agafay pour une soirée inoubliable.",en:"A complete change of scene a few hours from Europe. Whole riads for the team, workshops in the gardens, and the Agafay camp for an unforgettable evening."},
   acts:{fr:["Nuit dans un camp du désert","Balade à dos de chameau ou en quad","Cours de cuisine marocaine","Médina avec un guide"],en:["Night at a desert camp","Camel or quad ride","Moroccan cooking class","Medina with a guide"]},
   stay:{fr:"Riads privatisés, camps de luxe",en:"Private riads, luxury desert camps"},
   fly:{fr:"Vols directs depuis la plupart des villes européennes (environ 3 à 4 h).",en:"Direct flights from most European cities (about 3–4 h)."},
   when:{fr:"Octobre à mai.",en:"October to May."},
   prog:{fr:["Arrivée au riad, dîner sur le toit","Atelier, cours de cuisine, médina","Désert d'Agafay, nuit au camp, départ"],en:["Riad arrival, rooftop dinner","Workshop, cooking class, medina","Agafay desert, camp night, departures"]}},
 { s:"taghazout", r:"ma", img:["taghazout","act_surfgroup"], vibe:{fr:["Surf","Soleil d'hiver","Décontracté"],en:["Surf","Winter sun","Laid-back"]},
   n:{fr:"Taghazout",en:"Taghazout"}, c:{fr:"Maroc",en:"Morocco"},
   t:{fr:"Surf et soleil d'hiver sur la côte atlantique.",en:"Surf and winter sun on the Atlantic coast."},
   d:{fr:"Le village de surf préféré des équipes remote. Du soleil quand l'Europe est grise, des surf houses pour tout le groupe et des prix très doux.",en:"Remote teams' favourite surf village. Sunshine when Europe is grey, surf houses for the whole group and very gentle prices."},
   acts:{fr:["Cours de surf","Yoga sur les toits","Balade dans la vallée du Paradis","Tajine au coucher du soleil"],en:["Surf lessons","Rooftop yoga","Paradise Valley trip","Sunset tagine"]},
   stay:{fr:"Surf houses, hôtels boutique",en:"Surf houses, boutique hotels"},
   fly:{fr:"Aéroport d'Agadir (environ 3 à 4 h depuis de nombreuses villes), puis 30 minutes de route.",en:"Agadir airport (about 3–4 h from many cities), then a 30-minute drive."},
   when:{fr:"Octobre à avril.",en:"October to April."},
   prog:{fr:["Arrivée, surf house, tajine","Yoga, surf, atelier en fin de journée","Vallée du Paradis, départ"],en:["Arrival, surf house, tagine","Yoga, surf, late-afternoon workshop","Paradise Valley, departures"]}},
 { s:"athenes", r:"gr", img:["athens","athens2"], vibe:{fr:["Ville","Mer","Histoire"],en:["City","Sea","History"]},
   n:{fr:"Athènes & Riviera",en:"Athens & Riviera"}, c:{fr:"Grèce",en:"Greece"},
   t:{fr:"L'Acropole le matin, la mer l'après-midi, à 30 minutes l'une de l'autre.",en:"The Acropolis in the morning, the sea in the afternoon, 30 minutes apart."},
   d:{fr:"La seule capitale européenne avec des plages à une demi-heure du centre. Hôtels design sur la Riviera de Vouliagmeni, rooftops face à l'Acropole, salles de réunion de toutes tailles et vols directs depuis toute l'Europe : idéal de 20 à 200 personnes.",en:"The only European capital with beaches half an hour from the centre. Design hotels on the Vouliagmeni Riviera, rooftops facing the Acropolis, meeting rooms of every size and direct flights from all over Europe: ideal for 20 to 200 people."},
   acts:{fr:["Visite privée de l'Acropole au lever du jour","Voile dans le golfe Saronique","Cours de cuisine grecque","Dîner sur un rooftop face à l'Acropole"],en:["Private sunrise tour of the Acropolis","Sailing in the Saronic Gulf","Greek cooking class","Rooftop dinner facing the Acropolis"]},
   stay:{fr:"Hôtels design sur la Riviera, hôtels boutique en ville",en:"Design hotels on the Riviera, boutique city hotels"},
   fly:{fr:"Vols directs vers Athènes depuis toute l'Europe (environ 3 h 30 depuis Paris).",en:"Direct flights to Athens from all over Europe (about 3.5 h from Paris)."},
   when:{fr:"Avril à juin, septembre-octobre.",en:"April to June, September–October."},
   prog:{fr:["Arrivée, dîner sur un rooftop","Atelier le matin, voile l'après-midi","Acropole au lever du jour, départ"],en:["Arrival, rooftop dinner","Morning workshop, afternoon sailing","Acropolis at sunrise, departures"]}},
 { s:"crete", r:"gr", img:["crete","crete2"], vibe:{fr:["Mer","Resorts","Gastronomie"],en:["Sea","Resorts","Food"]},
   n:{fr:"Crète",en:"Crete"}, c:{fr:"Grèce",en:"Greece"},
   t:{fr:"Ports vénitiens, gorges spectaculaires et grands resorts au bord de l'eau.",en:"Venetian harbours, dramatic gorges and big seafront resorts."},
   d:{fr:"La plus grande île grecque a tout pour un incentive ou un séminaire de 4 à 5 jours : resorts avec salles de conférence, port vénitien de La Canée, randonnée dans les gorges et une cuisine parmi les meilleures de Méditerranée.",en:"Greece's largest island has everything for a 4 to 5-day incentive or offsite: resorts with conference rooms, the Venetian harbour of Chania, gorge hikes and some of the best food in the Mediterranean."},
   acts:{fr:["Randonnée dans les gorges","Cours de cuisine crétoise dans une ferme","Jeep safari dans les montagnes","Dîner dans le port de La Canée"],en:["Gorge hike","Cretan cooking class on a farm","Jeep safari in the mountains","Dinner in Chania harbour"]},
   stay:{fr:"Resorts avec salles de conférence, villas privatisées",en:"Resorts with conference rooms, exclusive-use villas"},
   fly:{fr:"Vols directs vers Héraklion et La Canée depuis de nombreuses villes européennes (avril à octobre).",en:"Direct flights to Heraklion and Chania from many European cities (April to October)."},
   when:{fr:"Mai, juin, septembre et octobre.",en:"May, June, September and October."},
   prog:{fr:["Arrivée, resort, dîner de bienvenue","Atelier, cours de cuisine dans une ferme","Randonnée dans les gorges, dîner à La Canée","Matinée libre, départ"],en:["Arrival, resort, welcome dinner","Workshop, farm cooking class","Gorge hike, dinner in Chania","Free morning, departures"]}},
 { s:"peloponnese", r:"gr", img:["peloponnese","peloponnese2"], vibe:{fr:["Calme","Oliviers","Premium"],en:["Quiet","Olive groves","Premium"]},
   n:{fr:"Péloponnèse",en:"Peloponnese"}, c:{fr:"Grèce",en:"Greece"},
   t:{fr:"Oliveraies, citadelles et resorts de golf face à la mer Ionienne.",en:"Olive groves, citadels and golf resorts facing the Ionian Sea."},
   d:{fr:"Pour un séminaire de direction ou un incentive haut de gamme, loin de la foule : grands resorts avec golf et spa sur la côte de Messénie, Nauplie et ses ruelles, Monemvasia sur son rocher. Le calme absolu, à 3 h 30 de Paris.",en:"For a leadership retreat or a premium incentive, away from the crowds: large golf and spa resorts on the Messinian coast, the lanes of Nafplio, Monemvasia on its rock. Total calm, 3.5 hours from Paris."},
   acts:{fr:["Golf ou VTT dans les oliveraies","Récolte et dégustation d'huile d'olive","Kayak le long de la côte","Excursion à Nauplie ou Monemvasia"],en:["Golf or mountain biking in the olive groves","Olive oil harvest and tasting","Coastal kayaking","Trip to Nafplio or Monemvasia"]},
   stay:{fr:"Resorts avec golf et spa, domaines privatisés",en:"Golf and spa resorts, exclusive-use estates"},
   fly:{fr:"Aéroport de Kalamata (vols saisonniers), ou Athènes puis environ 3 h de route.",en:"Kalamata airport (seasonal flights), or Athens then about 3 hours by road."},
   when:{fr:"Avril à juin, septembre-octobre.",en:"April to June, September–October."},
   prog:{fr:["Arrivée, resort, dîner face à la mer","Atelier, golf ou kayak","Oliveraie et dégustation, départ"],en:["Arrival, resort, seafront dinner","Workshop, golf or kayaking","Olive grove and tasting, departures"]}},
 { s:"cyclades", r:"gr", img:["paros","paros2"], vibe:{fr:["Îles","Voile","Petites équipes"],en:["Islands","Sailing","Small teams"]},
   n:{fr:"Cyclades (Paros & Naxos)",en:"Cyclades (Paros & Naxos)"}, c:{fr:"Grèce",en:"Greece"},
   t:{fr:"Villages blancs, villas sur les collines et voile entre les îles.",en:"White villages, hillside villas and sailing between islands."},
   d:{fr:"Le format idéal pour une équipe de 10 à 40 personnes : une ou deux grandes villas sur Paros ou Naxos, plus authentiques et plus calmes que Santorin ou Mykonos, et une journée de voile entre les îles.",en:"The ideal format for a team of 10 to 40: one or two large villas on Paros or Naxos, more authentic and quieter than Santorini or Mykonos, and a day of sailing between the islands."},
   acts:{fr:["Journée de voile entre Paros et Antiparos","Randonnée entre villages","Cours de cuisine dans une villa","Coucher de soleil à Naoussa"],en:["Sailing day between Paros and Antiparos","Village-to-village hike","Cooking class at a villa","Sunset in Naoussa"]},
   stay:{fr:"Villas privatisées, petits hôtels boutique",en:"Exclusive-use villas, small boutique hotels"},
   fly:{fr:"Vol vers Athènes puis ferry rapide ou vol court vers Paros ; vols directs saisonniers vers Naxos et Paros.",en:"Fly to Athens then a fast ferry or short flight to Paros; seasonal direct flights to Naxos and Paros."},
   when:{fr:"Mai, juin et septembre.",en:"May, June and September."},
   prog:{fr:["Arrivée, villa, dîner sur la terrasse","Atelier le matin, voile vers Antiparos","Randonnée entre villages, départ"],en:["Arrival, villa, terrace dinner","Morning workshop, sailing to Antiparos","Village hike, departures"]}},
 { s:"cracovie", r:"ce", img:["krakow","krakow2"], vibe:{fr:["Ville","Histoire","Budget malin"],en:["City","History","Great value"]},
   n:{fr:"Cracovie",en:"Kraków"}, c:{fr:"Pologne",en:"Poland"},
   t:{fr:"Une vieille ville superbe, une vie le soir intense et des prix très doux.",en:"A stunning old town, buzzing evenings and very friendly prices."},
   d:{fr:"La destination de séminaire qui monte en Europe : la plus grande place médiévale du continent, des hôtels design dans des maisons anciennes, des caves voûtées pour les dîners et un excellent rapport qualité-prix. Les Tatras sont à deux heures pour une journée nature.",en:"Europe's rising offsite destination: the continent's largest medieval square, design hotels in historic townhouses, vaulted cellars for dinners and excellent value for money. The Tatra mountains are two hours away for a nature day."},
   acts:{fr:["Chasse au trésor dans la vieille ville","Cours de cuisine polonaise (pierogi)","Mine de sel de Wieliczka","Journée dans les Tatras"],en:["Old-town treasure hunt","Polish cooking class (pierogi)","Wieliczka salt mine","Day in the Tatra mountains"]},
   stay:{fr:"Hôtels design, appartements de groupe, palais rénovés",en:"Design hotels, group apartments, restored palaces"},
   fly:{fr:"Vols directs vers Cracovie depuis la plupart des grandes villes européennes (environ 2 h).",en:"Direct flights to Kraków from most major European cities (about 2 h)."},
   when:{fr:"Avril à octobre ; décembre pour les marchés de Noël.",en:"April to October; December for the Christmas markets."},
   prog:{fr:["Arrivée, dîner dans une cave voûtée","Atelier le matin, chasse au trésor, soirée à Kazimierz","Mine de sel de Wieliczka, départ"],en:["Arrival, dinner in a vaulted cellar","Morning workshop, treasure hunt, evening in Kazimierz","Wieliczka salt mine, departures"]}},
 { s:"zakopane", r:"ce", img:["zakopane","zakopane2"], vibe:{fr:["Montagne","Chalets","Neige"],en:["Mountains","Chalets","Snow"]},
   n:{fr:"Zakopane & Tatras",en:"Zakopane & the Tatras"}, c:{fr:"Pologne",en:"Poland"},
   t:{fr:"Chalets en bois, sommets et bains thermaux, au pied des Tatras.",en:"Wooden chalets, peaks and thermal baths at the foot of the Tatras."},
   d:{fr:"Un séminaire à la montagne à prix doux : chalets en bois privatisés ou hôtels avec spa, randonnées en été, ski et raquettes en hiver, et bains thermaux en plein air pour finir la journée.",en:"An affordable mountain retreat: exclusive-use wooden chalets or spa hotels, hiking in summer, skiing and snowshoeing in winter, and open-air thermal baths to end the day."},
   acts:{fr:["Randonnée vers le lac Morskie Oko","Ski ou raquettes","Bains thermaux en plein air","Dîner montagnard avec musique traditionnelle"],en:["Hike to Morskie Oko lake","Skiing or snowshoeing","Open-air thermal baths","Highlander dinner with live folk music"]},
   stay:{fr:"Chalets en bois privatisés, hôtels avec spa",en:"Exclusive-use wooden chalets, spa hotels"},
   fly:{fr:"Aéroport de Cracovie, puis environ 2 h de route.",en:"Kraków airport, then about a 2-hour drive."},
   when:{fr:"Juin à septembre pour la randonnée, décembre à mars pour la neige.",en:"June to September for hiking, December to March for snow."},
   prog:{fr:["Arrivée, chalet, dîner montagnard","Randonnée ou ski, atelier en fin de journée, bains thermaux","Matinée libre, départ"],en:["Arrival, chalet, highlander dinner","Hike or ski, late-afternoon workshop, thermal baths","Free morning, departures"]}},
 { s:"gdansk", r:"ce", img:["gdansk","gdansk2"], vibe:{fr:["Ville","Mer Baltique","Original"],en:["City","Baltic Sea","Off the beaten track"]},
   n:{fr:"Gdańsk & Sopot",en:"Gdańsk & Sopot"}, c:{fr:"Pologne",en:"Poland"},
   t:{fr:"Une ville hanséatique colorée et les plages de la Baltique.",en:"A colourful Hanseatic city and the Baltic beaches."},
   d:{fr:"Façades colorées sur le quai, chantiers navals reconvertis en lieux créatifs et, à vingt minutes, la station balnéaire de Sopot et sa jetée. Une destination surprenante pour une équipe qui a déjà tout vu.",en:"Colourful quayside façades, shipyards turned creative venues and, twenty minutes away, the seaside resort of Sopot and its pier. A surprising pick for a team that has seen it all."},
   acts:{fr:["Atelier dans un ancien chantier naval","Voile sur la baie de Gdańsk","Vélo jusqu'à la jetée de Sopot","Dîner de poissons sur le quai"],en:["Workshop in a former shipyard","Sailing on Gdańsk Bay","Bike ride to Sopot pier","Fish dinner on the quay"]},
   stay:{fr:"Hôtels design sur le quai, hôtels en bord de mer à Sopot",en:"Design hotels on the quay, seafront hotels in Sopot"},
   fly:{fr:"Vols directs vers Gdańsk depuis de nombreuses villes européennes (environ 2 h).",en:"Direct flights to Gdańsk from many European cities (about 2 h)."},
   when:{fr:"Mai à septembre.",en:"May to September."},
   prog:{fr:["Arrivée, dîner sur le quai","Atelier dans le chantier naval, voile sur la baie","Vélo jusqu'à Sopot, départ"],en:["Arrival, dinner on the quay","Shipyard workshop, sailing on the bay","Bike to Sopot, departures"]}},
 { s:"ile-maurice", r:"afr", img:["mauritius","mauritius3"], vibe:{fr:["Lagon","Incentive","Grand voyage"],en:["Lagoon","Incentive","Long-haul"]},
   n:{fr:"Île Maurice",en:"Mauritius"}, c:{fr:"Océan Indien",en:"Indian Ocean"},
   t:{fr:"Le voyage de récompense par excellence.",en:"The ultimate reward trip."},
   d:{fr:"Pour un voyage incentive ou un séminaire de direction long-courrier : lagons turquoise, catamaran vers l'île aux Cerfs, randonnée au Morne, resorts avec salles de réunion. Un format de 5 à 7 jours, idéal pour récompenser les meilleures équipes.",en:"For a long-haul incentive trip or leadership retreat: turquoise lagoons, a catamaran to Île aux Cerfs, a hike up Le Morne, resorts with meeting rooms. A 5 to 7-day format, ideal for rewarding top performers."},
   acts:{fr:["Catamaran vers l'île aux Cerfs","Randonnée du Morne","Kitesurf ou plongée","Dîner créole sur la plage"],en:["Catamaran to Île aux Cerfs","Le Morne hike","Kitesurfing or diving","Creole beach dinner"]},
   stay:{fr:"Resorts, villas de luxe",en:"Resorts, luxury villas"},
   fly:{fr:"Vols directs depuis Paris et Londres (environ 11 à 12 h), ou via Dubaï.",en:"Direct flights from Paris and London (about 11–12 h), or via Dubai."},
   when:{fr:"Mai à décembre.",en:"May to December."},
   prog:{fr:["Arrivée, resort, dîner créole","Atelier, catamaran vers l'île aux Cerfs","Randonnée du Morne, plongée, soirée de gala"],en:["Arrival, resort, Creole dinner","Workshop, catamaran to Île aux Cerfs","Le Morne hike, diving, gala evening"]}}
];

window.ACTIVITIES = [
 { img:"act_surfgroup", fr:"Surf", en:"Surf" },
 { img:"act_cooking", fr:"Cours de cuisine", en:"Cooking classes" },
 { img:"act_boat", fr:"Bateau & catamaran", en:"Boat & catamaran days" },
 { img:"act_hike", fr:"Randonnées", en:"Hikes" },
 { img:"act_regatta", fr:"Voile & régates", en:"Sailing & regattas" },
 { img:"act_workshop", fr:"Ateliers & stratégie", en:"Workshops & strategy" },
 { img:"act_yoga", fr:"Yoga & bien-être", en:"Yoga & wellness" },
 { img:"act_kayak", fr:"Kayak & paddle", en:"Kayak & paddle" }
];

/* ---------- AIRPORTS for the "getting there" block on retreat pages (lat, lon). Flight times are computed, indicative only. ---------- */
window.RCOORD = {
 algarve:[37.01,-7.97], lisbonne:[38.77,-9.13], ericeira:[38.77,-9.13,45], porto:[41.24,-8.68], madere:[32.70,-16.77], acores:[37.74,-25.70],
 majorque:[39.55,2.74], barcelone:[41.30,2.08], seville:[37.42,-5.89], rome:[41.80,12.25], toscane:[43.81,11.20], "milan-come":[45.63,8.72],
 pouilles:[41.14,16.76], vienne:[48.11,16.57], prague:[50.10,14.26], budapest:[47.44,19.26], serbie:[44.82,20.31], croatie:[43.54,16.30],
 istanbul:[41.26,28.74], athenes:[37.94,23.94], crete:[35.34,25.18], peloponnese:[37.07,22.03,60], cyclades:[37.02,25.13], cracovie:[50.08,19.78], zakopane:[50.08,19.78,120], gdansk:[54.38,18.47], georgie:[41.67,44.95], marrakech:[31.61,-8.04], taghazout:[30.33,-9.41], "ile-maurice":[-20.43,57.68]
};
/* departure cities shown on every retreat page */
window.HUBS = [
 { n:{fr:"Paris",en:"Paris"}, c:[49.01,2.55] }, { n:{fr:"Londres",en:"London"}, c:[51.47,-0.45] },
 { n:{fr:"Berlin",en:"Berlin"}, c:[52.36,13.50] }, { n:{fr:"Amsterdam",en:"Amsterdam"}, c:[52.31,4.76] }, { n:{fr:"Lisbonne",en:"Lisbon"}, c:[38.77,-9.13] }
];

/* ---------- EVENT TYPES (one page each) ---------- */
window.EVENTS = [
 { k:"seminaire", slug:["seminaire-entreprise","company-offsite"], img:"ev_offsite",
   n:{fr:"Séminaire d'entreprise",en:"Company offsite"},
   t:{fr:"Réunir toute l'équipe hors du bureau pour travailler, décider et repartir alignés.",en:"Bring the whole team out of the office to work, decide and come back aligned."},
   d:{fr:"Le séminaire, c'est le format le plus demandé : deux à quatre jours avec des sessions de travail le matin, une activité qui soude l'après-midi et un dîner qui reste dans les mémoires. Nous trouvons le lieu avec la bonne salle, nous construisons le programme avec vous et nous réservons les vols de chaque participant, depuis sa ville.",en:"The offsite is our most requested format: two to four days with work sessions in the morning, a bonding activity in the afternoon and a dinner people remember. We find the venue with the right meeting room, build the programme with you and book every participant's flights from their own city."},
   who:{fr:["Équipes de 15 à 200 personnes","Entreprises en télétravail ou multi-sites","Startups et scale-ups qui grandissent vite","Directions qui préparent l'année"],en:["Teams of 15 to 200 people","Remote and multi-site companies","Fast-growing startups and scale-ups","Leadership preparing the year ahead"]},
   size:{fr:"15 à 200 personnes",en:"15 to 200 people"}, len:{fr:"2 à 4 nuits",en:"2 to 4 nights"}, lead:{fr:"3 à 6 mois",en:"3 to 6 months"},
   agenda:{fr:["Jour 1 : arrivées coordonnées, installation, dîner de bienvenue","Jour 2 : stratégie le matin, activité d'équipe l'après-midi, soirée","Jour 3 : ateliers par équipe, restitution, dîner de clôture","Jour 4 : matinée libre ou balade, départs"],en:["Day 1: coordinated arrivals, check-in, welcome dinner","Day 2: strategy in the morning, team activity in the afternoon, evening out","Day 3: breakout workshops, wrap-up, closing dinner","Day 4: free morning or walk, departures"]},
   dests:["lisbonne","porto","algarve","majorque"],
   faq:[[{fr:"Quelle salle pour un séminaire de 60 personnes ?",en:"What meeting room for a 60-person offsite?"},{fr:"Une salle plénière en théâtre ou en îlots, plus deux ou trois salles de sous-commission. Nous vérifions la lumière naturelle, la vidéo et le wifi avant de vous proposer un lieu.",en:"A plenary room set theatre-style or in pods, plus two or three breakout rooms. We check natural light, AV and wifi before proposing a venue."}],
        [{fr:"Pouvez-vous animer les ateliers ?",en:"Can you facilitate the workshops?"},{fr:"Nous travaillons avec des facilitateurs indépendants que nous pouvons vous proposer. Beaucoup d'équipes préfèrent animer elles-mêmes : nous préparons alors la salle et le matériel.",en:"We work with independent facilitators we can suggest. Many teams prefer to run sessions themselves: we then prepare the room and materials."}],
        [{fr:"Combien coûte un séminaire ?",en:"How much does an offsite cost?"},{fr:"Tout dépend de la destination, de la période, de la taille du groupe et des activités souhaitées. Utilisez notre calculateur de budget pour une première estimation, puis réservez un appel avec notre expert : nous vous enverrons des propositions sur mesure.",en:"It all depends on the destination, the time of year, the group size and the activities you want. Use our budget calculator for a first estimate, then book a call with our expert and we'll send you tailor-made proposals."}]]},
 { k:"team-building", slug:["team-building","team-building"], img:"act_hikegroup",
   n:{fr:"Séminaire team building",en:"Team-building retreat"},
   t:{fr:"Des activités qui créent de vrais liens, loin des écrans.",en:"Activities that build real connections, away from screens."},
   d:{fr:"Surf, randonnée, régate, cours de cuisine, chasse au trésor en ville : le team building fonctionne quand l'activité est bien choisie pour le groupe. Nous adaptons l'intensité au niveau de chacun et nous gardons du temps libre, parce que c'est souvent là que tout se passe.",en:"Surfing, hiking, regattas, cooking classes, city treasure hunts: team building works when the activity fits the group. We match the intensity to everyone's level and keep free time in the programme, because that's often where the magic happens."},
   who:{fr:["Équipes qui se voient peu en vrai","Nouvelles équipes après une réorganisation","Intégration des nouveaux arrivants","Équipes qui ont besoin de souffler après un gros projet"],en:["Teams that rarely meet in person","New teams after a reorganisation","Onboarding new hires","Teams who need a breather after a big project"]},
   size:{fr:"10 à 150 personnes",en:"10 to 150 people"}, len:{fr:"2 à 3 nuits",en:"2 to 3 nights"}, lead:{fr:"2 à 4 mois",en:"2 to 4 months"},
   agenda:{fr:["Jour 1 : arrivées, jeu de présentation, barbecue","Jour 2 : activité principale (surf, voile ou randonnée), dîner long table","Jour 3 : cours de cuisine ou défi en ville, soirée libre","Jour 4 : brunch et départs"],en:["Day 1: arrivals, icebreaker, barbecue","Day 2: main activity (surf, sailing or hiking), long-table dinner","Day 3: cooking class or city challenge, free evening","Day 4: brunch and departures"]},
   dests:["ericeira","madere","croatie","taghazout"],
   faq:[[{fr:"Et si tout le monde n'est pas sportif ?",en:"What if not everyone is sporty?"},{fr:"Nous proposons toujours deux niveaux : une version active et une version plus douce de la même activité, pour que personne ne reste sur le côté.",en:"We always offer two levels: an active version and a gentler version of the same activity, so nobody is left on the sidelines."}],
        [{fr:"Que se passe-t-il s'il pleut ?",en:"What if it rains?"},{fr:"Chaque programme a un plan B en intérieur, réservé à l'avance quand c'est nécessaire.",en:"Every programme has an indoor plan B, booked in advance when needed."}],
        [{fr:"Voir toutes les activités ?",en:"See all activities?"},{fr:"Notre bibliothèque d'activités de team building les classe par énergie, durée et taille de groupe.",en:"Our team-building library sorts them by energy level, duration and group size."}]]},
 { k:"direction", slug:["seminaire-de-direction","leadership-retreat"], img:"team_ridge",
   n:{fr:"Séminaire de direction",en:"Leadership retreat"},
   t:{fr:"Un lieu calme et beau pour les décisions qui comptent.",en:"A calm, beautiful place for the decisions that matter."},
   d:{fr:"Comité de direction, board ou managers : de petits groupes qui ont besoin de confidentialité, d'un excellent lieu et de zéro friction logistique. Nous privatisons une quinta, un domaine viticole ou une villa avec salle de réunion, et nous gérons les vols, même quand l'agenda change la veille.",en:"Executive committee, board or senior managers: small groups that need privacy, an outstanding venue and zero logistical friction. We book out a quinta, a wine estate or a villa with a meeting room, and handle the flights, even when the agenda changes the day before."},
   who:{fr:["Comités de direction de 6 à 25 personnes","Boards et investisseurs","Managers avant un plan stratégique","Fondateurs et associés"],en:["Executive teams of 6 to 25","Boards and investors","Managers ahead of a strategic plan","Founders and partners"]},
   size:{fr:"6 à 25 personnes",en:"6 to 25 people"}, len:{fr:"2 à 3 nuits",en:"2 to 3 nights"}, lead:{fr:"1 à 3 mois",en:"1 to 3 months"},
   agenda:{fr:["Jour 1 : arrivées, dîner privé avec le chef","Jour 2 : sessions de travail, marche l'après-midi, dégustation","Jour 3 : décisions et plan d'action, déjeuner, départs"],en:["Day 1: arrivals, private dinner with the chef","Day 2: work sessions, afternoon walk, tasting","Day 3: decisions and action plan, lunch, departures"]},
   dests:["porto","toscane","milan-come","acores"],
   faq:[[{fr:"Pouvez-vous gérer des changements de dernière minute ?",en:"Can you handle last-minute changes?"},{fr:"Oui. Les vols sont réservés par nos soins : un départ avancé ou un participant ajouté se règle par un message WhatsApp.",en:"Yes. We book the flights ourselves: an earlier departure or an extra participant is sorted with one WhatsApp message."}],
        [{fr:"Le lieu peut-il être entièrement privatisé ?",en:"Can the venue be exclusive-use?"},{fr:"C'est ce que nous recommandons pour ce format : villa, quinta ou petit hôtel entier.",en:"That's what we recommend for this format: a whole villa, quinta or small hotel."}]]},
 { k:"kickoff", slug:["kick-off-commercial","sales-kickoff"], img:"ev_huddle",
   n:{fr:"Kick-off commercial",en:"Sales kickoff"},
   t:{fr:"Lancer l'année avec toute la force de vente au même endroit.",en:"Launch the year with the whole sales force in one place."},
   d:{fr:"Plénière, ateliers produits, remise de prix et grande soirée : le kick-off demande une logistique précise, souvent pour des équipes qui arrivent de plusieurs pays. C'est exactement là que gérer les vols change tout.",en:"Plenary, product workshops, awards and a big party: a kickoff needs precise logistics, often for teams flying in from several countries. That's exactly where handling the flights changes everything."},
   who:{fr:["Équipes commerciales de 30 à 500 personnes","Lancement de produit","Réunion annuelle multi-pays","Conventions de partenaires"],en:["Sales teams of 30 to 500","Product launches","Annual multi-country meetings","Partner conventions"]},
   size:{fr:"30 à 500 personnes",en:"30 to 500 people"}, len:{fr:"2 à 3 nuits",en:"2 to 3 nights"}, lead:{fr:"4 à 8 mois",en:"4 to 8 months"},
   agenda:{fr:["Jour 1 : arrivées par vagues, cocktail de bienvenue","Jour 2 : plénière, ateliers, soirée de remise des prix","Jour 3 : activité en équipes, déjeuner, départs"],en:["Day 1: arrivals in waves, welcome drinks","Day 2: plenary, workshops, awards night","Day 3: team activity, lunch, departures"]},
   dests:["lisbonne","barcelone","istanbul","seville"],
   faq:[[{fr:"Comment gérez-vous 200 vols différents ?",en:"How do you handle 200 different flights?"},{fr:"Chaque participant renseigne sa ville et ses préférences dans un formulaire. Nous réservons par vagues d'arrivée et tenons une liste à jour, partagée avec vous.",en:"Each participant fills in their city and preferences in a form. We book in arrival waves and keep an up-to-date list shared with you."}],
        [{fr:"Organisez-vous la plénière et la technique ?",en:"Do you handle the plenary and AV?"},{fr:"Nous réservons le lieu avec son équipe technique et coordonnons avec vos intervenants.",en:"We book the venue with its AV team and coordinate with your speakers."}]]},
 { k:"incentive", slug:["voyage-incentive","incentive-trip"], img:"ev_balloon",
   n:{fr:"Voyage incentive",en:"Incentive trip"},
   t:{fr:"Récompenser vos meilleurs éléments avec un voyage qu'ils n'oublieront pas.",en:"Reward your best people with a trip they won't forget."},
   d:{fr:"Le voyage incentive, c'est une récompense, pas un séminaire déguisé : un très bel hôtel, des expériences exclusives et presque pas de réunions. Nous gérons tout, y compris les vols en classe supérieure et les accompagnants.",en:"An incentive trip is a reward, not an offsite in disguise: a beautiful hotel, exclusive experiences and almost no meetings. We handle everything, including premium-cabin flights and plus-ones."},
   who:{fr:["Meilleurs commerciaux de l'année","Clubs de performance","Partenaires et distributeurs","Équipes après un objectif atteint"],en:["Top sales performers","President's clubs","Partners and distributors","Teams after a big win"]},
   size:{fr:"10 à 100 personnes",en:"10 to 100 people"}, len:{fr:"3 à 6 nuits",en:"3 to 6 nights"}, lead:{fr:"4 à 9 mois",en:"4 to 9 months"},
   agenda:{fr:["Jour 1 : accueil VIP, dîner de gala","Jour 2 : bateau privatisé, après-midi libre","Jour 3 : expérience exclusive (dégustation, vol en hélicoptère, chef)","Jour 4 : spa ou excursion, dîner de clôture","Jour 5 : départs"],en:["Day 1: VIP welcome, gala dinner","Day 2: private boat, free afternoon","Day 3: exclusive experience (tasting, helicopter, chef's table)","Day 4: spa or excursion, closing dinner","Day 5: departures"]},
   dests:["ile-maurice","marrakech","pouilles","madere"],
   faq:[[{fr:"Les conjoints peuvent-ils venir ?",en:"Can partners come along?"},{fr:"Oui, c'est fréquent pour ce format. Nous gérons leurs vols et un programme adapté.",en:"Yes, it's common for this format. We handle their flights and a tailored programme."}],
        [{fr:"Peut-on partir loin ?",en:"Can we go long-haul?"},{fr:"Oui : l'île Maurice, le Maroc ou l'Afrique du Sud sont des classiques. Nous réservons les vols long-courriers en même temps que le reste.",en:"Yes: Mauritius, Morocco or South Africa are classics. We book the long-haul flights together with everything else."}]]},
 { k:"client", slug:["evenement-clients","client-event"], img:"ev_partners",
   n:{fr:"Événement clients & partenaires",en:"Client & partner event"},
   t:{fr:"Inviter vos meilleurs clients quelque part dont ils se souviendront.",en:"Take your best clients somewhere they'll remember."},
   d:{fr:"Un voyage pour vos clients, distributeurs ou partenaires : moins de réunions, plus de moments partagés. Nous gérons les invitations, les vols de chaque invité depuis sa ville, un lieu qui fait bonne impression et un programme qui laisse le temps de parler affaires sans en avoir l'air.",en:"A trip for your clients, distributors or partners: fewer meetings, more shared moments. We handle invitations, each guest's flights from their own city, a venue that makes an impression and a programme that leaves room to talk business without it feeling like work."},
   who:{fr:["Grands comptes et clients fidèles","Distributeurs et revendeurs","Partenaires et prescripteurs","Lancements avec invités"],en:["Key accounts and loyal clients","Distributors and resellers","Partners and referrers","Launches with invited guests"]},
   size:{fr:"10 à 150 personnes",en:"10 to 150 people"}, len:{fr:"2 à 4 nuits",en:"2 to 4 nights"}, lead:{fr:"3 à 6 mois",en:"3 to 6 months"},
   agenda:{fr:["Jour 1 : accueil personnalisé, dîner d'ouverture","Jour 2 : courte présentation le matin, expérience locale l'après-midi","Jour 3 : temps libre et rendez-vous individuels, dîner de gala","Jour 4 : départs"],en:["Day 1: personal welcome, opening dinner","Day 2: short presentation in the morning, local experience in the afternoon","Day 3: free time and one-to-one meetings, gala dinner","Day 4: departures"]},
   dests:["lisbonne","toscane","athenes","majorque"],
   faq:[[{fr:"Gérez-vous les invitations ?",en:"Do you handle invitations?"},{fr:"Oui : formulaire d'inscription, collecte des informations de vol et suivi des réponses, à vos couleurs.",en:"Yes: registration form, flight details collection and RSVP tracking, in your branding."}],
        [{fr:"Les invités viennent de pays différents ?",en:"Guests come from different countries?"},{fr:"C'est le cas le plus fréquent. Nous réservons chaque vol et coordonnons les arrivées pour que l'accueil se fasse ensemble.",en:"That's the most common case. We book every flight and coordinate arrivals so guests are welcomed together."}]]}
];

/* ---------- TURNKEY RETREAT PACKAGES (quote only, no price) ---------- */
window.PACKAGES = [
 { id:"cracovie-seminaire", rdest:"cracovie", img:"meeting_room", nights:3, size:{fr:"20 à 80",en:"20 to 80"},
   n:{fr:"Séminaire en vieille ville",en:"Old-town offsite"}, place:{fr:"Cracovie, Pologne",en:"Kraków, Poland"},
   inc:{fr:["Hôtel design dans la vieille ville","Salle plénière et salles de sous-commission","Chasse au trésor dans la vieille ville","Dîner dans une cave voûtée"],en:["Design hotel in the old town","Plenary and breakout rooms","Old-town treasure hunt","Dinner in a vaulted cellar"]}},
 { id:"crete-incentive", rdest:"crete", img:"crete2", nights:4, size:{fr:"20 à 150",en:"20 to 150"},
   n:{fr:"Incentive au soleil",en:"Incentive in the sun"}, place:{fr:"Crète, Grèce",en:"Crete, Greece"},
   inc:{fr:["Resort 5★ en bord de mer","Dîner de gala sur la plage","Jeep safari dans les montagnes","Cours de cuisine crétoise"],en:["5★ seafront resort","Gala dinner on the beach","Jeep safari in the mountains","Cretan cooking class"]}},
 { id:"surf-strategie", rdest:"ericeira", img:"act_surfteam", nights:3, size:{fr:"10 à 40",en:"10 to 40"},
   n:{fr:"Surf & stratégie",en:"Surf & strategy"}, place:{fr:"Ericeira, Portugal",en:"Ericeira, Portugal"},
   inc:{fr:["Surf house privatisée","2 sessions de surf avec moniteurs","Salle de travail équipée","Barbecue et dîner au coucher du soleil"],en:["Private surf house","2 surf sessions with instructors","Equipped workspace","Barbecue and sunset dinner"]}},
 { id:"villa-algarve", rdest:"algarve", img:"algarve2", nights:4, size:{fr:"12 à 40",en:"12 to 40"},
   n:{fr:"Villa offsite",en:"Villa offsite"}, place:{fr:"Algarve, Portugal",en:"Algarve, Portugal"},
   inc:{fr:["Villa entière avec chef","Bateau vers les grottes de Benagil","Randonnée des Sept Vallées","Transferts depuis Faro"],en:["Whole villa with chef","Boat to the Benagil caves","Seven Hanging Valleys hike","Transfers from Faro"]}},
 { id:"douro", rdest:"porto", img:"porto2", nights:3, size:{fr:"15 à 80",en:"15 to 80"},
   n:{fr:"Vin & vision",en:"Wine & vision"}, place:{fr:"Porto & Douro, Portugal",en:"Porto & Douro, Portugal"},
   inc:{fr:["Hôtel boutique à Porto","Journée dans une quinta du Douro","Croisière sur le fleuve","Salle de réunion dans un ancien entrepôt"],en:["Boutique hotel in Porto","A day at a Douro wine estate","River cruise","Meeting room in a converted warehouse"]}},
 { id:"riad-desert", rdest:"marrakech", img:"marrakech", nights:3, size:{fr:"15 à 120",en:"15 to 120"},
   n:{fr:"Riad & désert",en:"Riad & desert"}, place:{fr:"Marrakech, Maroc",en:"Marrakech, Morocco"},
   inc:{fr:["Riad ou hôtel privatisé","Dîner sous les étoiles dans l'Agafay","Journée dans l'Atlas","Guide dans la médina"],en:["Private riad or hotel","Dinner under the stars in the Agafay","A day in the Atlas","Medina guide"]}}
];

/* ---------- TEAM-BUILDING LIBRARY ----------
   cat: sea · adv · food · crea · well · impact   e: energy 1 (calm) to 3 (intense)   where: retreat slugs */
window.ACTCATS = [
 { k:"sea", fr:"Mer", en:"Sea" }, { k:"adv", fr:"Aventure", en:"Adventure" }, { k:"food", fr:"Gastronomie", en:"Food & drink" },
 { k:"crea", fr:"Ateliers & défis", en:"Workshops & challenges" }, { k:"well", fr:"Bien-être", en:"Wellness" }, { k:"impact", fr:"Impact", en:"Impact" }
];
window.ACTLIB = [
 { cat:"sea", img:"act_surfteam", e:3, size:"8–60", dur:{fr:"½ journée",en:"Half day"}, where:["ericeira","algarve","taghazout","acores"],
   n:{fr:"Surf en groupe",en:"Group surfing"}, d:{fr:"Cours par niveau avec moniteurs diplômés, combinaisons et planches fournies.",en:"Lessons by level with qualified instructors, wetsuits and boards provided."}},
 { cat:"sea", img:"act_boat", e:1, size:"10–80", dur:{fr:"½ journée",en:"Half day"}, where:["majorque","croatie","algarve","ile-maurice"],
   n:{fr:"Catamaran & snorkeling",en:"Catamaran & snorkelling"}, d:{fr:"Un ou plusieurs bateaux privatisés, déjeuner à bord et baignade dans une crique.",en:"One or more private boats, lunch on board and a swim in a cove."}},
 { cat:"sea", img:"act_kayak", e:2, size:"10–40", dur:{fr:"3 h",en:"3 h"}, where:["algarve","majorque","croatie"],
   n:{fr:"Kayak dans les grottes",en:"Sea-cave kayaking"}, d:{fr:"Le long des falaises, avec un guide pour 8 personnes.",en:"Along the cliffs, with one guide per 8 people."}},
 { cat:"sea", img:"act_regatta", e:2, size:"12–60", dur:{fr:"½ journée",en:"Half day"}, where:["croatie","majorque","gdansk"],
   n:{fr:"Régate entre équipes",en:"Team regatta"}, d:{fr:"Plusieurs voiliers avec skipper, une course amicale et une remise de prix.",en:"Several skippered sailboats, a friendly race and a prize-giving."}},
 { cat:"sea", img:"act_rowing", e:3, size:"12–48", dur:{fr:"2 h",en:"2 h"}, where:["porto","lisbonne","vienne"],
   n:{fr:"Course d'aviron",en:"Rowing race"}, d:{fr:"Des bateaux à huit rameurs : impossible d'avancer sans se synchroniser.",en:"Eight-rower boats: you can't move forward without getting in sync."}},
 { cat:"adv", img:"act_hikegroup", e:2, size:"10–100", dur:{fr:"½ journée",en:"Half day"}, where:["algarve","madere","zakopane","georgie"],
   n:{fr:"Randonnée panoramique",en:"Scenic hike"}, d:{fr:"Un itinéraire adapté au groupe, pique-nique local et guide de montagne.",en:"A route matched to the group, a local picnic and a mountain guide."}},
 { cat:"adv", img:"act_canyon", e:3, size:"8–30", dur:{fr:"½ journée",en:"Half day"}, where:["madere","acores"],
   n:{fr:"Canyoning",en:"Canyoning"}, d:{fr:"Rappels, sauts et toboggans naturels, encadrés par des guides certifiés.",en:"Abseiling, jumps and natural slides, led by certified guides."}},
 { cat:"adv", img:"act_ebike", e:2, size:"10–50", dur:{fr:"3 h",en:"3 h"}, where:["ericeira","toscane","majorque","pouilles"],
   n:{fr:"Balade en vélo électrique",en:"E-bike ride"}, d:{fr:"Routes côtières ou vignobles, accessible à tous grâce à l'assistance.",en:"Coastal roads or vineyards, accessible to everyone thanks to the motor."}},
 { cat:"adv", img:"act_desert", e:1, size:"15–200", dur:{fr:"Soirée",en:"Evening"}, where:["marrakech"],
   n:{fr:"Soirée dans le désert",en:"Desert evening"}, d:{fr:"Quad ou dromadaire au coucher du soleil, puis dîner sous les étoiles.",en:"Quad bikes or camels at sunset, then dinner under the stars."}},
 { cat:"food", img:"act_cooking", e:1, size:"10–40", dur:{fr:"3 h",en:"3 h"}, where:["lisbonne","toscane","pouilles","marrakech"],
   n:{fr:"Cours de cuisine locale",en:"Local cooking class"}, d:{fr:"On cuisine en équipes, on mange ensemble ce qu'on a préparé.",en:"Cook in teams, then eat together what you made."}},
 { cat:"food", img:"act_paella", e:2, size:"12–80", dur:{fr:"3 h",en:"3 h"}, where:["barcelone","seville","majorque","lisbonne"],
   n:{fr:"Concours de cuisine",en:"Cook-off challenge"}, d:{fr:"Paella, pâtes fraîches ou tapas : un chef juge, une équipe gagne.",en:"Paella, fresh pasta or tapas: a chef judges, one team wins."}},
 { cat:"food", img:"act_nata", e:1, size:"8–40", dur:{fr:"2 h",en:"2 h"}, where:["lisbonne","porto","ericeira"],
   n:{fr:"Atelier pastel de nata",en:"Pastel de nata workshop"}, d:{fr:"Pâte feuilletée, crème, cuisson au four très chaud : chacun repart avec ses pastéis, encore tièdes.",en:"Puff pastry, custard, a very hot oven: everyone leaves with their own pastéis, still warm."}},
 { cat:"food", img:"act_pasta", e:1, size:"8–40", dur:{fr:"3 h",en:"3 h"}, where:["rome","toscane","pouilles","milan-come"],
   n:{fr:"Cours de pâtes fraîches",en:"Fresh pasta class"}, d:{fr:"Avec une cheffe italienne : tagliatelles, raviolis et orecchiette, puis on mange ensemble.",en:"With an Italian chef: tagliatelle, ravioli and orecchiette, then everyone eats together."}},
 { cat:"food", img:"act_wine", e:1, size:"10–100", dur:{fr:"2 h",en:"2 h"}, where:["porto","toscane","georgie","milan-come"],
   n:{fr:"Dégustation de vins",en:"Wine tasting"}, d:{fr:"Dans une quinta, un domaine toscan ou une cave géorgienne, avec le vigneron.",en:"At a quinta, a Tuscan estate or a Georgian cellar, with the winemaker."}},
 { cat:"food", img:"act_longtable", e:1, size:"10–300", dur:{fr:"Soirée",en:"Evening"}, where:["algarve","pouilles","toscane","lisbonne"],
   n:{fr:"Dîner long table",en:"Long-table dinner"}, d:{fr:"Une grande table dressée dans un lieu inattendu : vignes, plage, cour de palais.",en:"One long table set somewhere unexpected: vineyard, beach, palace courtyard."}},
 { cat:"crea", img:"act_workshop3", e:1, size:"10–200", dur:{fr:"½ journée",en:"Half day"}, where:["lisbonne","porto","barcelone","vienne"],
   n:{fr:"Atelier stratégie animé",en:"Facilitated strategy workshop"}, d:{fr:"Avec un facilitateur indépendant, pour sortir de la réunion avec des décisions.",en:"With an independent facilitator, so the session ends with decisions."}},
 { cat:"crea", img:"act_hunt", e:2, size:"15–200", dur:{fr:"3 h",en:"3 h"}, where:["lisbonne","porto","prague","cracovie"],
   n:{fr:"Chasse au trésor en ville",en:"City treasure hunt"}, d:{fr:"Énigmes sur smartphone à travers la vieille ville, par équipes mélangées.",en:"Smartphone riddles through the old town, in mixed teams."}},
 { cat:"crea", img:"act_tiles", e:1, size:"8–30", dur:{fr:"2 h",en:"2 h"}, where:["porto","lisbonne","seville"],
   n:{fr:"Atelier azulejos ou céramique",en:"Tile or ceramics workshop"}, d:{fr:"Chacun repart avec sa création, peinte à la main.",en:"Everyone leaves with their own hand-painted piece."}},
 { cat:"well", img:"act_yoga", e:1, size:"8–60", dur:{fr:"1 h",en:"1 h"}, where:["ericeira","algarve","taghazout","majorque"],
   n:{fr:"Yoga au lever du soleil",en:"Sunrise yoga"}, d:{fr:"Tous niveaux, face à la mer ou dans le jardin du lieu.",en:"All levels, facing the sea or in the venue's garden."}},
 { cat:"well", img:"spa", e:1, size:"8–40", dur:{fr:"2 h",en:"2 h"}, where:["marrakech","istanbul","budapest","zakopane"],
   n:{fr:"Hammam & thermes",en:"Hammam & thermal baths"}, d:{fr:"Hammam traditionnel ou bains thermaux privatisés pour le groupe.",en:"Traditional hammam or thermal baths reserved for the group."}},
 { cat:"impact", img:"act_cleanup", e:2, size:"10–200", dur:{fr:"½ journée",en:"Half day"}, where:["ericeira","algarve","acores"],
   n:{fr:"Nettoyage de plage",en:"Beach clean-up"}, d:{fr:"Avec une association locale, suivi d'un déjeuner partagé.",en:"With a local association, followed by a shared lunch."}},
 { cat:"impact", img:"act_farm", e:2, size:"10–80", dur:{fr:"½ journée",en:"Half day"}, where:["toscane","algarve","porto"],
   n:{fr:"Journée à la ferme",en:"Farm day"}, d:{fr:"Plantation, récolte ou cueillette dans une ferme bio, puis repas avec les producteurs.",en:"Planting, harvesting or picking at an organic farm, then a meal with the growers."}}
];

/* ---------- CASE STUDIES — leave empty until you have real ones (the section stays hidden while empty).
   Example: { co:"Company name", logo:"", img:"algarve", pax:32, nights:3, dest:"algarve", cities:6,
              t:{fr:"...",en:"..."}, quote:{fr:"...",en:"..."}, who:"Name, role" } ---------- */
window.CASES = [];

/* ---------- HOME FAQ (also published as FAQPage structured data on the home page) ---------- */
window.HOMEFAQ = [
 [{fr:"Organisez-vous des séminaires hors d'Europe ?",en:"Can you organise retreats outside Europe?"},
  {fr:"Oui. L'Europe est aujourd'hui notre portefeuille le plus fourni, mais nous organisons aussi des séminaires en Afrique, au Moyen-Orient, en Asie et ailleurs, selon les disponibilités des prestataires, les vols et les formalités de voyage.",en:"Yes. Europe is our strongest portfolio today, but we also organise retreats in Africa, the Middle East, Asia and beyond, subject to supplier availability, flight options and travel requirements."}],
 [{fr:"Les participants peuvent-ils partir de pays différents ?",en:"Can participants fly from different countries?"},
  {fr:"Oui, c'est notre spécialité. Nous réservons le vol de chaque participant depuis sa propre ville et nous coordonnons les arrivées et les transferts.",en:"Yes, that's our speciality. We book each participant's flight from their own city and coordinate arrivals and transfers."}],
 [{fr:"Les vols sont-ils compris dans le budget ?",en:"Are flights included in the retreat budget?"},
  {fr:"Si vous le souhaitez, oui : les vols font partie du même budget par personne. Les billets sont émis par notre partenaire agence de voyage agréé.",en:"If you want them, yes: flights are part of the same per-person budget. Tickets are issued by our licensed travel agency partner."}],
 [{fr:"Combien coûte un séminaire d'entreprise ?",en:"How much does a company retreat cost?"},
  {fr:"Tout dépend de la destination, de la période, de la taille du groupe et des activités. Notre calculateur donne une première fourchette, puis nous vous envoyons des propositions sur mesure après un échange avec notre expert.",en:"It depends on the destination, the time of year, the group size and the activities. Our calculator gives a first range, then we send tailored proposals after a conversation with our expert."}],
 [{fr:"Pour quelles tailles de groupe ?",en:"What group sizes do you organise?"},
  {fr:"À partir de 10 personnes, sans limite haute.",en:"From 10 people, with no upper limit."}],
 [{fr:"Combien de temps à l'avance faut-il réserver ?",en:"How far in advance should we book?"},
  {fr:"Pour la plupart des séminaires, trois à six mois avant. Prévoyez davantage pour les grands groupes ou la haute saison.",en:"For most offsites, three to six months ahead. Allow more for large groups or peak season."}],
 [{fr:"Pouvez-vous prévoir des salles de réunion ?",en:"Can you arrange meeting rooms?"},
  {fr:"Oui : plénière, salles de sous-commission, vidéo et wifi, vérifiés avant de vous proposer un lieu.",en:"Yes: plenary rooms, breakout rooms, AV and wifi, checked before we propose a venue."}],
 [{fr:"Organisez-vous un programme d'activités complet ?",en:"Can you organise a complete programme of activities?"},
  {fr:"Oui, des activités légères au programme complet sur mesure : voile, cuisine, surf, randonnée, ateliers, dîners privés.",en:"Yes, from light activities to a full bespoke programme: sailing, cooking, surfing, hiking, workshops, private dinners."}],
 [{fr:"Qui gère les changements de vol pendant le séminaire ?",en:"Who handles flight changes during the retreat?"},
  {fr:"Nous. Pendant le voyage, une personne de notre équipe est joignable 7j/7 pour gérer les retards et les changements.",en:"We do. During the trip, someone from our team is reachable 7 days a week to handle delays and changes."}],
 [{fr:"Comment sont comptés vos honoraires ?",en:"How is the planning fee calculated?"},
  {fr:"Notre organisation est comprise dans le prix par personne de votre proposition : un prix tout compris, sans frais cachés.",en:"Our planning and coordination are included in the per-person price of your proposal: one all-in price, no hidden extras."}],
 [{fr:"Comment se passe le paiement ?",en:"How does payment work?"},
  {fr:"Vous ne payez que nous, en deux étapes. D'abord la destination, le lieu, les repas, la salle et les vols ; ensuite les activités, les dîners spéciaux et les transferts.",en:"You pay only us, in two stages. First the destination, venue, meals, meeting room and flights; then the activities, special dinners and transfers."}]
];

/* ---------- VIDEOS (home page video section) ----------
   The section stays hidden until at least one real video is listed here. Never add placeholder videos.
   { src:"videos/file.mp4", poster:"img/file.jpg", vertical:true|false, t:{fr:"…",en:"…"}, sample:true if it is a concept, not a real event } */
window.VIDEOS = [
  { src:"videos/psv-promo.mp4", poster:"img/psv-promo-cover.jpg", t:{fr:"Permanent Summer Voyages : votre séminaire, vols compris",en:"Permanent Summer Voyages: your company retreat, flights included"} }
];

/* ======================================================================
   BUDGET CALCULATOR: pricing configuration + calculation engine
   All amounts in EUR, per person, as [low, high] ranges.
   Everything marked "ASSUMPTION" is a planning assumption, not a supplier
   price: replace with your own reference prices when you have them.
   ====================================================================== */
window.PRICING = {
  updated: "2026-12-02",
  currency: "EUR",
  /* planning & coordination, included in every figure (not shown as a separate line) */
  fee: { pct: 0.15 },                                   // owner decision: default 15%, included in the price
  /* accommodation incl. breakfast, per person per night, sharing a double/twin room (ASSUMPTION) */
  stay: [[65,100],[110,170],[200,330]],                 // simple · comfort/boutique · premium
  singleFactor: 1.7,                                    // single occupancy, per person vs sharing (ASSUMPTION)
  /* meals per person per day, by venue level (lunch and dinner references from the Hotel Explorer) */
  lunch:  [[20,35],[28,45],[40,70]],
  dinner: [[28,45],[38,65],[60,110]],
  specialDinner: [50,110],                              // welcome or private dinner, per person per event (ASSUMPTION)
  /* meeting space, per person per meeting day */
  meeting: { none:[0,0], main:[10,25], av:[15,35], breakout:[25,50], fullday:[35,65] },
  /* activities, per person per trip (bespoke = priced on request) */
  act: { light:[40,90], daily:[110,200], full:[220,380], bespoke:null },
  /* airport transfers, return, per person */
  transfer: { shared:[25,55], private:[45,95] },
  localTransport: [15,35],                              // per person per day, when requested (ASSUMPTION)
  large: { from: 61, factor: 0.95 },                    // group-size effect on accommodation
  /* regional cost factor vs Portugal (1). Regions without a factor are priced on request. */
  region: { pt:1, es:1.1, it:1.15, gr:1.05, fr:1.25, uk:1.35, bnl:1.2, nord:1.4, ce:0.9, ea:0.85, eu_avg:1.15 },   // eu_avg: "open to ideas in Europe" (ASSUMPTION: mid-range)
  /* seasonality by month 1-12: neutral (1) until real seasonal data is added */
  season: { 1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1,9:1,10:1,11:1,12:1 },
  /* return flights per person by route type. Routes not listed are priced on request. */
  flights: { "europe>europe": [130,280] },
  /* departure cities offered in the form, with their zone */
  origins: [
    ["London","europe"],["Paris","europe"],["Berlin","europe"],["Amsterdam","europe"],["Lisbon","europe"],["Madrid","europe"],
    ["Barcelona","europe"],["Brussels","europe"],["Munich","europe"],["Frankfurt","europe"],["Zurich","europe"],["Geneva","europe"],
    ["Milan","europe"],["Rome","europe"],["Vienna","europe"],["Prague","europe"],["Warsaw","europe"],["Copenhagen","europe"],
    ["Stockholm","europe"],["Oslo","europe"],["Helsinki","europe"],["Dublin","europe"],["Athens","europe"],["Porto","europe"]
  ]
};

window.PSVCALC = (function(){
  const P = () => window.PRICING;
  const zoneOfRegion = r => (P().region[r] != null ? "europe" : "other");
  const add = (a, b) => [a[0]+b[0], a[1]+b[1]];
  const mul = (a, k) => [a[0]*k, a[1]*k];
  /* round a list of values to `unit` so the rounded parts add up exactly to the rounded total (largest remainder) */
  function allocate(values, unit){
    const total = Math.round(values.reduce((s,v)=>s+v,0) / unit);
    const floors = values.map(v => Math.floor(v / unit)), rem = values.map((v,i) => v/unit - floors[i]);
    let left = total - floors.reduce((s,v)=>s+v,0);
    const order = rem.map((r,i)=>[r,i]).sort((a,b)=>b[0]-a[0]);
    for (let k = 0; k < order.length && left > 0; k++, left--) floors[order[k][1]]++;
    return floors.map(v => v * unit);
  }
  /* input:
     { pax, nights, level 0-2, region, month 1-12|null, exactDates bool, destKnown bool,
       rooming: "shared"|"single"|"mixed"|"unknown", board: "bb"|"half"|"full"|"selected", selectedDinners n,
       specialDinners n, meeting: key, meetingDays n, act: key, transfer: "shared"|"private", localTransport bool,
       flights: bool, origins: [{city, zone, pax}] (empty = unknown) } */
  function compute(i){
    const p = P(), errors = [];
    const pax = Math.floor(Number(i.pax)), nights = Math.floor(Number(i.nights));
    if (!(pax >= 1)) errors.push("pax"); if (!(nights >= 1)) errors.push("nights");
    if (errors.length) return { ok:false, errors };
    const level = Math.max(0, Math.min(2, Number(i.level) || 0));
    const rf = p.region[i.region];
    const priced = rf != null;                        // destination priced from our reference data?
    const season = i.month ? (p.season[i.month] || 1) : 1;
    const days = nights + 1, f = priced ? rf * season : 0;
    const lines = [], onRequest = [], assumptions = [];
    const line = (key, label, perPerson /* [lo,hi] per person */) => lines.push({ key, label, group: mul(perPerson, pax) });

    if (!priced) onRequest.push("stay","meals","meeting","activities","transfers");
    else {
      /* accommodation */
      const shareFrac = i.rooming === "single" ? 0 : i.rooming === "mixed" ? 0.5 : 1;
      const occ = shareFrac + (1 - shareFrac) * p.singleFactor;
      const large = pax >= p.large.from ? p.large.factor : 1;
      line("stay", "accommodation", mul(p.stay[level], nights * f * occ * large));
      if (i.rooming === "unknown" || !i.rooming) assumptions.push("rooms_shared");
      /* meals (breakfast is in the accommodation) */
      let meals = [0,0];
      if (i.board === "half") meals = mul(p.dinner[level], nights);
      else if (i.board === "full") meals = mul(add(p.lunch[level], p.dinner[level]), nights);
      else if (i.board === "selected") meals = mul(p.dinner[level], Math.max(0, Math.min(nights, Number(i.selectedDinners)||0)));
      meals = add(meals, mul(p.specialDinner, Math.max(0, Number(i.specialDinners)||0)));
      if (meals[1] > 0) line("meals", "meals", mul(meals, f));
      /* meeting space */
      const m = p.meeting[i.meeting] || p.meeting.none, md = Math.max(0, Math.min(nights, Number(i.meetingDays)||0));
      if (m[1] > 0 && md > 0) line("meeting", "meeting", mul(m, md * f));
      /* activities */
      if (i.act === "bespoke") onRequest.push("activities");
      else if (p.act[i.act]) line("activities", "activities", mul(p.act[i.act], f));
      /* transfers & local transport */
      line("transfers", "transfers", mul(p.transfer[i.transfer] || p.transfer.shared, f));
      if (i.localTransport) line("local", "local", mul(p.localTransport, days * f));
    }
    /* flights */
    let flightPax = 0;
    if (i.flights){
      const destZone = zoneOfRegion(i.region);
      const groups = (i.origins || []).filter(o => Number(o.pax) > 0);
      flightPax = groups.reduce((s,o)=>s+Number(o.pax),0);
      if (groups.length && flightPax !== pax) errors.push("origins_total");
      if (!priced) onRequest.push("flights");
      else if (groups.length && flightPax !== pax) onRequest.push("flights_fix");   // never price flights for the wrong number of people
      else if (!groups.length){
        const r = p.flights["europe>" + destZone];
        if (r && priced){ line("flights", "flights", r); assumptions.push("origins_unknown"); }
        else onRequest.push("flights");
      } else {
        let g = [0,0], missing = 0;
        groups.forEach(o => { const r = p.flights[(o.zone||"other") + ">" + destZone]; if (r) g = add(g, mul(r, Number(o.pax))); else missing += Number(o.pax); });
        if (g[1] > 0) lines.push({ key:"flights", label:"flights", group:g });
        if (missing) onRequest.push("flights_some");
      }
    }
    /* planning & coordination included: every line carries the fee, so the lines add up to the total */
    const k = 1 + p.fee.pct;
    lines.forEach(l => { l.group = mul(l.group, k); });
    const total = lines.reduce((s,l)=>add(s,l.group),[0,0]);
    /* display rounding: lines to €10 that add up exactly to the total */
    const loR = allocate(lines.map(l=>l.group[0]), 10), hiR = allocate(lines.map(l=>l.group[1]), 10);
    lines.forEach((l,j) => { l.shown = [loR[j], hiR[j]]; });
    const totalShown = [loR.reduce((s,v)=>s+v,0), hiR.reduce((s,v)=>s+v,0)];
    const perPerson = [Math.round(totalShown[0]/pax), Math.round(totalShown[1]/pax)];
    const detailed = priced && i.destKnown && (i.month || i.exactDates) && (!i.flights || ((i.origins||[]).some(o=>Number(o.pax)>0) && !errors.includes("origins_total")));
    return { ok: errors.length === 0, errors, pax, nights, lines, total, totalShown, perPerson, onRequest, assumptions,
             confidence: detailed ? "detailed" : "broad", partial: onRequest.length > 0, priced };
  }
  return { compute, allocate };
})();
