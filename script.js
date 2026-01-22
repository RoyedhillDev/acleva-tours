// ---------- Utilities ----------
    const $ = (sel, el=document) => el.querySelector(sel);
    const $$ = (sel, el=document) => Array.from(el.querySelectorAll(sel));

    const fmtUSD = (n) => {
      try {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
      } catch {
        return `$${Math.round(n).toLocaleString()}`;
      }
    };

    const toast = (title, body) => {
      const t = $('#toast');
      $('#toastTitle').textContent = title;
      $('#toastBody').textContent = body;
      t.classList.remove('hidden');
      clearTimeout(toast._timer);
      toast._timer = setTimeout(() => t.classList.add('hidden'), 3200);
    };

    const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

    // ---------- Mobile menu ----------
    const menuBtn = $('#menuBtn');
    const mobileMenu = $('#mobileMenu');
    const closeMobileMenu = () => {
      mobileMenu.classList.add('hidden');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn?.addEventListener('click', () => {
      const open = mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    $$('#mobileMenu a').forEach(a => a.addEventListener('click', closeMobileMenu));

    // ---------- WhatsApp links ----------
    // NOTE: Placeholder number. Replace with real WhatsApp number in international format.
    const WA_NUMBER = '256700000000'; // Uganda example
    const waUrl = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

    const setWhatsAppLinks = () => {
      const base = "Hi! I’m interested in a Uganda/Rwanda safari. Can you help me plan?";
      const href = waUrl(base);
      ['whatsAppLinkTop','whatsAppCard','whatsAppFooter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.href = href;
      });
    };

    // ---------- Quick quote ----------
    const basePerDay = {
      mid: 290,
      lux: 520,
      adv: 220
    };

    const permitAdders = {
      UG: 900,   // gorilla permit indicative
      RW: 1500,  // gorilla permit indicative
      BOTH: 1700
    };

    const countryMultiplier = {
      UG: 1.0,
      RW: 1.15,
      BOTH: 1.25
    };

    function estimateTrip({ country, days, style, group }) {
      const d = Math.max(3, Math.min(21, Number(days) || 7));
      const g = Math.max(1, Number(group) || 2);
      const perDay = basePerDay[style] || basePerDay.mid;

      // group discount: larger groups can share vehicle/guide
      const groupFactor = g === 1 ? 1.15 : g <= 2 ? 1.0 : g <= 4 ? 0.92 : 0.88;

      const permit = permitAdders[country] || 0;
      const total = (perDay * d * (countryMultiplier[country] || 1)) * groupFactor + permit;
      const note = `Includes a typical permit allowance and private guiding. Final quote depends on lodge choice, season, and permits.`;
      return { total: Math.round(total), note, d, g };
    }

    const qqForm = $('#quickQuoteForm');
    const qqResult = $('#qqResult');
    const qqPrice = $('#qqPrice');
    const qqNotes = $('#qqNotes');
    const qqSend = $('#qqSend');

    let lastQuickQuote = null;

    qqForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const country = $('#qqCountry').value;
      const days = $('#qqDays').value;
      const style = $('#qqStyle').value;
      const group = $('#qqGroup').value;
      const email = $('#qqEmail').value.trim();
      const month = $('#qqMonth').value;

      if (email && !isValidEmail(email)) {
        toast('Check email', 'Please enter a valid email for the estimate.');
        $('#qqEmail').focus();
        return;
      }

      const est = estimateTrip({ country, days, style, group });
      lastQuickQuote = { country, days: est.d, style, group: est.g, email, month, estimate: est.total };

      qqPrice.textContent = fmtUSD(est.total);
      qqNotes.textContent = `For ${est.g} traveler${est.g === 1 ? '' : 's'} • ${est.d} days • ${country === 'UG' ? 'Uganda' : country === 'RW' ? 'Rwanda' : 'Uganda + Rwanda'} • ${month}. ${est.note}`;
      qqResult.classList.remove('hidden');
      toast('Estimate ready', 'Scroll for details or send to WhatsApp.');
    });

    qqSend?.addEventListener('click', () => {
      if (!lastQuickQuote) {
        toast('Generate estimate', 'Please get an estimate first.');
        return;
      }
      const c = lastQuickQuote.country === 'UG' ? 'Uganda' : lastQuickQuote.country === 'RW' ? 'Rwanda' : 'Uganda + Rwanda';
      const msg = `Safari estimate request:\n• Country: ${c}\n• Days: ${lastQuickQuote.days}\n• Style: ${lastQuickQuote.style}\n• Group: ${lastQuickQuote.group}\n• Month: ${lastQuickQuote.month}\n• Estimated from: ${fmtUSD(lastQuickQuote.estimate)}\n\nCan you recommend a route + confirm permit availability?`;
      window.open(waUrl(msg), '_blank', 'noopener,noreferrer');
    });

    // ---------- Tour filters ----------
    const filterBtns = $$('.filterBtn');
    const tourCards = $$('.tourCard');

    const setFilterPressed = (active) => {
      filterBtns.forEach(btn => {
        const isActive = btn.dataset.filter === active;
        btn.setAttribute('aria-pressed', String(isActive));
        btn.className = isActive
          ? 'filterBtn focus-ring rounded-full bg-emerald-600 text-white px-4 py-2 text-sm font-semibold shadow-sm'
          : 'filterBtn focus-ring rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm';
      });
    };

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        setFilterPressed(f);
        tourCards.forEach(card => {
          const tags = (card.dataset.tags || '').split(/\s+/).filter(Boolean);
          const show = f === 'all' || tags.includes(f);
          card.classList.toggle('hidden', !show);
        });
      });
    });

    // ---------- Destination tabs ----------
    const destData = {
      UG: {
        title: 'Uganda — “Pearl of Africa”',
        desc: 'Ideal for combining primates with classic savannah parks. More variety across landscapes and generally strong value for longer trips.',
        top: ['Bwindi gorillas', 'Kibale chimps', 'Murchison Falls', 'Queen Elizabeth', 'Lake Bunyonyi'],
        best: ['Longer multi-park safaris', 'Value-focused private trips', 'Primate lovers', 'Birding & nature'],
        note: 'Drive distances can be longer—good planning matters.'
      },
      RW: {
        title: 'Rwanda — “Land of a Thousand Hills”',
        desc: 'Known for excellent infrastructure, efficient logistics from Kigali, and premium lodge experiences. Great for shorter, high-impact itineraries.',
        top: ['Volcanoes gorillas', 'Akagera Big Five', 'Nyungwe rainforest', 'Lake Kivu'],
        best: ['Short luxury escapes', 'Gorillas with easy access', 'Clean, modern city-to-park transfers'],
        note: 'Gorilla permits are typically higher priced.'
      },
      BOTH: {
        title: 'Combine Uganda + Rwanda',
        desc: 'Best of both worlds: deep primate time and diverse wildlife, plus Kigali culture and smooth connections.',
        top: ['Bwindi or Volcanoes', 'Akagera', 'Kigali city', 'Lake Kivu or Bunyonyi'],
        best: ['Travelers with 9–14 days', 'Photographers', 'Those who want variety'],
        note: 'We’ll handle border timing and paperwork guidance.'
      }
    };

    const destPanel = $('#destPanel');
    const destTopPicks = $('#destTopPicks');
    const destBestFor = $('#destBestFor');

    const renderDest = (key) => {
      const d = destData[key] || destData.UG;
      destPanel.innerHTML = `
        <div class="text-sm text-slate-600">Overview</div>
        <div class="mt-2 text-xl font-head font-semibold text-slate-900">${d.title}</div>
        <p class="mt-3 text-sm text-slate-600">${d.desc}</p>
        <p class="mt-4 text-sm text-slate-800"><span class="text-emerald-700 font-semibold">Note:</span> ${d.note}</p>
      `;
      destTopPicks.innerHTML = d.top.map(x => `<div class="flex gap-2"><span class="text-emerald-700">•</span><span>${x}</span></div>`).join('');
      destBestFor.innerHTML = d.best.map(x => `<div class="flex gap-2"><span class="text-emerald-700">•</span><span>${x}</span></div>`).join('');
    };

    $$('.destTab').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.dest;
        $$('.destTab').forEach(b => {
          const active = b.dataset.dest === key;
          b.setAttribute('aria-selected', String(active));
          b.className = active
            ? 'destTab focus-ring rounded-full bg-emerald-600 text-white px-4 py-2 text-sm font-semibold shadow-sm'
            : 'destTab focus-ring rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm';
        });
        renderDest(key);
      });
    });

    // ---------- Gallery ----------
    const galleryItems = [
      {
        src: 'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1600&q=70',
        alt: 'Elephants near water',
        cap: 'Game drives — elephants, buffalo, and big skies'
      },
      {
        src: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1600&q=70',
        alt: 'Mountain gorilla close-up',
        cap: 'Gorilla trekking — one hour, a lifetime memory'
      },
      {
        src: 'https://images.unsplash.com/photo-1528813860492-b76a74bfff8f?auto=format&fit=crop&w=1600&q=70',
        alt: 'Waterfall and river',
        cap: 'Waterfalls and rivers — dramatic, photo-ready landscapes'
      },
      {
        src: 'https://images.unsplash.com/photo-1508873699372-7aeab60b44c4?auto=format&fit=crop&w=1600&q=70',
        alt: 'Safari vehicle in savannah',
        cap: 'Private 4x4 — flexible stops for sightings'
      },
      {
        src: 'https://images.unsplash.com/photo-1550409175-6c3e2b54a5d4?auto=format&fit=crop&w=1600&q=70',
        alt: 'Chimpanzee in forest',
        cap: 'Primate forests — chimps, birds, and ancient trees'
      },
      {
        src: 'https://images.unsplash.com/photo-1540206395-68808572332f?auto=format&fit=crop&w=1600&q=70',
        alt: 'Lake at sunset',
        cap: 'Lakeside slow moments — Lake Kivu or Bunyonyi'
      }
    ];

    const galleryGrid = $('#galleryGrid');
    if (galleryGrid) {
      galleryGrid.innerHTML = galleryItems.map((it, idx) => `
        <button class="group relative rounded-3xl overflow-hidden border border-slate-200 bg-white focus-ring ring-glow" data-gidx="${idx}" aria-label="Open image: ${it.alt}">
          <img class="h-56 w-full object-cover group-hover:scale-[1.02] transition duration-300" src="${it.src}" alt="${it.alt}" loading="lazy" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent"></div>
          <div class="absolute bottom-3 left-3 right-3 text-sm text-white">
            <div class="font-semibold">${it.cap}</div>
          </div>
        </button>
      `).join('');
    }

    const lightbox = $('#lightbox');
    const lbImg = $('#lbImg');
    const lbCap = $('#lbCap');

    function openLightbox(idx) {
      const it = galleryItems[idx];
      if (!it) return;
      lbImg.src = it.src;
      lbImg.alt = it.alt;
      lbCap.textContent = it.cap;
      lightbox.classList.remove('hidden');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeOverlays() {
      [$('#tourModal'), $('#plannerModal'), $('#lightbox')].forEach(m => {
        if (!m) return;
        m.classList.add('hidden');
        m.setAttribute('aria-hidden', 'true');
      });
      document.body.style.overflow = '';
    }

    galleryGrid?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-gidx]');
      if (!btn) return;
      openLightbox(Number(btn.dataset.gidx));
    });

    // Overlay close handlers
    document.addEventListener('click', (e) => {
      const closeEl = e.target.closest('[data-close="true"]');
      if (!closeEl) return;
      closeOverlays();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeOverlays();
    });

    // ---------- Testimonials ----------
    const testimonials = [
      {
        title: 'Gorillas were the highlight of our lives',
        body: 'Everything felt calm and organized—from permit handling to the right lodge for our pace. Our guide knew exactly when to leave to avoid traffic and maximize wildlife time.',
        name: 'Maya R.',
        meta: 'Uganda + Rwanda • 10 days',
      },
      {
        title: 'Akagera surprised us (Big Five + boat safari!)',
        body: 'We loved the mix: game drives in Akagera then relaxing by Lake Kivu. The itinerary had breathing room and still packed in incredible sightings.',
        name: 'Jon & Priya',
        meta: 'Rwanda • 5 days',
      },
      {
        title: 'Perfect balance of chimps, culture, and comfort',
        body: 'Chimp trekking in Kibale was thrilling, and the crater lake walks were stunning. Lodges were well chosen and the driver-guide was professional and fun.',
        name: 'S. Chen',
        meta: 'Uganda • 7 days',
      }
    ];

    let tIndex = 0;
    const renderTestimonial = (i) => {
      const t = testimonials[(i + testimonials.length) % testimonials.length];
      $('#tTitle').textContent = t.title;
      $('#tBody').textContent = t.body;
      $('#tName').textContent = t.name;
      $('#tMeta').textContent = t.meta;
      $('#tAvatar').textContent = (t.name || '?').trim().split(/\s+/).slice(0,2).map(x => x[0]).join('').toUpperCase();
    };

    $('#tPrev')?.addEventListener('click', () => { tIndex = (tIndex - 1 + testimonials.length) % testimonials.length; renderTestimonial(tIndex); });
    $('#tNext')?.addEventListener('click', () => { tIndex = (tIndex + 1) % testimonials.length; renderTestimonial(tIndex); });

    // auto-advance
    setInterval(() => {
      const anyOpen = !$('#tourModal').classList.contains('hidden') || !$('#plannerModal').classList.contains('hidden') || !$('#lightbox').classList.contains('hidden');
      if (anyOpen) return;
      tIndex = (tIndex + 1) % testimonials.length;
      renderTestimonial(tIndex);
    }, 8000);

    // ---------- FAQ ----------
    const faqItems = [
      {
        q: 'Do you arrange gorilla permits?',
        a: 'We advise on availability and timing, then help you secure permits through the correct channels for your chosen country. Permit availability often determines the best trek date and route.'
      },
      {
        q: 'Is Uganda or Rwanda better for gorilla trekking?',
        a: 'Both are incredible. Rwanda is very efficient from Kigali and leans premium; Uganda offers more variety and often better value for longer multi-park trips. We’ll match you to the best option for dates and budget.'
      },
      {
        q: 'What’s the best time to go?',
        a: 'Many travelers choose the drier months (Jun–Sep and Dec–Feb). That said, shoulder seasons can be beautiful and quieter—availability and your priorities matter most.'
      },
      {
        q: 'How fit do I need to be for gorilla trekking?',
        a: 'Treks range from moderate to challenging depending on the gorilla group location. Rangers can assign groups based on fitness, and porters are highly recommended.'
      },
      {
        q: 'Can you customize tours and add internal flights?',
        a: 'Yes. We can adjust pace, upgrade lodges, add domestic flights, and include special interests like birding, coffee/tea experiences, or community projects.'
      }
    ];

    const faqList = $('#faqList');
    if (faqList) {
      faqList.innerHTML = faqItems.map((it, idx) => `
        <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden ring-glow">
          <button class="faqBtn w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition focus-ring" aria-expanded="false" data-idx="${idx}">
            <span class="font-semibold">${it.q}</span>
            <svg class="h-5 w-5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <div class="faqPanel hidden px-5 pb-5 text-sm text-slate-600">${it.a}</div>
        </div>
      `).join('');

      faqList.addEventListener('click', (e) => {
        const btn = e.target.closest('.faqBtn');
        if (!btn) return;
        const wrap = btn.parentElement;
        const panel = wrap.querySelector('.faqPanel');
        const expanded = btn.getAttribute('aria-expanded') === 'true';

        // collapse others
        $$('.faqBtn', faqList).forEach(b => {
          if (b === btn) return;
          b.setAttribute('aria-expanded', 'false');
          b.parentElement.querySelector('.faqPanel')?.classList.add('hidden');
        });

        btn.setAttribute('aria-expanded', String(!expanded));
        panel.classList.toggle('hidden', expanded);
      });
    }

    // ---------- Tour modal ----------
    const tourDetails = {
      'Bwindi Gorillas + Kibale Chimps': {
        bullets: ['Gorilla trek in Bwindi (best sector based on lodge)', 'Chimp trek in Kibale Forest', 'Bigodi walk + crater lake scenery', 'Optional Lake Bunyonyi relax day'],
        note: 'Permit costs and trek dates vary—book early for peak months.'
      },
      'Akagera Big Five + Lake Kivu': {
        bullets: ['Akagera game drive (Big Five chance)', 'Boat safari on Lake Ihema', 'Kigali city highlights (optional)', 'Lake Kivu relaxation + coffee tasting'],
        note: 'Ideal for short trips with a mix of wildlife and downtime.'
      },
      'Great Lakes Classic (2 Countries)': {
        bullets: ['Murchison Falls game drives + Nile boat', 'Chimp tracking experience', 'Gorilla trek (Uganda or Rwanda)', 'Kigali cultural experiences'],
        note: 'We recommend 10–14 days for a comfortable pace.'
      },
      'Kibale Chimps + Crater Lakes': {
        bullets: ['Chimp tracking in Kibale', 'Bigodi wetland walk (great birding)', 'Crater lakes walk & viewpoints', 'Optional Fort Portal food stops'],
        note: 'Excellent add-on before/after a gorilla trek.'
      },
      'Volcanoes Gorilla Trek Express': {
        bullets: ['Kigali pickup and smooth transfer', 'Gorilla trek at Volcanoes National Park', 'Optional golden monkey trek', 'Genocide Memorial visit (optional)'],
        note: 'Strong for travelers with limited time who want premium logistics.'
      },
      'Murchison Falls Safari': {
        bullets: ['Morning and afternoon game drives', 'Boat cruise to the base of the falls', 'Hike to the top of the falls (optional)', 'Rhino tracking at Ziwa (optional)'],
        note: 'Best combined with chimps or gorillas for a fuller safari.'
      }
    };

    const tourModal = $('#tourModal');
    const tmTitle = $('#tmTitle');
    const tmBullets = $('#tmBullets');
    const tmNote = $('#tmNote');
    const tmToQuote = $('#tmToQuote');
    let activeTour = null;

    $$('.openTour').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.tour;
        activeTour = name;
        const d = tourDetails[name] || { bullets: ['Customizable itinerary', 'Private guide and vehicle', 'Lodge options'], note: 'Ask us for the best season and routing.' };
        tmTitle.textContent = name;
        tmBullets.innerHTML = d.bullets.map(x => `<li class="flex gap-2"><span class="text-emerald-700">•</span><span>${x}</span></li>`).join('');
        tmNote.textContent = d.note;

        tourModal.classList.remove('hidden');
        tourModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      });
    });

    tmToQuote?.addEventListener('click', () => {
      closeOverlays();
      document.location.hash = '#contact';
      const msg = `I’m interested in the tour: ${activeTour || 'a custom safari'}. Please advise on best dates, permits, and lodge options.`;
      $('#cMsg').value = msg + '\n\n' + ($('#cMsg').value ? $('#cMsg').value : '');
      toast('Prefilled', 'We added the tour name to your message.');
    });

    // ---------- Planner open ----------
    const plannerModal = $('#plannerModal');
    const openPlanner = () => {
      plannerModal.classList.remove('hidden');
      plannerModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      $('#pDays').focus();
    };

    $('#openPlanner')?.addEventListener('click', openPlanner);
    $('#openPlanner2')?.addEventListener('click', openPlanner);
    $('#openPlanner3')?.addEventListener('click', openPlanner);

    // Quote buttons scroll to contact
    const openQuoteScroll = () => {
      closeMobileMenu();
      document.location.hash = '#contact';
      setTimeout(() => $('#cName')?.focus(), 250);
    };
    ['openQuote','openQuoteMobile','openQuote3','openQuote4'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', openQuoteScroll);
    });

    // ---------- Planner ----------
    const pDays = $('#pDays');
    const pDaysLabel = $('#pDaysLabel');
    const pTitle = $('#pTitle');
    const pPrice = $('#pPrice');
    const pSummary = $('#pSummary');
    const pDaysList = $('#pDaysList');

    pDays?.addEventListener('input', () => {
      pDaysLabel.textContent = pDays.value;
      pTitle.textContent = `${pDays.value}-day safari (sample)`;
    });

    const itineraryTemplates = {
      UG: {
        start: 'Entebbe / Kampala',
        blocks: {
          gorilla: ['Bwindi Impenetrable Forest', 'Gorilla trekking day'],
          chimp: ['Kibale Forest', 'Chimp trekking + Bigodi walk'],
          game: ['Murchison Falls NP', 'Game drive + Nile boat'],
          lake: ['Lake Bunyonyi', 'Relaxation + canoeing'],
          culture: ['Local markets & community visit', 'Coffee/food experience']
        }
      },
      RW: {
        start: 'Kigali',
        blocks: {
          gorilla: ['Volcanoes NP', 'Gorilla trekking day'],
          chimp: ['Nyungwe Forest', 'Canopy walk + primate time'],
          game: ['Akagera NP', 'Game drive + boat safari'],
          lake: ['Lake Kivu', 'Relaxation + sunset cruise'],
          culture: ['Kigali city highlights', 'Museum / memorial visit']
        }
      },
      BOTH: {
        start: 'Kigali or Entebbe',
        blocks: {
          gorilla: ['Bwindi or Volcanoes', 'Gorilla trekking day'],
          chimp: ['Kibale or Nyungwe', 'Chimp trekking / canopy walk'],
          game: ['Murchison / Queen Elizabeth / Akagera', 'Game drive + boat safari'],
          lake: ['Lake Kivu or Bunyonyi', 'Relaxation day'],
          culture: ['Kigali & community experiences', 'Food / coffee route']
        }
      }
    };

    function generatePlan({ country, days, interests, style }) {
      const d = Math.max(3, Math.min(16, Number(days) || 8));
      const t = itineraryTemplates[country] || itineraryTemplates.UG;

      const hasGorillas = interests.includes('gorilla');
      const permit = hasGorillas ? (permitAdders[country] || 0) : 0;

      const perDay = basePerDay[style] || basePerDay.mid;
      const total = Math.round((perDay * d * (countryMultiplier[country] || 1)) + permit);

      const dayItems = [];
      dayItems.push(`Arrival & briefing in ${t.start}`);

      const chosenBlocks = [];
      const priority = ['game','chimp','gorilla','lake','culture'];
      const orderedInterests = priority.filter(x => interests.includes(x));

      orderedInterests.forEach(key => {
        const blk = t.blocks[key];
        if (blk) chosenBlocks.push(...blk);
      });

      while (dayItems.length < d - 1 && chosenBlocks.length) {
        dayItems.push(chosenBlocks.shift());
      }

      while (dayItems.length < d - 1) {
        dayItems.push('Scenic drive + lodge time (flex day)');
      }

      dayItems.push('Departure (airport transfer)');

      const cName = country === 'UG' ? 'Uganda' : country === 'RW' ? 'Rwanda' : 'Uganda + Rwanda';
      const interestLabel = interests.length ? interests.map(s => s[0].toUpperCase() + s.slice(1)).join(', ') : 'balanced highlights';
      const summary = `A ${d}-day ${cName} sample route focused on ${interestLabel}. We’ll refine it around permit dates, your preferred lodge category, and your pacing.`;

      return { days: d, total, summary, dayItems };
    }

    const plannerForm = $('#plannerForm');
    let lastPlan = null;

    plannerForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const country = $('#pCountry').value;
      const days = $('#pDays').value;
      const style = $('#pStyle').value;
      const interests = $$('#plannerForm input[type="checkbox"]:checked').map(x => x.value);

      const plan = generatePlan({ country, days, interests, style });
      lastPlan = { country, days: plan.days, style, interests, estimate: plan.total, dayItems: plan.dayItems };

      pTitle.textContent = `${plan.days}-day safari (sample)`;
      pPrice.textContent = fmtUSD(plan.total);
      pSummary.textContent = plan.summary;
      pDaysList.innerHTML = plan.dayItems.map((x, i) => `<li class="flex gap-3"><span class="text-slate-500">Day ${i+1}:</span><span>${x}</span></li>`).join('');

      toast('Plan generated', 'You can send it to WhatsApp or request a full proposal.');
    });

    $('#plannerWhatsApp')?.addEventListener('click', () => {
      if (!lastPlan) {
        toast('Generate a plan', 'Click “Generate plan” first.');
        return;
      }
      const cName = lastPlan.country === 'UG' ? 'Uganda' : lastPlan.country === 'RW' ? 'Rwanda' : 'Uganda + Rwanda';
      const msg = `Sample itinerary request:\n• Country: ${cName}\n• Days: ${lastPlan.days}\n• Style: ${lastPlan.style}\n• Interests: ${lastPlan.interests.join(', ') || 'balanced'}\n• Estimated from: ${fmtUSD(lastPlan.estimate)}\n\nDay-by-day:\n${lastPlan.dayItems.map((x,i)=>`Day ${i+1}: ${x}`).join('\n')}\n\nPlease refine this around permit availability and lodge options.`;
      window.open(waUrl(msg), '_blank', 'noopener,noreferrer');
    });

    // ---------- Contact form (demo submit) ----------
    const contactForm = $('#contactForm');
    const contactStatus = $('#contactStatus');

    contactForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#cName').value.trim();
      const email = $('#cEmail').value.trim();
      const country = $('#cCountry').value;
      const month = $('#cMonth').value.trim();
      const msg = $('#cMsg').value.trim();

      if (!name) { toast('Missing name', 'Please enter your name.'); $('#cName').focus(); return; }
      if (!isValidEmail(email)) { toast('Invalid email', 'Please enter a valid email.'); $('#cEmail').focus(); return; }
      if (!country) { toast('Select destination', 'Choose Uganda, Rwanda, or both.'); $('#cCountry').focus(); return; }
      if (!msg) { toast('Add message', 'Tell us what you want to see and your dates.'); $('#cMsg').focus(); return; }

      const text = `Thanks ${name}! We received your inquiry for ${country}${month ? ` (${month})` : ''}.\n\nIn a real site this would send an email. For faster planning, you can also message us on WhatsApp with this same request.`;
      contactStatus.classList.remove('hidden');
      contactStatus.classList.remove('text-red-700');
      contactStatus.classList.add('text-emerald-900');
      contactStatus.innerHTML = `
        <div class="font-semibold">Inquiry saved (demo)</div>
        <div class="mt-2 text-slate-700 whitespace-pre-line">${text}</div>
        <div class="mt-4">
          <a class="inline-flex items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 font-semibold text-emerald-900 hover:bg-emerald-100 transition focus-ring shadow-sm" target="_blank" rel="noopener noreferrer" href="${waUrl(`Safari inquiry:\nName: ${name}\nEmail: ${email}\nDestination: ${country}\nMonth: ${month || 'Flexible'}\nMessage: ${msg}`)}">Send via WhatsApp</a>
        </div>
      `;

      toast('Inquiry saved', 'You can send the same details to WhatsApp for quicker replies.');
      contactForm.reset();
    });

    // ---------- Init ----------
    $('#year').textContent = new Date().getFullYear();
    setWhatsAppLinks();
    renderDest('UG');
    renderTestimonial(0);

    // Ensure clicking internal links closes overlays
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      closeOverlays();
      closeMobileMenu();
    });