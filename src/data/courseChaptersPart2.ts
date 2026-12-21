import { ChapterData } from '../types/crypto';

export const CHAPTERS_PART_2: ChapterData[] = [
  {
    id: 'ch6',
    number: 6,
    title: 'Chiffrement Symétrique par Blocs : AES (Advanced Encryption Standard)',
    shortTitle: 'Chiffrement AES & GF(2⁸)',
    slideRange: 'Diapositives 145 – 194',
    durationMinutes: 65,
    difficulty: 'Avancé',
    objectives: [
      'Définir les structures de Groupe, Corps fini GF(p) et Corps étendu GF(2^m) utilisés par AES.',
      'Effectuer l’addition (XOR), la multiplication et l’inversion dans GF(2⁸) modulo P(x) = x⁸ + x⁴ + x³ + x + 1.',
      'Décrire la matrice d’état 4×4 et les 4 couches d’un tour AES : SubBytes, ShiftRows, MixColumns, AddRoundKey.',
      'Comprendre l’expansion de clés AES-128 (W[0..43], fonction g(), constantes RC[i]).',
      'Expliquer l’inversion de chaque couche au déchiffrement (InvSubBytes, InvShiftRows, InvMixColumns) et faire la synthèse du symétrique.',
    ],
    introduction:
      'Adopté en 2002 pour succéder au DES, l’Advanced Encryption Standard (AES / Rijndael) abandonne le réseau de Feistel au profit d’un réseau de Substitution-Permutation (SPN) entièrement fondé sur l’arithmétique du corps fini GF(2⁸).',
    fundamentalConcepts: [
      'Réseau SPN, blocs de 128 bits (matrice d’état 4×4 octets), clés 128/192/256 bits → 10/12/14 tours',
      'Structures algébriques : Groupe, Corps GF(5), Corps étendu GF(2⁸) avec P(x) = x⁸ + x⁴ + x³ + x + 1',
      '4 étapes d’un tour : SubBytes (S-Box = inv GF(2⁸) + affine), ShiftRows, MixColumns, AddRoundKey (dernier tour sans MixColumns)',
      'Expansion de clés : 44 mots W[0..43] de 32 bits, fonction g() (RotWord + SubWord + RC[i])',
      'Déchiffrement : InvShiftRows, InvSubBytes, AddRoundKey, InvMixColumns (matrice 0E, 0B, 0D, 09) et clés inversées',
      'Synthèse du chiffrement symétrique : rapidité vs échange de clés et absence de non-répudiation',
    ],
    definitions: [
      {
        term: 'Groupe & Corps fini (Field)',
        englishTerm: 'Group & Finite Field GF(p) / GF(2^m)',
        definition:
          'Un corps F possède un groupe additif (neutre 0), un groupe multiplicatif sur F\{0} (neutre 1) et la distributivité. Dans GF(2⁸), chaque octet est un polynôme de degré ≤ 7 à coefficients dans {0,1}.',
      },
      {
        term: 'Matrice d’état (State)',
        englishTerm: 'AES State Matrix',
        definition: 'Tableau 4×4 de 16 octets (128 bits) rempli colonne par colonne sur lequel opèrent toutes les couches d’AES.',
      },
      {
        term: 'Couche de diffusion AES',
        englishTerm: 'Diffusion Layer (ShiftRows + MixColumns)',
        definition: 'Combinaison du décalage cyclique des lignes (ShiftRows) et de la multiplication matricielle des colonnes dans GF(2⁸) (MixColumns).',
      },
    ],
    detailedModules: [
      {
        title: 'Arithmétique dans le corps fini GF(2⁸)',
        whatIsIt: 'L’algèbre polynomiale sur 8 bits qui rend chaque transformation d’AES à la fois bijective et hautement non linéaire.',
        whyNeeded: 'Garantit que tout octet non nul possède un inverse multiplicatif unique, indispensable pour la S-Box et MixColumns.',
        howItWorks:
          'L’addition et la soustraction sont un simple XOR bit à bit. La multiplication multiplie les polynômes mod 2 puis réduit modulo le polynôme irréductible P(x) = x⁸ + x⁴ + x³ + x + 1.',
        simpleExample: 'Dans GF(2⁴) modulo x⁴+x+1 : (x³+x²+1)·(x²+x) = x⁵+x³+x²+x ≡ (x²+x)+(x³+x²+x) = x³ (slides 155–156). Dans GF(2⁸) : (C2)₁₆⁻¹ = (2F)₁₆.',
        mathExplanation: 'Comme P(x) est irréductible de degré 8 sur GF(2), l’anneau quotient GF(2)[x]/(P(x)) est un corps fini à 2⁸ = 256 éléments.',
        mathLatex: 'P(x) = x^8 + x^4 + x^3 + x + 1, \\qquad C(x) \\equiv A(x)\\cdot B(x) \\pmod{P(x)}',
        practicalApplication: 'Implémenté directement dans les instructions matérielles AES-NI des processeurs modernes.',
        examTakeaway: 'Savoir effectuer à la main une multiplication polynomiale et une réduction modulo P(x) (ainsi que 02·b et 03·b dans MixColumns).',
      },
      {
        title: 'Les 4 couches d’un tour AES et l’expansion de clés',
        whatIsIt: 'La succession de SubBytes, ShiftRows, MixColumns et AddRoundKey répétée 10 fois pour AES-128 (sans MixColumns au 10e tour, précédée d’un AddRoundKey initial).',
        whyNeeded: 'Contrairement à Feistel qui ne transforme qu’une moitié par tour, SPN transforme tout le bloc de 128 bits à chaque tour.',
        howItWorks:
          '1) SubBytes : chaque octet A_i → B_i = S(A_i) (inverse dans GF(2⁸) puis transformation affine ; 00 → 63). 2) ShiftRows : ligne i décalée à gauche de i octets (0, 1, 2, 3). 3) MixColumns : chaque colonne est multipliée par la matrice circulante (02, 03, 01, 01). 4) AddRoundKey : XOR avec les 16 octets de la sous-clé courante dérivée via W[4i] = W[4(i-1)] ⊕ g(W[4i-1]).',
        simpleExample: 'Pour l’entrée (C2)₁₆ : son inverse dans GF(2⁸) est (2F)₁₆, et la transformation affine produit S(C2) = (25)₁₆ (slides 166–167).',
        mathExplanation: 'La S-Box est bijective et ne possède aucun point fixe (même S(00) = 63). Au déchiffrement, on inverse chaque couche avec la matrice (0E, 0B, 0D, 09) et les clés en ordre inverse.',
        mathLatex: 'W[4i] = W[4(i-1)] \\oplus g(W[4i-1]),\\qquad W[4i+j] = W[4i+j-1] \\oplus W[4(i-1)+j]',
        practicalApplication: 'Standard mondial de chiffrement symétrique (TLS 1.3, WPA3, chiffrement disque BitLocker/FileVault, VPN).',
        examTakeaway: 'Ne jamais oublier : AddRoundKey initial au tour 0, et PAS de MixColumns au dernier tour (tour nr) !',
      },
    ],
    mathFoundations: [
      { label: 'Polynôme irréductible AES', latex: 'P(x) = x^8 + x^4 + x^3 + x + 1', explanation: 'Définit la réduction modulaire dans GF(2⁸).' },
      { label: 'Matrice MixColumns (et son inverse)', latex: '\\begin{pmatrix}02&03&01&01\\\\01&02&03&01\\\\01&01&02&03\\\\03&01&01&02\\end{pmatrix}^{-1} = \\begin{pmatrix}0\\text{E}&0\\text{B}&0\\text{D}&09\\\\09&0\\text{E}&0\\text{B}&0\\text{D}\\\\0\\text{D}&09&0\\text{E}&0\\text{B}\\\\0\\text{B}&0\\text{D}&09&0\\text{E}\\end{pmatrix}', explanation: 'Opérations effectuées dans GF(2⁸).' },
      { label: 'Constantes de tour RC[i]', latex: 'RC[1]=x^0=01_{16},\\; RC[2]=x^1=02_{16},\\; \\dots,\\; RC[10]=x^9 \\bmod P(x)=36_{16}', explanation: 'XORées uniquement avec l’octet de poids fort dans g().' },
    ],
    workedExamples: [
      {
        title: 'S-Box AES sur l’octet (C2)₁₆',
        slideRef: 'Diapositives 157, 166 – 167',
        statement: 'Calculer S(C2₁₆) en deux étapes mathématiques.',
        steps: [
          'C2₁₆ = (11000010)₂ = x⁷ + x⁶ + x.',
          'Étape 1 — Inverse dans GF(2⁸) : (C2)⁻¹ = 2F₁₆ = (00101111)₂ = x⁵ + x³ + x² + x + 1.',
          'Étape 2 — Transformation affine : applique la matrice 8×8 + vecteur 63₁₆ → (00100101)₂ = 25₁₆.',
        ],
        result: 'S(C2₁₆) = 25₁₆',
      },
      {
        title: 'MixColumns et InvMixColumns sur vecteur constant (25, 25, 25, 25)',
        slideRef: 'Diapositives 171 – 172, 188 – 189',
        statement: 'Vérifier le résultat de MixColumns puis InvMixColumns sur une colonne remplie de 25₁₆.',
        steps: [
          'En direct : 02·25 ⊕ 03·25 ⊕ 01·25 ⊕ 01·25 = (02 ⊕ 03 ⊕ 01 ⊕ 01)·25 = 01·25 = 25₁₆.',
          'En inverse : (0E ⊕ 0B ⊕ 0D ⊕ 09)·25 = 01·25 = 25₁₆.',
        ],
        result: 'Sortie invariante (25, 25, 25, 25) car la somme XOR de chaque ligne de la matrice vaut 1.',
      },
    ],
    labAlgorithmId: 'aes',
    labDemoPrompt: 'Explorez les 10 tours complets d’AES-128 (matrice 4×4 après SubBytes, ShiftRows, MixColumns, AddRoundKey) dans le Laboratoire.',
    commonMistakes: [
      'Oublier que dans GF(2⁸), l’addition et la soustraction sont toutes deux égales au XOR.',
      'Croire que MixColumns est exécuté lors du dernier tour.',
      'Confondre le remplissage par lignes et par colonnes de la matrice d’état 4×4.',
    ],
    examNotes: [
      'Note de fidélité source (slide 158) : la diapositive indique « 128, 198 ou 256 bits » (coquille pour la taille standard **192 bits**).',
      'Retenir les 3 inconvénients du chiffrement symétrique (slide 194) : nombre de clés quadratique, pas de non-répudiation, problème de transmission de la clé.',
    ],
    summary: 'AES chiffre des blocs de 128 bits par un réseau SPN sur GF(2⁸) en 10, 12 ou 14 tours combinant SubBytes, ShiftRows, MixColumns et AddRoundKey. Il surpasse largement DES en sécurité comme en performance.',
    relatedExerciseIds: ['ex-ch6-1', 'ex-ch6-2', 'ex-ch6-3', 'ex-ch6-4'],
    sourceNote: 'Note de fidélité (slide 158) : « 198 bits » correspond à la norme officielle AES-192 (192 bits).',
  },

  {
    id: 'ch7',
    number: 7,
    title: 'Chiffrement Asymétrique (RSA, ElGamal) & Échange de Clés Diffie-Hellman',
    shortTitle: 'RSA, ElGamal & Diffie-Hellman',
    slideRange: 'Diapositives 195 – 216',
    durationMinutes: 60,
    difficulty: 'Intermédiaire',
    objectives: [
      'Exécuter la génération de clés, le chiffrement et le déchiffrement RSA et prouver leur validité.',
      'Démontrer deux attaques classiques sur RSA : factorisation via φ(n) et attaque à module identique.',
      'Formuler le problème du logarithme discret (DLP) et exécuter le chiffrement/déchiffrement ElGamal.',
      'Exécuter le protocole d’échange de clés Diffie-Hellman entre Alice et Bob.',
    ],
    introduction:
      'La cryptographie asymétrique résout l’échange de secrets sur un canal non sécurisé grâce à deux problèmes mathématiques difficiles : la factorisation de grands entiers (RSA) et le logarithme discret dans un groupe cyclique (ElGamal, Diffie-Hellman).',
    fundamentalConcepts: [
      'RSA : n=pq, φ(n)=(p-1)(q-1), ed ≡ 1 mod φ(n), c = m^e mod n, m = c^d mod n',
      'Preuve de validité de RSA par le théorème d’Euler',
      'Failles d’implémentation RSA : connaissance de φ(n), attaque à module identique (Bézout sur e1, e2)',
      'Sécurité des clés : record de factorisation RSA-768 (232 chiffres)',
      'Problème du logarithme discret (DLP) & Chiffrement ElGamal : c = (g^k, m·A^k)',
      'Protocole d’échange de clés Diffie-Hellman : K = g^(ab) mod p',
    ],
    definitions: [
      {
        term: 'Cryptosystème RSA',
        englishTerm: 'Rivest-Shamir-Adleman',
        definition: 'Algorithme asymétrique fondé sur la difficulté de factoriser n = p·q. Clé publique pk = (n, e), clé privée sk = (n, d) avec e·d ≡ 1 mod φ(n).',
      },
      {
        term: 'Problème du Logarithme Discret (DLP)',
        englishTerm: 'Discrete Logarithm Problem',
        definition: 'Dans un groupe cyclique G de générateur g, étant donné y = g^i ∈ G, il est difficile de retrouver l’exposant secret i.',
      },
      {
        term: 'Protocole Diffie-Hellman',
        englishTerm: 'Diffie-Hellman Key Exchange',
        definition: 'Protocole permettant à Alice et Bob d’établir une clé secrète commune K = g^(ab) mod p sur un canal public sans jamais transmettre a, b ni K.',
      },
    ],
    detailedModules: [
      {
        title: 'RSA : mécanisme, preuve de validité et attaques du cours',
        whatIsIt: 'Le cryptosystème asymétrique le plus répandu au monde, utilisant l’exponentiation modulaire modulo n = p·q.',
        whyNeeded: 'Permet de chiffrer sans secret partagé préalable grâce à la trappe (p, q) connue uniquement du destinataire.',
        howItWorks:
          'KeyGen : choisir p, q premiers, calculer n=pq et φ(n)=(p-1)(q-1), choisir e premier avec φ(n), calculer d = e⁻¹ mod φ(n). Enc : c = m^e mod n. Dec : m’ = c^d mod n.',
        simpleExample: 'p=5, q=11, e=3 ⇒ n=55, φ(n)=40, d=27. Pour m=4 : c = 4³ mod 55 = 9, puis 9²⁷ mod 55 = 4 (slides 202–203).',
        mathExplanation:
          'Comme ed ≡ 1 mod φ(n), ed = 1 + k·φ(n), donc c^d ≡ m^(ed) = m·(m^φ(n))^k ≡ m (mod n). Si l’on connaît φ(n), on retrouve p+q = n+1-φ(n) et p, q sont les racines de X² - (p+q)X + n = 0.',
        mathLatex: 'c = m^e \\bmod n,\\quad m = c^d \\bmod n,\\quad e\\cdot d \\equiv 1 \\pmod{\\varphi(n)}',
        practicalApplication: 'Échange de clés TLS, PGP/GPG, cartes bancaires, certificats X.509 (clés ≥ 2048 bits).',
        examTakeaway: 'Savoir dérouler un RSA complet de A à Z ET connaître les preuves des 2 exercices d’attaque (factorisation via φ(n) et attaque à module identique c1^u · c2^v = m).',
      },
      {
        title: 'Chiffrement ElGamal et Échange de clés Diffie-Hellman',
        whatIsIt: 'Deux protocoles reposant sur le groupe cyclique Z_p* de générateur g et la difficulté du logarithme discret.',
        whyNeeded: 'Offrent une alternative probabiliste à RSA (ElGamal tire un aléa k à chaque chiffrement) et un accord de clé dynamique (DH).',
        howItWorks:
          'DH : Alice envoie A = g^a mod p, Bob envoie B = g^b mod p ; chacun calcule K = B^a = A^b = g^(ab) mod p. ElGamal : clé publique (p, g, A=g^a) ; pour chiffrer m, on tire k aléatoire et on envoie y1 = g^k, y2 = m·A^k ; Alice déchiffre via y2·(y1^a)⁻¹ mod p.',
        simpleExample: 'DH (slide 216) : p=23, g=3, a=6, b=15 ⇒ A=16, B=12, K = 12⁶ mod 23 = 16¹⁵ mod 23 = 9. ElGamal (slide 211) : p=11, g=2, a=4, m=3, k=6 ⇒ A=5, c=(9, 4).',
        mathExplanation: 'Validité ElGamal : y2 · (y1)^(-a) = (m · g^(ak)) · (g^k)^(-a) = m · g^(ak - ak) = m (mod p).',
        mathLatex: '\\text{ElGamal : } y_2 \\cdot (y_1)^{-a} = m\\cdot A^k (g^k)^{-a} = m \\quad | \\quad \\text{DH : } K = A^b \\equiv B^a \\equiv g^{ab} \\pmod p',
        practicalApplication: 'Échange de clés éphémères TLS (DHE/ECDHE), GPG (ElGamal).',
        examTakeaway: 'Ne pas oublier que dans ElGamal, le même message m chiffré deux fois donne deux chiffrés différents (grâce à l’aléa k) et que le chiffré double de taille (couple y1, y2).',
      },
    ],
    mathFoundations: [
      { label: 'Attaque à module identique (RSA)', latex: 'u e_1 + v e_2 = 1 \\implies c_1^u \\cdot c_2^v \\equiv m^{u e_1 + v e_2} = m \\pmod n', explanation: 'Si deux destinataires partagent le même module n avec pgcd(e1, e2)=1.' },
      { label: 'Factorisation via φ(n)', latex: 'p + q = n + 1 - \\varphi(n), \\qquad X^2 - (p+q)X + n = 0', explanation: 'Connaître φ(n) est équivalent à factoriser n.' },
    ],
    workedExamples: [
      {
        title: 'RSA complet : p=5, q=11, e=3, m=4',
        slideRef: 'Diapositives 202 – 203',
        statement: 'Calculer les clés de Bob, chiffrer m=4 puis déchiffrer.',
        steps: [
          'n = 5×11 = 55 ; φ(55) = 4×10 = 40 ; clé publique = (55, 3).',
          'Euclide étendu : 1×40 - 13×3 = 1 ⇒ d = -13 mod 40 = 27 ; clé privée = (55, 27).',
          'Chiffrement : c = 4³ mod 55 = 64 mod 55 = 9.',
          'Déchiffrement : 9²⁷ mod 55 = (9³)⁹ ≡ 14⁹ ≡ 4 (mod 55).',
        ],
        result: 'Clés (55, 3) / (55, 27) ; chiffré c = 9 ; déchiffré m = 4.',
      },
      {
        title: 'ElGamal : p=11, g=2, a=4, m=3, k=6',
        slideRef: 'Diapositive 211',
        statement: 'Calculer la clé publique d’Alice, le chiffré (y1, y2) et vérifier le déchiffrement.',
        steps: [
          'A = 2⁴ mod 11 = 16 mod 11 = 5.',
          'y1 = 2⁶ mod 11 = 64 mod 11 = 9 ; A^k = 5⁶ mod 11 = 5 ; y2 = 3×5 mod 11 = 4.',
          'Déchiffrement : y1^a = 9⁴ mod 11 = 5 ; λ = 5⁻¹ mod 11 = 9 ; m = 4×9 mod 11 = 3.',
        ],
        result: 'Chiffré c = (9, 4) ; message retrouvé m = 3.',
      },
    ],
    labAlgorithmId: 'rsa',
    labDemoPrompt: 'Testez RSA, ElGamal et l’échange Diffie-Hellman interactif dans le Laboratoire et l’Explorateur visuel.',
    commonMistakes: [
      'Dans RSA, calculer d = e⁻¹ mod n au lieu de mod φ(n).',
      'Dans Diffie-Hellman, confondre la clé partagée K = g^(ab) mod p avec g^(a+b) mod p.',
    ],
    examNotes: [
      'Exercices incontournables d’examen : RSA complet, factorisation via φ(n), attaque à module identique, ElGamal et Diffie-Hellman.',
    ],
    summary: 'RSA s’appuie sur la factorisation de n=pq tandis qu’ElGamal et Diffie-Hellman exploitent le logarithme discret dans Z_p*. Ces algorithmes fondent la confidentialité asymétrique et l’accord de clés sur Internet.',
    relatedExerciseIds: ['ex-ch7-1', 'ex-ch7-2', 'ex-ch7-3', 'ex-ch7-4'],
  },

  {
    id: 'ch8',
    number: 8,
    title: 'Signatures Numériques (RSA, RSA-FDH, ElGamal)',
    shortTitle: 'Signatures Numériques',
    slideRange: 'Diapositives 217 – 227',
    durationMinutes: 45,
    difficulty: 'Intermédiaire',
    objectives: [
      'Citer les 5 propriétés d’une signature numérique et son formalisme (M, S, KeyGen, Sign, Verif).',
      'Exécuter la signature RSA brute et expliquer l’amélioration RSA-FDH (Full Domain Hash).',
      'Exécuter les étapes de génération, signature et vérification du schéma de signature ElGamal.',
      'Vérifier la condition pgcd(k, p-1) = 1 dans la signature ElGamal et prouver sa validité.',
    ],
    introduction:
      'Pendant numérique de la signature manuscrite, la signature électronique associe de façon infalsifiable un document à l’identité de son signataire grâce à la clé privée, tout en permettant une vérification publique par quiconque détient la clé publique.',
    fundamentalConcepts: [
      '5 propriétés : Authentique, Infalsifiable, Non-réutilisable, Inaltérable, Non-répudiable',
      'Triplet algorithmique : KeyGen, Sign(m, sk), Verif(m, s, pk)',
      'Signature RSA : s = m^d mod n ; vérif : s^e ≡ m (mod n)',
      'RSA-FDH : on signe le condensat h = H(m) → s = h^d mod n',
      'Signature ElGamal : b = g^k mod p, c = (m - ab)·k⁻¹ mod (p-1) ; vérif : A^b · b^c ≡ g^m (mod p)',
    ],
    definitions: [
      {
        term: 'Schéma de signature numérique',
        englishTerm: 'Digital Signature Scheme',
        definition: 'Ensemble (M, S, KeyGen, Sign, Verif) valide lorsque ∀(m,s), Verif(m, s, pk) = true ⇔ s = Sign(m, sk).',
      },
      {
        term: 'RSA-FDH (Full Domain Hash)',
        englishTerm: 'RSA Full Domain Hash',
        definition: 'Variante sécurisée et pratique de la signature RSA où l’on signe l’empreinte h = H(m) d’un message de taille arbitraire au lieu du message brut.',
      },
    ],
    detailedModules: [
      {
        title: 'Signature RSA et RSA-FDH',
        whatIsIt: 'L’inversion des rôles des clés RSA : la clé privée d sert à signer, la clé publique (n, e) sert à vérifier.',
        whyNeeded: 'Garantit authentification, intégrité et non-répudiation. RSA-FDH permet de signer des documents de n’importe quelle taille (M = {0,1}*).',
        howItWorks: 'RSA brut : Sign calcule s = m^d mod n ; Verif vérifie s^e mod n == m. RSA-FDH : Sign calcule h = H(m) puis s = h^d mod n ; Verif vérifie s^e mod n == H(m).',
        simpleExample: 'Avec (n=55, e=3, d=27) et m=4 : signature s = 4²⁷ mod 55 = 49 ; vérification : 49³ mod 55 = 4.',
        mathExplanation: 'Validité : s^e ≡ (h^d)^e = h^(ed) ≡ h (mod n).',
        mathLatex: '\\text{Sign : } s = H(m)^d \\bmod n, \\qquad \\text{Verif : } s^e \\stackrel{?}{\\equiv} H(m) \\pmod n',
        practicalApplication: 'Signature des certificats X.509 (sha256WithRSAEncryption), signature logicielle et PDF.',
        examTakeaway: 'Retenir le contraste clé : chiffrement RSA = clé publique e ; signature RSA = clé privée d.',
      },
      {
        title: 'Signature numérique d’ElGamal',
        whatIsIt: 'Schéma de signature dans F_p* produisant une paire s = (b, c) à partir d’un aléa secret k inversible modulo (p-1).',
        whyNeeded: 'Fonde la famille des signatures basées sur le logarithme discret (dont DSA et ECDSA).',
        howItWorks:
          'Clés : a privé, A = g^a mod p public. Sign(m, a) : choisir k tel que pgcd(k, p-1) = 1, calculer b = g^k mod p et c = (m - a·b)·k⁻¹ mod (p-1). Verif(m, (b,c), A) : tester A^b · b^c ≡ g^m (mod p).',
        simpleExample: 'p=467, g=2, a=127 (A=132), m=100, k=213 (k⁻¹ mod 466 = 431) ⇒ b = 29, c = 51. Vérif : 132²⁹·29⁵¹ ≡ 189 ≡ 2¹⁰⁰ (mod 467).',
        mathExplanation: 'Comme k·c ≡ m - ab (mod p-1), le petit théorème de Fermat donne A^b · b^c = g^(ab + kc) ≡ g^(ab + m - ab) = g^m (mod p).',
        mathLatex: 'b = g^k \\bmod p,\\quad c = (m - ab)k^{-1} \\bmod (p-1),\\quad A^b b^c \\equiv g^m \\pmod p',
        practicalApplication: 'Ancêtre direct des standards gouvernementaux DSA et ECDSA (TLS, SSH, Bitcoin).',
        examTakeaway: 'PIÈGE CLASSIQUE : dans ElGamal, b se calcule modulo p, mais c et k⁻¹ se calculent modulo (p - 1) !',
      },
    ],
    mathFoundations: [
      { label: 'Preuve de validité ElGamal', latex: 'A^b \\cdot b^c \\equiv g^{ab + k(m-ab)k^{-1} \\bmod (p-1)} \\equiv g^m \\pmod p', explanation: 'L’exposant de g vit dans Z/(p-1)Z par le petit théorème de Fermat.' },
    ],
    workedExamples: [
      {
        title: 'Signature ElGamal (Exemple 2 du cours : p=29)',
        slideRef: 'Diapositives 225 – 227',
        statement: 'Bob choisit p=29, g=2, d=12 et signe m=26 avec k_E=5. Vérifier la signature.',
        steps: [
          'Clé publique β = 2¹² mod 29 = 7.',
          'pgcd(5, 28) = 1 et 5⁻¹ mod 28 = 17 (car 5×17 = 85 = 3×28 + 1).',
          'r = 2⁵ mod 29 = 32 mod 29 = 3.',
          's = (26 - 12×3) × 17 mod 28 = (-10) × 17 mod 28 = -170 mod 28 = 26.',
          'Vérification : t = 7³ · 3²⁶ mod 29 = 22 et 2²⁶ mod 29 = 22 → signature valide !',
        ],
        result: 'Signature (r, s) = (3, 26) valide (22 ≡ 22 mod 29).',
      },
    ],
    labAlgorithmId: 'signatures',
    labDemoPrompt: 'Signez et vérifiez des messages avec RSA et ElGamal (avec test de falsification) dans le Laboratoire.',
    commonMistakes: [
      'Calculer c modulo p au lieu de modulo (p-1) dans la signature ElGamal.',
      'Choisir un k pair dans ElGamal (jamais premier avec p-1 qui est pair pour p > 2 !).',
    ],
    examNotes: [
      'Citer les 5 propriétés d’une signature (slide 218) et maîtriser les deux exemples numériques d’ElGamal (p=467 et p=29).',
    ],
    summary: 'La signature numérique garantit authenticité, intégrité et non-répudiation. RSA-FDH signe le condensat d’un message ; la signature ElGamal opère à la fois modulo p (pour b et la vérification) et modulo p-1 (pour c et k⁻¹).',
    relatedExerciseIds: ['ex-ch8-1', 'ex-ch8-2', 'ex-ch8-3'],
  },

  {
    id: 'ch9',
    number: 9,
    title: 'Fonctions de Hachage Cryptographiques & Algorithme SHA-1',
    shortTitle: 'Hachage & SHA-1',
    slideRange: 'Diapositives 228 – 244',
    durationMinutes: 45,
    difficulty: 'Intermédiaire',
    objectives: [
      'Expliquer le rôle des fonctions de condensation dans la signature numérique et l’intégrité.',
      'Définir et distinguer les 3 propriétés de sécurité : résistance à la préimage, seconde préimage et collisions.',
      'Décrire le fonctionnement complet de SHA-1 : padding (512 bits), valeurs initiales H0, expansion W_0..W_79 et 4 étages × 20 tours.',
      'Identifier les fonctions booléennes f_t et constantes K_t des 4 étages de SHA-1.',
    ],
    introduction:
      'Signer directement un long document avec RSA ou ElGamal serait prohibitif car la signature aurait la même taille que le message. Les fonctions de hachage cryptographiques condensent tout message de taille arbitraire en une empreinte numérique fixe et sensible au moindre bit modifié.',
    fundamentalConcepts: [
      'Condensation de longueur arbitraire vers empreinte de taille fixe (ex. 160 bits pour SHA-1)',
      'Intégration dans la signature : Alice signe z = h(x) et envoie (x, sign(z))',
      '3 propriétés exigées : Préimage, Seconde préimage, Résistance aux collisions',
      'SHA-1 : blocs 512 bits, empreinte 160 bits (5 registres A,B,C,D,E de 32 bits), 80 tours = 4 étages × 20 tours',
      'Prétraitement (padding) : bit 1 + zéros + longueur 64 bits → multiple de 512 bits',
      'Diversification W_j (0..79) et équation de tour avec rotations circulaires ≪5 et ≪30',
    ],
    definitions: [
      {
        term: 'Résistance à la préimage (Sens unique)',
        englishTerm: 'Preimage Resistance',
        definition: 'Étant donné une empreinte H(x), il est calculatoirement difficile de retrouver un message x correspondant.',
      },
      {
        term: 'Résistance à la seconde préimage',
        englishTerm: 'Second-Preimage Resistance',
        definition: 'Étant donné un message x1 et son empreinte H(x1), il est difficile de trouver x2 ≠ x1 tel que H(x1) = H(x2).',
      },
      {
        term: 'Résistance aux collisions',
        englishTerm: 'Collision Resistance',
        definition: 'Il est difficile de trouver une paire quelconque (x1, x2) avec x1 ≠ x2 telle que H(x1) = H(x2).',
      },
    ],
    detailedModules: [
      {
        title: 'Les trois propriétés de sécurité d’une fonction de hachage',
        whatIsIt: 'Les trois exigences formelles empêchant un attaquant Oscar de forger une signature ou de substituer un fichier.',
        whyNeeded: 'Comme l’ensemble des messages est infini et celui des empreintes fini, des collisions existent mathématiquement (principe des tiroirs) mais doivent être impossibles à trouver en pratique.',
        howItWorks:
          'Si Oscar pouvait trouver x’ ≠ x tel que h(x’) = h(x) (attaque de seconde préimage), alors la signature légitime y = Sign(h(x)) d’Alice deviendrait aussi une signature valide pour le faux document x’ !',
        simpleExample: 'Modifier un seul caractère dans « abc » change environ la moitié des 160 bits de l’empreinte SHA-1 (effet avalanche).',
        mathExplanation: 'La résistance aux collisions implique la résistance à la seconde préimage (la réciproque n’est pas vraie ; une collision générique demande ~2^(n/2) essais par le paradoxe des anniversaires).',
        mathLatex: 'H : \\{0,1\\}^* \\longrightarrow \\{0,1\\}^{160} \\quad (\\text{SHA-1})',
        practicalApplication: 'Vérification d’intégrité de téléchargements, signatures numériques, stockage de mots de passe (avec sel), blockchains.',
        examTakeaway: 'Savoir formuler avec précision les 3 propriétés et expliquer l’attaque d’Oscar sur une signature si la seconde préimage est cassée (slide 233).',
      },
      {
        title: 'Architecture interne de SHA-1',
        whatIsIt: 'Fonction de hachage standardisée produisant une empreinte de 160 bits à partir de blocs de 512 bits en 80 tours.',
        whyNeeded: 'Illustre la construction itérative Merkle-Damgård (padding → expansion de message → compression en 4 étages → addition mod 2³²).',
        howItWorks:
          '1) Padding : ajout d’un bit 1, de K zéros tels que K ≡ 448 - (k+1) mod 512, puis de la longueur k sur 64 bits. 2) Initialisation de H0 (A=67452301, B=EFCDAB89, C=98BADCFE, D=10325476, E=C3D2E1F0). 3) Expansion : W_j = x_i(j) pour 0≤j≤15, puis W_j = (W_{j-16} ⊕ W_{j-14} ⊕ W_{j-8} ⊕ W_{j-3}) ≪ 1 pour 16≤j≤79. 4) 80 tours en 4 étages de 20 tours, puis addition mot à mot mod 2³² avec H_{i-1}.',
        simpleExample: 'Pour le message "abc" (24 bits), le padding ajoute 1 bit "1", 423 bits "0" et 64 bits codant 24 → 1 bloc de 512 bits, condensat final A9993E364706816ABA3E25717850C26C9CD0D89D.',
        mathExplanation: 'Les 4 étages utilisent f1=(B∧C)∨(¬B∧D), f2=f4=B⊕C⊕D, f3=(B∧C)∨(B∧D)∨(C∧D) et les constantes K1=5A827999, K2=6ED9EBA1, K3=8F1BBCDC, K4=CA62C1D6.',
        mathLatex: '(A,B,C,D,E) \\leftarrow \\big(E + f_t(B,C,D) + (A \\ll 5) + W_j + K_t,\\; A,\\; B \\ll 30,\\; C,\\; D\\big)',
        practicalApplication: 'Note pédagogique (complément) : SHA-1 est aujourd’hui déprécié au profit de SHA-256 / SHA-3 suite aux collisions pratiques (SHAttered, 2017), mais reste un modèle d’étude incontournable.',
        examTakeaway: 'Retenir les paramètres chiffrés de SHA-1 : bloc 512 bits, empreinte 160 bits, 5 registres de 32 bits, 80 tours (4 × 20), formule de padding et de W_j.',
      },
    ],
    mathFoundations: [
      { label: 'Prétraitement (Padding) SHA-1', latex: 'K \\equiv 512 - 64 - (k + 1) = 448 - (k + 1) \\pmod{512}', explanation: 'Garantit que la longueur finale est un multiple exact de 512 bits.' },
      { label: 'Diversification des 80 mots W_j', latex: 'W_j = (W_{j-16} \\oplus W_{j-14} \\oplus W_{j-8} \\oplus W_{j-3}) \\ll 1 \\quad (16 \\le j \\le 79)', explanation: 'Décalage circulaire gauche de 1 bit sur 32 bits.' },
    ],
    workedExamples: [
      {
        title: 'Calcul du nombre de zéros de padding SHA-1 pour "abc"',
        slideRef: 'Diapositive 237',
        statement: 'Calculer la taille du padding SHA-1 pour le message "abc" (3 octets = 24 bits).',
        steps: [
          'Longueur k = 24 bits. Ajout du bit 1 → 25 bits.',
          'Nombre de zéros K ≡ 448 - 25 = 423 (mod 512).',
          'Longueur totale après ajout du champ taille 64 bits : 24 + 1 + 423 + 64 = 512 bits (1 bloc).',
        ],
        result: 'K = 423 zéros ; 1 bloc de 512 bits ; empreinte SHA-1 = A9993E364706816ABA3E25717850C26C9CD0D89D.',
      },
    ],
    labAlgorithmId: 'sha1',
    labDemoPrompt: 'Calculez de vrais condensats SHA-1, observez l’effet avalanche et inspectez les 80 tours (W_j, A..E) dans le Laboratoire.',
    commonMistakes: [
      'Confondre résistance à la seconde préimage (x1 fixé) et résistance aux collisions (x1 et x2 libres).',
      'Croire qu’une fonction de hachage est chiffrée avec une clé ou réversible (elle est publique et à sens unique).',
    ],
    examNotes: [
      'Connaître la taille de bloc (512b), de sortie (160b), le nombre d’étages/tours (4×20=80) et la relation de récurrence de W_j.',
    ],
    summary: 'Une fonction de hachage cryptographique produit une empreinte fixe satisfaisant résistance à la préimage, à la seconde préimage et aux collisions. SHA-1 compresse des blocs de 512 bits en 160 bits via 80 tours répartis en 4 étages.',
    relatedExerciseIds: ['ex-ch9-1', 'ex-ch9-2', 'ex-ch9-3'],
  },

  {
    id: 'ch10',
    number: 10,
    title: 'PKI, Certificats X.509, Pratique OpenSSL & Codes MAC',
    shortTitle: 'PKI, X.509, OpenSSL & MAC',
    slideRange: 'Diapositives 245 – 272',
    durationMinutes: 55,
    difficulty: 'Avancé',
    objectives: [
      'Définir un certificat numérique X.509 v3 et lister tous ses champs obligatoires et extensions.',
      'Décrire les composantes d’une PKI (CA, RA, CRL, OCSP) et les 7 étapes du cycle de vie d’un certificat.',
      'Maîtriser les commandes OpenSSL du cours pour créer une CA, signer un serveur/client et lancer TLS mutuel (mTLS).',
      'Définir un Code d’Authentification de Message (MAC) et expliquer la construction CBC-MAC.',
    ],
    introduction:
      'Pour éviter qu’Oscar n’usurpe une clé publique (attaque de l’homme du milieu), l’Infrastructure à Clés Publiques (PKI) lie authentiquement chaque clé publique à une identité grâce aux certificats X.509 signés par une Autorité de Certification. En symétrique, les codes MAC assurent intégrité et authentification à l’aide d’une clé secrète partagée.',
    fundamentalConcepts: [
      'Certificat X.509 v3 : Version, Numéro de série, Sujet (C/ST/L/O/CN), Clé publique, Émetteur (CA), Validité (Not Before/After), Algorithme, Signature, Extensions (SAN, Key Usage)',
      'Composantes PKI : CA (racine/intermédiaire), RA, Certificats, Paires de clés, CRL, OCSP, Politiques',
      '7 étapes PKI : Clés → CSR → Vérification → Émission → Distribution → Utilisation → Révocation',
      'TP OpenSSL FSA-Beni Mellal : CA auto-signée, CSR serveur/client, signature x509, TLS mutuel (-Verify 1)',
      'MAC h(M, K) : intégrité + authentification symétrique (pas de non-répudiation !)',
      'Fabrication d’un MAC par chiffrement par blocs en mode CBC : CBC-MAC (c_i = C_K(c_{i-1} ⊕ m_i))',
    ],
    definitions: [
      {
        term: 'Certificat Numérique (X.509)',
        englishTerm: 'Digital Certificate',
        definition: 'Document électronique émis et signé par une Autorité de Certification (CA) associant de façon fiable une clé publique à l’identité d’une entité (personne, organisation, serveur).',
      },
      {
        term: 'PKI (Infrastructure à Clés Publiques)',
        englishTerm: 'Public Key Infrastructure',
        definition: 'Ensemble de technologies, processus et politiques gérant la création, la distribution, la validation et la révocation (CRL / OCSP) des certificats numériques.',
      },
      {
        term: 'MAC (Code d’Authentification de Message)',
        englishTerm: 'Message Authentication Code',
        definition: 'Fonction cryptographique h(M, K) dépendant d’une clé secrète partagée K produisant un résumé de longueur fixe pour vérifier l’intégrité et l’origine d’un message.',
      },
    ],
    detailedModules: [
      {
        title: 'Certificats X.509, Composantes PKI et TP OpenSSL',
        whatIsIt: 'L’architecture de confiance d’Internet qui authentifie les serveurs HTTPS et les clients via une chaîne de signature.',
        whyNeeded: 'Sans certificat signé par une CA de confiance, rien ne prouve que la clé publique reçue appartient réellement à FSABM.USMS.MA et non à Oscar.',
        howItWorks:
          'L’entité génère sa paire de clés (genrsa), crée une requête CSR (req -new) vérifiée par la RA/CA, reçoit son certificat signé par la clé privée de la CA (x509 -req -CA ca.crt -CAkey ca.key). En cas de compromission, le certificat est révoqué via CRL ou OCSP.',
        simpleExample:
          'TP OpenSSL du cours : CA « FSA_RootCA » → signe server.csr (« FSABM.USMS.MA ») et client.csr → démarrage serveur TLS mutuel : openssl s_server -accept 4433 -cert server.crt -key server.key -CAfile ca.crt -Verify 1 -verify_return_error -www.',
        mathExplanation: 'La vérification d’un certificat consiste à vérifier la signature asymétrique de la CA sur le condensat SHA-256 des champs X.509 à l’aide de la clé publique contenue dans ca.crt.',
        mathLatex: '\\text{Cert}_A = \\big(\\text{ID}_A,\\; pk_A,\\; \\text{Validité},\\; \\text{Sign}_{sk_{\\text{CA}}}(H(\\text{ID}_A \\| pk_A \\| \\dots))\\big)',
        practicalApplication: 'Navigation HTTPS, VPN d’entreprise, authentification mutuelle mTLS entre microservices.',
        examTakeaway: 'Distinguer CA (émet et signe) vs RA (vérifie l’identité), CRL (liste périodique) vs OCSP (vérification temps réel), et connaître le rôle des options OpenSSL (-CAcreateserial, -Verify 1, -verify_return_error).',
      },
      {
        title: 'Codes d’Authentification de Message (MAC) et CBC-MAC',
        whatIsIt: 'Une empreinte à clé secrète h(M, K) vérifiant simultanément qu’un message provient du bon expéditeur et n’a pas été altéré.',
        whyNeeded: 'Une fonction de hachage seule (sans clé) est publique : Oscar peut modifier M en M’ et recalculer H(M’). Le MAC introduit une clé secrète K inconnue d’Oscar.',
        howItWorks:
          'Expéditeur et destinataire partagent K. L’expéditeur transmet (M, MAC = h(M, K)). Le destinataire recalcule h(M, K) et compare. Pour fabriquer un CBC-MAC avec AES : c_0 = IV, c_i = C_K(c_{i-1} ⊕ m_i), et le dernier bloc c_r sert de MAC.',
        simpleExample: 'Dans le Laboratoire CBC-MAC, changer un seul caractère du message modifie intégralement le bloc final MAC sur 128 bits.',
        mathExplanation: 'Propriété de sécurité : même en connaissant h(M_1, K), …, h(M_n, K), il doit être infaisable de calculer h(M, K) pour un nouveau message M sans connaître K.',
        mathLatex: 'c_i = C_K(c_{i-1} \\oplus m_i), \\qquad \\text{MAC} = c_r',
        practicalApplication: 'Transactions bancaires ISO 9797, authentification de trames réseau (HMAC-SHA256, AES-GMAC, CMAC).',
        examTakeaway: 'Différence fondamentale : un MAC assure intégrité + authentification, MAIS PAS la non-répudiation (les deux parties possèdent la même clé secrète K), contrairement à la signature numérique !',
      },
    ],
    mathFoundations: [
      { label: 'Construction CBC-MAC', latex: 'c_1 = C_K(c_0 \\oplus m_1),\\quad \\dots,\\quad c_r = C_K(c_{r-1} \\oplus m_r)', explanation: 'Le dernier bloc chiffré c_r dépend de tous les blocs du message et de la clé secrète K.' },
    ],
    workedExamples: [
      {
        title: 'Chaîne complète de commandes OpenSSL du cours (mTLS)',
        slideRef: 'Diapositives 256 – 263',
        statement: 'Déployer une CA locale, émettre un certificat serveur et client, puis établir une connexion TLS mutuelle.',
        steps: [
          'CA : openssl genrsa -out ca.key 2048 puis openssl req -x509 -new -nodes -key ca.key -sha256 -days 3650 -out ca.crt -subj "/C=MA/ST=BeniMellal/L=BM/O=FSA_USMS_CA/CN=FSA_RootCA"',
          'Serveur : genrsa server.key 2048 → req -new server.csr (CN=FSABM.USMS.MA) → x509 -req -CA ca.crt -CAkey ca.key -CAcreateserial -out server.crt',
          'Client : genrsa client.key 2048 → req -new client.csr → x509 -req ... -out client.crt',
          'Serveur mTLS : openssl s_server -accept 4433 -cert server.crt -key server.key -CAfile ca.crt -Verify 1 -verify_return_error -www',
          'Client mTLS : openssl s_client -connect localhost:4433 -cert client.crt -key client.key -CAfile ca.crt -verify_return_error -verify_hostname FSABM.USMS.MA',
        ],
        result: 'Authentification bidirectionnelle vérifiée par la CA FSA_RootCA.',
      },
    ],
    labAlgorithmId: 'cbcmac',
    labDemoPrompt: 'Testez le calcul de CBC-MAC (AES-128) et vérifiez la détection immédiate d’altération dans le Laboratoire.',
    commonMistakes: [
      'Affirmer qu’un MAC garantit la non-répudiation (faux : clé symétrique partagée).',
      'Confondre la CSR (requête contenant la clé publique + identité) avec le certificat signé final.',
      'Confondre CRL (liste hors-ligne) et OCSP (requête temps réel).',
    ],
    examNotes: [
      'Savoir citer au moins 6 champs d’un certificat X.509 v3 et expliquer le rôle de chaque composante PKI.',
      'Comparer rigoureusement Hachage vs MAC vs Signature numérique sur les 4 buts de sécurité.',
    ],
    summary: 'La PKI et les certificats X.509 ancrent la confiance dans les clés publiques (CA, RA, CRL, OCSP, OpenSSL mTLS), tandis que les codes MAC (notamment CBC-MAC) fournissent une authentification et une intégrité symétriques rapides.',
    relatedExerciseIds: ['ex-ch10-1', 'ex-ch10-2', 'ex-ch10-3'],
    sourceNote: 'Note de fidélité source : les diapositives 264, 265 et 266 du fichier original sont vierges ; les diapositives 267 (« Types de parades ») et 271 (schéma MAC) contiennent uniquement des images embarquées sans texte.',
  },
];
