// Bonivi is a local, fictional exercise. No storage, device access or network requests.
(() => {
  'use strict';
  const phone = document.querySelector('#sample');
  const app = phone.querySelector('#practice');
  const rooms = ['Kitchen', 'Garage', 'Bathroom', 'Bedrooms'];
  const people = ['June', 'Ben', 'Other people'];
  const circles = ['Close friends', 'My wider circle', 'Anyone'];
  const methods = {sell:'Sell', lend:'Lend', rent:'Rent', trade:'Trade', give:'Give away'};
  const verbs = {sell:'buy', lend:'borrow', rent:'rent', trade:'trade for', give:'have'};
  const results = {sell:'Sold', lend:'Returned', rent:'Returned', trade:'Traded', give:'Given away'};
  const photos = [
    {art:'lamp', name:'Daisy lamp', description:'Green ceramic lamp. Works well.', price:25},
    {art:'stool', name:'Garden stool', description:'A sturdy little seat for the garden.', price:15}
  ];
  const seed = [
    ['Bicycle', 1, 'A green bike with a basket.', 'sell', 60],
    ['Drill', 1, 'Cordless drill with a battery.', 'lend'],
    ['Stand mixer', 0, 'A red mixer for baking.', 'lend'],
    ['Copper kettle', 0, 'A kettle with a curved handle.', 'sell', 12],
    ['Daisy bowl', 0, 'Blue bowl with a white flower.'],
    ['Oval mirror', 2, 'Small mirror with a gold frame.', 'sell', 18],
    ['Laundry basket', 2, 'A woven basket.'],
    ['Patchwork quilt', 3, 'A warm quilt in many colors.'],
    ['Alarm clock', 3, 'A little brass clock.', 'sell', 8]
  ];
  const offers = (price = 25) => ({
    sell:{who:2, price}, lend:{who:0, days:14}, rent:{who:1, price:3, days:7},
    trade:{who:1, want:'a plant'}, give:{who:2}
  });
  const copy = value => JSON.parse(JSON.stringify(value));
  const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const dollars = n => '$' + Number(n).toLocaleString('en-US', {minimumFractionDigits:n%1 ? 2 : 0, maximumFractionDigits:2});
  const days = n => n + (n === 1 ? ' day' : ' days');
  let items, latest, actions;
  function reset() {
    items = seed.map(([name, room, description, key, price], art) => ({
      art, name, description, room, terms:offers(price), active:key ? [key] : [], declined:[]
    }));
    latest = null;
  }
  function describe(key, term) {
    switch (key) {
      case 'sell': return 'Buy for ' + dollars(term.price);
      case 'lend': return 'Borrow free for ' + days(term.days);
      case 'rent': return 'Rent for ' + dollars(term.price) + ' a day for ' + days(term.days);
      case 'trade': return 'Trade for ' + escape(term.want);
      case 'give': return 'Take it for free';
    }
  }
  function status(item) {
    if (item.closed) return item.closed;
    if (item.deal) return (item.deal.out ? 'With ' : 'Reserved for ') + item.deal.name;
    if (!item.active.length) return 'Private';
    return item.active.map(key => {
      const term = item.terms[key];
      if (key === 'sell') return 'For sale · ' + dollars(term.price);
      if (key === 'lend') return 'Lend · ' + days(term.days);
      if (key === 'rent') return 'Rent · ' + dollars(term.price) + '/day';
      return methods[key];
    }).join(' / ');
  }
  // Screen-local handlers keep names and other editable text out of executable markup.
  function button(label, action, kind = 'row') {
    const id = actions.push(action) - 1;
    return '<button type="button" class="b-' + kind + '" data-act="' + id + '">' + label + '</button>';
  }
  const primary = (label, action) => button(label, action, 'primary');
  const link = (label, action) => button(label, action, 'link');
  const hint = text => '<p class="b-hint">' + text + '</p>';
  const note = text => '<p class="b-note">' + text + '</p>';
  const grid = html => '<div class="b-grid">' + html + '</div>';
  const icon = id => '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>';
  const check = '<span aria-hidden="true">✓</span> ';
  function picture(art, shape = '', alt = '') {
    const story = typeof art === 'string' && art !== 'stool';
    const idx = art === 'lamp' ? 3 : Number(art);
    const pos = story ? [0.7,50,99.3] : [0,50,100];
    const style = art === 'stool' ? '' : 'style="--x:' + pos[idx%3] + '%;--y:' + pos[Math.floor(idx/3)] + '%"';
    const access = alt ? 'role="img" aria-label="' + escape(alt) + '"' : 'aria-hidden="true"';
    return '<span ' + access + ' class="b-pic ' + (story ? 'b-scene' : art === 'stool' ? 'b-stool' : 'b-object') +
      ' ' + shape + '" ' + style + '></span>';
  }
  function summary(item, caption = status(item)) {
    return picture(item.art, 'b-thumb') + '<span><strong>' + escape(item.name) + '</strong><small>' +
      escape(caption) + '</small></span>';
  }
  const card = (item, caption) => '<div class="b-card">' + summary(item, caption) + '</div>';
  function focusScreen(force) {
    app.querySelector('h3').focus({preventScroll:true});
    const r = phone.getBoundingClientRect();
    if (force || r.top < 0 || r.top > 120 || r.bottom > innerHeight) {
      phone.scrollIntoView({block:r.height < innerHeight - 48 ? 'center' : 'start',behavior:'instant'});
    }
  }
  function screen(title, content, back, enter, quiet = false) {
    const nav = back ? link('← Back', back) + link('Home', home) : link('Watch our story', () => document.querySelector('#watch').click());
    const bottom = '<div class="b-nav">' + nav + link('Start over', restart) + '</div>';
    app.innerHTML = '<h3 tabindex="-1">' + escape(title) + '</h3>' +
      '<div class="b-body">' + content + '</div>' + bottom;
    app.toggleAttribute('data-home', !back);
    const handlers = actions;
    actions = [];
    app.onclick = event => {
      const target = event.target.closest('[data-act]');
      if (target) handlers[Number(target.dataset.act)]();
    };
    app.onkeydown = event => {
      if (enter && event.key === 'Enter' && event.target.matches('input[type=text],input[type=number]') && !event.isComposing) {
        event.preventDefault();
        enter();
      }
    };
    if (!quiet) focusScreen(false);
  }
  function restart() {
    confirmChoice('Start over?', 'This clears your practice choices and puts Rose’s rooms back as they were.',
      'Yes, start over', 'Keep going', () => { reset(); home(); });
  }
  // Native dialog returns focus to the choice that opened it, including on Escape.
  function confirmChoice(title, prompt, yes, no, accept) {
    const dialog = document.createElement('dialog');
    dialog.className = 'b-confirm';
    dialog.setAttribute('aria-labelledby', 'b-question');
    dialog.setAttribute('aria-describedby', 'b-detail');
    dialog.innerHTML = '<h3 id="b-question">' + escape(title) + '</h3><p id="b-detail">' + escape(prompt) +
      '</p><button class="b-primary">' + escape(yes) + '</button><button class="b-row" autofocus>' + escape(no) + '</button>';
    document.body.append(dialog);
    const [ok, cancel] = dialog.querySelectorAll('button');
    ok.onclick = () => dialog.close('yes');
    cancel.onclick = () => dialog.close();
    dialog.onclose = () => {
      dialog.remove();
      if (dialog.returnValue === 'yes') accept();
    };
    dialog.showModal();
  }
  function home(quiet = false) {
    const intro = latest ? button(summary(latest),() => details(latest),'row b-item') :
      '<p>There’s a lamp on the garage shelf. Let’s add it to your list.</p>';
    screen('Hello, Rose!', picture(latest ? '0' : '1','b-hero',latest ? 'At Rose’s cottage.' :
      'Rose and Ben find a daisy lamp on a garage shelf.') + intro +
      primary('＋ Add something', () => camera(0)) +
      button('My belongings', inventory) + button('My people', peopleView) +
      hint(icon('lock') + ' Only you can see your list. Reloading clears this practice run.'),
      null, null, quiet);
  }
  const rings = '<div class="b-rings"><strong>My wider circle</strong><span>Ben · Neighbor</span>' +
    '<div><strong>Close friends</strong><span>June · Friend</span></div></div>';
  function peopleView() {
    screen('My circle of trust', rings + '<p>June is a close friend. Ben is in your wider circle, which includes June too.</p>' +
      note('Try lending to close friends and selling to anyone. Ben can buy it, but only June can borrow it.') +
      primary('My belongings', inventory) + button('＋ Add something', () => camera(0)), home);
  }
  function camera(index) {
    const photo = photos[index];
    screen('Take a photo', picture(photo.art, 'b-camera', photo.description) +
      hint('This is a pretend camera. Tap below to use the picture.') +
      primary('◉ Take photo', () => edit({ ...photo, room:null, terms:offers(photo.price), active:[], declined:[] }, null, () => camera(index))) +
      button('Try the ' + (index ? 'lamp' : 'garden stool'), () => camera(1-index)), home);
  }
  function field(key, label, val, length, multiline = false) {
    const attrs = ' id="b-' + key + '" maxlength="' + length + '" required autocomplete="off"';
    return '<label class="b-field">' + label +
      (multiline ? '<textarea rows="2"' + attrs + '>' + escape(val) + '</textarea>' :
        '<input type="text"' + attrs + ' value="' + escape(val) + '">') + '</label>';
  }
  function readText(key) {
    const input = app.querySelector('#b-' + key);
    input.oninput = () => input.setCustomValidity('');
    const value = input.value.trim();
    input.setCustomValidity(value ? '' : 'Please type a few words here.');
    input.reportValidity();
    return value;
  }
  function edit(draft, original, back) {
    function next() {
      const name = readText('name');
      if (!name) return;
      const description = readText('description');
      if (!description) return;
      draft.name = name;
      draft.description = description;
      chooseRoom(draft, original, () => edit(draft, original, back));
    }
    screen('What is it?', picture(draft.art, 'b-banner', draft.name) + hint('You can change the words below.') +
      field('name', 'Name', draft.name, 40) + field('description', 'Description', draft.description, 140, true) +
      primary('Looks right ✓', next), back, next);
  }
  function radio(group, label, value, selected, sub = '') {
    return '<label class="b-option"><input type="radio" name="b-' + group + '" value="' + value + '"' +
      (selected === value ? ' checked' : '') + '><span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span></label>';
  }
  function chooseRoom(draft, original, back) {
    function save() {
      const chosen = app.querySelector('input:checked');
      if (!chosen) return;
      draft.room = Number(chosen.value);
      if (!original) {
        items.unshift(draft);
        latest = draft;
        sharing(draft);
      } else {
        // Edited details and audiences must be reviewed before an active listing changes.
        if (original.active.length) sharing(original, draft, () => chooseRoom(draft, original, back));
        else {
          Object.assign(original,draft);
          latest = original;
          details(original);
        }
      }
    }
    screen('Where is it?', card(draft, original ? status(original) : 'Still private') +
      '<div role="radiogroup" aria-label="Room" class="b-stack">' +
      rooms.map((name,i) => radio('room', name, i, draft.room)).join('') + '</div>' +
      primary(original ? (original.active.length ? 'Review sharing' : 'Save changes') : 'Save to my list', save), back);
    const next = app.querySelector('.b-primary');
    next.disabled = draft.room === null;
    app.querySelectorAll('input').forEach(input => input.onchange = () => { next.disabled = false; });
  }

  // Work on a copy until the visitor explicitly posts the practice listing.
  function sharing(item, draft = copy(item), back = () => details(item)) {
    const choices = Object.entries(methods).map(([id,label]) =>
      '<label class="b-option"><input type="checkbox" value="' + id + '"' +
      (draft.active.includes(id) ? ' checked' : '') + '>' + label + '</label>').join('');
    function next() {
      if (draft.active.length) terms(item,draft,0,back);
      else publish(item,draft);
    }
    screen('What can others do?', card(draft, rooms[draft.room] + (item.active.length ? ' · Editing' : ' · Private')) +
      '<p>Check all that fit. Rose chose Sell and Lend.</p>' +
      grid(choices) + note('Leave all boxes empty to keep it private.') +
      primary('Keep private', next), back);
    const boxes = [...app.querySelectorAll('input')];
    function update() {
      draft.active = boxes.filter(box => box.checked).map(box => box.value);
      app.querySelector('.b-primary').textContent = draft.active.length ? 'Set my terms →' : 'Keep private';
    }
    boxes.forEach(box => box.onchange = () => {
      const other = boxes.find(b => (b.value === 'sell' && box.value === 'give') || (b.value === 'give' && box.value === 'sell'));
      if (box.checked && other?.checked) {
        box.checked = false;
        const give = box.value === 'give';
        confirmChoice(give ? 'Give it away instead?' : 'Sell it instead?',
          'You can sell it or give it away. Your other choices will stay the same.',
          give ? 'Yes, give it away' : 'Yes, sell it', give ? 'Keep it for sale' : 'Keep it free',
          () => { other.checked = false; box.checked = true; update(); });
      } else update();
    });
    update();
  }
  function terms(item,draft,index,back) {
    const key = draft.active[index], term = draft.terms[key];
    const last = index === draft.active.length-1;
    const title = {sell:'Who can buy it?',lend:'Who can borrow it?',rent:'Who can rent it?',trade:'Who can trade for it?',give:'Who can have it?'};
    let fields = '';
    if ('price' in term) {
      fields += '<label class="b-field">' + (key === 'sell' ? 'Your price ($)' : 'Price per day ($)') +
        '<input id="b-price" type="number" required min="0.01" max="999999.99" step="0.01" inputmode="decimal" value="' + term.price + '"></label>';
    }
    if ('days' in term) {
      fields += '<fieldset><legend>' + (key === 'lend' ? 'How long? It’s free to borrow.' : 'How long?') +
        '</legend><div class="b-length">' + [1,7,14,30].map(n => radio('days',days(n),n,term.days)).join('') + '</div></fieldset>';
    }
    if (key === 'trade') fields += field('want','What would you like in return?',term.want,50);
    const help = '<details class="b-help"><summary>See my circle of trust</summary>' + rings +
      hint('Close friends are part of your wider circle too.') + '</details>';
    const audience = '<fieldset><legend>' + title[key] + '</legend><div class="b-stack">' +
      circles.map((name,n) => radio('circle',name,n,term.who,['June only','June and Ben','Everyone, including June and Ben'][n])).join('') + '</div></fieldset>';
    function read(validate = true) {
      if ('days' in term) term.days = Number(app.querySelector('[name=b-days]:checked').value);
      term.who = Number(app.querySelector('[name=b-circle]:checked').value);
      if ('price' in term) {
        const price = app.querySelector('#b-price');
        if (validate && !price.reportValidity()) return false;
        if (price.validity.valid) term.price = price.valueAsNumber;
      }
      if ('want' in term) {
        const want = validate ? readText('want') : app.querySelector('#b-want').value.trim();
        if (validate && !want) return false;
        if (want) term.want = want;
      }
      return true;
    }
    function next() {
      if (!read()) return;
      if (last) review(item,draft,back);
      else terms(item,draft,index+1,back);
    }
    screen(methods[key] + ' · ' + (index+1) + ' of ' + draft.active.length,
      card(draft, methods[key]) + fields + audience + help +
      primary(last ? 'Review listing' : 'Next · ' + methods[draft.active[index+1]] + ' →', next),
      () => {
        read(false);
        if (index) terms(item,draft,index-1,back);
        else sharing(item,draft,back);
      }, next);
  }
  function permitted(draft, person) {
    if (draft.closed || draft.deal) return [];
    return draft.active.filter(key => draft.terms[key].who >= person);
  }
  function review(item,draft,back) {
    const viewers = people.map((person,i) => {
      const choices = permitted(draft,i);
      return '<div class="b-see"><strong>' + person + '</strong><span>' +
        (choices.length ? choices.map(k => describe(k,draft.terms[k])).join('<br>') : 'Can’t see this item') + '</span></div>';
    }).join('');
    screen('Who sees what?',card(draft,draft.description) + '<div class="b-view">' + viewers + '</div>' +
      hint('Your room and the rest of your list stay private.') +
      primary('Post practice listing', () => publish(item,draft)) +
      button('Change my choices', () => sharing(item,draft,back)),
      () => terms(item,draft,draft.active.length-1,back));
  }
  function publish(item,draft) {
    Object.assign(item,draft,{declined:[]});
    latest = item;
    const listed = item.active.length > 0;
    screen(listed ? 'It’s listed!' : 'It’s private.', picture('6','b-banner','Rose checking her phone in the garden.') +
      card(item) + (listed ? hint('Only a practice listing. Look in ' + rooms[item.room] + ' to see who’s interested.') :
        hint('Only Rose can see it. You can share it later.')) +
      primary('My belongings →',inventory) +
      button(listed ? 'See requests' : 'Change sharing', () => listed ? details(item) : sharing(item)) +
      (listed ? '' : button('Write feedback',() => phone.dispatchEvent(new Event('bonivi-feedback')))), () => details(item));
  }

  function inventory() {
    const list = rooms.map((room, i) => {
      const count = items.filter(item => item.room === i && !item.closed).length;
      const current = latest?.room === i;
      return button('<span>' + room + '<small>' + count + (count === 1 ? ' item' : ' items') + '</small></span>',
        () => roomView(i),current ? 'row b-current' : 'row');
    }).join('');
    screen('My belongings', picture('4','b-hero','Rose’s house with the rooms open to view.') +
      (latest ? note((latest.closed ? 'See the note for ' : 'Find ') + '<strong>' + escape(latest.name) + '</strong> in ' + rooms[latest.room] + '.') : hint('Pick a room to look inside.')) +
      grid(list) + primary('＋ Add something', () => camera(0)),home);
  }
  // One fictional response per offer, from a person who can see that offer.
  function requests(item) {
    return item.active.flatMap(key => {
      const person = key === 'lend' || !item.terms[key].who ? 0 : 1;
      if (!permitted(item,person).includes(key) || item.declined.includes(key)) return [];
      return [{key,name:people[person]}];
    });
  }
  function roomView(room) {
    const members = items.filter(item => item.room === room);
    if (members.includes(latest)) members.unshift(members.splice(members.indexOf(latest),1)[0]);
    const rows = entries => entries.map(item => button(summary(item), () => details(item), 'row b-item')).join('');
    const current = members.filter(item => !item.closed);
    const past = members.filter(item => item.closed);
    const cards = rows(current) + (past.length ? '<strong>Past agreements</strong>' + rows(past) : '');
    const first = members[0];
    const offers = first && first === latest ? requests(first) : [];
    const replies = offers.map((offer,i) => {
      const text = offer.key === 'sell' ? 'See ' + offer.name + '’s offer' :
        'See ' + offer.name + '’s request to ' + verbs[offer.key] + ' it';
      return button(text, () => requestView(first,offer,() => roomView(room)),i ? 'row' : 'primary');
    }).join('');
    screen(rooms[room], picture(room === 1 ? '5' : '4','b-short') + (cards || hint('Nothing in here yet.')) +
      (replies ? hint('For ' + escape(first.name)) + replies : button('My belongings', inventory)),inventory);
  }
  function details(item) {
    if (item.deal) return agreement(item);
    if (item.closed) return finish(item);
    const interested = requests(item);
    const replies = interested.map(req => button('<span>' + req.name + ' asks to ' + verbs[req.key] +
      ' it<small>' + describe(req.key,item.terms[req.key]) + '</small></span>', () => requestView(item,req,() => details(item)))).join('');
    const listing = item.active.map(k => '<div class="b-see"><strong>' + methods[k] + '</strong><span>' +
      circles[item.terms[k].who] + '</span></div>').join('');
    screen(item.name, card(item,rooms[item.room] + ' · ' + status(item)) + '<p>' + escape(item.description) + '</p>' +
      (listing ? '<div class="b-view">' + listing + '</div>' : '') +
      (replies ? hint('Practice requests · Pick one to read.') + replies :
        hint(listing ? 'No requests left. You can change the listing or take it down.' : 'Only you can see this item.')) +
      primary(item.active.length ? 'Change sharing' : 'Choose how to share',() => sharing(item)) +
      button('Edit item or room',() => edit(copy(item),item,() => details(item))) +
      (listing ? link('Take down listing', () => confirmChoice('Make it private?', 'This also clears the practice requests.',
        'Yes, make private','Keep it listed', () => publish(item,{...item,active:[]}))) : ''), () => roomView(item.room));
  }
  function requestView(item,req,back) {
    const {key,name} = req, term = item.terms[key];
    const price = dollars(term.price || 0);
    const messages = {
      sell: 'I’d love to buy it for ' + price + '. Can I pick it up today?',
      lend: 'May I borrow it for ' + days(term.days) + '? I’ll bring it back.',
      rent: 'Can I rent it for ' + days(term.days) + '? That’s ' + dollars(term.price * term.days) + ' in all.',
      trade: 'Would you take ' + escape(term.want) + ' for it?',
      give: 'I could use this. May I have it?'
    };
    const ben = name === 'Ben';
    if (ben && key === 'sell' && item.art === 'lamp' && /lamp/i.test(item.name)) messages.sell = 'I’d love this for my reading chair. Can I pick it up today?';
    screen((key === 'sell' ? 'An offer from ' : 'A request from ') + name,
      (ben ? picture('7','b-banner','Ben checks his phone.') : '') + card(item) +
      note('“' + messages[key] + '”') + '<strong>' + describe(key,term) + '</strong>' +
      hint('If you say yes, all other offers go on hold.') +
      primary(key === 'sell' ? 'Accept ' + price : 'Say yes to ' + name, () => {
        item.deal = req;
        latest = item;
        agreement(item);
      }) +
      button('Decline', () => {
        item.declined.push(key);
        screen('You said no', card(item) + '<p>' + name + '’s request is closed. Your listing stays up.</p>' +
          primary('See my listing',() => details(item)) + button('My belongings',inventory), () => details(item));
      }),back);
  }
  function agreement(item) {
    const {key,name,out} = item.deal;
    const returns = key === 'lend' || key === 'rent';
    const label = {sell:'Mark as sold',trade:'Mark as traded',give:'Mark as given away',lend:'Hand it to ' + name,rent:'Hand it to ' + name};
    const ending = key === 'sell' ? ' picks it up and pays you.' : ' picks it up.';
    function complete() {
      if (returns && !out) {
        item.deal.out = true;
        agreement(item);
        return;
      }
      item.receipt = {name,key};
      item.active = [];
      item.declined = [];
      item.deal = null;
      if (!returns) item.closed = results[key];
      latest = item;
      finish(item);
    }
    screen(out ? 'Time to return it' : 'Pickup time',card(item) +
      note('<strong>You and ' + name + ' agreed</strong><br>' + describe(key,item.terms[key])) +
      '<p>' + (out ? 'Imagine ' + name + ' brings it back. It will go back on your private list.' :
        'Imagine ' + name + ending) + '</p>' +
      hint('No one else can take it while you have this agreement.') +
      primary(out ? 'Mark as returned' : label[key], complete) +
      (out ? '' : button('Cancel agreement',() => {
        item.deal = null;
        details(item);
      })) + button('My belongings',inventory), () => roomView(item.room));
  }
  function finish(item) {
    const {name,key} = item.receipt;
    const happy = item.art === 'lamp' && /lamp/i.test(item.name) && name === 'Ben' && key === 'sell';
    const result = results[key];
    const record = result + (item.closed ? ' to ' : ' by ') + name +
      (key === 'sell' ? ' for ' + dollars(item.terms.sell.price) : '');
    screen(happy ? 'Just right for Ben.' : result + '!', (happy ?
      picture('8','b-hero','Ben and his dog read by the light of the daisy lamp.') : '') +
      card(item,record) +
      '<p>You and ' + name + ' each get the same note. ' +
      (item.closed ? 'All offers for this item are closed.' : 'It’s back on your private list.') + '</p>' +
      note('Practice complete. Nothing was posted or exchanged for real.') +
      primary('My belongings', inventory) +
      (item.closed ? '' : button('Offer it again',() => sharing(item))) +
      button('Write feedback',() => phone.dispatchEvent(new Event('bonivi-feedback'))),() => roomView(item.room));
  }
  actions = [];
  reset();
  home(true);
  phone.addEventListener('bonivi-start', event => {
    if (event.detail === 'camera' && app.hasAttribute('data-home')) camera(0);
    focusScreen(true);
  });
})();
