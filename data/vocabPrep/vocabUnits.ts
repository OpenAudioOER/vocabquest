export type GreekRootId = "tele" | "phon" | "photo" | "graph";

export type PartOfSpeech = "noun" | "verb" | "adjective";

export interface RootGroup {
  id: GreekRootId;
  rootLabel: string;
  meaning: string;
  tagline: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
}

export interface VocabEntry {
  id: string;
  word: string;
  root: GreekRootId;
  /** Splits the word into [beforeRoot, rootPart, afterRoot] for visual root highlighting */
  rootParts: [string, string, string];
  partOfSpeech: PartOfSpeech;
  definition: string;
  /** Short context-strategy nudge (never contains the target word) */
  clue: string;
  /** 1 study-card example sentence (full sentence, not blanked) */
  studyExample: string;
  /** 4 distinct unseen fill-in-the-blank sentences using "_____" (never give away the definition) */
  sentences: [string, string, string, string];
  /** Fun "Spot & Fix the Goofy Sentence" item using a wrong look-alike word */
  goofyMixUp: {
    wrongWord: string;
    sentenceWithWrongWord: string;
  };
}

export interface VocabUnit {
  id: string;
  title: string;
  subtitle: string;
  dateRange: string;
  roots: RootGroup[];
  words: VocabEntry[];
}

