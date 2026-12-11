/* Transylvania — Yuen Long Restaurant Tycoon
   Original, data-driven game content. No external assets or libraries required. */
(() => {
  const ingredients = {
    pork: { label: 'Pork', cost: 31, icon: '🥩' }, beef: { label: 'Beef', cost: 42, icon: '🥩' },
    chicken: { label: 'Chicken', cost: 25, icon: '🍗' }, cabbage: { label: 'Cabbage', cost: 9, icon: '🥬' },
    cornmeal: { label: 'Cornmeal', cost: 8, icon: '🌽' }, cheese: { label: 'Telemea cheese', cost: 28, icon: '🧀' },
    cream: { label: 'Sour cream', cost: 16, icon: '🥛' }, tomato: { label: 'Tomato', cost: 12, icon: '🍅' },
    onion: { label: 'Onion', cost: 5, icon: '🧅' }, flour: { label: 'Flour', cost: 6, icon: '🌾' },
    eggs: { label: 'Eggs', cost: 11, icon: '🥚' }, potatoes: { label: 'Potatoes', cost: 7, icon: '🥔' },
    beans: { label: 'White beans', cost: 14, icon: '🫘' }, pickles: { label: 'Pickles', cost: 10, icon: '🥒' },
    eggplant: { label: 'Eggplant', cost: 15, icon: '🍆' }, pepper: { label: 'Bell pepper', cost: 13, icon: '🫑' },
    mushrooms: { label: 'Mushrooms', cost: 19, icon: '🍄' }, lemon: { label: 'Lemon', cost: 8, icon: '🍋' },
    sugar: { label: 'Sugar', cost: 7, icon: '🧂' }, coffee: { label: 'Coffee beans', cost: 20, icon: '☕' },
    tea: { label: 'Tea leaves', cost: 10, icon: '🍵' }, apples: { label: 'Apples', cost: 11, icon: '🍎' },
    milk: { label: 'Milk', cost: 13, icon: '🥛' }, fish: { label: 'River fish', cost: 36, icon: '🐟' },
    herbs: { label: 'Garden herbs', cost: 6, icon: '🌿' }, oil: { label: 'Sunflower oil', cost: 12, icon: '🫒' },
    chocolate: { label: 'Chocolate', cost: 21, icon: '🍫' }, bread: { label: 'Bread', cost: 9, icon: '🍞' }, water: { label: 'Mineral water', cost: 5, icon: '💧' },
    mustard: { label: 'Mustard', cost: 10, icon: '🟡' }, garlic: { label: 'Garlic', cost: 6, icon: '🧄' }
  };

  const recipes = [
    { id:'mici', name:'Mici cu muștar', category:'Main', icon:'🌭', price:78, cost:24, time:7, popularity:88, difficulty:1, quality:67, unlock:0, ingredients:{pork:1,beef:1,mustard:1,bread:1}, note:'Grilled little sausages, a Yuen Long crowd-pleaser.' },
    { id:'vinete', name:'Salată de vinete', category:'Starter', icon:'🍆', price:52, cost:17, time:5, popularity:64, difficulty:1, quality:72, unlock:0, ingredients:{eggplant:2,onion:1,oil:1,bread:1}, note:'Smoky aubergine spread with warm bread.' },
    { id:'lemonade', name:'Romanian lemonade', category:'Drink', icon:'🍋', price:32, cost:7, time:2, popularity:78, difficulty:1, quality:70, unlock:0, ingredients:{lemon:1,sugar:1}, note:'Fresh lemon, a little mint and a lot of sunshine.' },
    { id:'sarmale', name:'Sarmale cu mămăligă', category:'Main', icon:'🥘', price:118, cost:39, time:12, popularity:96, difficulty:3, quality:82, unlock:0, ingredients:{pork:2,cabbage:2,cornmeal:1,cream:1}, note:'Slow-braised cabbage rolls, the house signature.' },
    { id:'papanași', name:'Papanași', category:'Dessert', icon:'🍩', price:68, cost:19, time:8, popularity:90, difficulty:2, quality:78, unlock:2, ingredients:{cheese:1,flour:1,eggs:1,cream:1}, note:'Warm cheese doughnuts with sour cream.' },
    { id:'ciorba_burta', name:'Ciorbă de burtă', category:'Soup', icon:'🍲', price:92, cost:31, time:10, popularity:53, difficulty:3, quality:80, unlock:3, ingredients:{beef:2,cream:1,eggs:1,garlic:1}, note:'Velvety tripe soup; a brave first spoon wins hearts.' },
    { id:'zacusca', name:'Zacuscă', category:'Starter', icon:'🫙', price:48, cost:15, time:4, popularity:61, difficulty:1, quality:69, unlock:3, ingredients:{eggplant:1,pepper:1,tomato:1,onion:1}, note:'Slow-cooked vegetables, made for sharing.' },
    { id:'placinta', name:'Plăcintă cu mere', category:'Dessert', icon:'🥧', price:56, cost:16, time:7, popularity:76, difficulty:2, quality:75, unlock:4, ingredients:{apples:2,flour:1,sugar:1,eggs:1}, note:'Apple pastry dusted with cinnamon sugar.' },
    { id:'boeuf', name:'Salată de boeuf', category:'Starter', icon:'🥗', price:58, cost:20, time:8, popularity:52, difficulty:2, quality:73, unlock:5, ingredients:{beef:1,potatoes:1,carrots:1,pickles:1}, note:'Festive vegetable and beef salad.' },
    { id:'ciorba_perisoare', name:'Ciorbă de perișoare', category:'Soup', icon:'🍜', price:82, cost:25, time:9, popularity:70, difficulty:2, quality:76, unlock:5, ingredients:{pork:1,tomato:1,herbs:1,onion:1}, note:'Sour, hearty meatball soup with garden herbs.' },
    { id:'mamaliga', name:'Mămăligă cu brânză', category:'Starter', icon:'🧀', price:62, cost:19, time:6, popularity:83, difficulty:1, quality:77, unlock:6, ingredients:{cornmeal:2,cheese:1,cream:1}, note:'Creamy polenta, telemea and sour cream.' },
    { id:'clatite', name:'Clătite', category:'Dessert', icon:'🥞', price:52, cost:14, time:6, popularity:82, difficulty:1, quality:72, unlock:7, ingredients:{flour:1,milk:1,eggs:1,sugar:1}, note:'Paper-thin pancakes with a choice of filling.' },
    { id:'tochitura', name:'Tochitură moldovenească', category:'Main', icon:'🍛', price:138, cost:47, time:13, popularity:72, difficulty:3, quality:83, unlock:8, ingredients:{pork:2,eggs:1,cheese:1,cornmeal:1}, note:'Rich Moldavian stew with polenta and a sunny egg.' },
    { id:'ostropel', name:'Ostropel de pui', category:'Main', icon:'🍗', price:108, cost:32, time:10, popularity:68, difficulty:2, quality:78, unlock:9, ingredients:{chicken:2,tomato:2,garlic:1,herbs:1}, note:'Chicken in a gentle tomato and garlic sauce.' },
    { id:'ciorba_radauteana', name:'Ciorbă rădăuțeană', category:'Soup', icon:'🥣', price:88, cost:27, time:10, popularity:66, difficulty:2, quality:77, unlock:10, ingredients:{chicken:1,cream:1,eggs:1,garlic:1}, note:'A bright, creamy chicken soup from Bucovina.' },
    { id:'snitel', name:'Șnițel', category:'Main', icon:'🍽️', price:102, cost:31, time:9, popularity:81, difficulty:2, quality:75, unlock:11, ingredients:{chicken:1,flour:1,eggs:1,oil:1}, note:'Crisp, golden schnitzel with a lemon wedge.' },
    { id:'fasole', name:'Fasole cu ciolan', category:'Main', icon:'🫘', price:126, cost:39, time:13, popularity:62, difficulty:3, quality:80, unlock:12, ingredients:{beans:2,pork:1,onion:1,tomato:1}, note:'Slow-cooked white beans and smoky pork.' },
    { id:'varza', name:'Varză à la Cluj', category:'Main', icon:'🥬', price:112, cost:34, time:11, popularity:60, difficulty:3, quality:79, unlock:13, ingredients:{cabbage:2,pork:1,cream:1,tomato:1}, note:'Layered cabbage bake, Cluj style.' },
    { id:'friptura', name:'Friptură de porc', category:'Main', icon:'🥩', price:142, cost:51, time:12, popularity:75, difficulty:2, quality:82, unlock:14, ingredients:{pork:2,potatoes:1,herbs:1,garlic:1}, note:'Herb-roasted pork with crisp potatoes.' },
    { id:'telemea', name:'Telemea de oaie', category:'Starter', icon:'🧀', price:46, cost:16, time:3, popularity:62, difficulty:1, quality:74, unlock:0, ingredients:{cheese:1,bread:1,herbs:1}, note:'Salty sheep’s cheese, fresh bread and a few herbs.' },
    { id:'platou', name:'Platou tradițional', category:'Starter', icon:'🧺', price:98, cost:35, time:5, popularity:80, difficulty:2, quality:77, unlock:15, ingredients:{cheese:2,pickles:1,bread:2,herbs:1}, note:'A generous board of cheese, pickles and bread.' },
    { id:'cozonac', name:'Cozonac', category:'Dessert', icon:'🍞', price:66, cost:20, time:8, popularity:70, difficulty:2, quality:80, unlock:16, ingredients:{flour:2,milk:1,eggs:1,sugar:1}, note:'Braided festive bread with a cocoa swirl.' },
    { id:'amandina', name:'Amandină', category:'Dessert', icon:'🍰', price:72, cost:24, time:8, popularity:75, difficulty:3, quality:84, unlock:17, ingredients:{flour:1,eggs:2,chocolate:1,sugar:1}, note:'A little cube of chocolate and rum-scented nostalgia.' },
    { id:'savarina', name:'Savarina', category:'Dessert', icon:'🧁', price:70, cost:22, time:8, popularity:68, difficulty:3, quality:82, unlock:18, ingredients:{flour:1,eggs:1,cream:1,sugar:1}, note:'Syrup-soaked sponge with a crown of cream.' },
    { id:'coffee', name:'Cafea la ibric', category:'Drink', icon:'☕', price:35, cost:8, time:3, popularity:87, difficulty:1, quality:74, unlock:0, ingredients:{coffee:1,sugar:1}, note:'Slow coffee, served with a tiny sweet.' },
    { id:'compot', name:'Compot de casă', category:'Drink', icon:'🍹', price:36, cost:9, time:3, popularity:62, difficulty:1, quality:72, unlock:4, ingredients:{apples:1,sugar:1,lemon:1}, note:'Chilled fruit compote, changing with the season.' },
    { id:'ceai', name:'Ceai de plante', category:'Drink', icon:'🍵', price:30, cost:5, time:2, popularity:48, difficulty:1, quality:70, unlock:0, ingredients:{tea:1,herbs:1}, note:'Fragrant herbs from the hills of Transylvania.' },
    { id:'soft_drinks', name:'Răcoritoare', category:'Drink', icon:'🥤', price:26, cost:7, time:1, popularity:69, difficulty:1, quality:65, unlock:0, ingredients:{water:1}, note:'Chilled fizzy drinks for the Yuen Long afternoon.' }
  ];
  // carrots are a distinct supplier stock item used by Salată de boeuf.
  ingredients.carrots = { label:'Carrots', cost:8, icon:'🥕' };

  const guests = [
    { id:'office', label:'Office worker', icon:'💼', budget:150, patience:23, tags:['quick','lunch'], spend:1.04 },
    { id:'local', label:'Yuen Long local', icon:'🛍️', budget:220, patience:28, tags:['value','explorer'], spend:1.12 },
    { id:'student', label:'Student', icon:'🎒', budget:95, patience:18, tags:['value','drink'], spend:.82 },
    { id:'family', label:'Family', icon:'👨‍👩‍👧', budget:390, patience:30, tags:['sharing','dessert'], spend:1.34 },
    { id:'tourist', label:'Curious traveller', icon:'🧳', budget:260, patience:35, tags:['explorer','photo'], spend:1.22 },
    { id:'foodie', label:'Food enthusiast', icon:'📷', budget:340, patience:38, tags:['quality','photo'], spend:1.3 },
    { id:'expat', label:'Romanian expat', icon:'🇷🇴', budget:280, patience:40, tags:['authentic','nostalgia'], spend:1.25 },
    { id:'regular', label:'Neighbourhood regular', icon:'☂️', budget:200, patience:32, tags:['loyal','value'], spend:1.16 }
  ];

  const research = [
    {id:'mise', name:'Mise en place', branch:'Kitchen craft', icon:'🔪', cost:5, desc:'Kitchen prep is 8% faster.', effect:{cookSpeed:.08}},
    {id:'tea_service', name:'Tea welcome ritual', branch:'Guest experience', icon:'🫖', cost:7, desc:'First impressions improve by 5 points.', effect:{welcome:5}},
    {id:'market_stall', name:'Wet market relationships', branch:'Supply & sourcing', icon:'🧺', cost:8, desc:'Ingredient costs fall by 4%.', effect:{foodCost:.04}},
    {id:'menu_story', name:'Stories behind the dishes', branch:'Yuen Long discovery', icon:'📖', cost:10, desc:'Customers try unfamiliar recipes more often.', effect:{discovery:.12}},
    {id:'prep_station', name:'Dedicated prep station', branch:'Kitchen craft', icon:'🥕', cost:12, desc:'Kitchen output improves by 12%.', effect:{cookSpeed:.12}},
    {id:'loyalty_cards', name:'Neighbourhood loyalty cards', branch:'Guest experience', icon:'💌', cost:12, desc:'Regulars appear 10% more often.', effect:{regulars:.1}},
    {id:'community_board', name:'Community noticeboard', branch:'Yuen Long discovery', icon:'📌', cost:14, desc:'Local awareness grows faster.', effect:{reputation:.12}},
    {id:'portion_control', name:'Thoughtful portion planning', branch:'Supply & sourcing', icon:'⚖️', cost:16, desc:'Recipe ingredient costs fall by 6%.', effect:{foodCost:.06}},
    {id:'booking_book', name:'Online booking book', branch:'Guest experience', icon:'📱', cost:18, desc:'Reservations reduce empty-seat time.', effect:{seating:.14}},
    {id:'festival_menu', name:'Festival tasting menu', branch:'Yuen Long discovery', icon:'🎊', cost:20, desc:'Festival events earn 20% more.', effect:{events:.2}},
    {id:'cold_chain', name:'Cold chain upgrade', branch:'Supply & sourcing', icon:'❄️', cost:22, desc:'Spoilage is reduced by half.', effect:{spoilage:.5}},
    {id:'wok_schedule', name:'Rhythm of the kitchen', branch:'Kitchen craft', icon:'🔥', cost:25, desc:'Busy-hour cooking gets 14% faster.', effect:{cookSpeed:.14}},
    {id:'service_scripts', name:'Warm welcome, every time', branch:'Guest experience', icon:'🗣️', cost:28, desc:'Every guest starts with +7 satisfaction.', effect:{welcome:7}},
    {id:'cross_cultural', name:'Cross-cultural pairing notes', branch:'Yuen Long discovery', icon:'🥢', cost:32, desc:'Romanian dishes gain broader appeal.', effect:{discovery:.18}},
    {id:'supplier_portal', name:'Supplier ordering portal', branch:'Supply & sourcing', icon:'🧾', cost:38, desc:'Bulk orders cost 8% less.', effect:{foodCost:.08}},
    {id:'sous_vide', name:'Slow-cook precision', branch:'Kitchen craft', icon:'⏱️', cost:48, desc:'Complex dishes arrive 18% faster.', effect:{cookSpeed:.18}},
    {id:'brand_book', name:'The Transylvania storybook', branch:'Yuen Long discovery', icon:'📕', cost:56, desc:'All marketing earns 25% more awareness.', effect:{marketing:.25}},
    {id:'second_shift', name:'Thoughtful shift handovers', branch:'Guest experience', icon:'🧑‍🍳', cost:68, desc:'Staff fatigue builds 25% more slowly.', effect:{fatigue:.25}},
    {id:'bulk_pantry', name:'Shared regional pantry', branch:'Supply & sourcing', icon:'🏺', cost:82, desc:'All food costs fall by a further 10%.', effect:{foodCost:.10}},
    {id:'chef_table', name:'Chef’s table service', branch:'Guest experience', icon:'✨', cost:100, desc:'Unlock premium tasting menu nights.', effect:{premium:true}}
  ];

  const upgrades = [
    {id:'extra_tables', name:'Two more tables', icon:'🪑', cost:3400, desc:'+8 seats and a little breathing room.', effect:{seats:8}},
    {id:'pantry', name:'A proper pantry', icon:'🫙', cost:4200, desc:'More storage; ordering is 8% cheaper.', effect:{foodCost:.08}},
    {id:'second_stove', name:'Second stove', icon:'🔥', cost:5600, desc:'Kitchen output +18%.', effect:{cookSpeed:.18}},
    {id:'wood_booths', name:'Carved oak booths', icon:'🪵', cost:6800, desc:'Cosier dining, better atmosphere.', effect:{ambience:10}},
    {id:'street_sign', name:'Hand-painted street sign', icon:'🏮', cost:7600, desc:'More curious passers-by find you.', effect:{traffic:.12}},
    {id:'tea_corner', name:'Tea & dessert corner', icon:'🫖', cost:9200, desc:'Dessert orders +12%, atmosphere +4.', effect:{dessert:.12,ambience:4}},
    {id:'patio', name:'Covered courtyard', icon:'🌿', cost:14500, desc:'+12 seats and an open-air garden.', effect:{seats:12,ambience:12}},
    {id:'private_room', name:'Private dining room', icon:'🚪', cost:22000, desc:'A favourite for family celebrations.', effect:{seats:8,events:.1}},
    {id:'rooftop', name:'Lantern-lit rooftop', icon:'🏮', cost:44000, desc:'+16 seats, premium atmosphere.', effect:{seats:16,ambience:18,premium:true}},
    {id:'delivery', name:'Neighbourhood delivery', icon:'🛵', cost:10500, desc:'Off-peak orders arrive by scooter.', effect:{delivery:true}},
    {id:'online', name:'Online reservations', icon:'📲', cost:8400, desc:'Bookings fill 6 seats each day.', effect:{reservations:6}},
    {id:'dishwasher', name:'Quiet commercial dishwasher', icon:'🧼', cost:6100, desc:'Tables turn around 14% quicker.', effect:{turnover:.14}}
  ];

  const events = [
    {id:'critic', title:'A food critic drops by', icon:'📰', text:'A local food writer has a free table tonight. How should David and Tracy welcome them?', choices:[{label:'Host them personally', cost:180, effect:{reputation:12,satisfaction:8}, result:'A lovely review travels across the district.'},{label:'Let the kitchen speak', cost:0, effect:{reputation:6}, result:'The sarmale do all the talking.'}]},
    {id:'market', title:'Wet market good fortune', icon:'🧺', text:'A familiar stallholder has an extra crate of seasonal produce at a friendly price.', choices:[{label:'Take the crate · HK$260', cost:260,effect:{inventory:24,awareness:2}, result:'Fresh produce, and a new market friendship.'},{label:'Pass this time', cost:0,effect:{}, result:'There will be another market day.'}]},
    {id:'blogger', title:'A food blogger finds you', icon:'📸', text:'A Yuen Long food account is filming nearby. They are curious about Romanian cooking.', choices:[{label:'Offer a tasting plate · HK$320',cost:320,effect:{reputation:14,awareness:12},result:'The tasting clip brings a cheerful dinner crowd.'},{label:'Invite them for lunch',cost:0,effect:{reputation:5,awareness:5},result:'They post a warm note about the welcome.'}]},
    {id:'festival', title:'Lantern Festival on the street', icon:'🏮', text:'The neighbourhood is glowing, and the community centre asks for a small food stall.', choices:[{label:'Join in · HK$450',cost:450,effect:{reputation:18,awareness:18,inventory:18},result:'The festival crowd discovers Romanian comfort food.'},{label:'Keep the dining room cosy',cost:0,effect:{satisfaction:5},result:'The regulars enjoy a quieter evening.'}]},
    {id:'supplier', title:'A supplier has a special offer', icon:'📦', text:'Your produce supplier can set aside a mixed weekly box at a discount.', choices:[{label:'Book this week · HK$500',cost:500,effect:{inventory:32,foodCost:.04},result:'A fuller pantry and a stronger relationship.'},{label:'Negotiate first',cost:0,effect:{money:180,foodCost:.02},result:'Tracy negotiates a small credit for your next order.'}]},
    {id:'reservation', title:'A family reunion is planning dinner', icon:'👨‍👩‍👧', text:'A local family calls about a group of eight. They would love to try the house dishes.', choices:[{label:'Prepare the long table · HK$280',cost:280,effect:{reputation:9,loyalty:2},result:'The reunion leaves full and happy.'},{label:'Offer the early sitting',cost:0,effect:{money:360,satisfaction:3},result:'A practical early dinner fills the room.'}]},
    {id:'repair', title:'The old fridge is humming', icon:'🔧', text:'The kitchen fridge is louder than usual. A technician can take a look before the dinner rush.', choices:[{label:'Schedule a repair · HK$420',cost:420,effect:{cleanliness:6,spoilage:true},result:'The kitchen runs smoothly again.'},{label:'Monitor it for a day',cost:0,effect:{},result:'David keeps a close eye on the temperature.'}]},
    {id:'cultural', title:'Romanian cultural weekend', icon:'🇷🇴', text:'A Romanian cultural group is gathering in Kowloon and sharing their Hong Kong food map.', choices:[{label:'Send a tasting platter · HK$500',cost:500,effect:{reputation:15,awareness:14},result:'A few new friends promise to bring their families.'},{label:'Share your story online',cost:120,effect:{awareness:9},result:'Tracy shares the restaurant’s story with the group.'}]}
  ];

  const locations = [
    {id:'yuenlong', name:'Yuen Long · Flagship', rent:720, traffic:1, culture:'Market mornings, family dinners and curious first visits.', unlock:0, tier:'Neighbourhood', seats:12},
    {id:'mongkok', name:'Mong Kok', rent:1550, traffic:1.32, culture:'Late-night crowds, students and high street energy.', unlock:45000, tier:'City district', seats:18},
    {id:'sha_tin', name:'Sha Tin', rent:1280, traffic:1.2, culture:'Families, shoppers and weekend visitors.', unlock:95000, tier:'City district', seats:18},
    {id:'tsim_sha_tsui', name:'Tsim Sha Tsui', rent:2650, traffic:1.58, culture:'Travellers, food lovers and premium evening tables.', unlock:190000, tier:'Harbour district', seats:24},
    {id:'central', name:'Central', rent:3400, traffic:1.78, culture:'Office lunches, destination dining and private events.', unlock:350000, tier:'Harbour district', seats:24},
    {id:'causeway_bay', name:'Causeway Bay', rent:3100, traffic:1.72, culture:'Shopping streets, social dining and lively weekends.', unlock:580000, tier:'Harbour district', seats:28},
    {id:'bucharest', name:'Bucharest', rent:3900, traffic:1.92, culture:'A homecoming menu with Hong Kong hospitality.', unlock:1200000, tier:'International', seats:32},
    {id:'london', name:'London', rent:6200, traffic:2.1, culture:'A new city, familiar recipes and a fresh story.', unlock:3200000, tier:'International', seats:36},
    {id:'singapore', name:'Singapore', rent:5600, traffic:2.2, culture:'A lively meeting point for flavours and communities.', unlock:7500000, tier:'International', seats:40}
  ];

  const achievementSeeds = [
    ['first_guest','First welcome','Serve your first guest','👋',1,'served'],['first_shift','House lights on','Complete your first service day','🌅',1,'days'],['first_signature','Roll out the sarmale','Serve your first house signature','🥘',1,'sarmale'],
    ['regular_10','A familiar face','Welcome 10 regulars','☂️',10,'regulars'],['guests_50','The word gets around','Serve 50 guests','🍽️',50,'served'],['guests_250','Yuen Long favourite','Serve 250 guests','⭐',250,'served'],['guests_1000','A table for everyone','Serve 1,000 guests','🏘️',1000,'served'],['guests_5000','The neighbourhood institution','Serve 5,000 guests','🏮',5000,'served'],
    ['revenue_10k','First ten thousand','Earn HK$10,000 in total sales','💵',10000,'revenue'],['revenue_100k','Six figures','Earn HK$100,000 in total sales','🧾',100000,'revenue'],['revenue_1m','Million-dollar kitchen','Earn HK$1 million in total sales','💰',1000000,'revenue'],['profit_day','In the black','Finish a profitable service day','📈',1,'profitDays'],
    ['menu_5','A little of everything','Serve five different dishes','📋',5,'dishes'],['menu_12','Romanian table','Serve 12 different dishes','🇷🇴',12,'dishes'],['menu_all','The whole menu','Try 28 different recipes','🍴',28,'dishes'],
    ['rating_4','A lovely review','Reach a 4.0 guest rating','🌟',40,'rating10'],['rating_5','Five-star evening','Reach a 4.8 guest rating','✨',48,'rating10'],['research_1','Curious minds','Complete your first research topic','🔬',1,'research'],['research_10','Kitchen of ideas','Complete 10 research topics','🧠',10,'research'],
    ['hire_1','Extra hands','Hire your first team member','🧑‍🍳',1,'hires'],['team_5','A good crew','Grow your team to five people','👥',5,'team'],['upgrade_1','Room to grow','Buy your first upgrade','🪑',1,'upgrades'],['upgrade_8','A place to linger','Buy eight restaurant upgrades','🏡',8,'upgrades'],
    ['review_100','Talk of the district','Reach 100 reputation','🗣️',100,'reputation'],['review_500','Hong Kong food destination','Reach 500 reputation','🌆',500,'reputation'],['review_2000','A name beyond the harbour','Reach 2,000 reputation','🌏',2000,'reputation'],
    ['papanași_25','Sweet tradition','Serve 25 portions of papanași','🍩',25,'papanași'],['coffee_50','Coffee and a chat','Serve 50 Romanian coffees','☕',50,'coffee'],['cater_1','A table beyond these walls','Complete your first catering event','🥡',1,'catering'],['franchise_1','Two kitchens, one story','Open a second restaurant location','🗺️',1,'locations'],
    ['david_10','Chef David','Develop David to level 10','👨🏻‍🍳',10,'davidLevel'],['tracy_10','Tracy knows everyone','Develop Tracy to level 10','👩🏻‍💼',10,'tracyLevel'],['inventory_100','Pantry in good order','Have 100 or more ingredients in stock','🫙',100,'inventory'],['guest_happy_90','A warm welcome','Maintain 90% guest satisfaction','💛',90,'satisfaction'],
    ['days_30','One month together','Complete 30 service days','📆',30,'days'],['days_100','The long table','Complete 100 service days','🗓️',100,'days'],['event_10','Life in Yuen Long','Resolve 10 neighbourhood events','🎊',10,'events'],['awareness_100','The first Romanian sign','Reach 100 local awareness','📣',100,'awareness'],['loyalty_50','They bring a friend','Reach 50 returning guests','🤝',50,'regulars'],['cash_100k','A strong rainy day fund','Hold HK$100,000 in cash','🏦',100000,'cash']
  ];
  const achievements = achievementSeeds.map(([id,name,desc,icon,target,metric])=>({id,name,desc,icon,target,metric}));
  // Repeatable, definition-driven milestones keep the collection alive well past the first few hours.
  const recipeSteps = [10,25,50,100,250,1000,5000];
  for (const recipe of recipes) for (const target of recipeSteps) {
    achievements.push({id:`plate_${recipe.id}_${target}`,name:`${target.toLocaleString()} × ${recipe.name}`,desc:`Serve ${target.toLocaleString()} portions of ${recipe.name}.`,icon:recipe.icon,target,metric:recipe.id});
  }
  const longRoad = [
    {metric:'served',icon:'🍽️',name:'Guests served',unit:'guests',steps:[2500,10000,25000,50000,100000,250000,500000,1000000]},
    {metric:'revenue',icon:'💰',name:'Lifetime revenue',unit:'HKD',steps:[250000,500000,1000000,5000000,10000000,50000000,100000000]},
    {metric:'days',icon:'📆',name:'Service days',unit:'days',steps:[250,500,1000,2500,5000,10000]},
    {metric:'reputation',icon:'🌏',name:'Restaurant reputation',unit:'reputation',steps:[5000,10000,25000,50000,100000,250000,500000]}
  ];
  for (const track of longRoad) for (const target of track.steps) achievements.push({id:`long_${track.metric}_${target}`,name:`${track.name} · ${target.toLocaleString()}`,desc:`Reach ${target.toLocaleString()} ${track.unit}.`,icon:track.icon,target,metric:track.metric});

  const missions = [
    {id:'serve5', name:'A warm first service', desc:'Serve 5 guests today', target:5, metric:'servedToday', reward:250, icon:'👋'},
    {id:'sell3', name:'House favourite', desc:'Sell 3 portions of sarmale today', target:3, metric:'sarmaleToday', reward:340, icon:'🥘'},
    {id:'earn800', name:'A good lunch rush', desc:'Earn HK$800 today', target:800, metric:'revenueToday', reward:220, icon:'💵'},
    {id:'happy', name:'A lovely goodbye', desc:'Finish the day above 80% satisfaction', target:80, metric:'satisfaction', reward:300, icon:'💛'},
    {id:'discover', name:'Tell the story', desc:'Grow local awareness by 6 points today', target:6, metric:'awarenessToday', reward:280, icon:'📖'}
  ];

  const weeklyChallenges = [
    {id:'week_guests',name:'A week of warm welcomes',desc:'Serve 420 guests this week',target:420,metric:'served',reward:4200,icon:'🫶'},
    {id:'week_signature',name:'Sarmale for the whole block',desc:'Serve 45 portions of house sarmale',target:45,metric:'sarmale',reward:3600,icon:'🥘'},
    {id:'week_regulars',name:'Friends bring their friends',desc:'Welcome 28 returning guests',target:28,metric:'regulars',reward:3100,icon:'☂️'},
    {id:'week_revenue',name:'A lovely week of service',desc:'Record HK$55,000 in sales',target:55000,metric:'revenue',reward:4800,icon:'📈'},
    {id:'week_story',name:'Yuen Long knows your name',desc:'Grow local awareness by 40 points',target:40,metric:'awareness',reward:3400,icon:'📣'}
  ];

  const customerNames = ['Mina','Kai','Hana','Lok','Sofia','Andrei','Darius','Mei','Radu','Jia','Ana','Wei','Elena','Nico','Iris','Matei','Lynn','Victor','Ava','Sorin','An','Teo','Mara','Carmen'];

  window.GAME_DATA = { ingredients, recipes, guests, research, upgrades, events, locations, achievements, missions, weeklyChallenges, customerNames };
})();
