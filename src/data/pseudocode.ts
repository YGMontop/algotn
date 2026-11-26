/** Reference shown in the pseudocode mode. Python is NOT auto-translated: it is a study aid. */
export const ALGO_TEMPLATE = `Algorithme NomAlgorithme
Début


Fin

T.D.O (Tableau de Déclaration des Objets)
Objet     | Type / Nature
`

export const PSEUDO_TABLE: { algo: string; py: string; note?: string }[] = [
  { algo: 'Algorithme X … Début … Fin', py: '(le programme lui-même)', note: 'Structure générale' },
  { algo: 'x ← 5', py: 'x = 5', note: 'Affectation' },
  { algo: 'Écrire("a = ", a)', py: 'print("a =", a)' },
  { algo: 'Lire(n)', py: 'n = int(input())', note: 'input() renvoie une chaîne' },
  { algo: 'a DIV b', py: 'a // b' },
  { algo: 'a MOD b', py: 'a % b' },
  { algo: 'ET / OU / NON', py: 'and / or / not' },
  { algo: 'a ≠ b ; a = b (test)', py: 'a != b ; a == b' },
  { algo: 'Si c Alors … Sinon … Fin Si', py: 'if c: … else: …' },
  { algo: 'Sinon Si c2 Alors', py: 'elif c2:' },
  { algo: 'Selon x : v1 : … Sinon …', py: 'if x == v1: … else: …' },
  { algo: 'Pour i de 1 à n Faire … Fin Pour', py: 'for i in range(1, n + 1):', note: 'la borne de range est exclue' },
  { algo: 'Pour i de n à 1 (pas -1)', py: 'for i in range(n, 0, -1):' },
  { algo: 'Tant Que c Faire … Fin Tant Que', py: 'while c:' },
  { algo: 'Répéter … Jusqu\'à c', py: 'while True: … if c: break', note: 'pas d\'équivalent direct' },
  { algo: 'T : Tableau de n Entiers', py: 'T = array([int] * n)', note: 'from numpy import *' },
  { algo: 'T[i] ← v', py: 'T[i] = v' },
  { algo: 'M : Tableau de n x m Entiers', py: 'M = array([[int] * m for i in range(n)])' },
  { algo: 'Fonction f(x) : Entier … Retourner v', py: 'def f(x): … return v' },
  { algo: 'Procédure p(x) … Fin', py: 'def p(x): …' },
  { algo: 'Long(ch) ; ch[i] ; Sous_Chaîne(ch, a, b)', py: 'len(ch) ; ch[i] ; ch[a:b]' },
  { algo: 'Ord(c) ; Chr(n)', py: 'ord(c) ; chr(n)' },
  { algo: 'Convch(n) ; Valeur(ch)', py: 'str(n) ; int(ch) / float(ch)' },
]
