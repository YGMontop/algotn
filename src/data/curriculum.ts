import type { Chapter } from '../types'

export interface Part {
  id: string
  title: string
  chapters: string[]
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'variables', num: 1, title: 'Variables et constantes',
    summary: 'Nommer, affecter, échanger des valeurs.',
    lesson: `Une **variable** est un nom associé à une valeur qui peut changer. L'**affectation** (\`x ← 5\` en algorithme, \`x = 5\` en Python) range une valeur dans la variable.
Une **constante** a une valeur fixée une fois pour toutes (convention : MAJUSCULES, \`PI = 3.14\`). Python ne l'impose pas, c'est une règle de lisibilité.
Pour **échanger** deux variables il faut une variable temporaire : \`t = a; a = b; b = t\`.`,
    pseudo: [['x ← 5', 'x = 5'], ['a ↔ b (échange)', 'a, b = b, a  ou avec une variable temporaire'], ['Constante PI = 3.14', 'PI = 3.14']],
  },
  {
    id: 'types', num: 2, title: 'Types de données',
    summary: 'Entier, réel, chaîne, booléen, conversions.',
    lesson: `Types de base : **Entier** (\`int\`), **Réel** (\`float\`), **Chaîne** (\`str\`), **Booléen** (\`bool\`: True/False).
\`type(x)\` donne le type. Conversions : \`int("12")\`, \`float("2.5")\`, \`str(12)\`. Attention : \`"3" + "4"\` vaut \`"34"\` (concaténation) alors que \`3 + 4\` vaut \`7\`.
\`7 / 2\` donne un réel (3.5) ; \`7 // 2\` donne le quotient entier (3).`,
    pseudo: [['Entier / Réel / Chaîne / Booléen', 'int / float / str / bool'], ['Convch(x)', 'str(x)'], ['Valeur(ch)', 'int(ch) ou float(ch)']],
  },
  {
    id: 'es', num: 3, title: 'Entrées et sorties',
    summary: 'Lire des données, afficher des résultats.',
    lesson: `**Lire(x)** devient \`x = input()\` qui renvoie toujours une *chaîne* : convertir avec \`int(input())\`.
**Écrire(a, b)** devient \`print(a, b)\` (séparés par un espace). \`print(a, b, sep="")\` colle les valeurs ; \`print(x, end="")\` ne passe pas à la ligne.
Dans cette plateforme, écris les valeurs à lire dans le panneau **Entrée** (une par ligne). Le texte de la question dans \`input("n = ")\` est facultatif.`,
    pseudo: [['Écrire("Bonjour")', 'print("Bonjour")'], ['Lire(n)', 'n = int(input())'], ['Écrire("a=", a)', 'print("a=", a)']],
  },
  {
    id: 'operateurs', num: 4, title: 'Opérateurs',
    summary: 'Arithmétiques, comparaison, logiques.',
    lesson: `Arithmétiques : \`+ - * /\`, **DIV** → \`//\`, **MOD** → \`%\`, puissance → \`**\`.
Comparaison : \`== != < <= > >=\` (attention : \`=\` affecte, \`==\` compare).
Logiques : **ET** → \`and\`, **OU** → \`or\`, **NON** → \`not\`. Priorités : \`not\` puis \`and\` puis \`or\`.
\`n % 2 == 0\` teste la parité ; \`n % 10\` donne le dernier chiffre, \`n // 10\` retire le dernier chiffre.`,
    pseudo: [['a DIV b', 'a // b'], ['a MOD b', 'a % b'], ['ET / OU / NON', 'and / or / not'], ['a ≠ b', 'a != b'], ['a = b (test)', 'a == b']],
  },
  {
    id: 'conditions', num: 5, title: 'Structures conditionnelles',
    summary: 'Si, Sinon, Sinon Si, Selon.',
    lesson: `La structure **Si … Alors … Sinon … Fin Si** exécute un bloc selon une condition.
En Python : \`if cond:\` / \`elif cond2:\` / \`else:\` — l'**indentation** délimite le bloc (4 espaces).
Une condition est une expression booléenne ; combine-les avec \`and\`/\`or\`. Pense à ordonner les cas : le premier cas vrai est exécuté, les autres sont ignorés.
**Attention** : avec \`from numpy import *\`, \`max(a, b)\` et \`min(a, b)\` ne fonctionnent plus pour deux nombres (ce sont les versions NumPy). Utilise un \`if\`, c'est justement l'objet de ce chapitre !`,
    pseudo: [['Si c Alors … Fin Si', 'if c:'], ['Sinon', 'else:'], ['Sinon Si c2 Alors', 'elif c2:'], ['Selon x : v1 : … Sinon …', 'if x == v1: … else: …']],
  },
  {
    id: 'pour', num: 6, title: 'Boucle Pour',
    summary: 'Répéter un nombre connu de fois.',
    lesson: `**Pour i de a à b Faire** → \`for i in range(a, b + 1):\` (la borne de fin de \`range\` est **exclue**).
\`range(n)\` = 0 .. n-1 ; \`range(a, b)\` = a .. b-1 ; \`range(a, b, p)\` avance de p ; \`range(b, a, -1)\` décompte.
Utilise Pour quand le nombre de répétitions est connu à l'avance.`,
    pseudo: [['Pour i de 1 à n Faire … Fin Pour', 'for i in range(1, n + 1):'], ['Pour i de n à 1 (pas -1)', 'for i in range(n, 0, -1):'], ['Pour i de 0 à n-1', 'for i in range(n):']],
  },
  {
    id: 'tantque', num: 7, title: 'Boucles Tant Que et Répéter',
    summary: 'Répéter jusqu\'à ce qu\'une condition change.',
    lesson: `**Tant Que cond Faire** → \`while cond:\` : la condition est testée **avant** chaque tour ; le corps peut ne jamais s'exécuter. Il faut que le corps modifie quelque chose pour que la condition devienne fausse, sinon : boucle infinie.
**Répéter … Jusqu'à cond** (test à la fin, au moins un tour) n'existe pas en Python : on écrit \`while True:\` … \`if cond: break\`, ou on lit une première fois avant la boucle.
Contrôle de saisie : relire tant que la valeur est invalide.`,
    pseudo: [['Tant Que c Faire … Fin Tant Que', 'while c:'], ['Répéter … Jusqu\'à c', 'while True: … if c: break'], ['Lire(n) puis contrôle', 'n = int(input()) puis while n <= 0: n = int(input())']],
  },
  {
    id: 'compteurs', num: 8, title: 'Compteurs et accumulateurs',
    summary: 'Compter, sommer, multiplier dans une boucle.',
    lesson: `Un **compteur** compte les occurrences : initialisé à 0 puis \`c = c + 1\` quand la condition est vraie.
Un **accumulateur** cumule : somme (init 0, \`s = s + x\`), produit (init **1**, \`p = p * x\`).
Pour un **maximum / minimum** : initialiser avec la première valeur (ou une valeur sûre), puis comparer à chaque tour.
Toujours initialiser **avant** la boucle.`,
    pseudo: [['s ← 0 ; s ← s + x', 's = 0 ; s = s + x   (ou s += x)'], ['p ← 1 ; p ← p * x', 'p = 1 ; p = p * x']],
  },
  {
    id: 'imbriquees', num: 9, title: 'Boucles imbriquées',
    summary: 'Une boucle à l\'intérieur d\'une autre.',
    lesson: `Une boucle **imbriquée** s'exécute en entier à chaque tour de la boucle extérieure : si l'extérieure fait \`n\` tours et l'intérieure \`m\`, le corps s'exécute \`n × m\` fois.
Applications : motifs en étoiles, tables de multiplication, couples (i, j), parcours de matrice.
Pense à la variable de la boucle intérieure : souvent sa borne dépend de la variable extérieure (triangles).`,
    pseudo: [['Pour i … Pour j … Fin Pour Fin Pour', 'for i in …:\n    for j in …:']],
  },
  {
    id: 'tableaux1d', num: 10, title: 'Tableaux à une dimension',
    summary: 'Déclarer, remplir, accéder avec NumPy.',
    lesson: `Dans nos cours, un tableau se déclare avec NumPy :
\`from numpy import *\` puis \`T = array([int] * 20)\` (20 entiers) ou \`T = array([str] * 20)\`.
Les indices vont de **0** à \`len(T) - 1\`. \`len(T)\` et \`T.size\` donnent le nombre d'éléments. \`T[i] = v\` modifie, \`T[i]\` lit.
Un tableau déclaré n'est **pas initialisé** : remplis-le avant de l'utiliser. Lecture classique : \`for i in range(n): T[i] = int(input())\`.`,
    pseudo: [['T : Tableau de 20 Entiers', 'T = array([int] * 20)'], ['T[i] ← v', 'T[i] = v'], ['Taille du tableau', 'len(T)  ou  T.size']],
  },
  {
    id: 'parcours', num: 11, title: 'Parcours et manipulation de tableaux',
    summary: 'Sommes, extrema, copies, inversions.',
    lesson: `Parcourir = visiter chaque case : \`for i in range(n): … T[i] …\`.
Calculs classiques : somme, moyenne, minimum/maximum (et leur **position**), compter selon un critère, copier, inverser, décaler.
Fonctions NumPy disponibles : \`sum(T)\`, \`min(T)\`, \`max(T)\`. Elles sont pratiques, mais l'examen demande souvent de **les recoder** avec une boucle : fais les deux !`,
    pseudo: [['Pour i de 0 à n-1 Faire … T[i] …', 'for i in range(n): … T[i] …'], ['Somme de T', 'sum(T)  ou boucle avec accumulateur']],
  },
  {
    id: 'recherche-tab', num: 12, title: 'Recherche dans un tableau',
    summary: 'Présence, position, premier/dernier, doublons.',
    lesson: `Chercher une valeur : parcourir le tableau jusqu'à la trouver. Deux styles :
• avec un **booléen** (\`trouve = False\`) mis à True quand on trouve,
• avec une boucle **Tant Que** (\`while i < n and T[i] != x\`) qui s'arrête dès que possible.
Attention à l'ordre dans \`and\` : teste \`i < n\` **avant** \`T[i]\` pour éviter un IndexError.`,
    pseudo: [['trouve ← faux ; Pour …', 'trouve = False ; for i in range(n): …'], ['Tant Que (i < n) ET (T[i] ≠ x)', 'while i < n and T[i] != x:']],
  },
  {
    id: 'tri-tab', num: 13, title: 'Tri de tableaux (introduction)',
    summary: 'Vérifier, insérer, fusionner des tableaux triés.',
    lesson: `Un tableau est **trié** (croissant) si \`T[i] <= T[i+1]\` pour tout i. Avant d'apprendre les algorithmes de tri complets (chapitre 24), on s'exerce à : vérifier qu'un tableau est trié, trouver le plus petit élément, insérer dans un tableau trié, échanger deux cases.
L'échange de deux cases utilise une variable temporaire : \`t = T[i]; T[i] = T[j]; T[j] = t\`.`,
    pseudo: [['Échanger T[i] et T[j]', 'T[i], T[j] = T[j], T[i]']],
  },
  {
    id: 'matrices', num: 14, title: 'Tableaux à deux dimensions (matrices)',
    summary: 'Lignes, colonnes, diagonales.',
    lesson: `Une matrice de n lignes et m colonnes : \`M = array([[int] * m for i in range(n)])\`. L'élément ligne i, colonne j se note \`M[i][j]\`. \`M.shape\` donne (n, m).
Parcours : deux boucles imbriquées — l'extérieure sur les lignes, l'intérieure sur les colonnes.
Diagonale principale : \`M[i][i]\` ; diagonale secondaire : \`M[i][n-1-i]\` (matrice carrée).`,
    pseudo: [['M : Tableau de n x m Entiers', 'M = array([[int] * m for i in range(n)])'], ['M[i, j]', 'M[i][j]']],
  },
  {
    id: 'fonctions', num: 15, title: 'Fonctions',
    summary: 'Définir, appeler, retourner une valeur.',
    lesson: `Une **fonction** calcule et **retourne** une valeur : \`def carre(x): return x * x\`. Elle est appelée dans une expression : \`y = carre(5)\`.
En algorithme : \`Fonction carre(x : Entier) : Entier\` … \`Retourner …\`.
Dans les exercices de ce chapitre, **écris seulement la définition** de la fonction : la plateforme appelle ta fonction avec des tests. N'ajoute pas de \`print\` ou de \`input\` en dehors de la fonction.`,
    pseudo: [['Fonction f(x) : Entier', 'def f(x):'], ['Retourner v', 'return v'], ['y ← f(5)', 'y = f(5)']],
  },
  {
    id: 'procedures', num: 16, title: 'Procédures',
    summary: 'Sous-programmes qui agissent sans retourner.',
    lesson: `Une **procédure** exécute des actions (affichage, modification d'un tableau) et ne retourne rien. En Python c'est une fonction sans \`return\` : \`def afficher(T, n): …\`.
Elle est appelée comme une instruction : \`afficher(T, n)\`.
Un tableau passé à une procédure est **modifié en place** : les changements sont visibles après l'appel.`,
    pseudo: [['Procédure afficher(T, n)', 'def afficher(T, n):'], ['afficher(T, n)', 'afficher(T, n)']],
  },
  {
    id: 'parametres', num: 17, title: 'Paramètres et valeurs de retour',
    summary: 'Passage par valeur, par référence, retours multiples.',
    lesson: `Les **paramètres** sont les variables de la définition ; les **arguments** sont les valeurs de l'appel.
Passage **par valeur** (entiers, réels, chaînes) : la fonction travaille sur une copie. Les **tableaux** sont modifiés en place (passage par référence).
Une fonction peut retourner plusieurs valeurs : \`return a, b\` et \`x, y = f()\`. Une fonction doit retourner sur **tous** ses chemins.`,
    pseudo: [['Paramètre donné (D) / résultat (R)', 'arguments et return, ou tableau modifié en place']],
  },
  {
    id: 'portee', num: 18, title: 'Variables locales et globales',
    summary: 'Portée des variables.',
    lesson: `Une variable créée dans une fonction est **locale** : elle disparaît à la fin de l'appel. Une variable créée hors fonction est **globale** : visible partout en lecture.
Pour **modifier** une globale depuis une fonction il faut la déclarer : \`global compteur\`. Bon réflexe : privilégier les paramètres et le \`return\` plutôt que les globales.`,
    pseudo: [['Objet local / global (TDO)', 'variable dans la fonction / hors fonction (+ global)']],
  },
  {
    id: 'chaines', num: 19, title: 'Chaînes de caractères',
    summary: 'Indices, découpage, ord/chr, parcours.',
    lesson: `Une chaîne est une suite de caractères indexée à partir de 0 : \`ch[0]\`, \`len(ch)\`. Elle n'est **pas modifiable** : on construit une nouvelle chaîne.
Découpage : \`ch[a:b]\` (de a à b-1), \`ch[:3]\`, \`ch[2:]\`, \`ch[::-1]\` (inversée). Concaténation : \`+\`.
\`ord("A")\` = 65 (code ASCII), \`chr(65)\` = "A". Les lettres minuscules sont à 97..122, les majuscules à 65..90.
Fonctions utiles : \`ch.upper()\`, \`ch.lower()\`, \`ch.find(x)\`, \`ch.count(x)\`, \`ch.isdigit()\`.`,
    pseudo: [['Long(ch)', 'len(ch)'], ['Sous_Chaîne(ch, a, b)', 'ch[a:b]'], ['Ord(c) / Chr(n)', 'ord(c) / chr(n)'], ['Pos(ch1, ch2)', 'ch2.find(ch1)'], ['ch[i]', 'ch[i]']],
  },
  {
    id: 'enregistrements', num: 20, title: 'Enregistrements',
    summary: 'Regrouper des champs de types différents.',
    lesson: `Un **enregistrement** regroupe plusieurs **champs** de types différents (ex. : nom, âge, moyenne d'un élève).
En Python, nous le représentons par une classe vide dont on remplit les attributs :
\`\`\`
class Eleve:
    pass
e = Eleve()
e.nom = "Sami"
e.age = 16
\`\`\`
Accès à un champ : \`e.nom\`. *Convention de la plateforme : classe sans méthode. Vérifie auprès de ton enseignant la notation exacte attendue en classe.*`,
    pseudo: [['Type Eleve = Enregistrement nom : Chaîne ; age : Entier Fin', 'class Eleve: pass'], ['e.nom ← "Sami"', 'e.nom = "Sami"']],
  },
  {
    id: 'tab-enreg', num: 21, title: 'Tableaux d\'enregistrements',
    summary: 'Gérer une liste d\'objets structurés.',
    lesson: `On peut déclarer un tableau d'enregistrements : \`T = array([Eleve] * n)\`, puis **créer chaque élément** : \`T[i] = Eleve()\` avant d'écrire \`T[i].nom = …\`.
Les parcours, recherches et tris du cours s'appliquent en testant un **champ** : \`T[i].moyenne\`.`,
    pseudo: [['T : Tableau de n Eleve', 'T = array([Eleve] * n)'], ['T[i].nom', 'T[i].nom']],
  },
  {
    id: 'maths', num: 22, title: 'Algorithmes mathématiques',
    summary: 'PGCD, PPCM, nombres premiers, factorielle…',
    lesson: `Algorithmes classiques : **factorielle** (produit), **puissance** par multiplications successives, **PGCD** (Euclide : \`pgcd(a, b) = pgcd(b, a mod b)\`), **PPCM** = a×b / PGCD, **nombre premier** (tester les diviseurs jusqu'à √n), **chiffres d'un nombre** (MOD 10 / DIV 10), **nombres parfaits**, **Fibonacci**.
Le but est de comprendre le raisonnement et de l'écrire avec des boucles, pas d'utiliser des modules tout faits.`,
    pseudo: [['Tant Que b ≠ 0 : r ← a MOD b ; a ← b ; b ← r', 'while b != 0: r = a % b; a = b; b = r']],
  },
  {
    id: 'recherches', num: 23, title: 'Recherches séquentielle et dichotomique',
    summary: 'Chercher efficacement dans un tableau trié.',
    lesson: `**Séquentielle** : on compare avec chaque élément (jusqu'à n comparaisons).
**Dichotomique** (tableau **trié** obligatoire) : on regarde l'élément du milieu \`m = (d + f) // 2\` ; si \`T[m] == x\` trouvé, si \`x < T[m]\` on cherche à gauche (\`f = m - 1\`), sinon à droite (\`d = m + 1\`). On répète tant que \`d <= f\`. Environ log₂(n) comparaisons.`,
    pseudo: [['d ← 0 ; f ← n-1 ; Tant Que d ≤ f …', 'd = 0 ; f = n - 1 ; while d <= f: …']],
  },
  {
    id: 'tris', num: 24, title: 'Tris : à bulles et par sélection',
    summary: 'Les deux tris au programme.',
    lesson: `**Tri par sélection** : pour chaque position i, trouver le minimum de T[i..n-1] et l'échanger avec T[i].
**Tri à bulles** : comparer les voisins T[j] et T[j+1] et les échanger s'ils sont dans le mauvais ordre ; répéter jusqu'à ce qu'un passage complet n'échange plus rien (ou n-1 passages).
Les deux ont une complexité de l'ordre de n² comparaisons.`,
    pseudo: [['Pour i … Pour j … Si T[j] > T[j+1] Alors échanger', 'for i in …: for j in …: if T[j] > T[j+1]: …']],
  },
  {
    id: 'optimisation', num: 25, title: 'Algorithmes d\'optimisation',
    summary: 'Meilleure solution : extrema, sous-suites, rendu de monnaie.',
    lesson: `Un problème d'**optimisation** cherche la *meilleure* valeur selon un critère (maximum, minimum, plus long, plus court). Méthodes de ce niveau : balayer toutes les possibilités et garder la meilleure, ou construire la solution étape par étape en faisant le meilleur choix local (algorithme **glouton**).
Écris toujours : (1) ce que tu mémorises (meilleure valeur, sa position), (2) quand tu la remplaces.`,
    extra: true,
  },
  {
    id: 'approximation', num: 26, title: 'Algorithmes d\'approximation',
    summary: 'Valeurs approchées avec une précision donnée.',
    lesson: `Une **approximation** calcule une valeur avec une erreur contrôlée (précision ε). On répète une amélioration **tant que** l'écart est supérieur à ε.
Exemples : racine carrée par dichotomie ou par la méthode de Newton, π par une série, e par la somme des 1/n!.
Pour afficher un réel arrondi : \`print(round(x, 3))\` fonctionne en Python natif, mais avec \`from numpy import *\` utilise un formatage : \`print("%.3f" % x)\`.`,
    extra: true,
  },
]

export const PARTS: Part[] = [
  { id: 'bases', title: 'Les bases', chapters: ['variables', 'types', 'es', 'operateurs', 'conditions'] },
  { id: 'boucles', title: 'Répétitions', chapters: ['pour', 'tantque', 'compteurs', 'imbriquees'] },
  { id: 'tableaux', title: 'Tableaux', chapters: ['tableaux1d', 'parcours', 'recherche-tab', 'tri-tab', 'matrices'] },
  { id: 'sousprog', title: 'Sous-programmes', chapters: ['fonctions', 'procedures', 'parametres', 'portee'] },
  { id: 'donnees', title: 'Données structurées', chapters: ['chaines', 'enregistrements', 'tab-enreg'] },
  { id: 'algos', title: 'Algorithmes classiques', chapters: ['maths', 'recherches', 'tris', 'optimisation', 'approximation'] },
]

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id)!
