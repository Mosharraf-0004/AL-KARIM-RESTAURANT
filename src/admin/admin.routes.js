(function () {
  "use strict";

  angular.module("admin").config(routeConfig);

  routeConfig.$inject = ["$stateProvider"];
  function routeConfig($stateProvider) {
    $stateProvider
      .state("admin", {
        abstract: true,
        url: "/admin",
        template: "<ui-view></ui-view>",
      })
      .state("admin.auth", {
        url: "/auth",
        controller: [
          "$state",
          "AuthService",
          function ($state, AuthService) {
            $state.go(AuthService.isAdmin() ? "admin.dashboard" : "login");
          },
        ],
      })
      .state("admin.dashboard", {
        url: "/dashboard",
        templateUrl: "src/admin/admin-dashboard.html",
        controller: "AdminController",
        controllerAs: "adminCtrl",
        resolve: {
          categories: [
            "MenuService",
            function (MenuService) {
              return MenuService.getCategories();
            },
          ],
          menuItems: [
            "MenuService",
            function (MenuService) {
              return MenuService.getAllMenuItems();
            },
          ],
          orders: [
            "OrderService",
            function (OrderService) {
              return OrderService.getOrderHistory();
            },
          ],
        },
      });
  }
})();
