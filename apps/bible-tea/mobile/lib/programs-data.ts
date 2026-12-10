import type { Ionicons } from "@expo/vector-icons";

type L = { en: string; es: string };

export interface ProgramDay {
  /** Story slug, as served by /v1/stories. */
  story: string;
  /** English ref of an entry in DAILY_VERSES, so the text exists in both languages. */
  verse: string;
  question: L;
}

export interface Program {
  id: string;
  title: L;
  subtitle: L;
  description: L;
  icon: keyof typeof Ionicons.glyphMap;
  gradient: readonly [string, string, string];
  /** Inclusive MM-DD window when the program is listed. Omit for year-round. */
  season?: { from: string; to: string };
  days: ProgramDay[];
}

export const PROGRAMS: Program[] = [
  {
    id: "peace-for-anxiety",
    title: { en: "7 Days of Peace", es: "7 días de paz" },
    subtitle: { en: "For anxiety and worry", es: "Para la ansiedad y la preocupación" },
    description: {
      en: "When your mind won't slow down. Seven short stories about people who were afraid, and the God who met them there.",
      es: "Cuando tu mente no se detiene. Siete historias cortas de personas que tuvieron miedo, y del Dios que las encontró allí.",
    },
    icon: "leaf-outline",
    gradient: ["#0F1A17", "#1E3A33", "#3F6B5C"],
    days: [
      { story: "jesus-stops-a-storm", verse: "John 14:27", question: { en: "What storm are you in right now, and what would it look like to hand it to Jesus?", es: "¿En qué tormenta estás ahora, y cómo sería entregársela a Jesús?" } },
      { story: "david-writes-psalm-23", verse: "Psalm 23:4", question: { en: "Which line of Psalm 23 do you most need to believe today?", es: "¿Qué línea del Salmo 23 más necesitas creer hoy?" } },
      { story: "elijah-runs-from-jezebel", verse: "Matthew 11:28", question: { en: "Elijah needed sleep and food before answers. What does your body need from you today?", es: "Elías necesitó dormir y comer antes de recibir respuestas. ¿Qué necesita tu cuerpo de ti hoy?" } },
      { story: "walking-on-water", verse: "Psalm 56:3", question: { en: "Where are you looking at the waves instead of at Jesus?", es: "¿Dónde estás mirando las olas en lugar de mirar a Jesús?" } },
      { story: "mary-and-martha", verse: "Psalm 46:10", question: { en: "What is one thing you could set down today to sit still for five minutes?", es: "¿Qué cosa podrías dejar hoy para quedarte quieto cinco minutos?" } },
      { story: "psalm-139-fully-known", verse: "Psalm 139:23", question: { en: "God already knows every anxious thought. Which one will you say to him out loud?", es: "Dios ya conoce cada pensamiento ansioso. ¿Cuál le dirás en voz alta?" } },
      { story: "gethsemane", verse: "Philippians 4:7", question: { en: "Jesus prayed honestly on his darkest night. What honest prayer do you need to pray?", es: "Jesús oró con honestidad en su noche más oscura. ¿Qué oración honesta necesitas hacer?" } },
    ],
  },
  {
    id: "courage",
    title: { en: "7 Days of Courage", es: "7 días de valentía" },
    subtitle: { en: "Heroes who faced giants", es: "Héroes que enfrentaron gigantes" },
    description: {
      en: "Shepherds, queens and exiles who were outnumbered and afraid. Find out where their courage came from.",
      es: "Pastores, reinas y exiliados que estaban en desventaja y con miedo. Descubre de dónde vino su valentía.",
    },
    icon: "shield-outline",
    gradient: ["#1A120C", "#3D2615", "#7A4A24"],
    days: [
      { story: "david-and-goliath", verse: "2 Chronicles 20:15", question: { en: "What giant are you facing, and what has God already brought you through?", es: "¿Qué gigante enfrentas, y de qué te ha sacado Dios antes?" } },
      { story: "joshua-and-jericho", verse: "Joshua 1:9", question: { en: "Joshua's plan made no sense on paper. Where is God asking you to trust a strange plan?", es: "El plan de Josué no tenía sentido en papel. ¿Dónde te pide Dios confiar en un plan extraño?" } },
      { story: "gideon-vs-the-midianites", verse: "2 Corinthians 12:9", question: { en: "Gideon felt like the least. Where do you feel too small for what's in front of you?", es: "Gedeón se sentía el menor. ¿Dónde te sientes demasiado pequeño para lo que tienes delante?" } },
      { story: "deborah-and-jael", verse: "Deuteronomy 31:8", question: { en: "Deborah led when others held back. Who needs you to step up this week?", es: "Débora lideró cuando otros se echaron atrás. ¿Quién necesita que des un paso al frente esta semana?" } },
      { story: "esther-saves-her-people", verse: "Psalm 27:1", question: { en: "Esther said, \"If I perish, I perish.\" What would you do if you weren't afraid?", es: "Ester dijo: «Si perezco, que perezca». ¿Qué harías si no tuvieras miedo?" } },
      { story: "the-fiery-furnace", verse: "Isaiah 43:2", question: { en: "God didn't keep them out of the fire; he met them in it. Where do you need him to meet you?", es: "Dios no los libró del fuego; los encontró dentro. ¿Dónde necesitas que te encuentre?" } },
      { story: "daniel-and-the-lions-den", verse: "Psalm 118:6", question: { en: "Daniel kept praying when it was dangerous. What daily habit will you protect?", es: "Daniel siguió orando cuando era peligroso. ¿Qué hábito diario vas a proteger?" } },
    ],
  },
  {
    id: "meet-jesus",
    title: { en: "Meet Jesus in 7 Days", es: "Conoce a Jesús en 7 días" },
    subtitle: { en: "His life, death and resurrection", es: "Su vida, muerte y resurrección" },
    description: {
      en: "Start at the manger and end at the empty tomb. A week with the person at the center of the Bible.",
      es: "Empieza en el pesebre y termina en la tumba vacía. Una semana con la persona en el centro de la Biblia.",
    },
    icon: "sunny-outline",
    gradient: ["#1A160C", "#3D3215", "#8A6A26"],
    days: [
      { story: "birth-of-jesus", verse: "John 1:14", question: { en: "God arrived as a baby in a feeding trough. What does that tell you about how he comes close?", es: "Dios llegó como un bebé en un pesebre. ¿Qué te dice eso de cómo se acerca a nosotros?" } },
      { story: "water-to-wine", verse: "Psalm 34:8", question: { en: "Jesus' first miracle saved a party. Where could you use his help in an ordinary moment?", es: "El primer milagro de Jesús salvó una fiesta. ¿Dónde te vendría bien su ayuda en un momento cotidiano?" } },
      { story: "the-woman-at-the-well", verse: "John 3:17", question: { en: "Jesus knew everything about her and still offered her life. What would you want him to know about you?", es: "Jesús sabía todo de ella y aun así le ofreció vida. ¿Qué te gustaría que él supiera de ti?" } },
      { story: "feeding-5000", verse: "Psalm 23:1", question: { en: "A boy gave five loaves and two fish. What small thing could you hand over to God today?", es: "Un niño dio cinco panes y dos peces. ¿Qué cosa pequeña podrías entregarle hoy a Dios?" } },
      { story: "lazarus-lives-again", verse: "John 11:25", question: { en: "Jesus wept before he raised Lazarus. How does it feel to know he grieves with you?", es: "Jesús lloró antes de resucitar a Lázaro. ¿Cómo te hace sentir saber que él llora contigo?" } },
      { story: "the-crucifixion", verse: "Romans 5:8", question: { en: "\"It is finished.\" What are you still trying to earn that Jesus already paid for?", es: "«Consumado es». ¿Qué sigues intentando ganar que Jesús ya pagó?" } },
      { story: "the-resurrection", verse: "Mark 16:6", question: { en: "If the tomb is really empty, what changes for you this week?", es: "Si la tumba de verdad está vacía, ¿qué cambia para ti esta semana?" } },
    ],
  },
  {
    id: "starting-over",
    title: { en: "Starting Over: 7 Days", es: "Empezar de nuevo: 7 días" },
    subtitle: { en: "Forgiveness and second chances", es: "Perdón y segundas oportunidades" },
    description: {
      en: "For the days you feel too far gone. Seven stories of people God brought back.",
      es: "Para los días en que te sientes demasiado lejos. Siete historias de personas a las que Dios hizo volver.",
    },
    icon: "refresh-outline",
    gradient: ["#14101C", "#2C2140", "#5A4580"],
    days: [
      { story: "the-prodigal-son", verse: "1 John 3:1", question: { en: "The father ran to his son before he could finish his apology. How do you picture God reacting to you?", es: "El padre corrió hacia su hijo antes de que terminara de disculparse. ¿Cómo imaginas que Dios reacciona contigo?" } },
      { story: "psalm-51-a-broken-king", verse: "Psalm 51:10", question: { en: "David didn't make excuses. What do you need to own honestly before God?", es: "David no puso excusas. ¿Qué necesitas reconocer con honestidad ante Dios?" } },
      { story: "go-ahead-throw-a-stone", verse: "John 3:17", question: { en: "Jesus said, \"Neither do I condemn you.\" Whose condemnation are you still carrying?", es: "Jesús dijo: «Ni yo te condeno». ¿La condena de quién sigues cargando?" } },
      { story: "zacchaeus-climbs-a-tree", verse: "Ephesians 2:8", question: { en: "Jesus went to Zacchaeus' house before he changed. What would change if you believed grace comes first?", es: "Jesús fue a casa de Zaqueo antes de que cambiara. ¿Qué cambiaría si creyeras que la gracia va primero?" } },
      { story: "joseph-forgives-his-brothers", verse: "Colossians 3:13", question: { en: "Joseph forgave the brothers who sold him. Who are you finding it hard to forgive?", es: "José perdonó a los hermanos que lo vendieron. ¿A quién te cuesta perdonar?" } },
      { story: "peters-three-denials", verse: "Psalm 34:18", question: { en: "Peter failed at the worst moment. Which failure do you replay most?", es: "Pedro falló en el peor momento. ¿Qué fracaso repasas más en tu mente?" } },
      { story: "god-gives-a-second-chance", verse: "Lamentations 3:23", question: { en: "After the golden calf, God renewed his covenant. What would a fresh start look like for you tomorrow?", es: "Después del becerro de oro, Dios renovó su pacto. ¿Cómo sería para ti empezar de nuevo mañana?" } },
    ],
  },
  {
    id: "women-of-faith",
    title: { en: "Women of Faith: 7 Days", es: "Mujeres de fe: 7 días" },
    subtitle: { en: "Brave, loyal and unforgettable", es: "Valientes, leales e inolvidables" },
    description: {
      en: "Ruth, Hannah, Deborah, Esther, Mary and more. Seven women whose faith changed the story.",
      es: "Rut, Ana, Débora, Ester, María y más. Siete mujeres cuya fe cambió la historia.",
    },
    icon: "flower-outline",
    gradient: ["#1C0F14", "#40212C", "#80455A"],
    days: [
      { story: "ruth-and-naomi", verse: "Proverbs 17:17", question: { en: "Ruth refused to leave Naomi alone. Who in your life needs you to stay?", es: "Rut se negó a dejar sola a Noemí. ¿Quién en tu vida necesita que te quedes?" } },
      { story: "hannahs-prayer", verse: "Psalm 34:17", question: { en: "Hannah prayed so honestly that the priest thought she was drunk. What do you need to pour out?", es: "Ana oró con tanta sinceridad que el sacerdote pensó que estaba ebria. ¿Qué necesitas derramar tú?" } },
      { story: "deborah-and-jael", verse: "Proverbs 31:25", question: { en: "Deborah was a judge, a prophet and a leader. Where is God giving you influence?", es: "Débora fue jueza, profeta y líder. ¿Dónde te está dando Dios influencia?" } },
      { story: "esther-saves-her-people", verse: "Ecclesiastes 3:1", question: { en: "\"For such a time as this.\" What might you be in your place for?", es: "«Para esta hora». ¿Para qué podrías estar tú en el lugar donde estás?" } },
      { story: "angel-visits-mary", verse: "Luke 1:37", question: { en: "Mary said yes before she understood. What is God asking you to say yes to?", es: "María dijo que sí antes de entender. ¿A qué te pide Dios que digas que sí?" } },
      { story: "jairus-daughter-and-the-bleeding-woman", verse: "Hebrews 11:1", question: { en: "She reached for Jesus after twelve years of waiting. What have you stopped asking him for?", es: "Ella extendió la mano hacia Jesús después de doce años de espera. ¿Qué has dejado de pedirle?" } },
      { story: "the-resurrection", verse: "Psalm 30:5", question: { en: "Women were the first to see the risen Jesus. Who could you tell about him?", es: "Las mujeres fueron las primeras en ver a Jesús resucitado. ¿A quién podrías hablarle de él?" } },
    ],
  },
  {
    id: "kings-and-prophets",
    title: { en: "Kings and Prophets: 7 Days", es: "Reyes y profetas: 7 días" },
    subtitle: { en: "Power, fire and second chances", es: "Poder, fuego y segundas oportunidades" },
    description: {
      en: "Shepherd kings, wise rulers and prophets who called down fire. What God looks for in a leader.",
      es: "Reyes pastores, gobernantes sabios y profetas que hicieron caer fuego del cielo. Lo que Dios busca en un líder.",
    },
    icon: "flame-outline",
    gradient: ["#1C0E0B", "#401C15", "#803626"],
    days: [
      { story: "samuel-anoints-david", verse: "Proverbs 4:23", question: { en: "God chose the youngest son nobody invited. Where do you feel overlooked?", es: "Dios escogió al hijo menor al que nadie invitó. ¿Dónde te sientes pasado por alto?" } },
      { story: "solomons-wisdom", verse: "James 1:5", question: { en: "Solomon could ask for anything and asked for wisdom. What would you ask for?", es: "Salomón podía pedir cualquier cosa y pidió sabiduría. ¿Qué pedirías tú?" } },
      { story: "elijah-on-mount-carmel", verse: "Jeremiah 33:3", question: { en: "Elijah's prayer was short; God's answer was fire. What will you ask for boldly today?", es: "La oración de Elías fue corta; la respuesta de Dios fue fuego. ¿Qué pedirás con valentía hoy?" } },
      { story: "elijah-taken-to-heaven", verse: "Hebrews 12:1", question: { en: "Elisha refused to leave his mentor. Who is passing faith on to you, or through you?", es: "Eliseo no quiso separarse de su maestro. ¿Quién te está pasando la fe a ti, o a través de ti?" } },
      { story: "isaiahs-call", verse: "Isaiah 6:3", question: { en: "\"Here am I. Send me.\" What would it take for you to say that?", es: "«Heme aquí, envíame a mí». ¿Qué haría falta para que tú dijeras eso?" } },
      { story: "jonah-and-the-whale", verse: "Lamentations 3:22", question: { en: "Jonah ran the other way and God still gave him a second chance. Where do you need one?", es: "Jonás huyó en dirección contraria y aun así Dios le dio otra oportunidad. ¿Dónde necesitas una tú?" } },
      { story: "josiah-finds-the-lost-book", verse: "Psalm 119:105", question: { en: "A young king found God's word and it changed a nation. What could it change in you?", es: "Un rey joven encontró la palabra de Dios y cambió una nación. ¿Qué podría cambiar en ti?" } },
    ],
  },
  {
    id: "whole-bible",
    title: { en: "The Whole Bible in 14 Days", es: "Toda la Biblia en 14 días" },
    subtitle: { en: "The big story, start to finish", es: "La gran historia, de principio a fin" },
    description: {
      en: "From creation to the new heaven and earth. Two weeks to see how every part of the Bible fits together.",
      es: "De la creación al cielo nuevo y la tierra nueva. Dos semanas para ver cómo encaja cada parte de la Biblia.",
    },
    icon: "book-outline",
    gradient: ["#0C121C", "#152640", "#264A80"],
    days: [
      { story: "creation", verse: "Genesis 1:1", question: { en: "Everything starts with God making something good. What in creation makes you wonder?", es: "Todo empieza con Dios creando algo bueno. ¿Qué de la creación te asombra?" } },
      { story: "adam-and-eve", verse: "Romans 6:23", question: { en: "Adam and Eve hid from God. What do you tend to hide from him?", es: "Adán y Eva se escondieron de Dios. ¿Qué sueles esconderle tú?" } },
      { story: "noahs-ark", verse: "Lamentations 3:23", question: { en: "After the flood God made a promise with a rainbow. Which of his promises do you hold on to?", es: "Después del diluvio Dios hizo una promesa con un arcoíris. ¿A qué promesa suya te aferras?" } },
      { story: "abrahams-call", verse: "2 Corinthians 5:7", question: { en: "Abraham left home without knowing where he was going. What step is God asking you to take?", es: "Abraham dejó su casa sin saber a dónde iba. ¿Qué paso te pide Dios que des?" } },
      { story: "joseph-forgives-his-brothers", verse: "Romans 8:28", question: { en: "What his brothers meant for evil, God meant for good. Where could that be true for you?", es: "Lo que sus hermanos pensaron para mal, Dios lo encaminó para bien. ¿Dónde podría ser cierto eso para ti?" } },
      { story: "crossing-the-red-sea", verse: "Exodus 14:14", question: { en: "God made a road where there was none. What feels impossible right now?", es: "Dios abrió un camino donde no había ninguno. ¿Qué te parece imposible ahora mismo?" } },
      { story: "the-ten-commandments", verse: "Deuteronomy 6:5", question: { en: "God rescued his people first and gave the rules second. Why does that order matter?", es: "Dios rescató a su pueblo primero y dio las normas después. ¿Por qué importa ese orden?" } },
      { story: "david-becomes-king", verse: "Psalm 27:14", question: { en: "David waited years between being anointed and becoming king. What are you waiting for?", es: "David esperó años entre su unción y su reinado. ¿Qué estás esperando tú?" } },
      { story: "jerusalem-burns", verse: "Jeremiah 29:11", question: { en: "Even in exile God said he had plans for his people. Where do you need hope after a loss?", es: "Aun en el exilio Dios dijo que tenía planes para su pueblo. ¿Dónde necesitas esperanza después de una pérdida?" } },
      { story: "birth-of-jesus", verse: "Isaiah 9:6", question: { en: "Centuries of promises pointed to this night. Which promise about Jesus means most to you?", es: "Siglos de promesas apuntaban a esta noche. ¿Qué promesa sobre Jesús significa más para ti?" } },
      { story: "the-crucifixion", verse: "Isaiah 53:5", question: { en: "Isaiah wrote about this centuries before. What does Jesus' death mean to you personally?", es: "Isaías escribió sobre esto siglos antes. ¿Qué significa para ti personalmente la muerte de Jesús?" } },
      { story: "the-resurrection", verse: "John 14:19", question: { en: "\"Because I live, you also will live.\" How does that change how you see death?", es: "«Porque yo vivo, y vosotros también viviréis». ¿Cómo cambia eso tu forma de ver la muerte?" } },
      { story: "pentecost", verse: "2 Corinthians 3:17", question: { en: "The Spirit turned scared followers into bold ones. Where do you need that boldness?", es: "El Espíritu convirtió a seguidores asustados en valientes. ¿Dónde necesitas esa valentía?" } },
      { story: "the-new-heaven-and-new-earth", verse: "Revelation 21:4", question: { en: "The story ends with God wiping away every tear. Which tear are you waiting for him to wipe away?", es: "La historia termina con Dios enjugando toda lágrima. ¿Qué lágrima esperas que él enjugue?" } },
    ],
  },
  {
    id: "road-to-easter",
    title: { en: "Road to Easter: 40 Days", es: "Camino a la Pascua: 40 días" },
    subtitle: { en: "A Lent journey with Jesus", es: "Un camino de Cuaresma con Jesús" },
    description: {
      en: "Forty days walking with Jesus from the desert to the empty tomb, one story a day.",
      es: "Cuarenta días caminando con Jesús del desierto a la tumba vacía, una historia al día.",
    },
    icon: "trail-sign-outline",
    gradient: ["#160F1C", "#33213F", "#6B4580"],
    season: { from: "01-20", to: "04-30" },
    days: [
      { story: "jesus-gets-baptized", verse: "1 John 3:1", question: { en: "Before Jesus did a single miracle, the Father said he was loved. Do you believe God's love comes before your performance?", es: "Antes de que Jesús hiciera un solo milagro, el Padre dijo que lo amaba. ¿Crees que el amor de Dios va antes que lo que haces?" } },
      { story: "40-days-in-the-desert", verse: "Matthew 4:4", question: { en: "Jesus answered temptation with Scripture. What temptation will you face this Lent?", es: "Jesús respondió a la tentación con la Escritura. ¿Qué tentación enfrentarás en esta Cuaresma?" } },
      { story: "meeting-the-first-disciples", verse: "Matthew 6:33", question: { en: "They left their nets to follow him. What might you leave behind this Lent?", es: "Dejaron sus redes para seguirlo. ¿Qué podrías dejar atrás en esta Cuaresma?" } },
      { story: "water-to-wine", verse: "Psalm 34:8", question: { en: "Jesus saved the best for last. Where are you waiting for something better?", es: "Jesús guardó lo mejor para el final. ¿Dónde estás esperando algo mejor?" } },
      { story: "nicodemus-comes-at-night", verse: "John 3:16", question: { en: "Nicodemus came at night with his questions. What question would you bring to Jesus?", es: "Nicodemo vino de noche con sus preguntas. ¿Qué pregunta le llevarías a Jesús?" } },
      { story: "the-woman-at-the-well", verse: "John 3:17", question: { en: "Jesus crossed every social line to talk to her. Who is he asking you to cross a line for?", es: "Jesús cruzó todas las barreras sociales para hablar con ella. ¿Por quién te pide que cruces una barrera?" } },
      { story: "healing-at-the-pool", verse: "Psalm 147:3", question: { en: "\"Do you want to be made well?\" How would you honestly answer that today?", es: "«¿Quieres ser sano?» ¿Cómo responderías hoy con honestidad?" } },
      { story: "the-miraculous-catch", verse: "Matthew 7:7", question: { en: "Peter tried one more time because Jesus said so. Where do you need to try again?", es: "Pedro lo intentó una vez más porque Jesús se lo dijo. ¿Dónde necesitas intentarlo de nuevo?" } },
      { story: "touching-the-leper", verse: "Psalm 145:9", question: { en: "Jesus touched a man no one would touch. Who around you feels untouchable?", es: "Jesús tocó a un hombre al que nadie tocaba. ¿Quién a tu alrededor se siente intocable?" } },
      { story: "through-the-roof", verse: "Ecclesiastes 4:9", question: { en: "Four friends carried a man to Jesus. Who could you carry to him in prayer?", es: "Cuatro amigos llevaron a un hombre a Jesús. ¿A quién podrías llevarle tú en oración?" } },
      { story: "matthew-leaves-everything", verse: "Romans 5:8", question: { en: "Jesus called a tax collector everyone hated. Who have you written off?", es: "Jesús llamó a un recaudador al que todos odiaban. ¿A quién has dado por perdido?" } },
      { story: "the-centurions-faith", verse: "Matthew 17:20", question: { en: "The centurion believed Jesus' word was enough. Where do you need that kind of faith?", es: "El centurión creyó que bastaba con la palabra de Jesús. ¿Dónde necesitas esa clase de fe?" } },
      { story: "the-widows-son-lives-again", verse: "Psalm 34:18", question: { en: "Jesus saw a grieving mother and his heart went out to her. What grief can you bring to him?", es: "Jesús vio a una madre de luto y se compadeció de ella. ¿Qué dolor puedes llevarle?" } },
      { story: "jesus-stops-a-storm", verse: "Psalm 46:1", question: { en: "The disciples asked Jesus if he even cared. When have you felt that way?", es: "Los discípulos le preguntaron a Jesús si le importaba lo que les pasaba. ¿Cuándo te has sentido así?" } },
      { story: "jairus-daughter-and-the-bleeding-woman", verse: "Mark 9:24", question: { en: "\"Don't be afraid, only believe.\" What fear do you need to trade for trust?", es: "«No temas, cree solamente». ¿Qué miedo necesitas cambiar por confianza?" } },
      { story: "feeding-5000", verse: "Psalm 23:1", question: { en: "There was more left over than they started with. Where have you seen God provide more than enough?", es: "Sobró más de lo que tenían al principio. ¿Dónde has visto a Dios proveer más que suficiente?" } },
      { story: "walking-on-water", verse: "Psalm 56:3", question: { en: "Peter sank when he looked at the wind. What has your attention right now?", es: "Pedro se hundió cuando miró el viento. ¿Qué tiene tu atención ahora mismo?" } },
      { story: "a-mothers-desperate-faith", verse: "Hebrews 4:16", question: { en: "She kept asking even when Jesus seemed silent. What will you keep asking for?", es: "Ella siguió pidiendo aunque Jesús parecía callar. ¿Qué seguirás pidiendo tú?" } },
      { story: "peters-big-confession", verse: "John 14:6", question: { en: "\"Who do you say that I am?\" How would you answer Jesus today?", es: "«¿Quién decís que soy yo?» ¿Cómo le responderías hoy a Jesús?" } },
      { story: "the-transfiguration", verse: "Hebrews 12:2", question: { en: "The disciples saw Jesus' glory before the cross. What reminds you who he really is?", es: "Los discípulos vieron la gloria de Jesús antes de la cruz. ¿Qué te recuerda quién es él realmente?" } },
      { story: "the-good-samaritan", verse: "Mark 12:31", question: { en: "The hero was the person nobody expected. Who is your neighbor this week?", es: "El héroe fue la persona que nadie esperaba. ¿Quién es tu prójimo esta semana?" } },
      { story: "mary-and-martha", verse: "Psalm 46:10", question: { en: "Martha was busy for Jesus; Mary was with Jesus. Which are you this week?", es: "Marta estaba ocupada para Jesús; María estaba con Jesús. ¿Cuál eres tú esta semana?" } },
      { story: "teaching-them-to-pray", verse: "1 Thessalonians 5:17", question: { en: "Jesus gave a simple prayer anyone can pray. Can you pray it slowly today?", es: "Jesús dio una oración sencilla que cualquiera puede hacer. ¿Puedes orarla despacio hoy?" } },
      { story: "born-blind-now-sees", verse: "John 8:12", question: { en: "\"I was blind, now I see.\" What has God helped you see differently?", es: "«Habiendo yo sido ciego, ahora veo». ¿Qué te ha ayudado Dios a ver de otra manera?" } },
      { story: "the-good-shepherd", verse: "Psalm 23:2-3", question: { en: "The shepherd knows each sheep by name. How does it feel to be known like that?", es: "El pastor conoce a cada oveja por su nombre. ¿Cómo se siente ser conocido así?" } },
      { story: "the-prodigal-son", verse: "1 John 3:1", question: { en: "Are you more like the younger son or the older one right now?", es: "¿Te pareces más al hijo menor o al mayor en este momento?" } },
      { story: "lazarus-lives-again", verse: "John 11:25", question: { en: "Jesus waited, and it looked too late. Where does God seem late in your life?", es: "Jesús esperó, y parecía demasiado tarde. ¿Dónde parece Dios llegar tarde en tu vida?" } },
      { story: "zacchaeus-climbs-a-tree", verse: "Ephesians 2:8", question: { en: "Zacchaeus climbed a tree just to see Jesus. What are you willing to do to see him more clearly?", es: "Zaqueo se subió a un árbol solo para ver a Jesús. ¿Qué estás dispuesto a hacer para verlo con más claridad?" } },
      { story: "anointed-at-bethany", verse: "Psalm 103:1", question: { en: "Mary poured her most valuable possession on Jesus. What could you give him wholeheartedly?", es: "María derramó sobre Jesús lo más valioso que tenía. ¿Qué podrías darle tú de todo corazón?" } },
      { story: "palm-sunday", verse: "Psalm 24:8", question: { en: "The crowd shouted Hosanna, then turned days later. How steady is your praise?", es: "La multitud gritó «Hosanna» y días después cambió de opinión. ¿Qué tan firme es tu alabanza?" } },
      { story: "jesus-flips-tables", verse: "Psalm 51:10", question: { en: "Jesus cleared out what didn't belong in God's house. What needs clearing out in you?", es: "Jesús sacó lo que no pertenecía a la casa de Dios. ¿Qué necesita salir de ti?" } },
      { story: "the-greatest-commandment", verse: "Deuteronomy 6:5", question: { en: "Love God, love your neighbor. Which one is harder for you right now?", es: "Ama a Dios, ama a tu prójimo. ¿Cuál te cuesta más ahora mismo?" } },
      { story: "judas-makes-a-deal", verse: "Proverbs 4:23", question: { en: "Judas traded Jesus for thirty pieces of silver. What competes with Jesus for your heart?", es: "Judas cambió a Jesús por treinta piezas de plata. ¿Qué compite con Jesús por tu corazón?" } },
      { story: "the-last-supper", verse: "John 15:13", question: { en: "Jesus washed feet the night before he died. Who could you serve like that this week?", es: "Jesús lavó pies la noche antes de morir. ¿A quién podrías servir así esta semana?" } },
      { story: "gethsemane", verse: "Matthew 26:41", question: { en: "\"Not my will, but yours.\" What are you struggling to surrender?", es: "«No se haga mi voluntad, sino la tuya». ¿Qué te cuesta entregar?" } },
      { story: "peters-three-denials", verse: "Lamentations 3:22", question: { en: "Peter wept bitterly, but his story didn't end there. What failure do you need to bring to Jesus?", es: "Pedro lloró amargamente, pero su historia no terminó allí. ¿Qué fracaso necesitas llevarle a Jesús?" } },
      { story: "jesus-before-pilate", verse: "John 8:32", question: { en: "Pilate asked, \"What is truth?\" while the Truth stood in front of him. What truth are you avoiding?", es: "Pilato preguntó: «¿Qué cosa es verdad?» mientras la Verdad estaba delante de él. ¿Qué verdad estás evitando?" } },
      { story: "the-crucifixion", verse: "John 19:30", question: { en: "\"It is finished.\" What does it mean to you that nothing is left to pay?", es: "«Consumado es». ¿Qué significa para ti que no queda nada por pagar?" } },
      { story: "buried-in-a-borrowed-tomb", verse: "Psalm 30:5", question: { en: "Saturday was silent and dark. How do you wait when God seems quiet?", es: "El sábado fue silencioso y oscuro. ¿Cómo esperas cuando Dios parece callado?" } },
      { story: "the-resurrection", verse: "Mark 16:6", question: { en: "He is risen. What will you carry from these forty days into the rest of your year?", es: "Ha resucitado. ¿Qué te llevarás de estos cuarenta días al resto del año?" } },
    ],
  },
];
