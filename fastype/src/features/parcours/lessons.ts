// Le parcours : 8 chapitres de 15 leçons.
// Une ligne : [touche affichée, nom, type, touches nouvelles, texte].
// Règle : une leçon n'utilise que des touches déjà apprises (vérifié par lessons.test.ts).
export type GameKind = "ballons" | "etoiles" | "memoire" | "course" | "chat" | "vague" | "pont" | "fenetres" | "ricochets";
export type LessonKind = "touches" | "mots" | "phrase" | GameKind;
type Row = [cap: string, name: string, kind: LessonKind, keys: string, text: string];

export interface Chapter {
  name: string;
  place: string;
  /** Vitesse visée, en mots par minute. */
  goal: number;
  intro: string;
  lessons: Row[];
}

export interface Lesson {
  index: number;
  chapter: number;
  goal: number;
  cap: string;
  name: string;
  kind: LessonKind;
  /** Touches nouvelles de la leçon. */
  keys: string;
  text: string;
}

export const COURSE: Chapter[] = [
  {
    name: "Premiers repères", place: "La côte bretonne à l'aube", goal: 8,
    intro: "Pose tes index sur F et J. Tu peux sentir les petits reliefs sans regarder.",
    lessons: [
      ["F J", "Les deux index", "touches", "fj", "ffjjffjjfjfjffjjfjfj"],
      ["Espace", "La barre espace", "touches", " ", "ff jj fj jf ffj jjf fjf jfj"],
      ["D K", "Les deux majeurs", "touches", "dk", "dd kk dk kd ddk kkd dkd kdk"],
      ["F D J K", "Quatre touches", "touches", "", "fd jk df kj fdj kjf dkf jdk fkd"],
      ["Jeu", "Étoiles filantes", "etoiles", "", "f j d k"],
      ["S L", "Les deux annulaires", "touches", "sl", "ss ll sl ls ssl lls sls lsl sdl lks"],
      ["S D F", "Trois doigts à la fois", "touches", "", "sdf lkj fds jkl sld kfj dsl jkf sfl"],
      ["Q M", "Les deux auriculaires", "touches", "qm", "qq mm qm mq qqm mmq qmq mqm qsm mlq"],
      ["Q S D F", "Main gauche", "touches", "", "qsdf fdsq qdsf sqfd dfqs fsqd qfds"],
      ["J K L M", "Main droite", "touches", "", "jklm mlkj jlkm kjml lmjk mkjl jmkl"],
      ["Jeu", "Mémoire", "memoire", "", "fd jk sl qm fj dk ql sm dfj klm"],
      ["Q à M", "Les huit touches", "touches", "", "qsdf mlkj fdsq jklm qmsl dkfj sqml jfkd"],
      ["Alterne", "Une main puis l'autre", "touches", "", "qm sl dk fj ms ld kf jq lq mf ks jd"],
      ["Série", "Sans t'arrêter", "touches", "", "qsdf jklm fjdk slqm mlkj fdsq dksl qmfj jfkd lsmq"],
      ["Jeu", "Montgolfières", "ballons", "", "fd jk sl qm dfs klm qsd mlk fjs dkl sq lm jfk mds"],
    ],
  },
  {
    name: "Premiers mots", place: "La Provence en fleurs", goal: 10,
    intro: "Avec E et I, tu peux déjà écrire de vrais mots.",
    lessons: [
      ["E", "Le majeur gauche monte", "touches", "e", "ee de ed le me se des les mes elle sel"],
      ["I", "Le majeur droit monte", "touches", "i", "ii ki ik il si dis lis mis ski idem"],
      ["Mots", "elle, fille, miel", "mots", "", "elle fille miel sel ski film mille demi file selle"],
      ["Mots", "Les tout petits mots", "mots", "", "je me le se de il si les des mes je dis si je lis il me mime"],
      ["Jeu", "Étoiles filantes", "etoiles", "", "e i q s d f j k l m"],
      ["G", "L'index gauche au centre", "touches", "g", "gg fg gf gel gifle gilde sigle gemme figes"],
      ["H", "L'index droit au centre", "touches", "h", "hh jh hj gh hg hi hisse hisses je hisse il hisse"],
      ["Mots", "glisse, siffle, gel", "mots", "", "glisse siffle hisse gel gifle ski fief semelle mises"],
      ["LL SS", "Les lettres doubles", "mots", "", "elle mille fille selle glisse siffle hisse missile gemme"],
      ["Jeu", "Mémoire", "memoire", "", "sel miel elle film demi glisse fille semelle siffle missile"],
      ["Suite", "Petites suites", "phrase", "", "elle siffle si je glisse il hisse le ski elle file"],
      ["Mots", "Des mots plus longs", "mots", "", "missile semelles filles gifles sigles demies glisses siffles"],
      ["Jeu", "La course", "course", "", "elle file je glisse il siffle elle me lisse les semelles"],
      ["Suite", "Sans t'arrêter", "phrase", "", "je me dis si elle glisse elle siffle il lisse les semelles de mes skis"],
      ["Jeu", "Montgolfières", "ballons", "", "elle ski miel gel film fille glisse siffle mille selle demi file hisse semelle"],
    ],
  },
  {
    name: "Ligne du haut", place: "Un lac dans les Alpes", goal: 12,
    intro: "Tes doigts montent d'une ligne, puis reviennent toujours à leur place.",
    lessons: [
      ["R U", "Les index montent", "touches", "ru", "rr uu ru ur rue sur mur dur lire rire jus"],
      ["Mots", "musique, heure, lueur", "mots", "", "musique heure lueur figure guide jeudi quelle leur"],
      ["T Y", "Les index vers le centre", "touches", "ty", "tt yy ty yt tu juste style truite rythme titre"],
      ["Mots", "titre, juste, rythme", "mots", "", "tu ris sur le rythme le titre est juste et utile"],
      ["Jeu", "Étoiles filantes", "etoiles", "", "r u t y e i g h"],
      ["A P", "Les auriculaires montent", "touches", "ap", "aa pp ap pa papa plage pirate salade tapis"],
      ["Mots", "plage, pirate, salade", "mots", "", "le pirate parle sur la plage la pluie passe"],
      ["Jeu", "Mémoire", "memoire", "", "rue plage tigre pirate salade musique figure tapis heure papaye"],
      ["Z O", "Les annulaires montent", "touches", "zo", "zz oo zo oz zoo douze ours route gazelle orage"],
      ["Mots", "douze, orage, gazelle", "mots", "", "le gros ours du zoo regarde passer douze gazelles"],
      ["A à P", "Toute la ligne du haut", "touches", "", "azerty poiuy aze poi rtu yui trop pour azote tirer"],
      ["Phrase", "La tortue et le tigre", "phrase", "", "la tortue regarde le tigre dormir sous le parasol"],
      ["Jeu", "La course", "course", "", "pour taper sur le rythme il faut garder les doigts souples et lire mot par mot"],
      ["Phrase", "Le potager", "phrase", "", "papa ramasse des tomates et de la salade pour le repas du soir"],
      ["Jeu", "Montgolfières", "ballons", "", "route plage tigre orage douze pirate musique salade tortue gazelle parasol guitare tomate portrait"],
    ],
  },
  {
    name: "Ligne du bas", place: "Une forêt de montagne", goal: 14,
    intro: "Les dernières lettres. Descends le doigt sans bouger le poignet.",
    lessons: [
      ["V N", "Les index descendent", "touches", "vn", "vv nn vn nv vent neige lune navire savon vague"],
      ["Mots", "vent, neige, navire", "mots", "", "le vent pousse un navire vers une longue vague"],
      ["B ,", "Le B et la virgule", "touches", "b,", "bb ,, b, ,b robot, bonbon, bulle, bateau, banane"],
      ["Mots", "robot, bulle, banane", "mots", "", "un robot, une bulle, un bonbon, une banane bleue"],
      ["Jeu", "Étoiles filantes", "etoiles", "", "v n b , a z o p r t"],
      ["C X", "Majeur et annulaire", "touches", "cx", "cc xx cx xc cinq deux choix taxi chocolat exact"],
      ["Mots", "taxi, choix, chocolat", "mots", "", "deux taxis, cinq choux, dix cactus, six chocolats"],
      ["W", "L'auriculaire descend", "touches", "w", "ww wq qw kiwi wagon clown web sandwich"],
      ["Jeu", "Mémoire", "memoire", "", "vent robot taxi wagon neige choix navire clown bonbon chocolat"],
      ["Gauche", "Main gauche seule", "mots", "", "carte cravate verre bravade extra tarte brave cerf zeste texte"],
      ["Droite", "Main droite seule", "mots", "", "oui non pion union jupon poli million opinion loin nylon"],
      ["Phrase", "Le clown et le kiwi", "phrase", "", "un clown mange un kiwi dans le wagon du fond, puis il chante"],
      ["Jeu", "La course", "course", "", "dans la brume du matin, un cerf traverse la prairie sans faire de bruit"],
      ["Phrase", "Toutes les lettres", "phrase", "", "voyez ce brave koala qui chante, danse le jazz et mange dix kiwis"],
      ["Jeu", "Le pont de bois", "pont", "", "bois loup cerf biche nid sac noix lac ours mousse sapin renard hibou castor tronc brume feuille racine sentier torrent chemin branche planche cascade rocher cabane chouette buisson champignon montagne ruisseau promenade"],
    ],
  },
  {
    name: "Accents", place: "Les falaises normandes", goal: 15,
    intro: "Le français s'écrit avec ses accents. Certains demandent deux touches.",
    lessons: [
      ["é è", "Aigu et grave", "touches", "éè", "éé èè éè été élève mère zèbre fée rivière"],
      ["Mots", "élève, rivière, école", "mots", "", "un élève étonné dessine une rivière derrière son école"],
      ["à ç", "Accent et cédille", "touches", "àç", "àà çà ça voilà garçon leçon déjà façade reçu"],
      ["Mots", "leçon, façade, déjà", "mots", "", "le garçon a déjà reçu sa leçon de français, le voilà rassuré"],
      ["Jeu", "Étoiles filantes", "etoiles", "", "é è à ç e a c u"],
      ["ù", "Où et ou", "touches", "ù", "où ou où va le bus, là où il fait chaud, où est ma leçon"],
      ["ê â", "Le chapeau sur E et A", "touches", "êâ", "tête fête forêt pêche même pâte gâteau château"],
      ["î ô û", "Le chapeau sur I, O et U", "touches", "îôû", "île dîner hôtel côté drôle goût août sûr"],
      ["Jeu", "Mémoire", "memoire", "", "été fête leçon hôtel forêt garçon château rivière goûter élève"],
      ["ë ï", "Le tréma", "touches", "ëï", "maïs canoë naïf aiguë mosaïque égoïste ambiguë héroïque"],
      ["Mots", "Les petits mots utiles", "mots", "", "où là déjà très même être après voilà bientôt grâce à"],
      ["Phrase", "La forêt en fête", "phrase", "", "même à minuit, la forêt fête le retour du garçon où tout a commencé"],
      ["Jeu", "La course", "course", "", "le phare éclaire la mer, là où les bateaux rentrent après la pêche"],
      ["Phrase", "Le goûter", "phrase", "", "après la récré, les élèves goûtent un gâteau à la crème très léger"],
      ["Jeu", "Avant la vague", "vague", "", "vélo fête zèbre tête idée rêve forêt hôtel leçon école étoile sirène colère flèche légume crêpe glaçon réveil église fusée château fenêtre rivière lumière bientôt sorcière planète français théâtre célèbre tempête mystère phénomène kilomètre téléphone télévision température hélicoptère bibliothèque"],
    ],
  },
  {
    name: "Phrases", place: "Un village au coucher du soleil", goal: 18,
    intro: "Une main tient Maj, l'autre tape la lettre.",
    lessons: [
      ["Maj D", "Lettres de la main gauche", "touches", "AZERTQSDFGWXCVB", "Alice Zoé Emma Rémi Théo Quentin Sarah David Fanny Gabriel William Xavier Claire Victor Basile"],
      ["Maj G", "Lettres de la main droite", "touches", "YUIOPHJKLMN", "Hugo Jules Lina Marie Nadia Paul Omar Yanis Inès Karim Ulysse"],
      ["Prénoms", "Tout le monde est là", "mots", "", "Marie, Hugo, Zoé, Paul, Sarah, Karim, Lina et Théo"],
      ["Villes", "Le tour de France", "mots", "", "Paris Lyon Brest Metz Nice Dijon Rennes Nantes Toulouse Lille"],
      ["Jeu", "Étoiles filantes", "etoiles", "", "A E R S T L M N P J"],
      [".", "Le point", "touches", ".", "Il pleut. Je lis. Tu dors. Le chat aussi. Tout va bien."],
      ["'", "L'apostrophe", "touches", "'", "l'été d'abord j'ai c'est l'eau n'oublie pas aujourd'hui"],
      ["? !", "Question et exclamation", "touches", "?!", "Qui est là ? Moi ! Tu viens ? Oui ! On y va ? Vite !"],
      ["Jeu", "Mémoire", "memoire", "", "Paris Hugo l'été Marie Brest d'abord Zoé Nantes c'est Toulouse"],
      ["; :", "Pause et annonce", "touches", ";:", "Voici mon choix : un livre ; et toi ? Un film ; voilà tout."],
      ["- ( )", "Tiret et parenthèses", "touches", "-()", "Peut-être (ou pas) un arc-en-ciel. Viens-tu ? (oui)"],
      ["Phrase", "Une conversation", "phrase", "", "Tu as vu l'heure ? Il est tard ! D'accord, j'arrive : garde-moi une place."],
      ["Jeu", "La course", "course", "", "Le soleil descend derrière le village. Les cloches sonnent, puis tout devient calme."],
      ["Phrase", "Au marché", "phrase", "", "Bonjour ! Vous avez des cerises ? Oui, elles viennent d'arriver. Goûtez-les, c'est offert."],
      ["Jeu", "Les fenêtres du soir", "fenetres", "", "La lune monte. Le chat dort. Il fait froid ! La soupe fume. Où est Victor ? Qui frappe ici ? Tu viens, Lina ? Zoé joue dehors. Paul rentre tard. Alice lit encore. Bonne nuit, Théo. Viens, c'est prêt ! Les cloches sonnent. Hugo ferme l'atelier. Le village s'endort. Minuit sonne bientôt. Karim chante doucement. Bonsoir, madame Dubois."],
    ],
  },
  {
    name: "Chiffres et symboles", place: "Les toits de Paris", goal: 18,
    intro: "Sur un clavier français, les chiffres se tapent avec Maj.",
    lessons: [
      ["1 2 3", "Les premiers chiffres", "touches", "123", "11 22 33 12 21 13 31 23 32 123 321 213"],
      ["4 5 6", "Au milieu du clavier", "touches", "456", "44 55 66 45 54 46 64 56 65 456 654 546"],
      ["7 8 9 0", "La main droite", "touches", "7890", "77 88 99 00 78 87 90 89 70 789 908 807"],
      ["Mélange", "Tous les chiffres", "touches", "", "10 25 38 47 59 60 92 81 76 304 2026 1500"],
      ["Jeu", "Étoiles filantes", "etoiles", "", "1 2 3 4 5 6 7 8 9 0"],
      ["Dates", "Le calendrier", "mots", "/", "le 14 juillet 1789, le 08/05/1945, le 21/06/2026"],
      ["Heures", "L'emploi du temps", "mots", "", "8 h 30 maths, 10 h 15 sport, 12 h repas, 16 h 45 sortie"],
      ["€ %", "Prix et pourcentages", "touches", "€%", "12 € 49 € 100 % 25 % de 80 €, soit 20 €"],
      ["Jeu", "Mémoire", "memoire", "", "12 48 305 14/07 2026 50% 99€ 1789 8/05 640"],
      ["@ _", "Adresses e-mail", "touches", "@_", "zoe_martin@exemple.fr contact@exemple.fr"],
      ["+ =", "Petits calculs", "touches", "+=", "2 + 2 = 4 ; 15 + 30 = 45 ; 100 - 1 = 99 ; 7 + 8 = 15"],
      ["Mots", "La liste de courses", "mots", "", "6 oranges, 250 g de beurre, 2 kg de pommes, 1 pain à 1,20 €"],
      ["Jeu", "La course", "course", "", "En 2024, la ville a planté 350 arbres, soit 12 % de plus que l'année d'avant."],
      ["Phrase", "Le billet de train", "phrase", "", "Départ le 03/06 à 9 h 45, voie 7. Le billet coûte 28 €, soit 30 % de moins."],
      ["Jeu", "À pas de chat", "chat", "", "12 toit 45 2026 chat 78 90 lune 360 14 nuit 57 1789 rue 23 608 plume 99 415 30 soir 64 1900 pont 86 750 pigeons 17 200"],
    ],
  },
  {
    name: "Vitesse", place: "Une nuit en montagne", goal: 25,
    intro: "Tu connais toutes les touches. Maintenant, trouve ton rythme.",
    lessons: [
      ["100", "Les mots les plus courants", "mots", "", "le de un être et à il avoir ne je son que se qui ce dans en du elle au pour pas"],
      ["Doubles", "Les lettres doubles", "mots", "", "appeler arriver connaître différent excellent grammaire occasion personne lettre annoncer"],
      ["Le marché", "Un texte court", "phrase", "", "Le samedi, le marché s'installe avant le jour. On entend les caisses, puis les premières voix."],
      ["La pluie", "Deux phrases", "phrase", "", "Il a plu toute la nuit. Au matin, la rue brille comme un miroir et les vélos laissent derrière eux de longs traits d'eau."],
      ["Jeu", "Mémoire", "memoire", "", "maison fenêtre bientôt aujourd'hui longtemps lumière quelqu'un montagne peut-être silence"],
      ["Longs", "Les mots longs", "mots", "", "naturellement extraordinaire bibliothèque température anniversaire développement"],
      ["Le train", "Garde le rythme", "phrase", "", "Le train longe la rivière. Une vache lève la tête, un enfant agite la main, et déjà le paysage a changé."],
      ["Jeu", "La course", "course", "", "Ne regarde pas tes mains. Lis un mot d'avance, respire, et laisse tes doigts trouver les touches tout seuls."],
      ["Le phare", "Un texte moyen", "phrase", "", "Le gardien connaissait chaque marche du phare. Il en comptait 212, toujours dans le même ordre, sans jamais se presser. En haut, il allumait la lampe et regardait la mer changer de couleur."],
      ["La recette", "Des chiffres dans le texte", "phrase", "", "Mélange 200 g de farine, 3 cuillères de sucre et un peu de sel. Ajoute le lait, puis laisse reposer 30 minutes. La pâte doit rester souple."],
      ["Jeu", "Les ricochets", "ricochets", "", "lac nuit lune vent rive ciel loup ombre galet sapin calme brume pierre loutre étoile reflet cabane sentier rivière lumière silence fenêtre village chemin lanterne montagne ricochet toujours bientôt lointain horizon aventure promenade clairière tranquille lendemain scintiller grenouille crépuscule champignon profondeur traversée température voyageuse extraordinaire soudainement"],
      ["La lettre", "Un texte avec dialogue", "phrase", "", "Chère Louise, je t'écris depuis le train. Dehors, les champs défilent si vite que je n'ai pas le temps de les nommer. J'ai retrouvé ta recette, celle du gâteau aux noix. Est-ce qu'il faut vraiment trois pommes ?"],
      ["Le sommet", "Un texte long", "phrase", "", "Ils étaient partis avant l'aube, une lampe sur le front. Le sentier montait entre les sapins, puis les arbres ont disparu. Il ne restait que la pierre, le vent et leurs pas. Au sommet, personne n'a parlé. Le soleil se levait enfin, et toute la vallée changeait de couleur."],
      ["Jeu", "La grande course", "course", "", "Au début, tu cherchais F et J du bout des doigts. Maintenant, les mots arrivent presque tout seuls. Continue : la vitesse vient avec le calme, jamais avec la hâte."],
      ["La nuit", "Le dernier texte", "phrase", "", "Quand la ville s'endort, on découvre ses autres bruits : un volet, un pas, le moteur d'un bus presque vide. Les fenêtres s'éteignent une à une. Quelqu'un, au dernier étage, tape encore. Ses doigts vont vite, sans hésiter, et il ne regarde plus son clavier depuis longtemps."],
    ],
  },
];

export const LESSONS: Lesson[] = COURSE.flatMap((chapter, c) =>
  chapter.lessons.map((row) => ({ row, chapter: c, goal: chapter.goal }))
).map(({ row: [cap, name, kind, keys, text], chapter, goal }, index) => ({
  index, chapter, goal, cap, name, kind, keys, text,
}));

export const isGame = (kind: LessonKind): kind is GameKind =>
  !["touches", "mots", "phrase"].includes(kind);

/** Toutes les touches apprises jusqu'à cette leçon, comprise. */
export const knownKeys = (index: number) =>
  LESSONS.slice(0, index + 1).map((lesson) => lesson.keys).join("");

export const TEST_TEXT = "Demain matin, Hugo prendra le train de 8 h 15. Où sera-t-il à midi ? Peut-être déjà à l'hôtel !";
