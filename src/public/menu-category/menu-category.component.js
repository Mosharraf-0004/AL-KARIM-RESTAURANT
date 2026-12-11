(function () {
  "use strict";

  angular.module("public").component("menuCategory", {
    templateUrl: "src/public/menu-category/menu-category.html",
    bindings: {
      category: "<",
    },
    controller: MenuCategoryController,
  });

  MenuCategoryController.$inject = [];
  function MenuCategoryController() {
    var $ctrl = this;
  }
})();
