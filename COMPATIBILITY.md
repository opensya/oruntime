# Compatibilité multi-runtime

`oruntime` a pour objectif de fournir une API commune aux principaux runtimes
JavaScript : Node.js, Bun, Deno, Cloudflare Workers (`workerd`) et les
navigateurs.

Une fonctionnalité commune ne signifie pas toujours que tous les runtimes
possèdent les mêmes capacités. Lorsqu'une capacité n'existe pas, l'adaptateur
doit soit retourner une valeur neutre clairement documentée, soit signaler que
la fonctionnalité n'est pas prise en charge. Il faut éviter d'émuler une API
lorsque le runtime ne peut pas garantir son comportement.

## Niveaux de compatibilité

- **Universelle** : disponible nativement, ou normalisable de manière fiable,
  dans tous les runtimes ciblés.
- **Serveur** : disponible dans Node.js, Bun et Deno, mais absente ou limitée
  dans les navigateurs et Workers.
- **Partielle** : disponible dans plusieurs runtimes avec des différences de
  permissions, de cycle de vie ou de comportement.
- **Détection uniquement** : la bibliothèque peut indiquer la disponibilité de
  la capacité sans fournir une fausse implémentation universelle.

## 1. Fondations du runtime

### Détection du runtime — universelle

Identifier Node.js, Bun, Deno, `workerd`, le navigateur ou un environnement
inconnu. Cette capacité existe déjà avec `detectRuntime()`.

### Informations et capacités — universelle

Exposer le nom et, lorsque cela est possible, la version du runtime, ainsi que
des indicateurs comme `hasFileSystem`, `hasProcess`, `hasEnv` ou
`hasWebSocket`. La détection de capacité est plus robuste que les suppositions
fondées uniquement sur le nom du runtime.

### Variables d'environnement — partielle

Lire une variable ou l'ensemble des variables sous Node.js, Bun et Deno. Dans
Deno, cette lecture dépend des permissions. Dans les navigateurs et Workers,
les variables sont généralement injectées par le bundler ou par le contexte de
la requête et ne sont pas globalement accessibles.

### Arguments de ligne de commande — serveur

Normaliser les arguments utilisateur sans exposer les différences entre
`process.argv` et `Deno.args`. Les navigateurs et Workers n'ont pas de ligne de
commande.

### Répertoire de travail — serveur

Lire le répertoire courant sous Node.js, Bun et Deno. Cette notion n'existe pas
dans les navigateurs et Workers, et peut être soumise à permission dans Deno.

### Répertoire temporaire et répertoire personnel — serveur

Fournir les emplacements temporaires et utilisateur lorsqu'ils existent. Ces
chemins n'ont pas d'équivalent direct dans un environnement web isolé.

## 2. Standards Web largement portables

### URL et paramètres de requête — universelle

Uniformiser `URL`, `URLSearchParams` et les conversions entre chemins locaux et
URL `file:`. Les deux premières API sont déjà standardisées dans les runtimes
modernes ; seules les URL de fichiers exigent un adaptateur serveur.

### Requêtes HTTP avec Fetch — universelle

Exposer `fetch`, `Request`, `Response` et `Headers` derrière une API stable.
Ces standards sont aujourd'hui largement disponibles, mais certaines options
de connexion et de proxy restent propres aux runtimes serveur.

### Encodage de texte — universelle

Normaliser `TextEncoder`, `TextDecoder`, Base64 et les conversions entre texte,
`Uint8Array`, `ArrayBuffer` et, côté Node.js/Bun, `Buffer`.

### Flux de données — universelle ou partielle

Privilégier les Web Streams (`ReadableStream`, `WritableStream` et
`TransformStream`) et fournir des ponts vers les streams Node.js lorsque cela
est nécessaire.

### Cryptographie — universelle ou partielle

Fournir les opérations communes de Web Crypto : octets aléatoires, UUID,
hachage, signature et chiffrement. Les algorithmes disponibles et la gestion
des clés ne sont pas strictement identiques partout.

### Temporisateurs — universelle

Normaliser `setTimeout`, `setInterval`, leur annulation et une fonction
`sleep()`. `setImmediate` ne doit pas faire partie du socle universel.

### Horloge et mesure de performance — universelle

Exposer l'heure courante et une horloge monotone fondée sur
`performance.now()` lorsque celle-ci est disponible.

### Console et journalisation — universelle

Fournir une interface minimale de logs avec niveaux, contexte et sortie
structurée. La destination finale peut être un terminal, une console de
navigateur ou le système de logs d'un Worker.

### AbortController et annulation — universelle

Utiliser `AbortSignal` comme mécanisme commun pour annuler les requêtes,
temporisateurs, flux et autres opérations asynchrones.

## 3. Système de fichiers, chemins et stockage

### Fonctionnalités différées

Les abstractions de chemins, fichiers et dossiers ne font pas partie de l'API
actuelle. Elles restent dans la roadmap avec la copie récursive, les watchers,
les fichiers temporaires, le glob, le stockage virtuel ou en mémoire, la File
System Access API du navigateur et les pilotes de stockage distants. Les
bibliothèques spécialisées comme `fs-extra`, `pathe`, `unstorage`, `memfs` et
`unenv` devront être évaluées avant toute implémentation.

### Stockage persistant web — partielle

