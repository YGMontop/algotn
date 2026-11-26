import { ex } from './ex'
import type { Exercise } from '../types'

const HEAD = `from numpy import *\n\nn = int(input())\nT = array([int] * n)\nfor i in range(n):\n    T[i] = int(input())\n`
const MAT = `from numpy import *\n\nn = int(input())\nm = int(input())\nM = array([[int] * m for i in range(n)])\nfor i in range(n):\n    for j in range(m):\n        M[i][j] = int(input())\n`

const d = (e: Exercise): Exercise => ({ ...e, daily: true })

/** Défis quotidiens : 5 faciles, 5 intermédiaires, 5 avancés. Rotation déterministe (voir lib/daily.ts). */
export const DAILY_EASY: Exercise[] = [
  ex({
    id: 'dc-e1', ch: 'daily', title: 'Somme des pairs', lv: 2, c: ['for', 'accumulateur', 'pas'],
    q: `Lis \`n\` ≥ 1 et affiche la somme des nombres **pairs** de 1 à n.`,
    t: [['10', '30'], ['1', '0'], ['7', '12'], ['100', '2550']],
    start: `n = int(input())\n`,
    h: ['Utilise un pas de 2 dans range, ou teste la parité.', 'Initialise un accumulateur à 0.', 'for i in range(2, n + 1, 2): s = s + i'],
    sol: `n = int(input())\ns = 0\nfor i in range(2, n + 1, 2):\n    s = s + i\nprint(s)`,
    ps: `s ← 0\nPour i de 2 à n (pas 2) Faire s ← s + i Fin Pour\nÉcrire(s)`,
    why: `Le pas de 2 évite un test de parité à chaque tour.`, min: 5,
  }),
  ex({
    id: 'dc-e2', ch: 'daily', title: 'Chiffres pairs', lv: 2, c: ['while', '%', '//', 'compteur'],
    q: `Lis un entier \`n\` > 0 et affiche le nombre de ses chiffres **pairs** (0, 2, 4, 6, 8).`,
    t: [['2468', '4'], ['1357', '0'], ['1024', '3'], ['8', '1'], ['100', '2']],
    start: `n = int(input())\n`,
    h: ['Extrais les chiffres un par un.', 'Dernier chiffre : n % 10.', 'Teste sa parité puis fais n = n // 10.'],
    sol: `n = int(input())\nc = 0\nwhile n > 0:\n    if (n % 10) % 2 == 0:\n        c = c + 1\n    n = n // 10\nprint(c)`,
    ps: `c ← 0\nTant Que n > 0 Faire Si (n MOD 10) MOD 2 = 0 Alors c ← c+1 ; n ← n DIV 10 Fin Tant Que`,
    why: `Extraction des chiffres par MOD 10 / DIV 10, puis test de parité sur chaque chiffre.`, min: 8,
  }),
  ex({
    id: 'dc-e3', ch: 'daily', title: 'Multiples de 3 ou 5', lv: 2, c: ['for', 'if', 'or', 'accumulateur'],
    q: `Lis \`n\` ≥ 1 et affiche la somme des entiers **strictement inférieurs à n** qui sont multiples de 3 **ou** de 5.`,
    t: [['10', '23'], ['20', '78'], ['1', '0'], ['16', '60'], ['1000', '233168']],
    start: `n = int(input())\n`,
    h: ['Parcours de 1 à n-1.', 'Condition : i % 3 == 0 or i % 5 == 0.', 'Un nombre multiple de 15 ne doit être compté qu\'une fois : le or s\'en charge.'],
    sol: `n = int(input())\ns = 0\nfor i in range(1, n):\n    if i % 3 == 0 or i % 5 == 0:\n        s = s + i\nprint(s)`,
    ps: `Pour i de 1 à n-1 Faire Si (i MOD 3 = 0) OU (i MOD 5 = 0) Alors s ← s + i`,
    why: `Avec or, un multiple de 15 satisfait la condition une seule fois : pas de double comptage.`, min: 8,
  }),
  ex({
    id: 'dc-e4', ch: 'daily', title: 'Minimum de trois', lv: 2, c: ['if', 'comparaison', 'min'],
    q: `Lis trois entiers et affiche le plus petit, **sans utiliser min**.`,
    t: [['3\n1\n2', '1'], ['5\n5\n5', '5'], ['-1\n-5\n0', '-5'], ['9\n8\n7', '7']],
    start: `a = int(input())\nb = int(input())\nc = int(input())\n`,
    h: ['Suppose que a est le minimum.', 'Compare avec b puis avec c.', 'm = a ; if b < m: m = b ; if c < m: m = c'],
    sol: `a = int(input())\nb = int(input())\nc = int(input())\nm = a\nif b < m:\n    m = b\nif c < m:\n    m = c\nprint(m)`,
    ps: `m ← a ; Si b < m Alors m ← b ; Si c < m Alors m ← c ; Écrire(m)`,
    why: `Schéma du minimum courant : une variable mise à jour au fil des comparaisons.`, min: 5,
  }),
  ex({
    id: 'dc-e5', ch: 'daily', title: 'Compter les « a »', lv: 2, c: ['chaînes', 'for', 'compteur'],
    q: `Lis une chaîne et affiche combien de fois la lettre **minuscule** \`a\` apparaît.`,
    t: [['banana', '3'], ['xyz', '0'], ['aaa', '3'], ['Abracadabra', '4']],
    start: `ch = input()\n`,
    h: ['Parcours la chaîne avec un indice.', 'ch[i] == "a"', 'Incrémente un compteur.'],
    sol: `ch = input()\nc = 0\nfor i in range(len(ch)):\n    if ch[i] == "a":\n        c = c + 1\nprint(c)`,
    ps: `Pour i de 0 à Long(ch)-1 Faire Si ch[i] = "a" Alors c ← c + 1`,
    why: `« A » majuscule est un autre caractère que « a » : la comparaison est sensible à la casse.`, min: 5,
  }),
].map(d)

