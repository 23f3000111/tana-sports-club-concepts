/* Everything the two concepts say, in one place. Sources:
   - TANA Activewear website (tanaactivewear.com): products, prices, colours, sizes, stock notes, benefits, size guides,
     delivery, returns, payment, care, address, hotline, emails.
   - Reclub (reclub.co/clubs/@tana-sportsclub): the club text, 814 members, 63 activities, organisers, the next game,
     and the 2026 session listings (fees, times, venues, formats, house rules).
   - Instagram @tanasportsclub and @tana_activewear: events, formats, photos, follower counts.
   Anything that is a proposal (membership tiers and prices) is marked proposal: true. */
(() => {
  const TS = window.TS;

  const brand = {
    name: 'TANA Activewear',
    club: 'TANA Sports Club',
    label: 'TANA Activewear',
    company: 'TANA Activewear Sdn Bhd',
    ssm: '', /* SSM registration number: to add (the audit flags it as missing) */
    tagline: 'Grounded Gear For Elevated Movement',
    phone: '+60 14-811 4803',
    tel: '+60148114803',
    whatsapp: '60148114803',
    email: 'tanaactivewear@gmail.com',
    support: 'support@tanaactivewear.com',
    reclub: 'https://reclub.co/clubs/@tana-sportsclub',
    site: 'https://tanaactivewear.com/',
    shop: 'https://tanaactivewear.com/shop/',
    igClub: 'https://www.instagram.com/tanasportsclub/',
    igWear: 'https://www.instagram.com/tana_activewear/',
    office: '2-27-28 M City, Jalan Ampang, 55000 Kuala Lumpur',
    reply: 'We usually reply within 24 hours on business days.',
    founder: 'Fee Fazlin',
  };

  /* The owner. Her Reclub profile: "Founder of TANA Sports Club, a community of TANA Activewear Sdn Bhd"; she hosts
     the club's padel nights there. Photos: the Tatler Padel Series day (August 2026), her Reclub profile picture and a
     post from her Instagram. */
  const founder = {
    name: 'Fee Fazlin', short: 'Ms Fazlin', role: 'Owner of TANA Activewear and founder of TANA Sports Club',
    bio: [
      'Fee Fazlin owns TANA Activewear, a label built on one vision: a proudly Malaysian brand that celebrates our connection with nature, with high-performance sportswear that cares for the planet we call home.',
      'She also founded TANA Sports Club, the label’s padel and pickleball community, and hosts many of its games herself, from Monday Competitive Padel to the Friday social nights.',
    ],
    photos: [
      { src: 'people/fee-portrait.webp', alt: 'Fee Fazlin at the Tatler Padel Series, Kuala Lumpur', cap: 'At the Tatler Padel Series, August 2026' },
      { src: 'people/fee-full.webp', alt: 'Fee Fazlin in the TANA club jersey', cap: 'In the TANA club jersey' },
      { src: 'club/tatler.webp', alt: 'Fee Fazlin with TANA Sports Club members at the Tatler Padel Series', cap: 'With the club, Tatler Padel Series' },
      { src: 'people/fee-court.webp', alt: 'Fee Fazlin at a padel club, from her Reclub profile', cap: 'Her Reclub profile picture' },
      { src: 'people/fee-bali.webp', alt: 'A morning padel game at Bali Padel Academy, from Fee Fazlin’s Instagram', cap: 'A morning game at Bali Padel Academy, from her Instagram' },
    ],
    reclub: 'https://reclub.co/players/@nfawofficial-252',
  };

  const stats = { members: 814, activities: 63, wearFollowers: 2399, clubFollowers: 237, lowest: 25 };

  const venues = {
    cave: { id: 'cave', name: 'Cave by PP Club', area: 'Jalan Ampang', address: 'No Lot 126399, Jalan Nipah, off Jalan Ampang, Kampung Berembang, 55000 Kuala Lumpur', lat: 3.1637197, lng: 101.7400573, placeId: 'ChIJ9WIyKLo3zDEReUHdk3tBgnU', note: 'Our home court for padel and pickleball nights, five minutes from the TANA office.' },
    hood: { id: 'hood', name: 'The Hood Padel', area: 'Chow Kit', address: '41 Jalan Rahmat, Chow Kit, Kuala Lumpur (mezzanine floor)', lat: 3.170125, lng: 101.69291, placeId: 'ChIJHfcK1-pJzDEReGkLtsc1fyk', note: 'Where the intermediate full-set games are played.' },
    office: { id: 'office', name: 'TANA Activewear', area: 'M City, Jalan Ampang', address: '2-27-28 M City, Jalan Ampang, 55000 Kuala Lumpur', lat: 3.1587975, lng: 101.7478622, placeId: '', note: 'The TANA Activewear office.' },
  };

  /* Session formats the club has run in 2026, from its Reclub listings and Instagram. The next game is live on Reclub. */
  const sessions = [
    { id: 'monday-padel', sport: 'padel', name: 'Monday Competitive Padel', short: 'Competitive padel', when: 'Mondays, 8 to 10 pm', venue: 'cave', fee: 45, level: 'Intermediate and up', tone: 'court',
      format: ['Tennis scoring, first to 4 games, one deuce', 'Two courts, balls provided', 'Competitive rallies and fast rotation'],
      text: 'Competitive rallies, fast rotation and a good workout to start the week.',
      next: { date: '2026-12-07', label: 'Mon 7 Dec, 8:00 pm', url: 'https://reclub.co/m/W2EBLG', host: 'Fee Fazlin' }, source: 'Reclub, December 2026' },
    { id: 'friday-padel', sport: 'padel', name: 'Friday Social Padel', short: 'Social padel', when: 'Fridays, 8 to 10 pm', venue: 'cave', fee: 60, level: 'Upper beginner and intermediate', tone: 'velvet',
      format: ['New balls every session', 'Players split into colour teams', 'Bring a paddle or rent one at the counter'],
      text: 'A fun, social padel night to close the week. Regular players get priority.',
      seen: '18 players in, 3 on the waitlist', source: 'Reclub, April 2026' },
    { id: 'sunday-pickle', sport: 'pickleball', name: 'Sunday Pickleball Nights', short: 'Pickleball nights', when: 'Sundays, 8 to 10 pm', venue: 'cave', fee: 25, level: 'Upper beginner and intermediate', tone: 'ball',
      format: ['Two hours of social games', 'Bring a paddle or rent one at the counter', 'Regular players get priority'],
      text: 'A fresh kick-off for the new week, and the easiest way into the club.',
      seen: '13 players in, 4 on the waitlist', source: 'Reclub, April 2026' },
    { id: 'full-set', sport: 'padel', name: 'Intermediate Full-Set Padel', short: 'Full-set padel', when: 'Friday nights, 9 to 11 pm', venue: 'hood', fee: 55, level: 'Intermediate only', tone: 'sky',
      format: ['Full sets, first to 6', 'At least two full sets per player', 'Two courts, five pairs, new balls only'],
      text: 'Added in July because members asked for intermediate-only games. Strictly not for beginners.',
      source: 'Reclub and Instagram, July 2026' },
    { id: 'americano', sport: 'padel', name: 'Social Americano', short: 'Americano nights', when: 'Special editions', venue: '', fee: null, level: 'All levels', tone: 'mocha',
      format: ['12 players in 6 pairs', '10 minute rounds, points scoring', 'The best two pairs play the final, prizes for the winners'],
      text: 'Fun first, with the competitive spirit kept high. Registration on arrival.',
      source: 'Instagram, May 2026' },
    { id: 'pickle-mornings', sport: 'pickleball', name: 'Pickleball Mornings at Pickle World', short: 'Pickleball mornings', when: 'Sunday mornings, on request', venue: '', fee: null, level: 'All levels', tone: 'ball',
      format: ['Sunday morning sessions at Pickle World, AMP', 'Run when members ask for them'],
      text: 'Superb energy, new pickleball friends and a refreshing Sunday morning.',
      source: 'Instagram, July 2026' },
  ];

  const rules = [
    { h: 'Pay to confirm', t: 'Payment is upfront to avoid no-shows. The QR comes in the group chat once you are on the list.' },
    { h: 'Can’t make it?', t: 'No refunds within 24 hours of the game. You are welcome to send a replacement player.' },
    { h: 'Regulars first', t: 'Regular players are prioritised when a session fills up.' },
    { h: 'Photos', t: 'Session photos may appear on our Instagram. Tell the organisers before the game if you’d rather not.' },
  ];

  const steps = [
    { h: 'Join TANA Sports Club on Reclub', t: 'Free, and it puts every session in your Reclub app.' },
    { h: 'Pick a session', t: 'Join the list for the night and level that suit you.' },
    { h: 'Pay to confirm', t: 'The payment QR comes in the group chat. Attach your receipt there.' },
    { h: 'See you on court', t: 'Bring a paddle or rent one at the counter. Balls are on us.' },
  ];

  /* The five TANA Activewear sets, as listed on tanaactivewear.com (prices in RM). Images are the brand's own shoot. */
  const products = [
    { id: 'prestige', acts: ['court'], soldOut: [], name: 'TANA Prestige Courtwear', short: 'Prestige Courtwear', price: 309, stock: '8 left', tag: 'Grounded in style',
      url: 'https://tanaactivewear.com/product/tana-prestige-courtwear/', sizes: ['S', 'M', 'L'],
      lead: 'A racquet sports set: a cropped sports bra and a pleated skirt with built-in shorts, from match point to post-game coffee.',
      benefits: ['Premium sustainable material, made with energy-efficient methods and water-saving dyeing', 'Pleated skirt for movement and elegance with every step', 'Removable cups', 'TANA reflective silver logo', 'Performance-ready, yet chic for casual styling'],
      best: ['Tennis, pickleball, padel and badminton', 'Training sessions and practice', 'Off-court athleisure'],
      colours: [
        { name: 'Black', fam: 'black', hex: '#1f1f25', imgs: ['0032-1803', '0044-2813', '0014-1786'] },
        { name: 'Pink', fam: 'pink', hex: '#f3b6c8', imgs: ['0735653', '0745663'] },
        { name: 'Blue', fam: 'blue', hex: '#b5c9ee', imgs: ['0797715', '0812728'] },
        { name: 'White', fam: 'white', hex: '#f1f1ee', imgs: ['0056-1819', '0109-1861'] },
      ] },
    { id: 'velocity', acts: ['layers', 'court', 'training'], soldOut: [], name: 'TANA Velocity Pro Jacket', short: 'Velocity Pro Jacket', price: 259, stock: 'In stock', tag: 'Streamlined power',
      url: 'https://tanaactivewear.com/product/tana-velocity-pro-jacket/', sizes: ['XS', 'S', 'M', 'L'],
      lead: 'Performance with a luxury finish: precise contouring and sleek seam lines for the warm-up, the match and the drive home.',
      benefits: ['Sculpted fit with body lines that shape an athletic silhouette', 'Protective neck zip guard that keeps skin comfortable', 'Hidden sleeve slot for a card or a key', 'Lightweight, breathable, sweat-wicking fabric', 'TANA reflective silver logo'],
      best: ['Court warm-ups: tennis, pickleball, badminton', 'Outdoor training and running', 'Studio-to-street layering and travel'],
      colours: [
        { name: 'Espresso', fam: 'brown', hex: '#5b3027', imgs: ['0487-11186', '0496-11195', '0499-11197', '0484-11184'] },
        { name: 'Velvet Powder', fam: 'pink', hex: '#d9a0b4', imgs: ['0365-11083', '0386-11102', '0369-11087'] },
        { name: 'Belgian Blue', fam: 'blue', hex: '#93a5bf', imgs: ['0329-11053', '0341-11061', '0356-11075'] },
        { name: 'Black', fam: 'black', hex: '#22222a', imgs: ['0392-11108', '0409-11122', '0419-11131', '0421-11133'] },
        { name: 'Albumin', fam: 'white', hex: '#ebe6dd', imgs: ['0316-11041', '0319-11044'] },
        { name: 'Graphite Ash', fam: 'grey', hex: '#75737b', imgs: ['0453-11161', '0458-11166', '0432-11144'] },
      ] },
    { id: 'motion', acts: ['training', 'court', 'studio'], soldOut: [], name: 'TANA Motion Contour Set', short: 'Motion Contour Set', price: 299, stock: '6 left', tag: 'Sleek lines, sculpted strength',
      url: 'https://tanaactivewear.com/product/tana-motion-contour-set/', sizes: ['S', 'M', 'L', 'XL'],
      lead: 'A supportive sports bra and sculpting high-rise leggings, with contour piping that follows your natural lines.',
      benefits: ['Contour piping for a streamlined silhouette', 'Medium support with racer-inspired straps', 'High-rise waistband that stays put', 'Moisture-wicking, stretch fabric for total freedom of motion', 'TANA reflective silver logo'],
      best: ['Court sports: pickleball, padel, tennis, badminton', 'High-intensity workouts and running', 'Yoga, pilates and studio training'],
      colours: [
        { name: 'Black', fam: 'black', hex: '#1c1c22', imgs: ['0508-11205', '0514-11210', '0522-11214', '0540-11227'] },
        { name: 'Pink', fam: 'pink', hex: '#f2bccb', imgs: ['0658-11307', '0664-11312', '0663-11311'] },
        { name: 'Blue', fam: 'blue', hex: '#a9cdee', imgs: ['0551-11234', '0575-11250'] },
        { name: 'White', fam: 'white', hex: '#f3f3f1', imgs: ['0585-11259', '0615-11283'] },
      ] },
    { id: 'eclipse', acts: ['studio'], soldOut: [], name: 'TANA Eclipse Flare Set', short: 'Eclipse Flare Set', price: 299, stock: '3 left', tag: 'Retro lines, modern performance',
      url: 'https://tanaactivewear.com/product/tana-eclipse-flare-set/', sizes: ['S', 'M', 'L', 'XL'],
      lead: 'Contrast piping, a flattering V-waistband and a retro flare cut. Made to stand out in the studio, on court or on the go.',
      benefits: ['Flare hem that lengthens the leg', 'V-waistband that flatters without digging in', 'Medium support sports bra for training and all-day wear', 'Contrast piping for bold definition', 'Moisture-wicking fabric'],
      best: ['Court sports warm-up and post-game', 'Yoga, pilates and barre', 'Gym-to-street styling'],
      colours: [
        { name: 'Brown', fam: 'brown', hex: '#a07a5a', imgs: ['0645574', '0654583', '0665593'] },
        { name: 'Pink', fam: 'pink', hex: '#f0b3c6', imgs: ['0525476', '0547494', '0562508', '0577523'] },
        { name: 'Black', fam: 'black', hex: '#1e2030', imgs: ['0604539', '0608543', '0611546'] },
        { name: 'Blue', fam: 'blue', hex: '#2a3a6b', imgs: ['0708632', '0715638', '0719640'] },
      ] },
    { id: 'studio', acts: ['studio'], soldOut: ['Blue|S', 'Grey|L'], name: 'TANA Studio Luxe Set', short: 'Studio Luxe Set', price: 299, stock: 'In stock', tag: 'Where luxury meets movement',
      url: 'https://tanaactivewear.com/product/tana-studio-luxe-set/', sizes: ['S', 'M', 'L', 'XL'],
      lead: 'A sculpted sports bra and contemporary flare pants with an ankle slit, crafted for women who want both function and style.',
      benefits: ['Tailored flare pants with an ankle slit for freedom of movement', 'Medium-support bra with contrast detailing', 'Soft-touch, sweat-wicking, four-way stretch', 'Made with sustainable materials', 'TANA reflective silver logo'],
      best: ['Yoga, barre, pilates and dance', 'Low to medium intensity training', 'Travel and athleisure'],
      colours: [
        { name: 'Pink', fam: 'pink', hex: '#f1b0c6', imgs: ['0238-1969', '0242-1973', '0256-1987', '0267-1998'] },
        { name: 'Black', fam: 'black', hex: '#1c1c22', imgs: ['0280-11010', '0273-11003', '0287-11017', '0296-11024'] },
        { name: 'Blue', fam: 'blue', hex: '#4f6fa8', imgs: ['0141-1888', '0150-1893'] },
        { name: 'Grey', fam: 'grey', hex: '#b9bcc2', imgs: ['0204-1936', '0220-1951'] },
      ] },
  ];
  const fabric = ['78% polyester, 22% spandex performance stretch', 'Machine wash cold with like colours', 'No bleach, tumble dry low, line dry recommended'];
  const shipping = [
    { h: 'Delivery', t: 'West Malaysia 2 to 4 business days, East Malaysia 4 to 7, international 7 to 14.' },
    { h: 'Shipping fee', t: 'RM10 in Peninsular Malaysia, RM12 in East Malaysia, free on orders over RM400.' },
    { h: 'Exchanges', t: 'Size exchanges within 7 days, unworn with tags on. Between sizes? Size up.' },
    { h: 'Payment', t: 'Visa, Mastercard, FPX online banking and selected e-wallets.' },
  ];
  /* TANA's own size guides (cm) */
  const sizes = {
    general: [['S', '76 to 84', '60 to 68', '84 to 92'], ['M', '84 to 92', '68 to 76', '92 to 100'], ['L', '92 to 100', '76 to 84', '100 to 108'], ['XL', '100 to 108', '84 to 92', '108 to 116']],
    numeric: [['4', 'XS', '76 to 81', '60 to 65', '84 to 89'], ['6', 'S', '81 to 86', '65 to 70', '89 to 94'], ['8', 'M', '86 to 91', '70 to 75', '94 to 99'], ['10', 'L', '91 to 97', '75 to 80', '99 to 104']],
    /* lower bounds used by the size finder (bust, waist, hips) */
    fit: [['XS', 76, 60, 84], ['S', 81, 65, 89], ['M', 86, 70, 94], ['L', 92, 76, 100], ['XL', 100, 84, 108]],
  };

  /* Membership: a proposal. TANA runs a free community on Reclub and gives regular players priority today. */
  const tiers = [
    { id: 'community', name: 'Community', price: 'Free', per: '', tone: 'white', lead: 'For anyone who wants to play with us.',
      perks: ['Join TANA Sports Club on Reclub', 'The week’s games on WhatsApp', 'Book any session at the listed fee', 'Invitations to social gatherings'], cta: 'Join free' },
    { id: 'member', name: 'Club Member', price: 'RM39', per: 'a month', tone: 'velvet', proposal: true, lead: 'For regulars who want first call on the courts.',
      perks: ['Priority booking on every session', 'RM5 off each session you play', '10% off TANA Activewear', 'Members’ socials and holiday games', 'A free game in your birthday month'], cta: 'Apply to join' },
    { id: 'team', name: 'Team TANA', price: 'RM89', per: 'a month', tone: 'maroon', proposal: true, lead: 'For players who want to compete in TANA colours.',
      perks: ['Everything in Club Member', 'The TANA club jersey', 'A place in the tournament squad', 'A monthly clinic with a coach', '15% off TANA Activewear'], cta: 'Apply for Team TANA' },
  ];

  /* No public reviews exist yet (no Google listing, none on Reclub). These are labelled samples that show the layout;
     the review form collects real ones, which wait on the club desk for approval. */
  const reviews = [
    { id: 's1', sample: true, stars: 5, session: 'Prestige Courtwear', text: 'The pleated skirt moves with you and the shorts underneath stay put. I play in it on Monday and wear it to coffee after.' },
    { id: 's2', sample: true, stars: 5, session: 'Velocity Pro Jacket', text: 'Fits like it was cut for me, and the sleeve pocket is perfect for a card and a key. I own it in two colours now.' },
    { id: 's3', sample: true, stars: 5, session: 'Motion Contour Set', text: 'The waistband stays up through a full padel session, and the piping is even more flattering in person.' },
    { id: 's4', sample: true, stars: 5, session: 'Friday Social Padel', text: 'Came alone on a Friday and left with a team. Fair rotations, new balls and hosts who learn your name by the second week.' },
    { id: 's5', sample: true, stars: 5, session: 'Studio Luxe Set', text: 'Soft, no see-through when I bend in pilates, and the flare with the ankle slit looks great off the mat too.' },
  ];

  /* From the club's Instagram */
  const journal = [
    { id: 'merdeka', title: 'Merdeka Padel Weekend', date: '30 and 31 August 2026', img: 'merdeka-court', imgs: ['merdeka-court', 'merdeka-court-2', 'merdeka-malaysia', 'merdeka-party'], tone: 'court',
      text: 'Two mornings of padel with our padel pals to celebrate Malaysia’s 69th Independence Day. Thank you for the peace, the unity and the safe country we call home, and thanks to our non-Malaysian friends who joined us too.',
      url: 'https://www.instagram.com/tanasportsclub/p/DctPAnVk2dJ/' },
    { id: 'tatler', title: 'Tatler Padel Series, Kuala Lumpur', date: '15 August 2026', img: 'tatler-wide', imgs: ['tatler', 'tatler-2'], tone: 'mocha',
      text: 'Another padel core memory. A day in our TANA jerseys watching quality games and cheering on friends competing in the Tatler Padel Series 2026.',
      url: 'https://www.instagram.com/tanasportsclub/p/DcFgnw6E1Zg/' },
    { id: 'gathering', title: 'TANA Social Gathering, May edition', date: '25 May 2026', img: 'gathering-court', imgs: ['gathering-court', 'gathering-bar', 'hamper', 'poster-gathering'], tone: 'velvet',
      text: 'Three hours of padel social games at De Palma Social Club, i-City, with light bites and drinks on us and no payment required. Beyond the games it was a celebration of friendship, laughter and teamwork: always about togetherness, and never leaving anyone behind. Thanks to our sponsors TANA Activewear, ELT and De Palma Social Club.',
      url: 'https://www.instagram.com/tanasportsclub/p/DZAJurLE4vW/' },
    { id: 'intermediate', title: 'You asked for intermediate-only games', date: '8 July 2026', img: 'poster-intermediate', imgs: ['poster-intermediate'], tone: 'sky',
      text: 'Club members asked for games without beginners, so we added the Intermediate Full-Set Padel nights at The Hood: full sets, first to six, new balls only.',
      url: 'https://www.instagram.com/tanasportsclub/p/DahtGdSzR-h/' },
    { id: 'americano', title: 'Social Americano Fun Game', date: '24 May 2026', img: 'poster-americano', imgs: ['poster-americano'], tone: 'ball',
      text: 'Fun before the game, competitive spirit kept high: 12 players in 6 pairs, 10 minute rounds and a final for the best two teams, with prizes waiting.',
      url: 'https://www.instagram.com/tanasportsclub/p/DYt_-_HTtO5/' },
    { id: 'pickleworld', title: 'Sunday mornings at Pickle World', date: '5 July 2026', img: 'sunday-pickle', imgs: ['sunday-pickle'], tone: 'ball',
      text: 'Great Sunday morning energy at Pickle World with our club members: new pickleball friends and a refreshing morning playing the sport we love. Want more Sunday mornings? Tell us.',
      url: 'https://www.instagram.com/tanasportsclub/reel/DaZ5xv9TNbS/' },
  ];

  const faq = {
    club: [
      { q: 'I’m new to padel or pickleball. Can I join?', a: 'Yes. Friday padel and Sunday pickleball nights are for upper beginners and intermediates, and joining the community is free. Monday Competitive Padel and the full-set games are for intermediate players and up. Not sure where you fit? Ask in the chat.' },
      { q: 'How do I book and pay?', a: 'Every session opens on Reclub. Join the list, then pay to confirm your place: the payment QR comes in the group chat, and you attach your receipt there.' },
      { q: 'What if I can’t make it?', a: 'There are no refunds within 24 hours of the game, but you are welcome to send a replacement player.' },
      { q: 'Do I need my own paddle?', a: 'Bring yours or rent one at the counter. Balls are provided, and new balls are used for padel.' },
      { q: 'Is the club only for women?', a: 'No. We play to bring more women onto the courts, with the support of the men. Everyone is welcome, and some nights, like the all-men Mexicano, have their own line-up.' },
      { q: 'Where do you play?', a: 'Mostly at Cave by PP Club off Jalan Ampang, with full-set games at The Hood in Chow Kit and special editions at venues like Pickle World and De Palma Social Club.' },
    ],
    wear: [
      { q: 'How long does delivery take?', a: 'West Malaysia 2 to 4 business days, East Malaysia 4 to 7, and international orders 7 to 14. RM10 in Peninsular Malaysia, RM12 in East Malaysia, free over RM400.' },
      { q: 'What if my size doesn’t fit?', a: 'Exchange it within 7 days of receiving it, unworn with the tags on. If you are between sizes, size up.' },
      { q: 'Can I return an item?', a: 'Defective or incorrect items within 7 days of delivery, unused and in the original packaging. Email support@tanaactivewear.com with your order number and photos. Sale items are final unless faulty.' },
      { q: 'How do I care for my TANA pieces?', a: 'Gentle cold wash, no bleach or fabric softener, hang to dry, and don’t iron over the logo.' },
    ],
  };

  const activities = { court: 'Court', training: 'Training', studio: 'Studio', layers: 'Layers' };
  const families = { pink: 'Pinks', blue: 'Blues', black: 'Blacks', brown: 'Browns', white: 'Whites', grey: 'Greys' };
  TS.data = { brand, founder, activities, families, stats, venues, sessions, rules, steps, products, fabric, shipping, sizes, tiers, reviews, journal, faq };

  TS.session = (id) => sessions.find((s) => s.id === id);
  TS.product = (id) => products.find((p) => p.id === id);
  TS.venue = (id) => venues[id];
  TS.kit = (code) => TS.img('kit/' + code + '.webp');
  TS.club = (name) => TS.img('club/' + name + '.webp');
  /* Days until the next game, for "in 5 days" style labels */
  TS.daysUntil = (iso) => Math.round((TS.fromIso(iso) - TS.today()) / 86400000);
})();
