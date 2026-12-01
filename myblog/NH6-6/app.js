(function () {
 if(window.AppStartup?.isFallingBack?.())return;
 const animalBlog=window.AnimalBlogConfig;
 if(!animalBlog)throw new Error('Save the Animals lesson configuration did not load.');
 const draftKey=`letseigo.app.${animalBlog.id}`;
 const previous=window.ActivityAutosave.read(draftKey,1);
 // Retain the original text if it exceeds the four guided rows or includes a custom title.
 if(!Array.isArray(previous?.typedRows)&&(previous?.fields?.title||previous?.fields?.body)){
  window.ActivityAutosave.write(`${draftKey}.original-writing`,1,previous.fields);
 }
 window.BlogPost.mount(animalBlog);
})();