export const DAILY_MEDIUM: Exercise[] = [
  ex({
    id: 'dc-m1', ch: 'daily', title: 'Somme alternée', lv: 3, c: ['array', 'for', 'if', '%'],
    q: `Calcule \`T[0] - T[1] + T[2] - T[3] + …\` (signes alternés, le premier terme est positif).`,
    t: [['3\n5\n3\n2', '4'], ['1\n1', '1'], ['2\n10\n10', '0'], ['4\n1\n2\n3\n4', '-2']],
    start: HEAD + `\n`,
    h: ['Le signe dépend de la parité de l\'indice.', 'i pair : on ajoute, i impair : on retranche.', 'if i % 2 == 0: s = s + T[i] else: s = s - T[i]'],
    sol: HEAD + `s = 0\nfor i in range(n):\n    if i % 2 == 0:\n        s = s + T[i]\n    else:\n        s = s - T[i]\nprint(s)`,
    ps: `Pour i de 0 à n-1 Faire Si i MOD 2 = 0 Alors s ← s + T[i] Sinon s ← s - T[i]`,
    why: `L'indice sert à décider du signe : cas classique d'alternance.`, min: 8,
  }),
  ex({
    id: 'dc-m2', ch: 'daily', title: 'Liste des diviseurs', lv: 3, c: ['for', 'if', '%'],
    q: `Lis \`n\` ≥ 1 et affiche tous ses diviseurs positifs dans l'ordre croissant, séparés par un espace, sur une seule ligne.`,
    t: [['12', '1 2 3 4 6 12'], ['7', '1 7'], ['1', '1'], ['36', '1 2 3 4 6 9 12 18 36']],
    start: `n = int(input())\n`,
    h: ['Teste chaque d de 1 à n.', 'Un diviseur vérifie n % d == 0.', 'print(d, end=" ")'],
    sol: `n = int(input())\nfor d in range(1, n + 1):\n    if n % d == 0:\n        print(d, end=" ")\nprint()`,
    ps: `Pour d de 1 à n Faire Si n MOD d = 0 Alors Écrire(d, " ") Fin Si Fin Pour`,
    why: `Tous les entiers de 1 à n sont des diviseurs potentiels : on teste le reste.`, min: 8,
  }),
  ex({
    id: 'dc-m3', ch: 'daily', title: 'Anagrammes', lv: 3, c: ['array', 'ord()', 'chaînes', 'compteur'],
    q: `Lis deux mots en minuscules (lettres a–z) et affiche \`oui\` s'ils sont **anagrammes** (mêmes lettres, mêmes quantités), sinon \`non\`. Idée : un tableau de 26 compteurs.`,
    t: [['chien\nniche', 'oui'], ['abc\nabd', 'non'], ['aab\nabb', 'non'], ['a\na', 'oui'], ['listen\nsilent', 'oui'], ['ab\nabc', 'non']],
    start: `from numpy import *\n\nm1 = input()\nm2 = input()\n`,
    h: ['Crée un tableau de 26 entiers initialisés à 0.', 'Incrémente la case de chaque lettre du premier mot, décrémente celle du second.', 'Les mots sont anagrammes si toutes les cases valent 0.'],
    sol: `from numpy import *\n\nm1 = input()\nm2 = input()\nC = array([int] * 26)\nfor i in range(26):\n    C[i] = 0\nfor i in range(len(m1)):\n    C[ord(m1[i]) - 97] = C[ord(m1[i]) - 97] + 1\nfor i in range(len(m2)):\n    C[ord(m2[i]) - 97] = C[ord(m2[i]) - 97] - 1\nok = True\nfor i in range(26):\n    if C[i] != 0:\n        ok = False\nif ok:\n    print("oui")\nelse:\n    print("non")`,
    ps: `C : Tableau de 26 Entiers (init 0)\nC[Ord(m1[i]) - 97] ← C[…] + 1 ; C[Ord(m2[i]) - 97] ← C[…] - 1`,
    why: `Le code d'une lettre (ord - 97) sert d'indice : un tableau de compteurs remplace un tri.`, min: 15,
  }),
  ex({
    id: 'dc-m4', ch: 'daily', title: 'Ligne du triangle de Pascal', lv: 3, c: ['array', 'for imbriqués', 'suite'],
    q: `Lis \`n\` ≥ 0 et affiche la **ligne n** (numérotée à partir de 0) du triangle de Pascal : \`1\`, puis \`1 1\`, puis \`1 2 1\`, …, valeurs séparées par un espace.`,
    t: [['0', '1'], ['1', '1 1'], ['4', '1 4 6 4 1'], ['5', '1 5 10 10 5 1'], ['6', '1 6 15 20 15 6 1']],
    start: `from numpy import *\n\nn = int(input())\n`,
    h: ['Chaque ligne se déduit de la précédente.', 'P[j] = P[j] + P[j-1] en parcourant j de droite à gauche.', 'Tableau de n+1 cases initialisé à 0 avec P[0] = 1.'],
    sol: `from numpy import *\n\nn = int(input())\nP = array([int] * (n + 1))\nfor i in range(n + 1):\n    P[i] = 0\nP[0] = 1\nfor i in range(1, n + 1):\n    for j in range(i, 0, -1):\n        P[j] = P[j] + P[j - 1]\nfor j in range(n + 1):\n    print(P[j], end=" ")\nprint()`,
    ps: `P[0] ← 1\nPour i de 1 à n Faire Pour j de i à 1 (pas -1) Faire P[j] ← P[j] + P[j-1]`,
    why: `En parcourant de droite à gauche, P[j-1] n'a pas encore été modifié quand on l'utilise.`, min: 15,
  }),
  ex({
    id: 'dc-m5', ch: 'daily', title: 'Compression RLE', lv: 3, c: ['chaînes', 'for', 'compteur'],
    q: `Lis une chaîne non vide et compresse-la : chaque suite de lettres identiques consécutives devient la lettre suivie de sa longueur. Exemple : \`aaabbc\` → \`a3b2c1\`.`,
    t: [['aaabbc', 'a3b2c1'], ['abc', 'a1b1c1'], ['zzzzz', 'z5'], ['aabbaa', 'a2b2a2'], ['x', 'x1']],
    start: `ch = input()\n`,
    h: ['Parcours la chaîne en comptant la série courante.', 'Quand ch[i] diffère de ch[i-1], termine la série précédente.', 'N\'oublie pas d\'ajouter la dernière série après la boucle.'],
    sol: `ch = input()\nres = ""\nc = 1\nfor i in range(1, len(ch)):\n    if ch[i] == ch[i - 1]:\n        c = c + 1\n    else:\n        res = res + ch[i - 1] + str(c)\n        c = 1\nres = res + ch[len(ch) - 1] + str(c)\nprint(res)`,
    ps: `c ← 1 ; res ← ""\nPour i de 1 à Long(ch)-1 Faire\n  Si ch[i] = ch[i-1] Alors c ← c+1\n  Sinon res ← res + ch[i-1] + Convch(c) ; c ← 1\nFin Pour\nres ← res + ch[Long(ch)-1] + Convch(c)`,
    why: `La dernière série n'est jamais « terminée » par un changement de lettre : il faut l'ajouter après la boucle.`, min: 15,
  }),
].map(d)

