import { approachById, subjectById, TERMS } from './curriculum.js';
import { uid } from './utils.js';

// ---------------------------------------------------------------------------
// Offline lesson generator
// ---------------------------------------------------------------------------
// This is intentionally a real, useful fallback rather than lorem ipsum: it
// builds a pedagogically sequenced draft that a teacher can edit. AI mode
// replaces these generic prompts with topic-specific content.
// ---------------------------------------------------------------------------

const SUBJECT_LENS = {
  science: {
    contextEn: 'a local ecosystem, a weather event, or a health habit at home',
    contextFil: 'isang lokal na ekosistema, lagay ng panahon, o gawi sa kalusugan sa tahanan',
    exampleEn: 'a school garden, a nearby creek, or the canteen',
    exampleFil: 'hardin ng paaralan, malapit na ilog, o kantina',
    thinkEn: 'What evidence can we observe?',
    thinkFil: 'Anong ebidensya ang nakikita natin?',
  },
  math: {
    contextEn: 'jeepney fares, market prices, or a barangay budget',
    contextFil: 'pamasahe sa jeep, presyo sa palengke, o badyet ng barangay',
    exampleEn: 'a sari-sari store receipt or a family budget',
    exampleFil: 'resibo ng sari-sari store o badyet ng pamilya',
    thinkEn: 'What pattern or relationship do you notice?',
    thinkFil: 'Anong pattern o ugnayan ang napapansin mo?',
  },
  english: {
    contextEn: 'a local story, a news article, or a speech from your community',
    contextFil: 'lokal na kuwento, balita, o talumpati mula sa komunidad',
    exampleEn: 'a barangay announcement or a letter to the editor',
    exampleFil: 'anunsyo ng barangay o liham sa editor',
    thinkEn: 'What does the text say, and what does it mean?',
    thinkFil: 'Ano ang sinasabi ng teksto, at ano ang kahulugan nito?',
  },
  filipino: {
    contextEn: 'a folk song, a poem, or a local news story',
    contextFil: 'awiting-bayan, tula, o balitang lokal',
    exampleEn: 'a kundiman, a spoken-word piece, or a barangay bulletin',
    exampleFil: 'kundiman, spoken word, o paskil ng barangay',
    thinkEn: 'What message does the text want to share?',
    thinkFil: 'Anong mensahe ang nais ipahatid ng teksto?',
  },
  'araling-panlipunan': {
    contextEn: 'your barangay’s history, local governance, or a current community issue',
    contextFil: 'kasaysayan ng barangay, lokal na pamamahala, o isyung panlipunan',
    exampleEn: 'a barangay ordinance, a community map, or an oral history',
    exampleFil: 'ordinansa ng barangay, mapa ng komunidad, o oral history',
    thinkEn: 'Whose voices are heard, and whose are missing?',
    thinkFil: 'Kaninong boses ang naririnig, at kanino ang kulang?',
  },
  tle: {
    contextEn: 'a small home-based business, a kitchen task, or a repair job',
    contextFil: 'maliit na negosyo sa bahay, gawain sa kusina, o pagkukumpuni',
    exampleEn: 'a family food business or the school workshop',
    exampleFil: 'negosyong pagkain ng pamilya o workshop ng paaralan',
    thinkEn: 'What steps and safety practices matter here?',
    thinkFil: 'Anong mga hakbang at kasanayan sa kaligtasan ang mahalaga?',
  },
  mapeh: {
    contextEn: 'a local festival, a folk dance, a sport, or a health routine',
    contextFil: 'pista, katutubong sayaw, isport, o gawi para sa kalusugan',
    exampleEn: 'a barangay fiesta performance or the school covered court',
    exampleFil: 'presentasyon sa pista ng barangay o covered court ng paaralan',
    thinkEn: 'What do you notice in the performance or practice?',
    thinkFil: 'Ano ang napapansin mo sa pagtatanghal o pagsasanay?',
  },
  esp: {
    contextEn: 'a family decision, a friendship problem, or a community concern',
    contextFil: 'desisyon sa pamilya, problema sa pagkakaibigan, o alalahanin sa komunidad',
    exampleEn: 'a family conversation or a barangay cleanup',
    exampleFil: 'usapan sa pamilya o paglilinis ng barangay',
    thinkEn: 'What is the right thing to do, and why?',
    thinkFil: 'Ano ang tamang gawin, at bakit?',
  },
  ict: {
    contextEn: 'a school spreadsheet, an online form, or a responsible social media habit',
    contextFil: 'spreadsheet ng paaralan, online form, o responsableng gawi sa social media',
    exampleEn: 'the computer laboratory or a family phone',
    exampleFil: 'computer laboratory o telepono ng pamilya',
    thinkEn: 'What does the tool do, and who could be affected?',
    thinkFil: 'Ano ang ginagawa ng tool, at sino ang maaaring maapektuhan?',
  },
  research: {
    contextEn: 'a school survey, a community observation, or a credible news source',
    contextFil: 'survey sa paaralan, obserbasyon sa komunidad, o mapagkakatiwalaang balita',
    exampleEn: 'a short learner survey or a barangay record',
    exampleFil: 'maikling survey ng mag-aaral o talaan ng barangay',
    thinkEn: 'How do we know that the source is credible?',
    thinkFil: 'Paano natin malalaman na mapagkakatiwalaan ang pinagmulan?',
  },
  other: {
    contextEn: 'a familiar situation at home, in school, or in the barangay',
    contextFil: 'pamilyar na sitwasyon sa bahay, paaralan, o barangay',
    exampleEn: 'a daily routine or a community event',
    exampleFil: 'pang-araw-araw na gawain o kaganapan sa komunidad',
    thinkEn: 'What do you already know, and what do you still need to find out?',
    thinkFil: 'Ano ang alam mo na, at ano pa ang kailangang alamin?',
  },
};

function normalizedInput(input = {}) {
  const subject = subjectById(input.subject);
  const approach = approachById(input.approach);
  const gradeLevel = Number(input.gradeLevel) || 10;
  const term = input.term || 'term1';
  const termData = TERMS.find((t) => t.id === term) || TERMS[0];
  const quarter = termData.id === 'term1' ? 1 : termData.id === 'term2' ? 2 : 4;
  const slideCount = Math.min(20, Math.max(8, Number(input.slideCount) || 12));
  const language = ['en', 'fil', 'bilingual'].includes(input.language) ? input.language : 'en';
  return {
    topic: String(input.topic || 'Untitled lesson').trim(),
    subject,
    subjectId: subject.id,
    approach,
    approachId: approach.id,
    gradeLevel,
    term,
    termData,
    quarter,
    slideCount,
    language,
    includeQuiz: input.includeQuiz !== false,
    competencies: String(input.competencies || '').trim(),
    themeId: input.themeId || 'sampaguita',
    teacherName: String(input.teacherName || '').trim(),
    schoolName: String(input.schoolName || '').trim(),
    region: String(input.region || '').trim(),
    lens: SUBJECT_LENS[subject.id] || SUBJECT_LENS.other,
  };
}

