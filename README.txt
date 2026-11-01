# Portfolio développeur : AKPASSOU Gnanta Achahame

Site portfolio statique (HTML, CSS, JavaScript), sans dépendance ni étape de build.

## Tester en local
Ouvre `index.html` dans ton navigateur.
Pour un rendu fidèle (polices, images), tu peux aussi lancer un petit serveur local :

```bash
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000

## Mettre en ligne sur Netlify
1. Décompresse le dossier.
2. Va sur https://app.netlify.com/drop et glisse-y le dossier (ou relie ton dépôt GitHub).

## Direction artistique
Interface sombre et cinématographique inspirée de studios créatifs comme Hamol Studio :
typographie fine et très grande, sections numérotées (`À PROPOS / 01`), filets lumineux,
boutons pilule, grain photographique discret et accents vert menthe.

La photo d'ambiance d'origine (`images/hero-bg.webp`) est conservée dans l'accueil, avec un
traitement plus sombre et désaturé pour laisser respirer le texte. Le portrait est entouré
d'une orbite animée, en écho aux scènes spatiales du site de référence.

## Structure de la page
1. **Accueil** : nom, rôle, disponibilité, portrait et orbite.
2. **Index des projets** : trois lignes numérotées qui mènent aux projets.
3. **Bandeau technologies** : défilement continu.
4. **À propos / 01**, **Compétences / 02**, **Projets / 03**, **Contact / 04**.

Dans **Projets / 03**, une galerie 3D précède la liste détaillée : trois cartes en orbite
autour d'un noyau lumineux. Elle tourne seule, se met en pause au survol, se manipule au
glisser-déposer, au clavier (flèches gauche/droite) ou avec les boutons précédent / suivant.
Un clic sur une carte mène au projet détaillé correspondant.

