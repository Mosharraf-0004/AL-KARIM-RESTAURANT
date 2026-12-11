(function () {
  "use strict";

  angular.module("public").controller("LoginController", LoginController);

  LoginController.$inject = ["$state", "AuthService"];
  function LoginController($state, AuthService) {
    var $ctrl = this;

    // Default option is User Login; Admin Login is the side option
    $ctrl.activeTab = "user";
    $ctrl.isRegisterMode = false;
    $ctrl.errorMessage = "";
    $ctrl.successMessage = "";

    $ctrl.userForm = {
      identifier: "",
      password: "",
    };

    $ctrl.registerForm = {
      name: "",
      phone: "",
      email: "",
      password: "",
    };

    $ctrl.adminForm = {
      identifier: "",
      password: "",
    };

    $ctrl.selectTab = function (tab) {
      $ctrl.activeTab = tab;
      $ctrl.isRegisterMode = false;
      $ctrl.errorMessage = "";
      $ctrl.successMessage = "";
    };

    $ctrl.toggleRegisterMode = function () {
      $ctrl.isRegisterMode = !$ctrl.isRegisterMode;
      $ctrl.errorMessage = "";
      $ctrl.successMessage = "";
    };

    $ctrl.fillDemoUser = function () {
      $ctrl.isRegisterMode = false;
      $ctrl.userForm.identifier = "user@alkarim.in";
      $ctrl.userForm.password = "user123";
      $ctrl.errorMessage = "";
    };

    $ctrl.fillDemoAdmin = function () {
      $ctrl.adminForm.identifier = "admin@alkarim.in";
      $ctrl.adminForm.password = "admin123";
      $ctrl.errorMessage = "";
    };

    $ctrl.submitUserLogin = function () {
      $ctrl.errorMessage = "";
      $ctrl.isSubmitting = true;
      AuthService.loginUser(
        $ctrl.userForm.identifier,
        $ctrl.userForm.password
      )
        .then(function (res) {
          if (res.success) {
            $state.go("public.home");
          } else {
            $ctrl.errorMessage = res.message;
          }
        })
        .finally(function () {
          $ctrl.isSubmitting = false;
        });
    };

    $ctrl.submitUserRegister = function () {
      $ctrl.errorMessage = "";
      $ctrl.isSubmitting = true;
      AuthService.registerUser($ctrl.registerForm)
        .then(function (res) {
          if (res.success) {
            $state.go("public.home");
          } else {
            $ctrl.errorMessage = res.message;
          }
        })
        .finally(function () {
          $ctrl.isSubmitting = false;
        });
    };

    $ctrl.submitAdminLogin = function () {
      $ctrl.errorMessage = "";
      $ctrl.isSubmitting = true;
      AuthService.loginAdmin(
        $ctrl.adminForm.identifier,
        $ctrl.adminForm.password
      )
        .then(function (res) {
          if (res.success) {
            $state.go("admin.dashboard");
          } else {
            $ctrl.errorMessage = res.message;
          }
        })
        .finally(function () {
          $ctrl.isSubmitting = false;
        });
    };
  }
})();