function makeContext(input) {
  const ctx = normalizedInput(input);
  const fil = ctx.language === 'fil';
  const tx = (en, filText) => (fil ? filText : en);
  const note = (en, filText) => {
    if (ctx.language === 'bilingual') {
      return `${en}\n\nSabihin sa Filipino: ${filText}`;
    }
    return fil ? filText : en;
  };
  return { ...ctx, tx, note, fil };
}

function slide(layout, title, subtitle, bullets, notes) {
  return { layout, title, subtitle: subtitle || '', bullets: bullets || [], notes: notes || '' };
}

function beat(order, priority, data, forced = false) {
  return { order, priority, forced, slide: data };
}

function section(ctx, order, priority, name, filName, purposeEn, purposeFil) {
  return beat(
    order,
    priority,
    slide(
      'section',
      ctx.tx(name, filName),
      ctx.tx(purposeEn, purposeFil),
      [],
      ctx.note(
        `Transition slide. Say: “${purposeEn}” Give learners a 10-second brain break before the next task.`,
        `Slide na pantulong. Sabihin: “${purposeFil}” Bigyan ang mga mag-aaral ng 10 segundong pahinga bago ang susunod na gawain.`
      )
    )
  );
}

function commonBeats(ctx) {
  const { topic, subject, gradeLevel, quarter, approach, lens } = ctx;
  const objectives = [
    ctx.tx(
      `Explain the key ideas of ${topic} in your own words.`,
      `Ipaliwanag ang mga pangunahing ideya ng ${topic} sa sariling salita.`
    ),
    ctx.tx(
      `Connect ${topic} to a real example from our community.`,
      `Iugnay ang ${topic} sa isang tunay na halimbawa mula sa ating komunidad.`
    ),
    ctx.tx(
      `Use ${topic} to respond to a real-life situation.`,
      `Gamitin ang ${topic} sa pagtugon sa isang tunay na sitwasyon.`
    ),
  ];

  return [
    beat(
      10,
      1000,
      slide(
        'title',
        topic,
        ctx.tx(
          `A Grade ${gradeLevel} ${subject.label} lesson • Quarter ${quarter}`,
          `Aralin sa ${subject.label} para sa Baitang ${gradeLevel} • Ika-${quarter} Markahan`
        ),
        [],
        ctx.note(
          `Welcome the class. Say the lesson title and connect it to something learners already know. Ask one warm-up question and take two quick answers. (2–3 min)`,
          `Batiin ang klase. Sabihin ang pamagat ng aralin at iugnay ito sa alam na ng mga mag-aaral. Magtanong ng isang panimulang tanong at tumanggap ng dalawang sagot. (2–3 min)`
        )
      ),
      true
    ),
    beat(
      20,
      990,
      slide(
        'objectives',
        ctx.tx('Learning Objectives', 'Mga Layunin sa Aralin'),
        ctx.tx(
          'At the end of this lesson, learners can:',
          'Sa pagtatapos ng aralin, kayang-kaya ng mga mag-aaral na:'
        ),
        objectives,
        ctx.note(
          'Read each objective aloud and unpack unfamiliar words. Ask learners to rate their confidence from 1 to 3 on each one. (3 min)',
          'Basahin ang bawat layunin at ipaliwanag ang mahihirap na salita. Ipa-rate sa mga mag-aaral ang kanilang kumpiyansa mula 1 hanggang 3. (3 min)'
        )
      ),
      true
    ),
    beat(
      150,
      888,
      slide(
        'quiz',
        ctx.tx(
          `Which statement best describes a strong explanation of ${topic}?`,
          `Alin ang pinakamahusay na paglalarawan ng matibay na paliwanag tungkol sa ${topic}?`
        ),
        ctx.tx('Quick check • Choose one', 'Mabilisang pagtataya • Pumili ng isa'),
        [
          ctx.tx('It repeats the definition word for word.', 'Inuulit ang depinisyon nang salita-para-salita.'),
          ctx.tx(
            'It explains the idea, gives an example, and connects it to real life.',
            'Ipinapaliwanag ang ideya, nagbibigay ng halimbawa, at iniuugnay ito sa tunay na buhay.'
          ),
          ctx.tx('It lists unrelated facts.', 'Naglilista ng mga fact na walang kaugnayan.'),
          ctx.tx('It uses big words without meaning.', 'Gumagamit ng malalim na salita na walang kahulugan.'),
        ],
        ctx.note(
          'Answer: B. Ask two learners to justify their choice. Emphasize that a strong explanation includes an example and a real-life connection, not just memorized words. (3 min)',
          'Sagot: B. Ipatwiran ng dalawang mag-aaral ang kanilang pinili. Bigyang-diin na ang matibay na paliwanag ay may halimbawa at kaugnayan sa tunay na buhay, hindi lamang memoryadong salita. (3 min)'
        )
      )
    ),
    beat(
      160,
      886,
      slide(
        'quiz',
        ctx.tx(
          `What should you do when an example of ${topic} does not fit the idea?`,
          `Ano ang dapat gawin kapag ang halimbawa ng ${topic} ay hindi tugma sa ideya?`
        ),
        ctx.tx('Quick check • Choose one', 'Mabilisang pagtataya • Pumili ng isa'),
        [
          ctx.tx('Ignore the mismatch.', 'Balewalain ang hindi pagkakatugma.'),
          ctx.tx('Change the definition so the example fits.', 'Baguhin ang depinisyon para tumugma ang halimbawa.'),
          ctx.tx('Check the evidence and revise the explanation.', 'Suriin ang ebidensya at baguhin ang paliwanag.'),
          ctx.tx('Memorize the example anyway.', 'Isaulo pa rin ang halimbawa.'),
        ],
        ctx.note(
          'Answer: C. Explain that good learners compare evidence with ideas and revise their thinking. Replace this item with a content-specific case once learners are ready. (3 min)',
          'Sagot: C. Ipaliwanag na inihahambing ng mahusay na mag-aaral ang ebidensya sa ideya at binabago ang pag-iisip. Palitan ito ng case na may kinalaman sa aralin kapag handa na ang mga mag-aaral. (3 min)'
        )
      )
    ),
    beat(
      170,
      970,
      slide(
        'summary',
        ctx.tx('Key Takeaways', 'Mga Mahalagang Natutuhan'),
        ctx.tx('Use the 3–2–1 routine to close the lesson.', 'Gamitin ang 3–2–1 routine sa pagtatapos ng aralin.'),
        [
          ctx.tx(
            `Big idea: ${topic} connects key ideas to real situations.`,
            `Malaking ideya: iniuugnay ng ${topic} ang mahahalagang ideya sa tunay na sitwasyon.`
          ),
          ctx.tx(
            'You practiced explaining, giving evidence, and applying what you learned.',
            'Nagsanay ka sa pagpapaliwanag, pagbibigay ng ebidensya, at paggamit ng natutuhan.'
          ),
          ctx.tx(
            'Keep one question about ${topic} for our next lesson.',
            'Magtabi ng isang tanong tungkol sa ${topic} para sa susunod na aralin.'
          ),
        ],
        ctx.note(
          'Ask learners to write 3 things they learned, 2 examples they can use, and 1 question they still have. Collect the exit slips. (4 min)',
          'Ipasulat sa mga mag-aaral ang 3 bagay na natutuhan, 2 halimbawang magagamit, at 1 tanong na natitira. Kolektahin ang exit slips. (4 min)'
        )
      ),
      true
    ),
    beat(
      180,
      980,
      slide(
        'closing',
        ctx.tx('Salamat!', 'Salamat!'),
        ctx.tx(
          `Great work today. Bring one real-life example of ${topic} next meeting.`,
          `Magaling ang trabaho ngayon. Magdala ng isang tunay na halimbawa ng ${topic} sa susunod na pagkikita.`
        ),
        [],
        ctx.note(
          `Close with a positive note. Give the assignment: observe one example of ${topic} at home or in the barangay and write three sentences about it. Remind learners of the next meeting’s focus. (2 min)`,
          `Magtapos nang positibo. Ibigay ang takdang-aralin: magmasid ng isang halimbawa ng ${topic} sa bahay o barangay at magsulat ng tatlong pangungusap tungkol dito. Ipapaalala ang pokus ng susunod na pagkikita. (2 min)`
        )
      ),
      true
    ),
  ].map((item) => ({ ...item, slide: { ...item.slide, approach: approach.short } }));
}