Fournir éventuellement une abstraction clé-valeur séparée pour `localStorage`,
IndexedDB ou les stockages propres aux Workers. Elle ne doit pas être
confondue avec une abstraction de fichiers.

## 4. Réseau et serveurs

### WebSocket client — universelle ou partielle

Exposer une interface WebSocket commune. Les en-têtes personnalisés, les
certificats, les proxies et certains événements diffèrent selon le runtime.

### TCP, UDP et sockets Unix — détection uniquement

Ces capacités sont utiles côté serveur, mais elles sont interdites dans les
navigateurs et souvent dans les Workers. Elles doivent être proposées comme
modules optionnels.

### DNS — détection uniquement

La résolution DNS directe n'est pas une capacité web universelle. Une API peut
être fournie pour les runtimes serveur sans simuler ce comportement ailleurs.

### Proxy et certificats TLS — partielle

Permettre une configuration commune lorsque le runtime l'autorise, tout en
documentant les options impossibles à reproduire avec le `fetch` du navigateur
ou d'un Worker.

## 5. Processus et système d'exploitation

### Exécution de commandes — serveur

Lancer un programme, fournir son entrée, lire ses sorties et récupérer son code
de sortie. Cette capacité doit être explicitement absente des navigateurs et
Workers et respecter les permissions Deno.

### Processus courant — serveur

Normaliser le PID, le code de sortie, l'entrée standard, les sorties standard
et quelques informations d'usage mémoire. Toutes ces données n'existent pas
dans les environnements isolés.

### Signaux — partielle

Fournir une API commune pour les signaux utilisables, par exemple `SIGINT` et
`SIGTERM`. Leur disponibilité dépend du runtime et du système d'exploitation.

### Informations système — partielle

Exposer l'architecture, la plateforme, le nombre de processeurs, la mémoire et
le nom d'hôte lorsque ces informations sont accessibles. Les navigateurs
limitent volontairement ces informations pour des raisons de confidentialité.

## 6. Modules et exécution de code

### Import dynamique — universelle ou partielle

Encapsuler `import()` et normaliser les erreurs de chargement. Les protocoles
acceptés (`file:`, `http:`, `data:` ou paquets npm) diffèrent selon le runtime
et les outils de build.

### Résolution de modules — partielle

Résoudre un spécificateur en URL lorsque le runtime le permet. Les algorithmes
Node.js, Deno, les import maps et les bundlers ne sont pas interchangeables.

### Workers et tâches parallèles — partielle

Fournir un socle commun autour des Web Workers et des worker threads, limité
aux messages, erreurs, terminaison et transfert de données.

## 7. Formats et utilitaires

### JSON et JSON Lines — universelle

Ajouter des fonctions cohérentes de lecture, validation, sérialisation et
gestion des erreurs autour des primitives JSON natives.

### Types MIME — universelle

Déterminer le type d'un contenu à partir d'une extension et analyser les
en-têtes `Content-Type` sans dépendre du runtime.

### Compression — partielle

Normaliser gzip, deflate et, si disponible, Brotli. Les Web Streams de
compression ne prennent pas en charge les mêmes formats que les API serveur.

### Événements — universelle

Privilégier `EventTarget` et `Event` comme base portable, avec un pont optionnel
vers `EventEmitter` dans l'écosystème Node.js.

## 8. Permissions et erreurs

### Inspection des permissions — partielle

Permettre de demander si l'environnement autorise l'accès aux variables, au
système de fichiers, au réseau ou aux sous-processus. Deno et les navigateurs
ont des modèles explicites ; Node.js, Bun et Workers ont des modèles différents.

### Erreurs normalisées — universelle

Définir des erreurs stables telles que `UnsupportedCapabilityError`,
`PermissionDeniedError` et `TimeoutError`. Le code appelant
peut ainsi réagir sans analyser les messages propres à chaque runtime.

### Politique de fonctionnalité indisponible — universelle

Chaque API doit annoncer clairement si elle retourne `undefined`, un résultat
vide ou une erreur lorsqu'elle n'est pas disponible. Une même politique doit
être utilisée dans toute la bibliothèque.

## Ordre de mise en œuvre suggéré

1. Stabiliser la détection, les capacités et les erreurs communes.
2. Finaliser les variables d'environnement, arguments et répertoire courant.
3. Ajouter encodage, temporisateurs, URL, Web Crypto et Fetch.
4. Ajouter les processus, signaux et informations système comme extensions.
5. Évaluer les modules, fichiers, workers, stockages et protocoles réseau selon
   les besoins réels des utilisateurs.

## Hors périmètre

Les serveurs HTTP, les serveurs WebSocket, le routage et les middlewares sont
volontairement laissés aux bibliothèques spécialisées. `oruntime` ne doit pas
dupliquer ces écosystèmes ni imposer une implémentation particulière. Les
applications peuvent combiner ses primitives de runtime avec la bibliothèque
serveur de leur choix.

## Règles de conception proposées

- Préférer les standards Web lorsqu'ils sont disponibles dans plusieurs
  runtimes.
- Tester les capacités réelles plutôt que de se fier uniquement au nom du
  runtime.
- Ne jamais masquer une erreur de permission derrière une valeur vide.
- Séparer le socle universel des modules serveur ou spécifiques à une
  plateforme.
- Définir précisément la sémantique commune avant d'écrire les adaptateurs.
- Tester chaque adaptateur dans son runtime réel, pas seulement avec des mocks.
