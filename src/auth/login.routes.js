(function () {
  "use strict";

  angular.module("public").config(loginRouteConfig);

  loginRouteConfig.$inject = ["$stateProvider"];
  function loginRouteConfig($stateProvider) {
    $stateProvider.state("login", {
      url: "/login",
      templateUrl: "src/auth/login.html",
      controller: "LoginController",
      controllerAs: "loginCtrl",
    });
  }
})();
