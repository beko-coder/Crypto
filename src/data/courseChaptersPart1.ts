import { ChapterData } from '../types/crypto';

export const CHAPTERS_PART_1: ChapterData[] = [
  {
    id: 'ch1',
    number: 1,
    title: 'Introduction, Objectifs et Terminologie de la Cryptographie',
    shortTitle: 'Introduction & Terminologie',
    slideRange: 'Diapositives 1 – 13',
    durationMinutes: 25,
    difficulty: 'Débutant',
    objectives: [
      'Identifier les quatre objectifs fondamentaux de la sécurité cryptographique (Confidentialité, Authentification, Intégrité, Non-répudiation).',
      'Distinguer précisément cryptologie, cryptographie et cryptanalyse.',
      'Maîtriser la différence entre déchiffrer (autorisé avec clé) et décrypter (sans clé).',
      'Comparer le chiffrement symétrique (clé secrète) et le chiffrement asymétrique (clé publique / clé privée).',
    ],
    introduction:
      'Lorsque deux interlocuteurs légitimes — Alice et Bob — échangent des données sur un canal non sécurisé tel qu’Internet, un adversaire nommé Oscar peut écouter ou altérer la communication. La cryptographie fournit les fondements mathématiques et algorithmiques garantissant la sécurité de ces échanges.',
    fundamentalConcepts: [
      'Modèle de communication Alice – Bob – Oscar sur canal non sécurisé',
      'Les 4 buts : Confidentialité, Authentification, Intégrité, Non-répudiation',
      'Cryptologie = Cryptographie + Cryptanalyse',
      'Chiffrement symétrique (même clé K) vs asymétrique (clé publique / clé privée)',
    ],
    definitions: [
      {
        term: 'Cryptologie',
        englishTerm: 'Cryptology',
        definition:
          'Science du secret divisée en deux disciplines : la cryptographie (étude des algorithmes de protection ou cryptosystèmes) et la cryptanalyse (étude du niveau de sécurité de ces systèmes).',
      },
      {
        term: 'Chiffrer / Déchiffrer / Décrypter',
        englishTerm: 'Encrypt / Decrypt / Cryptanalyze',
        definition:
          'Chiffrer transforme un message clair M (plaintext) en cryptogramme C (ciphertext) à l’aide d’une clé ; déchiffrer réalise l’action inverse autorisée avec la clé. Décrypter consiste à retrouver M sans posséder la clé (action illégale ou d’audit).',
      },
      {
        term: 'Algorithme vs Protocole',
        englishTerm: 'Algorithm vs Protocol',
        definition:
          'Un algorithme est une description non-ambiguë d’une méthode de résolution d’un problème. Un protocole est une description non-ambiguë d’une suite d’interactions entre plusieurs participants.',
      },
      {
        term: 'Chiffrement symétrique / asymétrique',
        englishTerm: 'Symmetric / Asymmetric Encryption',
        definition:
          'Le chiffrement symétrique emploie la même clé secrète pour chiffrer et déchiffrer ; le chiffrement asymétrique utilise une clé publique pour chiffrer et une clé privée pour déchiffrer.',
      },
    ],
    detailedModules: [
      {
        title: 'Les quatre buts fondamentaux de la cryptographie',
        whatIsIt: 'Les quatre garanties de sécurité que les systèmes cryptographiques assurent aux communications et aux données archivées.',
        whyNeeded: 'Sur un réseau public exposé à Oscar, un message peut être lu, falsifié, usurpé ou renié a posteriori.',
        howItWorks:
          '1) Confidentialité : garantit le secret de l’information aux seuls utilisateurs autorisés. 2) Authentification : vérifie l’identité de l’émetteur et du destinataire. 3) Intégrité : prévient toute modification non autorisée (signature numérique / MAC). 4) Non-répudiation : empêche un participant de nier avoir émis ou reçu un message (assurée par les algorithmes asymétriques).',
        simpleExample:
          'Alice transmet un relevé bancaire signé et chiffré à Bob : le chiffrement assure la confidentialité ; la signature asymétrique d’Alice garantit authentification, intégrité et non-répudiation.',
        mathExplanation:
          'Un cryptosystème est correct lorsque la fonction de déchiffrement D inverse exactement la fonction de chiffrement E sur tout l’espace des messages clairs.',
        mathLatex: 'D_{k_d}(E_{k_e}(M)) = M',
        practicalApplication: 'HTTPS/TLS, messageries chiffrées, signatures électroniques légales, paiements bancaires.',
        examTakeaway: 'Savoir définir les 4 buts sans confusion et justifier pourquoi le chiffrement symétrique seul n’offre pas la non-répudiation.',
      },
      {
        title: 'Symétrique vs Asymétrique : deux paradigmes complémentaires',
        whatIsIt: 'Les deux architectures majeures de chiffrement, différenciées par la symétrie ou l’asymétrie des clés.',
        whyNeeded: 'Le symétrique est rapide mais exige le partage préalable d’un secret ; l’asymétrique élimine ce problème mais reste plus coûteux en calcul.',
        howItWorks:
          'En symétrique, Alice et Bob partagent une clé secrète unique K. En asymétrique, Bob diffuse sa clé publique (pour qu’Alice chiffre) et garde secrète sa clé privée (pour déchiffrer).',
        simpleExample:
          'Symétrique : même clé de maison pour ouvrir et fermer. Asymétrique : boîte aux lettres publique où tout le monde dépose un pli, mais dont seul Bob a la clé d’ouverture.',
        mathExplanation: 'En symétrique k_e = k_d = K. En asymétrique, déduire sk à partir de pk est calculatoirement infaisable.',
        mathLatex: 'C = E_K(M),\\; M = D_K(C) \\qquad \\text{vs} \\qquad C = E_{pk_{\\text{Bob}}}(M),\\; M = D_{sk_{\\text{Bob}}}(C)',
        practicalApplication: 'Chiffrement hybride dans TLS : échange de clé asymétrique + chiffrement symétrique AES du trafic.',
        examTakeaway: 'Pour chiffrer un message destiné à Bob en asymétrique, Alice utilise la clé PUBLIQUE de Bob.',
      },
    ],
    mathFoundations: [
      {
        label: 'Correction d’un cryptosystème',
        latex: '\\forall M \\in \\mathcal{M},\\quad D_{k_d}(E_{k_e}(M)) = M',
        explanation: 'Toute opération de chiffrement doit être exactement réversible pour le détenteur de la clé légitime.',
      },
    ],
    workedExamples: [
      {
        title: 'Analyse des menaces sur le modèle Alice – Bob – Oscar',
        slideRef: 'Diapositives 3 – 8',
        statement: 'Associer chaque action malveillante d’Oscar à la propriété de sécurité violée.',
        steps: [
          'Oscar lit un message confidentiel en transit → violation de la confidentialité.',
          'Oscar modifie un chiffre dans un virement → violation de l’intégrité.',
          'Oscar envoie un message en se prétendant Alice → violation de l’authentification.',
          'Alice nie avoir envoyé une commande signée → résolu par la non-répudiation.',
        ],
        result: 'Les 4 buts répondent chacun à une menace précise et se combinent dans les protocoles modernes.',
      },
    ],
    labAlgorithmId: 'caesar',
    labDemoPrompt: 'Testez les notions de clair M, clé K et cryptogramme C avec le chiffrement de César dans le Laboratoire.',
    commonMistakes: [
      'Employer « décrypter » au lieu de « déchiffrer » lorsqu’on possède la clé.',
      'Croire que le chiffrement symétrique assure la non-répudiation.',
    ],
    examNotes: [
      'Question classique : définitions exactes de cryptologie, cryptographie, cryptanalyse, déchiffrer, décrypter et des 4 buts.',
    ],
    summary:
      'La cryptologie réunit la cryptographie et la cryptanalyse pour assurer confidentialité, authentification, intégrité et non-répudiation via des schémas symétriques et asymétriques.',
    relatedExerciseIds: ['ex-ch1-1', 'ex-ch1-2', 'ex-ch1-3'],
  },

  {
    id: 'ch2',
    number: 2,
    title: 'Cryptosystèmes Classiques (Substitution, Transposition) & Cryptanalyse',
    shortTitle: 'Chiffres Classiques & Cryptanalyse',
    slideRange: 'Diapositives 14 – 60',
    durationMinutes: 55,
    difficulty: 'Débutant',
    objectives: [
      'Chiffrer et déchiffrer manuellement avec César, Affine, Vigenère, Vernam, Playfair et les transpositions par colonnes.',
      'Justifier pgcd(k1, 26) = 1 et calculer la taille de l’espace des clés du chiffre affine (312 clés).',
      'Casser une substitution monoalphabétique (César / Affine) par analyse fréquentielle en français.',
      'Calculer l’Indice de Coïncidence (IC) et appliquer le test de Friedman pour estimer la longueur de clé de Vigenère.',
      'Différencier attaques passives/actives et les 4 grands modèles d’attaques cryptanalytiques.',
    ],
    introduction:
      'Les cryptosystèmes historiques exploitent deux primitives fondamentales encore au cœur du chiffrement moderne : la substitution (remplacement de symboles) et la transposition (réarrangement géométrique). Leur cryptanalyse introduit les outils statistiques essentiels : fréquences des lettres et Indice de Coïncidence.',
    fundamentalConcepts: [
      'César (|K|=26) et Affine (|K|=12×26=312, pgcd(k1,26)=1)',
      'Fréquences du français : E (17,1 %), A (8,1 %), S (7,9 %), digrammes ES, LE, EN, trigrammes ENT, LES',
      'Vigenère (polyalphabétique, Carré de Vigenère) et Vernam (Masque jetable / One-Time Pad)',
      'Playfair (polygrammique, grille 5×5 sans W en français, 625 digrammes)',
      'Transposition simple par colonnes (matrice fixe) et complexe par mot-clé (DELIVRANCE)',
      'Cryptanalyse : attaques passives/actives, 4 modèles d’attaques, IC et test de Friedman',
    ],
    definitions: [
      {
        term: 'Substitution monoalphabétique / polyalphabétique / polygrammique',
        englishTerm: 'Monoalphabetic / Polyalphabetic / Polygraphic Substitution',
        definition:
          'Monoalphabétique : une lettre est toujours remplacée par la même (César, Affine). Polyalphabétique : le décalage varie selon la position (Vigenère, Vernam). Polygrammique : on chiffre par blocs de lettres (digrammes dans Playfair).',
      },
      {
        term: 'Transposition par colonnes',
        englishTerm: 'Columnar Transposition',
        definition:
          'Le message est écrit horizontalement dans une matrice puis lu verticalement par colonnes, dans l’ordre naturel (simple) ou selon l’ordre alphabétique d’un mot-clé (complexe).',
      },
      {
        term: 'Indice de Coïncidence (IC)',
        englishTerm: 'Index of Coincidence',
        definition:
          'Probabilité que deux lettres tirées aléatoirement dans un texte soient identiques. Environ 0,074 en français (et pour tout chiffre monoalphabétique ou de transposition) et 0,038 pour un texte uniforme aléatoire.',
      },
      {
        term: 'Modèles d’attaques cryptanalytiques',
        englishTerm: 'Attack Models (COA, KPA, CPA, CCA)',
        definition:
          'Attaque à texte chiffré connu (COA), à texte clair connu (KPA), à texte clair choisi (CPA) et à texte chiffré choisi (CCA), classées par pouvoir croissant de l’attaquant.',
      },
    ],
    detailedModules: [
      {
        title: 'Chiffres de César et Affine (et cryptanalyse fréquentielle)',
        whatIsIt: 'Des chiffrements monoalphabétiques opérant dans Z_26 (A=0, …, Z=25).',
        whyNeeded: 'César n’a que 26 clés (cassable par force brute) ; Affine multiplie par k1 avant de décaler de k2 pour atteindre 312 clés.',
        howItWorks:
          'César : c = (p + k) mod 26. Affine : c = (k1·m + k2) mod 26 avec pgcd(k1, 26) = 1. Pour déchiffrer Affine, on calcule k1⁻¹ mod 26 puis m = k1⁻¹(c - k2) mod 26.',
        simpleExample: 'Affine clé (3, 11) : 3⁻¹ ≡ 9 (mod 26) car 3×9 = 27 ≡ 1 (mod 26), donc m_i = 9(c_i - 11) mod 26.',
        mathExplanation:
          'Comme 26 = 2 × 13, k1 ne doit être ni pair ni multiple de 13 : il y a φ(26) = 12 valeurs pour k1 et 26 pour k2, soit 312 clés. Deux correspondances fréquentielles suffisent à résoudre (k1, k2).',
        mathLatex: 'c_i \\equiv k_1 m_i + k_2 \\pmod{26},\\qquad m_i \\equiv k_1^{-1}(c_i - k_2) \\pmod{26}',
        practicalApplication: 'Introduction pédagogique à l’arithmétique modulaire et à l’analyse statistique.',
        examTakeaway: 'Savoir résoudre le système 4k1+k2 ≡ c_E et 18k1+k2 ≡ c_S (mod 26) comme dans l’exemple du cours (diapo 26-27).',
      },
      {
        title: 'Vigenère, Vernam (One-Time Pad) et Test de Friedman',
        whatIsIt: 'Vigenère applique un mot-clé périodique de décalages ; Vernam utilise une clé aléatoire aussi longue que le message et à usage unique.',
        whyNeeded: 'Aplatit l’histogramme des fréquences des lettres, rendant l’analyse monoalphabétique directe inopérante.',
        howItWorks:
          'Chaque lettre est décalée par la lettre correspondante de la clé (ou lue dans le Carré de Vigenère). Pour casser Vigenère, Friedman calcule l’IC de sous-suites espacées de k=1, 2, 3… : la vraie longueur de clé maximise l’IC (proche de 0,074), ramenant ensuite chaque colonne à un chiffre de César.',
        simpleExample: '« CHIFFRE DE VIGENERE » avec clé « FPBM » (5,15,1,12) → « HWJRKGFPJKJSJCFDJ ».',
        mathExplanation:
          'Le masque jetable de Vernam est inconditionnellement sûr ssi la clé est vraiment aléatoire, aussi longue que le message, secrète et jamais réutilisée.',
        mathLatex: 'IC = \\sum_{i=1}^{26} \\frac{n_i(n_i - 1)}{n(n - 1)}',
        practicalApplication: 'Le principe du XOR avec masque jetable inspire directement le chiffrement par flot moderne.',
        examTakeaway: 'Connaître les 5 conditions de Vernam et ses 2 limites pratiques (génération de grandes clés aléatoires et distribution).',
      },
      {
        title: 'Playfair et Transpositions par colonnes',
        whatIsIt: 'Playfair substitue des paires de lettres (digrammes) via une grille 5×5 ; la transposition permute les positions des lettres via une matrice.',
        whyNeeded: 'Playfair étend l’analyse de 26 lettres à 25² = 625 digrammes ; la transposition introduit la diffusion positionnelle.',
        howItWorks:
          'Playfair (version française : W exclu, remplacé par V) applique 4 règles : insertion de X entre deux lettres identiques ou en fin impaire, décalage à droite sur même ligne, vers le bas sur même colonne, coins opposés du rectangle. Transposition complexe : on numérote les lettres de la clé (ex. DELIVRANCE → 3,4,7,6,10,9,1,8,2,5) puis on lit par colonnes croissantes.',
        simpleExample: 'Clé « exemple playfair » sur « Cache l’or dans la souche de l’arbre » → BY DB XE QI BF JU ER VJ TD BL BM ER AH AL.',
        mathExplanation: 'Une transposition laisse l’IC totalement inchangé (IC ≈ 0,074 en français), ce qui permet au cryptanalyste de la distinguer d’une substitution polyalphabétique.',
        mathLatex: '|\\text{Digrammes Playfair}| = 25^2 = 625',
        practicalApplication: 'Précurseurs directs des boîtes de substitution (S-Boxes) et permutations (IP, P, ShiftRows) des algorithmes modernes.',
        examTakeaway: 'Vérifier l’ordre des lettres répétées dans la clé de transposition (de gauche à droite : les deux E de DELIVRANCE prennent 4 puis 5).',
      },
    ],
    mathFoundations: [
      { label: 'Chiffrement de César', latex: 'c = (p + k) \\bmod 26, \\quad p = (c - k) \\bmod 26', explanation: 'Espace de clés |K| = 26.' },
      { label: 'Chiffrement Affine', latex: 'c_i = (k_1 m_i + k_2) \\bmod 26, \\quad \\gcd(k_1, 26)=1', explanation: '312 clés possibles (12 × 26).' },
      { label: 'Indice de Coïncidence', latex: 'IC = \\sum_{i=1}^{26} \\frac{n_i(n_i - 1)}{n(n - 1)}', explanation: 'IC ≈ 0,074 en français ; IC ≈ 0,038 pour un texte aléatoire.' },
    ],
    workedExamples: [
      {
        title: 'Cryptanalyse du chiffre affine du cours',
        slideRef: 'Diapositives 26 – 27',
        statement: 'Décrypter HGAHY RAEFT GAGRH DGAGM OEHIY RAAOT ZGAGJ GKFDG AZGSB INNTG KGRHE NNIRG.',
        steps: [
          'G apparaît 13 fois et A apparaît 8 fois → hypothèse E(4) → G(6) et S(18) → A(0).',
          'Système : 4k1 + k2 ≡ 6 (mod 26) et 18k1 + k2 ≡ 0 (mod 26).',
          'Différence : 14k1 ≡ -6 ≡ 20 (mod 26) ⇒ 7k1 ≡ 10 (mod 13) ⇒ k1 = 7, puis k2 = 4.',
          'Inverse : 7⁻¹ ≡ 15 (mod 26), déchiffrement m = 15(c - 4) mod 26.',
        ],
        result: 'TESTONS A PRESENT LES EQUATIONS SUR DES EXEMPLES DE CHIFFREMENT AFFINE',
      },
      {
        title: 'Transposition complexe avec DELIVRANCE',
        slideRef: 'Diapositives 44 – 45',
        statement: 'Chiffrer « VENEZ NOUS AIDER AU PORT DE BREST » avec la clé DELIVRANCE.',
        steps: [
          'Numérotation alphabétique de DELIVRANCE : D(3) E(4) L(7) I(6) V(10) R(9) A(1) N(8) C(2) E(5).',
          'Écriture sur 3 lignes de 10 colonnes (+ remplissage XYZ en fin de 3e ligne).',
          'Lecture dans l’ordre des colonnes 1 à 10 : OPT, SRY, VID, EDE, ATZ, ERR, NEB, UOX, NUS, ZAE.',
        ],
        result: 'OPT SRY VID EDE ATZ ERR NEB UOX NUS ZAE',
      },
    ],
    labAlgorithmId: 'vigenere',
    labDemoPrompt: 'Expérimentez César, Affine, Vigenère, Vernam, Playfair, Transposition et le test de Friedman dans le Laboratoire.',
    commonMistakes: [
      'Choisir un k1 pair ou égal à 13 dans le chiffre affine.',
      'Dans Playfair, oublier le X entre deux lettres identiques ou prendre la variante I/J au lieu de W exclu sans le préciser.',
      'Confondre attaque à texte clair connu et texte clair choisi.',
    ],
    examNotes: [
      'Retenir les fréquences clés en français : E (17,1 %), A (8,1 %), S (7,9 %), I (7,5 %), et l’IC : 0,074 (FR) vs 0,038 (aléatoire).',
      'Savoir expliquer précisément les 4 modèles d’attaques cryptanalytiques (slides 48–52).',
    ],
    summary:
      'Les chiffres classiques combinent substitution et transposition. L’analyse fréquentielle brise les substitutions monoalphabétiques, le test de Friedman (IC) brise Vigenère, et seul le masque jetable de Vernam atteint la sécurité parfaite.',
    relatedExerciseIds: ['ex-ch2-1', 'ex-ch2-2', 'ex-ch2-3', 'ex-ch2-4', 'ex-ch2-5'],
  },

  {
    id: 'ch3',
    number: 3,
    title: 'Arithmétique Modulaire pour la Cryptographie',
    shortTitle: 'Arithmétique Modulaire',
    slideRange: 'Diapositives 61 – 77',
    durationMinutes: 50,
    difficulty: 'Intermédiaire',
    objectives: [
      'Calculer le PGCD par l’algorithme d’Euclide.',
      'Calculer les coefficients de Bézout et l’inverse modulaire via Euclide étendu.',
      'Calculer φ(n) et identifier le groupe des inversibles Z_n*.',
      'Utiliser les théorèmes de Fermat et d’Euler ainsi que l’exponentiation rapide modulaire.',
      'Identifier un élément générateur de Z_p* et expliquer les fonctions à sens unique à trappe.',
    ],
    introduction:
      'L’arithmétique modulaire constitue le langage fondamental de la cryptographie à clé publique. Ce chapitre fournit les théorèmes et algorithmes indispensables pour construire et démontrer RSA, ElGamal et Diffie-Hellman.',
    fundamentalConcepts: [
      'PGCD et algorithme d’Euclide : pgcd(a, b) = pgcd(b, r)',
      'Théorème de Bézout et Algorithme d’Euclide étendu',
      'Anneau Z_n, diviseurs de zéro et groupe Z_n* (exemples Z_7 et Z_6)',
      'Indicatrice d’Euler φ(n), Petit théorème de Fermat, Théorème d’Euler',
      'Élément générateur (primitif) d’un groupe cyclique Z_p*',
      'Exponentiation rapide modulaire & Fonctions à sens unique à trappe',
    ],
    definitions: [
      {
        term: 'Théorème de Bézout',
        englishTerm: "Bézout's Identity",
        definition: 'Deux entiers a et b sont premiers entre eux ssi il existe u, v ∈ Z tels que a·u + b·v = 1. Un élément x possède un unique inverse modulo n ssi pgcd(x, n) = 1.',
      },
      {
        term: 'Diviseur de zéro dans Z_n',
        englishTerm: 'Zero Divisor',
        definition: 'Si pgcd(x, n) ≠ 1, il existe y ≠ 0 tel que x·y ≡ 0 (mod n). n est premier ssi Z_n ne contient aucun diviseur de zéro.',
      },
      {
        term: 'Fonction indicatrice d’Euler φ(n)',
        englishTerm: "Euler's Totient Function",
        definition: 'Nombre d’entiers dans [1, n-1] premiers avec n, soit |Z_n*|. Conventions : φ(0)=0, φ(1)=1.',
      },
      {
        term: 'Fonction à sens unique à trappe',
        englishTerm: 'Trapdoor One-Way Function',
        definition: 'Relation y = f(x) facile à calculer, difficile à inverser sans secret, mais facile à inverser grâce à une « trappe » (ex. les facteurs premiers p, q de N = p·q).',
      },
    ],
    detailedModules: [
      {
        title: 'Euclide étendu et calcul d’inverse modulaire',
        whatIsIt: 'Algorithme fournissant simultanément d = pgcd(a, b) et les entiers u, v vérifiant a·u + b·v = d.',
        whyNeeded: 'Calcul de la clé privée RSA d = e⁻¹ mod φ(n), de l’inverse k⁻¹ mod (p-1) en signature ElGamal, et du déchiffrement affine.',
        howItWorks: 'Initialisation (u2, v2)=(1,0) et (u1, v1)=(0,1). Tant que b > 0 : q = ⌊a/b⌋, r = a mod b, u = u2 - q·u1, v = v2 - q·v1, puis décalage.',
        simpleExample: 'Pour a=40, b=3 : 1×40 - 13×3 = 1 ⇒ 3⁻¹ ≡ -13 ≡ 27 (mod 40).',
        mathExplanation: 'Si n·u + x·v = 1, alors x·v ≡ 1 (mod n), donc x⁻¹ = v mod n.',
        mathLatex: 'a\\cdot u + b\\cdot v = 1 \\implies b^{-1} \\equiv v \\pmod a',
        practicalApplication: 'Génération de toutes les paires de clés asymétriques RSA.',
        examTakeaway: 'Toujours ramener un résultat négatif v dans [0, n-1] en ajoutant n.',
      },
      {
        title: 'Fermat, Euler, Générateurs et Exponentiation rapide',
        whatIsIt: 'Propriétés multiplicatives de Z_n* permettant de calculer rapidement a^x mod M même pour d’immenses exposants.',
        whyNeeded: 'Indispensable pour exécuter RSA, Diffie-Hellman et ElGamal en temps polynomial O(log x).',
        howItWorks: 'On réduit d’abord la base a mod M, puis l’exposant x mod φ(M) (si pgcd(a,M)=1), puis on élève au carré successivement.',
        simpleExample: '51447²¹ mod 17 ≡ 5²¹ mod 17 ≡ 5⁵ mod 17 = (5²)² × 5 ≡ 8² × 5 ≡ 14 (mod 17).',
        mathExplanation: 'Pour p premier, Z_p* est cyclique d’ordre p-1 et possède au moins un générateur a tel que Z_p* = {1, a, a², …, a^(p-2)} (ex. 3 dans Z_7*).',
        mathLatex: 'a^{\\varphi(M)} \\equiv 1 \\pmod M \\implies a^x \\equiv a^{x \\bmod \\varphi(M)} \\pmod M',
        practicalApplication: 'Accélération des opérations RSA/DH/ElGamal dans les processeurs cryptographiques.',
        examTakeaway: 'Ne jamais réduire l’exposant modulo M au lieu de φ(M) !',
      },
    ],
    mathFoundations: [
      { label: 'Formules d’Euler', latex: '\\varphi(p)=p-1,\\quad \\varphi(p^e)=p^e-p^{e-1},\\quad \\gcd(n,m)=1 \\Rightarrow \\varphi(nm)=\\varphi(n)\\varphi(m)', explanation: 'Multiplicativité pour les facteurs premiers entre eux.' },
      { label: 'Fermat et Euler', latex: 'a^p \\equiv a \\pmod p \\quad | \\quad a^{\\varphi(n)} \\equiv 1 \\pmod n', explanation: 'Valable pour p premier (Fermat) et a ∈ Z_n* (Euler).' },
      { label: 'Complexité Multiplication vs Factorisation', latex: 'O(k^2) \\quad \\text{vs} \\quad O\\!\\left(e^{1{,}92(\\ln n)^{1/3}(\\ln\\ln n)^{2/3}}\\right)', explanation: 'Fondement de la sécurité RSA (slide 77).' },
    ],
    workedExamples: [
      {
        title: 'Euclide étendu pour a=40, b=3',
        slideRef: 'Diapositive 68',
        statement: 'Calculer 3⁻¹ mod 40.',
        steps: [
          'E0 : 1×40 + 0×3 = 40',
          'E1 : 0×40 + 1×3 = 3 ; q1 = 13 ; r1 = 1',
          'E2 = E0 - 13·E1 : 1×40 - 13×3 = 1',
          'Donc 3⁻¹ ≡ -13 ≡ 27 (mod 40).',
        ],
        result: '3⁻¹ mod 40 = 27',
      },
      {
        title: 'Exponentiation rapide : 51447²¹ mod 17',
        slideRef: 'Diapositive 75',
        statement: 'Calculer 51447²¹ mod 17.',
        steps: [
          '51447 = 3026×17 + 5 ⇒ base réduite = 5.',
          'φ(17) = 16 et 21 = 16 + 5 ⇒ 5²¹ ≡ 5⁵ (mod 17).',
          '5² = 25 ≡ 8 ; 8² = 64 ≡ 13 ; 13×5 = 65 ≡ 14 (mod 17).',
        ],
        result: '14',
      },
    ],
    labAlgorithmId: 'rsa',
    labDemoPrompt: 'Utilisez les 6 calculateurs interactifs pas-à-pas dans la rubrique « Maths » de la plateforme.',
    commonMistakes: [
      'Réduire l’exposant modulo n au lieu de φ(n).',
      'Appliquer φ(ab) = φ(a)φ(b) quand pgcd(a,b) > 1.',
    ],
    examNotes: [
      'Note de fidélité source : sur la diapositive 68, « 0×50 + 1×3 = 3 » est une coquille pour « 0×40 + 1×3 = 3 ».',
      'Savoir vérifier qu’un élément est générateur de Z_p* (ex. 3 dans Z_7*).',
    ],
    summary: 'Euclide étendu, l’indicatrice d’Euler, Fermat/Euler, les générateurs de Z_p* et l’exponentiation rapide forment la boîte à outils mathématique indispensable de toute la cryptographie asymétrique.',
    relatedExerciseIds: ['ex-ch3-1', 'ex-ch3-2', 'ex-ch3-3', 'ex-ch3-4'],
    sourceNote: 'Note de fidélité (slide 68) : la coquille typographique « 0×50 » a été signalée et corrigée en « 0×40 ».',
  },

  {
    id: 'ch4',
    number: 4,
    title: 'Chiffrement par Flot (BBS, LFSR, A5/1) et Modes Opératoires',
    shortTitle: 'Flot (LFSR) & Modes Opératoires',
    slideRange: 'Diapositives 78 – 115',
    durationMinutes: 55,
    difficulty: 'Intermédiaire',
    objectives: [
      'Différencier chiffrement par flot synchrone et asynchrone, GPA et GPACS (test du prochain bit).',
      'Exécuter le générateur BBS et expliquer son compromis sécurité/coût.',
      'Calculer l’évolution, le polynôme P(x) et la période d’un LFSR (max 2^m - 1).',
      'Expliquer la faiblesse linéaire d’un LFSR seul (2m bits / Berlekamp-Massey) et l’architecture d’A5/1 (GSM).',
      'Maîtriser les équations et usages des 5 modes opératoires : ECB, CBC, CFB, OFB et CTR.',
    ],
    introduction:
      'Le chiffrement symétrique opère soit en continu par XOR avec une suite pseudo-aléatoire (chiffrement par flot), soit par blocs de taille fixe assemblés via un mode opératoire. Ce chapitre couvre les générateurs BBS, LFSR et A5/1, puis les cinq modes opératoires standards.',
    fundamentalConcepts: [
      'Flot : c_i = m_i ⊕ z_i, germe q_0 = Φ(k, IV), synchrone vs asynchrone',
      'GPACS (test du prochain bit) & Générateur BBS',
      'LFSR de degré m : période maximale 2^m - 1, polynôme P(x)',
      'Prédictibilité d’un LFSR seul (2m bits) et remèdes (A5/1 : 3 LFSRs + fonction Maj)',
      '5 modes opératoires : ECB (à proscrire), CBC, CFB, OFB, CTR',
    ],
    definitions: [
      {
        term: 'GPACS & Test du prochain bit',
        englishTerm: 'CSPRNG & Next-Bit Test',
        definition: 'Un GPA est cryptographiquement sûr s’il est impossible pour un algorithme polynomial de prédire le (k+1)-ème bit à partir des k précédents avec une probabilité significativement ≠ 1/2.',
      },
      {
        term: 'LFSR',
        englishTerm: 'Linear Feedback Shift Register',
        definition: 'Registre à décalage de m cellules avec rétroaction linéaire dans F_2 produisant une suite périodique de période au plus 2^m - 1.',
      },
      {
        term: 'Modes ECB / CBC / CFB / OFB / CTR',
        englishTerm: 'Block Cipher Modes of Operation',
        definition: 'Méthodes de chiffrement de messages multi-blocs. ECB chiffre indépendamment ; CBC chaîne les chiffrés ; CFB, OFB et CTR émulent un chiffrement par flot sans recourir à D_k.',
      },
    ],
    detailedModules: [
      {
        title: 'BBS, LFSR et l’algorithme GSM A5/1',
        whatIsIt: 'Des générateurs de suites chiffrantes binaires allant du théoriquement sûr (BBS) au matériel rapide (LFSR, A5/1).',
        whyNeeded: 'Protéger des flux multimédias/télécoms en temps réel (GSM, Bluetooth, Wi-Fi).',
        howItWorks:
          'Dans un LFSR de degré m, le bit FF_0 sort à chaque cycle, les bits se décalent à droite et FF_{m-1} reçoit s_{i+m} = Σ p_j·s_{i+j} mod 2. Comme 2m bits suffisent à casser un LFSR seul (système linéaire / Berlekamp-Massey), A5/1 combine 3 LFSRs (19, 22, 23 bits) cadencés par majorité Maj(s1,s2,s3).',
        simpleExample: 'LFSR m=3, état (1,0,0), s_{i+3}=s_{i+1}⊕s_i → suite 0010111 de période maximale 2³ - 1 = 7.',
        mathExplanation: 'Les polynômes d’A5/1 sont P1(X)=X¹⁹+X¹⁸+X¹⁷+X¹⁴+1, P2(X)=X²²+X²¹+1, P3(X)=X²³+X²²+X²¹+X⁸+1 ; bits de déclenchement en positions 8, 10, 10.',
        mathLatex: 's_{i+m} = \\sum_{j=0}^{m-1} p_j s_{i+j} \\pmod 2,\\qquad \\text{Maj}(s_1,s_2,s_3)=(s_1\\wedge s_2)\\oplus(s_1\\wedge s_3)\\oplus(s_2\\wedge s_3)',
        practicalApplication: 'Liaisons cellulaires GSM (A5/1, A5/2, A5/3), Bluetooth (E0), SSL/Wi-Fi historique (RC4).',
        examTakeaway: 'Savoir construire le tableau (clk, état, sortie) d’un LFSR et donner sa période et son polynôme P(x).',
      },
      {
        title: 'Comparaison des 5 modes opératoires (ECB, CBC, CFB, OFB, CTR)',
        whatIsIt: 'Les cinq schémas normalisés d’enchaînement d’un chiffrement par blocs E_k.',
        whyNeeded: 'Éviter la fuite de motifs d’ECB où deux blocs clairs identiques donnent deux chiffrés identiques.',
        howItWorks:
          'ECB : c_i = E_k(m_i). CBC : c_i = E_k(m_i ⊕ c_{i-1}) avec c_{-1}=IV. CFB : c_i = m_i ⊕ E_k(c_{i-1}). OFB : z_i = E_k(z_{i-1}), c_i = m_i ⊕ z_i. CTR : c_i = m_i ⊕ E_k(T+1+i).',
        simpleExample: 'Pour chiffrer [0x41, 0x41], ECB répète le même bloc chiffré, alors que CBC, CFB, OFB et CTR produisent deux blocs distincts.',
        mathExplanation: 'CFB, OFB et CTR n’utilisent jamais D_k pour déchiffrer ; CTR est de plus entièrement parallélisable en chiffrement comme en déchiffrement.',
        mathLatex: '\\text{CBC : } m_i = c_{i-1} \\oplus D_k(c_i) \\quad | \\quad \\text{OFB : } m_i = c_i \\oplus z_i \\quad | \\quad \\text{CTR : } m_i = c_i \\oplus E_k(T+1+i)',
        practicalApplication: 'AES-CTR / AES-CBC dans IPsec, TLS, chiffrement de disques et liaisons satellites (OFB).',
        examTakeaway: 'ECB n’est jamais utilisé en pratique ; seuls ECB et CBC requièrent la fonction inverse D_k au déchiffrement.',
      },
    ],
    mathFoundations: [
      { label: 'Générateur BBS', latex: 'x_0 = g^2 \\bmod n,\\quad x_i = x_{i-1}^2 \\bmod n,\\quad s_i = x_i \\bmod 2', explanation: 'n = pq avec p, q ≡ 3 (mod 4) et pgcd(g, n) = 1.' },
      { label: 'Polynôme LFSR', latex: 'P(x) = x^m + p_{m-1}x^{m-1} + \\dots + p_1 x + p_0', explanation: 'Période maximale 2^m - 1.' },
    ],
    workedExamples: [
      {
        title: 'Période de deux LFSR de degré m = 4',
        slideRef: 'Diapositives 95 – 96',
        statement: 'Comparer les périodes pour (p3,p2,p1,p0) = (0,0,1,1) et (1,1,1,1) depuis l’état initial 1000.',
        steps: [
          'Cas 1 : P(x) = x⁴ + x + 1 → 15 états non nuls distincts avant retour à 1000 (période maximale 2⁴-1 = 15).',
          'Cas 2 : P(x) = x⁴ + x³ + x² + x + 1 → 1000 → 1100 → 0110 → 0011 → 0001 → 1000 (période 5).',
        ],
        result: 'Cas 1 : période 15 ; Cas 2 : période 5.',
      },
    ],
    labAlgorithmId: 'lfsr',
    labDemoPrompt: 'Simulez LFSR, BBS et comparez les 5 modes opératoires (ECB, CBC, CFB, OFB, CTR) dans le Laboratoire.',
    commonMistakes: [
      'Écrire 2^m au lieu de 2^m - 1 pour la période maximale d’un LFSR.',
      'Utiliser D_k dans les équations de déchiffrement de CFB, OFB ou CTR.',
    ],
    examNotes: [
      'Connaître les 3 méthodes pour casser la linéarité d’un LFSR (slide 99) et les caractéristiques exactes d’A5/1 (slides 100–101).',
    ],
    summary: 'Les chiffrements par flot génèrent un masque pseudo-aléatoire (BBS, LFSR, A5/1) combiné par XOR. Pour les chiffrements par blocs, les modes CBC, CFB, OFB et CTR sécurisent le chiffrement de messages multi-blocs.',
    relatedExerciseIds: ['ex-ch4-1', 'ex-ch4-2', 'ex-ch4-3', 'ex-ch4-4'],
  },

  {
    id: 'ch5',
    number: 5,
    title: 'Chiffrement Symétrique par Blocs : DES (Data Encryption Standard)',
    shortTitle: 'Chiffrement DES',
    slideRange: 'Diapositives 116 – 144',
    durationMinutes: 55,
    difficulty: 'Intermédiaire',
    objectives: [
      'Décrire la structure du DES : blocs 64 bits, clé effective 56 bits, 16 tours de Feistel.',
      'Détailler la fonction de ronde f : Expansion E (32→48), XOR K_i, 8 S-Boxes (6→4), Permutation P.',
      'Calculer à la main la sortie d’une S-Box DES.',
      'Expliquer la diversification des 16 sous-clés (PC-1, décalages LS_i, PC-2).',
      'Démontrer la validité du déchiffrement DES et expliquer son obsolescence (56 bits).',
    ],
    introduction:
      'Standardisé aux États-Unis en 1976, le DES est le modèle fondateur des chiffrements par blocs à réseau de Feistel. Comprendre sa mécanique interne (expansion, S-Boxes non linéaires, key schedule et réversibilité) est essentiel pour maîtriser la cryptographie symétrique.',
    fundamentalConcepts: [
      'Blocs 64 bits, clé 64 bits dont 8 de parité → 56 bits utiles, 16 tours de Feistel',
      'Permutations IP et IP⁻¹',
      'Fonction f(R_{i-1}, K_i) = P(S(E(R_{i-1}) ⊕ K_i))',
      '8 S-Boxes (6 bits → 4 bits : ligne = b1 b6, colonne = b2 b3 b4 b5)',
      'Diversification : PC-1 (64→56), rotations LS_i (somme = 28 ⇒ C16=C0, D16=D0), PC-2 (56→48)',
      'Déchiffrement : même circuit avec sous-clés K_16 … K_1 ; faiblesse des 56 bits (EFF 1999 : 22h15)',
    ],
    definitions: [
      {
        term: 'Réseau de Feistel',
        englishTerm: 'Feistel Network',
        definition: 'Schéma divisant un bloc en (L, R) où L_i = R_{i-1} et R_i = L_{i-1} ⊕ f(R_{i-1}, K_i), garantissant l’inversibilité quelle que soit la fonction f.',
      },
      {
        term: 'S-Boxes DES',
        englishTerm: 'DES Substitution Boxes',
        definition: 'Huit tables fixes S1…S8 assurant la confusion non linéaire : 6 bits en entrée deviennent 4 bits en sortie.',
      },
    ],
    detailedModules: [
      {
        title: 'Anatomie d’un tour DES et fonctionnement des S-Boxes',
        whatIsIt: 'La séquence d’opérations appliquée 16 fois aux deux moitiés (L, R) de 32 bits après IP.',
        whyNeeded: 'Mélanger profondément les bits du texte clair et de la clé (diffusion + confusion).',
        howItWorks: 'R_{i-1} (32b) passe dans E (48b), est XORé avec K_i (48b), découpé en 8×6b pour S1…S8 (32b), permuté par P (32b) puis XORé avec L_{i-1}.',
        simpleExample: 'Dans S1, 101100 donne ligne 10₂ = 2 et colonne 0110₂ = 6 ⇒ S1(2,6) = 2 = 0010₂.',
        mathExplanation: 'Les S-Boxes sont le seul élément non linéaire du DES ; sans elles, le chiffrement serait un système linéaire facilement inversible.',
        mathLatex: 'L_i = R_{i-1}, \\qquad R_i = L_{i-1} \\oplus P\\big(S(E(R_{i-1}) \\oplus K_i)\\big)',
        practicalApplication: 'Historiquement bancaire, remplacé par 3DES puis AES.',
        examTakeaway: 'Retenir les tailles exactes : 64 → IP → 32/32 → E(48) → XOR K_i(48) → S(32) → P(32).',
      },
      {
        title: 'Preuve du déchiffrement DES et diversification des sous-clés',
        whatIsIt: 'La démonstration algébrique prouvant que le même réseau de Feistel avec K_16…K_1 restitue exactement le bloc clair.',
        whyNeeded: 'Justifie pourquoi il n’est pas nécessaire d’inverser les S-Boxes ni la fonction f.',
        howItWorks: 'Après le swap final, IP(y) donne (L^d_0, R^d_0) = (R_16, L_16) = (R_16, R_15). Au 1er tour de déchiffrement : R^d_1 = R_16 ⊕ f(R_15, K_16) = [L_15 ⊕ f(R_15, K_16)] ⊕ f(R_15, K_16) = L_15.',
        simpleExample: 'Par récurrence, après 16 tours on retrouve (R_0, L_0), puis le swap + IP⁻¹ restitue x.',
        mathExplanation: 'Comme la somme des décalages LS_i vaut 28 (taille de C_0 et D_0), C_16 = C_0 et D_16 = D_0 : on obtient K_16 sans aucun décalage !',
        mathLatex: 'L^d_i = R_{16-i},\\qquad R^d_i = L_{16-i}\\quad (0 \\le i \\le 16)',
        practicalApplication: 'Réduction de moitié de la surface silicium sur cartes à puce et circuits embarqués.',
        examTakeaway: 'Savoir rédiger les 4 lignes de la preuve de R^d_1 = L_15 (slides 142–143).',
      },
    ],
    mathFoundations: [
      { label: 'Tour de Feistel DES', latex: 'L_i = R_{i-1}, \\quad R_i = L_{i-1} \\oplus f(R_{i-1}, K_i)', explanation: '16 tours suivis d’un échange (R16, L16) et de IP⁻¹.' },
      { label: 'Nombre total de décalages', latex: '\\sum_{i=1}^{16} LS_i = 4\\times 1 + 12\\times 2 = 28 \\implies C_{16}=C_0,\\; D_{16}=D_0', explanation: 'Décalage de 1 bit aux tours 1, 2, 9 et 16 ; 2 bits aux autres tours.' },
    ],
    workedExamples: [
      {
        title: 'Calcul de S1(101100)',
        slideRef: 'Diapositive 130',
        statement: 'Déterminer la sortie de la S-Box S1 pour le bloc 101100.',
        steps: [
          'Bits extrêmes (1er et 6e) : 10₂ = 2 (ligne 2).',
          'Bits centraux (2e au 5e) : 0110₂ = 6 (colonne 6).',
          'Table S1[2][6] = 2 → écriture sur 4 bits : 0010.',
        ],
        result: '0010',
      },
    ],
    labAlgorithmId: 'des',
    labDemoPrompt: 'Exécutez DES sur le vecteur NIST officiel et inspectez chaque tour (L_i, R_i, K_i, S-Boxes) dans le Laboratoire.',
    commonMistakes: [
      'Confondre la taille nominale (64 bits) et la taille effective (56 bits) de la clé DES.',
      'Prendre les 2 premiers bits pour la ligne d’une S-Box au lieu du 1er et du dernier bit.',
    ],
    examNotes: [
      'Citer le cassage de John Gilmore / EFF (janvier 1999, 250 000 $, 22h15) comme preuve de la faiblesse des 56 bits.',
    ],
    summary: 'DES chiffre des blocs de 64 bits par 16 tours de Feistel et une clé effective de 56 bits. Son architecture élégante mais sa clé trop courte ont conduit à son remplacement par AES.',
    relatedExerciseIds: ['ex-ch5-1', 'ex-ch5-2', 'ex-ch5-3'],
  },
];