function bigIdeaBeat(ctx, order) {
  const { topic, lens } = ctx;
  return beat(
    order,
    950,
    slide(
      'content',
      ctx.tx(`Big idea: ${topic}`, `Malaking ideya: ${topic}`),
      ctx.tx('One idea, many connections.', 'Isang ideya, maraming ugnayan.'),
      [
        ctx.tx(
          `${topic} is a set of connected ideas, not just one definition to memorize.`,
          `Ang ${topic} ay isang pangkat ng magkakaugnay na ideya, hindi lamang isang depinisyon na dapat tandaan.`
        ),
        ctx.tx(
          `We can see it in ${lens.contextEn}.`,
          `Nakikita natin ito sa ${lens.contextFil}.`
        ),
        ctx.tx(
          'The goal is to explain it, give an example, and use it in a new situation.',
          'Ang layunin ay ipaliwanag ito, magbigay ng halimbawa, at gamitin ito sa bagong sitwasyon.'
        ),
      ],
      ctx.note(
        `Write the central idea on the board. Give learners 30 seconds to talk to a seatmate, then collect two responses. Ask: ${lens.thinkEn} Correct only misconceptions that block understanding. (6 min)`,
        `Isulat ang pangunahing ideya sa pisara. Bigyan ang mga mag-aaral ng 30 segundong usapan sa katabi, pagkatapos tumanggap ng dalawang sagot. Itanong: ${lens.thinkFil} Itama lamang ang mga maling pag-unawa na humahadlang sa pagkaunawa. (6 min)`
      )
    )
  );
}

function partsBeat(ctx, order) {
  const { topic } = ctx;
  return beat(
    order,
    930,
    slide(
      'content',
      ctx.tx(`The parts of ${topic}`, `Ang mga bahagi ng ${topic}`),
      ctx.tx('Break the big idea into smaller pieces.', 'Hatiin ang malaking ideya sa maliliit na bahagi.'),
      [
        ctx.tx(
          `Identify the important parts, steps, or elements of ${topic}.`,
          `Tukuyin ang mahahalagang bahagi, hakbang, o elemento ng ${topic}.`
        ),
        ctx.tx('Describe what each part does or why it matters.', 'Ilarawan ang ginagawa ng bawat bahagi o bakit ito mahalaga.'),
        ctx.tx('Show how the parts connect to form the whole.', 'Ipakita kung paano nag-uugnay ang mga bahagi upang mabuo ang kabuuan.'),
      ],
      ctx.note(
        'Draw a simple organizer on the board: parts in boxes, arrows for connections. Have learners copy it and add one example beside each part. Walk around and check for missing connections. (7 min)',
        'Gumuhit ng simpleng organizer sa pisara: mga bahagi sa kahon, arrow para sa ugnayan. Ipakopya at ipadagdag ang isang halimbawa sa tabi ng bawat bahagi. Maglibot at tingnan ang mga kulang na ugnayan. (7 min)'
      )
    )
  );
}

function processBeat(ctx, order) {
  const { topic, lens } = ctx;
  return beat(
    order,
    900,
    slide(
      'content',
      ctx.tx('How it works: a closer look', 'Paano ito gumagana: mas malapit na pagtingin'),
      ctx.tx('Walk through one complete example.', 'Suriin ang isang kumpletong halimbawa.'),
      [
        ctx.tx(
          `Start with a familiar situation: ${lens.contextEn}.`,
          `Magsimula sa pamilyar na sitwasyon: ${lens.contextFil}.`
        ),
        ctx.tx(
          `Trace how ${topic} appears in that situation, step by step.`,
          `Sundan kung paano lumilitaw ang ${topic} sa sitwasyong iyon, hakbang-hakbang.`
        ),
        ctx.tx('Pause and ask: What happens next? What evidence supports that?', 'Huminto at itanong: Ano ang susunod na mangyayari? Anong ebidensya ang sumusuporta dito?'),
      ],
      ctx.note(
        `Use ${lens.exampleEn} as your running example. Model the thinking aloud. Pause after each step and ask learners to predict the next one. Finish by asking a learner to retell the process in their own words. (8 min)`,
        `Gamitin ang ${lens.exampleFil} bilang halimbawa sa buong aralin. Isipin nang malakas ang proseso. Huminto pagkatapos ng bawat hakbang at ipahula ang susunod. Tapusin sa pagpapasalaysay muli ng isang mag-aaral sa sariling salita. (8 min)`
      )
    )
  );
}

