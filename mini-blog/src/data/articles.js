export const articles = [
  {
    id: 1,
    titre: "Introduction à React Router",
    contenu:
      "React Router est une bibliothèque essentielle pour gérer la navigation dans une SPA. Ce premier article présente les bases des routes, des composants Route et Routes, ainsi que BrowserRouter.",
  },

  {
    id: 2,
    titre: "Comprendre les routes dynamiques",
    contenu:
      "Les routes dynamiques permettent d'afficher des pages en fonction de paramètres comme l'id d'un article. Grâce au hook useParams(), on peut récupérer ces paramètres et charger le contenu correspondant.",
  },

  {
    id: 3,
    titre: "Les routes imbriquées",
    contenu:
      "React Router permet de créer des structures de navigation avancées avec des nested routes. Cela permet d’avoir un layout commun tout en changeant uniquement le contenu interne.",
  },

  {
    id: 4,
    titre: "Navigation programmée avec useNavigate",
    contenu:
      "Le hook useNavigate() remplace l'ancienne méthode useHistory(). Il permet de rediriger l'utilisateur après une action comme l'envoi d'un formulaire ou la validation d'une authentification.",
  },
];
