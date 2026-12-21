
import { FlashcardItem } from '../types/crypto';

export const FLASHCARDS_DATA: FlashcardItem[] = [
  // CH1
  {
    id: 'fc-1',
    chapterId: 'ch1',
    category: 'Définition',
    front: 'Quels sont les 4 buts fondamentaux de la cryptographie ?',
    back: `1. Confidentialité
2. Authentification
3. Intégrité
4. Non-répudiation`,
    slideRef: 'Slide 4'
  },
  {
    id: 'fc-2',
    chapterId: 'ch1',
    category: 'Comparaison',
    front: 'Différence entre Déchiffrer et Décrypter ?',
    back: `Déchiffrer : action autorisée avec la clé.
Décrypter : retrouver le clair sans la clé (action illégale / cryptanalyse).`,
    slideRef: 'Slide 11'
  },
  {
    id: 'fc-3',
    chapterId: 'ch1',
    category: 'Définition',
    front: 'Cryptologie vs Cryptographie vs Cryptanalyse ?',
    back: `Cryptologie = science du secret.
• Cryptographie : conception des algorithmes (cryptosystèmes).
• Cryptanalyse : étude de leur niveau de sécurité / attaques.`,
    slideRef: 'Slide 9'
  },
  {
    id: 'fc-4',
    chapterId: 'ch1',
    category: 'Comparaison',
    front: 'Algorithme vs Protocole ?',
    back: `Algorithme : méthode non-ambiguë résolvant un problème.
Protocole : suite non-ambiguë d’interactions entre plusieurs participants.`,
    slideRef: 'Slide 11'
  },

  // CH2
  {
    id: 'fc-5',
    chapterId: 'ch2',
    category: 'Formule',
    front: 'Formules et espace de clés du Chiffre Affine ?',
    frontLatex: 'c_i = \\;?',
    back: 'c_i = (k1·m_i + k2) mod 26 ; m_i = k1⁻¹(c_i - k2) mod 26.\nCondition : pgcd(k1, 26) = 1 ⇒ 12 × 26 = 312 clés.',
    backLatex: 'c_i = (k_1 m_i + k_2)\\bmod 26,\\quad |K|=312',
    slideRef: 'Slide 24'
  },
  {
    id: 'fc-6',
    chapterId: 'ch2',
    category: 'Propriété',
    front: 'Quelles sont les 4 lettres les plus fréquentes en français ?',
    back: `E (17,1 %), A (8,1 %), S (7,9 %), I (7,5 %).
Digrammes fréquents : ES, LE, EN.
Trigrammes : ENT, LES, EDE.`,
    slideRef: 'Slides 21-22'
  },
  {
    id: 'fc-7',
    chapterId: 'ch2',
    category: 'Propriété',
    front: 'Conditions de sécurité du Masque jetable (Vernam / OTP) ?',
    back: `1. Clé aussi longue que le message
2. Clé vraiment aléatoire
3. Clé protégée (secrète)
4. Clé jamais réutilisée
5. Lettres sans ponctuation/espaces.`,
    slideRef: 'Slide 33'
  },
  {
    id: 'fc-8',
    chapterId: 'ch2',
    category: 'Propriété',
    front: 'Les 4 règles du Chiffre de Playfair (5×5, W exclu en FR) ?',
    back: `1. Deux lettres identiques ou isolée → insérer X.
2. Même ligne → lettre à droite (bouclage).
3. Même colonne → lettre en dessous.
4. Rectangle → même ligne, coin opposé.`,
    slideRef: 'Slides 35-36'
  },
  {
    id: 'fc-9',
    chapterId: 'ch2',
    category: 'Formule',
    front: 'Formule et valeurs repères de l’Indice de Coïncidence (IC) ?',
    back: `IC = Σ n_i(n_i - 1) / [n(n - 1)].
• Français / monoalphabétique / transposition : IC ≈ 0,074
• Aléatoire : IC ≈ 0,038.`,
    backLatex: 'IC = \\sum_{i=1}^{26} \\frac{n_i(n_i-1)}{n(n-1)}',
    slideRef: 'Slides 54-56'
  },
  {
    id: 'fc-10',
    chapterId: 'ch2',
    category: 'Comparaison',
    front: 'Attaques passives vs Attaques actives ?',
    back: `Passive : écoute du canal → menace sur la confidentialité.
Active : modification / injection → menace sur l’intégrité et l’authentification.`,
    slideRef: 'Slide 47'
  },

  // CH3
  {
    id: 'fc-11',
    chapterId: 'ch3',
    category: 'Définition',
    front: 'Théorème de Bézout et condition d’inversibilité dans Z_n ?',
    back: `a et b premiers entre eux ⇔ ∃u,v ∈ Z : au + bv = 1.
x est inversible dans Z_n ⇔ pgcd(x, n) = 1.`,
    backLatex: 'a u + b v = 1 \\iff \\gcd(a,b)=1',
    slideRef: 'Slide 66'
  },
  {
    id: 'fc-12',
    chapterId: 'ch3',
    category: 'Formule',
    front: 'Propriétés de la fonction indicatrice d’Euler φ(n) ?',
    back: `• p premier : φ(p) = p - 1
• Puissance : φ(p^e) = p^e - p^(e-1)
• Si pgcd(n,m)=1 : φ(nm) = φ(n)·φ(m).`,
    backLatex: '\\varphi(p^e) = p^e - p^{e-1}',
    slideRef: 'Slide 71'
  },
  {
    id: 'fc-13',
    chapterId: 'ch3',
    category: 'Formule',
    front: 'Petit théorème de Fermat et Théorème d’Euler ?',
    back: `Fermat (p premier) : a^p ≡ a (mod p).
Euler (pgcd(a,n)=1) : a^(φ(n)) ≡ 1 (mod n).`,
    backLatex: 'a^{\\varphi(n)} \\equiv 1 \\pmod n',
    slideRef: 'Slide 72'
  },
  {
    id: 'fc-14',
    chapterId: 'ch3',
    category: 'Définition',
    front: 'Qu’est-ce qu’une fonction à sens unique à trappe ?',
    back: 'Facile à calculer dans le sens direct y=f(x), difficile à inverser sans secret, mais facile à inverser grâce à une « trappe » (ex. facteurs p, q de n = p·q).',
    slideRef: 'Slides 76-77'
  },
  {
    id: 'fc-15',
    chapterId: 'ch3',
    category: 'Piège d’examen',
    front: 'Dans a^x mod M (avec pgcd(a, M)=1), modulo quoi réduit-on l’exposant x ?',
    back: 'Modulo φ(M) — et JAMAIS modulo M !',
    backLatex: 'a^x \\equiv a^{x \\bmod \\varphi(M)} \\pmod M',
    slideRef: 'Slide 74'
  },

  // CH4
  {
    id: 'fc-16',
    chapterId: 'ch4',
    category: 'Définition',
    front: 'Chiffrement par flot synchrone vs asynchrone ?',
    back: `Synchrone : q_i = Φ(q_{i-1}) dépend uniquement de l’état interne.
Asynchrone (auto-synchronisant) : q_i dépend aussi des t derniers chiffrés c_{i-1}…c_{i-t}.`,
    slideRef: 'Slides 83-84'
  },
  {
    id: 'fc-17',
    chapterId: 'ch4',
    category: 'Définition',
    front: 'Quand un GPA est-il cryptographiquement sûr (GPACS) ?',
    back: 'Lorsqu’il passe le test du prochain bit : aucun algorithme polynomial ne peut prédire le (k+1)-ème bit à partir des k précédents avec une probabilité ≠ 1/2.',
    slideRef: 'Slide 86'
  },
  {
    id: 'fc-18',
    chapterId: 'ch4',
    category: 'Formule',
    front: 'Algorithme du générateur BBS (Blum-Blum-Shub) ?',
    back: `n=pq (p,q ≡ 3 mod 4), pgcd(g,n)=1.
x_0 = g² mod n ; x_i = x_{i-1}² mod n ; s_i = x_i mod 2.
GPACS mais trop coûteux en pratique.`,
    backLatex: 'x_i = x_{i-1}^2 \\bmod n,\\; s_i = x_i \\bmod 2',
    slideRef: 'Slides 87-88'
  },
  {
    id: 'fc-19',
    chapterId: 'ch4',
    category: 'Propriété',
    front: 'Période maximale d’un LFSR et pourquoi ne jamais l’utiliser seul ?',
    back: 'Période max = 2^m - 1.\nVulnérable car 2m bits consécutifs suffisent à retrouver son polynôme via système linéaire / Berlekamp-Massey.',
    slideRef: 'Slides 94, 98'
  },
  {
    id: 'fc-20',
    chapterId: 'ch4',
    category: 'Propriété',
    front: 'Comment fonctionne la synchronisation des 3 LFSRs d’A5/1 (GSM) ?',
    back: 'Degrés 19, 22, 23 ; bits de déclenchement en positions 8, 10, 10.\nUn registre avance ssi son bit égale Maj(s1,s2,s3) = (s1∧s2)⊕(s1∧s3)⊕(s2∧s3).',
    slideRef: 'Slides 100-101'
  },
  {
    id: 'fc-21',
    chapterId: 'ch4',
    category: 'Comparaison',
    front: 'Synthèse des 5 modes opératoires (ECB, CBC, CFB, OFB, CTR) ?',
    back: `• ECB : c_i=E_k(m_i) (à proscrire !)
• CBC : c_i=E_k(m_i⊕c_{i-1}) (utilise D_k)
• CFB : c_i=m_i⊕E_k(c_{i-1}) (sans D_k)
• OFB : z_i=E_k(z_{i-1}), c_i=m_i⊕z_i (sans D_k)
• CTR : c_i=m_i⊕E_k(T+1+i) (parallélisable, sans D_k).`,
    slideRef: 'Slides 103-115'
  },

  // CH5
  {
    id: 'fc-22',
    chapterId: 'ch5',
    category: 'Propriété',
    front: 'Caractéristiques numériques clés du DES ?',
    back: 'Standard 1976 • Blocs 64 bits • Clé 64 bits dont 8 de parité ⇒ 56 bits effectifs • 16 tours de Feistel • Sous-clés de 48 bits.',
    slideRef: 'Slides 117, 123'
  },
  {
    id: 'fc-23',
    chapterId: 'ch5',
    category: 'Formule',
    front: 'Équations d’un tour DES et fonction f ?',
    back: 'L_i = R_{i-1} ; R_i = L_{i-1} ⊕ f(R_{i-1}, K_i)\nf(R, K) = P(S(E(R) ⊕ K)) : E(32→48), XOR K_i, 8 S-Boxes(6→4), P(32→32).',
    backLatex: 'f(R_{i-1}, K_i) = P(S(E(R_{i-1}) \\oplus K_i))',
    slideRef: 'Slides 119, 124'
  },
  {
    id: 'fc-24',
    chapterId: 'ch5',
    category: 'Piège d’examen',
    front: 'Comment lit-on une S-Box DES pour 6 bits b1 b2 b3 b4 b5 b6 ?',
    back: `Ligne (0..3) = b1 b6 (1er et dernier bit).
Colonne (0..15) = b2 b3 b4 b5 (4 bits du milieu).
Sortie = valeur de la case sur 4 bits.`,
    slideRef: 'Slide 130'
  },
  {
    id: 'fc-25',
    chapterId: 'ch5',
    category: 'Propriété',
    front: 'Quels tours DES décalent C_i et D_i de 1 seul bit (vs 2 bits) ?',
    back: 'Décalage de 1 bit aux tours 1, 2, 9 et 16 ; 2 bits aux 12 autres tours.\nSomme = 4×1 + 12×2 = 28 ⇒ C_16 = C_0 et D_16 = D_0.',
    slideRef: 'Slides 134, 136'
  },

  // CH6
  {
    id: 'fc-26',
    chapterId: 'ch6',
    category: 'Propriété',
    front: 'Variantes d’AES (tailles de clé et nombre de tours) ?',
    back: `Blocs fixes de 128 bits (matrice 4×4 octets), réseau SPN.
• AES-128 : 10 tours
• AES-192 : 12 tours
• AES-256 : 14 tours.`,
    slideRef: 'Slides 158-159'
  },
  {
    id: 'fc-27',
    chapterId: 'ch6',
    category: 'Formule',
    front: 'Polynôme irréductible d’AES dans GF(2⁸) ?',
    back: 'P(x) = x⁸ + x⁴ + x³ + x + 1 (0x11B).\nAddition/soustraction = XOR.',
    backLatex: 'P(x) = x^8 + x^4 + x^3 + x + 1',
    slideRef: 'Slide 154'
  },
  {
    id: 'fc-28',
    chapterId: 'ch6',
    category: 'Propriété',
    front: 'Les 4 couches d’un tour AES et particularité du dernier tour ?',
    back: `1. SubBytes (S-Box : inv GF(2⁸) + affine)
2. ShiftRows (décalages gauche 0, 1, 2, 3)
3. MixColumns (multiplication matricielle GF(2⁸))
4. AddRoundKey (XOR sous-clé).
Le dernier tour omet MixColumns.`,
    slideRef: 'Slides 159-162'
  },
  {
    id: 'fc-29',
    chapterId: 'ch6',
    category: 'Propriété',
    front: 'Que fait la fonction g() dans l’expansion de clés AES-128 ?',
    back: `1. Décalage circulaire gauche d’1 octet (RotWord)
2. Substitution des 4 octets via S-Box (SubWord)
3. XOR de l’octet de gauche avec la constante de tour RC[i].`,
    slideRef: 'Slides 177-180'
  },
  {
    id: 'fc-30',
    chapterId: 'ch6',
    category: 'Comparaison',
    front: 'Avantage et 3 inconvénients du chiffrement symétrique (synthèse) ?',
    back: `Avantage : très rapide.
Inconvénients :
1. Autant de clés que de paires de correspondants
2. Pas de non-répudiation
3. Problème de transmission sécurisée de la clé.`,
    slideRef: 'Slide 194'
  },

  // CH7
  {
    id: 'fc-31',
    chapterId: 'ch7',
    category: 'Formule',
    front: 'Algorithme complet RSA (KeyGen, Enc, Dec) ?',
    back: 'p,q premiers → n=pq, φ(n)=(p-1)(q-1), pgcd(e,φ(n))=1, d=e⁻¹ mod φ(n).\nEnc : c = m^e mod n.\nDec : m = c^d mod n.',
    backLatex: 'c = m^e \\bmod n,\\quad m = c^d \\bmod n',
    slideRef: 'Slides 198-199'
  },
  {
    id: 'fc-32',
    chapterId: 'ch7',
    category: 'Piège d’examen',
    front: 'Comment factoriser n = pq si l’on connaît φ(n) ?',
    back: 'p + q = n + 1 - φ(n), puis p et q sont les deux racines de X² - (p+q)X + n = 0.',
    backLatex: 'X^2 - (n+1-\\varphi(n))X + n = 0',
    slideRef: 'Slide 204'
  },
  {
    id: 'fc-33',
    chapterId: 'ch7',
    category: 'Formule',
    front: 'Chiffrement et déchiffrement ElGamal ?',
    back: 'Clé pub A = g^a mod p, privée a.\nChiffré de m avec aléa k : y1 = g^k, y2 = m·A^k.\nDéchiffrement : m = y2 · (y1^a)⁻¹ mod p.',
    backLatex: 'y_1 = g^k,\\; y_2 = m A^k,\\; m = y_2 (y_1)^{-a}',
    slideRef: 'Slides 209-210'
  },
  {
    id: 'fc-34',
    chapterId: 'ch7',
    category: 'Formule',
    front: 'Protocole d’échange de clés Diffie-Hellman ?',
    back: 'Paramètres publics (p, g).\nAlice choisit a, envoie A = g^a mod p.\nBob choisit b, envoie B = g^b mod p.\nClé commune : K = B^a ≡ A^b ≡ g^(ab) mod p.',
    backLatex: 'K = A^b \\equiv B^a \\equiv g^{ab} \\pmod p',
    slideRef: 'Slides 213-214'
  },

  // CH8
  {
    id: 'fc-35',
    chapterId: 'ch8',
    category: 'Propriété',
    front: 'Les 5 propriétés d’une signature numérique ?',
    back: `1. Authentique
2. Infalsifiable
3. Non-réutilisable
4. Inaltérable
5. Non-répudiable.`,
    slideRef: 'Slide 218'
  },
  {
    id: 'fc-36',
    chapterId: 'ch8',
    category: 'Formule',
    front: 'Signature RSA-FDH (Sign & Verif) ?',
    back: 'Sign : h = H(m), s = h^d mod n.\nVerif : calculer h’ = s^e mod n et vérifier h’ == H(m).',
    backLatex: 's = H(m)^d \\bmod n,\\quad s^e \\stackrel{?}{\\equiv} H(m) \\pmod n',
    slideRef: 'Slide 221'
  },
  {
    id: 'fc-37',
    chapterId: 'ch8',
    category: 'Formule',
    front: 'Signature ElGamal (Sign & Verif) — attention aux modules !',
    back: 'k inversible mod (p-1).\nb = g^k mod p\nc = (m - a·b)·k⁻¹ mod (p - 1)\nVérif : A^b · b^c ≡ g^m (mod p).',
    backLatex: 'b=g^k\\bmod p,\\; c=(m-ab)k^{-1}\\bmod(p-1)',
    slideRef: 'Slides 222-223'
  },

  // CH9
  {
    id: 'fc-38',
    chapterId: 'ch9',
    category: 'Définition',
    front: 'Les 3 qualités exigées d’une fonction de hachage cryptographique ?',
    back: `1. Résistance à la préimage (sens unique)
2. Résistance à la seconde préimage (x1 fixé → trouver x2≠x1)
3. Résistance aux collisions (trouver x1≠x2 libres).`,
    slideRef: 'Slide 234'
  },
  {
    id: 'fc-39',
    chapterId: 'ch9',
    category: 'Propriété',
    front: 'Architecture chiffrée de SHA-1 ?',
    back: `• Blocs : 512 bits (16 mots de 32 bits)
• Empreinte : 160 bits (5 registres A,B,C,D,E)
• 80 tours = 4 étages × 20 tours
• Padding : K ≡ 448 - (k+1) mod 512 zéros + taille sur 64 bits.`,
    slideRef: 'Slides 236-241'
  },
  {
    id: 'fc-40',
    chapterId: 'ch9',
    category: 'Formule',
    front: 'Équation d’un tour j de l’étage t dans SHA-1 ?',
    back: '(A, B, C, D, E) ← (E + f_t(B,C,D) + (A≪5) + W_j + K_t, A, B≪30, C, D).',
    backLatex: 'A_{\\text{new}} = E + f_t(B,C,D) + (A\\ll 5) + W_j + K_t',
    slideRef: 'Slide 241'
  },

  // CH10
  {
    id: 'fc-41',
    chapterId: 'ch10',
    category: 'Propriété',
    front: 'Principaux champs d’un certificat numérique X.509 v3 ?',
    back: 'Version, Numéro de série, Sujet (C/ST/L/O/CN), Clé publique, Émetteur (CA), Validité (Not Before/After), Algorithme de signature, Signature de la CA, Extensions (SAN, Key Usage).',
    slideRef: 'Slides 248-251'
  },
  {
    id: 'fc-42',
    chapterId: 'ch10',
    category: 'Comparaison',
    front: 'Rôle de CA, RA, CRL et OCSP dans une PKI ?',
    back: `• CA : signe et émet les certificats.
• RA : vérifie les identités avant émission.
• CRL : liste des certificats révoqués.
• OCSP : vérification de statut en temps réel.`,
    slideRef: 'Slide 253'
  },
  {
    id: 'fc-43',
    chapterId: 'ch10',
    category: 'Propriété',
    front: 'Les 7 étapes clés du cycle de vie PKI ?',
    back: `1. Création paire de clés
2. Demande CSR
3. Vérification (CA/RA)
4. Émission (signature CA)
5. Distribution
6. Utilisation
7. Révocation.`,
    slideRef: 'Slide 254'
  },
  {
    id: 'fc-44',
    chapterId: 'ch10',
    category: 'Comparaison',
    front: 'Différence entre Hachage, MAC et Signature numérique ?',
    back: `• Hachage : sans clé → intégrité face aux erreurs, pas face à Oscar.
• MAC h(M,K) : clé secrète partagée → intégrité + authentification (PAS de non-répudiation).
• Signature : clé privée/publique → intégrité + authentification + non-répudiation.`,
    slideRef: 'Slides 268-272'
  }
];
