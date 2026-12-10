/* Menu vocabulary and pricing. Supply a repeat-order form when the dish name can be counted directly. */
(function(){
 var foods=[
  ['salad','salad','sides',250,'a salad','salads'],
  ['soup','tomato soup','sides',200,'a tomato soup','tomato soups'],
  ['fries','French fries','sides',200],
  ['bread','bread','sides',150],
  ['corn-soup','corn soup','sides',250,'a corn soup','corn soups'],
  ['onion-rings','onion rings','sides',250],
  ['garlic-bread','garlic bread','sides',200],
  ['potato-salad','potato salad','sides',250,'a potato salad','potato salads'],
  ['pizza','pizza','mains',600,'a pizza','pizzas'],
  ['burger','hamburger','mains',550,'a hamburger','hamburgers'],
  ['sandwich','sandwich','mains',450,'a sandwich','sandwiches'],
  ['curry','curry and rice','mains',650,'a curry and rice'],
  ['spaghetti','spaghetti','mains',600],
  ['fried-rice','fried rice','mains',550],
  ['omelet','omelet','mains',450,'an omelet','omelets'],
  ['fried-chicken','fried chicken','mains',550],
  ['juice','orange juice','drinks',200,'an orange juice','orange juices'],
  ['tea','tea','drinks',150,'a tea','teas'],
  ['milk','milk','drinks',180,'a milk','milks'],
  ['water','water','drinks',100,'a water','waters'],
  ['iced-coffee','iced coffee','drinks',200,'an iced coffee','iced coffees'],
  ['lemonade','lemonade','drinks',250,'a lemonade','lemonades'],
  ['melon-soda','melon soda','drinks',250,'a melon soda','melon sodas'],
  ['hot-chocolate','hot chocolate','drinks',300,'a hot chocolate','hot chocolates'],
  ['ice-cream','ice cream','desserts',250,'an ice cream','ice creams'],
  ['cake','cake','desserts',350,'a cake','cakes'],
  ['pudding','pudding','desserts',250,'a pudding','puddings'],
  ['fruit','fruit','desserts',300],
  ['doughnut','doughnut','desserts',200,'a doughnut','doughnuts'],
  ['cookies','cookies','desserts',200],
  ['cream-puff','cream puff','desserts',250,'a cream puff','cream puffs'],
  ['sundae','sundae','desserts',400,'a sundae','sundaes'],
  // Retired drinks remain readable in drafts and menu links.
  ['apple-juice','apple juice','drinks',200,'an apple juice','apple juices',true]
 ];
 function find(id){
  for(var i=0;i<foods.length;i++){
   var food=foods[i];
   if(food[0]===id)return {id:id,name:food[1],category:food[2],price:food[3],singular:food[4]||food[1],plural:food[5],retired:food[6]===true};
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