export const VOCAB_UNIT_4: VocabUnit = {
  id: "list-4-greek-roots",
  title: "Vocabulary List #4: Greek Roots",
  subtitle: "tele- • phon- • photo- • graph-",
  dateRange: "Nov. 30 – Dec. 11, 2026",
  roots: [
    {
      id: "tele",
      rootLabel: "tele-",
      meaning: "distant",
      tagline: "Words about things sent, seen, or done across a far distance",
      accentColor: "from-sky-500 to-blue-600",
      badgeBg: "bg-sky-100",
      badgeText: "text-sky-800",
      borderColor: "border-sky-300",
    },
    {
      id: "phon",
      rootLabel: "phon-",
      meaning: "sound",
      tagline: "Words about speech, music, and things you hear",
      accentColor: "from-violet-500 to-purple-600",
      badgeBg: "bg-violet-100",
      badgeText: "text-violet-800",
      borderColor: "border-violet-300",
    },
    {
      id: "photo",
      rootLabel: "photo-",
      meaning: "light",
      tagline: "Words about sunlight, cameras, and light energy",
      accentColor: "from-amber-500 to-orange-500",
      badgeBg: "bg-amber-100",
      badgeText: "text-amber-900",
      borderColor: "border-amber-300",
    },
    {
      id: "graph",
      rootLabel: "graph-",
      meaning: "write",
      tagline: "Words about writing, signatures, books, and recording marks",
      accentColor: "from-emerald-500 to-teal-600",
      badgeBg: "bg-emerald-100",
      badgeText: "text-emerald-800",
      borderColor: "border-emerald-300",
    },
  ],
  words: [
    // ========================
    // COLUMN 1: TELE (distant)
    // ========================
    {
      id: "telecast",
      word: "telecast",
      root: "tele",
      rootParts: ["", "tele", "cast"],
      partOfSpeech: "verb",
      definition: "to broadcast by television",
      clue: "Think of an action verb that a TV network does to send a live event to viewers' screens.",
      studyExample: "Channel 7 will telecast the New Year's Eve fireworks live from downtown.",
      sentences: [
        "The local sports network will _____ Saturday's championship soccer game at noon.",
        "Every winter, three major channels _____ the big holiday parade across the country.",
        "Because the stadium sold out, the station decided to _____ the concert for fans at home.",
        "Scientists hoped the network would _____ the rocket launch so students could watch in class.",
      ],
      goofyMixUp: {
        wrongWord: "telescope",
        sentenceWithWrongWord: "Channel 5 will telescope the big basketball game live at seven o'clock!",
      },
    },
    {
      id: "telegram",
      word: "telegram",
      root: "tele",
      rootParts: ["", "tele", "gram"],
      partOfSpeech: "noun",
      definition: "a message communicated by telegraph",
      clue: "Think of a short printed message delivered from far away before email and texting existed.",
      studyExample: "In 1920, a bicycle courier delivered an urgent telegram to my great-grandmother's porch.",
      sentences: [
        "My great-grandfather kept the yellowed _____ that announced the end of the war.",
        "In the historical novel, a messenger knocked on the door carrying a short _____ from New York.",
        "Because every word cost extra money, the traveler kept her _____ to just eight words.",
        "At the museum, we read an old _____ sent by a ship captain over a hundred years ago.",
      ],
      goofyMixUp: {
        wrongWord: "telethon",
        sentenceWithWrongWord: "In 1915, a bicycle messenger handed my great-grandpa a paper telethon in an envelope!",
      },
    },
    {
      id: "television",
      word: "television",
      root: "tele",
      rootParts: ["", "tele", "vision"],
      partOfSpeech: "noun",
      definition: "an electronic device set for receiving television broadcasts",
      clue: "Think of the screen in a living room that plays shows and news broadcasts.",
      studyExample: "Our whole family gathered around the television to watch the nature documentary.",
      sentences: [
        "Dad mounted our new flat-screen _____ above the living room cabinet.",
        "Please turn off the _____ before you start your math homework.",
        "We could not watch the weather report when the storm knocked out power to the _____.",
        "In the 1950s, most families only had one black-and-white _____ in the whole house.",
      ],
      goofyMixUp: {
        wrongWord: "telegraph",
        sentenceWithWrongWord: "Grab the remote control and turn down the volume on the living room telegraph!",
      },
    },
    {
      id: "telethon",
      word: "telethon",
      root: "tele",
      rootParts: ["", "tele", "thon"],
      partOfSpeech: "noun",
      definition: "a television broadcast lasting several hours, especially asking for support",
      clue: "Think of a marathon-length TV show where callers pledge donations for a good cause.",
      studyExample: "Singers and comedians performed all weekend during the charity telethon.",
      sentences: [
        "Viewers phoned in pledges all Sunday afternoon during the children's hospital _____.",
        "The local animal shelter raised fifty thousand dollars through a twelve-hour _____.",
        "Our school choir got invited to perform live during the community fundraising _____.",
        "Volunteers sat at rows of phones taking donations until the eight-hour _____ ended at midnight.",
      ],
      goofyMixUp: {
        wrongWord: "telemarketing",
        sentenceWithWrongWord: "Dozens of singers stayed up for twelve hours on TV during the charity telemarketing!",
      },
    },
    {
      id: "telescope",
      word: "telescope",
      root: "tele",
      rootParts: ["", "tele", "scope"],
      partOfSpeech: "noun",
      definition: "an optical instrument for making distant objects appear larger and therefore nearer",
      clue: "Think of the lens tool astronomers aim at the night sky to see craters or planets.",
      studyExample: "Through the backyard telescope, Saturn's icy rings looked crystal clear.",
      sentences: [
        "Liam aimed his brass _____ at the full moon to count the dark craters.",
        "At the hilltop observatory, our class peered through a giant _____ to spot Jupiter's moons.",
        "Even on a clear night, you need a _____ to see the faint rings around Saturn.",
        "The astronomy club set up a _____ on the soccer field during the meteor shower.",
      ],
      goofyMixUp: {
        wrongWord: "photocopier",
        sentenceWithWrongWord: "We stood on the hillside and looked at Jupiter's moons through a giant photocopier!",
      },
    },
    {
      id: "telecommute",
      word: "telecommute",
      root: "tele",
      rootParts: ["", "tele", "commute"],
      partOfSpeech: "verb",
      definition: "to work at home by using a computer that is electronically linked to the network of one's work",
      clue: "Think of a verb for doing your office job from home over the internet instead of driving in.",
      studyExample: "On snowy mornings, my mom is allowed to telecommute from her laptop in the kitchen.",
      sentences: [
        "During the winter blizzard, employees were told to _____ instead of driving on icy roads.",
        "My aunt lives in a mountain town and uses high-speed internet to _____ for a company in Chicago.",
        "Being able to _____ two days a week saves my dad hours of highway traffic.",
        "Before fast home internet existed, very few office workers could _____ from their living rooms.",
      ],
      goofyMixUp: {
        wrongWord: "telecast",
        sentenceWithWrongWord: "Because of the snowstorm, my dad stayed in his pajamas to telecast for his accounting office!",
      },
    },
    {
      id: "telemarketing",
      word: "telemarketing",
      root: "tele",
      rootParts: ["", "tele", "marketing"],
      partOfSpeech: "noun",
      definition: "selling or advertising by phone",
      clue: "Think of a business practice where salespeople call people at home to promote products.",
      studyExample: "My parents put our home number on the Do Not Call list to cut down on telemarketing.",
      sentences: [
        "Grandpa hates getting interrupted during dinner by _____ calls trying to sell magazine subscriptions.",
        "The company hired fifty agents to handle _____ campaigns for its new vacuum cleaner.",
        "Our family signed up for the national Do Not Call registry to block unwanted _____.",
        "Instead of printing newspaper ads, the vacation resort relied heavily on _____ to reach customers.",
      ],
      goofyMixUp: {
        wrongWord: "telecommute",
        sentenceWithWrongWord: "We got five annoying dinner-time calls from a telecommute company trying to sell windows!",
      },
    },

    // ========================
    // COLUMN 2: PHON (sound)
    // ========================
    {
      id: "headphones",
      word: "headphones",
      root: "phon",
      rootParts: ["head", "phon", "es"],
      partOfSpeech: "noun",
      definition: "an electrical device consisting of two earphones held in position by a metal strap passing over the head",
      clue: "Think of the padded gear you wear over both ears to listen privately.",
      studyExample: "Maya put on her headphones so she could listen to her audiobook on the airplane.",
      sentences: [
        "Please plug your _____ into the Chromebook before starting the listening lesson.",
        "Noah wore noise-canceling _____ on the noisy bus ride so he could focus on his music.",
        "Because he had his _____ on, Jordan didn't hear his mom calling him for dinner.",
        "Every computer station in the library comes with a clean pair of _____.",
      ],
      goofyMixUp: {
        wrongWord: "phonograph",
        sentenceWithWrongWord: "On the airplane, Maya slipped a pair of cozy phonograph over her ears to watch a movie!",
      },
    },
    {
      id: "homophone",
      word: "homophone",
      root: "phon",
      rootParts: ["homo", "phon", "e"],
      partOfSpeech: "noun",
      definition: "a word pronounced the same as another but different in meaning",
      clue: "Think of pairs like 'pair/pear' or 'flour/flower' that sound identical out loud.",
      studyExample: "The word 'knight' is a homophone for 'night,' even though their spellings and meanings differ.",
      sentences: [
        "In our writing lesson, we learned that 'flour' is a _____ for 'flower.'",
        "Be careful not to mix up 'there' and 'their,' because one is a _____ of the other.",
        "The riddle worked as a pun because 'ate' is a _____ for the number 'eight.'",
        "Spellcheck missed 'sea' instead of 'see' because she accidentally typed the wrong _____.",
      ],
      goofyMixUp: {
        wrongWord: "saxophone",
        sentenceWithWrongWord: "Don't mix up 'blue' and 'blew'—one word is a saxophone for the other!",
      },
    },
    {
      id: "phonics",
      word: "phonics",
      root: "phon",
      rootParts: ["", "phon", "ics"],
      partOfSpeech: "noun",
      definition: "involves matching the sounds of spoken English with individual letters or groups of letters",
      clue: "Think of the reading method young learners use to sound out letter combinations like 'sh' and 'ch.'",
      studyExample: "First graders practice phonics every morning so they can decode unfamiliar words.",
      sentences: [
        "My little brother uses _____ to sound out tricky words like 'knight' and 'whale.'",
        "The kindergarten teacher hung colorful letter-sound charts on the wall for _____ practice.",
        "Learning _____ helps early readers connect letter teams like 'th' and 'oo' to how they are spoken.",
        "During reading groups, the tutor reviewed _____ rules for silent 'e' at the end of words.",
      ],
      goofyMixUp: {
        wrongWord: "photons",
        sentenceWithWrongWord: "Kindergarteners practice photons every morning to learn what sounds each letter makes!",
      },
    },
    {
      id: "phonemic",
      word: "phonemic",
      root: "phon",
      rootParts: ["", "phon", "emic"],
      partOfSpeech: "adjective",
      definition: "relating to or having the characteristic of a phoneme (individual sound)",
      clue: "Think of an adjective describing awareness of single speech sounds inside a word (like /c/ /a/ /t/).",
      studyExample: "Clapping out the three separate sounds in 'ship' builds strong phonemic awareness.",
      sentences: [
        "Breaking the word 'bat' into /b/, /a/, and /t/ is a classic _____ awareness exercise.",
        "Speech teachers use rhyming games to strengthen a young child's _____ skills.",
        "Swapping the /m/ in 'mat' for /s/ demonstrates a clear _____ difference between the two words.",
        "The reading specialist checked the first grader's _____ ability to blend three separate sounds.",
      ],
      goofyMixUp: {
        wrongWord: "photogenic",
        sentenceWithWrongWord: "Breaking 'cat' into three separate sounds builds strong photogenic awareness!",
      },
    },
    {
      id: "saxophone",
      word: "saxophone",
      root: "phon",
      rootParts: ["saxo", "phon", "e"],
      partOfSpeech: "noun",
      definition: "a single-reed instrument with a conical body, usually made out of brass",
      clue: "Think of the curved, shiny brass jazz instrument you blow into using a wooden reed.",
      studyExample: "Elena played a smooth jazz solo on her shiny golden saxophone.",
      sentences: [
        "Before band practice, Diego moistened the wooden reed on his shiny brass _____.",
        "The jazz musician took center stage and played a soulful melody on his curved _____.",
        "Unlike a trumpet, a _____ hangs from a neck strap and uses a reed inside its mouthpiece.",
        "Our school jazz ensemble needs one more alto _____ player for the spring concert.",
      ],
      goofyMixUp: {
        wrongWord: "xylophone",
        sentenceWithWrongWord: "Before jazz band, Diego put a fresh reed into the brass mouthpiece of his xylophone!",
      },
    },
    {
      id: "symphony",
      word: "symphony",
      root: "phon",
      rootParts: ["sym", "phon", "y"],
      partOfSpeech: "noun",
      definition: "an instrument piece written for an orchestra",
      clue: "Think of a grand, multi-part musical work performed by strings, brass, woodwinds, and percussion together.",
      studyExample: "Beethoven composed his famous Ninth Symphony even after losing his hearing.",
      sentences: [
        "The conductor raised her baton, and eighty musicians began playing Mozart's famous _____.",
        "It took the composer nearly three years to finish writing all four movements of the _____.",
        "The concert hall fell completely silent before the orchestra launched into the final _____.",
        "During music class, we listened to how violins and cellos trade melodies in Beethoven's Fifth _____.",
      ],
      goofyMixUp: {
        wrongWord: "bibliography",
        sentenceWithWrongWord: "Eighty orchestra musicians picked up their violins and cellos to perform Beethoven's Fifth bibliography!",
      },
    },
    {
      id: "xylophone",
      word: "xylophone",
      root: "phon",
      rootParts: ["xylo", "phon", "e"],
      partOfSpeech: "noun",
      definition: "a musical instrument consisting of a graduated series of wooden bars, usually sounded by striking with small wooden hammers",
      clue: "Think of the percussion instrument with rows of wooden bars you tap with mallets.",
      studyExample: "Chloe grabbed two wooden mallets and tapped a cheerful tune on the xylophone.",
      sentences: [
        "In music class, Marcus tapped the shortest wooden bar on the _____ to play the highest note.",
        "She held a mallet in each hand and played a quick, bright rhythm across the _____.",
        "The percussion section rolled out a large rosewood _____ for the lively finale.",
        "Because the wooden bars get shorter from left to right, the _____ rises in pitch as you strike across it.",
      ],
      goofyMixUp: {
        wrongWord: "saxophone",
        sentenceWithWrongWord: "Marcus grabbed two wooden mallets and tapped the wooden bars of his saxophone!",
      },
    },

    // ========================
    // COLUMN 3: PHOTO (light)
    // ========================
    {
      id: "photocopier",
      word: "photocopier",
      root: "photo",
      rootParts: ["", "photo", "copier"],
      partOfSpeech: "noun",
      definition: "any electrical machine used to make instant copies of written, drawn, or printed material",
      clue: "Think of the humming office machine in the teachers' lounge that duplicates worksheets.",
      studyExample: "Ms. Lin waited by the photocopier while it printed thirty science worksheets.",
      sentences: [
        "The teacher's lounge _____ jammed right before Mr. Park finished duplicating our math quiz.",
        "Please place the permission slip face down on the glass of the _____ and press start.",
        "When the office _____ ran out of toner, every duplicated flyer came out too faint to read.",
        "Instead of rewriting the club flyer twenty times, Sara ran it through the library _____.",
      ],
      goofyMixUp: {
        wrongWord: "photofinishing",
        sentenceWithWrongWord: "Ms. Lin walked to the teachers' lounge to load fresh paper into the photofinishing!",
      },
    },
    {
      id: "photosynthesis",
      word: "photosynthesis",
      root: "photo",
      rootParts: ["", "photo", "synthesis"],
      partOfSpeech: "noun",
      definition: "the process by which a green plant uses sunlight to change water and carbon dioxide into food for itself",
      clue: "Think of how green leaves make their own sugar using sunshine, water, and air.",
      studyExample: "Without enough sunlight on the windowsill, the fern could not carry out photosynthesis.",
      sentences: [
        "During science lab, we placed one bean plant in a dark closet to see how darkness affects _____.",
        "Green leaves release oxygen into the air as a helpful byproduct of _____.",
        "Tree leaves turn sunlight, water, and carbon dioxide into energy through _____.",
        "Algae floating near the sunlit surface of the ocean rely on _____ to survive.",
      ],
      goofyMixUp: {
        wrongWord: "photogenic",
        sentenceWithWrongWord: "Green maple leaves soak up sunshine and water to make sugar through photogenic!",
      },
    },
    {
      id: "photoactive",
      word: "photoactive",
      root: "photo",
      rootParts: ["", "photo", "active"],
      partOfSpeech: "adjective",
      definition: "capable of a chemical or physical change in response to light",
      clue: "Think of an adjective for a material, coating, or lens that transforms when light hits it.",
      studyExample: "Her eyeglasses have photoactive lenses that automatically turn dark when she steps outdoors.",
      sentences: [
        "The engineer coated the solar panel with a special _____ layer that reacts to bright rays.",
        "Grandpa's glasses use _____ lenses that shift from clear indoors to tinted sunglasses outside.",
        "Scientists stored the _____ chemical inside a pitch-black bottle so sunshine wouldn't trigger a reaction.",
        "Glow-in-the-dark stickers contain _____ pigments that charge up whenever you turn on a lamp.",
      ],
      goofyMixUp: {
        wrongWord: "phonemic",
        sentenceWithWrongWord: "Her glasses have special phonemic lenses that darken automatically in bright sunshine!",
      },
    },
    {
      id: "photofinishing",
      word: "photofinishing",
      root: "photo",
      rootParts: ["", "photo", "finishing"],
      partOfSpeech: "noun",
      definition: "the act of developing films and printing photographs",
      clue: "Think of the camera-shop service that turns a roll of camera film into glossy paper pictures.",
      studyExample: "After summer camp, we dropped our disposable cameras at the corner shop for photofinishing.",
      sentences: [
        "Before smartphones existed, families waited days at the drugstore for _____ to see their vacation pictures.",
        "My uncle still drops his black-and-white film rolls off at a local _____ lab downtown.",
        "The photography club learned the steps of _____ inside the high school's red-lit darkroom.",
        "After the field trip, Mom paid extra for one-hour _____ so we could glue the prints into our scrapbook.",
      ],
      goofyMixUp: {
        wrongWord: "photosynthesis",
        sentenceWithWrongWord: "We dropped our disposable film camera off at the corner store for one-hour photosynthesis!",
      },
    },
    {
      id: "photons",
      word: "photons",
      root: "photo",
      rootParts: ["", "photo", "ns"],
      partOfSpeech: "noun",
      definition: "the basic unit of light; photons are always in motion; light is a flow of photons",
      clue: "Think of the tiny, ever-moving packets of energy that travel from the sun or a flashlight.",
      studyExample: "When you flip on a flashlight, billions of photons race across the room instantly.",
      sentences: [
        "Solar cells capture tiny _____ streaming down from the sun and turn them into electricity.",
        "A laser pointer fires a focused, narrow beam packed with fast-moving _____.",
        "It takes roughly eight minutes for _____ leaving the sun to reach Earth.",
        "In physics class, the teacher explained that a glowing lightbulb sends out trillions of _____ every second.",
      ],
      goofyMixUp: {
        wrongWord: "paragraphs",
        sentenceWithWrongWord: "Solar panels on the roof catch billions of fast-moving paragraphs streaming from the sun!",
      },
    },
    {
      id: "photosensitive",
      word: "photosensitive",
      root: "photo",
      rootParts: ["", "photo", "sensitive"],
      partOfSpeech: "adjective",
      definition: "a condition in which the skin becomes very sensitive to sunlight or other forms of light",
      clue: "Think of an adjective describing skin that burns or gets irritated very easily in sunlight.",
      studyExample: "The doctor warned that the prescription lotion could make Leo's skin photosensitive at the beach.",
      sentences: [
        "Because her skin is _____, Hannah wears long sleeves and a wide-brimmed hat during recess.",
        "The medicine bottle warned patients that they might become _____ and sunburn in minutes.",
        "Even ten minutes in the midday sun caused a rash on his _____ skin.",
        "The dermatologist recommended extra-strong SPF 50 sunscreen for anyone with _____ skin.",
      ],
      goofyMixUp: {
        wrongWord: "photocopier",
        sentenceWithWrongWord: "The doctor warned that the new cream can make your skin very photocopier in bright sun!",
      },
    },
    {
      id: "photogenic",
      word: "photogenic",
      root: "photo",
      rootParts: ["", "photo", "genic"],
      partOfSpeech: "adjective",
      definition: "looking attractive in photographs or on film",
      clue: "Think of an adjective for a person, pet, or landscape that always looks great in pictures.",
      studyExample: "Our golden retriever is so photogenic that every snapshot looks like a magazine cover.",
      sentences: [
        "Even when caught by surprise, my little cousin is amazingly _____ on school picture day.",
        "The snowy mountain lake was so _____ that tourists lined up along the dock with their cameras.",
        "Our shelter puppy turned out to be super _____, and her adorable portrait got her adopted fast.",
        "The photographer laughed and said the smiling twins were the most _____ subjects she had met all year.",
      ],
      goofyMixUp: {
        wrongWord: "telethon",
        sentenceWithWrongWord: "Our fluffy puppy is so telethon that every single picture of him looks like a calendar cover!",
      },
    },

    // ========================
    // COLUMN 4: GRAPH (write)
    // ========================
    {
      id: "autograph",
      word: "autograph",
      root: "graph",
      rootParts: ["auto", "graph", ""],
      partOfSpeech: "noun",
      definition: "a signature, especially the signature of someone who is famous",
      clue: "Think of what a fan asks a baseball star or favorite author to sign on a ball or book.",
      studyExample: "After the game, the star pitcher signed his autograph right across Sam's baseball cap.",
      sentences: [
        "After the book reading, Maya waited in line to get the author's _____ inside the front cover.",
        "My uncle keeps a baseball with Babe Ruth's _____ locked inside a clear plastic case.",
        "The young soccer fans held out jerseys and markers hoping for the goalkeeper's _____.",
        "She framed the concert poster once the lead singer added her _____ in silver ink.",
      ],
      goofyMixUp: {
        wrongWord: "paragraph",
        sentenceWithWrongWord: "After the championship game, Leo asked the star quarterback to sign his paragraph on a football!",
      },
    },
    {
      id: "graphite",
      word: "graphite",
      root: "graph",
      rootParts: ["", "graph", "ite"],
      partOfSpeech: "noun",
      definition: "a mineral form of the element carbon",
      clue: "Think of the dark gray carbon material inside a wooden pencil that leaves marks on paper.",
      studyExample: "Even though people call it pencil 'lead,' the writing core is actually made of graphite.",
      sentences: [
        "When my pencil tip snapped during the test, a tiny chunk of gray _____ rolled across my desk.",
        "Artists use soft _____ sticks to create smooth, smoky shadows in their sketchbook drawings.",
        "Both sparkling diamonds and slippery gray _____ are made entirely from the element carbon.",
        "Tennis rackets are often built with strong, lightweight _____ fibers instead of heavy wood.",
      ],
      goofyMixUp: {
        wrongWord: "calligraphy",
        sentenceWithWrongWord: "When he pressed too hard, the gray calligraphy snapped right off the tip of his #2 pencil!",
      },
    },
    {
      id: "calligraphy",
      word: "calligraphy",
      root: "graph",
      rootParts: ["calli", "graph", "y"],
      partOfSpeech: "noun",
      definition: "artistic, stylized, or elegant handwriting or lettering",
      clue: "Think of fancy, decorative ink lettering used on wedding invitations or certificates.",
      studyExample: "My sister used a special angled ink pen to write the wedding place cards in calligraphy.",
      sentences: [
        "The artist dipped her brush in black ink to paint graceful _____ on the festival banner.",
        "Every guest's name was lettered in swirling gold _____ on the graduation certificate.",
        "During art club, we practiced fancy _____ strokes using broad-nib pens and lined paper.",
        "At the museum, ancient scrolls displayed centuries-old _____ that looked like flowing ribbons.",
      ],
      goofyMixUp: {
        wrongWord: "graphite",
        sentenceWithWrongWord: "She used an angled fountain pen to write swirling gold graphite on the wedding invitations!",
      },
    },
    {
      id: "bibliography",
      word: "bibliography",
      root: "graph",
      rootParts: ["biblio", "graph", "y"],
      partOfSpeech: "noun",
      definition: "a list of the books written on a particular subject; it usually appears at the end of a book or report",
      clue: "Think of the final page of a research report that credits every book and source used.",
      studyExample: "Don't forget to list all four library books in your bibliography at the end of your report.",
      sentences: [
        "Ms. Lim reminded us to arrange every book title alphabetically in our _____.",
        "At the back of the volcano book, I checked the _____ to find three more books to borrow.",
        "Owen lost two points on his biography project because he forgot to attach a _____ of his sources.",
        "Every well-researched history essay ends with a neat _____ showing where the facts came from.",
      ],
      goofyMixUp: {
        wrongWord: "autograph",
        sentenceWithWrongWord: "At the very end of your science report, list all the books you read in a neat autograph!",
      },
    },
    {
      id: "paragraph",
      word: "paragraph",
      root: "graph",
      rootParts: ["para", "graph", ""],
      partOfSpeech: "noun",
      definition: "a section of writing that focuses on one point; it is indicated by a new line, indentation, or numbering",
      clue: "Think of a group of related sentences starting with an indent in an essay or story.",
      studyExample: "Remember to indent the first line every time you begin a new paragraph.",
      sentences: [
        "Each body _____ in your opinion essay should begin with a clear topic sentence.",
        "My teacher circled the start of the second _____ because I forgot to indent the first line.",
        "Read the opening _____ of chapter three and summarize the main idea in one sentence.",
        "Whenever a new character starts speaking in a story, you should start a fresh _____.",
      ],
      goofyMixUp: {
        wrongWord: "phonograph",
        sentenceWithWrongWord: "Don't forget to indent the first line when you start a brand-new phonograph in your essay!",
      },
    },
    {
      id: "telegraph",
      word: "telegraph",
      root: "graph",
      rootParts: ["tele", "graph", ""],
      partOfSpeech: "noun",
      definition: "a system for transmitting messages along a wire, especially one creating signals by making and breaking an electrical connection",
      clue: "Think of Samuel Morse's 1800s invention that sent electrical pulses over long wires.",
      studyExample: "Samuel Morse revolutionized long-distance communication when he invented the electrical telegraph.",
      sentences: [
        "In 1844, workers strung copper wires between Washington and Baltimore for the first public _____.",
        "Train stations across the frontier relied on the _____ to tap out coded alerts down the tracks.",
        "Before telephones existed, news traveled across continents in minutes thanks to the _____.",
        "At the history fair, Ben demonstrated how clicking a metal key sends pulses over a _____.",
      ],
      goofyMixUp: {
        wrongWord: "photocopier",
        sentenceWithWrongWord: "In the 1800s, railroad operators tapped Morse code signals along copper wires using the photocopier!",
      },
    },
    {
      id: "phonograph",
      word: "phonograph",
      root: "graph",
      rootParts: ["phono", "graph", ""],
      partOfSpeech: "noun",
      definition: "a record player; an instrument for reproducing sounds by means of the vibration of a stylus or needle following a spiral groove on a revolving disc",
      clue: "Think of Thomas Edison's vintage record player with a spinning disc and needle.",
      studyExample: "Thomas Edison amazed audiences when his early phonograph played back recorded music.",
      sentences: [
        "Grandma carefully lowered the tiny needle onto the spinning record on her vintage _____.",
        "In 1877, Thomas Edison invented the _____, allowing people to hear recorded voices for the first time.",
        "A warm crackle filled the antique shop as the spinning disc turned on the brass-horned _____.",
        "Before cassette tapes or streaming music existed, families played albums on a living-room _____.",
      ],
      goofyMixUp: {
        wrongWord: "telegraph",
        sentenceWithWrongWord: "Grandma gently placed the needle onto the spinning vinyl record on her vintage telegraph!",
      },
    },
  ],
};

export const ALL_VOCAB_UNITS: VocabUnit[] = [VOCAB_UNIT_4];
