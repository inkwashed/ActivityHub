/* Menu vocabulary and pricing. Food PNGs are bundled by build-food-art.cjs. */
(function(){
 var foods=[
  ['salad','salad','sides',250,'salads'],
  ['soup','tomato soup','sides',200,'bowls of tomato soup'],
  ['fries','French fries','sides',200,'orders of French fries'],
  ['bread','bread','sides',150,'servings of bread'],
  ['corn-soup','corn soup','sides',250,'bowls of corn soup'],
  ['onion-rings','onion rings','sides',250,'orders of onion rings'],
  ['garlic-bread','garlic bread','sides',200,'servings of garlic bread'],
  ['potato-salad','potato salad','sides',250,'servings of potato salad'],
  ['pizza','pizza','mains',600,'pizzas'],
  ['burger','hamburger','mains',550,'hamburgers','a hamburger'],
  ['sandwich','sandwich','mains',450,'sandwiches','a sandwich'],
  ['curry','curry and rice','mains',650,'orders of curry and rice'],
  ['spaghetti','spaghetti','mains',600,'plates of spaghetti'],
  ['fried-rice','fried rice','mains',550,'plates of fried rice'],
  ['omelet','omelet','mains',450,'omelets','an omelet'],
  ['fried-chicken','fried chicken','mains',550,'orders of fried chicken'],
  ['juice','orange juice','drinks',200,'glasses of orange juice'],
  ['tea','tea','drinks',150,'cups of tea'],
  ['milk','milk','drinks',180,'glasses of milk'],
  ['water','water','drinks',100,'glasses of water'],
  ['iced-coffee','iced coffee','drinks',200,'glasses of iced coffee'],
  ['lemonade','lemonade','drinks',250,'glasses of lemonade'],
  ['melon-soda','melon soda','drinks',250,'glasses of melon soda'],
  ['hot-chocolate','hot chocolate','drinks',300,'cups of hot chocolate'],
  ['ice-cream','ice cream','desserts',250,'servings of ice cream'],
  ['cake','cake','desserts',350,'slices of cake'],
  ['pudding','pudding','desserts',250,'puddings'],
  ['fruit','fruit','desserts',300,'servings of fruit'],
  ['doughnut','doughnut','desserts',200,'doughnuts','a doughnut'],
  ['cookies','cookies','desserts',200,'orders of cookies'],
  ['cream-puff','cream puff','desserts',250,'cream puffs','a cream puff'],
  ['sundae','sundae','desserts',400,'sundaes','a sundae'],
  // Retired drinks remain readable in drafts and menu links.
  ['apple-juice','apple juice','drinks',200,'glasses of apple juice',null,true]
 ];
 function find(id){
  for(var i=0;i<foods.length;i++){
   var food=foods[i];
   if(food[0]===id)return {id:id,name:food[1],category:food[2],price:food[3],plural:food[4],singular:food[5]||food[1],retired:food[6]===true};
  }
  return null;
 }
 var categories=[
  {id:'sides',label:'Sides'},
  {id:'mains',label:'Mains'},
  {id:'drinks',label:'Drinks'},
  {id:'desserts',label:'Desserts'}
 ];
 var all=foods.map(function(food){return find(food[0]);});
 window.RestaurantCatalog={
  categories:categories,
  all:all,
  choices:all.filter(function(food){return !food.retired;}),
  find:find,
  imageSource:function(id){return window.RestaurantFoodImages[id];}
 };
})();