function misconceptionBeat(ctx, order) {
  const { topic } = ctx;
  return beat(
    order,
    850,
    slide(
      'content',
      ctx.tx('A common misconception', 'Isang karaniwang maling akala'),
      ctx.tx('Name it, check it, replace it.', 'Pangalanan, suriin, palitan.'),
      [
        ctx.tx(
          `Myth: ${topic} only matters inside the classroom.`,
          `Mito: mahalaga lamang ang ${topic} sa loob ng silid-aralan.`
        ),
        ctx.tx(
          'Fact: it appears in real decisions and everyday experiences.',
          'Katotohanan: lumilitaw ito sa tunay na desisyon at pang-araw-araw na karanasan.'
        ),
        ctx.tx('Ask: Where do you see it outside school?', 'Tanong: Saan mo ito nakikita sa labas ng paaralan?'),
      ],
      ctx.note(
        'Ask learners to vote: agree, disagree, or not sure. Let two learners explain their vote before revealing the fact. This makes the misconception visible and safe to discuss. (5 min)',
        'Ipasuri sa mga mag-aaral: sang-ayon, hindi sang-ayon, o hindi sigurado. Ipaipaliwanag ang boto ng dalawa bago ihayag ang katotohanan. Sa ganitong paraan nagiging lantad at ligtas pag-usapan ang maling akala. (5 min)'
      )
    )
  );
}

function realWorldBeat(ctx, order) {
  const { topic, lens } = ctx;
  return beat(
    order,
    925,
    slide(
      'activity',
      ctx.tx('Real-world challenge', 'Hamon sa tunay na buhay'),
      ctx.tx('Work in groups of three. You have 8 minutes.', 'Magtrabaho nang tigtatatlo. May 8 minuto kayo.'),
      [
        ctx.tx(
          `Scenario: a family or barangay faces a situation involving ${topic}.`,
          `Sitwasyon: may hinaharap na sitwasyon ang isang pamilya o barangay na may kaugnayan sa ${topic}.`
        ),
        ctx.tx(
          `Use what you learned about ${lens.contextEn} to propose one practical response.`,
          `Gamitin ang natutuhan tungkol sa ${lens.contextFil} upang magmungkahi ng isang praktikal na tugon.`
        ),
        ctx.tx('Present your idea in 2 minutes and explain your evidence.', 'Ipaliwanag ang ideya sa loob ng 2 minuto at ipaliwanag ang ebidensya.'),
      ],
      ctx.note(
        'Assign roles: facilitator, recorder, reporter. Give a simple rubric on the board: clear idea (2), real evidence (2), practical response (2). After presentations, ask one listening group to name a strength and one question. (12 min)',
        'Magtalaga ng tungkulin: facilitator, tagatala, reporter. Maglagay ng simpleng rubric sa pisara: malinaw na ideya (2), tunay na ebidensya (2), praktikal na tugon (2). Pagkatapos ng presentasyon, magpatukoy ng isang lakas at isang tanong sa nakinig na grupo. (12 min)'
      )
    )
  );
}

function assessmentBeat(ctx, order) {
  const { topic } = ctx;
  return beat(
    order,
    940,
    slide(
      'assessment',
      ctx.tx('Check for understanding', 'Suriin ang pagkaunawa'),
      ctx.tx('Answer on a half-sheet of paper. (5 minutes)', 'Sagutin sa kalahating papel. (5 minuto)'),
      [
        ctx.tx(
          `Explain ${topic} in your own words using one example.`,
          `Ipaliwanag ang ${topic} sa sariling salita gamit ang isang halimbawa.`
        ),
        ctx.tx(
          'Compare two examples. Which one works better, and why?',
          'Ihambing ang dalawang halimbawa. Alin ang mas mahusay, at bakit?'
        ),
        ctx.tx(
          `What is one question you still have about ${topic}?`,
          `Anong isang tanong ang natitira mo tungkol sa ${topic}?`
        ),
      ],
      ctx.note(
        'Quick rubric: 3 points = clear explanation + accurate example + reasoning; 2 points = two of three; 1 point = partial idea. Use the last question to plan reteaching. Common misconception to watch for: learners name an example without explaining the connection. (6 min)',
        'Mabilisang rubric: 3 puntos = malinaw na paliwanag + tamang halimbawa + pangangatwiran; 2 puntos = dalawa sa tatlo; 1 puntos = bahagyang ideya. Gamitin ang huling tanong sa pagpaplano ng reteaching. Maling akalang dapat bantayan: nagbibigay ng halimbawa nang hindi ipinapaliwanag ang ugnayan. (6 min)'
      )
    )
  );
}

function engageBeat(ctx, order) {
  const { topic, lens } = ctx;
  return beat(
    order,
    880,
    slide(
      'activity',
      ctx.tx('Kumustahan: what do you already know?', 'Kumustahan: ano na ang alam mo?'),
      ctx.tx('Talk with a seatmate for 2 minutes.', 'Makipag-usap sa katabi sa loob ng 2 minuto.'),
      [
        ctx.tx(
          `Look at the prompt or object your teacher shows. How is it connected to ${topic}?`,
          `Tingnan ang ipinakita ng guro. Paano ito kaugnay ng ${topic}?`
        ),
        ctx.tx(`Start with: “I notice… I wonder…”`, `Simulan sa: “Napapansin ko… Nagtataka ako…”`),
        ctx.tx(`Be ready to share one idea you are not sure about.`, 'Maghanda na ibahagi ang isang ideyang hindi ka pa sigurado.'),
      ],
      ctx.note(
        `Show a photo, object, or short scenario from ${lens.exampleEn}. Do not correct answers yet — write 3–5 learner ideas on the board. Return to these ideas during the Explain phase. (5 min)`,
        `Magpakita ng larawan, bagay, o maikling sitwasyon mula sa ${lens.exampleFil}. Huwag pang itama ang mga sagot — isulat ang 3–5 ideya sa pisara. Balikan ang mga ito sa Explain phase. (5 min)`
      )
    )
  );
}

