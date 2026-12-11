(function () {
  "use strict";

  angular.module("admin").controller("AdminController", AdminController);

  AdminController.$inject = [
    "categories",
    "menuItems",
    "orders",
    "MenuService",
  ];
  function AdminController(categories, menuItems, orders, MenuService) {
    var $ctrl = this;

    $ctrl.categories = categories;
    $ctrl.menuItems = menuItems;
    $ctrl.orders = orders || [];
    $ctrl.statusMessage = "";

    $ctrl.newDish = {
      category: "BR",
      short_name: "",
      name: "",
      description: "",
      price_large: "",
      large_portion_name: "Per Plate",
    };

    $ctrl.toggleAvailability = function (item) {
      var wasUnavailable = item.available === false;
      MenuService.toggleItemAvailability(item.short_name).then(function (items) {
        $ctrl.menuItems = items;
        $ctrl.statusMessage =
          item.name +
          " is now " +
          (wasUnavailable ? "Available" : "Unavailable") +
          ".";
      });
    };

    $ctrl.updatePrice = function (item) {
      MenuService.updateItemPrice(item.short_name, item.price_large).then(
        function (items) {
          $ctrl.menuItems = items;
          $ctrl.statusMessage =
            "Updated price for " + item.name + " to ₹" + item.price_large + ".";
        }
      );
    };

    $ctrl.addDish = function () {
      if (!$ctrl.newDish.name || !$ctrl.newDish.price_large) return;
      var dishName = $ctrl.newDish.name;
      var currentCategory = $ctrl.newDish.category;
      MenuService.addMenuItem($ctrl.newDish).then(function (items) {
        $ctrl.menuItems = items;
        $ctrl.statusMessage = "Added '" + dishName + "' to the Indian menu.";
        $ctrl.newDish = {
          category: currentCategory,
          short_name: "",
          name: "",
          description: "",
          price_large: "",
          large_portion_name: "Per Plate",
        };
      });
    };

    $ctrl.resetMenu = function () {
      MenuService.resetDefaultMenu().then(function (items) {
        $ctrl.menuItems = items;
        $ctrl.statusMessage = "Menu restored to default Indian dishes.";
      });
    };
  }
})();
