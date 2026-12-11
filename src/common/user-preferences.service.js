(function () {
  "use strict";

  angular
    .module("common")
    .service("UserPreferenceService", UserPreferenceService);

  UserPreferenceService.$inject = ["$http"];
  function UserPreferenceService($http) {
    var service = this;

    service.getUserPreferences = function () {
      return $http
        .get("/api/preferences")
        .then(function (response) {
          return response.data || null;
        })
        .catch(function () {
          return null;
        });
    };

    service.setUserPreferences = function (userPreferences) {
      return $http
        .put("/api/preferences", userPreferences)
        .then(function (response) {
          return response.data;
        });
    };
  }
})();