function exploreBeat(ctx, order) {
  const { topic, lens } = ctx;
  return beat(
    order,
    860,
    slide(
      'activity',
      ctx.tx('Hands-on exploration', 'Paggalaw at pagtuklas'),
      ctx.tx('Groups of three • 10 minutes • One output per group', 'Tigtatatlo • 10 minuto • Isang output bawat grupo'),
      [
        ctx.tx(
          `Get one real example or short case connected to ${topic}.`,
          `Kumuha ng isang tunay na halimbawa o maikling case na kaugnay ng ${topic}.`
        ),
        ctx.tx('List what you observe, what it means, and one question you still have.', 'Ilista ang napapansin, ang kahulugan nito, at isang tanong na natitira.'),
        ctx.tx('Choose one sentence your reporter will share with the class.', 'Pumili ng isang pangungusap na ibabahagi ng reporter sa klase.'),
      ],
      ctx.note(
        `Prepare one short case per group using ${lens.exampleEn}. Set a visible timer. Monitor for groups that list observations without interpretation. After 10 minutes, two groups report; compare similarities and differences. (12 min)`,
        `Maghanda ng isang maikling case bawat grupo gamit ang ${lens.exampleFil}. Maglagay ng timer. Bantayan ang mga grupong naglilista ng obserbasyon nang walang interpretasyon. Pagkatapos ng 10 minuto, mag-ulat ang dalawang grupo; ihambing ang pagkakapareho at pagkakaiba. (12 min)`
      )
    )
  );
}

function thinkPairShareBeat(ctx, order) {
  const { topic, lens } = ctx;
  return beat(
    order,
    720,
    slide(
      'activity',
      ctx.tx('Think–Pair–Share', 'Isip–Kapitbahay–Ibahagi'),
      ctx.tx('Move from your own answer to a shared answer.', 'Mula sa sariling sagot patungo sa pinagsamang sagot.'),
      [
        ctx.tx(`Think (1 min): ${lens.thinkEn}`, `Isip (1 min): ${lens.thinkFil}`),
        ctx.tx('Pair (2 min): explain your answer and listen for one difference.', 'Kapitbahay (2 min): ipaliwanag ang sagot at makinig ng isang pagkakaiba.'),
        ctx.tx('Share (3 min): report one idea and one question.', 'Ibahagi (3 min): iulat ang isang ideya at isang tanong.'),
      ],
      ctx.note(
        `Use a visible timer. Sentence frames: “I think ${topic} is… because…” and “My partner’s idea made me rethink…”. Listen for reasoning, not just answers. (6 min)`,
        `Gumamit ng timer. Sentence frames: “Sa tingin ko ang ${topic} ay… dahil…” at “Nagpabago sa isip ko ang ideya ng katabi ko…”. Pakinggan ang pangangatwiran, hindi lamang ang sagot. (6 min)`
      )
    )
  );
}

function analysisBeat(ctx, order) {
  const { topic, lens } = ctx;
  return beat(
    order,
    930,
    slide(
      'content',
      ctx.tx('Let’s analyze', 'Suriin natin'),
      ctx.tx('Look for patterns, causes, and connections.', 'Hanapin ang pattern, sanhi, at ugnayan.'),
      [
        ctx.tx(`What patterns do you notice in the examples of ${topic}?`, `Anong pattern ang napapansin mo sa mga halimbawa ng ${topic}?`),
        ctx.tx(`What caused the result you observed? ${lens.thinkEn}`, `Ano ang naging sanhi ng resulta? ${lens.thinkFil}`),
        ctx.tx('Which idea from the activity can you explain, and which still confuses you?', 'Aling ideya mula sa gawain ang kaya mong ipaliwanag, at alin ang nakakalito pa?'),
      ],
      ctx.note(
        'Chart learner observations on the board. Group similar ideas, then ask: “What do these examples have in common?” Guide learners from description to explanation. (7 min)',
        'Ilista sa pisara ang obserbasyon ng mga mag-aaral. Pagsama-samahin ang magkatulad na ideya, pagkatapos itanong: “Ano ang pagkakapareho ng mga halimbawang ito?” Gabayan ang mga mag-aaral mula sa paglalarawan patungo sa pagpapaliwanag. (7 min)'
      )
    )
  );
}

function build5e(ctx) {
  return [
    ...commonBeats(ctx),
    section(ctx, 30, 900, 'Engage', 'Pukawin', 'Hook learners with a local question.', 'Pukawin ang interes sa isang lokal na tanong.'),
    engageBeat(ctx, 40),
    section(ctx, 50, 870, 'Explore', 'Tuklasin', 'Investigate before the teacher explains.', 'Mag-imbestiga bago magpaliwanag ang guro.'),
    exploreBeat(ctx, 60),
    section(ctx, 70, 750, 'Explain', 'Ipaliwanag', 'Connect observations to the big idea.', 'Iugnay ang obserbasyon sa malaking ideya.'),
    bigIdeaBeat(ctx, 80),
    partsBeat(ctx, 90),
    processBeat(ctx, 100),
    misconceptionBeat(ctx, 110),
    thinkPairShareBeat(ctx, 120),
    section(ctx, 130, 690, 'Elaborate', 'Palawakin', 'Apply the idea to a new situation.', 'Ilapat ang ideya sa bagong sitwasyon.'),
    realWorldBeat(ctx, 140),
    section(ctx, 145, 680, 'Evaluate', 'Tayahin', 'Check what learners can do on their own.', 'Suriin ang kaya ng mga mag-aaral nang mag-isa.'),
    assessmentBeat(ctx, 155),
  ];
}

function build4as(ctx) {
  return [
    ...commonBeats(ctx),
    section(ctx, 30, 900, 'Activity', 'Gawain', 'Start with a hands-on experience.', 'Magsimula sa karanasang ginagawa.'),
    engageBeat(ctx, 40),
    exploreBeat(ctx, 50),
    section(ctx, 60, 870, 'Analysis', 'Pagsusuri', 'Turn experience into questions and patterns.', 'Gawing tanong at pattern ang karanasan.'),
    analysisBeat(ctx, 70),
    section(ctx, 80, 750, 'Abstraction', 'Abstraksyon', 'Name the concept and explain it clearly.', 'Pangalanan ang konsepto at ipaliwanag ito nang malinaw.'),
    bigIdeaBeat(ctx, 90),
    partsBeat(ctx, 100),
    processBeat(ctx, 110),
    misconceptionBeat(ctx, 120),
    section(ctx, 130, 690, 'Application', 'Aplikasyon', 'Use the concept in a real situation.', 'Gamitin ang konsepto sa tunay na sitwasyon.'),
    realWorldBeat(ctx, 140),
    assessmentBeat(ctx, 150),
  ];
}

