(function () {
  "use strict";

  angular.module("public").controller("OrderController", OrderController);

  OrderController.$inject = [
    "OrderService",
    "UserPreferenceService",
    "AuthService",
  ];
  function OrderController(OrderService, UserPreferenceService, AuthService) {
    var $ctrl = this;

    $ctrl.orderPlaced = false;
    $ctrl.lastOrder = null;
    $ctrl.isPlacingOrder = false;
    $ctrl.orderError = "";

    var currentUser = AuthService.getCurrentUser();

    $ctrl.customer = {
      name: currentUser ? currentUser.name : "",
      phone: currentUser ? currentUser.phone : "",
      email: currentUser ? currentUser.email : "",
      address: "Clock Tower, Lake Town, Sreebhumi Road, Kolkata - 700048, West Bengal",
      notes: "",
    };

    UserPreferenceService.getUserPreferences().then(function (prefs) {
      if (prefs) {
        var fullName = ((prefs.firstName || "") + " " + (prefs.lastName || "")).trim();
        if (fullName && !$ctrl.customer.name) $ctrl.customer.name = fullName;
        if (prefs.phone && !$ctrl.customer.phone) $ctrl.customer.phone = prefs.phone;
        if (prefs.email && !$ctrl.customer.email) $ctrl.customer.email = prefs.email;
      }
    });

    $ctrl.getItems = function () {
      return OrderService.getItems();
    };

    $ctrl.getTotalCount = function () {
      return OrderService.getTotalCount();
    };

    $ctrl.getTotalAmount = function () {
      return OrderService.getTotalAmount();
    };

    $ctrl.increaseItem = function (item) {
      OrderService.addItem(item);
    };

    $ctrl.decreaseItem = function (item) {
      OrderService.decreaseItem(item);
    };

    $ctrl.removeItem = function (shortName) {
      OrderService.removeItem(shortName);
    };

    $ctrl.clearOrder = function () {
      OrderService.clearOrder();
    };

    $ctrl.placeOrder = function () {
      if ($ctrl.getItems().length === 0 || $ctrl.isPlacingOrder) return;

      $ctrl.orderError = "";
      $ctrl.isPlacingOrder = true;

      var itemsSnapshot = angular.copy($ctrl.getItems());

      OrderService.recordPlacedOrder({
        customer: angular.copy($ctrl.customer),
        items: itemsSnapshot,
      })
        .then(function (createdOrder) {
          $ctrl.lastOrder = createdOrder;
          $ctrl.orderPlaced = true;
          OrderService.clearOrder();
        })
        .catch(function (err) {
          $ctrl.orderError =
            (err && err.data && err.data.message) ||
            "Could not place order. Please try again.";
        })
        .finally(function () {
          $ctrl.isPlacingOrder = false;
        });
    };

    $ctrl.resetOrder = function () {
      $ctrl.orderPlaced = false;
      $ctrl.lastOrder = null;
    };
  }
})();
