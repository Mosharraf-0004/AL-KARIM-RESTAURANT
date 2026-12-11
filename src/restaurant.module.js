(function () {
  "use strict";

  /**
   * Restaurant module that includes the public and admin modules
   */
  angular
    .module("restaurant", ["public", "admin"])
    .config(config)
    .run(runBlock);

  config.$inject = ["$urlRouterProvider"];
  function config($urlRouterProvider) {
    $urlRouterProvider.otherwise(function ($injector) {
      var AuthService = $injector.get("AuthService");
      if (!AuthService.isAuthenticated()) {
        return "/login";
      }
      return AuthService.isAdmin() ? "/admin/dashboard" : "/";
    });
  }

  runBlock.$inject = ["$rootScope", "$state", "OrderService", "AuthService"];
  function runBlock($rootScope, $state, OrderService, AuthService) {
    AuthService.init();
    $rootScope.orderTotalCount = OrderService.getTotalCount();
    $rootScope.orderTotalAmount = OrderService.getTotalAmount();

    $rootScope.logout = function () {
      AuthService.logout();
      $state.go("login");
    };

    // Gate all website routes behind authentication before loading any view
    $rootScope.$on(
      "$stateChangeStart",
      function (event, toState) {
        var isAuthenticated = AuthService.isAuthenticated();
        var isLoginState = toState && toState.name === "login";
        var isAdminState =
          toState && toState.name && toState.name.indexOf("admin") === 0;

        if (!isAuthenticated && !isLoginState) {
          event.preventDefault();
          $state.go("login");
          return;
        }

        if (isAuthenticated && isLoginState) {
          event.preventDefault();
          $state.go(AuthService.isAdmin() ? "admin.dashboard" : "public.home");
          return;
        }

        if (isAdminState && !AuthService.isAdmin()) {
          event.preventDefault();
          $state.go("public.home");
        }
      }
    );
  }
})();