function buildDirect(ctx) {
  return [
    ...commonBeats(ctx),
    section(ctx, 30, 900, 'Motivation', 'Pagganyak', 'Show why the lesson matters today.', 'Ipakita kung bakit mahalaga ang aralin ngayon.'),
    engageBeat(ctx, 40),
    section(ctx, 50, 870, 'Lesson proper', 'Aralin', 'Model the skill, then explain the reasoning.', 'Ipakita ang kasanayan, pagkatapos ipaliwanag ang pangangatwiran.'),
    bigIdeaBeat(ctx, 60),
    partsBeat(ctx, 70),
    processBeat(ctx, 80),
    misconceptionBeat(ctx, 90),
    section(ctx, 100, 760, 'Guided practice', 'Gabay na pagsasanay', 'Practice together with feedback.', 'Magsanay nang sabay na may feedback.'),
    thinkPairShareBeat(ctx, 110),
    section(ctx, 120, 740, 'Independent practice', 'Malayang pagsasanay', 'Practice alone so you can check understanding.', 'Magsanay nang mag-isa upang masuri ang pagkaunawa.'),
    realWorldBeat(ctx, 130),
    assessmentBeat(ctx, 140),
  ];
}

function buildInquiry(ctx) {
  const question =
    ctx.language === 'fil'
      ? `Paano nakakaapekto ang ${ctx.topic} sa ating pang-araw-araw na buhay?`
      : `How does ${ctx.topic} shape our daily life?`;
  return [
    ...commonBeats(ctx),
    beat(
      30,
      930,
      slide(
        'quote',
        question,
        ctx.tx('Write your first answer. Revisit it at the end of the lesson.', 'Isulat ang unang sagot. Balikan ito sa dulo ng aralin.'),
        [],
        ctx.note(
          'Give learners 2 minutes to write a private first answer. Do not discuss yet. Collect two sticky notes or ask two volunteers. Say that the class will revisit this question at the end. (4 min)',
          'Bigyan ang mga mag-aaral ng 2 minuto upang magsulat ng sariling unang sagot. Huwag pang talakayin. Kolektahin ang dalawang sticky note o tumanggap ng dalawang boluntaryo. Sabihing babalikan ang tanong sa dulo ng aralin. (4 min)'
        )
      )
    ),
    section(ctx, 40, 900, 'Investigate', 'Imbestigahan', 'Gather clues before making a claim.', 'Mangalap ng pahiwatig bago magbigay ng pahayag.'),
    exploreBeat(ctx, 50),
    processBeat(ctx, 60),
    section(ctx, 70, 870, 'Analyze', 'Suriin', 'Compare findings and weigh the evidence.', 'Ihambing ang natuklasan at timbangin ang ebidensya.'),
    analysisBeat(ctx, 80),
    thinkPairShareBeat(ctx, 90),
    section(ctx, 100, 750, 'Explain', 'Ipaliwanag', 'Build a claim supported by evidence.', 'Bumuo ng pahayag na may ebidensya.'),
    bigIdeaBeat(ctx, 110),
    partsBeat(ctx, 120),
    section(ctx, 130, 700, 'Extend', 'Palawakin', 'Apply the question to a new context.', 'Ilapat ang tanong sa bagong konteksto.'),
    realWorldBeat(ctx, 140),
    assessmentBeat(ctx, 150),
  ];
}

function buildDifferentiated(ctx) {
  return [
    ...commonBeats(ctx),
    beat(
      30,
      945,
      slide(
        'assessment',
        ctx.tx('Pre-assessment', 'Paunang pagtataya'),
        ctx.tx('Show what you already know. This is not graded.', 'Ipakita ang alam mo na. Hindi ito naka-grado.'),
        [
          ctx.tx(`What is one thing you already know about ${ctx.topic}?`, `Ano ang isang bagay na alam mo na tungkol sa ${ctx.topic}?`),
          ctx.tx('What part feels confusing or unfamiliar?', 'Aling bahagi ang nakakalito o hindi pamilyar?'),
          ctx.tx('Which example from home, school, or barangay comes to mind?', 'Anong halimbawa mula sa bahay, paaralan, o barangay ang pumapasok sa isip mo?'),
        ],
        ctx.note(
          'Use three quick prompts on a half-sheet. Sort responses into three groups: ready for a challenge, ready for core work, needs support. Do not announce the groups. (6 min)',
          'Gumamit ng tatlong mabilisang tanong sa kalahating papel. Pagpangkat-pangkatin ang sagot: handa sa hamon, handa sa core work, kailangan ng suporta. Huwag ipahayag ang pagpapangkat. (6 min)'
        )
      )
    ),
    section(ctx, 40, 900, 'Mini-lesson', 'Maliit na aralin', 'Learn the idea everyone needs.', 'Alamin ang ideyang kailangan ng lahat.'),
    bigIdeaBeat(ctx, 50),
    partsBeat(ctx, 60),
    processBeat(ctx, 70),
    misconceptionBeat(ctx, 80),
    section(ctx, 90, 880, 'Tiered tasks', 'Iba-ibang antas ng gawain', 'Choose the task that stretches you just enough.', 'Piliin ang gawaing sapat ang hamon para sa iyo.'),
    beat(
      100,
      870,
      slide(
        'activity',
        ctx.tx('Support task', 'Gawaing may suporta'),
        ctx.tx('Use the sentence frames and the worked example.', 'Gamitin ang sentence frames at ang halimbawang sinagutan.'),
        [
          ctx.tx(`Copy the organizer and fill in the first two parts of ${ctx.topic}.`, `Kopyahin ang organizer at punan ang unang dalawang bahagi ng ${ctx.topic}.`),
          ctx.tx('Explain each part using one sentence frame.', 'Ipaliwanag ang bawat bahagi gamit ang isang sentence frame.'),
          ctx.tx('Check your work with a partner before submitting.', 'Suriin ang gawa kasama ng katabi bago isumite.'),
        ],
        ctx.note(
          'Give these learners a partially completed organizer and a word bank. Check the first item with each learner before they continue. Praise specific thinking, not speed. (10 min)',
          'Bigyan ang mga mag-aaral na ito ng bahagyang kumpletong organizer at word bank. Suriin ang unang item sa bawat mag-aaral bago magpatuloy. Purihin ang partikular na pag-iisip, hindi ang bilis. (10 min)'
        )
      )
    ),
    beat(
      110,
      860,
      slide(
        'activity',
        ctx.tx('Core task', 'Pangunahing gawain'),
        ctx.tx('Apply the lesson to a new but similar case.', 'Ilapat ang aralin sa bago ngunit katulad na case.'),
        [
          ctx.tx(`Use a new example of ${ctx.topic} and explain how it works.`, `Gumamit ng bagong halimbawa ng ${ctx.topic} at ipaliwanag kung paano ito gumagana.`),
          ctx.tx('Give one piece of evidence and one limitation.', 'Magbigay ng isang ebidensya at isang limitasyon.'),
          ctx.tx('Prepare a 90-second explanation for the class.', 'Maghanda ng 90-segundong paliwanag para sa klase.'),
        ],
        ctx.note(
          'Provide two similar cases and let learners choose one. Check that their explanation includes a claim, evidence, and reasoning. (10 min)',
          'Magbigay ng dalawang katulad na case at hayaang pumili ang mga mag-aaral ng isa. Tiyakin na may pahayag, ebidensya, at pangangatwiran ang paliwanag. (10 min)'
        )
      )
    ),
    beat(
      120,
      850,
      slide(
        'activity',
        ctx.tx('Challenge task', 'Gawaing hamon'),
        ctx.tx('Create, compare, or critique.', 'Lumikha, maghambing, o magsuri.'),
        [
          ctx.tx(`Design a short scenario where ${ctx.topic} matters, then explain the best response.`, `Gumawa ng maikling sitwasyon kung saan mahalaga ang ${ctx.topic}, pagkatapos ipaliwanag ang pinakamainam na tugon.`),
          ctx.tx('Identify one assumption or limitation in your response.', 'Tukuyin ang isang palagay o limitasyon sa iyong tugon.'),
          ctx.tx('Be ready to defend your reasoning with evidence.', 'Maghanda na ipagtanggol ang pangangatwiran gamit ang ebidensya.'),
        ],
        ctx.note(
          'Challenge learners to produce a counterexample or a “what if” variation. Ask them to critique one another’s assumptions respectfully. (10 min)',
          'Hamonan ang mga mag-aaral na gumawa ng counterexample o “what if” na baryasyon. Ipaunawa ang pagpuna sa palagay ng iba nang may paggalang. (10 min)'
        )
      )
    ),
    beat(
      130,
      960,
      slide(
        'assessment',
        ctx.tx('Choice board check', 'Pagsusuri sa choice board'),
        ctx.tx('Pick one way to show what you learned.', 'Pumili ng isang paraan upang ipakita ang natutuhan.'),
        [
          ctx.tx('Explain it in 5 sentences.', 'Ipaliwanag sa 5 pangungusap.'),
          ctx.tx('Draw and label an example.', 'Gumuhit at lagyan ng label ang isang halimbawa.'),
          ctx.tx('Record a 60-second voice note or present to a partner.', 'Mag-record ng 60-segundong voice note o magpresenta sa katabi.'),
        ],
        ctx.note(
          'Use the same rubric for all three options: accurate idea, clear example, and reasoning. Let learners choose, but require everyone to explain their evidence. (8 min)',
          'Gamitin ang parehong rubric sa tatlong opsyon: tamang ideya, malinaw na halimbawa, at pangangatwiran. Hayaang pumili ang mga mag-aaral, ngunit kailangang ipaliwanag ng lahat ang ebidensya. (8 min)'
        )
      )
    ),
  ];
}

