// Default demo data for initial state
// Provides realistic sample data to demonstrate the full functionality

export const demoDataOption1 = {
  clients: ["Alice", "Bob", "Charlie", "Diana", "Emma", "Frank", "Grace", "Hugo"],
  jours: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  data: [
    [2, 1, 2, 1, 3, 4, 2],  // Alice - weekend focus
    [3, 3, 2, 3, 2, 0, 0],  // Bob - weekday regular
    [1, 2, 3, 2, 2, 3, 2],  // Charlie - balanced
    [0, 1, 0, 1, 0, 5, 4],  // Diana - weekend only
    [4, 3, 4, 3, 4, 1, 0],  // Emma - weekday heavy
    [1, 1, 1, 1, 1, 2, 2],  // Frank - consistent
    [0, 0, 1, 0, 2, 4, 3],  // Grace - weekend focused
    [2, 2, 2, 2, 3, 3, 1],  // Hugo - balanced with Friday peak
  ]
};

export const demoDataOption2 = {
  jours: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  heures: ["11h", "12h", "13h", "14h", "19h", "20h", "21h", "22h"],
  data: [
    [5, 35, 42, 28, 8, 25, 35, 28],   // Lundi
    [6, 38, 45, 30, 10, 28, 38, 30],  // Mardi
    [4, 32, 38, 25, 6, 22, 32, 25],   // Mercredi
    [8, 42, 50, 35, 15, 38, 48, 40],  // Jeudi
    [10, 45, 55, 40, 20, 45, 55, 48], // Vendredi
    [15, 50, 60, 45, 25, 55, 65, 55], // Samedi
    [12, 42, 48, 35, 18, 40, 50, 42], // Dimanche
  ]
};

export const demoDataOption3 = {
  // Diverse dish names covering ALL 5 taste categories
  plats: [
    // Healthy dishes
    "Salade César",
    "Saumon grillé",
    "Soupe de légumes",
    // Carnivore dishes
    "Steak frites",
    "Burger gourmet",
    "Poulet rôti",
    // Gourmand (Dessert) dishes
    "Tiramisu",
    "Fondant chocolat",
    "Crème brûlée",
    // Pizza/Pâtes dishes
    "Pizza Margherita",
    "Lasagnes maison",
    "Spaghetti carbonara",
    // Traditionnel dishes
    "Couscous royal",
    "Riz cantonais",
    "Bruschetta"
  ],
  // Clients with varied taste preferences
  clients: [
    "Alice",    // Healthy lover
    "Bob",      // Carnivore
    "Charlie",  // Pizza/Pâtes fan
    "Diana",    // Gourmand
    "Emma",     // Traditionnel
    "Frank",    // Mixed healthy/carnivore
    "Grace",    // Pizza + desserts
    "Hugo"      // Balanced
  ],
  // Order matrix: each row is a dish, each column is a client
  // Values represent order frequency
  data: [
    // Healthy dishes - Alice (0) loves them
    [5, 0, 1, 0, 1, 3, 0, 2],  // Salade César
    [4, 0, 0, 0, 1, 2, 0, 1],  // Saumon grillé
    [3, 1, 0, 0, 2, 1, 0, 1],  // Soupe de légumes
    // Carnivore dishes - Bob (1) and Frank (5) love them
    [1, 5, 1, 0, 0, 4, 0, 2],  // Steak frites
    [0, 4, 1, 1, 0, 3, 0, 2],  // Burger gourmet
    [1, 3, 0, 0, 1, 2, 0, 1],  // Poulet rôti
    // Gourmand dishes - Diana (3) and Grace (6) love them
    [1, 0, 1, 5, 0, 0, 4, 2],  // Tiramisu
    [0, 1, 0, 4, 1, 0, 3, 1],  // Fondant chocolat
    [1, 0, 0, 3, 0, 1, 2, 1],  // Crème brûlée
    // Pizza/Pâtes - Charlie (2) and Grace (6) love them
    [0, 1, 5, 1, 0, 0, 4, 2],  // Pizza Margherita
    [1, 0, 4, 0, 1, 1, 3, 1],  // Lasagnes maison
    [0, 1, 3, 1, 0, 0, 2, 1],  // Spaghetti carbonara
    // Traditionnel - Emma (4) loves them
    [1, 0, 0, 0, 5, 1, 0, 2],  // Couscous royal
    [0, 1, 1, 0, 4, 0, 0, 1],  // Riz cantonais
    [1, 0, 0, 1, 3, 1, 1, 1],  // Bruschetta
  ]
};
