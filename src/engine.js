/* Small deterministic simulation engine. Timescale: one real second = one game minute. */
(() => {
  const D = window.GAME_DATA;
  const SAVE_VERSION = 3;
  const OPEN = 600;
  const CLOSE = 1320;
  const number = (v, fallback=0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const freshStats = () => ({served:0,regulars:0,revenue:0,profitDays:0,dishes:[],dishServings:{},events:0,catering:0,hires:0,loyalty:0,locations:1,history:[],satisfaction:82,rating10:42,awareness:5,servedToday:0,revenueToday:0,sarmaleToday:0,awarenessToday:0, dailyFoodCost:0, dailySalaries:0, dailyUtilities:0, dailyRent:0, dailyMarketing:0, dailyTax:0, dayStartCash:36000});
  const makeEmployee = (id,name,portrait,role,skills,salary,description) => ({id,name,portrait,role,priority:3,salary,description,skills,experience:0,level:1,fatigue:13,happiness:86,energy:87,action:'ready',xpToday:0,traits:[],appearance:id==='tracy'?{hair:'chestnut',style:'bob',uniform:'terracotta',accessory:'headband',face:'bright'}:{hair:'dark',style:'curly',uniform:'forest',accessory:'scarf',face:'warm'}});
  const defaultState = () => {
    const inventory = {};
    Object.keys(D.ingredients).forEach(id => inventory[id] = 14);
    return {
      version:SAVE_VERSION, createdAt:Date.now(), lastSavedAt:Date.now(), day:1, minute:675, speed:1,
      money:36000, researchPoints:4, reputation:10, awareness:5, ambience:62, cleanliness:93,
      weather:'Clear', event:null, eventClock:95, guestClock:5, nextId:1,
      employees:[
        makeEmployee('david','David','🧑🏻‍🍳','cook',{cooking:2,management:1,negotiation:1,efficiency:1,marketing:0,service:1},280,'Owner · recipes, suppliers and the hot line'),
        makeEmployee('tracy','Tracy','👩🏻‍💼','service',{hospitality:2,speed:1,organisation:2,communication:2,management:1,satisfaction:2},260,'Co-owner · the room, reservations and regulars')
      ],
      menu:Object.fromEntries(D.recipes.map(r=>[r.id,{enabled:r.unlock===0,price:r.price,quality:1,mastery:0}])),
      inventory, autoOrder:true, autoOrderAt:4, reservations:[], seats:12, upgrades:[], researchDone:[],
      missions:[], claimedMissions:[], achievements:{}, guests:[], orders:[], tables:Array.from({length:3},(_,i)=>({id:i,capacity:4,guestId:null,dirty:false})),
      daily:{servedToday:0,revenueToday:0,sarmaleToday:0,awarenessToday:0,dishes:0,guestIds:[],satisfaction:82,servedSeats:0,waiting:0},
      weekly:{week:1,served:0,revenue:0,regulars:0,sarmale:0,awareness:0,challenges:[],claimed:[]},
      stats:freshStats(), financeHistory:[], activeLocation:'yuenlong', locationsOwned:['yuenlong'], franchise:[],
      marketing:{budget:180,channel:'community',brand:1}, campaigns:[], notifications:[], log:[{id:0,icon:'🌅',text:'The first lights are on. Yuen Long is waking up.',time:'10:00'}],
      settings:{offlineCapHours:8,ambienceAnimations:true,compactMode:false,sound:false}, selectedCharacter:'david', season:0,
      menuPreset:'house', dailyGoalClaimed:false, caterOrders:0, recentOffline:null
    };
  };

  function mergeDefaults(base, saved) {
    if (Array.isArray(base)) return Array.isArray(saved) ? saved : base;
    if (base && typeof base === 'object') {
      const out = {};
      for (const key of Object.keys(base)) out[key] = mergeDefaults(base[key], saved && saved[key]);
      if (saved && typeof saved === 'object') for (const key of Object.keys(saved)) if (!(key in out)) out[key] = saved[key];
      return out;
    }
    return saved === undefined || saved === null ? base : saved;
  }

  class GameEngine {
    constructor(slot=1) {
      this.slot = clamp(Number(slot)||1,1,3);
      this.key = `transylvania-yuenlong-v${SAVE_VERSION}-slot${this.slot}`;
      this.listeners = new Set();
      this._lastNotify = 0;
      this._dirty = true;
      this.offlineReport = null;
      this.state = this.load();
      if(!this.state.missions?.length)this.resetMissions();
      if(!this.state.weekly?.challenges?.length)this.resetWeekly();
      this.emit();
    }
    get timeLabel() { const h=Math.floor(this.state.minute/60),m=this.state.minute%60; return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`; }
    get isOpen() { return this.state.minute >= OPEN && this.state.minute <= CLOSE; }
    get money() { return number(this.state.money); }
    subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
    emit(force=false) { const now=Date.now(); if (!force && now-this._lastNotify<180) return; this._lastNotify=now; for(const fn of this.listeners) fn(this.state); }
    mark(icon,text) { const s=this.state; s.log.unshift({id:s.nextId++,icon,text,time:this.timeLabel}); s.log=s.log.slice(0,20); s.notifications.unshift({id:s.nextId++,icon,text}); s.notifications=s.notifications.slice(0,8); this._dirty=true; }
    load() {
      const base=defaultState();
      try {
        const raw=localStorage.getItem(this.key);
        if (!raw) return base;
        const parsed=JSON.parse(raw);
        if (!parsed || typeof parsed!=='object' || !parsed.version) throw new Error('Unrecognised save format');
        if (parsed.version > SAVE_VERSION) throw new Error('This save was made by a newer game version.');
        const migrated={...parsed,version:SAVE_VERSION};
        if (parsed.version<2) migrated.locationsOwned=Array.isArray(parsed.locationsOwned)?parsed.locationsOwned:['yuenlong'];
        if (parsed.version<3) migrated.season=number(parsed.season,0);
        const hydrated=mergeDefaults(base,migrated);
        hydrated.money=number(hydrated.money,36000); hydrated.day=Math.max(1,number(hydrated.day,1));
        hydrated.minute=clamp(number(hydrated.minute,675),OPEN,CLOSE);
        const elapsed=Math.max(0,Date.now()-number(hydrated.lastSavedAt,Date.now()));
        const cap=Math.max(1,number(hydrated.settings.offlineCapHours,8))*3600000;
        const elapsedMinutes=Math.min(Math.floor(Math.min(elapsed,cap)/1000),Math.floor(cap/1000));
        if (elapsedMinutes>60) this.applyOffline(hydrated,elapsedMinutes);
        hydrated.lastSavedAt=Date.now();
        return hydrated;
      } catch (error) {
        try { const broken=localStorage.getItem(this.key); if (broken) localStorage.setItem(`${this.key}.recovery.${Date.now()}`,broken); } catch {}
        try {
          const backup=JSON.parse(localStorage.getItem(`${this.key}.backup`)||'null');
          if(backup&&typeof backup==='object'&&number(backup.version,0)<=SAVE_VERSION){
            const recovered=mergeDefaults(base,{...backup,version:SAVE_VERSION,lastSavedAt:Date.now()});
            recovered.log.unshift({id:9,icon:'🛟',text:'The previous autosave was damaged, so the browser restored your last safe backup.'});
            this.offlineReport={type:'recovery',minutes:0,earnings:0,message:'Restored the last safe browser backup.'};
            return recovered;
          }
        } catch {}
        const safe=base; safe.log.unshift({id:9,icon:'🛟',text:'A damaged save was recovered; the backup is safe in this browser.'});
        this.offlineReport={type:'recovery',minutes:0,earnings:0,message:'Recovered the previous save safely.'};
        return safe;
      }
    }
    applyOffline(s, elapsedMinutes) {
      const cap=Math.max(60,number(s.settings.offlineCapHours,8)*60);
      const mins=Math.min(elapsedMinutes,cap);
      const history=(s.financeHistory||[]).slice(-5);
      const currentRent=D.locations.filter(l=>(s.locationsOwned||['yuenlong']).includes(l.id)).reduce((a,l)=>a+l.rent,0);
      const average = key => history.length ? history.reduce((a,x)=>a+number(x[key]),0)/history.length : ({revenue:0,food:0,salaries:(s.employees||[]).reduce((a,e)=>a+number(e.salary),0),utilities:180+number(s.seats)*5,rent:currentRent,marketing:number(s.marketing?.budget),tax:0}[key]||0);
      const dayFraction=mins/720;
      const gross=Math.round(average('revenue')*dayFraction*.5);
      const food=Math.round(average('food')*dayFraction*.5);
      const fixed=Math.round((average('salaries')+average('utilities')+average('rent')+average('marketing')+average('tax'))*dayFraction);
      const net=gross-food-fixed;
      s.money=Math.max(0,number(s.money)+net);
      s.stats.revenue=number(s.stats.revenue)+gross;
      const guests=Math.floor(mins/42);s.stats.served=number(s.stats.served)+guests;s.stats.awareness=number(s.stats.awareness)+Math.min(3,guests*.12);s.awareness=s.stats.awareness;
      const before=s.day;const withinDay=Math.max(0,number(s.minute,OPEN)-OPEN)+mins;const gameDays=Math.floor(withinDay/720);s.day+=gameDays;s.minute=OPEN+(withinDay%720);
      s.reputation=number(s.reputation)+Math.max(0,Math.floor(net/5000));
      s.lastSavedAt=Date.now();
      this.offlineReport={type:'offline',minutes:mins,earnings:net,gross,food,fixed,guests,days:s.day-before,capHit:elapsedMinutes>cap};
      s.recentOffline=this.offlineReport;
      if(net!==0) s.log.unshift({id:s.nextId++,icon:'🌙',text:`While you were away: ${net>=0?'+':''}HK$${Math.abs(net).toLocaleString()} net from a quiet service.`});
    }
    save() {
      try { this.state.lastSavedAt=Date.now(); localStorage.setItem(this.key,JSON.stringify(this.state)); localStorage.setItem(`${this.key}.backup`,JSON.stringify(this.state)); this._dirty=false; this.emit(); return true; }
      catch(error) { this.state.log.unshift({id:this.state.nextId++,icon:'⚠️',text:'Browser storage is full; export a save file to protect your progress.'}); return false; }
    }
    exportSave() { return JSON.stringify({game:'Transylvania — A Romanian Restaurant in Yuen Long',version:SAVE_VERSION,exportedAt:new Date().toISOString(),state:this.state},null,2); }
    importSave(raw) {
      let payload; try { payload=JSON.parse(raw); } catch { return {ok:false,error:'That file is not valid JSON.'}; }
      const imported=payload && payload.state ? payload.state : payload;
      if (!imported || typeof imported!=='object' || !number(imported.version,0)) return {ok:false,error:'This file does not look like a Transylvania save.'};
      if (number(imported.version)>SAVE_VERSION) return {ok:false,error:'This save is from a newer game version.'};
      try { localStorage.setItem(`${this.key}.backup`,JSON.stringify(this.state)); } catch {}
      this.state=mergeDefaults(defaultState(),{...imported,version:SAVE_VERSION,lastSavedAt:Date.now()});
      this.state.money=Math.max(0,number(this.state.money,36000));if(!this.state.missions?.length)this.resetMissions();if(!this.state.weekly?.challenges?.length)this.resetWeekly(); this.offlineReport=null; this.save(); this.emit(true);
      return {ok:true};
    }
    switchSlot(slot) { this.save(); const next=new GameEngine(slot); return next; }
    newGame(slot=this.slot) { try{localStorage.setItem(`${this.key}.recovery.${Date.now()}`,JSON.stringify(this.state));}catch{} this.slot=slot; this.key=`transylvania-yuenlong-v${SAVE_VERSION}-slot${this.slot}`; this.state=defaultState();this.resetMissions();this.resetWeekly(); this.offlineReport=null; this.save(); this.emit(true); }

    tick(realSeconds=1) {
      if(this.state.speed<=0)return;
      const amount=Math.max(1,Math.floor(realSeconds*this.state.speed));
      for (let i=0;i<amount;i++) this.advanceMinute();
      this._dirty=true; this.emit();
    }
    advanceMinute() {
      const s=this.state;
      if (s.minute>=CLOSE) { this.closeDay(); s.day++; s.minute=OPEN; s.stats.servedToday=0;s.stats.revenueToday=0;s.stats.sarmaleToday=0;s.stats.awarenessToday=0;s.stats.dailyFoodCost=0;s.daily={servedToday:0,revenueToday:0,sarmaleToday:0,awarenessToday:0,dishes:0,guestIds:[],satisfaction:s.stats.satisfaction,servedSeats:0,waiting:0}; s.menuPreset='house'; s.dailyGoalClaimed=false; s.stats.dayStartCash=s.money; this.resetMissions();if((s.day-1)%7===0)this.resetWeekly(); s.weather=['Clear','Light rain','Humid','Clear','Breezy'][Math.floor(Math.random()*5)]; s.season=(Math.floor((s.day-1)/30)%4); this.mark('🌄',`${this.dayName()} begins. A fresh service, a fresh chance.`); if(s.day%2===0 && !s.event) this.maybeEvent(1); this.unlockRecipes(); return; }
      s.minute++;
      if (s.minute<OPEN || s.minute>CLOSE) return;
      if(s.surgeMinutes>0)s.surgeMinutes--;
      this.updateEmployees(); this.updateInventory(); this.processReservations(); this.updateGuests(); this.updateOrders(); this.updateTables(); this.updateGuestClock(); this.updateEventClock(); this.applyMarketing(); this.unlockRecipes(); this.checkAchievements(); this.updateMissionProgress();this.updateWeeklyProgress();
    }
    updateEmployees() {
      const s=this.state;
      for(const e of s.employees){
        e.level=1+Math.floor(number(e.experience)/120);
        if(e.role==='rest'){e.fatigue=Math.max(0,e.fatigue-.65);e.energy=clamp(e.energy+1.1,0,100);e.action='taking a breather';e.happiness=clamp(e.happiness+.02,0,100);continue;}
        const shift=this.state.minute>=OPEN+60 && this.state.minute<OPEN+120;
        const fatigueRate=(e.role==='marketing'?0.008:0.018)*(1-this.effect('fatigue'));
        e.fatigue=clamp(e.fatigue+fatigueRate,0,100); e.energy=clamp(e.energy-fatigueRate*1.7,0,100);
        const bonus=e.level>=2?`${e.name} has grown into the role.`:'';
        if(e.id==='david') e.action=e.role==='cook'?(this.activeOrders().length?'at the stove':'prepping the kitchen'):e.role==='service'?(s.guests.some(g=>g.phase==='waiting')?'greeting a guest':'checking the dining room'):e.role==='marketing'?'planning a neighbourhood story':e.role==='rest'?'resting':'checking today’s figures';
        else if(e.id==='tracy') e.action=e.role==='service'?(s.guests.some(g=>g.phase==='waiting')?'welcoming a guest':'looking after the room'):e.role==='cook'?(this.activeOrders().length?'helping on the line':'setting up the pass'):e.role==='marketing'?'sharing the restaurant story':e.role==='rest'?'resting':'organising the next sitting';
        else e.action=e.role==='cook'?'helping on the line':e.role==='service'?'turning a table':e.role==='marketing'?'sharing the menu':'keeping the pantry in order';
        if(shift&&bonus&&e.xpToday>0&&e.xpToday%8===0) this.mark('⬆️',bonus);
      }
    }
    updateGuestClock() {
      const s=this.state; const traffic=this.trafficMultiplier();
      const mult=Math.max(.55,traffic*(1+s.reputation/1500)*(1+s.awareness/700));
      s.guestClock-=mult;
      if(s.guestClock<=0){this.spawnGuest();s.guestClock=Math.max(3,Math.round((8+Math.random()*9)/mult));}
    }
    trafficMultiplier(){const s=this.state; let out=D.locations.find(x=>x.id===s.activeLocation)?.traffic||1; if(s.upgrades.includes('street_sign'))out*=1.08;if(s.marketing?.budget>0)out*=1+this.trafficMarketingBonus();out*=({Clear:1,'Light rain':.82,Humid:.94,Breezy:1.04})[s.weather]||1; return out;}
    spawnGuest() {
      const s=this.state;const regularOdds=Math.min(.65,this.effect('regulars'));const kind=Math.random()<regularOdds?D.guests.find(x=>x.id==='regular'):D.guests[Math.floor(Math.random()*D.guests.length)];
      const name=D.customerNames[Math.floor(Math.random()*D.customerNames.length)];
      const guest={id:`g${s.nextId++}`,name,kind:kind.id,label:kind.label,icon:kind.icon,budget:kind.budget,patience:kind.patience+Math.round(Math.random()*8),patienceMax:kind.patience+8,tags:kind.tags,spend:kind.spend,size:kind.id==='family'?2+Math.floor(Math.random()*2):1+(Math.random()<.17?1:0),phase:'waiting',table:null,orderId:null,order:null,phaseTime:0,satisfaction:clamp(72+Math.round(s.ambience*.12)+this.staffSkill('service')*2+Math.round(Math.random()*10),55,99),x:-30-Math.random()*60,y:120+Math.random()*250,walk:0,arrivedAt:this.timeLabel};
      if(s.guests.filter(g=>g.phase==='waiting').length>=10){this.mark('🚶',`${guest.name} found the room full and wandered on.`);s.stats.satisfaction=clamp(s.stats.satisfaction-0.18,20,99);return;}
      s.guests.push(guest); this.mark(guest.icon,`${guest.name}, ${guest.label.toLowerCase()}, steps in from the street.`);
    }
    bookReservation(party=2,minutes=45){
      const s=this.state;const limit=2+(s.upgrades.includes('online')?6:0);const booked=s.reservations.filter(r=>r.day===s.day&&r.status==='booked').length;
      if(!this.isOpen)return {ok:false,error:'Reservations open with the restaurant at 10:00.'};if(booked>=limit)return {ok:false,error:'Today’s reservation book is full. Online reservations add six more tables.'};
      const at=s.minute+clamp(number(minutes,45),20,360);if(at>=CLOSE-5)return {ok:false,error:'There is not enough service time left for that booking.'};
      const id=`r${s.nextId++}`,name=D.customerNames[Math.floor(Math.random()*D.customerNames.length)];s.reservations.push({id,name,party:clamp(number(party,2),1,6),day:s.day,minute:at,status:'booked'});this.mark('📅',`${name} has reserved a table for ${party} at ${this.clockFor(at)}.`);return {ok:true};
    }
    processReservations(){
      const s=this.state;for(const r of s.reservations){if(r.day!==s.day||r.status!=='booked'||s.minute<r.minute)continue;const before=s.guests.length;this.spawnGuest();const g=s.guests[s.guests.length-1];if(s.guests.length===before||!g)return;r.status='arrived';g.name=r.name;g.kind='family';g.label='Reservation';g.icon='📅';g.size=r.party;g.budget=Math.max(g.budget,160*r.party);g.patience=60;g.patienceMax=60;g.reservation=true;this.mark('📅',`${r.name}’s party of ${r.party} has arrived for their reservation.`);}
    }
    clockFor(minute){return `${String(Math.floor(minute/60)).padStart(2,'0')}:${String(minute%60).padStart(2,'0')}`;}
    updateGuests() {
      const s=this.state;
      for(const g of [...s.guests]){
        g.phaseTime++;
        if(g.phase==='waiting'){
          g.patience-=1;
          const table=s.tables.find(t=>!t.guestId&&!t.dirty && s.seats>=4);
          if(table){table.guestId=g.id;g.table=table.id;g.phase='seated';g.phaseTime=0;g.satisfaction=clamp(g.satisfaction+(this.effect('welcome')||0),0,100);}
          else if(g.patience<=0){g.phase='leaving';g.phaseTime=0;s.stats.satisfaction=clamp(s.stats.satisfaction-1.6,15,99);s.stats.awareness=Math.max(0,s.stats.awareness-.3);this.mark('💨',`${g.name} couldn’t wait for a table and left.`);}
        }else if(g.phase==='seated'&&g.phaseTime>=(this.employeeFor('service')?Math.max(1,3-this.employeeFor('service').priority*.25):4)){this.placeOrder(g);}
        else if(g.phase==='served'&&g.phaseTime>=4){g.phase='eating';g.phaseTime=0;}
        else if(g.phase==='eating'&&g.phaseTime>=4+Math.floor(g.size*1.4)){g.phase='paying';g.phaseTime=0;this.payGuest(g);}
        else if(g.phase==='paying'&&g.phaseTime>=2){g.phase='leaving';g.phaseTime=0;}
        if(g.phase==='leaving'){
          g.x=Math.min(490,g.x+8);
          if(g.phaseTime>3){const t=s.tables[g.table];if(t){t.guestId=null;t.dirty=true;t.cleanTimer=3;}s.guests=s.guests.filter(x=>x.id!==g.id);}
        }
      }
      s.daily.waiting=s.guests.filter(g=>g.phase==='waiting').length;
    }
    availableRecipes(guest=null) {
      return D.recipes.filter(r=>this.state.menu[r.id]?.enabled && (guest ? (r.category==='Drink'||r.price<=guest.budget*1.5||guest.spend>1.2) : true));
    }
    placeOrder(g) {
      const s=this.state; let choices=this.availableRecipes(g);
      if(!choices.length) choices=this.availableRecipes();
      const pref=(r)=>{
        let score=r.popularity*Math.random()*.32;
        if(g.tags.includes('explorer')||g.tags.includes('authentic')) score+=r.id==='sarmale'?16:0;
        if(this.effect('discovery')>0&&r.id!=='mici'&&r.id!=='lemonade')score+=this.effect('discovery')*100*Math.random();
        if(r.category==='Dessert')score+=number(this.effects.dessert)*100;
        if(g.tags.includes('quick')) score+=r.category==='Drink'?18:0;
        if(g.tags.includes('dessert')) score+=r.category==='Dessert'?22:0;
        if(g.tags.includes('value')) score+=r.price<75?12:0;
        if(g.tags.includes('quality')) score+=r.quality*.18;
        if(r.id==='lemonade'&&s.weather==='Humid')score+=16;
        const item=s.menu[r.id]; score+=number(item?.mastery)*1.5;
        score-=Math.max(0,r.price-g.budget)*.6;
        return score;
      };
      choices.sort((a,b)=>pref(b)-pref(a)); const recipe=choices[0]||D.recipes[0]; const count=g.size;
      const order={id:`o${s.nextId++}`,guestId:g.id,recipeId:recipe.id,count,remaining:Math.max(2,Math.round(recipe.time/(1+this.effect('cookSpeed')+this.effect('stationSpeed')+this.effect('researchCook')))),total:recipe.time,status:'cooking',createdAt:this.timeLabel,unitPrice:number(s.menu[recipe.id]?.price,recipe.price),cost:recipe.cost*count*(1-this.effect('foodCost'))};
      s.orders.push(order);g.phase='ordered';g.phaseTime=0;g.orderId=order.id;g.order=recipe.id;
      const e=this.employeeFor('cook'); if(e)e.action='at the stove';
    }
    activeOrders(){return this.state.orders.filter(o=>o.status==='cooking');}
    updateOrders() {
      const orders=this.activeOrders(); const cook=this.employeeFor('cook');
      const priorityFactor=cook?.75+number(cook.priority)*.083:1;const speed=(cook?1+this.staffSkill('cook')*.025+this.effect('cookSpeed'):0.22)*priorityFactor*(1-this.effect('fatiguePenalty')*this.averageFatigue()/120)*(this.state.surgeMinutes>0?1.5:1);
      const active=orders.slice(0,cook?2+Math.floor(this.effect('stationCount')):1);
      for(const o of active){o.remaining-=Math.max(.35,speed);if(o.remaining<=0){this.completeOrder(o);}}
      const maxOrders=this.state.upgrades.includes('second_stove')?4:2;
      for(const o of orders.slice(maxOrders))o.remaining+=.35;
    }
    completeOrder(o) {
      const s=this.state; const g=s.guests.find(x=>x.id===o.guestId); const recipe=D.recipes.find(r=>r.id===o.recipeId); if(!g||!recipe)return;
      const enough=this.consumeIngredients(recipe,o.count);
      if(!enough){
        if(s.autoOrder){this.orderSupplies('small',true);this.consumeIngredients(recipe,o.count);}
        else {g.satisfaction=clamp(g.satisfaction-20,20,100);g.phase='paying';g.phaseTime=2;this.mark('📦',`The pantry ran short of ${recipe.name}; Tracy offers an apology.`);o.status='missed';return;}
      }
      const quality=recipe.quality+number(s.menu[recipe.id]?.mastery)*3+this.staffSkill('cook')*1.4+this.ambienceBonus()-(this.averageFatigue()*.09);
      g.satisfaction=clamp(g.satisfaction+(quality-70)*.26-(o.unitPrice/recipe.price-1)*15,30,100);
      g.phase='served';g.phaseTime=0;o.status='served';
      this.addXP('david',2+recipe.difficulty); const chef=this.employeeFor('cook'); if(chef&&chef.id!=='david')this.addXP(chef.id,1+recipe.difficulty);
      s.menu[recipe.id].mastery=number(s.menu[recipe.id].mastery)+.04;
      if(!s.stats.dishes.includes(recipe.id))s.stats.dishes.push(recipe.id);
      this.mark(recipe.icon,`${recipe.name} is on the table for ${g.name}.`);
    }
    consumeIngredients(recipe,count){
      for(const [id,qty] of Object.entries(recipe.ingredients)){if(number(this.state.inventory[id])<qty*count)return false;}
      for(const [id,qty] of Object.entries(recipe.ingredients))this.state.inventory[id]-=qty*count;
      return true;
    }
    updateInventory(){const s=this.state;if(s.autoOrder&&s.autoOrderAt>0&&Object.values(s.inventory).some(n=>number(n)<s.autoOrderAt))this.orderSupplies('small',true);}
    payGuest(g) {
      const s=this.state; const order=s.orders.find(o=>o.id===g.orderId); const recipe=D.recipes.find(r=>r.id===g.order);
      if(!order||!recipe)return;
      if(order.status==='served'){
        const subtotal=order.unitPrice*order.count; const tip=Math.round(subtotal*Math.max(0,g.satisfaction-66)*.0014); const total=subtotal+tip;
        const foodCost=Math.round(order.cost); s.money+=total; s.stats.revenue+=total; s.stats.revenueToday+=total; s.stats.dailyFoodCost+=foodCost; s.daily.revenueToday+=total; s.stats.served+=order.count; s.stats.servedToday+=order.count; s.daily.servedToday+=order.count; s.stats.servedSeats+=order.count;s.weekly.served+=order.count;s.weekly.revenue+=total;if(recipe.id==='sarmale')s.weekly.sarmale+=order.count;
        s.stats.dishServings ||= {}; s.stats.dishServings[recipe.id]=number(s.stats.dishServings[recipe.id])+order.count;
        s.weekly.served+=order.count;s.weekly.revenue+=total;if(recipe.id==='sarmale')s.weekly.sarmale+=order.count;
        const awarenessGain=(g.satisfaction>85?.42:.12)+(g.kind==='tourist'?.12:0);s.stats.awareness=clamp(s.stats.awareness+awarenessGain,0,10000); s.awareness=s.stats.awareness; s.stats.awarenessToday+=.42;s.weekly.awareness+=awarenessGain;
        s.stats.satisfaction=clamp(s.stats.satisfaction*.94+g.satisfaction*.06,15,99);
        if(g.kind==='regular'||Math.random()<.16){s.stats.regulars++;s.stats.loyalty++;s.weekly.regulars++;}
        s.daily.satisfaction=s.stats.satisfaction; if(recipe.id==='sarmale')s.daily.sarmaleToday+=order.count;
        s.stats.rating10=clamp(Math.round(s.stats.satisfaction*.55+Math.min(s.reputation,600)*.018),10,50);
        s.reputation=clamp(s.reputation+(g.satisfaction>88?.7:g.satisfaction>76?.35:.08),0,1e9);
        s.menu[recipe.id].quality=clamp(number(s.menu[recipe.id].quality,1)+(g.satisfaction-75)*.0004,.6,1.8);
        this.addXP('tracy',1.5); const server=this.employeeFor('service'); if(server&&server.id!=='tracy')this.addXP(server.id,.9);
        for(const [id,qty]of Object.entries(recipe.ingredients))s.inventory[id]=Math.max(0,number(s.inventory[id]));
        if(s.stats.servedToday===1)this.mark('🎉','The very first guest has paid. This is really happening.');
      }
      s.orders=s.orders.filter(x=>x.id!==order.id);
    }
    updateTables(){for(const t of this.state.tables)if(t.dirty){t.cleanTimer=number(t.cleanTimer)-1;if(t.cleanTimer<=0){t.dirty=false;const c=this.employeeFor('service');this.addXP(c?.id||'tracy',.4);}}}
    closeDay(){
      const s=this.state, st=s.stats;
      const wages=s.employees.reduce((a,e)=>a+number(e.salary),0); const rent=D.locations.filter(l=>s.locationsOwned.includes(l.id)).reduce((a,l)=>a+l.rent,0); const utilities=180+Math.round(s.seats*5); const marketing=Math.min(s.money,s.marketing.budget||0);const deliveryGross=s.upgrades.includes('delivery')?Math.round(320+Math.min(s.reputation,3000)*.24):0;const deliveryFood=Math.round(deliveryGross*.34);if(deliveryGross){s.money+=deliveryGross;st.revenue+=deliveryGross;st.revenueToday+=deliveryGross;st.dailyFoodCost+=deliveryFood;}const tax=Math.round(s.stats.revenueToday*.045); const food=s.stats.dailyFoodCost;
      let gross=s.stats.revenueToday; let franchiseFood=0; const branchReports=[];
      for(const locationId of s.locationsOwned.filter(id=>id!=='yuenlong')){
        const location=D.locations.find(l=>l.id===locationId); if(!location)continue;
        const branchGross=Math.round(950*location.traffic*(1+Math.min(s.reputation,3000)/2200));
        const branchFood=Math.round(branchGross*.31); const branchTeam=430; franchiseFood+=branchFood; gross+=branchGross; s.money+=branchGross;
        s.stats.revenue+=branchGross;s.weekly.revenue+=branchGross; branchReports.push({location:location.name,revenue:branchGross,food:branchFood,team:branchTeam});
        const branch=s.franchise.find(x=>x.id===locationId);if(branch){branch.customers+=Math.round(branchGross/115);branch.net+=branchGross-branchFood-branchTeam-location.rent;}
      }
      const allFood=food+franchiseFood;const branchPayroll=branchReports.reduce((a,b)=>a+b.team,0);const expenses=wages+branchPayroll+rent+utilities+marketing+tax+allFood;const profit=gross-expenses;
      s.money-=wages+rent+utilities+marketing+tax+franchiseFood+deliveryFood; // Flagship stock orders are paid on delivery; branch and delivery food is charged at close.
      s.stats.dailySalaries=wages;s.stats.dailyRent=rent;s.stats.dailyUtilities=utilities;s.stats.dailyMarketing=marketing;s.stats.dailyTax=tax;
      if(profit>0){st.profitDays++;s.researchPoints+=Math.max(1,Math.floor(st.servedToday/8)+1);}
      const dayRecord={day:s.day,revenue:gross,food:allFood,salaries:wages+branchPayroll,rent,utilities,marketing,tax,expenses,profit,cash:s.money,guests:st.servedToday,satisfaction:Math.round(st.satisfaction),branches:branchReports};
      s.financeHistory.push(dayRecord); s.financeHistory=s.financeHistory.slice(-90); st.history=s.financeHistory.slice(-30);
      this.mark(profit>=0?'📊':'🧮',`${this.dayName()} closes ${profit>=0?'up':'down'} HK$${Math.abs(profit).toLocaleString()} · ${st.servedToday} guests served.`);
      if(st.servedToday>=12){s.reputation+=1;s.awareness+=1;}
      if(s.money<0){s.money=0;s.reputation=Math.max(0,s.reputation-2);this.mark('⚠️','Cash is tight. Adjust menu prices or marketing before the next service.');}
      for(const e of s.employees){e.fatigue=clamp(e.fatigue-25,0,100);e.energy=clamp(e.energy+26,0,100);e.happiness=clamp(e.happiness+(profit>0?2:-4),15,100);e.xpToday=0;}
      s.ambience=clamp(s.ambience+(s.upgrades.includes('wood_booths')?.1:0),20,100);
      this.checkAchievements();
      if(s.day%7===0)this.settleWeekly();
      if(s.day%2===1&&!s.event)this.maybeEvent(.22);
    }
    resetMissions(){
      this.state.missions=D.missions.slice().sort(()=>Math.random()-.5).slice(0,3).map(m=>({...m,progress:0,done:false})); this.state.claimedMissions=[];
      this.state.daily={...this.state.daily,servedToday:0,revenueToday:0,sarmaleToday:0,awarenessToday:0,dishes:0,guestIds:[],satisfaction:this.state.stats.satisfaction};
    }
    updateMissionProgress(){
      const s=this.state;
      for(const m of s.missions){
        m.progress=({servedToday:s.stats.servedToday,revenueToday:s.stats.revenueToday,sarmaleToday:s.daily.sarmaleToday,satisfaction:s.stats.satisfaction,awarenessToday:s.stats.awarenessToday})[m.metric]||0;
        if(m.progress>=m.target)m.done=true;
      }
    }
    claimMission(id){const m=this.state.missions.find(x=>x.id===id);if(!m||!m.done||this.state.claimedMissions.includes(id))return false;this.state.money+=m.reward;this.state.claimedMissions.push(id);this.mark('🎁',`Mission complete: ${m.name} · HK$${m.reward.toLocaleString()}.`);this.checkAchievements();return true;}
    resetWeekly(){const s=this.state,week=Math.floor((s.day-1)/7)+1,all=D.weeklyChallenges,offset=(week-1)%all.length,chosen=[all[offset],all[(offset+2)%all.length]];s.weekly={week,served:0,revenue:0,regulars:0,sarmale:0,awareness:0,challenges:chosen.map(c=>({...c,progress:0,done:false})),claimed:[]};}
    updateWeeklyProgress(){const w=this.state.weekly;if(!w)return;for(const c of w.challenges){const value=number(w[c.metric]);c.progress=Math.min(c.target,value);c.done=c.progress>=c.target;}}
    claimWeekly(id){const w=this.state.weekly,c=w?.challenges.find(x=>x.id===id);if(!c||!c.done||w.claimed.includes(id))return false;this.state.money+=c.reward;w.claimed.push(id);this.mark('🎁',`Weekly challenge complete: ${c.name} · HK$${Math.round(c.reward).toLocaleString()}.`);return true;}
    settleWeekly(){const w=this.state.weekly;if(!w)return;for(const c of w.challenges){if(c.done&&!w.claimed.includes(c.id)){this.state.money+=c.reward;w.claimed.push(c.id);this.mark('🏅',`Week ${w.week} keepsake: ${c.name} · HK$${Math.round(c.reward).toLocaleString()}.`);}}}
    updateEventClock(){if(this.state.event)return;this.state.eventClock-=1;if(this.state.eventClock<=0){this.maybeEvent(.16+Math.min(.2,this.effect('events')));this.state.eventClock=260+Math.floor(Math.random()*220);}}
    maybeEvent(chance=.24){if(Math.random()<chance&&!this.state.event){const raw=D.events[Math.floor(Math.random()*D.events.length)];this.state.event={...raw};this.mark(raw.icon,`Neighbourhood news: ${raw.title}.`);}}
    resolveEvent(index){const s=this.state,e=s.event;if(!e)return;const choice=e.choices[index];if(!choice)return;if(this.money<choice.cost){return {ok:false,error:'There is not enough cash for this choice.'};}s.money-=choice.cost;for(const [key,value]of Object.entries(choice.effect||{})){
      if(key==='reputation')s.reputation+=value;else if(key==='awareness'){s.awareness+=value;s.stats.awareness+=value;s.stats.awarenessToday+=value;s.weekly.awareness+=value;}else if(key==='satisfaction')s.stats.satisfaction=clamp(s.stats.satisfaction+value,15,99);else if(key==='money')s.money+=value;else if(key==='inventory')Object.keys(s.inventory).forEach(id=>s.inventory[id]+=Math.ceil(value/Object.keys(s.inventory).length));else if(key==='loyalty'){s.stats.regulars+=value;s.stats.loyalty+=value;s.weekly.regulars+=value;}else if(key==='foodCost')s.marketing.supplierDiscount=number(s.marketing.supplierDiscount)+value;else if(key==='cleanliness')s.cleanliness=clamp(s.cleanliness+value,0,100);else if(key==='spoilage')s.marketing.spoilageFixed=true;
    }s.stats.events++;this.mark('✅',choice.result);s.event=null;this.checkAchievements();return {ok:true};}
    employeeFor(role){return this.state.employees.find(e=>e.role===role&&e.fatigue<98)||null;}
    staffSkill(kind){const roleMap={cook:'cooking',service:'hospitality'};return this.state.employees.filter(e=>e.role===kind).reduce((a,e)=>a+number(e.skills?.[roleMap[kind]||'management'])+e.level*.25,0);}
    addXP(id,amount){const e=this.state.employees.find(x=>x.id===id);if(!e)return;const old=e.level;e.experience=number(e.experience)+amount;e.xpToday=number(e.xpToday)+amount;e.level=1+Math.floor(e.experience/120);if(e.level>old){e.happiness=clamp(e.happiness+4,0,100);this.mark('⬆️',`${e.name} reached level ${e.level}.`);}}
    averageFatigue(){const a=this.state.employees.map(e=>number(e.fatigue));return a.length?a.reduce((x,y)=>x+y,0)/a.length:50;}
    setRole(id,role){const allowed=['cook','service','manage','marketing','rest'];if(!allowed.includes(role))return false;const e=this.state.employees.find(x=>x.id===id);if(!e)return false;e.role=role;e.priority=role==='rest'?1:3;this.mark('🧑‍🍳',`${e.name} is now assigned to ${({cook:'the kitchen',service:'guest service',manage:'management',marketing:'marketing',rest:'rest'})[role]}.`);this.addXP(id,1);return true;}
    setAppearance(id,key,value){const choices={hair:['dark','chestnut','copper','silver'],style:['short','wavy','curly','bob','long','braids'],uniform:['forest','terracotta','cream','midnight','embroidered','festival'],accessory:['none','scarf','headband','glasses'],face:['warm','calm','bright']};const e=this.state.employees.find(x=>x.id===id);if(!e||!choices[key]?.includes(value))return false;if(key==='uniform'&&value==='embroidered'&&this.state.reputation<120)return false;if(key==='uniform'&&value==='festival'&&!this.state.researchDone.includes('festival_menu'))return false;if(key==='style'&&value==='braids'&&!this.state.researchDone.includes('cross_cultural'))return false;e.appearance||={};e.appearance[key]=value;this.mark('🎨',`${e.name}’s work look has been refreshed.`);return true;}
    setMenuPreset(preset){const allowed=['house','summer','winter','tasting'];if(!allowed.includes(preset))return {ok:false,error:'That menu is not available.'};if(preset==='tasting'&&!this.effect('premium'))return {ok:false,error:'Research Chef’s table service to unlock the tasting menu.'};const enabled={house:['mici','vinete','lemonade','sarmale','papanași','coffee','ceai','mamaliga','telemea','soft_drinks'],summer:['mici','vinete','lemonade','sarmale','papanași','coffee','ceai','placinta','compot','boeuf'],winter:['sarmale','vinete','coffee','ceai','ciorba_burta','fasole','varza','tochitura','cozonac','compot'],tasting:['vinete','zacusca','ciorba_perisoare','sarmale','tochitura','papanași','amandina','compot','coffee']}[preset];for(const r of D.recipes)if(this.state.menu[r.id]?.enabled)this.state.menu[r.id].enabled=enabled.includes(r.id);this.state.menuPreset=preset;this.mark('🍽️',`${preset[0].toUpperCase()+preset.slice(1)} menu is ready for service.`);return {ok:true};}
    boostKitchen(){const cost=320;if(this.money<cost)return {ok:false,error:'A kitchen boost needs HK$320 for extra prep and hands.'};this.state.money-=cost;this.state.surgeMinutes=60;this.mark('🔥','A prep brigade jumps in for the next hour.');return {ok:true};}
    setPriority(id,value){const e=this.state.employees.find(x=>x.id===id);if(!e)return;e.priority=clamp(number(value),1,5);this.mark('🎚️',`${e.name}’s work priority is now ${e.priority}.`);}
    orderSupplies(size='small',automatic=false){
      const s=this.state;const quantity=automatic?Math.max(6,number(s.autoOrderAt)+4):size==='bulk'?24:size==='medium'?12:6;const multiplier=size==='bulk'?.94:1;let total=0;
      const ids=Object.keys(D.ingredients).filter(id=>!automatic||number(s.inventory[id])<s.autoOrderAt);
      if(!ids.length)return {ok:true,total:0,quantity:0};
      for(const id of ids){const item=D.ingredients[id];const line=Math.round(quantity*item.cost*multiplier*(1-this.effect('foodCost')-number(s.marketing.supplierDiscount)));total+=line;}
      if(!automatic&&this.money<total)return {ok:false,error:`A ${size} restock costs HK$${total.toLocaleString()}.`};
      if(automatic&&this.money<total*.5){s.autoOrder=false;this.mark('📦','Automatic restock paused; the cash reserve needs a little room.');return {ok:false,error:'Reserve kept safe'};}
      s.money-=total;for(const id of ids)s.inventory[id]=number(s.inventory[id])+quantity;
      if(!automatic)this.mark('📦',`${size[0].toUpperCase()+size.slice(1)} pantry restock delivered · HK$${total.toLocaleString()}.`);
      else if(!s.lastRestockNotice||s.day!==s.lastRestockNotice){s.lastRestockNotice=s.day;this.mark('📦',`The pantry received a small automatic restock · HK$${total.toLocaleString()}.`);}
      return {ok:true,total,quantity};
    }
    toggleAutoOrder(){this.state.autoOrder=!this.state.autoOrder;this.mark(this.state.autoOrder?'🛒':'📦',`Automatic pantry restock ${this.state.autoOrder?'on':'off'}.`);}
    setAutoOrderAt(value){this.state.autoOrderAt=clamp(number(value),0,20);this.mark('🎚️',`Restock threshold set to ${this.state.autoOrderAt} portions.`);}
    unlockRecipes(){const s=this.state;for(const r of D.recipes){if(!s.menu[r.id]?.enabled&&s.stats.served>=r.unlock*8){s.menu[r.id].enabled=true;this.mark(r.icon,`${r.name} joins the menu. Tracy knows a guest who will love it.`);}}}
    setDishEnabled(id,enabled){const r=D.recipes.find(x=>x.id===id);if(!r||!this.state.menu[id]?.enabled)return false;this.state.menu[id].enabled=!!enabled;this.mark(r.icon,`${r.name} ${enabled?'added to':'paused on'} today’s menu.`);return true;}
    setDishPrice(id,value){const r=D.recipes.find(x=>x.id===id);if(!r||!this.state.menu[id]?.enabled)return;const n=clamp(number(value),Math.max(5,Math.round(r.cost*1.18)),Math.max(r.price*3,r.cost*2));this.state.menu[id].price=Math.round(n);this.mark(r.icon,`${r.name} now costs HK$${Math.round(n)}.`);}
    buyUpgrade(id){const u=D.upgrades.find(x=>x.id===id);if(!u||this.state.upgrades.includes(id))return {ok:false,error:'This improvement is already in place.'};const price=Math.round(u.cost*(1+this.state.upgrades.length*.18));if(this.money<price)return {ok:false,error:`This improvement needs HK$${price.toLocaleString()}.`};this.state.money-=price;this.state.upgrades.push(id);const ef=u.effect||{};if(ef.seats){this.state.seats+=ef.seats;const count=Math.ceil(this.state.seats/4);while(this.state.tables.length<count)this.state.tables.push({id:this.state.tables.length,capacity:4,guestId:null,dirty:false});}if(ef.ambience)this.state.ambience=clamp(this.state.ambience+ef.ambience,0,100);this.mark(u.icon,`${u.name} is ready. The room is growing into its own.`);this.checkAchievements();return {ok:true};}
    completeResearch(id){const r=D.research.find(x=>x.id===id);if(!r||this.state.researchDone.includes(id))return {ok:false,error:'That research topic is already complete.'};if(this.state.researchPoints<r.cost)return {ok:false,error:`You need ${r.cost} research points.`};this.state.researchPoints-=r.cost;this.state.researchDone.push(id);this.mark(r.icon,`Research complete: ${r.name}. ${r.desc}`);this.addXP('david',8);this.addXP('tracy',5);this.checkAchievements();return {ok:true};}
    effect(key){const researched=this.state.researchDone.reduce((a,id)=>{const r=D.research.find(x=>x.id===id);return a+number(r?.effect?.[key]);},0);return researched+number(this.effects[key]);}
    get effects(){const ups=this.state.upgrades.reduce((out,id)=>{const e=D.upgrades.find(x=>x.id===id)?.effect||{};for(const [k,v]of Object.entries(e))out[k]=typeof v==='number'?number(out[k])+v:v;return out;},{});return ups;}
    ambienceBonus(){return Math.round((this.state.ambience-50)*.18);}
    trafficMarketingBonus(){return this.state.marketing.channel==='community'?.1:this.state.marketing.channel==='digital'?.14:.06;}
    applyMarketing(){const s=this.state;if(s.marketing.budget>0){const channelRate=({community:1.12,digital:1.3,press:.92,festival:1.18})[s.marketing.channel]||1;const marketer=this.employeeFor('marketing'),priorityFactor=marketer?1+(number(marketer.priority)-3)*.035+number(marketer.skills?.marketing)*.01:1;const increase=s.marketing.budget/2800*(1+this.effect('marketing'))*channelRate*priorityFactor;s.awareness=clamp(s.awareness+increase,0,10000);s.stats.awareness=s.awareness;s.stats.awarenessToday+=increase;s.weekly.awareness+=increase;if(s.marketing.channel==='community'&&s.minute%45===0)this.addXP(marketer?.id||'tracy',.25);if(s.marketing.channel==='press'&&s.minute%30===0)s.reputation+=.03;}}
    setMarketing(channel,budget){const channels=['community','digital','press','festival','pause'];if(!channels.includes(channel))return;this.state.marketing.channel=channel;this.state.marketing.budget=channel==='pause'?0:clamp(number(budget),0,2500);this.mark('📣',channel==='pause'?'Neighbourhood marketing is paused.':`${channel[0].toUpperCase()+channel.slice(1)} outreach set to HK$${this.state.marketing.budget} per day.`);}
    changePrice(id,direction){const item=this.state.menu[id];if(!item)return;this.setDishPrice(id,number(item.price)+direction);}
    hire(role='service'){
      const costs={service:3500,cook:4400,marketing:3100,manage:3900};const salaries={service:210,cook:255,marketing:230,manage:260};const cost=costs[role]||3500;
      if(this.money<cost)return {ok:false,error:`Hiring and onboarding needs HK$${cost.toLocaleString()}.`};
      const names={service:['Jo','May','Elena','Nico'],cook:['Mihai','Lin','Adi','Sorin'],marketing:['Iris','Ruxandra','Kai','Diana'],manage:['Mara','Wei','Andrei','Anca']};const n=this.state.employees.filter(e=>e.id.startsWith('hire')).length+1;const list=names[role]||names.service;const name=list[(n-1)%list.length];const id=`hire${this.state.nextId++}`;const skills=role==='cook'?{cooking:2,management:0,negotiation:0,efficiency:1,marketing:0,service:0}:{hospitality:2,speed:2,organisation:1,communication:1,management:0,satisfaction:1};
      this.state.money-=cost;this.state.employees.push(makeEmployee(id,name,role==='cook'?'🧑🏻‍🍳':role==='marketing'?'📣':'🧑🏻‍💼',role,skills,salaries[role]||220,({service:'Floor team · guest service and table care',cook:'Kitchen team · prep and recipes',marketing:'Community team · stories and events',manage:'Shift lead · schedules and stock'})[role]));this.state.stats.hires++;this.mark('🤝',`${name} joins the team as ${role}.`);this.checkAchievements();return {ok:true};
    }
    setSpeed(speed){this.state.speed=clamp(number(speed,1),0,3);this.emit(true);}
    setSeats(v){this.state.seats=clamp(number(v),4,160);}
    purchaseCampaign(id){const opts={posters:{name:'Yuen Long street posters',cost:550,rep:3,awareness:14},social:{name:'A week of food stories',cost:750,rep:4,awareness:22},tasting:{name:'Neighbourhood tasting table',cost:1150,rep:8,awareness:18},festival:{name:'Community festival stall',cost:2200,rep:16,awareness:30}};const c=opts[id];if(!c)return {ok:false};if(this.money<c.cost)return {ok:false,error:`This campaign costs HK$${c.cost.toLocaleString()}.`};this.state.money-=c.cost;this.state.reputation+=c.rep;this.state.awareness+=c.awareness;this.state.stats.awareness=this.state.awareness;this.state.stats.awarenessToday+=c.awareness;this.state.weekly.awareness+=c.awareness;this.state.campaigns.unshift({name:c.name,day:this.state.day,cost:c.cost});this.state.campaigns=this.state.campaigns.slice(0,10);this.mark('📣',`${c.name} is out in the neighbourhood.`);this.checkAchievements();return {ok:true};}
    launchCatering(){const price=900+Math.round(this.state.reputation*2);const servings=8;const cost=380;if(this.money<cost)return {ok:false,error:'There is not enough cash to prepare this order.'};this.state.money+=price-cost;this.state.stats.revenue+=price;this.state.stats.dailyFoodCost+=cost;this.state.stats.catering++;this.state.stats.revenueToday+=price;this.state.stats.served+=servings;this.state.stats.servedToday+=servings;this.state.daily.revenueToday+=price;this.state.daily.servedToday+=servings;this.state.weekly.served+=servings;this.state.weekly.revenue+=price;this.state.weekly.awareness+=4;this.state.awareness+=4;this.state.stats.awareness=this.state.awareness;this.state.stats.awarenessToday+=4;this.state.reputation+=1.2;this.addXP('david',5);this.addXP('tracy',5);this.mark('🥡',`Catering delivered to the community centre · HK$${price.toLocaleString()} before food costs.`);this.checkAchievements();return {ok:true,price};}
    openLocation(id){const loc=D.locations.find(x=>x.id===id);if(!loc||this.state.locationsOwned.includes(id))return {ok:false,error:'This location is already open.'};if(this.money<loc.unlock)return {ok:false,error:`Save HK$${loc.unlock.toLocaleString()} to open ${loc.name}.`};const setup=Math.round(loc.unlock*.72);if(this.money<setup)return {ok:false,error:`The fit-out needs HK$${setup.toLocaleString()}.`};this.state.money-=setup;this.state.locationsOwned.push(id);this.state.stats.locations++;this.state.franchise.push({id,day:this.state.day,net:0,customers:0,level:1});this.state.reputation+=20;this.mark('🗺️',`${loc.name} is open. Your story has a new address.`);this.checkAchievements();return {ok:true};}
    checkAchievements(){const s=this.state,st=s.stats;const metrics={served:st.served,regulars:st.regulars,revenue:st.revenue,profitDays:st.profitDays,dishes:st.dishes.length,rating10:st.rating10,research:s.researchDone.length,hires:st.hires,team:s.employees.length,upgrades:s.upgrades.length,reputation:s.reputation,sarmale:st.dishServings?.sarmale||0,catering:st.catering,locations:s.locationsOwned.length,davidLevel:s.employees.find(e=>e.id==='david')?.level||1,tracyLevel:s.employees.find(e=>e.id==='tracy')?.level||1,inventory:Object.values(s.inventory).reduce((a,v)=>a+number(v),0),satisfaction:st.satisfaction,days:s.day-1,events:st.events,awareness:s.awareness,cash:s.money,papanași:st.dishServings?.papanași||0,coffee:st.dishServings?.coffee||0};
      for(const [dish,count]of Object.entries(st.dishServings||{}))metrics[dish]=number(count);
      for(const a of D.achievements){if(!s.achievements[a.id]&&number(metrics[a.metric])>=a.target){s.achievements[a.id]={earnedAt:Date.now(),day:s.day};const reward=Math.round(100+a.target*.08);s.money+=reward;this.mark(a.icon,`Achievement: ${a.name} · HK$${reward.toLocaleString()} keepsake reward.`);}}
    }
    isRecipeUnlocked(id){return !!this.state.menu[id]?.enabled;}
    dayName(){return ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][(this.state.day-1)%7];}
    resetSlot(slot){this.newGame(slot);}
    setSetting(key,value){if(!(key in this.state.settings))return;this.state.settings[key]=value;this.mark('⚙️','Settings saved automatically.');}
    toggleAutoOrder(){this.state.autoOrder=!this.state.autoOrder;this.mark(this.state.autoOrder?'🛒':'📦',`Automatic pantry restock ${this.state.autoOrder?'on':'off'}.`);}
  }
  GameEngine.defaultState=defaultState;GameEngine.SAVE_VERSION=SAVE_VERSION;
  window.GameEngine=GameEngine;
})();
