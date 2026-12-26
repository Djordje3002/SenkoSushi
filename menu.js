'use strict'
const menu = [
  {
    id:'salmon', title:'Salmon', name:'Salmon Nigiri', jp:'サーモン', type:'Nigiri', pieces:2, price:12,
    colors:['#ff8246','#f04a26','#c42519'], garnish:[4,1,0,2,1,3,0],
    intro:'Silky salmon over seasoned rice, finished with chives and toasted sesame.',
    story:'The cut follows the soft lines of fat through the salmon. A brush of nikiri brings out the sweetness of the rice, while shiso lends a fresh, herbal finish.',
    ingredients:'Salmon, sushi rice, shiso, chives, nikiri, sesame, ginger, wasabi',
    allergens:'Fish, sesame, soy, wheat'
  },
  {
    id:'dragon', title:'Dragon', name:'Jade Dragon', jp:'ドラゴン', type:'Uramaki', pieces:6, price:19,
    colors:['#a2b751','#427d4a','#163f32'], garnish:[6,1,4,2,0,1,6],
    intro:'Ribbons of avocado, crisp cucumber and salmon with a sweet soy glaze.',
    story:'Thin slices of avocado overlap like scales along the top of the roll. Inside, the cucumber snaps against the soft salmon and a light, sweet glaze.',
    ingredients:'Avocado, salmon, rice, cucumber, nori, sesame, scallions, sweet soy',
    allergens:'Fish, sesame, soy, wheat'
  },
  {
    id:'golden', title:'Golden', name:'Golden Tempura', jp:'天ぷら', type:'Tempura', pieces:6, price:21,
    colors:['#ffb23e','#df7013','#9d360d'], garnish:[5,1,3,2,1,4,5],
    intro:'Prawns in crisp tempura, avocado and a ribbon of spicy Japanese mayo.',
    story:'A delicate batter gives the prawns a shattering crunch. We roll them while still warm, then finish each piece with a little chili mayo and toasted crumbs.',
    ingredients:'Prawns, tempura batter, rice, nori, avocado, scallions, chili mayo, sesame',
    allergens:'Crustaceans, wheat, egg, soy, sesame'
  },
  {
    id:'obsidian', title:'Midnight', name:'Midnight Maki', jp:'真夜中', type:'Maki', pieces:6, price:23,
    colors:['#635479','#322942','#13111d'], garnish:[7,1,0,6,1,4,7],
    intro:'Black rice, salmon and avocado crowned with glistening salmon roe.',
    story:'Nutty black rice frames a bright center of salmon and avocado. The final spoonful of ikura brings a cool, briny pop to every bite.',
    ingredients:'Black rice, salmon, nori, avocado, ikura, sesame, microgreens',
    allergens:'Fish, sesame'
  },
  {
    id:'omakase', title:'Omakase', name:'Chef’s Selection', jp:'おまかせ', type:'Assortment', pieces:10, price:42,
    colors:['#f48367','#ca3336','#74152b'], garnish:[0,1,8,2,6,3,4],
    intro:'A ten-piece tasting of our favorite nigiri, gunkan and avocado rolls.',
    story:'Start with the clean flavor of tuna. Move through salmon and sweet prawn, then finish with a bite of tobiko and creamy avocado. A small tour of the counter on one plate.',
    ingredients:'Tuna, salmon, prawns, tobiko, avocado, cucumber, rice, nori, ginger, shiso',
    allergens:'Fish, crustaceans, soy, wheat, sesame'
  },
  {
    id:'maguro', title:'Tuna', name:'Maguro Nigiri', jp:'まぐろ', type:'Nigiri', pieces:2, price:15,
    colors:['#ff8266','#d72d4c','#901027'], garnish:[4,1,8,2,1,3,8],
    intro:'Ruby-red tuna, a touch of wasabi and the clean finish of fresh shiso.',
    story:'A lean cut of tuna is sliced against the grain and set gently over warm rice. Fresh wasabi and a little pickled ginger sharpen the finish.',
    ingredients:'Tuna, sushi rice, wasabi, ginger, scallions, sesame, shiso',
    allergens:'Fish, sesame'
  }
]
