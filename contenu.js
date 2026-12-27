/* =====================================================================
   C'EST LE SEUL FICHIER A MODIFIER POUR AJOUTER UN TRUC SUR TON SITE.

   Pour ajouter : copie un bloc { ... }, colle-le dans la liste, change le texte.
   L'ordre n'a pas d'importance, le site trie par date.

   type   : "projet", "son", "clip", "live" ou "blog"
   date   : "ANNEE-MOIS-JOUR"
   titre  : le titre

   Ces infos se traduisent toutes seules dans la langue du visiteur (toutes facultatives) :
   avec   : ["WinR8", "yujii²¹"]
   prod   : "Fleure"
   format : "Album" ou "EP"
   titres : 15 (le nombre de titres)
   extrait: "ANIMA" (pour un clip, le projet d'ou vient le son)

   texte  : une phrase libre en plus (facultatif). Ecris-la en anglais, ou en plusieurs langues :
            texte: { en: "Out now", fr: "Dispo" }
   lieu   : pour les lives, la salle et la ville. Un live dont la date n'est pas passee
            s'affiche tout seul en haut du site, avec un bouton Billets
   lien   : lien SoundCloud (lecteur du site), lien YouTube (la video se lance sur la page)
            ou n'importe quel autre lien (facultatif)
   image  : "images/ma-photo.jpg" (facultatif, mets la photo dans le dossier images ;
            sans image, le site met une forme 3D a la place)
   article: pour le blog, le texte complet entre deux ` (accents graves)

   Dans "article" tu peux ecrire :
     une ligne vide        = nouveau paragraphe
     ## Un titre           = sous-titre
     **gras**  *italique*
     - un truc             = liste
     [texte](https://...)  = lien
     ![description](images/photo.jpg) = image

   ATTENTION : garde bien les virgules a la fin des lignes et les guillemets.
   ===================================================================== */

const ENTREES = [

  {
    type: "clip",
    date: "2026-10-15",
    titre: "XPERCS",
    lien: "https://www.youtube.com/watch?v=aDX3VFAYVls",
    image: "images/clip-xpercs.jpg",
  },
  {
    type: "clip",
    date: "2026-09-24",
    titre: "T1",
    lien: "https://www.youtube.com/watch?v=DLvy43uoYSY",
    image: "images/clip-t1.jpg",
  },
  {
    type: "clip",
    date: "2025-08-06",
    titre: "333",
    extrait: "ANIMA",
    lien: "https://www.youtube.com/watch?v=SBWZ9U-ojwQ",
    image: "images/clip-333.jpg",
  },

  {
    type: "projet",
    date: "2026-12-22",
    titre: "MINDSARCHIVES23",
    format: "Album",
    titres: 15,
    avec: ["WinR8", "Fleure", "yujii²¹"],
    lien: "https://soundcloud.com/lkali333/sets/mindsarchives",
    image: "images/mindsarchives.jpg",
  },
  {
    type: "son",
    date: "2026-12-10",
    titre: "11,43 / @winR8",
    avec: ["WinR8"],
    prod: "Fleure",
    lien: "https://soundcloud.com/lkali333/11-43-w-winr",
    image: "images/11-43-w-winr.jpg",
  },
  {
    type: "son",
    date: "2026-12-06",
    titre: "TRAUMADUMP",
    prod: "Fleure",
    lien: "https://soundcloud.com/lkali333/traumadump-fleure",
    image: "images/traumadump-fleure.jpg",
  },
  {
    type: "son",
    date: "2026-11-26",
    titre: "trey*3 / @winR8",
    avec: ["WinR8"],
    prod: "Fleure",
    lien: "https://soundcloud.com/lkali333/trey-3-w-winr8-fleure",
    image: "images/trey-3-w-winr8-fleure.jpg",
  },
  {
    type: "son",
    date: "2026-11-19",
    titre: "boogiedown",
    prod: "Fleure",
    lien: "https://soundcloud.com/lkali333/boogiedown-fleure",
    image: "images/boogiedown-fleure.jpg",
  },
  {
    type: "son",
    date: "2026-10-16",
    titre: "XPERCS",
    prod: "107mot",
    lien: "https://soundcloud.com/lkali333/xpercs-107mot",
    image: "images/xpercs-107mot.jpg",
  },
  {
    type: "son",
    date: "2026-08-26",
    titre: "NEED2SLEEP",
    prod: "Fleure",
    lien: "https://soundcloud.com/lkali333/need2sleep-fleure",
    image: "images/need2sleep-fleure.jpg",
  },
  {
    type: "son",
    date: "2026-06-27",
    titre: "T1",
    prod: "Lkali",
    lien: "https://soundcloud.com/lkali333/t-one",
    image: "images/t-one.jpg",
  },
  {
    type: "projet",
    date: "2025-10-02",
    titre: "HELLOWORLD",
    format: "Album",
    lien: "https://soundcloud.com/lkali333/sets/idk",
    image: "images/idk.jpg",
  },
  {
    type: "projet",
    date: "2025-08-08",
    titre: "ANIMA",
    format: "EP",
    lien: "https://soundcloud.com/lkali333/sets/anima",
    image: "images/anima.jpg",
  },
  {
    type: "projet",
    date: "2024-09-27",
    titre: "SPOTLESS MIND",
    format: "EP",
    lien: "https://soundcloud.com/lkali333/sets/spotless-mind",
    image: "images/spotless-mind.jpg",
  },

  // ---- Lives ----
  {
    type: "live",
    date: "2026-10-21",
    titre: "Atna Vol. 4",
    lieu: "Le Molotov, Marseille",
    lien: "https://shotgun.live/fr/events/atna-vol-4",
  },
  {
    type: "live",
    date: "2026-09-10",
    titre: "Symptômes Négatifs",
    lieu: "La Bellevilloise, Paris",
    lien: "https://www.instagram.com/lkali333/reel/DdRy0WZM61a/",
  },
  {
    type: "live",
    date: "2026-03-20",
    titre: "Exod.I4 // Set De Basse 5",
    lieu: "Altherax Music, Nice",
    lien: "https://shotgun.live/fr/events/exod-i-4-set-de-basse-5",
  },
  {
    type: "live",
    date: "2026-01-10",
    titre: "Atna Vol. 1",
    lieu: "Marseille",
    lien: "https://shotgun.live/fr/events/atna-vol-1",
  },
  {
    type: "live",
    date: "2025-09-25",
    titre: "Disco.Tour Paris 2k25 Last Event",
    lieu: "La Java, Paris",
    lien: "https://shotgun.live/fr/events/disco-tour-paris-2-k-25-last-event",
  },
  {
    type: "live",
    date: "2025-06-20",
    titre: "Exod.I4 // Set De Basse 2",
    lieu: "Altherax Music, Nice",
    lien: "https://shotgun.live/fr/events/exod-i-4-set-de-basse-edition-2",
  },
  {
    type: "live",
    date: "2024-03-21",
    titre: "2am!Live#1",
    lieu: "FAT., Paris",
    lien: "https://shotgun.live/fr/events/2-am-live-1-jeudi-21-mars",
  },

];