const BUILDERS = {
  '5e': build5e,
  '4as': build4as,
  direct: buildDirect,
  inquiry: buildInquiry,
  differentiated: buildDifferentiated,
};

// Extra slides only used when a teacher asks for a deck longer than the beats
// the chosen approach naturally provides. They stay generic enough to fit any
// subject, and the teacher can rewrite them in the editor.
function fillerBeats(ctx) {
  const { topic } = ctx;
  return [
    beat(
      151,
      520,
      slide(
        'activity',
        ctx.tx('Practice: explain it to a partner', 'Pagsasanay: ipaliwanag sa katabi'),
        ctx.tx('Pairs • 5 minutes • Switch roles halfway', 'Pares • 5 minuto • Magpalit ng role sa gitna'),
        [
          ctx.tx(`Partner A explains ${topic} in 60 seconds using one example.`, `Ipapaliwanag ng Partner A ang ${topic} sa 60 segundo gamit ang isang halimbawa.`),
          ctx.tx('Partner B asks one clarifying question, then they switch.', 'Magtatanong ng isang malinaw na tanong ang Partner B, pagkatapos magpalit.'),
          ctx.tx('Both write one idea they want to improve.', 'Magsusulat ang dalawa ng isang ideyang nais pang pagbutihin.'),
        ],
        ctx.note(
          'Circulate and listen for explanations that include a claim and an example. Pick one strong sentence to share with the class. (6 min)',
          'Maglibot at makinig sa mga paliwanag na may pahayag at halimbawa. Pumili ng isang magandang pangungusap na ibabahagi sa klase. (6 min)'
        )
      )
    ),
    beat(
      152,
      510,
      slide(
        'content',
        ctx.tx(`Connect it to our community`, `Iugnay ito sa ating komunidad`),
        ctx.tx('Local evidence makes learning stick.', 'Ang lokal na ebidensya ang nagpapalakas ng pagkatuto.'),
        [
          ctx.tx(`Find one example of ${topic} within walking distance of the school.`, `Maghanap ng isang halimbawa ng ${topic} na kayang lakarin mula sa paaralan.`),
          ctx.tx('Describe who is affected and what they can do about it.', 'Ilarawan kung sino ang apektado at ano ang maaari nilang gawin.'),
          ctx.tx('Name one person or group who could help.', 'Banggitin ang isang tao o grupo na makakatulong.'),
        ],
        ctx.note(
          'Give learners two minutes to think, then take three examples. If time allows, assign a short community observation as homework. (5 min)',
          'Bigyan ang mga mag-aaral ng dalawang minutong mag-isip, pagkatapos tumanggap ng tatlong halimbawa. Kung may oras, gawing takdang-aralin ang maikling obserbasyon sa komunidad. (5 min)'
        )
      )
    ),
    beat(
      153,
      500,
      slide(
        'content',
        ctx.tx('Spot the mistake', 'Hanapin ang mali'),
        ctx.tx('Not every confident answer is a correct answer.', 'Hindi lahat ng kumpiyansang sagot ay tama.'),
        [
          ctx.tx(`A classmate says: “${topic} is only about memorizing words.”`, `Sabi ng kamag-aral: “Ang ${topic} ay tungkol lamang sa pagsasaulo ng salita.”`),
          ctx.tx('What is missing from that statement?', 'Ano ang kulang sa pahayag na iyon?'),
          ctx.tx('Rewrite it so that it is accurate and complete.', 'Isulat muli ito upang maging tumpak at kumpleto.'),
        ],
        ctx.note(
          'Let learners discuss in pairs for two minutes. Reveal that the statement ignores application and evidence. Ask for a better version and write two on the board. (5 min)',
          'Hayaang mag-usap ang mga mag-aaral nang dalawang minuto. Ipakita na hindi isinasaalang-alang ng pahayag ang aplikasyon at ebidensya. Magpatukoy ng mas mahusay na bersyon at isulat ang dalawa sa pisara. (5 min)'
        )
      )
    ),
    beat(
      154,
      490,
      slide(
        'content',
        ctx.tx('What if…? Extend the idea', 'Paano kung…? Palawakin ang ideya'),
        ctx.tx('Change one condition and predict the result.', 'Palitan ang isang kondisyon at hulaan ang resulta.'),
        [
          ctx.tx(`What would happen if ${topic} were removed from this situation?`, `Ano ang mangyayari kung tanggalin ang ${topic} sa sitwasyong ito?`),
          ctx.tx('What new example would you expect to see?', 'Anong bagong halimbawa ang inaasahan mong makita?'),
          ctx.tx('What evidence would prove your prediction?', 'Anong ebidensya ang magpapatunay sa hula mo?'),
        ],
        ctx.note(
          'Model one “what if” aloud before learners try their own. Accept any prediction supported by reasoning, even if it turns out to be wrong. (6 min)',
          'Magpakita muna ng isang “what if” bago magtangka ang mga mag-aaral. Tanggapin ang anumang hula na may pangangatwiran, kahit mali ang resulta. (6 min)'
        )
      )
    ),
    beat(
      156,
      480,
      slide(
        'assessment',
        ctx.tx('Confidence check', 'Pagsusuri ng kumpiyansa'),
        ctx.tx('Rate yourself honestly — this guides the next lesson.', 'Mag-rate nang tapat — gabay ito sa susunod na aralin.'),
        [
          ctx.tx(`Can you explain ${topic} without notes?`, `Kaya mo bang ipaliwanag ang ${topic} nang walang notes?`),
          ctx.tx('Can you give two examples and explain each one?', 'Kaya mo bang magbigay ng dalawang halimbawa at ipaliwanag ang bawat isa?'),
          ctx.tx('What is one specific question you still have?', 'Anong partikular na tanong ang natitira mo?'),
        ],
        ctx.note(
          'Use show-of-hands or a quick 1–2–3 tally. Note the most common question and address it at the start of the next meeting. (4 min)',
          'Gumamit ng show of hands o mabilisang 1–2–3 tally. Itala ang pinakakaraniwang tanong at tugunan ito sa simula ng susunod na pagkikita. (4 min)'
        )
      )
    ),
    beat(
      158,
      470,
      slide(
        'content',
        ctx.tx('Study tip for this lesson', 'Tip sa pag-aaral para sa aralin'),
        ctx.tx('Small habits that help you remember.', 'Maliliit na gawi na tumutulong sa pag-alala.'),
        [
          ctx.tx('Explain the idea out loud without looking at your notes.', 'Ipaliwanag ang ideya nang malakas nang hindi tinitingnan ang notes.'),
          ctx.tx('Write one example from your own life, not from the slide.', 'Magsulat ng isang halimbawang mula sa sariling buhay, hindi mula sa slide.'),
          ctx.tx('Review for five minutes tonight and again in two days.', 'Mag-review ng limang minuto ngayong gabi at muli pagkalipas ng dalawang araw.'),
        ],
        ctx.note(
          'Share these habits quickly and ask learners which one they will try. Tell them retrieval practice beats rereading. (3 min)',
          'Ibahagi ang mga gawing ito nang mabilis at itanong kung alin ang susubukan. Sabihing mas mabisa ang pag-alala kaysa muling pagbasa. (3 min)'
        )
      )
    ),
  ];
}