export const DAILY_HARD: Exercise[] = [
  ex({
    id: 'dc-h1', ch: 'daily', title: 'Sous-tableau de somme maximale', lv: 4, c: ['array', 'for imbriqués', 'optimisation'],
    q: `Trouve la **plus grande somme** d'éléments **consécutifs** (au moins un élément) du tableau T. Exemple : \`-2 1 -3 4 -1 2 1 -5 4\` → 6 (4 − 1 + 2 + 1).`,
    t: [['9\n-2\n1\n-3\n4\n-1\n2\n1\n-5\n4', '6'], ['3\n-3\n-1\n-2', '-1'], ['1\n5', '5'], ['3\n1\n2\n3', '6'], ['5\n2\n-1\n2\n-1\n2', '4']],
    start: HEAD + `\n`,
    h: ['Teste tous les débuts i et toutes les fins j ≥ i.', 'Calcule la somme de T[i..j] progressivement : s = s + T[j].', 'Garde la meilleure ; initialise-la avec T[0].'],
    sol: HEAD + `best = T[0]\nfor i in range(n):\n    s = 0\n    for j in range(i, n):\n        s = s + T[j]\n        if s > best:\n            best = s\nprint(best)`,
    ps: `best ← T[0]\nPour i de 0 à n-1 Faire\n  s ← 0\n  Pour j de i à n-1 Faire s ← s + T[j] ; Si s > best Alors best ← s\nFin Pour`,
    why: `En réutilisant la somme précédente (s = s + T[j]) on évite une troisième boucle. Initialiser best à 0 serait faux si tout est négatif.`, min: 20,
  }),
  ex({
    id: 'dc-h2', ch: 'daily', title: 'Couples de somme donnée', lv: 4, c: ['array', 'for imbriqués', 'compteur'],
    q: `On lit le tableau T puis un entier \`k\`. Compte les couples d'indices \`i < j\` tels que \`T[i] + T[j] = k\`.`,
    in: 'n, les n éléments, puis k.',
    t: [['5\n1\n2\n3\n4\n5\n6', '2'], ['3\n2\n2\n2\n4', '3'], ['2\n1\n1\n3', '0'], ['1\n3\n6', '0'], ['4\n0\n0\n0\n0\n0', '6']],
    start: HEAD + `k = int(input())\n`,
    h: ['Deux boucles imbriquées avec j > i.', 'Chaque paire est comptée une seule fois.', 'if T[i] + T[j] == k: c = c + 1'],
    sol: HEAD + `k = int(input())\nc = 0\nfor i in range(n - 1):\n    for j in range(i + 1, n):\n        if T[i] + T[j] == k:\n            c = c + 1\nprint(c)`,
    ps: `Pour i de 0 à n-2 Faire Pour j de i+1 à n-1 Faire Si T[i]+T[j] = k Alors c ← c+1`,
    why: `j commence à i+1 : pas de couple (i, i) et pas de doublon (i, j) / (j, i).`, min: 15,
  }),
  ex({
    id: 'dc-h3', ch: 'daily', title: 'Parcours en spirale', lv: 5, c: ['matrice', 'while', 'for imbriqués'],
    q: `Lis une matrice n×m (n, m, puis les valeurs ligne par ligne). Affiche ses éléments dans l'ordre d'une **spirale** (vers la droite sur la première ligne, vers le bas sur la dernière colonne, vers la gauche, vers le haut…), séparés par un espace sur une seule ligne.`,
    t: [['3\n3\n1\n2\n3\n4\n5\n6\n7\n8\n9', '1 2 3 6 9 8 7 4 5'], ['2\n3\n1\n2\n3\n4\n5\n6', '1 2 3 6 5 4'], ['1\n4\n1\n2\n3\n4', '1 2 3 4'], ['3\n1\n1\n2\n3', '1 2 3'], ['4\n4\n1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12\n13\n14\n15\n16', '1 2 3 4 8 12 16 15 14 13 9 5 6 7 11 10']],
    start: MAT + `\n`,
    h: ['Garde quatre bornes : haut, bas, gauche, droite.', 'Parcours la ligne du haut, la colonne de droite, la ligne du bas, la colonne de gauche, puis resserre les bornes.', 'Attention aux matrices à une seule ligne ou colonne : revérifie haut <= bas et gauche <= droite avant la ligne du bas et la colonne de gauche.'],
    sol: MAT + `haut = 0\nbas = n - 1\ngauche = 0\ndroite = m - 1\nwhile haut <= bas and gauche <= droite:\n    for j in range(gauche, droite + 1):\n        print(M[haut][j], end=" ")\n    haut = haut + 1\n    for i in range(haut, bas + 1):\n        print(M[i][droite], end=" ")\n    droite = droite - 1\n    if haut <= bas:\n        for j in range(droite, gauche - 1, -1):\n            print(M[bas][j], end=" ")\n        bas = bas - 1\n    if gauche <= droite:\n        for i in range(bas, haut - 1, -1):\n            print(M[i][gauche], end=" ")\n        gauche = gauche + 1\nprint()`,
    ps: `haut ← 0 ; bas ← n-1 ; gauche ← 0 ; droite ← m-1\nTant Que (haut ≤ bas) ET (gauche ≤ droite) Faire\n  (ligne du haut) ; haut ← haut+1\n  (colonne de droite) ; droite ← droite-1\n  Si haut ≤ bas : (ligne du bas) ; bas ← bas-1\n  Si gauche ≤ droite : (colonne de gauche) ; gauche ← gauche+1\nFin Tant Que`,
    why: `Chaque tour de la boucle pèle une « couche » de la matrice. Les deux tests intermédiaires évitent de repasser sur une ligne ou une colonne déjà affichée.`, min: 30,
  }),
  ex({
    id: 'dc-h4', ch: 'daily', title: 'Écriture binaire', lv: 4, c: ['while', '//', '%', 'chaînes'],
    q: `Lis un entier \`n\` ≥ 0 et affiche son écriture en **binaire** (sans utiliser \`bin\`) par divisions successives par 2.`,
    t: [['10', '1010'], ['1', '1'], ['255', '11111111'], ['0', '0'], ['37', '100101']],
    start: `n = int(input())\n`,
    h: ['Les restes des divisions par 2, lus à l\'envers, donnent le binaire.', 'Construis la chaîne en ajoutant chaque reste DEVANT.', 'Traite à part n = 0.'],
    sol: `n = int(input())\nif n == 0:\n    print("0")\nelse:\n    res = ""\n    while n > 0:\n        res = str(n % 2) + res\n        n = n // 2\n    print(res)`,
    ps: `res ← ""\nTant Que n > 0 Faire res ← Convch(n MOD 2) + res ; n ← n DIV 2 Fin Tant Que`,
    why: `Le premier reste obtenu est le bit de poids faible : on l'ajoute donc à droite de ce qu'on a déjà, c'est-à-dire en plaçant le nouveau reste devant.`, min: 20,
  }),
  ex({
    id: 'dc-h5', ch: 'daily', title: 'Rotation d\'une matrice', lv: 5, c: ['matrice', 'for imbriqués', 'indices'],
    q: `Lis une matrice n×m (n, m, valeurs). Affiche la matrice obtenue par une rotation de **90° dans le sens des aiguilles d'une montre** (m lignes, n colonnes). Aide : l'élément M[i][j] va en R[j][n-1-i].`,
    t: [['2\n3\n1\n2\n3\n4\n5\n6', '4 1\n5 2\n6 3'], ['3\n3\n1\n2\n3\n4\n5\n6\n7\n8\n9', '7 4 1\n8 5 2\n9 6 3'], ['1\n2\n1\n2', '1\n2'], ['2\n1\n5\n6', '6 5']],
    start: MAT + `R = array([[int] * n for j in range(m)])\n`,
    h: ['La matrice résultat a m lignes et n colonnes.', 'Remplis R en utilisant la formule donnée.', 'Affiche R avec ses propres dimensions.'],
    sol: MAT + `R = array([[int] * n for j in range(m)])\nfor i in range(n):\n    for j in range(m):\n        R[j][n - 1 - i] = M[i][j]\nfor j in range(m):\n    for i in range(n):\n        print(R[j][i], end=" ")\n    print()`,
    ps: `Pour i … Pour j … R[j][n-1-i] ← M[i][j]`,
    why: `La première ligne de M devient la dernière colonne de R : d'où n-1-i. Retrouver ce genre de formule en dessinant un petit exemple est la clé.`, min: 25,
  }),
].map(d)

export const DAILY_POOL: Record<'easy' | 'medium' | 'hard', Exercise[]> = {
  easy: DAILY_EASY,
  medium: DAILY_MEDIUM,
  hard: DAILY_HARD,
}
export const DAILY_ALL: Exercise[] = [...DAILY_EASY, ...DAILY_MEDIUM, ...DAILY_HARD]