function chooseBeats(beats, count, includeQuiz) {
  const pool = beats.filter((item) => includeQuiz || item.slide.layout !== 'quiz');
  const forced = pool.filter((item) => item.forced);
  const quiz = includeQuiz ? pool.find((item) => item.slide.layout === 'quiz') : null;
  const base = [...forced];
  if (quiz && !base.includes(quiz)) base.push(quiz);

  // Walk the lesson in teaching order rather than by priority so the selected
  // slides still read as a coherent sequence. A section divider is kept
  // together with the activity that follows it whenever there is room.
  const optional = pool
    .filter((item) => !item.forced && item.slide.layout !== 'quiz')
    .sort((a, b) => a.order - b.order || b.priority - a.priority);

  const groups = [];
  for (let i = 0; i < optional.length; i += 1) {
    if (optional[i].slide.layout === 'section' && optional[i + 1]) {
      groups.push([optional[i], optional[i + 1]]);
      i += 1;
    } else {
      groups.push([optional[i]]);
    }
  }

  const selected = base.slice(0, count);
  for (const group of groups) {
    if (selected.length >= count) break;
    if (group.length === 2 && selected.length + 2 > count) {
      selected.push(group[1]);
    } else {
      selected.push(...group);
    }
  }
  return selected.sort((a, b) => a.order - b.order);
}

export function generateOfflineDeck(input) {
  const ctx = makeContext(input);
  const builder = BUILDERS[ctx.approachId] || build5e;
  const beats = [...builder(ctx), ...fillerBeats(ctx)];
  const selected = chooseBeats(beats, ctx.slideCount, ctx.includeQuiz);
  const slides = selected.map((item) => ({ id: uid(), ...item.slide }));

  const now = new Date().toISOString();
  const subjectLine = ctx.tx(
    `Grade ${ctx.gradeLevel} • Quarter ${ctx.quarter} • ${ctx.subject.label}`,
    `Baitang ${ctx.gradeLevel} • Ika-${ctx.quarter} Markahan • ${ctx.subject.label}`
  );
  const termLabel = ctx.tx(
    ctx.termData.short,
    ctx.termData.short.replace('Term ', 'Ika-')
  );
  return {
    id: uid(),
    title: ctx.topic,
    subtitle: subjectLine,
    term: ctx.term,
    termLabel: ctx.termData.label,
    subtitle2: termLabel,
    subject: ctx.subjectId,
    subjectLabel: ctx.subject.label,
    gradeLevel: ctx.gradeLevel,
    quarter: ctx.quarter,
    language: ctx.language,
    approach: ctx.approachId,
    approachLabel: ctx.approach.name,
    themeId: ctx.themeId,
    objectives: slides.find((s) => s.layout === 'objectives')?.bullets || [],
    competencies: ctx.competencies,
    slides,
    source: 'offline',
    meta: {
      teacherName: ctx.teacherName,
      schoolName: ctx.schoolName,
      region: ctx.region,
      topic: ctx.topic,
      term: ctx.term,
    },
    createdAt: now,
    updatedAt: now,
  };
}
